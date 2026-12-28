//! 整理原 PDF：去掉看不见的文字、换掉坏掉的图。

use crate::content::Operators;
use crate::document::Document;
use crate::object::{Dict, Object, Ref, Stream};

impl Document {
    /// 删掉页面上看不见的文字（`3 Tr`，或者透明度是 0）：整段 `BT … ET` 里的字都看不见才删。返回删了几段。
    ///
    /// 扫描件的文字层就是这样藏在图后面的；译文盖上去以后，留着它会搜出、选中原文。
    pub fn strip_hidden_text(&mut self, page: Ref) -> usize {
        let content = self.page_content(page);
        let resources = self.inherited(page, "Resources").as_dict();
        let states = resources.and_then(|resources| self.lookup(resources, "ExtGState").as_dict());
        let opacity_of = |name: Option<&str>| {
            let state = self.lookup(states?, name?).as_dict()?;
            self.lookup(state, "ca").as_f64()
        };
        let (mut mode, mut opacity) = (0, 1.0);
        let mut saved = Vec::new();
        let mut kept: Vec<u8> = Vec::with_capacity(content.len());
        let mut removed = 0;
        // 抄到哪了；正在看的文本对象从哪开始、有没有画字、画的是不是都看不见
        let mut copied = 0;
        let mut object: Option<(usize, bool, bool)> = None;
        let mut operators = Operators::new(&content);
        let mut before = 0;
        while let Some(operation) = operators.next() {
            match operation.name {
                b"q" => saved.push((mode, opacity)),
                b"Q" => (mode, opacity) = saved.pop().unwrap_or((0, 1.0)),
                b"gs" => opacity = opacity_of(operation.name_at(0)).unwrap_or(opacity),
                b"Tr" => mode = operation.number(0) as i64,
                b"BT" if object.is_none() => object = Some((before, false, true)),
                b"Tj" | b"TJ" | b"'" | b"\"" => {
                    if let Some((_, shown, hidden)) = &mut object {
                        *shown = true;
                        *hidden &= mode == 3;
                    }
                }
                b"ET" => {
                    if let Some((start, true, hidden)) = object.take() {
                        if hidden || opacity <= 0.0 {
                            kept.extend_from_slice(&content[copied..start]);
                            kept.push(b'\n');
                            copied = operators.position();
                            removed += 1;
                        }
                    }
                }
                _ => {}
            }
            before = operators.position();
        }
        if removed > 0 {
            kept.extend_from_slice(&content[copied..]);
            let content = self.add(Object::Stream(Stream { dict: Dict::new(), data: kept.into() }));
            if let Some(page) = self.get_mut(page).and_then(Object::as_dict_mut) {
                page.set("Contents", Object::Ref(content));
            }
        }
        removed
    }

    /// 没写宽高的图换成空的表单（有的软件遇到这种图整页都画不出来）。返回换了几张。
    pub fn replace_broken_images(&mut self) -> usize {
        let broken = |object: &Object| {
            let Some(image) = object.as_stream().map(|stream| &stream.dict) else { return false };
            let sound = |key| self.lookup(image, key).as_f64().is_some_and(|size| size >= 1.0);
            self.lookup(image, "Subtype").as_name() == Some(b"Image") && !(sound("Width") && sound("Height"))
        };
        let ids: Vec<Ref> = self.objects.iter().filter(|(_, object)| broken(object)).map(|(id, _)| *id).collect();
        for id in &ids {
            let dict = Dict::new()
                .with("Type", Object::name("XObject"))
                .with("Subtype", Object::name("Form"))
                .with("BBox", Object::numbers(&[0.0; 4]));
            self.objects.insert(*id, Object::Stream(Stream { dict, data: Vec::new().into() }));
        }
        ids.len()
    }
}
