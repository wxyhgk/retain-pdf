//! 从一份 PDF 里取几页另成一份；把一张图做成一页的 PDF。同样的输入每次写出同样的字节。
use crate::document::Document;
use crate::graft::Graft;
use crate::object::{Dict, Object, Stream};
use crate::{Error, Result};
use retainpdf_image::Image;

impl Document {
    /// 取这些页（从 0 数，按给的顺序）成一份新文档。标注、链接留着，指到没取的页的链接失效；书签、命名目标不带（书签另外用 `copy_outline`）。
    pub fn select_pages(&self, indices: &[usize]) -> Result<Self> {
        let all = self.page_ids()?;
        let mut out = Self::new();
        out.version = out.version.max(self.version);
        let mut graft = Graft::default();
        let mut taken = Vec::with_capacity(indices.len());
        for &index in indices {
            let page = *all.get(index).ok_or_else(|| Error::new(format!("page {index} not in document")))?;
            let target = out.add(Object::Null);
            // 先登记，页和页之间的链接才指得到
            graft.place(page, target);
            taken.push((page, target));
        }
        let Some(root) = out.root_id() else { return Err(Error::new("no catalog")) };
        let Some(Object::Ref(tree)) = out.root()?.get("Pages").cloned() else { return Err(Error::new("no page tree")) };
        for &(page, target) in &taken {
            let source = self.get(page).as_dict().ok_or_else(|| Error::new("broken page"))?;
            let mut dict = Dict::new();
            // 结构树、文章线索指着整本书
            for (key, value) in source.iter().filter(|(key, _)| !matches!(&key[..], b"Parent" | b"StructParents" | b"B")) {
                dict.set(&String::from_utf8_lossy(key), graft.copy(&mut out, self, value));
            }
            for key in ["Resources", "MediaBox", "CropBox", "Rotate"] {
                if !dict.contains(key) && !self.inherited(page, key).is_null() {
                    dict.set(key, graft.copy(&mut out, self, self.inherited(page, key)));
                }
            }
            dict.set("Parent", Object::Ref(tree));
            out.objects.insert(target, Object::Dict(dict));
        }
        // 图层默认显不显示写在目录里，不带的话隐藏的图层会露出来
        let layers = self.root()?.get("OCProperties").cloned().unwrap_or_default();
        let layers = graft.copy(&mut out, self, &layers);
        if let (false, Some(root)) = (layers.is_null(), out.get_mut(root).and_then(Object::as_dict_mut)) {
            root.set("OCProperties", layers);
        }
        out.set_pages(tree, taken.iter().map(|(_, target)| Object::Ref(*target)).collect());
        Ok(out)
    }

    /// 一页的 PDF，整页就是这张 RGB 的 JPEG（`pixels` 是它的宽、高）。
    pub fn from_jpeg(jpeg: Vec<u8>, pixels: (usize, usize), width: f64, height: f64) -> Result<Self> {
        Self::from_picture(jpeg, pixels, "DeviceRGB", Some("DCTDecode"), width, height)
    }

    /// 一页的 PDF，整页就是这张图；透明的地方垫白。
    pub fn from_image(image: &Image, width: f64, height: f64) -> Result<Self> {
        let over_white = |p: &[u8]| [0, 1, 2].map(|i| (255 - (255 - u32::from(p[i])) * u32::from(p[3]) / 255) as u8);
        let (space, data) = match image.channels {
            1 => ("DeviceGray", image.data.clone()),
            4 => ("DeviceRGB", image.data.chunks_exact(4).flat_map(over_white).collect()),
            _ => ("DeviceRGB", image.data.clone()),
        };
        Self::from_picture(data, (image.width, image.height), space, None, width, height)
    }

    fn from_picture(data: Vec<u8>, pixels: (usize, usize), space: &str, filter: Option<&str>, width: f64, height: f64) -> Result<Self> {
        let mut out = Self::new();
        let Some(Object::Ref(tree)) = out.root()?.get("Pages").cloned() else { return Err(Error::new("no page tree")) };
        let mut image = Dict::new()
            .with("Type", Object::name("XObject"))
            .with("Subtype", Object::name("Image"))
            .with("Width", Object::Int(pixels.0 as i64))
            .with("Height", Object::Int(pixels.1 as i64))
            .with("ColorSpace", Object::name(space))
            .with("BitsPerComponent", Object::Int(8));
        if let Some(filter) = filter {
            image.set("Filter", Object::name(filter));
        }
        let image = out.add(Object::Stream(Stream { dict: image, data: data.into() }));
        let content = format!("q {} 0 0 {} 0 0 cm /Im Do Q", crate::write::number(width), crate::write::number(height));
        let content = out.add(Object::Stream(Stream { dict: Dict::new(), data: content.into_bytes().into() }));
        let images = Dict::new().with("Im", Object::Ref(image));
        let page = Dict::new()
            .with("Type", Object::name("Page"))
            .with("Parent", Object::Ref(tree))
            .with("MediaBox", Object::numbers(&[0.0, 0.0, width, height]))
            .with("Resources", Object::Dict(Dict::new().with("XObject", Object::Dict(images))))
            .with("Contents", Object::Ref(content));
        let page = out.add(Object::Dict(page));
        out.set_pages(tree, vec![Object::Ref(page)]);
        Ok(out)
    }

    fn set_pages(&mut self, tree: crate::Ref, kids: Vec<Object>) {
        if let Some(tree) = self.get_mut(tree).and_then(Object::as_dict_mut) {
            tree.set("Count", Object::Int(kids.len() as i64));
            tree.set("Kids", Object::Array(kids));
        }
    }
}
