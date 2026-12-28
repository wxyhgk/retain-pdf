//! 学习版的挑词规则：宁可少换，不换错。用真词库，句子都是照真书里换错过的写的。
use retainpdf_study::{apply, choose, dictionary, sentence_pairs, Options};

fn options(level: &str) -> Options {
    Options { level: level.into(), general: true, terms: true }
}

/// 换好的译文和换进去的词。
fn study(source: &str, translated: &str, options: &Options) -> (String, Vec<String>) {
    let swaps = choose(&[(source, translated)], dictionary(), options).unwrap().remove(0);
    let (text, placed) = apply(translated, &swaps);
    assert!(placed.iter().all(|word| text[word.start..word.end] == word.swap.word));
    let words = placed.iter().map(|word| word.swap.word.clone()).collect();
    (text, words)
}

#[test]
fn the_english_word_from_the_source_takes_the_place_of_its_translation() {
    let (text, words) = study("This hypothesis is supported by the data.", "这个假设得到了数据的支持。", &options("cet6"));
    assert_eq!((&*text, words), ("这个 hypothesis 得到了数据的支持。", vec!["hypothesis".to_owned()]));
    assert_eq!(study("It is a hypothesis.", "这是假设。", &options("cet6")).0, "这是 hypothesis。");
}

#[test]
fn levels_and_switches_decide_which_words_are_used() {
    assert!(dictionary().is_general("hypothesis", "cet4"));
    assert!(!dictionary().is_general("water", "cet4"));
    for (harder, easier) in [("ielts", "cet6"), ("cet6", "cet4")] {
        for word in ["hypothesis", "abandon", "analogous", "ambiguous", "derive", "coherent"] {
            assert!(!dictionary().is_general(word, harder) || dictionary().is_general(word, easier), "{word}");
        }
    }
    let words = |source, translated, options: &Options| study(source, translated, options).1;
    let eigen = ("The eigenvalue is computed first.", "首先计算特征值。");
    assert_eq!(words(eigen.0, eigen.1, &options("cet6")), ["eigenvalue"]);
    assert!(words(eigen.0, eigen.1, &Options { terms: false, ..options("cet6") }).is_empty());
    let data = ("This hypothesis is supported by the data.", "这个假设得到了数据的支持。");
    assert!(words(data.0, data.1, &Options { general: false, ..options("cet6") }).is_empty());
}

#[test]
fn unclear_or_protected_places_are_left_alone() {
    for translated in [
        // 译文里出现两处，分不清是哪个
        "这个假设不成立，另一个假设也不成立。",
        // 公式、行内代码、带英文的括号里不动
        "见 $假设$ 一节。",
        "见 `假设` 一节。",
        "这一条（假设 H0）不成立。",
        // 挨着已有的英文
        "H0假设不成立。",
    ] {
        assert_eq!(study("The hypothesis fails.", translated, &options("cet6")), (translated.to_owned(), vec![]));
    }
}

#[test]
fn longer_words_are_not_cut_in_half() {
    for (source, translated, cut) in [
        ("We study a nonlinear function with linear parts.", "我们研究一个非线性函数。", "非 "),
        ("The emitter current of the transistor grows.", "晶体管的发射极电流增大。", "发 "),
        ("The average energy is small.", "平均能量很小。", " 量"),
    ] {
        let (text, _) = study(source, translated, &options("cet4"));
        assert!(!text.contains(cut), "{text}");
    }
}

#[test]
fn at_most_one_word_per_sentence_and_sentences_are_paired() {
    let (source, translated) = ("This hypothesis is ambiguous. The hypothesis is abandoned.", "这个假设含糊不清。这个假设被放弃。");
    let english: Vec<_> = sentence_pairs(source, translated).unwrap().into_iter().map(|(text, ..)| text).collect();
    assert_eq!(english, ["This hypothesis is ambiguous.", "The hypothesis is abandoned."]);
    let (text, words) = study(source, translated, &options("cet4"));
    assert_eq!(words.len(), 2);
    for sentence in text.split_terminator('。') {
        assert_eq!(sentence.split(|char: char| !char.is_ascii_alphabetic()).filter(|word| !word.is_empty()).count(), 1, "{sentence}");
    }
}

#[test]
fn a_word_seen_often_in_the_book_wins() {
    let often = ("Another hypothesis follows.", "接着是另一个假设。");
    let units = [("The hypothesis is ambiguous here.", "这里的假设是模糊的。"), often, often, often];
    let chosen = choose(&units, dictionary(), &options("cet4")).unwrap();
    assert_eq!(chosen[0].iter().map(|swap| &*swap.lemma).collect::<Vec<_>>(), ["hypothesis"]);
}
