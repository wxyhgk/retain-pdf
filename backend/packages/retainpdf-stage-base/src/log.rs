//! 打日志。后端先退出时管道会断，`println!` 这时 panic，正在收模型响应的线程就把已经付了钱的请求记成失败；这里写不出去就算了。

/// 往标准输出打一行。
#[macro_export]
macro_rules! log {
    ($($part:tt)*) => { $crate::__log_line!(::std::io::stdout(), $($part)*) };
}

/// 往标准错误打一行。
#[macro_export]
macro_rules! log_error {
    ($($part:tt)*) => { $crate::__log_line!(::std::io::stderr(), $($part)*) };
}

#[doc(hidden)]
#[macro_export]
macro_rules! __log_line {
    ($out:expr, $($part:tt)*) => {{
        let line = ::std::format!("{}\n", ::std::format_args!($($part)*));
        let mut out = $out.lock();
        _ = ::std::io::Write::write_all(&mut out, line.as_bytes()).and_then(|()| ::std::io::Write::flush(&mut out));
    }};
}
