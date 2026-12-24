//! 最下面一层：一行一条 JSON-RPC 的读写。只认换行（`\n`）分条，字节凑齐一行才解码，所以多字节字符跨读取块、
//! 行里有 U+2028 都没关系；不是 JSON-RPC 的行（agent 混进 stdout 的日志、坏字节）跳过；一行太长就停，不无限占内存。
//!
//! 读到的东西按到达的顺序从一个通道出来（响应也在里面）：「响应之前的更新算这一轮、之后的不算」全靠这个顺序。

use serde_json::{json, Value};
use tokio::io::{AsyncBufRead, AsyncBufReadExt, AsyncRead, AsyncWrite, AsyncWriteExt, BufReader};
use tokio::sync::mpsc;
use tokio::task::AbortHandle;

use super::errors::{mask_secrets, RpcError};

const INBOUND_BUFFER: usize = 256;
const OUTBOUND_BUFFER: usize = 256;
/// 不认识的行记日志时最多记多少字。
const LOGGED_NOISE_CHARS: usize = 200;

#[derive(Debug)]
pub enum Line {
    Text(String),
    TooLong,
    End,
}

/// 读一行（不带换行）；超过 `max` 字节就是 `TooLong`，后面的不再读。
pub async fn read_line(reader: &mut (impl AsyncBufRead + Unpin), max: usize) -> Line {
    let mut line: Vec<u8> = Vec::new();
    loop {
        let chunk = match reader.fill_buf().await {
            Ok(chunk) if !chunk.is_empty() => chunk,
            // 最后一行没有换行也算一行
            _ if line.is_empty() => return Line::End,
            _ => return Line::Text(decode(line)),
        };
        let newline = chunk.iter().position(|byte| *byte == b'\n');
        let take = newline.unwrap_or(chunk.len());
        if line.len() + take > max {
            return Line::TooLong;
        }
        line.extend_from_slice(&chunk[..take]);
        reader.consume(take + usize::from(newline.is_some()));
        if newline.is_some() {
            return Line::Text(decode(line));
        }
    }
}

fn decode(line: Vec<u8>) -> String {
    String::from_utf8(line).unwrap_or_else(|error| String::from_utf8_lossy(error.as_bytes()).into_owned())
}

#[derive(Debug)]
pub enum Inbound {
    Response { id: u64, result: Result<Value, RpcError> },
    Notification { method: String, params: Value },
    Request { id: Value, method: String, params: Value },
    /// 对面不再说话了：之后不会再有别的。
    Closed { too_long: bool },
}

fn parse(line: &str) -> Option<Inbound> {
    let mut message: Value = serde_json::from_str(line).ok()?;
    let object = message.as_object_mut()?;
    let id = object.remove("id").filter(|id| !id.is_null());
    if let Some(method) = object.get("method").and_then(Value::as_str).map(str::to_string) {
        let params = object.remove("params").unwrap_or(Value::Null);
        return Some(match id {
            Some(id) => Inbound::Request { id, method, params },
            None => Inbound::Notification { method, params },
        });
    }
    // 我们发的编号都是数字；有的 agent 回成字符串
    let id = id?;
    let id = id.as_u64().or_else(|| id.as_str()?.parse().ok())?;
    let result = match object.remove("error").filter(|error| !error.is_null()) {
        Some(error) => Err(RpcError::parse(&error)),
        None => Ok(object.remove("result")?),
    };
    Some(Inbound::Response { id, result })
}

/// 对面没了（管道断了，或者一直不读、写不进去）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Gone;

/// 和一个 agent 的连接。丢掉它：写的那头关了（agent 的 stdin 到头），读的任务停下。
pub struct Connection {
    out: mpsc::Sender<String>,
    inbound: mpsc::Receiver<Inbound>,
    next_id: u64,
    tasks: [AbortHandle; 2],
}

impl Drop for Connection {
    fn drop(&mut self) {
        for task in &self.tasks {
            task.abort();
        }
    }
}

impl Connection {
    /// `secrets`：后端交给 agent 的几把密钥。agent 说的话里带着的（比如它把环境变量打出来了）进门就换掉，
    /// 后面的事件、库、日志、报错都不会有。
    pub fn new(
        stdin: impl AsyncWrite + Unpin + Send + 'static,
        stdout: impl AsyncRead + Unpin + Send + 'static,
        max_line: usize,
        secrets: Vec<String>,
    ) -> Self {
        let (out, mut outgoing) = mpsc::channel::<String>(OUTBOUND_BUFFER);
        let (sender, inbound) = mpsc::channel(INBOUND_BUFFER);
        let writer = tokio::spawn(async move {
            let mut stdin = stdin;
            while let Some(mut line) = outgoing.recv().await {
                line.push('\n');
                if stdin.write_all(line.as_bytes()).await.is_err() || stdin.flush().await.is_err() {
                    break;
                }
            }
        });
        let reader = tokio::spawn(async move {
            let mut reader = BufReader::new(stdout);
            let too_long = loop {
                let line = match read_line(&mut reader, max_line).await {
                    Line::Text(line) if line.trim().is_empty() => continue,
                    Line::Text(line) if secrets.iter().any(|secret| line.contains(secret.as_str())) => mask_known(&line, &secrets),
                    Line::Text(line) => line,
                    Line::TooLong => break true,
                    Line::End => break false,
                };
                let Some(message) = parse(&line) else {
                    let shown: String = line.chars().take(LOGGED_NOISE_CHARS).collect();
                    tracing::debug!("ask agent printed something that is not JSON-RPC: {}", mask_secrets(&shown, &secrets));
                    continue;
                };
                if sender.send(message).await.is_err() {
                    return;
                }
            };
            let _ = sender.send(Inbound::Closed { too_long }).await;
        });
        Self { out, inbound, next_id: 0, tasks: [writer.abort_handle(), reader.abort_handle()] }
    }

    /// 下一条；`Closed` 之后一直是 `Closed`。
    pub async fn recv(&mut self) -> Inbound {
        self.inbound.recv().await.unwrap_or(Inbound::Closed { too_long: false })
    }

    // 对面一直不读、攒满了也当没了：不能让它拖住会话
    fn send(&self, message: Value) -> Result<(), Gone> {
        self.out.try_send(message.to_string()).map_err(|_| Gone)
    }

    /// 发一个请求，返回它的编号；响应从 [`Connection::recv`] 来。
    pub fn request(&mut self, method: &str, params: Value) -> Result<u64, Gone> {
        self.next_id += 1;
        self.send(json!({"jsonrpc": "2.0", "id": self.next_id, "method": method, "params": params}))?;
        Ok(self.next_id)
    }

    pub fn notify(&self, method: &str, params: Value) -> Result<(), Gone> {
        self.send(json!({"jsonrpc": "2.0", "method": method, "params": params}))
    }

    pub fn respond(&self, id: &Value, result: Value) -> Result<(), Gone> {
        self.send(json!({"jsonrpc": "2.0", "id": id, "result": result}))
    }

    pub fn refuse(&self, id: &Value, code: i64, message: &str) -> Result<(), Gone> {
        self.send(json!({"jsonrpc": "2.0", "id": id, "error": {"code": code, "message": message}}))
    }
}

fn mask_known(line: &str, secrets: &[String]) -> String {
    retainpdf_core::models::redact_text(line, secrets)
}

#[cfg(test)]
mod tests {
    use super::*;

    async fn lines(input: &[u8], chunk: usize, max: usize) -> Vec<String> {
        // 每次只给 `chunk` 个字节：多字节字符一定会跨读取块
        let mut reader = BufReader::with_capacity(chunk, input);
        let mut out = Vec::new();
        loop {
            match read_line(&mut reader, max).await {
                Line::Text(line) => out.push(line),
                Line::TooLong => out.push("<too long>".into()),
                Line::End => return out,
            }
            if out.last().is_some_and(|line| line == "<too long>") {
                return out;
            }
        }
    }

    #[tokio::test]
    async fn lines_split_on_newlines_only_and_survive_chunk_boundaries() {
        let text = "{\"a\":\"中文🙂\"}\n{\"b\":\"x\u{2028}y\"}\r\nlast";
        for chunk in [1, 2, 3, 7] {
            assert_eq!(lines(text.as_bytes(), chunk, 1000).await, ["{\"a\":\"中文🙂\"}", "{\"b\":\"x\u{2028}y\"}\r", "last"]);
        }
        assert_eq!(lines(b"12345\n123456\n1", 4, 5).await, ["12345", "<too long>"]);
        assert_eq!(lines(b"\xff\xfe{\n", 4, 50).await, ["\u{fffd}\u{fffd}{"]);
    }

    #[test]
    fn only_json_rpc_counts() {
        for noise in ["hello", "123", "[1]", "{\"level\":\"info\"}", "{\"id\":1}", "null"] {
            assert!(parse(noise).is_none(), "{noise}");
        }
        assert!(matches!(parse(r#"{"id":"7","result":null}"#), Some(Inbound::Response { id: 7, result: Ok(Value::Null) })));
        assert!(matches!(parse(r#"{"id":7,"error":{"code":1,"message":"x"}}"#), Some(Inbound::Response { id: 7, result: Err(_) })));
        assert!(matches!(parse(r#"{"id":"a-1","method":"m"}"#), Some(Inbound::Request { .. })));
        assert!(matches!(parse(r#"{"method":"m","params":{}}"#), Some(Inbound::Notification { .. })));
    }
}
