//! 真实字体、原生排版和 PDF 写入。测试进程不依赖 node_modules 或 JS 引擎目录。
use retainpdf_json::{array, object, parse, to_string, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_render::engine::Engine;
use std::path::PathBuf;
struct Temp(PathBuf);
impl Temp {
    fn new(name: &str) -> Self {
        let dir =
            std::env::temp_dir().join(format!("retainpdf-native-{}-{name}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        Self(dir)
    }
    fn put(&self, name: &str, data: Value) -> PathBuf {
        let file = self.0.join(name);
        std::fs::write(&file, to_string(&data, &Style::utf8(None))).unwrap();
        file
    }
}
impl Drop for Temp {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}
#[test]
fn mixed_formula_table_uses_the_same_positions_in_pdf_and_reader() {
    let tmp = Temp::new("grid");
    let cell = |row: i64, col: i64, span: i64, s: &str| object! {"row"=>row,"col"=>col,"rowspan"=>1_i64,"colspan"=>span,"text"=>s,"align"=>"center","bold"=>row==0};
    let cells = array![
        cell(0, 0, 2, "常见数学表达式"),
        cell(1, 0, 1, "求和与分式"),
        cell(1, 1, 1, r"$\sum_{i=1}^n \frac{\alpha_i}{\sqrt{x_i^2+1}}$"),
        cell(2, 0, 1, "矩阵"),
        cell(2, 1, 1, r"$A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$"),
        cell(3, 0, 1, "嵌套上下标"),
        cell(3, 1, 1, r"$\mathrm{GdSi}_{n+1}^{-}\quad E_{i_j}^{2}$")
    ];
    let page = |index: i64, bottom: f64| {
        object! {"index"=>index,"width"=>420.,"height"=>260.,"tables"=>array![
            object!{"id"=>"table-1","rect"=>array![20.,20.,400.,bottom],"nRows"=>4_i64,"nCols"=>2_i64,"rules"=>object!{"kind"=>"grid","mid"=>0.6},"fontSize"=>15.,"cells"=>cells.clone()}
        ]}
    };
    let path = tmp.put(
        "input.json",
        object! {"schema"=>"rpr_table_input_v1","pages"=>array![page(0,240.),page(1,35.)]},
    );
    let run = Engine::find().unwrap().run_tables(&path, &tmp.0).unwrap();
    assert_eq!(
        run.report["tables"][0]["fits"].as_bool(),
        Some(true),
        "{:?}",
        run.report["math"]
    );
    assert_eq!(run.report["tables"][1]["fits"].as_bool(), Some(false));
    let reader = parse(&std::fs::read_to_string(run.layout).unwrap()).unwrap();
    let page = &reader["pages"][0];
    assert_eq!(page["blocks"].as_array().unwrap().len(), 7);
    let mut math = 0;
    for b in page["blocks"].as_array().unwrap() {
        for line in b["lines"].as_array().unwrap() {
            for i in line["items"].as_array().unwrap() {
                if let Some(file) = i["svg"].as_str() {
                    assert!(std::fs::read_to_string(tmp.0.join(file))
                        .unwrap()
                        .contains("<path"));
                    assert!(i["w"].as_f64().unwrap() > 0.);
                    math += 1;
                }
            }
        }
    }
    assert_eq!(math, 3);
    let doc = Document::open(&run.overlay).unwrap();
    let ids = doc.page_ids().unwrap();
    assert_eq!(ids.len(), 2);
    let t: String = doc
        .text_page(ids[0])
        .unwrap()
        .words()
        .into_iter()
        .map(|w| w.text.clone())
        .collect();
    assert!(
        t.contains("求和与分式") && t.contains("矩阵") && !t.contains("frac"),
        "{t}"
    );
    assert!(doc.text_page(ids[1]).unwrap().words().is_empty());
}

#[test]
fn known_and_unknown_formulas_are_reported_separately() {
    let tmp = Temp::new("formula");
    tmp.put("doc",object!{"pages"=>array![object!{"page_index"=>0_i64,"width"=>400.,"height"=>200.,"blocks"=>array![
        object!{"block_id"=>"b","bbox"=>array![20.,20.,380.,140.],"sub_type"=>"body"}
    ]}]});
    tmp.put("translations",array![object!{"item_id"=>"i","page_idx"=>0_i64,"block_idx"=>0_i64,"translated_text"=>r"能量 $E=mc^2$，未知 $\notDefined{z}$。"}]);
    tmp.put("style", object! {});
    tmp.put("drawings", object! {});
    let input=tmp.put("input",object!{"pages"=>array![0_i64],"document_path"=>"doc","visual_profile_path"=>"style","translations_path"=>"translations","drawings_path"=>"drawings"});
    let result = Engine::find().unwrap().run(&input, &tmp.0).unwrap();
    let math = &result.report["math"];
    assert_eq!(math["formulas"].as_i64(), Some(2));
    assert_eq!(math["failed"].as_array().unwrap().len(), 1);
    assert_eq!(math["failed"][0]["tex"].as_str(), Some(r"\notDefined{z}"));
}

#[test]
fn a_rule_at_the_lower_edge_stays_visible() {
    let tmp = Temp::new("rule");
    tmp.put("doc",object!{"pages"=>array![object!{"page_index"=>0_i64,"width"=>220.,"height"=>150.,"blocks"=>array![
        object!{"block_id"=>"a","bbox"=>array![10.,10.,210.,60.],"sub_type"=>"body"}
    ]}]});
    tmp.put("translations",array![object!{"item_id"=>"a","page_idx"=>0_i64,"block_idx"=>0_i64,"translated_text"=>"正文不盖住下方分隔线。"}]);
    tmp.put("style", object! {});
    tmp.put("drawings",object!{"0"=>object!{"drawings"=>array![object!{"rect"=>array![10.,60.,210.,60.],"width"=>2.}]}});
    let input=tmp.put("input",object!{"pages"=>array![0_i64],"document_path"=>"doc","visual_profile_path"=>"style","translations_path"=>"translations","drawings_path"=>"drawings"});
    let result = Engine::find().unwrap().run(&input, &tmp.0).unwrap();
    let reader = parse(&std::fs::read_to_string(result.layout).unwrap()).unwrap();
    assert!(reader["pages"][0]["covers"][0]["rect"][3].as_f64().unwrap() < 59.);
    assert_eq!(result.report["invariants"]["vector_hits"].as_i64(), Some(0));
}

/// 一页几块正文，排完给出每块的字号、行和色块。
fn lay(name: &str, blocks: &[([f64; 4], &str)], sheet: Value) -> (Value, Value) {
    let tmp = Temp::new(name);
    let bbox = |side: [f64; 4]| side.into_iter().map(Value::from).collect::<Value>();
    let shapes: Value = blocks.iter().enumerate().map(|(i, (side, _))| object! {"block_id"=>format!("b{i}"),"bbox"=>bbox(*side),"sub_type"=>"body"}).collect();
    let items: Value = blocks.iter().enumerate().filter(|(_, (_, text))| !text.is_empty()).map(|(i, (_, text))| object! {
        "item_id"=>format!("b{i}"),"page_idx"=>0_i64,"block_idx"=>i as i64,"translated_text"=>*text,"source_font_size_pt"=>10.,
    }).collect();
    tmp.put("doc", object! {"pages"=>array![object!{"page_index"=>0_i64,"width"=>300.,"height"=>300.,"blocks"=>shapes}]});
    tmp.put("translations", items);
    tmp.put("style", object! {});
    tmp.put("drawings", object! {"0"=>sheet});
    let input = tmp.put("input", object! {"pages"=>array![0_i64],"document_path"=>"doc","visual_profile_path"=>"style","translations_path"=>"translations","drawings_path"=>"drawings"});
    let run = Engine::find().unwrap().run(&input, &tmp.0).unwrap();
    (run.report, parse(&std::fs::read_to_string(run.layout).unwrap()).unwrap())
}

const LONG: &str = "这一段译文比原来的框长，要看看旁边和下面还有没有空白可以用，实在没有才缩小字号。";

#[test]
fn a_paragraph_is_not_squeezed_by_the_words_it_replaces() {
    let words: Value = (0..6).map(|i| array![20., 20. + 12. * i as f64, 280., 30. + 12. * i as f64]).collect();
    let (report, layout) = lay("own-words", &[([20., 20., 280., 92.], LONG)], object! {"words"=>words});
    assert_eq!(report["blocks"][0]["final_font_size"].as_f64(), Some(10.));
    let cover = &layout["pages"][0]["covers"][0]["rect"];
    assert_eq!((cover[1].as_f64(), cover[3].as_f64()), (Some(20.), Some(92.)));
}

#[test]
fn a_kept_word_at_the_edge_is_neither_covered_nor_overlapped() {
    // 紧贴框下边的一行不译，中心在框外
    let (_, layout) = lay("kept-words", &[([20., 20., 280., 60.], "短句。")], object! {"words"=>array![array![20., 59.5, 280., 69.]]});
    assert!(layout["pages"][0]["covers"][0]["rect"][3].as_f64().unwrap() < 59.5);
}

#[test]
fn free_space_is_used_before_the_text_shrinks() {
    let size = |name: &str, blocks: &[([f64; 4], &str)], sheet: Value| {
        let (report, _) = lay(name, blocks, sheet);
        assert_eq!(report["invariants"]["line_overlaps"].as_i64(), Some(0), "{name}");
        report["blocks"][0]["final_font_size"].as_f64().unwrap()
    };
    let column = ([20., 150., 280., 200.], "同一栏的下一段。");
    // 窄框放宽到这一栏的右边，再往下长
    assert_eq!(size("widen", &[([20., 20., 90., 34.], LONG), column], object! {}), 10.);
    // 下面的空白
    assert_eq!(size("grow", &[([20., 20., 280., 34.], LONG), column], object! {}), 10.);
    // 下面紧挨着公式，上面有空白：往上借
    let under = [([20., 40., 280., 54.], LONG), ([100., 56., 200., 90.], "")];
    assert!(size("above", &under, object! {}) > 9.);
    // 右边有别的块、下面紧挨着不译的块：只能缩
    let boxed = [([20., 20., 90., 34.], LONG), ([95., 20., 280., 34.], "旁边。"), ([20., 35., 280., 60.], ""), ([20., 5., 280., 19.], "")];
    assert!(size("blocked", &boxed, object! {}) < 8.);
    // 下面是一条线，不越过去
    let line = object! {"drawings"=>array![object!{"rect"=>array![10.,36.,290.,36.],"width"=>1.,"stroke"=>array![0.,0.,0.]}]};
    let (report, _) = lay("line", &[([20., 20., 280., 34.], LONG), column, ([20., 5., 280., 19.], "")], line);
    assert_eq!(report["invariants"]["vector_hits"].as_i64(), Some(0));
    assert!(report["blocks"][0]["final_font_size"].as_f64().unwrap() < 10.);
}

#[test]
fn the_white_background_leaves_the_formula_below_alone() {
    let tmp = Temp::new("formula-cover");
    tmp.put("doc", object! {"pages"=>array![object!{"page_index"=>0_i64,"width"=>300.,"height"=>200.,"blocks"=>array![
        object!{"block_id"=>"a","bbox"=>array![20.,20.,280.,60.],"type"=>"text","sub_type"=>"body"},
        object!{"block_id"=>"f","bbox"=>array![100.,56.,200.,90.],"type"=>"formula","sub_type"=>"display_formula"},
    ]}]});
    tmp.put("translations", array![object!{"item_id"=>"a","page_idx"=>0_i64,"block_idx"=>0_i64,"translated_text"=>"代入可得"}]);
    tmp.put("style", object! {});
    tmp.put("drawings", object! {});
    let input = tmp.put("input", object! {"pages"=>array![0_i64],"document_path"=>"doc","visual_profile_path"=>"style","translations_path"=>"translations","drawings_path"=>"drawings"});
    let run = Engine::find().unwrap().run(&input, &tmp.0).unwrap();
    let layout = parse(&std::fs::read_to_string(run.layout).unwrap()).unwrap();
    let covers: Vec<Vec<f64>> = layout["pages"][0]["covers"].as_array().unwrap().iter()
        .map(|cover| cover["rect"].as_array().unwrap().iter().filter_map(Value::as_f64).collect()).collect();
    assert_eq!(covers, [vec![20., 20., 280., 56.], vec![20., 55.5, 100., 60.], vec![200., 55.5, 280., 60.]]);
}

#[test]
fn a_text_object_spanning_the_page_is_not_an_obstacle() {
    let blocks = [([20., 20., 90., 34.], LONG), ([20., 150., 280., 200.], "下一段。")];
    let (report, _) = lay("page-words", &blocks, object! {"words"=>array![array![20., 20., 280., 200.]]});
    assert_eq!(report["blocks"][0]["final_font_size"].as_f64(), Some(10.));
}

#[test]
fn overlapping_boxes_and_hidden_rules_do_not_collide() {
    // 两个框压着 6pt；分数线在要盖掉的原文里；粗「线」是底色
    let blocks = [([20., 20., 280., 34.], LONG), ([20., 28., 280., 70.], LONG)];
    let black = || array![0., 0., 0.];
    let sheet = object! {"drawings"=>array![
        object!{"rect"=>array![60.,45.,80.,45.],"width"=>0.4,"stroke"=>black()},
        object!{"rect"=>array![10.,40.,290.,40.],"width"=>80.,"stroke"=>black()},
    ]};
    let (report, _) = lay("overlap", &blocks, sheet);
    assert_eq!(report["invariants"]["line_overlaps"].as_i64(), Some(0));
    assert_eq!(report["invariants"]["vector_hits"].as_i64(), Some(0));
}
