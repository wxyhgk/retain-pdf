//! JSON Schema 换成 OpenAI strict 认的写法。
use retainpdf_json::{array, object, Object, Value};

/// 每层对象都不许有别的键、键全部必填；原来可以不写的改成可以是 null，交回 null 就是没写。
pub fn strict_json_schema(schema: &Value) -> Value {
    let mut schema = schema.clone();
    close(&mut schema);
    schema
}

/// 按 schema 的结构走，不按键名乱扫：字段名正好叫 `type`、`properties` 也不会认错。
fn close(node: &mut Value) {
    let Some(node) = node.as_object_mut() else { return };
    if node.get("type").and_then(Value::as_str) == Some("object") || node.get("properties").is_some_and(|it| it.as_object().is_some()) {
        let required: Vec<Value> = node.get("required").and_then(Value::as_array).unwrap_or_default().to_vec();
        let mut properties = match node.get_mut("properties").map(Value::take) {
            Some(Value::Object(properties)) => *properties,
            _ => Object::new(),
        };
        for (key, property) in properties.iter_mut() {
            close(property);
            if !required.iter().any(|name| name.as_str() == Some(key)) {
                allow_null(property);
            }
        }
        let names: Vec<Value> = properties.iter().map(|(key, _)| key.into()).collect();
        node.insert("properties", properties);
        node.insert("additionalProperties", false);
        node.insert("required", names);
    }
    if let Some(items) = node.get_mut("items") {
        close(items);
    }
    for keyword in ["anyOf", "oneOf", "allOf", "prefixItems"] {
        node.get_mut(keyword).and_then(Value::as_array_mut).into_iter().flatten().for_each(close);
    }
    for keyword in ["$defs", "definitions"] {
        if let Some(children) = node.get_mut(keyword).and_then(Value::as_object_mut) {
            children.iter_mut().for_each(|(_, child)| close(child));
        }
    }
}

/// 有没有给文字限长度（`maxLength`）。
pub fn has_length_caps(schema: &Value) -> bool {
    match schema {
        Value::Object(node) => node.iter().any(|(key, child)| is_cap(key, child) || has_length_caps(child)),
        Value::Array(items) => items.iter().any(has_length_caps),
        _ => false,
    }
}

/// 去掉 `maxLength`：有的服务商见了它整个请求都拒。
pub fn without_length_caps(schema: &Value) -> Value {
    match schema {
        Value::Object(node) => {
            let kept = node.iter().filter(|(key, child)| !is_cap(key, child));
            kept.map(|(key, child)| (key, without_length_caps(child))).collect::<Object>().into()
        }
        Value::Array(items) => items.iter().map(without_length_caps).collect::<Vec<_>>().into(),
        other => other.clone(),
    }
}

/// 字段正好叫这个名字的，后面跟的是对象，不是数字。
fn is_cap(key: &str, child: &Value) -> bool {
    key == "maxLength" && child.as_i64().is_some()
}

fn allow_null(schema: &mut Value) {
    let Some(node) = schema.as_object_mut() else { return };
    let kind = match node.get("type") {
        Some(Value::String(kind)) if **kind != *"null" => array![&**kind, "null"],
        Some(Value::Array(kinds)) if !kinds.iter().any(|kind| kind.as_str() == Some("null")) => {
            kinds.iter().cloned().chain(["null".into()]).collect::<Vec<_>>().into()
        }
        Some(kind @ (Value::String(_) | Value::Array(_))) => kind.clone(),
        _ => {
            let plain = schema.take();
            *schema = object! { "anyOf" => array![plain, object! { "type" => "null" }] };
            return;
        }
    };
    node.insert("type", kind);
    if let Some(Value::Array(choices)) = node.get_mut("enum") {
        if !choices.iter().any(Value::is_null) {
            choices.push(Value::Null);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::{parse, to_string, Style};

    #[test]
    fn optional_fields_become_nullable() {
        let schema = r#"{"type": "object", "properties": {"type": {"type": "string"}, "n": {"enum": [1]}}, "required": ["type"]}"#;
        assert_eq!(
            to_string(&strict_json_schema(&parse(schema).unwrap()), &Style::default()),
            r#"{"type": "object", "properties": {"type": {"type": "string"}, "n": {"anyOf": [{"enum": [1]}, {"type": "null"}]}}, "required": ["type", "n"], "additionalProperties": false}"#
        );
    }
}
