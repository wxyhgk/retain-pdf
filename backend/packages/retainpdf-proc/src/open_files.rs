//! 本进程能打开多少文件（Unix 的 `RLIMIT_NOFILE`）。

use std::io;

/// 把软上限提到 `target`，不超过硬上限（不用特权）；已经够了就不动。之后起的子进程也继承这个上限。
/// 返回改了的话从多少改到多少。
///
/// macOS 上硬上限常常是「不限」，但设得比 `kern.maxfilesperproc` 高会被拒（`EINVAL`），所以 `target` 要给个具体的数，
/// 10240（`OPEN_MAX`）总是可以的。
#[cfg(unix)]
pub fn raise_open_file_limit(target: u64) -> io::Result<Option<(u64, u64)>> {
    let mut limit = libc::rlimit { rlim_cur: 0, rlim_max: 0 };
    // SAFETY: `limit` 是有效的、可写的 rlimit。
    if unsafe { libc::getrlimit(libc::RLIMIT_NOFILE, &mut limit) } != 0 {
        return Err(io::Error::last_os_error());
    }
    let from = limit.rlim_cur;
    let to = (target as libc::rlim_t).min(limit.rlim_max);
    if from >= to {
        return Ok(None);
    }
    limit.rlim_cur = to;
    // SAFETY: 同上，只读。
    if unsafe { libc::setrlimit(libc::RLIMIT_NOFILE, &limit) } != 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(Some((from as u64, to as u64)))
}

/// Windows 没有这个上限（套接字、句柄不按每进程几百个算）。
#[cfg(not(unix))]
pub fn raise_open_file_limit(_target: u64) -> io::Result<Option<(u64, u64)>> {
    Ok(None)
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;

    fn soft_limit() -> u64 {
        let mut limit = libc::rlimit { rlim_cur: 0, rlim_max: 0 };
        assert_eq!(unsafe { libc::getrlimit(libc::RLIMIT_NOFILE, &mut limit) }, 0);
        limit.rlim_cur as u64
    }

    /// 只往上提、不往下降；超过硬上限的目标提到硬上限为止。改的是整个测试进程的上限，只会变大，不影响别的测试。
    #[test]
    fn raises_the_soft_limit_but_never_lowers_it() {
        let before = soft_limit();
        assert_eq!(raise_open_file_limit(1).unwrap(), None);
        assert_eq!(soft_limit(), before);

        let raised = raise_open_file_limit(10_240).unwrap();
        let after = soft_limit();
        assert!(after >= before);
        match raised {
            Some((from, to)) => assert_eq!((from, to), (before, after)),
            None => assert_eq!(after, before),
        }
        assert_eq!(raise_open_file_limit(10_240).unwrap(), None, "已经够了就不再动");
    }
}
