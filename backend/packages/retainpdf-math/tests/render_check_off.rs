//! 单独一个文件：要改环境变量。
use retainpdf_math::render_check::{CheckCommand, FormulaRenderer, NodeRenderer};

#[test]
fn the_check_can_be_switched_off() {
    std::env::set_var("RETAIN_MATH_RENDER_CHECK", "0");
    let command = CheckCommand { program: "/no/such/program".into(), args: Vec::new(), env: Vec::new() };
    let renderer = NodeRenderer::new(Some(command));
    assert_eq!(renderer.check(&[("a".into(), false)]), None);
    assert_eq!(renderer.disabled_reason(), None, "关着的时候连子进程都不起");
    std::env::remove_var("RETAIN_MATH_RENDER_CHECK");
    assert_eq!(renderer.check(&[("a".into(), false)]), None);
    assert!(renderer.disabled_reason().unwrap().contains("/no/such/program"));
}
