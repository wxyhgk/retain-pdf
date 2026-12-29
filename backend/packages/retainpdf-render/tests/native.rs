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
