//! 把别的文档里的对象搬进来：连同它引用到的一切，每个对象只搬一次。

use std::collections::HashMap;

use crate::document::Document;
use crate::object::{Object, Ref};

/// 一份来源文档对应一个：记着哪些对象搬过了。
#[derive(Default)]
pub(crate) struct Graft {
    moved: HashMap<Ref, Ref>,
}

/// 页面树和目录不跟着搬：资源里偶尔有往回指的引用（标注、结构树），一跟就把整本书带进来了。
fn stays_behind(object: &Object) -> bool {
    let kind = object.as_dict().and_then(|d| d.get("Type")).and_then(Object::as_name);
    matches!(kind, Some(b"Page" | b"Pages" | b"Catalog" | b"StructTreeRoot" | b"StructElem"))
}

impl Graft {
    /// 来源的 `from` 就是 `target` 里的 `to`，指着它的引用照指，内容由调用方放。
    pub fn place(&mut self, from: Ref, to: Ref) {
        self.moved.insert(from, to);
    }

    pub fn copy(&mut self, target: &mut Document, source: &Document, object: &Object) -> Object {
        let mut queue = Vec::new();
        let mut copied = object.clone();
        self.rewrite(target, source, &mut copied, &mut queue);
        while let Some((from, to)) = queue.pop() {
            let mut object = source.get(from).clone();
            self.rewrite(target, source, &mut object, &mut queue);
            target.objects.insert(to, object);
        }
        copied
    }

    fn rewrite(&mut self, target: &mut Document, source: &Document, object: &mut Object, queue: &mut Vec<(Ref, Ref)>) {
        object.map_refs(&mut |id| {
            if let Some(done) = self.moved.get(&id) {
                return Some(*done);
            }
            let found = source.get(id);
            if found.is_null() || stays_behind(found) {
                return None;
            }
            // 先占住编号，成环的引用才指得回来
            let new = target.add(Object::Null);
            self.moved.insert(id, new);
            queue.push((id, new));
            Some(new)
        });
    }
}
