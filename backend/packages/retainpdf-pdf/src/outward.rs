//! 去掉会离开这份文件的动作：网址、打开别的文件、启动程序、跑脚本、提交表单。页内跳转留着，文字和画面不动。
//!
//! 只放行 `GoTo`（跳到本文件的某一页）和 `Named`（下一页这类），别的动作一律去掉，没见过的也一样。
use std::collections::HashSet;

use crate::document::Document;
use crate::object::{Dict, Object, Ref};
use crate::Result;

/// 值是动作的键：标注和书签的 `A`、旧网址标注的 `PA`、打开文件时的 `OpenAction`、接着做的 `Next`。
const ACTIONS: [&str; 4] = ["A", "PA", "OpenAction", "Next"];

struct Sweep {
    /// 哪些对象是离开文件的动作。
    outward: HashSet<Ref>,
    /// 哪些对象是 `AA`：鼠标移过、翻到这一页时自动做的一组动作。
    triggers: HashSet<Ref>,
    removed: usize,
}

fn stays(kind: &Object) -> bool {
    matches!(kind.as_name(), Some(b"GoTo" | b"Named"))
}

impl Sweep {
    fn leaves(&self, action: &Object) -> bool {
        match action {
            Object::Ref(id) => self.outward.contains(id),
            Object::Dict(action) => action.get("S").is_some_and(|kind| !kind.is_null() && !stays(kind)),
            _ => false,
        }
    }

    /// 去掉这几个键里离开文件的；去掉的动作自己后面接着的也算。
    fn remove(&mut self, dict: &mut Dict, keys: &[String]) {
        for key in keys {
            if dict.get(key).is_some_and(|action| self.leaves(action)) {
                if let Some(action) = dict.get_mut(key) {
                    self.object(action, false);
                }
                dict.remove(key);
                self.removed += 1;
            }
        }
    }

    /// 一个对象和直接写在它里面的字典。引用的对象另外各走一遍，这里不跟过去，也就不会绕圈。
    fn object(&mut self, object: &mut Object, is_trigger: bool) {
        let dict = match object {
            Object::Array(items) => return items.iter_mut().for_each(|item| self.object(item, false)),
            Object::Dict(dict) => dict,
            Object::Stream(stream) => &mut stream.dict,
            _ => return,
        };
        let names = |dict: &Dict| -> Vec<String> { dict.iter().map(|(key, _)| String::from_utf8_lossy(key).into_owned()).collect() };
        if is_trigger {
            self.remove(dict, &names(dict));
        }
        self.remove(dict, &ACTIONS.map(str::to_owned));
        if let Some(Object::Array(next)) = dict.get_mut("Next") {
            for mut action in std::mem::take(next) {
                if self.leaves(&action) {
                    self.object(&mut action, false);
                    self.removed += 1;
                } else {
                    next.push(action);
                }
            }
        }
        for key in names(dict) {
            if let Some(value) = dict.get_mut(&key) {
                self.object(value, key == "AA");
            }
        }
    }
}

impl Document {
    /// 去掉离开文件的动作，返回去掉几处。去掉动作以后哪儿也不去的链接框也不留。
    pub fn remove_outward_actions(&mut self) -> Result<usize> {
        let mut sweep = Sweep { outward: HashSet::new(), triggers: HashSet::new(), removed: 0 };
        for (id, object) in &self.objects {
            if let Object::Dict(dict) = object {
                let kind = self.lookup(dict, "S");
                if !kind.is_null() && !stays(kind) {
                    sweep.outward.insert(*id);
                }
            }
            find_triggers(object, &mut sweep.triggers);
        }
        for (id, object) in &mut self.objects {
            let is_trigger = sweep.triggers.contains(id);
            sweep.object(object, is_trigger);
        }
        let removed = sweep.removed + usize::from(self.remove_scripts());
        for page in self.page_ids()? {
            let dict = |object: &Object| self.resolve(object).as_dict().cloned();
            let Some(all) = dict(&Object::Ref(page)).and_then(|page| Some(self.lookup(&page, "Annots").as_array()?.to_vec())) else {
                continue;
            };
            let is_dead = |item: &Object| {
                dict(item).is_some_and(|link| {
                    self.lookup(&link, "Subtype").as_name() == Some(b"Link") && !link.contains("A") && !link.contains("Dest")
                })
            };
            let (dead, kept): (Vec<Object>, Vec<Object>) = all.into_iter().partition(is_dead);
            for link in &dead {
                // Typst 把网址又写在说明里，标签结构还引用着这个对象
                if let Object::Ref(id) = link {
                    if let Some(link) = self.get_mut(*id).and_then(Object::as_dict_mut) {
                        link.remove("Contents");
                    }
                }
            }
            if let (false, Some(page)) = (dead.is_empty(), self.get_mut(page).and_then(Object::as_dict_mut)) {
                page.set("Annots", Object::Array(kept));
            }
        }
        Ok(removed)
    }

    /// 打开文件时跑的脚本。
    fn remove_scripts(&mut self) -> bool {
        let Some(root) = self.root_id() else { return false };
        let names = match self.get(root).as_dict().and_then(|root| root.get("Names")) {
            Some(Object::Ref(id)) => {
                let id = *id;
                self.get_mut(id).and_then(Object::as_dict_mut)
            }
            _ => self.get_mut(root).and_then(Object::as_dict_mut).and_then(|root| root.get_mut("Names")?.as_dict_mut()),
        };
        let Some(names) = names.filter(|names| names.contains("JavaScript")) else { return false };
        names.remove("JavaScript");
        true
    }
}

fn find_triggers(object: &Object, out: &mut HashSet<Ref>) {
    let dict = match object {
        Object::Array(items) => return items.iter().for_each(|item| find_triggers(item, out)),
        Object::Dict(dict) => dict,
        Object::Stream(stream) => &stream.dict,
        _ => return,
    };
    for (key, value) in dict.iter() {
        match value {
            Object::Ref(id) if key == b"AA" => _ = out.insert(*id),
            value => find_triggers(value, out),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn document(page: &str, more: &str) -> Document {
        let text = format!(
            "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R {more}>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n\
             3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]{page}>>endobj\n\
             8 0 obj<</S/URI/URI(evil)>>endobj\n9 0 obj<</O 8 0 R/C<</S/GoTo/D(x)>>>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF"
        );
        Document::parse(text.into_bytes()).unwrap()
    }

    /// 去完、存过、再读回来的整份内容。
    fn cleaned(mut document: Document) -> (usize, Document, String) {
        let removed = document.remove_outward_actions().unwrap();
        let document = Document::parse(document.to_bytes()).unwrap();
        let mut text = Vec::new();
        document.objects.values().for_each(|object| crate::write::write_object(&mut text, object));
        (removed, document, String::from_utf8_lossy(&text).into_owned())
    }

    #[test]
    fn every_way_out_is_closed_and_jumps_inside_stay() {
        let link = |more: &str| format!("<</Type/Annot/Subtype/Link/Rect[0 0 9 9]{more}>>");
        let outside: String = ["/S/URI/URI(evil)", "/S/GoToR/F(evil)", "/S/Launch/F(evil)", "/S/JavaScript/JS(evil)", "/S/New/F(evil)"]
            .iter()
            .map(|action| link(&format!("/A<<{action}>>/Contents(evil)")))
            .collect();
        let inside = [
            link("/A<</S/GoTo/D(x)>>"),
            link("/Dest(x)"),
            link("/A<</S/Named/N/NextPage>>"),
            link("/A<</S/GoTo/D(x)/Next<</S/URI/URI(evil)>>>>"),
            link("/A<</S/GoTo/D(x)/Next[<</S/GoTo/D(x)>><</S/Launch/F(evil)>>]>>"),
        ]
        .concat();
        let page = format!("/AA 9 0 R/Annots[{outside}{}{inside}]", link("/A 8 0 R"));
        let more = "/OpenAction<</S/JavaScript/JS(evil)>>/Names<</JavaScript<</Names[(a)(evil)]>>/Dests<<>>>>";
        let (removed, document, text) = cleaned(document(&page, more));
        // 六个链接、两处 Next、AA 里一个、打开时的动作、脚本
        assert_eq!(removed, 6 + 2 + 1 + 1 + 1);
        assert!(!text.contains("evil"), "{text}");
        let page = document.get(document.page_ids().unwrap()[0]).as_dict().unwrap().clone();
        let links = document.lookup(&page, "Annots").as_array().unwrap();
        assert_eq!(links.len(), 5);
        let next = document.lookup(links[4].as_dict().unwrap().get("A").unwrap().as_dict().unwrap(), "Next");
        assert_eq!(next.as_array().unwrap().len(), 1);
        assert!(document.lookup(&page, "AA").as_dict().unwrap().contains("C"));
    }

    #[test]
    fn resources_that_happen_to_be_called_a_are_left_alone() {
        let fonts = "/Resources<</Font<</A 8 0 R/Next 8 0 R>>>>".replace("8 0 R", "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>");
        let (removed, _, text) = cleaned(document(&fonts, ""));
        assert_eq!(removed, 0);
        assert_eq!(text.matches("Helvetica").count(), 2);
    }
}
