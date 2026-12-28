//! 用手写的小模型跑通整条路；设了 `RETAINPDF_OCR_MODEL_DIR` 再用真模型认一次。
use super::*;

fn varint(mut value: u64, out: &mut Vec<u8>) {
    while value >= 0x80 {
        out.push(value as u8 | 0x80);
        value >>= 7;
    }
    out.push(value as u8);
}

/// 一个 protobuf 字段：字节串。
fn field(id: u64, data: &[u8]) -> Vec<u8> {
    let mut out = Vec::new();
    varint(id << 3 | 2, &mut out);
    varint(data.len() as u64, &mut out);
    [&out, data].concat()
}

/// 一个 protobuf 字段：整数。
fn number(id: u64, value: u64) -> Vec<u8> {
    let mut out = Vec::new();
    varint(id << 3, &mut out);
    varint(value, &mut out);
    out
}

fn node(op: &str, inputs: &[&str], output: &str, attributes: &[Vec<u8>]) -> Vec<u8> {
    let inputs = inputs.iter().flat_map(|name| field(1, name.as_bytes()));
    let attributes = attributes.iter().flat_map(|attribute| field(5, attribute));
    let body: Vec<u8> = inputs.chain(field(2, output.as_bytes())).chain(field(4, op.as_bytes())).chain(attributes).collect();
    field(1, &body)
}

fn weight(name: &str, shape: &[u64], data: &[f32]) -> Vec<u8> {
    let raw: Vec<u8> = data.iter().flat_map(|value| value.to_le_bytes()).collect();
    let shape = shape.iter().flat_map(|size| number(1, *size));
    let body: Vec<u8> = shape.chain(number(2, 1)).chain(field(8, name.as_bytes())).chain(field(9, &raw)).collect();
    field(5, &body)
}

/// 暗的地方概率高：三个通道取平均、反过来、乘 8、过 sigmoid。
fn tiny_model() -> Vec<u8> {
    let kernel = [field(1, b"kernel_shape"), number(8, 1), number(8, 1), number(20, 7)].concat();
    let graph = [
        node("Conv", &["x", "w"], "a", &[kernel]),
        node("Identity", &["a"], "b", &[]),
        node("Add", &["b", "zero"], "c", &[]),
        node("Sigmoid", &["c"], "y", &[]),
        weight("w", &[1, 3, 1, 1], &[-8.0 / 3.0; 3]),
        weight("zero", &[], &[0.0]),
        field(11, &field(1, b"x")),
        field(12, &field(1, b"y")),
    ];
    let characters = [field(1, b"character"), field(2, "5\n8\n".as_bytes())].concat();
    [field(7, &graph.concat()), field(14, &characters)].concat()
}

fn page_with_box() -> Image {
    let mut data = vec![255; 200 * 64];
    for row in data.chunks_exact_mut(200).skip(20).take(20) {
        row[50..90].fill(0);
    }
    Image { width: 200, height: 64, channels: 1, data }
}

#[test]
fn finds_a_dark_box() {
    let model = SmallOcr::new(&tiny_model(), &tiny_model()).unwrap();
    let boxes = model.detect(&page_with_box()).unwrap();
    // 框是 40 × 20，往外扩 800 × 1.6 ÷ 120 ≈ 10（图先缩放到 192 宽，会差一格）
    let [[left, top], _, [right, bottom], _] = boxes[0][..] else { panic!("{boxes:?}") };
    assert_eq!(boxes.len(), 1);
    for (got, want) in [(left, 39.0), (top, 10.0), (right, 100.0), (bottom, 50.0)] {
        assert!((got - want).abs() <= 1.5, "{boxes:?}");
    }
    let blank = Image { data: vec![255; 200 * 64], ..page_with_box() };
    assert!(model.detect(&blank).unwrap().is_empty());
    assert!(model.detect(&Image { width: 0, height: 5, channels: 1, data: vec![] }).is_err());
    assert!(model.recognize(&page_with_box()).is_err(), "输出形状不对");
}

#[test]
fn reads_columns_of_scores() {
    let model = SmallOcr::new(&tiny_model(), &tiny_model()).unwrap();
    assert_eq!(model.characters, ["", "5", "8", " "]);
    let columns = [[0.0, 0.9, 0.1, 0.0], [0.0, 0.8, 0.2, 0.0], [0.7, 0.3, 0.0, 0.0], [0.0, 0.5, 0.0, 0.0], [0.1, 0.0, 0.7, 0.0]];
    let (text, score) = model.read(columns.as_flattened());
    assert_eq!((text.as_str(), score), ("558", 0.7));
    assert_eq!(model.read(&[1.0, 0.0, 0.0, 0.0]), (String::new(), 0.0));
}

#[test]
fn damaged_models_never_panic() {
    let whole = tiny_model();
    let page = page_with_box();
    let mut seed = 1u32;
    for round in 0..3000 {
        let mut data = whole.clone();
        if round < whole.len() {
            data.truncate(round);
        } else {
            for _ in 0..1 + round % 3 {
                seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
                data[seed as usize % whole.len()] = (seed >> 24) as u8;
            }
        }
        if let Ok(model) = SmallOcr::new(&data, &whole) {
            let _ = model.detect(&page);
        }
    }
}

/// 5 × 7 点阵的字放大写在白底上。
fn draw(rows: [&str; 7]) -> Image {
    let (scale, margin) = (5, 20);
    let (width, height) = (rows[0].len() * scale + 2 * margin, 7 * scale + 2 * margin);
    let mut image = Image { width, height, channels: 1, data: vec![255; width * height] };
    for (y, row) in image.data.chunks_exact_mut(width).skip(margin).take(7 * scale).enumerate() {
        for (x, pixel) in row[margin..width - margin].iter_mut().enumerate() {
            if rows[y / scale].as_bytes()[x / scale] == b'#' {
                *pixel = 0;
            }
        }
    }
    image
}

#[test]
fn real_model_reads_a_formula_number() {
    if std::env::var_os(MODEL_DIR_ENV).is_none() {
        return;
    }
    let model = SmallOcr::load().unwrap();
    let image = draw([
        "  #  #####      ###   #  ",
        " #   #         #   #   # ",
        "#    ####      #   #    #",
        "#        #      ###     #",
        "#        #     #   #    #",
        " #   #   #  ## #   #   # ",
        "  #   ###   ##  ###   #  ",
    ]);
    let boxes = model.detect(&image).unwrap();
    let parts = model.recognize(&image).unwrap();
    assert_eq!((boxes.len(), parts[0].0.as_str()), (1, "(5.8)"), "{parts:?}");
}
