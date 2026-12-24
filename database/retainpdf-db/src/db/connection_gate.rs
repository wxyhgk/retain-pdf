//! 本进程里开着几条数据库连接，换库文件时先等它们都关掉。
//!
//! 平时恢复备份走 SQLite 自己的写事务，不用管别的连接。只有数据库文件损坏、要把文件整个换掉时
//! （`backup/damaged.rs`）才用到：SQLite 的连接按路径找 `-wal`，旧文件上的连接要是跨过换文件那一刻，
//! 会把新库的 `-wal` 当成自己的。
//!
//! 换文件的一方等到连接数归零才挡住新连接，所以「手里拿着一条、又去开一条」的代码不会互相等死；
//! 一直等不到就放弃，由调用方报「有人在用」。

use std::ops::{Deref, DerefMut};
use std::sync::{Arc, Condvar, Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};

use rusqlite::Connection;

#[derive(Default)]
pub(super) struct ConnectionGate {
    state: Mutex<State>,
    changed: Condvar,
}

#[derive(Default)]
struct State {
    open: usize,
    swapping: bool,
}

impl ConnectionGate {
    fn lock(&self) -> MutexGuard<'_, State> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// 开连接之前调；正在换文件就等它换完（只有几次改名那么久）。
    pub(super) fn enter(self: &Arc<Self>) -> ConnectionPermit {
        let mut state = self.lock();
        while state.swapping {
            state = self.changed.wait(state).unwrap_or_else(PoisonError::into_inner);
        }
        state.open += 1;
        ConnectionPermit(self.clone())
    }

    /// 等本进程的连接都关掉，再挡住新的，直到返回值丢掉。等到 `timeout` 还有连接开着为 `None`。
    pub(super) fn close(&self, timeout: Duration) -> Option<GateClosed<'_>> {
        let deadline = Instant::now() + timeout;
        let mut state = self.lock();
        while state.open > 0 || state.swapping {
            let left = deadline.checked_duration_since(Instant::now())?;
            state = self.changed.wait_timeout(state, left).unwrap_or_else(PoisonError::into_inner).0;
        }
        state.swapping = true;
        Some(GateClosed(self))
    }
}

pub(super) struct ConnectionPermit(Arc<ConnectionGate>);

impl Drop for ConnectionPermit {
    fn drop(&mut self) {
        self.0.lock().open -= 1;
        self.0.changed.notify_all();
    }
}

pub(super) struct GateClosed<'a>(&'a ConnectionGate);

impl Drop for GateClosed<'_> {
    fn drop(&mut self) {
        self.0.lock().swapping = false;
        self.0.changed.notify_all();
    }
}

/// [`super::Db::connect`] 给的连接：用起来就是 [`Connection`]，关掉时在 [`ConnectionGate`] 里销账。
pub(super) struct DbConnection {
    // 先关连接再销账：字段按声明顺序丢弃。
    conn: Connection,
    _permit: ConnectionPermit,
}

impl DbConnection {
    pub(super) fn new(conn: Connection, permit: ConnectionPermit) -> Self {
        Self { conn, _permit: permit }
    }
}

impl Deref for DbConnection {
    type Target = Connection;

    fn deref(&self) -> &Connection {
        &self.conn
    }
}

impl DerefMut for DbConnection {
    fn deref_mut(&mut self) -> &mut Connection {
        &mut self.conn
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn closing_waits_for_open_connections_and_then_holds_new_ones_back() {
        let gate = Arc::new(ConnectionGate::default());
        let open = gate.enter();
        assert!(gate.close(Duration::from_millis(30)).is_none(), "还有连接开着");
        // 没关成就不挡：手里有一条的人还能再开。
        drop(gate.enter());
        drop(open);

        let closed = gate.close(Duration::from_millis(30)).expect("no connection left");
        let (entered, wait) = std::sync::mpsc::channel();
        let other = {
            let gate = gate.clone();
            std::thread::spawn(move || {
                let _permit = gate.enter();
                entered.send(()).unwrap();
            })
        };
        assert!(wait.recv_timeout(Duration::from_millis(100)).is_err(), "换文件时新连接要等着");
        drop(closed);
        wait.recv_timeout(Duration::from_secs(30)).expect("放开以后照常开");
        other.join().unwrap();
    }
}
