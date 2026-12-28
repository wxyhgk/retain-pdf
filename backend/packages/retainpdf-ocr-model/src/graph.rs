//! 把模型文件里的计算图排成一串步骤，照着算。只认这两个模型用到的算子（opset 11）。
use crate::conv::{conv, conv_transpose, enlarge, matmul, pool, Pool, Window};
use crate::onnx::{Attribute, Model, Node};
use crate::tensor::{erf, sigmoid, softmax, Tensor};
use crate::Result;
use std::collections::HashMap;
use std::sync::Arc;

enum Op {
    Conv { groups: usize, window: Window },
    ConvTranspose(Window),
    Pool { kernel: [usize; 2], window: Window, kind: Pool },
    Resize,
    Relu,
    Sigmoid,
    Erf,
    Sqrt,
    HardSigmoid { alpha: f32, beta: f32 },
    Add,
    Sub,
    Mul,
    Div,
    Pow,
    BatchNormalization { epsilon: f32 },
    /// `None`：高、宽两个轴。
    Mean { axes: Option<Vec<i64>>, keep: bool },
    Softmax { axis: i64 },
    MatMul,
    Concat { axis: i64 },
    Reshape,
    Transpose(Vec<i64>),
    Slice,
    Squeeze(Vec<i64>),
    Unsqueeze(Vec<i64>),
    Shape,
}

struct Step {
    name: String,
    op: Op,
    /// 从哪几格取输入；`true` 表示后面再也用不到，可以拿走、就地改。
    inputs: Vec<(usize, bool)>,
    output: usize,
}

/// 一个能跑的模型：一个输入，一个输出。
pub struct Graph {
    steps: Vec<Step>,
    /// 每个中间结果占一格，0 是输入，权重事先放好。
    slots: Vec<Option<Arc<Tensor>>>,
    output: usize,
}

impl Graph {
    /// 用掉 `model` 里的节点和权重。
    pub fn new(model: &mut Model) -> Result<Self> {
        let mut slots = vec![None];
        let mut places = HashMap::from([(std::mem::take(&mut model.input), 0)]);
        for (name, tensor) in model.weights.drain() {
            places.insert(name, slots.len());
            slots.push(Some(Arc::new(tensor)));
        }
        let weights = slots.len();
        let mut steps: Vec<Step> = Vec::new();
        for node in model.nodes.drain(..) {
            let place = |name: &String| places.get(name).copied().ok_or_else(|| format!("找不到 {name}"));
            let inputs = node.inputs.iter().map(place).collect::<Result<Vec<_>>>()?;
            let [output] = &node.outputs[..] else { return Err(format!("{} 要正好一个输出", node.op)) };
            if node.op == "Identity" {
                let [input] = inputs[..] else { return Err("Identity 要正好一个输入".into()) };
                places.insert(output.clone(), input);
                continue;
            }
            places.insert(output.clone(), slots.len());
            let inputs = inputs.into_iter().map(|input| (input, false)).collect();
            steps.push(Step { op: Op::new(&node)?, name: node.op, inputs, output: slots.len() });
            slots.push(None);
        }
        let output = *places.get(&model.output).ok_or("模型没有输出")?;
        let mut seen = vec![false; slots.len()];
        seen[output] = true;
        for (slot, is_last) in steps.iter_mut().rev().flat_map(|step| step.inputs.iter_mut().rev()) {
            *is_last = !std::mem::replace(&mut seen[*slot], true) && !(1..weights).contains(slot);
        }
        Ok(Self { steps, slots, output })
    }

    pub fn run(&self, input: Tensor) -> Result<Tensor> {
        let mut slots = self.slots.clone();
        slots[0] = Some(Arc::new(input));
        for step in &self.steps {
            let take = |(slot, is_last): &(usize, bool)| if *is_last { slots[*slot].take() } else { slots[*slot].clone() };
            let inputs = step.inputs.iter().map(take).collect::<Option<Vec<_>>>().ok_or("计算图的顺序不对")?;
            let output = step.op.run(inputs).map_err(|error| format!("{}：{error}", step.name))?;
            slots[step.output] = Some(Arc::new(output));
        }
        slots[self.output].take().map(owned).ok_or_else(|| "模型没有算出结果".into())
    }
}

fn owned(tensor: Arc<Tensor>) -> Tensor {
    Arc::try_unwrap(tensor).unwrap_or_else(|tensor| (*tensor).clone())
}

impl Op {
    fn new(node: &Node) -> Result<Self> {
        let int = |name: &str, default: i64| match node.attributes.get(name) {
            Some(Attribute::Int(value)) => *value,
            _ => default,
        };
        let float = |name: &str, default: f32| match node.attributes.get(name) {
            Some(Attribute::Float(value)) => *value,
            _ => default,
        };
        let text = |name: &str| match node.attributes.get(name) {
            Some(Attribute::Text(value)) => value.as_str(),
            _ => "",
        };
        let ints = |name: &str| match node.attributes.get(name) {
            Some(Attribute::Ints(values)) => values.clone(),
            _ => Vec::new(),
        };
        let unsupported = || format!("{} 的这种写法不支持", node.op);
        let pair = |name: &str| match ints(name)[..] {
            [] => Ok([1, 1]),
            [a @ 1..=64, b @ 1..=64] => Ok([a as usize, b as usize]),
            _ => Err(unsupported()),
        };
        let window = || {
            let (kernel, strides) = (pair("kernel_shape")?, pair("strides")?);
            let pads = match (text("auto_pad"), &ints("pads")[..]) {
                // 输出和输入一样大；补单数时下边、右边多补一个
                ("SAME_UPPER", _) if strides == [1, 1] => {
                    let [y, x] = kernel.map(|size| size - 1);
                    [y / 2, x / 2, y - y / 2, x - x / 2]
                }
                ("" | "NOTSET" | "VALID", []) => [0; 4],
                ("" | "NOTSET", pads) if pads.len() == 4 && pads.iter().all(|pad| (0..=64).contains(pad)) => {
                    [0, 1, 2, 3].map(|at| pads[at] as usize)
                }
                _ => return Err(unsupported()),
            };
            if pair("dilations")? != [1, 1] || int("ceil_mode", 0) != 0 || int("count_include_pad", 0) != 0 {
                return Err(unsupported());
            }
            Ok(Window { strides, pads })
        };
        Ok(match node.op.as_str() {
            "Conv" => Op::Conv { groups: int("group", 1) as usize, window: window()? },
            "ConvTranspose" if int("group", 1) == 1 => Op::ConvTranspose(window()?),
            "MaxPool" => Op::Pool { kernel: pair("kernel_shape")?, window: window()?, kind: Pool::Max },
            "AveragePool" => Op::Pool { kernel: pair("kernel_shape")?, window: window()?, kind: Pool::Average },
            "Resize" if text("mode") == "nearest"
                && text("coordinate_transformation_mode") == "asymmetric"
                && text("nearest_mode") == "floor" => Op::Resize,
            "Relu" => Op::Relu,
            "Sigmoid" => Op::Sigmoid,
            "Erf" => Op::Erf,
            "Sqrt" => Op::Sqrt,
            "HardSigmoid" => Op::HardSigmoid { alpha: float("alpha", 0.2), beta: float("beta", 0.5) },
            "Add" => Op::Add,
            "Sub" => Op::Sub,
            "Mul" => Op::Mul,
            "Div" => Op::Div,
            "Pow" => Op::Pow,
            "BatchNormalization" => Op::BatchNormalization { epsilon: float("epsilon", 1e-5) },
            "ReduceMean" => Op::Mean { axes: Some(ints("axes")), keep: int("keepdims", 1) != 0 },
            "GlobalAveragePool" => Op::Mean { axes: None, keep: true },
            "Softmax" => Op::Softmax { axis: int("axis", 1) },
            "MatMul" => Op::MatMul,
            "Concat" => Op::Concat { axis: int("axis", 0) },
            "Reshape" => Op::Reshape,
            "Transpose" => Op::Transpose(ints("perm")),
            "Slice" => Op::Slice,
            "Squeeze" => Op::Squeeze(ints("axes")),
            "Unsqueeze" => Op::Unsqueeze(ints("axes")),
            "Shape" => Op::Shape,
            _ => return Err(unsupported()),
        })
    }

    fn run(&self, mut inputs: Vec<Arc<Tensor>>) -> Result<Tensor> {
        if inputs.is_empty() {
            return Err("没有输入".into());
        }
        if let Op::Concat { axis } = self {
            return Tensor::concat(&inputs.iter().map(Arc::as_ref).collect::<Vec<_>>(), *axis);
        }
        let first = inputs.remove(0);
        let rest = |at: usize| inputs.get(at).map(Arc::as_ref).ok_or("少了输入");
        match self {
            Op::Conv { groups, window } => conv(&first, rest(0)?, *groups, window),
            Op::ConvTranspose(window) => conv_transpose(&first, rest(0)?, window),
            Op::Pool { kernel, window, kind } => pool(&first, *kernel, window, *kind),
            Op::Resize => match rest(1)?.data[..] {
                [1.0, 1.0, y, x] if [y, x].iter().all(|scale| *scale >= 1.0 && scale.fract() == 0.0) => {
                    enlarge(&first, [y as usize, x as usize])
                }
                _ => Err("只会按整数倍放大".into()),
            },
            Op::Relu => Ok(owned(first).map(|x| x.max(0.0))),
            Op::Sigmoid => Ok(owned(first).map(sigmoid)),
            Op::Erf => Ok(owned(first).map(erf)),
            Op::Sqrt => Ok(owned(first).map(f32::sqrt)),
            Op::HardSigmoid { alpha, beta } => Ok(owned(first).map(|x| (alpha * x + beta).clamp(0.0, 1.0))),
            Op::Add => owned(first).combine(rest(0)?, |a, b| a + b),
            Op::Sub => owned(first).combine(rest(0)?, |a, b| a - b),
            Op::Mul => owned(first).combine(rest(0)?, |a, b| a * b),
            Op::Div => owned(first).combine(rest(0)?, |a, b| a / b),
            Op::Pow => owned(first).combine(rest(0)?, f32::powf),
            Op::BatchNormalization { epsilon } => {
                let per_channel = |at: usize| rest(at)?.clone().reshape(&[-1.0, 1.0, 1.0]);
                let (scale, bias, mean) = (per_channel(0)?, per_channel(1)?, per_channel(2)?);
                let scale = scale.combine(&per_channel(3)?, |scale, variance| scale / (variance + epsilon).sqrt())?;
                let bias = bias.combine(&mean.combine(&scale, |a, b| a * b)?, |a, b| a - b)?;
                owned(first).combine(&scale, |a, b| a * b)?.combine(&bias, |a, b| a + b)
            }
            Op::Mean { axes, keep } => first.mean(axes.as_deref().unwrap_or(&[2, 3]), *keep),
            Op::Softmax { axis } if first.axis(*axis)? + 1 == first.shape.len() => Ok(softmax(owned(first))),
            Op::Softmax { .. } => Err("只会在最后一个轴上做".into()),
            Op::MatMul => matmul(&first, rest(0)?),
            Op::Reshape => owned(first).reshape(&rest(0)?.data),
            Op::Transpose(order) => first.transpose(order),
            Op::Slice => match inputs.iter().map(|input| &input.data[..]).collect::<Vec<_>>()[..] {
                [[start], [end], [axis]] | [[start], [end], [axis], [1.0]] => {
                    first.slice(first.axis(*axis as i64)?, *start, *end)
                }
                _ => Err("只会切一个轴、步长 1".into()),
            },
            Op::Squeeze(axes) => owned(first).squeeze(axes),
            Op::Unsqueeze(axes) => owned(first).unsqueeze(axes),
            Op::Shape => Tensor::new(vec![first.shape.len()], first.shape.iter().map(|size| *size as f32).collect()),
            Op::Concat { .. } => Err("少了输入".into()),
        }
    }
}
