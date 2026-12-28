//! 期望值都是 Python 3.11 的 `re` 给出的；大批量对照见 tools/compare.py。

use retainpdf_regex::{escape, regex, Flags, Regex};

const NONE: Flags = Flags::NONE;

fn compile(pattern: &str, flags: Flags) -> Regex {
    Regex::new(pattern, flags).unwrap_or_else(|e| panic!("{pattern}: {e}"))
}

/// 第一处匹配的所有组。
fn search(pattern: &str, flags: Flags, text: &str) -> Option<Vec<Option<String>>> {
    let regex = compile(pattern, flags);
    let found = regex.search(text).unwrap()?;
    Some((0..=regex.groups()).map(|group| found.group(group).map(str::to_owned)).collect())
}

fn all(pattern: &str, flags: Flags, text: &str) -> Vec<String> {
    compile(pattern, flags).finditer(text).map(|m| m.unwrap().as_str().to_owned()).collect()
}

fn error(pattern: &str) -> String {
    Regex::new(pattern, NONE).unwrap_err().to_string()
}

fn some(groups: &[&str]) -> Option<Vec<Option<String>>> {
    Some(groups.iter().map(|group| (*group != "-").then(|| (*group).to_owned())).collect())
}

#[test]
fn matches_in_priority_order() {
    assert_eq!(search("a|ab", NONE, "ab"), some(&["a"]));
    assert_eq!(search("(a+?)(a*)", NONE, "aaa"), some(&["aaa", "a", "aa"]));
    assert_eq!(search(r"(?:(a)|(b))*", NONE, "ab"), some(&["ab", "a", "b"]));
    assert_eq!(search("(a|b)*?c", NONE, "xabc"), some(&["abc", "b"]));
    assert_eq!(search("(?:a|ab)(?:c|bcd)(d*)", NONE, "abcd"), some(&["abcd", ""]));
    assert_eq!(search("x{2,3}?", NONE, "xxxx"), some(&["xx"]));
    assert_eq!(search("x{,2}y{", NONE, "xxy{"), some(&["xxy{"]));
}

#[test]
fn atomic_possessive_and_conditions() {
    assert_eq!(search("(?>a+)ab", NONE, "aaab"), None);
    assert_eq!(search("a++b", NONE, "aaab"), some(&["aaab"]));
    assert_eq!(search("(?:ab?){1,2}+c", NONE, "abac"), some(&["abac"]));
    assert_eq!(search("(<)?a(?(1)>|$)", NONE, "<a>"), some(&["<a>", "<"]));
    assert_eq!(search("^(<)?a(?(1)>|$)", NONE, "<a"), None);
    assert_eq!(search(r"(?P<q>['`]).*?(?P=q)", NONE, "x`a'b`"), some(&["`a'b`", "`"]));
}

#[test]
fn look_around() {
    assert_eq!(search(r"(?<=图)\s*(\d+)(?!\d)", NONE, "见图 12"), some(&[" 12", "12"]));
    assert_eq!(search(r"(?<![\w-])x1(?![\w-])", NONE, "ax1 x1-x1 x1"), some(&["x1"]));
    assert_eq!(search("(?=(a+))a", NONE, "aaa"), some(&["a", "aaa"]));
    assert_eq!(search("(?!(a)b)a", NONE, "abac"), some(&["a", "-"]));
    assert_eq!(all("(?<=(?:ab|cd))e", NONE, "abe cde e"), ["e", "e"]);
}

#[test]
fn anchors_and_flags() {
    assert_eq!(all("^.", NONE, "a\nb"), ["a"]);
    assert_eq!(all("^.", Flags::MULTILINE, "a\nb"), ["a", "b"]);
    assert_eq!(all(".$", NONE, "a\nb\n"), ["b"]);
    assert_eq!(all(r".\Z", NONE, "a\nb\n"), Vec::<String>::new());
    assert_eq!(all(".+", Flags::DOTALL, "a\nb"), ["a\nb"]);
    assert_eq!(all("a b # 注释\n c", Flags::VERBOSE, "abc a b"), ["abc"]);
    assert_eq!(all(r"(?x: a \  b )c", NONE, "a bc"), ["a bc"]);
    assert_eq!(all("(?i:A)b", NONE, "ab aB"), ["ab"]);
    assert_eq!(all("(?i)a(?-i:b)", NONE, "Ab AB"), ["Ab"]);
    assert_eq!(compile("(?im)a", NONE).flags(), Flags::IGNORECASE | Flags::MULTILINE);
    // Python 3.11：空文字里 \b 和 \B 都不成
    assert_eq!(all(r"\B", NONE, ""), Vec::<String>::new());
}

#[test]
fn unicode_classes_and_case() {
    assert_eq!(all(r"\w+", NONE, "中文 é² _٣-½"), ["中文", "é²", "_٣", "½"]);
    assert_eq!(all(r"\w+", Flags::ASCII, "中文 éa1"), ["a1"]);
    assert_eq!(all(r"\d", NONE, "1٣４²"), ["1", "٣", "４"]);
    assert_eq!(all(r"\s", NONE, "\u{3000}\u{a0}\u{1c}\u{200b}").len(), 3);
    assert_eq!(all(r"\s", Flags::ASCII, "\u{3000} \u{1c}").len(), 1);
    assert_eq!(all("k", Flags::IGNORECASE, "kK\u{212a}").len(), 3);
    assert_eq!(all("[a-z]", Flags::IGNORECASE, "Kſ\u{212a}İ").len(), 4);
    assert_eq!(all("[a-z]", Flags::IGNORECASE | Flags::ASCII, "Kſ\u{212a}").len(), 1);
    assert_eq!(all("σ", Flags::IGNORECASE, "Σσς").len(), 3);
    assert_eq!(all("[^a]", Flags::IGNORECASE, "aAb"), ["b"]);
    assert_eq!(all(r"(é)\1", Flags::IGNORECASE, "Éé"), ["Éé"]);
    // Python 的怪处，照样保留
    assert_eq!(all("[𐐀x]", Flags::IGNORECASE, "𐐀𐐨"), Vec::<String>::new());
    assert_eq!(all("𐐀", Flags::IGNORECASE, "𐐀𐐨").len(), 2);
}

#[test]
fn empty_matches_follow_python() {
    let spans = |pattern: &str, text: &str| -> Vec<(usize, usize)> {
        compile(pattern, NONE).finditer(text).map(|m| m.unwrap().span()).map(|s| (s.start, s.end)).collect()
    };
    assert_eq!(spans("a*", "baac"), [(0, 0), (1, 3), (3, 3), (4, 4)]);
    assert_eq!(spans("|a", "aa"), [(0, 0), (0, 1), (1, 1), (1, 2), (2, 2)]);
    assert_eq!(spans("", "中a"), [(0, 0), (3, 3), (4, 4)]);
    assert_eq!(compile("x*", NONE).sub("-", "abxd").unwrap(), "-a-b--d-");
    assert_eq!(
        compile("x*", NONE).split("axbc", 0).unwrap(),
        [Some(""), Some("a"), Some(""), Some("b"), Some("c"), Some("")]
    );
}

#[test]
fn operations() {
    let regex = compile(r"(\w+)=(\d+)?", NONE);
    assert_eq!(regex.findall("a=1 b=").unwrap(), [["a", "1"], ["b", ""]]);
    assert_eq!(compile("[,;]", NONE).findall("a,b;").unwrap(), [[","], [";"]]);
    assert_eq!(regex.split("x a=1 b=", 1).unwrap(), [Some("x "), Some("a"), Some("1"), Some(" b=")]);
    assert_eq!(regex.split("b=", 0).unwrap(), [Some(""), Some("b"), None, Some("")]);
    assert_eq!(regex.subn(r"\2<\g<1>>\n\\", "a=1 b=2", 1).unwrap(), ("1<a>\n\\ b=2".into(), 1));
    assert_eq!(regex.sub_with("a=1 b=2", 0, |m| m.group(1).unwrap().to_uppercase()).unwrap(), "A B");
    assert!(regex.fullmatch("a=1 ").unwrap().is_none());
    assert_eq!(regex.fullmatch("a=12").unwrap().unwrap().end(), 4);
    assert!(regex.match_(" a=1").unwrap().is_none());
    assert_eq!(regex.search_at("a=1 bc=2", 5).unwrap().unwrap().as_str(), "c=2");
    // 从中间开始时 ^ 仍指文字开头，前面的文字断言看得到
    assert!(compile("^b", NONE).search_at("ab", 1).unwrap().is_none());
    assert!(compile("(?<=a)b", NONE).match_at("ab", 1).unwrap().is_some());
    assert!(compile("b", NONE).search_at("ab", 99).unwrap().is_none());
    assert_eq!(compile("", NONE).search_at("中", 1).unwrap().unwrap().start(), 3);

    let named = compile(r"(?P<year>\d{4})(?P<rest>-)?", NONE);
    let found = named.search("于 2024").unwrap().unwrap();
    assert_eq!((found.name("year"), found.name("rest"), found.name("x")), (Some("2024"), None, None));
    assert_eq!((found.span(), found.group_span(1), found.group_span(2)), (4..8, Some(4..8), None));
    assert_eq!(found.group(9), None);
    assert_eq!(found.groups(), [Some("2024"), None]);
    assert_eq!(found.expand(r"[\g<year>\g<rest>]").unwrap(), "[2024]");
    assert_eq!(regex!(r"\d+").search("a12").unwrap().unwrap().as_str(), "12");
    assert_eq!(regex!("A", Flags::IGNORECASE).search("a").unwrap().unwrap().as_str(), "a");
}

#[test]
fn escapes_text() {
    assert_eq!(escape("a.b-c d中/\n"), "a\\.b\\-c\\ d中/\\\n");
    let odd = "()[]{}?*+-|^$\\.&~# \t\n\r\u{b}\u{c}";
    assert!(compile(&escape(odd), Flags::VERBOSE).fullmatch(odd).unwrap().is_some());
}

#[test]
fn errors_read_like_python() {
    for (pattern, message) in [
        ("(", "missing ), unterminated subpattern at position 0"),
        ("a)", "unbalanced parenthesis at position 1"),
        ("中[a", "unterminated character set at position 3"),
        ("*a", "nothing to repeat at position 0"),
        ("a**", "multiple repeat at position 2"),
        ("a{3,1}", "min repeat greater than max repeat at position 2"),
        ("a{99999999999}", "the repetition number is too large"),
        (r"\q", r"bad escape \q at position 0"),
        ("a\\", "bad escape (end of pattern) at position 1"),
        (r"(a)\2", "invalid group reference 2 at position 4"),
        (r"(a\1)", "cannot refer to an open group at position 2"),
        ("(?P<a>x)(?P<a>y)", "redefinition of group name 'a' as group 2; was group 1 at position 12"),
        ("(?P<1a>x)", "bad character in group name '1a' at position 4"),
        ("(?P=b)", "unknown group name 'b' at position 4"),
        ("(?<=a+)b", "look-behind requires fixed-width pattern"),
        ("a(?i)", "global flags not at the start of the expression at position 1"),
        ("(?z)", "unknown extension ?z at position 1"),
        ("(?iz)", "unknown flag at position 3"),
        ("[z-a]", "bad character range z-a at position 1"),
        (r"[\w-a]", r"bad character range \w-a at position 1"),
        ("(?(2)a)", "invalid group reference 2 at position 3"),
        (r"\400", r"octal escape value \400 outside of range 0-0o377 at position 0"),
    ] {
        assert_eq!(error(pattern), message, "{pattern}");
    }
    let regex = compile("(?P<n>a)", NONE);
    for (template, message) in [
        (r"\2", "invalid group reference 2 at position 1"),
        (r"\g<n", "missing >, unterminated name at position 3"),
        (r"\g<zz>", "unknown group name 'zz'"),
        (r"\q", r"bad escape \q at position 0"),
    ] {
        assert_eq!(regex.sub(template, "").unwrap_err().to_string(), message);
    }
}

#[test]
fn runaway_patterns_finish() {
    let long = "a".repeat(2000) + "!";
    for pattern in
        ["(a+)+$", "(a|aa)+$", "(a*)*b", "(a|a)*?b", "(?=(a+)+b)a", "(?:a?){30}a{30}b", "(x+x+)+y|(?>(a|a)*)b"]
    {
        assert!(compile(pattern, NONE).search(&long).unwrap().is_none(), "{pattern}");
    }
    let wide = "ab".repeat(300_000);
    assert_eq!(compile("(?:(a)|b)*", NONE).fullmatch(&wide).unwrap().unwrap().end(), wide.len());
    assert!(compile(r"\s+$", NONE).search(&(" ".repeat(300_000) + "x")).unwrap().is_none());
}

#[test]
fn limit_is_an_error() {
    let regex = compile(r"(a*)(a*)(a*)\1\2\3b", NONE).with_limit(100_000);
    let text = "a".repeat(200);
    assert_eq!(regex.search(&text).unwrap_err().message, "匹配步数超过上限");
    let results: Vec<_> = regex.finditer(&text).collect();
    assert!(results.len() == 1 && results[0].is_err());
    assert!(regex.sub("x", &text).is_err());
}

#[test]
fn deep_nesting_does_not_overflow() {
    // 线程的栈一般是 2 MB，这里只给一半（调试构建每层约 7 KB，发布构建不到 2 KB）
    let run = || {
        let nested = |depth: usize| "(?:a|".repeat(depth) + "b" + &")".repeat(depth);
        assert!(compile(&nested(100), NONE).search("b").unwrap().is_some());
        for pattern in
            [nested(101), "(".repeat(100_000), "(?(1)".repeat(1000), "(?<=".repeat(1000), "(?:(?=(?>".repeat(1000)]
        {
            assert!(Regex::new(&pattern, NONE).is_err());
        }
    };
    std::thread::Builder::new().stack_size(1024 * 1024).spawn(run).unwrap().join().unwrap();
}

#[test]
fn shared_between_threads() {
    fn check<T: Send + Sync>(_: &T) {}
    check(&compile("a", NONE));
}

#[test]
fn word_characters() {
    assert!("a_9é中²٣".chars().all(retainpdf_regex::is_word));
    assert!(!" -，$\u{300}".chars().any(retainpdf_regex::is_word));
}
