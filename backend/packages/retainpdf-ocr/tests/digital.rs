//! 带文字层的页不送识别：本机切的块、只交剩下的页、拼回原来的页序。
mod common;

use common::{drawn, file, json, line, reply, text, Fake, FakeClock, Got, Task};
use retainpdf_json::{array, object, Value};
use retainpdf_ocr::digital::Digital;
use retainpdf_pdf::Document;
use std::collections::HashMap;

/// 页眉、标题、两行一段的正文、一行代码、页码。
fn prose(page: usize) -> String {
    [
        line("F", 7.0, (20.0, 285.0), &format!("Reference Manual, v{page}")),
        line("F", 9.0, (20.0, 240.0), &format!("Chapter {page} tells how the tool reads")),
        line("F", 9.0, (20.0, 229.0), "every design it is given."),
        line("M", 8.0, (30.0, 200.0), "read_design top -all"),
        line("F", 7.0, (90.0, 12.0), &(page + 1).to_string()),
    ]
    .concat()
}

/// 画满线的页，像图。
fn drawing() -> String {
    (0..60).map(|at| format!("20 {} m 180 {} l S ", 40 + at * 3, 60 + at * 3)).collect()
}

/// 第 2、3、7 页是图，其余是字。
fn book() -> Vec<u8> {
    drawn(&(0..12).map(|page| if [2, 3, 7].contains(&page) { drawing() } else { prose(page) }).collect::<Vec<_>>())
}

fn read(pages: &[String]) -> Digital {
    Digital::read(&Document::parse(drawn(pages)).unwrap())
}

fn blocks(document: &Value, page: usize) -> Vec<&str> {
    document["pages"][page]["blocks"].as_array().unwrap().iter().map(|block| block["text"].as_str().unwrap()).collect()
}

#[test]
fn text_pages_are_cut_into_blocks_without_the_running_heads() {
    let digital = Digital::read(&Document::parse(book()).unwrap());
    assert_eq!(digital.count(), 9);
    assert!([2, 3, 7].iter().all(|page| !digital.has(*page)));
    let (layout, meta, markdown) = digital.page(4).unwrap();
    let layout = layout.as_array().unwrap();
    let found: Vec<_> = layout.iter().map(|block| (block["native_label"].as_str().unwrap(), block["content"].as_str().unwrap())).collect();
    assert_eq!(found[0], ("text", "Chapter 4 tells how the tool reads every design it is given."));
    assert_eq!((found.len(), found[1].0), (2, "algorithm"));
    assert!(found[1].1.contains("read_design top -all"));
    assert_eq!(meta["width"].as_f64(), Some(612.0));
    assert!(!markdown.contains("Manual"));
}

#[test]
fn pages_that_need_eyes_are_left_to_ocr() {
    let odd = [
        // 两栏
        (0..8).map(|at| {
            let y = 240.0 - 12.0 * f64::from(at);
            line("F", 7.0, (10.0, y), "left column words") + &line("F", 7.0, (110.0, y), "right column words")
        }).collect(),
        // 下标
        line("F", 9.0, (20.0, 200.0), "water is H") + &line("F", 5.0, (64.0, 197.0), "2"),
        // 藏在扫描图下面的识别文字
        format!("3 Tr {}", line("F", 9.0, (20.0, 200.0), "hidden words")),
        // 参考文献
        line("F", 9.0, (20.0, 240.0), "References") + &line("F", 9.0, (20.0, 220.0), "Smith, J. A book. 1999."),
        String::new(),
    ];
    for (at, page) in odd.into_iter().enumerate() {
        let digital = read(&[prose(0), page, prose(2), prose(3)]);
        assert!(!digital.has(1), "{at}");
        assert_eq!(digital.count(), 3, "{at}");
    }
}

/// 从左上角起几条横线、几条竖线。
fn ruled(rules: &[f64], walls: &[f64]) -> String {
    let across = rules.iter().map(|y| format!("20 {y} m 180 {y} l S "));
    across.chain(walls.iter().map(|x| format!("{x} 180 m {x} 250 l S "))).collect::<String>() + &prose(1)
}

#[test]
fn a_box_around_a_note_is_not_a_table() {
    let has = |page: String| read(&[prose(0), page, prose(2), prose(3)]).has(1);
    assert!(has(ruled(&[180.0, 250.0], &[20.0, 180.0])));
    // 中间有竖线、有横线，或者只画三条横线的
    assert!(!has(ruled(&[180.0, 250.0], &[20.0, 90.0, 180.0])));
    assert!(!has(ruled(&[180.0, 215.0, 250.0], &[20.0, 180.0])));
    assert!(!has(ruled(&[180.0, 215.0, 250.0], &[])));
}

#[test]
fn a_book_with_few_text_pages_all_goes_to_ocr() {
    assert_eq!(read(&[prose(0), drawing(), drawing(), prose(3), drawing()]).count(), 0);
}

fn glm(got: &Got) -> Value {
    let pages = got.glm_pages();
    let block = |page: &usize| {
        let content = format!("seen {page}");
        array![object! { "index" => 0, "label" => "text", "native_label" => "text", "content" => content, "bbox_2d" => array![20, 30, 300, 80] }]
    };
    object! {
        "model" => "glm-ocr",
        "layout_details" => pages.iter().map(block).collect::<Vec<_>>(),
        "md_results" => pages.iter().map(|page| format!("seen {page}")).collect::<Vec<_>>().join("\n\n"),
        "data_info" => object! { "pages" => pages.iter().map(|_| object! { "width" => 400, "height" => 600 }).collect::<Vec<_>>() },
        "usage" => object! { "total_tokens" => 10 * pages.len() },
    }
}

#[test]
fn glm_is_only_asked_about_the_other_pages() {
    let (task, clock) = (Task::new("digital-glm"), FakeClock::default());
    let http = Fake::new(|got: &Got| json(glm(got)));
    let source = file(&task.save(book()));
    assert!(task.run("glm_ocr", source.clone(), object! {}, &http, &clock));
    assert_eq!(http.got().iter().map(Got::glm_pages).collect::<Vec<_>>(), [vec![2, 3], vec![7]]);
    let document = task.json("ocr/normalized/document.v1.json");
    assert_eq!(document["pages"].as_array().unwrap().len(), 12);
    assert_eq!((blocks(&document, 3), blocks(&document, 7)), (vec!["seen 3"], vec!["seen 7"]));
    assert!(blocks(&document, 4)[0].starts_with("Chapter 4 tells"));
    let markdown = task.read("md/full.md");
    let at = |text: &str| markdown.find(text).unwrap();
    assert!(at("Chapter 1 ") < at("seen 2") && at("seen 3") < at("Chapter 4 ") && at("Chapter 6 ") < at("seen 7"));
    assert!(task.log().contains("text-layer: 9 of 12 pages"));
    // 重跑不再问
    assert!(task.run("glm_ocr", source, object! {}, &http, &clock));
    assert_eq!(http.got().len(), 2);
}

#[test]
fn paddle_gets_one_small_file_and_the_pages_go_back_in_place() {
    let (task, clock) = (Task::new("digital-paddle"), FakeClock::default());
    let mut jobs: HashMap<String, Vec<usize>> = HashMap::new();
    let http = Fake::new(move |got: &Got| {
        let last = got.url.rsplit('/').next().unwrap().to_owned();
        if got.method == "POST" {
            let id = format!("job-{}", jobs.len());
            jobs.insert(id.clone(), got.paddle_pages());
            return json(object! { "code" => 0, "data" => object! { "jobId" => id } });
        }
        if let Some(id) = last.strip_suffix(".jsonl") {
            let page = |page: &usize| object! {
                "prunedResult" => object! { "width" => 400, "height" => 600, "parsing_res_list" => array![object! {
                    "block_label" => "text", "block_content" => format!("seen {page}"), "block_bbox" => array![20, 30, 300, 80], "block_id" => 0,
                }] },
                "markdown" => object! { "text" => format!("seen {page}"), "images" => object! {} },
            };
            let pages = &jobs[id];
            let sizes: Vec<_> = pages.iter().map(|_| object! { "width" => 400, "height" => 600 }).collect();
            let info = object! { "numPages" => pages.len(), "type" => "pdf", "pages" => sizes };
            return reply(200, &text(&object! { "result" => object! { "layoutParsingResults" => pages.iter().map(page).collect::<Vec<_>>(), "dataInfo" => info } }));
        }
        json(object! { "code" => 0, "data" => object! { "state" => "done", "resultUrl" => object! { "jsonUrl" => format!("https://paddle.test/{last}.jsonl") } } })
    });
    assert!(task.run("paddle", file(&task.save(book())), object! {}, &http, &clock));
    let sent: Vec<_> = http.got().iter().filter(|got| got.method == "POST").map(Got::paddle_pages).collect();
    assert_eq!(sent, [vec![2, 3, 7]]);
    let document = task.json("ocr/normalized/document.v1.json");
    let pages: Vec<_> = (0..12).map(|page| blocks(&document, page)[0].to_owned()).collect();
    for (page, first) in pages.iter().enumerate() {
        let expected = if [2, 3, 7].contains(&page) { format!("seen {page}") } else { format!("Chapter {page} tells") };
        assert!(first.starts_with(&expected), "{page}: {first}");
    }
}
