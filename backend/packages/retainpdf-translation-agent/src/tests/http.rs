use super::*;
use crate::http::{Failure, Http, Messages, Refusal, Request, Wait};
use crate::{Error, Stop};
use std::time::Duration;

type Answer = std::result::Result<Vec<u8>, Failure>;

struct Server(Mutex<Vec<Answer>>);

impl Http for &Server {
    fn post(&self, request: &Request) -> Answer {
        assert_eq!(request.headers[0], ("x-api-key", "k"));
        assert_eq!(request.body, br#"{"model": "m"}"#);
        let mut answers = self.0.lock().unwrap();
        if answers.is_empty() { Ok(br#"{"ok": 1}"#.to_vec()) } else { answers.remove(0) }
    }
}

fn status(status: u16, retry_after: Option<&str>, body: &str) -> Answer {
    let headers = retry_after.map(|value| ("Retry-After".to_owned(), value.to_owned())).into_iter().collect();
    Err(Failure::Status { status, headers, body: body.into() })
}

fn network(message: &str, is_certificate: bool) -> Answer {
    Err(Failure::Network { kind: "URLError".into(), message: message.into(), is_certificate })
}

#[derive(Debug, PartialEq)]
enum Seen {
    Wait(Option<Wait>),
    Sleep(Duration),
}

fn send(answers: Vec<Answer>) -> (Result<Value>, Vec<Seen>) {
    let (server, seen) = (Server(Mutex::new(answers)), Mutex::new(Vec::new()));
    let messages = Messages {
        key: "k".into(),
        url: "https://example.invalid/v1/messages".into(),
        http: Box::new(&server),
        classify: Some(Box::new(|_, body, _, _| {
            body.contains("consumption").then(|| (Refusal::Quota, "消费上限用完".to_owned()))
        })),
        on_wait: Some(Box::new(|wait| seen.lock().unwrap().push(Seen::Wait(wait.cloned())))),
        sleep: Box::new(|time| seen.lock().unwrap().push(Seen::Sleep(time))),
    };
    let result = messages.send(&object! { "model" => "m" });
    drop(messages);
    (result, seen.into_inner().unwrap())
}

#[test]
fn rate_limit_waits_are_reported_and_network_errors_are_retried() {
    let busy = r#"{"type":"error","error":{"type":"overloaded_error","message":"busy"}}"#;
    let (result, seen) = send(vec![status(529, Some("3"), busy), network("reset", false)]);
    assert_eq!(result.unwrap()["ok"].as_i64(), Some(1));
    let wait = Wait {
        http_status: 529, code: "overloaded_error".into(), retry_after_s: 3.0, wait_source: "retry_after", attempt: 1, max_attempts: 6,
    };
    assert_eq!(seen[..3], [Seen::Wait(Some(wait)), Seen::Sleep(Duration::from_secs(3)), Seen::Wait(None)]);
    assert!(seen.len() == 4 && matches!(seen[3], Seen::Sleep(time) if (2.0..3.0).contains(&time.as_secs_f64())));
}

#[test]
fn errors_are_sorted_into_retry_stop_and_rejected() {
    let kind = |answers| {
        let (result, seen) = send(answers);
        let sleeps = seen.iter().filter(|seen| matches!(seen, Seen::Sleep(_))).count();
        (result.unwrap_err(), sleeps)
    };
    let (error, sleeps) = kind((0..6).map(|_| network("Connection refused", false)).collect());
    let message = "model API unreachable after 6 attempts: URLError: Connection refused";
    assert_eq!((error, sleeps), (Error::Stop(Stop::NetworkFailed, message.into()), 6));
    let (error, sleeps) = kind((0..6).map(|_| status(429, None, "{}")).collect());
    assert_eq!((error, sleeps), (Error::Stop(Stop::RateLimited, "model API still failing after 6 attempts: HTTP 429".into()), 6));
    let (error, sleeps) = kind(vec![network("[SSL: CERTIFICATE_VERIFY_FAILED]", true)]);
    assert!(matches!(&error, Error::Stop(Stop::NetworkFailed, text) if text.contains("CERTIFICATE_VERIFY_FAILED")) && sleeps == 0);
    for (code, body, stop) in [
        (401, "", Stop::AuthFailed), (404, "", Stop::ModelUnavailable), (400, "Your credit balance is too low", Stop::QuotaExhausted),
        (429, "daily consumption limit", Stop::QuotaExhausted),
    ] {
        assert!(matches!(kind(vec![status(code, None, body)]), (Error::Stop(got, _), 0) if got == stop), "{code}");
    }
    let (error, _) = kind(vec![status(400, None, "bad")]);
    assert_eq!(error, Error::Rejected { message: "model API HTTP 400: bad".into(), status: 400, is_content: false });
}
