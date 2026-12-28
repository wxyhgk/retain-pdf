//! 一个进程和它起的所有东西：连自己另立进程组、父进程先走了的子孙也算（2026-12-24，问答 agent 用）。
//!
//! 按进程组杀（[`crate::terminate_child_process_tree`]）够不着两种子孙：自己 `setsid` / `setpgid` 出去的，和父进程先退出、
//! 挂到 1 号进程下面的。agent 常是 `npx` 之类的包装，下面再起 node、MCP 服务、shell，两种都会碰上。这里按三条线索找：
//!
//! 1. 进程组号等于根进程的；
//! 2. 沿着父进程号往下的；
//! 3. 环境变量里带着这次运行的记号的（起进程时放进环境，子孙都继承；macOS 上系统自带的程序读不到环境，靠前两条）。
//!
//! 找到过的都记下「pid + 启动时间」，发信号之前再核对一次，不会杀到复用了号的别的进程。
//! Windows 上照旧 `taskkill /T`，后端自己没了靠 Job Object（[`crate::kill_descendants_on_exit`]）。

use std::time::Duration;

/// 一次运行起的整棵进程树。
#[derive(Debug)]
pub struct ProcessTree {
    root: u32,
    #[cfg_attr(not(unix), allow(dead_code))]
    marker: Option<String>,
    /// 根进程确实还是（或刚才还是）我们起的那个：能按进程组、父进程号找。不是的话（重启后号被复用了）只认记号。
    trust_root: bool,
    /// 找到过的：pid → 启动时间指纹。
    #[cfg_attr(not(unix), allow(dead_code))]
    known: std::collections::HashMap<u32, String>,
}

impl ProcessTree {
    /// `marker` 是起进程时放进环境的 `名字=值`；`trust_root` 见字段说明。根进程要自成进程组
    /// （[`crate::configure_child_process`]）。
    pub fn new(root: u32, marker: Option<String>, trust_root: bool) -> Self {
        let marker = marker.filter(|marker| marker.len() >= 8 && marker.contains('='));
        Self { root, marker, trust_root: trust_root && root > 1, known: Default::default() }
    }
}

#[cfg(unix)]
impl ProcessTree {
    /// 再找一遍，把新出现的子孙记下来。根进程退出之前先调一次，之后父子关系就断了。
    pub fn refresh(&mut self) {
        let own = std::process::id();
        let entries: Vec<list::Entry> =
            list::processes().into_iter().filter(|entry| entry.pid > 1 && entry.pid != own).collect();
        let own_group = unsafe { libc::getpgid(0) } as u32;
        let mut members: std::collections::HashSet<u32> = entries
            .iter()
            .filter(|entry| {
                let known = self.known.get(&entry.pid).is_some_and(|token| *token == entry.token);
                let by_root = self.trust_root
                    && (entry.pid == self.root || (entry.pgid == self.root && entry.pgid != own_group));
                known || by_root || self.marker.as_deref().is_some_and(|marker| list::has_marker(entry.pid, marker))
            })
            .map(|entry| entry.pid)
            .collect();
        loop {
            let before = members.len();
            for entry in &entries {
                if members.contains(&entry.ppid) {
                    members.insert(entry.pid);
                }
            }
            if members.len() == before {
                break;
            }
        }
        for entry in entries {
            if members.contains(&entry.pid) {
                self.known.insert(entry.pid, entry.token);
            }
        }
    }

    /// 找到过的里还活着的（僵尸不算）。
    pub fn alive(&self) -> Vec<u32> {
        let mut alive: Vec<u32> = self
            .known
            .iter()
            .filter(|(pid, token)| list::entry(**pid).is_some_and(|entry| entry.token == **token))
            .map(|(pid, _)| *pid)
            .collect();
        alive.sort_unstable();
        alive
    }

    /// 从 `since`（Unix 秒）起才起来的那些，连同它们的子孙，单独成一棵：能只结束它们、留下根进程和早就在的。
    pub fn started_since(&mut self, since: f64) -> ProcessTree {
        self.refresh();
        let mut newer = ProcessTree::new(0, None, false);
        newer.known = self
            .known
            .iter()
            .filter(|(pid, token)| {
                **pid != self.root && crate::process_start(**pid).is_some_and(|start| start.token == **token && start.started_unix_secs >= since)
            })
            .map(|(pid, token)| (*pid, token.clone()))
            .collect();
        newer
    }

    fn signal_all(&self, signal: libc::c_int) {
        for pid in self.alive() {
            let _ = unsafe { libc::kill(pid as libc::pid_t, signal) };
        }
    }

    /// 全部结束：SIGTERM，等 `grace`，还在的 SIGKILL。返回杀完以后还活着的（内核态卡住的）。会阻塞，放在阻塞线程里调。
    pub fn terminate_blocking(&mut self, grace: Duration) -> Vec<u32> {
        let poll = Duration::from_millis(25);
        self.refresh();
        self.signal_all(libc::SIGTERM);
        let deadline = std::time::Instant::now() + grace;
        while std::time::Instant::now() < deadline {
            if self.alive().is_empty() {
                break;
            }
            std::thread::sleep(poll);
        }
        // 收到 SIGTERM 时可能又起了新的：杀之前每轮再找一遍
        for _ in 0..40 {
            self.refresh();
            if self.alive().is_empty() {
                return Vec::new();
            }
            self.signal_all(libc::SIGKILL);
            std::thread::sleep(poll);
        }
        self.alive()
    }
}

#[cfg(windows)]
impl ProcessTree {
    pub fn refresh(&mut self) {}

    pub fn alive(&self) -> Vec<u32> {
        (self.trust_root && crate::worker_process_exists(self.root)).then_some(self.root).into_iter().collect()
    }

    /// Windows 上列不出子孙：空的，什么都不结束。
    pub fn started_since(&mut self, _since: f64) -> ProcessTree {
        ProcessTree::new(0, None, false)
    }

    pub fn terminate_blocking(&mut self, _grace: Duration) -> Vec<u32> {
        if self.trust_root {
            let _ = crate::terminate_job_process_tree_windows(self.root);
        }
        self.alive()
    }
}

#[cfg(not(any(unix, windows)))]
impl ProcessTree {
    pub fn refresh(&mut self) {}

    pub fn alive(&self) -> Vec<u32> {
        Vec::new()
    }

    pub fn started_since(&mut self, _since: f64) -> ProcessTree {
        ProcessTree::new(0, None, false)
    }

    pub fn terminate_blocking(&mut self, _grace: Duration) -> Vec<u32> {
        Vec::new()
    }
}

#[cfg(unix)]
mod list {
    /// 一个活着的（不是僵尸的）进程。
    pub(super) struct Entry {
        pub pid: u32,
        pub ppid: u32,
        pub pgid: u32,
        /// 启动时间指纹，和 `identity` 里的同一个写法。
        pub token: String,
    }

    #[cfg(target_os = "linux")]
    pub(super) fn processes() -> Vec<Entry> {
        std::fs::read_dir("/proc")
            .into_iter()
            .flatten()
            .flatten()
            .filter_map(|dir| dir.file_name().to_str()?.parse::<u32>().ok())
            .filter_map(entry)
            .collect()
    }

    #[cfg(target_os = "linux")]
    pub(super) fn entry(pid: u32) -> Option<Entry> {
        let stat = std::fs::read_to_string(format!("/proc/{pid}/stat")).ok()?;
        let mut fields = stat[stat.rfind(')')? + 1..].split_whitespace();
        let state = fields.next()?;
        if matches!(state, "Z" | "X") {
            return None;
        }
        let ppid = fields.next()?.parse().ok()?;
        let pgid = fields.next()?.parse().ok()?;
        Some(Entry { pid, ppid, pgid, token: crate::process_start(pid)?.token })
    }

    #[cfg(target_os = "linux")]
    pub(super) fn has_marker(pid: u32, marker: &str) -> bool {
        std::fs::read(format!("/proc/{pid}/environ"))
            .is_ok_and(|environ| environ.split(|byte| *byte == 0).any(|entry| entry == marker.as_bytes()))
    }

    #[cfg(target_os = "macos")]
    pub(super) fn processes() -> Vec<Entry> {
        // 先问有几个，多留一些余量（两次调用之间会多出新的）
        let count = unsafe { libc::proc_listallpids(std::ptr::null_mut(), 0) };
        if count <= 0 {
            return Vec::new();
        }
        let mut pids: Vec<libc::pid_t> = vec![0; count as usize + 256];
        let size = (pids.len() * std::mem::size_of::<libc::pid_t>()) as libc::c_int;
        let filled = unsafe { libc::proc_listallpids(pids.as_mut_ptr().cast(), size) };
        pids.truncate(filled.max(0) as usize);
        pids.into_iter().filter_map(|pid| entry(u32::try_from(pid).ok()?)).collect()
    }

    #[cfg(target_os = "macos")]
    pub(super) fn entry(pid: u32) -> Option<Entry> {
        const ZOMBIE: u32 = 5;
        let raw = libc::c_int::try_from(pid).ok().filter(|pid| *pid > 0)?;
        let mut info: libc::proc_bsdinfo = unsafe { std::mem::zeroed() };
        let size = std::mem::size_of::<libc::proc_bsdinfo>() as libc::c_int;
        // SAFETY：缓冲区就是这个结构体，长度如实传；写不满（没有、不让查）当没有
        let written =
            unsafe { libc::proc_pidinfo(raw, libc::PROC_PIDTBSDINFO, 0, (&mut info as *mut libc::proc_bsdinfo).cast(), size) };
        if written != size || info.pbi_status == ZOMBIE {
            return None;
        }
        Some(Entry {
            pid,
            ppid: info.pbi_ppid,
            pgid: info.pbi_pgid,
            token: format!("darwin:{}.{:06}", info.pbi_start_tvsec, info.pbi_start_tvusec),
        })
    }

    #[cfg(target_os = "macos")]
    pub(super) fn has_marker(pid: u32, marker: &str) -> bool {
        // 参数和环境连在一块（KERN_PROCARGS2）；别人的进程、系统自带的程序读不到环境，当没有
        let mut mib = [libc::CTL_KERN, libc::KERN_PROCARGS2, pid as libc::c_int];
        let mut size: libc::size_t = 0;
        // SAFETY：第一次只问长度，第二次按问到的长度给缓冲区
        let asked = unsafe { libc::sysctl(mib.as_mut_ptr(), 3, std::ptr::null_mut(), &mut size, std::ptr::null_mut(), 0) };
        if asked != 0 || size == 0 {
            return false;
        }
        let mut buffer = vec![0u8; size];
        let read = unsafe { libc::sysctl(mib.as_mut_ptr(), 3, buffer.as_mut_ptr().cast(), &mut size, std::ptr::null_mut(), 0) };
        if read != 0 {
            return false;
        }
        buffer.truncate(size);
        buffer.split(|byte| *byte == 0).any(|entry| entry == marker.as_bytes())
    }

    #[cfg(not(any(target_os = "linux", target_os = "macos")))]
    pub(super) fn processes() -> Vec<Entry> {
        Vec::new()
    }

    #[cfg(not(any(target_os = "linux", target_os = "macos")))]
    pub(super) fn entry(_pid: u32) -> Option<Entry> {
        None
    }

    #[cfg(not(any(target_os = "linux", target_os = "macos")))]
    pub(super) fn has_marker(_pid: u32, _marker: &str) -> bool {
        false
    }
}

#[cfg(all(test, any(target_os = "linux", target_os = "macos")))]
mod tests {
    use super::*;
    use crate::test_fixtures::{another_self, is_test_program, own_group, program_stdout, test_program};
    use std::io::{BufRead, BufReader, Write};
    use std::os::unix::process::CommandExt;
    use std::process::{Child, Command, Stdio};

    const FAMILY: &str = "RETAINPDF_TREE_FAMILY";

    /// 起一家子（见 [`family`]），返回根进程和它说的子进程号。
    fn spawn_group(family: &str, marker: &str) -> (Child, Vec<u32>) {
        let (name, value) = marker.split_once('=').unwrap();
        let (program, args) = test_program(module_path!(), "family");
        let mut child = Command::new(program)
            .args(args)
            .env(name, value)
            .env(FAMILY, family)
            .stdout(Stdio::piped())
            .process_group(0)
            .spawn()
            .unwrap();
        let pids = first_line(child.stdout.take().unwrap()).split_whitespace().map(|pid| pid.parse().unwrap()).collect();
        (child, pids)
    }

    fn first_line(output: impl std::io::Read) -> String {
        let mut line = String::new();
        BufReader::new(output).read_line(&mut line).unwrap();
        line
    }

    /// 平时什么都不做；[`spawn_group`] 起这个测试程序时当根进程。
    #[test]
    fn family() {
        if !is_test_program("family") {
            return;
        }
        let sleeper = || own_group("exec sleep 60").spawn().unwrap().id();
        let say = |pids: &[u32]| {
            let pids: Vec<String> = pids.iter().map(u32::to_string).collect();
            writeln!(program_stdout(), "{}", pids.join(" ")).unwrap();
        };
        match &*std::env::var(FAMILY).unwrap() {
            "stubborn" => {
                let mut child = own_group("trap '' TERM; echo 1; exec sleep 60").stdout(Stdio::piped()).spawn().unwrap();
                first_line(child.stdout.take().unwrap());
                say(&[child.id()]);
            }
            "early-and-late" => {
                let early = sleeper();
                std::thread::sleep(Duration::from_millis(2200));
                say(&[early, sleeper()]);
            }
            "orphan" => {
                let mut orphan = another_self(":").env(FAMILY, "sleep").stdout(Stdio::piped()).spawn().unwrap();
                first_line(orphan.stdout.take().unwrap());
                say(&[orphan.id()]);
                std::process::exit(0);
            }
            _ => say(&[]),
        }
        std::thread::sleep(Duration::from_secs(60));
        std::process::exit(0);
    }

    /// 孙进程另立会话、还忽略 SIGTERM：按进程组杀不到它，这里一起没了。
    #[test]
    fn descendants_that_left_the_group_are_terminated_too() {
        let marker = format!("RETAINPDF_TREE_TEST=a{}", std::process::id());
        let (mut root, grandchildren) = spawn_group("stubborn", &marker);
        let mut tree = ProcessTree::new(root.id(), Some(marker), true);
        tree.refresh();
        let alive = tree.alive();
        assert!(alive.contains(&root.id()) && alive.contains(&grandchildren[0]), "{alive:?}");
        assert_eq!(tree.terminate_blocking(Duration::from_millis(200)), Vec::<u32>::new());
        root.wait().unwrap();
        assert!(list::entry(grandchildren[0]).is_none());
    }

    /// 只结束后来才起的：根进程和早就在的子进程都留着。
    #[test]
    fn only_what_started_later_is_ended() {
        let marker = format!("RETAINPDF_TREE_TEST=c{}", std::process::id());
        let (mut root, pids) = spawn_group("early-and-late", &marker);
        let started = crate::process_start(pids[1]).unwrap().started_unix_secs;
        let mut tree = ProcessTree::new(root.id(), Some(marker), true);
        let mut later = tree.started_since(started - 1.0);
        assert_eq!(later.alive(), [pids[1]]);
        assert_eq!(later.terminate_blocking(Duration::from_secs(2)), Vec::<u32>::new());
        assert!(list::entry(pids[1]).is_none() && list::entry(pids[0]).is_some() && list::entry(root.id()).is_some());
        assert_eq!(tree.terminate_blocking(Duration::from_secs(2)), Vec::<u32>::new());
        root.wait().unwrap();
    }

    /// 根进程先退出、孙进程挂到 1 号下面：靠环境里的记号找到。根进程的号不可信时也只靠它，不动别的进程。
    #[test]
    fn orphans_are_found_by_the_marker_even_when_the_root_is_gone() {
        let marker = format!("RETAINPDF_TREE_TEST=b{}", std::process::id());
        let (mut root, orphans) = spawn_group("orphan", &marker);
        root.wait().unwrap();
        let mut bystander = Command::new("sleep").arg("30").spawn().unwrap();
        // 根进程的号「被复用」成旁观者：不可信，不能碰它
        let mut tree = ProcessTree::new(bystander.id(), Some(marker), false);
        tree.refresh();
        assert_eq!(tree.alive(), orphans);
        assert_eq!(tree.terminate_blocking(Duration::from_secs(2)), Vec::<u32>::new());
        assert!(bystander.try_wait().unwrap().is_none(), "the process that took over the pid is left alone");
        bystander.kill().unwrap();
        bystander.wait().unwrap();
    }
}
