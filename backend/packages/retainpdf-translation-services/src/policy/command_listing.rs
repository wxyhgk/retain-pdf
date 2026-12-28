//! 整块是命令行、代码：手册里的 Tcl、shell 命令和命令语法。
//!
//! OCR 常把它们标成普通文字。送去翻的话，模型原样留下，会被当成没译出来；`$spec` 会被当成公式定界符，算不配对。
//! 判断只看文字：代码记号占大头，英文虚词几乎没有。
use retainpdf_py::{squeeze, unicode::is_upper, words, Result};
use retainpdf_regex::{regex, Regex};

const STOPWORDS: &str = " the a an to of in is are was were be been and or but that this these those for with by as on at from \
    which when where while you your can will not it its into than then there their they we our may must \
    should if all any each also use used using ";

fn flag() -> &'static Regex {
    regex!(r"^-{1,2}[A-Za-z][\w-]*$")
}

pub(super) fn looks_like_command_listing(text: &str) -> Result<bool> {
    let mut text = squeeze(text);
    if text.is_empty()
        || regex!(r"[぀-ヿ㐀-鿿]").search(&text)?.is_some()
        || regex!(r"\$[^$]*\\[A-Za-z]+[^$]*\$|\\\(|\\\[").search(&text)?.is_some()
    {
        return Ok(false);
    }
    // 成对的 `$…$` 是公式，拿掉再看；Tcl 的 `$var` 只有一个 `$`。
    let without_math = regex!(r"\$[^$]+\$").sub(" ", &text)?;
    if without_math != text {
        text = squeeze(&without_math);
        if regex!(r"[a-z]_[a-z]|\s-[a-z]").search(&text)?.is_none() {
            return Ok(false);
        }
    }
    let mut tokens: &[&str] = &words(&text).collect::<Vec<_>>();
    // 命令提示符（`SETUP>`、`%`、`$`）不算。
    while let [first, rest @ ..] = tokens {
        if regex!(r"[A-Z_]*>|%|\$").fullmatch(first)?.is_none() {
            break;
        }
        tokens = rest;
    }
    let first = match tokens {
        [] => return Ok(false),
        [token] => {
            let single = regex!(r"[A-Za-z][\w.]*_[\w.]+|[\w./\[\]{}*$-]*[\[\]{}/$][\w./\[\]{}*$-]*");
            return Ok(token.chars().count() >= 6 && single.fullmatch(token)?.is_some() && !is_upper(token));
        }
        [first, ..] => first,
    };
    let stopwords = stopword_count(tokens)?;
    if stopwords > (tokens.len() / 20).max(1) || regex!(r"[a-z][.!?]\s+[A-Z][a-z]+\s+[a-z]+").search(&text)?.is_some() {
        return Ok(false);
    }
    let mut code = 0;
    for token in tokens {
        code += usize::from(is_code(token)?);
    }
    // 或者是下划线命令名开头，后面没有虚词：add_scan_chains c1 g1 si so。
    Ok(code >= tokens.len().div_ceil(3).max(2)
        || (stopwords == 0 && tokens.len() <= 40 && regex!(r"^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$").match_(first)?.is_some()))
}

fn is_code(token: &str) -> Result<bool> {
    // 斜杠只在像路径时算：两个以上，或者带下划线、数字；volt/meter 不算。
    let slashes = token.matches('/').count();
    Ok(flag().match_(token)?.is_some()
        || token.contains(|char| "_${}\\=;|<>#*".contains(char))
        || slashes >= 2
        || (slashes == 1 && regex!(r"[_\d]").search(token)?.is_some())
        || regex!(r"[a-z]_[a-z]|[a-z]\.[a-z_]").search(token)?.is_some())
}

/// 英文虚词有几个。引号里的、选项后面跟的值（`-lockup on`）不算。
fn stopword_count(tokens: &[&str]) -> Result<usize> {
    let text = regex!(r#""[^"]*""#).sub(" ", &tokens.join(" "))?;
    let (mut count, mut after_flag) = (0, false);
    for token in words(&text) {
        let is_word = regex!(r"^[A-Za-z]+[.,:;!?)]*$").match_(token)?.is_some();
        let word = token.trim_end_matches(|char| ".,:;!?)".contains(char)).to_lowercase();
        count += usize::from(is_word && !after_flag && STOPWORDS.contains(&format!(" {word} ")));
        after_flag = flag().match_(token)?.is_some();
    }
    Ok(count)
}

#[cfg(test)]
mod tests {
    use super::looks_like_command_listing;

    #[test]
    fn commands_are_not_prose() {
        let check = |text| looks_like_command_listing(text).unwrap();
        assert!(check("set_edt_pins output 1 tdo tap_i/tap_edt_channel_reg_in"));
        assert!(check("SETUP> add_scan_chains c1 g1 si so"));
        assert!(check("read_verilog -lockup on $spec"));
        assert!(!check("The command is used to set the pins of the design."));
        assert!(!check("The ratio volt/meter and Battery/resistor"));
        assert!(!check("$x_1 = \\alpha$ and $y_2$"));
        assert!(!check("设置 set_edt_pins"));
    }
}
