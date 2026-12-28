//! 图案字典（T.88 6.7）和半色调区域（6.6）。
use super::*;

impl Decoder {
    pub(super) fn pattern_dictionary(&self, mut fields: Fields<'_>) -> Result<Vec<Bitmap>> {
        let flags = fields.uint(1)?;
        let (width, height) = (fields.uint(1)?, fields.uint(1)?);
        let count = fields.uint(4)? + 1;
        let total = width.saturating_mul(count);
        if width == 0 || height == 0 || width > 128 && flags & 1 == 0 {
            return Err(Error::Invalid("JBIG2 图案尺寸"));
        }
        // 所有图案横着排成一长条，一次解完再切开。
        let strip = if flags & 1 == 1 {
            self.fuel.burn(total.saturating_mul(height) / 8)?;
            fax::decode_mmr(fields.0, total, height)?.0
        } else {
            let template = flags >> 1 & 3;
            let at = [((width as u8).wrapping_neg() as i8, 0), (-3, -1), (2, -2), (-2, -2)];
            let mut mq = Mq::new(fields.0);
            let spec = Generic { width: total, height, template, typical: false, at: &at, skip: None };
            spec.decode(&mut mq, &mut vec![0; GENERIC_CONTEXTS], &self.fuel)?
        };
        (0..count).map(|i| strip.slice(i * width, width, &self.fuel)).collect()
    }

    pub(super) fn halftone_region(&self, segment: &Segment<'_>, region: &Region, mut fields: Fields<'_>) -> Result<Bitmap> {
        let patterns = segment.refers.iter().find_map(|n| match self.stored.get(n) {
            Some(Stored::Patterns(patterns)) => Some(patterns),
            _ => None,
        });
        let patterns = patterns.ok_or(Error::Invalid("JBIG2 半色调区域没有图案"))?;
        let flags = fields.uint(1)?;
        let (columns, rows) = (fields.uint(4)?, fields.uint(4)?);
        let mut offset = || Ok(i64::from(fields.uint(4)? as u32 as i32));
        let (x0, y0) = (offset()?, offset()?);
        let (step_x, step_y) = (fields.uint(2)? as i64, fields.uint(2)? as i64);
        let mut out = Bitmap::new(region.width, region.height)?;
        if flags & 0x80 != 0 {
            out.data.fill(0xff);
        }
        let place = |m: usize, n: usize| {
            let (m, n) = (m as i64, n as i64);
            ((x0 + m * step_y + n * step_x) >> 8, (y0 + m * step_x - n * step_y) >> 8)
        };
        self.fuel.burn(columns.saturating_mul(rows))?;
        if columns == 0 || rows == 0 {
            return Ok(out);
        }
        let (pattern_width, pattern_height) = (patterns[0].width as i64, patterns[0].height as i64);
        let mut skip = None;
        if flags & 8 != 0 {
            let mut mask = Bitmap::new(columns, rows)?;
            for (m, row) in mask.data.chunks_exact_mut(columns.div_ceil(8)).enumerate() {
                for n in 0..columns {
                    let (x, y) = place(m, n);
                    if x + pattern_width <= 0 || x >= out.width as i64 || y + pattern_height <= 0 || y >= out.height as i64 {
                        row[n / 8] |= 0x80 >> (n % 8);
                    }
                }
            }
            skip = Some(mask);
        }

        // 每格用哪个图案：格雷码，从高位的位面往低解。
        let planes = usize::BITS - (patterns.len() - 1).leading_zeros();
        let template = flags >> 1 & 3;
        let at = [(if template <= 1 { 3 } else { 2 }, -1), (-3, -1), (2, -2), (-2, -2)];
        let spec = Generic { width: columns, height: rows, template, typical: false, at: &at, skip: skip.as_ref() };
        let mut data = fields.0;
        let mut mq = Mq::new(data);
        let mut contexts = vec![0; GENERIC_CONTEXTS];
        let mut values = vec![0u32; columns * rows];
        let mut above: Option<Bitmap> = None;
        for _ in 0..planes {
            let mut plane = if flags & 1 == 1 {
                self.fuel.burn(columns * rows / 8)?;
                let (plane, used) = fax::decode_mmr(data, columns, rows)?;
                data = &data[used..];
                plane
            } else {
                spec.decode(&mut mq, &mut contexts, &self.fuel)?
            };
            if let Some(above) = &above {
                plane.data.iter_mut().zip(&above.data).for_each(|(bits, above)| *bits ^= above);
            }
            for (row, values) in plane.data.chunks_exact(plane.stride()).zip(values.chunks_exact_mut(columns)) {
                for (n, value) in values.iter_mut().enumerate() {
                    *value = *value << 1 | u32::from(row[n / 8] >> (7 - n % 8) & 1);
                }
            }
            above = Some(plane);
        }
        if mq.exhausted() && flags & 1 == 0 {
            return Err(Error::Truncated);
        }
        for (i, value) in values.iter().enumerate() {
            let (x, y) = place(i / columns, i % columns);
            let pattern = &patterns[(*value as usize).min(patterns.len() - 1)];
            out.compose(pattern, x, y, flags as u8 >> 4 & 7, &self.fuel)?;
        }
        Ok(out)
    }
}
