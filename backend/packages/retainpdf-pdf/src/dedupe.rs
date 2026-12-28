//! 合并相同的资源：几份 PDF 拼在一起时，同一个字体、同一张图各带了一份。

use std::collections::{HashMap, HashSet};

use crate::crypt::sha256;
use crate::document::Document;
use crate::object::{Object, Ref};
use crate::write::write_object;

impl Document {
    /// 页面资源里内容相同的对象只留一份。按解码后的内容比：同一张图，有的写入器压过、有的没压。
    pub(crate) fn dedupe_resources(&mut self) {
        let Ok(pages) = self.page_ids() else { return };
        let mut candidates = Vec::new();
        let mut seen = HashSet::new();
        let mut queue: Vec<Ref> = Vec::new();
        for page in pages {
            self.inherited(page, "Resources").each_ref(&mut |id| queue.push(id));
        }
        while let Some(id) = queue.pop() {
            let object = self.get(id);
            let kind = object.as_dict().and_then(|d| d.get("Type")).and_then(Object::as_name);
            // 图层开关按身份认，不能合；页面不是资源
            if object.is_null() || matches!(kind, Some(b"OCG" | b"OCMD" | b"Page" | b"Pages" | b"Catalog")) || !seen.insert(id) {
                continue;
            }
            candidates.push(id);
            object.each_ref(&mut |id| queue.push(id));
        }
        candidates.sort_unstable();

        // 流的内容不会变，只算一次；而且字典长得一样的才值得解码
        let mut contents: HashMap<Ref, Vec<u8>> = HashMap::new();
        let mut shapes: HashMap<Vec<u8>, Vec<Ref>> = HashMap::new();
        for &id in &candidates {
            if let Object::Stream(_) = self.get(id) {
                shapes.entry(self.shape(id, true)).or_default().push(id);
            }
        }
        for ids in shapes.into_values().filter(|ids| ids.len() > 1) {
            for id in ids {
                let Object::Stream(stream) = self.get(id) else { continue };
                let digest = match self.decode(stream) {
                    Ok(decoded) => sha256(&[&decoded.data[..], &decoded.remaining.join(&b' ')].concat()),
                    Err(_) => sha256(&stream.data),
                };
                contents.insert(id, digest);
            }
        }
        // 一层层往上合：里面的先变成同一个，外面的才看得出相同
        loop {
            let mut first: HashMap<Vec<u8>, Ref> = HashMap::new();
            let mut replaced: HashMap<Ref, Ref> = HashMap::new();
            for &id in &candidates {
                let mut key = self.shape(id, false);
                if let Object::Stream(_) = self.get(id) {
                    let Some(content) = contents.get(&id) else { continue };
                    key.extend(content);
                }
                let kept = *first.entry(sha256(&key)).or_insert(id);
                if kept != id {
                    replaced.insert(id, kept);
                }
            }
            if replaced.is_empty() {
                return;
            }
            candidates.retain(|id| !replaced.contains_key(id));
            replaced.keys().for_each(|id| {
                self.objects.remove(id);
            });
            let mut change = |id: Ref| Some(replaced.get(&id).copied().unwrap_or(id));
            self.objects.values_mut().for_each(|object| object.map_refs(&mut change));
        }
    }

    /// 对象写成字节，流只写字典、不带和编码方式有关的几项。`loose`：不看引用指向谁。
    fn shape(&self, id: Ref, loose: bool) -> Vec<u8> {
        let mut object = match self.get(id) {
            Object::Stream(stream) => {
                let mut dict = stream.dict.clone();
                ["Length", "Filter", "DecodeParms"].iter().for_each(|key| dict.remove(key));
                Object::Dict(dict)
            }
            other => other.clone(),
        };
        if loose {
            object.map_refs(&mut |_| Some(0));
        }
        // 键的先后不算差别
        sort_keys(&mut object);
        let mut out = vec![u8::from(matches!(self.get(id), Object::Stream(_)))];
        write_object(&mut out, &object);
        out
    }
}

fn sort_keys(object: &mut Object) {
    match object {
        Object::Array(items) => items.iter_mut().for_each(sort_keys),
        Object::Dict(dict) => dict.sort(),
        _ => {}
    }
    if let Object::Dict(dict) = object {
        dict.values_mut().for_each(sort_keys);
    }
}
