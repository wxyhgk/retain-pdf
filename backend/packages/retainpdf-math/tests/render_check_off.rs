use retainpdf_math::render_check::{FormulaRenderer, NativeRenderer};
#[test]
fn the_check_can_be_switched_off() {
    std::env::set_var("RETAIN_MATH_RENDER_CHECK", "0");
    assert_eq!(NativeRenderer.check(&[("a".into(), false)]), None);
    std::env::remove_var("RETAIN_MATH_RENDER_CHECK");
    assert!(NativeRenderer.check(&[("a".into(), false)]).unwrap()[0].ok);
}
