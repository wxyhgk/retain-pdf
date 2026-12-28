//! JSON 落盘和原子写：先写同目录的临时文件 `.<目标名>.<随机>.tmp`，写完再换名；读的一方任何时候看到的都是完整的一版。
use crate::{Error, Result};
use retainpdf_json::{to_writer, Style, Value};
use std::collections::hash_map::RandomState;
use std::fs::{File, OpenOptions};
use std::hash::{BuildHasher, Hasher};
use std::io::{self, BufWriter, ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::time::Duration;

pub use retainpdf_py::read_json as load_json;

/// 第 n 次重试前等 0.002 × 2ⁿ 秒，合计约 2 秒。
const REPLACE_RETRIES: u32 = 10;

pub(crate) fn parent(path: &Path) -> &Path {
    path.parent().filter(|dir| !dir.as_os_str().is_empty()).unwrap_or(Path::new("."))
}

/// 换名。Windows 上杀毒软件、索引器会短暂占着目标文件，退避重试；别的平台第一次失败就报。
pub fn replace_file(source: &Path, target: &Path) -> Result<()> {
    retry_replace(cfg!(windows), || std::fs::rename(source, target), std::thread::sleep).map_err(|error| {
        let error = Error::os(&error, source);
        let target = retainpdf_py::str_repr(&retainpdf_py::path_text(target));
        Error::new(error.kind, format!("{} -> {target}", error.message))
    })
}

fn retry_replace(
    is_windows: bool, mut rename: impl FnMut() -> io::Result<()>, mut sleep: impl FnMut(Duration),
) -> io::Result<()> {
    for attempt in 0..REPLACE_RETRIES {
        match rename() {
            // 5 拒绝访问、32 正被使用、33 被锁
            Err(error)
                if is_windows
                    && (error.kind() == ErrorKind::PermissionDenied || matches!(error.raw_os_error(), Some(5 | 32 | 33))) =>
            {
                sleep(Duration::from_millis(2 << attempt));
            }
            result => return result,
        }
    }
    rename()
}

/// macOS 上标准库的同步是 `F_FULLFSYNC`，一次十几毫秒，几百页的断点光等它就要一分钟；
/// 改成同步写（`O_SYNC`，和 Python 的 `os.fsync` 一样只推到硬盘），一次不到半毫秒。
#[cfg(unix)]
const DURABLE_FLAGS: i32 = if cfg!(target_os = "macos") { 0x80 } else { 0 };

/// 换名之后同步目录，断电后新名字也在。目录打不开（Windows）就跳过；
/// macOS 也跳过：APFS 的换名是一个事务，断电后不是旧文件就是新文件，不会坏。
pub fn fsync_parent_dir(path: &Path) {
    if cfg!(target_os = "macos") {
        return;
    }
    if let Ok(dir) = File::open(parent(path)) {
        _ = dir.sync_all();
    }
}

#[cfg_attr(not(unix), allow(unused_variables))]
fn create_temporary(target: &Path, is_durable: bool) -> Result<(File, PathBuf)> {
    let dir = parent(target);
    std::fs::create_dir_all(dir).map_err(|error| Error::os(&error, dir))?;
    let mut options = OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600).custom_flags(if is_durable { DURABLE_FLAGS } else { 0 });
    }
    let name = target.file_name().unwrap_or_default().to_string_lossy();
    loop {
        // 每个 RandomState 的种子都不一样。
        let random = RandomState::new().build_hasher().finish();
        let path = dir.join(format!(".{name}.{random:016x}.tmp"));
        match options.open(&path) {
            Ok(file) => return Ok((file, path)),
            Err(error) if error.kind() == ErrorKind::AlreadyExists => {}
            Err(error) => return Err(Error::os(&error, &path)),
        }
    }
}

/// `write` 往临时文件里写，写完再换上 `path`；失败时临时文件删掉，旧文件不动。
/// `is_durable` 时换名前同步文件、换名后同步目录。换上去的文件权限是 0600，和 Python 的 `mkstemp` 一样。
pub fn atomic_write(path: &Path, is_durable: bool, write: impl FnOnce(&mut dyn Write) -> Result<()>) -> Result<()> {
    let (file, temporary) = create_temporary(path, is_durable)?;
    // 同步写的每一块都要等硬盘，缓冲大一点
    let mut out = BufWriter::with_capacity(1 << 20, &file);
    let written = write(&mut out).and_then(|()| {
        out.flush()?;
        drop(out);
        if is_durable && cfg!(not(target_os = "macos")) {
            file.sync_all()?;
        }
        Ok(())
    });
    drop(file); // Windows 上开着的文件不能换名
    let written = written.and_then(|()| replace_file(&temporary, path));
    if written.is_err() {
        _ = std::fs::remove_file(&temporary);
    } else if is_durable {
        fsync_parent_dir(path);
    }
    written
}

pub fn atomic_write_bytes(path: &Path, data: &[u8], is_durable: bool) -> Result<()> {
    atomic_write(path, is_durable, |out| Ok(out.write_all(data)?))
}

/// JSON 怎么排版。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Layout {
    /// 缩进几格，项目里一般是 2。
    Indent(usize),
    /// 一行，逗号、冒号后面有空格。
    Line,
    /// 一行，不留空格；机器读的大文件用。
    Compact,
}

impl Layout {
    fn style(self) -> Style {
        match self {
            Self::Indent(width) => Style::utf8(Some(width)),
            Self::Line => Style::utf8(None),
            Self::Compact => Style { separators: Style::COMPACT, ..Style::utf8(None) },
        }
    }
}

/// 追加一行；整行一次写入，几个进程同时追加也不会交错。
pub(crate) fn append_line(path: &Path, text: &str) -> Result<()> {
    let mut file = OpenOptions::new().append(true).create(true).open(path).map_err(|error| Error::os(&error, path))?;
    Ok(file.write_all(format!("{text}\n").as_bytes())?)
}

/// 直接写目标文件，不是原子的：写到一半崩溃会留下截断的文件。别人会读、续跑要信的产物用 [`save_json_atomic`]。
pub fn save_json(path: &Path, value: &Value, layout: Layout) -> Result<()> {
    let dir = parent(path);
    std::fs::create_dir_all(dir).map_err(|error| Error::os(&error, dir))?;
    let mut out = BufWriter::new(File::create(path).map_err(|error| Error::os(&error, path))?);
    to_writer(value, &layout.style(), &mut out)?;
    Ok(out.flush()?)
}

pub fn save_json_atomic(path: &Path, value: &Value, layout: Layout, is_durable: bool) -> Result<()> {
    atomic_write(path, is_durable, |out| Ok(to_writer(value, &layout.style(), out)?))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 前几次报错、之后成功的换名；返回结果、调用次数和每次等多久。
    fn run(is_windows: bool, failures: usize, error: impl Fn() -> io::Error) -> (io::Result<()>, usize, Vec<Duration>) {
        let (mut calls, mut sleeps) = (0, Vec::new());
        let rename = || {
            calls += 1;
            if calls <= failures { Err(error()) } else { Ok(()) }
        };
        let result = retry_replace(is_windows, rename, |time| sleeps.push(time));
        (result, calls, sleeps)
    }

    #[test]
    fn retries_with_backoff_while_windows_holds_the_target() {
        for code in [5, 32, 33] {
            let (result, calls, sleeps) = run(true, 3, || io::Error::from_raw_os_error(code));
            assert!(result.is_ok());
            assert_eq!((calls, sleeps), (4, [2, 4, 8].map(Duration::from_millis).to_vec()));
        }
        let (result, calls, sleeps) = run(true, usize::MAX, || ErrorKind::PermissionDenied.into());
        assert!(result.is_err());
        assert_eq!((calls, sleeps.iter().sum()), (11, Duration::from_millis(2046)));
    }

    #[test]
    fn does_not_retry_off_windows_or_on_other_errors() {
        assert_eq!(run(false, 1, || ErrorKind::PermissionDenied.into()).1, 1);
        assert_eq!(run(true, 1, || ErrorKind::NotFound.into()).1, 1);
    }
}
