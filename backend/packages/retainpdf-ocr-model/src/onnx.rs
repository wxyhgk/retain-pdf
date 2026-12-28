//! 读 ONNX 文件：protobuf 里只取推理要用的那几个字段。
use crate::tensor::Tensor;
use crate::Result;
use std::collections::HashMap;

pub struct Model {
    pub nodes: Vec<Node>,
    pub weights: HashMap<String, Tensor>,
    pub input: String,
    pub output: String,
    pub metadata: HashMap<String, String>,
}

#[derive(Default)]
pub struct Node {
    pub op: String,
    pub inputs: Vec<String>,
    pub outputs: Vec<String>,
    pub attributes: HashMap<String, Attribute>,
}

pub enum Attribute {
    Float(f32),
    Int(i64),
    Ints(Vec<i64>),
    Text(String),
}

enum Field<'a> {
    Number(u64),
    /// 4 字节、8 字节的定长数也放这里。
    Bytes(&'a [u8]),
}

impl<'a> Field<'a> {
    fn number(&self) -> Result<i64> {
        match self {
            Field::Number(value) => Ok(*value as i64),
            Field::Bytes(_) => Err("模型文件有误：该是整数".into()),
        }
    }

    fn bytes(&self) -> Result<&'a [u8]> {
        match self {
            Field::Bytes(value) => Ok(value),
            Field::Number(_) => Err("模型文件有误：该是字节串".into()),
        }
    }

    fn text(&self) -> Result<String> {
        String::from_utf8(self.bytes()?.to_vec()).map_err(|_| "模型文件有误：文字不是 UTF-8".into())
    }

    /// 一串整数，挤在一起写、分开写都行。
    fn push_to(&self, out: &mut Vec<i64>) -> Result<()> {
        match self {
            Field::Number(value) => out.push(*value as i64),
            Field::Bytes(mut rest) => {
                while !rest.is_empty() {
                    out.push(varint(&mut rest)? as i64);
                }
            }
        }
        Ok(())
    }
}

fn varint(data: &mut &[u8]) -> Result<u64> {
    let mut value = 0;
    for shift in (0..64).step_by(7) {
        let byte = take(data, 1)?[0];
        value |= u64::from(byte & 0x7f) << shift;
        if byte < 0x80 {
            return Ok(value);
        }
    }
    Err("模型文件有误：整数太长".into())
}

fn take<'a>(data: &mut &'a [u8], count: u64) -> Result<&'a [u8]> {
    let split = usize::try_from(count).ok().and_then(|count| data.split_at_checked(count));
    let (head, rest) = split.ok_or("模型文件不完整")?;
    *data = rest;
    Ok(head)
}

fn fields(mut data: &[u8]) -> Result<Vec<(u64, Field<'_>)>> {
    let mut out = Vec::new();
    while !data.is_empty() {
        let key = varint(&mut data)?;
        let field = match key & 7 {
            0 => Field::Number(varint(&mut data)?),
            1 => Field::Bytes(take(&mut data, 8)?),
            2 => {
                let length = varint(&mut data)?;
                Field::Bytes(take(&mut data, length)?)
            }
            5 => Field::Bytes(take(&mut data, 4)?),
            _ => return Err("模型文件有误：不认识的字段类型".into()),
        };
        out.push((key >> 3, field));
    }
    Ok(out)
}

impl Model {
    pub fn parse(data: &[u8]) -> Result<Self> {
        let mut model = Model {
            nodes: Vec::new(),
            weights: HashMap::new(),
            input: String::new(),
            output: String::new(),
            metadata: HashMap::new(),
        };
        for (id, field) in fields(data)? {
            match id {
                7 => model.graph(field.bytes()?)?,
                14 => {
                    let [key, value] = pair(field.bytes()?)?;
                    model.metadata.insert(key, value);
                }
                _ => {}
            }
        }
        Ok(model)
    }

    fn graph(&mut self, data: &[u8]) -> Result<()> {
        for (id, field) in fields(data)? {
            match id {
                1 => self.nodes.push(node(field.bytes()?)?),
                5 => {
                    let (name, tensor) = tensor(field.bytes()?)?;
                    self.weights.insert(name, tensor);
                }
                11 => self.input = pair(field.bytes()?).map(|[name, _]| name)?,
                12 => self.output = pair(field.bytes()?).map(|[name, _]| name)?,
                _ => {}
            }
        }
        Ok(())
    }
}

/// 1 号、2 号字段都是文字的小结构；2 号不是文字（输入输出的形状）就空着。
fn pair(data: &[u8]) -> Result<[String; 2]> {
    let mut out = [String::new(), String::new()];
    for (id, field) in fields(data)? {
        match id {
            1 => out[0] = field.text()?,
            2 => out[1] = field.text().unwrap_or_default(),
            _ => {}
        }
    }
    Ok(out)
}

fn node(data: &[u8]) -> Result<Node> {
    let mut node = Node::default();
    for (id, field) in fields(data)? {
        match id {
            1 => node.inputs.push(field.text()?),
            2 => node.outputs.push(field.text()?),
            4 => node.op = field.text()?,
            5 => {
                let (name, value) = attribute(field.bytes()?)?;
                node.attributes.extend(value.map(|value| (name, value)));
            }
            _ => {}
        }
    }
    Ok(node)
}

fn attribute(data: &[u8]) -> Result<(String, Option<Attribute>)> {
    let (mut name, mut kind) = (String::new(), 0);
    let (mut float, mut int, mut text, mut ints) = (0.0, 0, String::new(), Vec::new());
    for (id, field) in fields(data)? {
        match id {
            1 => name = field.text()?,
            2 => float = floats(field.bytes()?).first().copied().unwrap_or(0.0),
            3 => int = field.number()?,
            4 => text = field.text()?,
            8 => field.push_to(&mut ints)?,
            20 => kind = field.number()?,
            _ => {}
        }
    }
    let value = match kind {
        1 => Some(Attribute::Float(float)),
        2 => Some(Attribute::Int(int)),
        3 => Some(Attribute::Text(text)),
        7 => Some(Attribute::Ints(ints)),
        _ => None,
    };
    Ok((name, value))
}

fn floats(data: &[u8]) -> Vec<f32> {
    data.as_chunks().0.iter().map(|bytes| f32::from_le_bytes(*bytes)).collect()
}

fn tensor(data: &[u8]) -> Result<(String, Tensor)> {
    let (mut shape, mut kind, mut name, mut raw) = (Vec::new(), 0, String::new(), &[][..]);
    for (id, field) in fields(data)? {
        match id {
            1 => field.push_to(&mut shape)?,
            2 => kind = field.number()?,
            8 => name = field.text()?,
            9 => raw = field.bytes()?,
            _ => {}
        }
    }
    let data = match kind {
        1 => floats(raw),
        7 => raw.as_chunks().0.iter().map(|bytes| i64::from_le_bytes(*bytes) as f32).collect(),
        _ => return Err(format!("模型里 {name} 的数据类型 {kind} 不支持")),
    };
    let shape = shape.into_iter().map(|size| usize::try_from(size).map_err(|_| "模型文件有误：尺寸是负的".to_string()));
    Ok((name, Tensor::new(shape.collect::<Result<_>>()?, data)?))
}
