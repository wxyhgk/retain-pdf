use super::*;

fn dumps(value: &Value, style: Style) -> String {
    let text = to_string(value, &style);
    let mut streamed = Vec::new();
    to_writer(value, &style, &mut streamed).unwrap();
    assert_eq!(streamed, text.as_bytes());
    text
}

fn round(text: &str) -> String {
    dumps(&parse(text).unwrap(), Style::default())
}

fn error(text: &str) -> String {
    parse(text).unwrap_err().to_string()
}

#[test]
fn values_stay_small() {
    assert_eq!(std::mem::size_of::<Value>(), 24);
    assert_eq!(std::mem::size_of::<Object>(), 32);
    fn shared<T: Send + Sync>() {}
    shared::<Value>();
}

#[test]
fn floats_look_like_python() {
    for (value, text) in [
        (595.0, "595.0"),
        (-0.0, "-0.0"),
        (0.05, "0.05"),
        (-841.89, "-841.89"),
        (0.1 + 0.2, "0.30000000000000004"),
        (0.0001, "0.0001"),
        (0.00001, "1e-05"),
        (1.5e-7, "1.5e-07"),
        (999999999999999.9, "999999999999999.9"),
        (1e15, "1000000000000000.0"),
        (9999999999999998.0, "9999999999999998.0"),
        (1e16, "1e+16"),
        (-1.5e300, "-1.5e+300"),
        (18515642.0 / 32768.0, "565.0525512695312"),
        (2f64.powi(-25), "2.9802322387695312e-08"),
        (2f64.powi(-24), "5.960464477539063e-08"),
        (2f64.powi(-24) * 3.0, "1.7881393432617188e-07"),
        (5e-324, "5e-324"),
        (f64::MAX, "1.7976931348623157e+308"),
        (f64::NAN, "NaN"),
        (f64::NEG_INFINITY, "-Infinity"),
    ] {
        assert_eq!(dumps(&value.into(), Style::default()), text);
    }
}

#[test]
fn numbers_parse_exactly() {
    assert_eq!(parse("-0").unwrap(), Value::Int(0));
    assert!(parse("-0.0").unwrap().as_f64().unwrap().is_sign_negative());
    assert_eq!(parse("1e999").unwrap(), Value::Float(f64::INFINITY));
    assert_eq!(parse("-9223372036854775808").unwrap(), Value::Int(i64::MIN));
    assert_eq!(parse("9007199254740993.0").unwrap(), Value::Float(9007199254740992.0));
    assert_eq!(parse("0.000000000000000000001").unwrap(), Value::Float(1e-21));
    assert_eq!(round("[9223372036854775808, -123456789012345678901234567890]"), "[9223372036854775808, -123456789012345678901234567890]");
    assert_eq!(Value::from(u64::MAX), parse("18446744073709551615").unwrap());
    assert!(parse(&"9".repeat(4300)).is_ok() && parse(&"9".repeat(4301)).is_err());
}

#[test]
fn errors_match_python() {
    for (text, message) in [
        ("", "Expecting value: line 1 column 1 (char 0)"),
        ("\u{FEFF}1", "Unexpected UTF-8 BOM (decode using utf-8-sig): line 1 column 1 (char 0)"),
        ("[1,\n 中]", "Expecting value: line 2 column 2 (char 5)"),
        ("[1,]", "Expecting value: line 1 column 4 (char 3)"),
        ("[1 2]", "Expecting ',' delimiter: line 1 column 4 (char 3)"),
        ("{\"中\" 1}", "Expecting ':' delimiter: line 1 column 6 (char 5)"),
        ("{\"a\":1,}", "Expecting property name enclosed in double quotes: line 1 column 8 (char 7)"),
        ("\"中\n\"", "Invalid control character at: line 1 column 3 (char 2)"),
        ("[\"abc", "Unterminated string starting at: line 1 column 2 (char 1)"),
        ("\"\\x\"", "Invalid \\escape: line 1 column 2 (char 1)"),
        ("\"\\u12g4\"", "Invalid \\uXXXX escape: line 1 column 3 (char 2)"),
        ("\"\\u12中\"", "Invalid \\uXXXX escape: line 1 column 3 (char 2)"),
        ("01", "Extra data: line 1 column 2 (char 1)"),
        ("1.", "Extra data: line 1 column 2 (char 1)"),
        ("-", "Expecting value: line 1 column 1 (char 0)"),
    ] {
        assert_eq!(error(text), message, "{text}");
    }
    assert_eq!(parse_bytes(b"[\n\xFF]").unwrap_err().line, 2);
}

#[test]
fn strings_escape_like_python() {
    let text = "\"/\\\u{8}\u{c}\n\r\t\u{1}\u{7f}é中😀";
    let value = Value::from(text);
    assert_eq!(dumps(&value, Style::default()), r#""\"/\\\b\f\n\r\t\u0001\u007f\u00e9\u4e2d\ud83d\ude00""#);
    assert_eq!(dumps(&value, Style::utf8(None)), "\"\\\"/\\\\\\b\\f\\n\\r\\t\\u0001\u{7f}é中😀\"");
    assert_eq!(parse(&dumps(&value, Style::default())).unwrap(), value);
    // 特殊字符落在 8 字节块的每个位置上都要认出来。
    for i in 0..40 {
        for special in ['"', '\\', '\n', '\u{1f}', '中', '\u{7f}'] {
            let text = format!("{}{special}{}", "a".repeat(i), "é".repeat(9));
            for style in [Style::default(), Style::utf8(None)] {
                assert_eq!(parse(&dumps(&text.as_str().into(), style)).unwrap().as_str(), Some(&*text));
            }
        }
    }
}

#[test]
fn lone_surrogates_survive() {
    for text in [r#""\ud800""#, r#""a\udfff\ud800b""#, r#""\udc00\ud800""#, r#""\ud800\ud83d\ude00""#, r#"{"\udbff": 1}"#] {
        assert_eq!(round(text), text);
        let utf8 = dumps(&parse(text).unwrap(), Style::utf8(None));
        assert_eq!(round(&utf8), text);
    }
    assert_eq!(parse(r#""\ud800x""#).unwrap().as_str().unwrap().chars().count(), 2);
    // 被借用的那段私用字符，原文里真有时也不变。
    for c in ['\u{10F7FF}', '\u{10F800}', '\u{10FC00}', '\u{10FFFF}', '\u{100000}'] {
        let raw = format!("\"a{c}b\\n\"");
        let value = parse(&raw).unwrap();
        assert_eq!(dumps(&value, Style::utf8(None)), raw);
        assert_eq!(parse(&dumps(&value, Style::default())).unwrap(), value);
    }
}

#[test]
fn styles_match_python() {
    let value = parse(r#"{"b": [1, [], {}], "a": {"é": null, "Z": true}}"#).unwrap();
    assert_eq!(dumps(&value, Style { separators: Style::COMPACT, ..Style::default() }), r#"{"b":[1,[],{}],"a":{"\u00e9":null,"Z":true}}"#);
    assert_eq!(dumps(&value, Style { sort_keys: true, ..Style::utf8(None) }), r#"{"a": {"Z": true, "é": null}, "b": [1, [], {}]}"#);
    assert_eq!(dumps(&value["b"], Style::utf8(Some(2))), "[\n  1,\n  [],\n  {}\n]");
    assert_eq!(dumps(&value["b"], Style::utf8(Some(0))), "[\n1,\n[],\n{}\n]");
}

#[test]
fn objects_behave_like_dict() {
    let value = parse(r#"{"a": 1, "b": 2, "a": 3}"#).unwrap();
    assert_eq!(dumps(&value, Style::default()), r#"{"a": 3, "b": 2}"#);
    assert_eq!(value, object! { "b" => 2, "a" => 3 });
    for count in [SMALL - 1, SMALL, SMALL + 1, 1000] {
        let pairs = || (0..count).chain(0..count).map(|i| (i.to_string(), i));
        let mut object: Object = pairs().collect();
        let mut same = Object::new();
        pairs().for_each(|(key, value)| drop(same.insert(key, value)));
        assert_eq!((object.len(), &object), (count, &same));
        assert_eq!(object.remove("3"), Some(Value::Int(3)));
        assert_eq!((object.get("3"), object.get("4"), object.len()), (None, Some(&Value::Int(4)), count - 1));
        object.insert("3", "new");
        assert_eq!(object.iter().next_back().unwrap().0, "3");
        object.retain(|key, _| key.len() == 1);
        assert_eq!((object.len(), object.get("3")), (10, Some(&"new".into())));
    }
}

#[test]
fn building_and_reading() {
    let mut value = object! { "page" => 1usize, "bbox" => array![0.0, 595.5], "none" => None::<i64>, "tags" => vec!["a", "b"] };
    assert_eq!(dumps(&value, Style::default()), r#"{"page": 1, "bbox": [0.0, 595.5], "none": null, "tags": ["a", "b"]}"#);
    assert_eq!((value["bbox"][1].as_f64(), value["tags"][0].as_str()), (Some(595.5), Some("a")));
    assert!(value["missing"][3]["x"].is_null());
    value.get_mut("tags").and_then(Value::as_array_mut).unwrap().push(7.into());
    let object = value.as_object_mut().unwrap();
    assert_eq!(object.get_mut("tags").unwrap().take(), array!["a", "b", 7]);
    assert!(object.get("tags").unwrap().is_null());
}

#[test]
fn deep_nesting_is_an_error_not_a_crash() {
    // 普通线程的 2 兆栈，调试构建也够用（发布构建不到 256 KB）。
    let check = || {
        for (open, close) in [("[", "]"), ("{\"a\":", "}")] {
            let nested = |depth: usize| format!("{}1{}", open.repeat(depth), close.repeat(depth));
            let value = parse(&nested(MAX_DEPTH)).unwrap();
            assert_eq!(value.clone(), value);
            assert_eq!(dumps(&value, Style::utf8(Some(1))).lines().count(), 2 * MAX_DEPTH + 1);
            assert_eq!(parse(&nested(MAX_DEPTH + 1)).unwrap_err().message, "Nesting too deep");
            assert!(parse(&open.repeat(1_000_000)).is_err());
        }
    };
    std::thread::Builder::new().stack_size(1 << 21).spawn(check).unwrap().join().unwrap();
}

#[test]
fn damaged_input_never_panics() {
    let good = r#"{"a": [1, -2.5e3, "x\ud83d\ude00\n中"], "b": {"c": null, "d": [true, NaN, -Infinity]}}"#.as_bytes();
    for i in 0..good.len() {
        let _ = parse_bytes(&good[..i]);
        for byte in 0..=255 {
            let mut broken = good.to_vec();
            broken[i] = byte;
            if let Ok(value) = parse_bytes(&broken) {
                let text = dumps(&value, Style::default());
                assert_eq!(dumps(&parse(&text).unwrap(), Style::default()), text);
            }
        }
    }
}

/// `raw_decode`：读完一个值就停，返回停在哪个字节。
#[test]
fn prefix_stops_after_the_first_value() {
    assert_eq!(parse_prefix("{\"码\": 1} tail").unwrap(), (object! { "码" => 1 }, 10));
    assert!(parse_prefix("{\"a\": ").is_err());
}
