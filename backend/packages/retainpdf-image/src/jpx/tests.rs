//! 样本是 [`sample`] 按公式算出来的小图，用 OpenJPEG 的 `opj_compress` 压好、去掉注释标记，十六进制写在最后。
use super::*;
use crate::testing::mutate;

fn sample(channels: usize) -> Image {
    let mut image = Image::new(26, 19, channels).unwrap();
    for (i, value) in image.data.iter_mut().enumerate() {
        let (x, y, k) = (i / channels % 26, i / channels / 26, i % channels);
        *value = (x * (5 + k) + y * 3 + 40 * ((x / 5 + y / 7) % 2)).min(255) as u8;
    }
    image
}

fn bytes(hex: &str) -> Vec<u8> {
    (0..hex.len() / 2).map(|i| u8::from_str_radix(&hex[2 * i..2 * i + 2], 16).unwrap()).collect()
}

fn boxed(kind: &[u8; 4], body: &[u8]) -> Vec<u8> {
    [&(body.len() as u32 + 8).to_be_bytes()[..], kind, body].concat()
}

#[test]
fn reversible_is_exact() {
    // 三个分量、分块、小码块、按位置排的包、带定位标记。
    let jpx = decode(&bytes(REVERSIBLE)).unwrap();
    assert_eq!((jpx.image, jpx.color, jpx.complete), (sample(3), Color::Rgb, true));
    // 跳过算术编码、每遍收尾、只看本条带、段尾标记。
    let jpx = decode(&bytes(STYLED)).unwrap();
    assert_eq!((jpx.image, jpx.color, jpx.complete), (sample(1), Color::Gray, true));
}

#[test]
fn irreversible_is_close() {
    let jpx = decode(&bytes(IRREVERSIBLE)).unwrap();
    assert!(jpx.complete);
    assert!(jpx.image.data.iter().zip(&sample(1).data).all(|(a, b)| a.abs_diff(*b) <= 1));
}

#[test]
fn palette_and_channel_boxes() {
    let colors: Vec<u8> = (0..=255u8).flat_map(|v| [v, 255 - v, v / 2]).collect();
    let palette = boxed(b"pclr", &[&[1, 0, 3, 7, 7, 7][..], &colors].concat());
    let mapping = boxed(b"cmap", &[0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 2]);
    let space = boxed(b"colr", &[1, 0, 0, 0, 0, 0, 16]);
    // 前两个通道对调。
    let swapped = boxed(b"cdef", &[0, 3, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 1, 0, 2, 0, 0, 0, 3]);
    let head = boxed(b"jp2h", &[space, palette, mapping, swapped].concat());
    let file = [boxed(b"jP  ", b"\r\n\x87\n"), head, boxed(b"jp2c", &bytes(STYLED))].concat();
    let jpx = decode(&file).unwrap();
    let expected: Vec<u8> = sample(1).data.iter().flat_map(|v| [255 - v, *v, v / 2]).collect();
    assert_eq!((jpx.color, jpx.image.data), (Color::Rgb, expected));
}

#[test]
fn truncated_still_gives_a_picture() {
    let data = bytes(IRREVERSIBLE);
    let jpx = decode(&data[..data.len() / 2]).unwrap();
    assert!(!jpx.complete);
    let far = jpx.image.data.iter().zip(&sample(1).data).map(|(a, b)| u32::from(a.abs_diff(*b))).sum::<u32>();
    assert!(far / 494 < 25, "{}", far / 494);
}

#[test]
fn bad_input() {
    assert!(decode(b"").is_err());
    assert!(decode(&[0xff, 0x4f, 0xff, 0xd9]).is_err());
    for (hex, seed) in [(REVERSIBLE, 1), (IRREVERSIBLE, 2), (STYLED, 3)] {
        mutate(&bytes(hex), 1500, seed, |data| drop(decode(data)));
    }
}

const REVERSIBLE: &str = "\
    ff4fff51002f00000000001a000000130000000000000000000000140000001000000000000000000003070101070101070101ff52000c\
    06020001010101010001ff5c00074040484850ff90000a00000000012c0001ff93ff9100040000efe0773ea0f0ff92122b66e53b9d867e\
    72acc2868af750b2bde7560c2a3355e5a971c5707d873185f2b6f7c9d789d44393bfc3fbcab66b5a23a64e37299026509caaaf19201d6f\
    662ca81af2383601b25081ff9100040001e17c85bf3870ff9227350f2680261b341b9489f49da18ed7abfacd91937f14004e1cf2c06dff\
    9100040002e17c85bf3870ff9226890d2680261b341b9489f49da18ed7abfacd91937f1150461cf2c06dff9100040003e0fce5e7c21e0f\
    ce53f387c0fce280ff921ce80f0193bf08126b3b3f19f17332caa75e67f7b3d43317dbc7034e4601fc74114123118d4b8b797de8c0cc24\
    4f00ac91b0d3ce5f1f9fe79f59dcc8d2b2b7ff9100040004d00620ff9217dbff9100040005d00620ff92172fff90000a0001000000ac00\
    01ff93ff9100040000cfb458ff9223771880d4052ae4f002a747a595e47d4aaf12a38ec3ff9100040001c3e71cff9214005bd50068e8b9\
    da3650d594bfff9100040002c3e71cff92115053d50068e8b9da3650d594bfff9100040003c3ea0883e71507d40cff921cf7494bd3055e\
    f30353e239d5988aff647f1fa55e74403fff9100040004c011c010c01d08ff921cfa7f2e2ee6ff9100040005c01100ff921c4fff90000a\
    0002000000910001ff93ff9100040000e7ed0ffda0a0ff9208b85ffd777a92965e8ea57f2111100a9e28589bff9100040001e17c823f38\
    30ff92199f27c181c2426c01d7efff9100040002e17c827f3830ff921abc17e0c0e121367f089003ff9100040003e0fce1a7c210ff9211\
    337cea7c170cf9ff9100040004d00610ff920cff9100040005d00610ff920dff90000a00030000006b0001ff93ff9100040000cfb41cff\
    92111ae88330b76fff9100040001c3e70aff9201d648c37fff9100040002c3e70aff92088d0bff63ff9100040003c3ea0300ff921142b5\
    ff9100040004c0f90180ff9214e51fff9100040005c01100ff92123fffd9\
";
const IRREVERSIBLE: &str = "\
    ff4fff51002900000000001a0000001300000000000000000000001a0000001300000000000000000001070101ff52000c000000010001\
    04040000ff5c000b42482457d357d35762ff90000a00000000012e0001ff93cfc2831150230b08f50dac9ae7f7f239ced5e7149dddafcc\
    deb12a5dba8a5e6244a984ddc00c8582a7db06a7668cc4d77d45104f583058cdf6410bd6f0d0884ca567e552f73a60a45187de3ddfdf41\
    a2fc88de8d449ff4b52ef5e76f34e3b54fa58e1b82f860d0da7b3fb30501ecd4fed6782c5cb5d9295e57b1283e97b60da15db7db3c1d31\
    c1f523c0f9d840f9cc80503154551f7322b2ababa35aebb77e64e35bf614b60409edb9422be75018c95f0f43adaa5a859214c650c9a122\
    37616b3668315cb59618f14ab36f14c85739aab804cb58831983034e45ff2bfa576cd8fc90f2585f7598bb52016df9d6f05223dc37a2e6\
    330aa33123b41c32b21be0b67dc540efd09dd352f99265be82388c97121eb40d9409fe87872c64dcbbbef13fffd9\
";
const STYLED: &str = "\
    ff4fff51002900000000001a0000001300000000000000000000001a0000001300000000000000000001070101ff52000c000000010001\
    02023d01ff5c00074040484850ff90000a00000000015a0001ff93df861942628ce7590cd091c11402188412340c3fbea773af0019934a\
    b626b1508d3edaf71396654b12f0617376bbcf1354a4fb4e7a6e1ebc1f4c14f20395760705f24d31296c53c43c585327ba7707835bc0c8\
    c9093caab627315eb2298c72dd24511c43d999dd8a1db8b6e5a14ba4b5452ed2e140fa2f0dd53454cd2ab6ea11ff7f8fff78f5dfff7dff\
    7fed03f9fcd5b6c3ea90478d445865c65c60f9ec23214114174183ea9045c44848608608405044aeb8787823fe394e6c15a4df7d230fa8\
    62e4ad7aa76df21994fefb817b665588ce0ab600000000000000000111111111150015ac0000000000000000011111fbbbbf00d59e034e\
    45ff2bfa576cd8fc907d889137213dfe633adca0b777cf1cb16bfe49ed000000000000053de1ef15b652f9903eda34280baf072c8c4bfb\
    7ffee6ba5525fb00000000000000010015fc00000000000000010015bcffd9\
";
