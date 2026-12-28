//! PDF 函数：数进、数出。颜色转换和渐变用。

use crate::document::Document;
use crate::lexer::Lexer;
use crate::object::{Dict, Object};

const MAX_DEPTH: usize = 8;
const MAX_SAMPLES: usize = 1 << 24;

#[derive(Debug, Clone)]
pub(crate) struct Function {
    domain: Vec<[f64; 2]>,
    range: Vec<[f64; 2]>,
    kind: Kind,
}

#[derive(Debug, Clone)]
enum Kind {
    Identity,
    /// 几个函数各出一个数。
    Several(Vec<Function>),
    Sampled { size: Vec<usize>, encode: Vec<[f64; 2]>, samples: Vec<f32>, outputs: usize },
    Exponential { start: Vec<f64>, end: Vec<f64>, power: f64 },
    Stitching { functions: Vec<Function>, bounds: Vec<f64>, encode: Vec<[f64; 2]> },
    Program(Vec<Step>),
}

#[derive(Debug, Clone)]
enum Step {
    Number(f64),
    Operator(String),
    /// `{…} if`，或 `{…} {…} ifelse`。
    Branch(Vec<Step>, Vec<Step>),
}

fn pairs(document: &Document, dict: &Dict, key: &str) -> Vec<[f64; 2]> {
    let items = document.lookup(dict, key).as_array().unwrap_or_default();
    let number = |object: &Object| document.resolve(object).as_f64().unwrap_or(0.0);
    items.chunks_exact(2).map(|pair| [number(&pair[0]), number(&pair[1])]).collect()
}

fn list(document: &Document, dict: &Dict, key: &str) -> Option<Vec<f64>> {
    let items = document.lookup(dict, key).as_array()?;
    Some(items.iter().map(|item| document.resolve(item).as_f64().unwrap_or(0.0)).collect())
}

fn between(value: f64, [low, high]: [f64; 2]) -> f64 {
    value.max(low).min(high.max(low))
}

fn map(value: f64, [a, b]: [f64; 2], [c, d]: [f64; 2]) -> f64 {
    if a == b { c } else { c + (value - a) * (d - c) / (b - a) }
}

impl Function {
    pub fn load(document: &Document, object: &Object) -> Option<Self> {
        Self::load_at(document, object, 0)
    }

    fn load_at(document: &Document, object: &Object, depth: usize) -> Option<Self> {
        let object = document.resolve(object);
        if depth > MAX_DEPTH {
            return None;
        }
        if let Some(items) = object.as_array() {
            let functions = items.iter().map(|item| Self::load_at(document, item, depth + 1)).collect::<Option<Vec<_>>>()?;
            return Some(Self { domain: Vec::new(), range: Vec::new(), kind: Kind::Several(functions) });
        }
        let Some(dict) = object.as_dict() else {
            return Some(Self { domain: Vec::new(), range: Vec::new(), kind: Kind::Identity });
        };
        let (domain, range) = (pairs(document, dict, "Domain"), pairs(document, dict, "Range"));
        let kind = match document.lookup(dict, "FunctionType").as_int()? {
            0 => sampled(document, object, &domain, &range)?,
            2 => {
                let start = list(document, dict, "C0").unwrap_or_else(|| vec![0.0]);
                let end = list(document, dict, "C1").unwrap_or_else(|| vec![1.0]);
                Kind::Exponential { start, end, power: document.lookup(dict, "N").as_f64().unwrap_or(1.0) }
            }
            3 => {
                let functions = document.lookup(dict, "Functions").as_array()?;
                let functions = functions.iter().map(|item| Self::load_at(document, item, depth + 1)).collect::<Option<Vec<_>>>()?;
                let bounds = list(document, dict, "Bounds").unwrap_or_default();
                let mut encode = pairs(document, dict, "Encode");
                encode.resize(functions.len(), [0.0, 1.0]);
                if functions.is_empty() || bounds.len() + 1 < functions.len() || domain.is_empty() {
                    return None;
                }
                Kind::Stitching { functions, bounds, encode }
            }
            4 => {
                let decoded = document.decode(object.as_stream()?).ok()?;
                let mut lexer = Lexer::new(&decoded.data, 0);
                lexer.skip_space();
                if lexer.peek() != Some(b'{') {
                    return None;
                }
                lexer.pos += 1;
                Kind::Program(program(&mut lexer, 0))
            }
            _ => return None,
        };
        Some(Self { domain, range, kind })
    }

    pub fn eval(&self, input: &[f64]) -> Vec<f64> {
        let input: Vec<f64> =
            input.iter().enumerate().map(|(i, value)| self.domain.get(i).map_or(*value, |domain| between(*value, *domain))).collect();
        let first = input.first().copied().unwrap_or(0.0);
        let mut out = match &self.kind {
            Kind::Identity => input,
            Kind::Several(functions) => functions.iter().filter_map(|function| function.eval(&input).first().copied()).collect(),
            Kind::Sampled { size, encode, samples, outputs } => {
                // 每个输入落在两个样本之间，2^n 个角按比例混
                let mut corners = vec![(0usize, 1.0f64)];
                let mut stride = 1;
                for (i, size) in size.iter().enumerate() {
                    let value = input.get(i).copied().unwrap_or(0.0);
                    let at = map(value, self.domain[i], encode[i]).clamp(0.0, (*size - 1) as f64);
                    let low = (at as usize).min(size.saturating_sub(2));
                    let part = at - low as f64;
                    let mut next = Vec::with_capacity(corners.len() * 2);
                    for (offset, weight) in corners {
                        next.push((offset + low * stride, weight * (1.0 - part)));
                        if part > 0.0 {
                            next.push((offset + (low + 1) * stride, weight * part));
                        }
                    }
                    corners = next;
                    stride *= size;
                }
                let sample = |index: usize| samples.get(index).map_or(0.0, |sample| f64::from(*sample));
                (0..*outputs).map(|j| corners.iter().map(|(at, weight)| sample(at * outputs + j) * weight).sum()).collect()
            }
            Kind::Exponential { start, end, power } => {
                let t = if *power == 1.0 { first } else { first.powf(*power) };
                start.iter().zip(end).map(|(start, end)| start + t * (end - start)).collect()
            }
            Kind::Stitching { functions, bounds, encode } => {
                let bounds = &bounds[..functions.len() - 1];
                let at = bounds.iter().take_while(|bound| first >= **bound).count();
                let low = if at == 0 { self.domain[0][0] } else { bounds[at - 1] };
                let high = bounds.get(at).copied().unwrap_or(self.domain[0][1]);
                functions[at].eval(&[map(first, [low, high], encode[at])])
            }
            Kind::Program(steps) => {
                let mut stack = input;
                run(steps, &mut stack);
                let extra = stack.len().saturating_sub(self.range.len());
                stack.split_off(extra)
            }
        };
        for (value, range) in out.iter_mut().zip(&self.range) {
            *value = between(*value, *range);
        }
        out
    }
}

fn sampled(document: &Document, object: &Object, domain: &[[f64; 2]], range: &[[f64; 2]]) -> Option<Kind> {
    let stream = object.as_stream()?;
    let size: Vec<usize> = list(document, &stream.dict, "Size")?.iter().map(|size| (*size as usize).max(1)).collect();
    let bits = document.lookup(&stream.dict, "BitsPerSample").as_int().filter(|bits| (1..=32).contains(bits))? as usize;
    let outputs = range.len();
    let count = size.iter().try_fold(outputs, |count, size| count.checked_mul(*size)).filter(|count| *count <= MAX_SAMPLES)?;
    if size.is_empty() || size.len() != domain.len() || size.len() > 8 || outputs == 0 {
        return None;
    }
    let mut encode = pairs(document, &stream.dict, "Encode");
    for i in encode.len()..size.len() {
        encode.push([0.0, (size[i] - 1) as f64]);
    }
    let decode = pairs(document, &stream.dict, "Decode");
    let data = document.decode(stream).ok()?.data;
    let largest = ((1u64 << bits) - 1) as f64;
    let sample = |index: usize| {
        let start = index * bits;
        let value = (start..start + bits).fold(0u64, |value, bit| {
            let byte = data.get(bit / 8).copied().unwrap_or(0);
            value << 1 | u64::from(byte >> (7 - bit % 8) & 1)
        });
        let target = decode.get(index % outputs).copied().unwrap_or(range[index % outputs]);
        map(value as f64, [0.0, largest], target) as f32
    };
    Some(Kind::Sampled { size, encode, samples: (0..count).map(sample).collect(), outputs })
}

/// `{` 已经读掉，读到配对的 `}`。
fn program(lexer: &mut Lexer<'_>, depth: usize) -> Vec<Step> {
    let mut steps = Vec::new();
    let mut blocks: Vec<Vec<Step>> = Vec::new();
    loop {
        lexer.skip_space();
        match lexer.peek() {
            None => return steps,
            Some(b'}') => {
                lexer.pos += 1;
                return steps;
            }
            Some(b'{') => {
                lexer.pos += 1;
                if depth > 32 {
                    return steps;
                }
                blocks.push(program(lexer, depth + 1));
            }
            Some(_) => {
                if let Some(value) = lexer.object() {
                    match value {
                        Object::Bool(value) => steps.push(Step::Number(f64::from(u8::from(value)))),
                        value => steps.push(Step::Number(value.as_f64().unwrap_or(0.0))),
                    }
                    continue;
                }
                let name = String::from_utf8_lossy(lexer.token()).into_owned();
                match name.as_str() {
                    "" => lexer.pos += 1,
                    "if" => steps.push(Step::Branch(blocks.pop().unwrap_or_default(), Vec::new())),
                    "ifelse" => {
                        let otherwise = blocks.pop().unwrap_or_default();
                        steps.push(Step::Branch(blocks.pop().unwrap_or_default(), otherwise));
                    }
                    _ => steps.push(Step::Operator(name)),
                }
            }
        }
    }
}

const MAX_STACK: usize = 256;

fn run(steps: &[Step], stack: &mut Vec<f64>) {
    for step in steps {
        let mut pop = || stack.pop().unwrap_or(0.0);
        let flag = |value: bool| f64::from(u8::from(value));
        let value = match step {
            Step::Number(value) => *value,
            Step::Branch(yes, no) => {
                let branch = if pop() != 0.0 { yes } else { no };
                run(branch, stack);
                continue;
            }
            Step::Operator(name) => match name.as_str() {
                "abs" => pop().abs(),
                "neg" => -pop(),
                "ceiling" => pop().ceil(),
                "floor" => pop().floor(),
                "round" => (pop() + 0.5).floor(),
                "truncate" | "cvi" => pop().trunc(),
                "cvr" => pop(),
                "sqrt" => pop().max(0.0).sqrt(),
                "sin" => pop().to_radians().sin(),
                "cos" => pop().to_radians().cos(),
                "ln" => pop().ln(),
                "log" => pop().log10(),
                "not" => {
                    let value = pop();
                    if value == 0.0 || value == 1.0 { 1.0 - value } else { !(value as i64) as f64 }
                }
                "true" => 1.0,
                "false" => 0.0,
                "pop" => {
                    pop();
                    continue;
                }
                "dup" => {
                    let value = pop();
                    stack.push(value);
                    value
                }
                "exch" => {
                    let (b, a) = (pop(), pop());
                    stack.push(b);
                    a
                }
                "copy" => {
                    let count = (pop() as usize).min(stack.len()).min(MAX_STACK);
                    stack.extend_from_within(stack.len() - count..);
                    stack.truncate(MAX_STACK);
                    continue;
                }
                "index" => {
                    let index = pop() as usize;
                    stack.len().checked_sub(index + 1).map_or(0.0, |at| stack[at])
                }
                "roll" => {
                    let (shift, count) = (pop() as i64, pop() as usize);
                    if count > 0 && count <= stack.len() {
                        let start = stack.len() - count;
                        stack[start..].rotate_right(shift.rem_euclid(count as i64) as usize);
                    }
                    continue;
                }
                name => {
                    let (b, a) = (pop(), pop());
                    match name {
                        "add" => a + b,
                        "sub" => a - b,
                        "mul" => a * b,
                        "div" => if b == 0.0 { 0.0 } else { a / b },
                        "idiv" => if b as i64 == 0 { 0.0 } else { (a as i64).wrapping_div(b as i64) as f64 },
                        "mod" => if b as i64 == 0 { 0.0 } else { (a as i64).wrapping_rem(b as i64) as f64 },
                        "exp" => a.powf(b),
                        "atan" => a.atan2(b).to_degrees().rem_euclid(360.0),
                        "eq" => flag(a == b),
                        "ne" => flag(a != b),
                        "gt" => flag(a > b),
                        "ge" => flag(a >= b),
                        "lt" => flag(a < b),
                        "le" => flag(a <= b),
                        "and" => (a as i64 & b as i64) as f64,
                        "or" => (a as i64 | b as i64) as f64,
                        "xor" => (a as i64 ^ b as i64) as f64,
                        "bitshift" => {
                            let shift = (b as i64).clamp(-63, 63);
                            (if shift >= 0 { (a as i64).wrapping_shl(shift as u32) } else { a as i64 >> -shift }) as f64
                        }
                        _ => 0.0,
                    }
                }
            },
        };
        if stack.len() < MAX_STACK {
            stack.push(value);
        }
    }
}
