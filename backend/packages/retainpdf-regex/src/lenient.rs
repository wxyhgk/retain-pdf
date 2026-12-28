//! 不报错的一套写法：超过步数上限当没配上。给逐块校验这类代码用——一段文字卡住了，少查一条就是了，不该让整本书停下。
use crate::{Match, Regex};

pub trait Lenient {
    /// `search`
    fn find<'t>(&self, text: &'t str) -> Option<Match<'_, 't>>;
    /// `match`
    fn lead<'t>(&self, text: &'t str) -> Option<Match<'_, 't>>;
    /// `match(text, start)`
    fn lead_at<'t>(&self, text: &'t str, start: usize) -> Option<Match<'_, 't>>;
    /// 有没有一处配得上。
    fn hits(&self, text: &str) -> bool;
    /// 每一处，按顺序。
    fn each<'r, 't: 'r>(&'r self, text: &'t str) -> impl Iterator<Item = Match<'r, 't>> + 'r;
    /// 有几处。
    fn count(&self, text: &str) -> usize;
    /// 每一处的整段文字。
    fn texts<'t>(&self, text: &'t str) -> Vec<&'t str>;
    /// `sub(template, text)`
    fn swap(&self, template: &str, text: &str) -> String;
    /// `sub(函数, text)`
    fn swap_with(&self, text: &str, replace: impl FnMut(&Match<'_, '_>) -> String) -> String;
}

impl Lenient for Regex {
    fn find<'t>(&self, text: &'t str) -> Option<Match<'_, 't>> {
        self.search(text).ok().flatten()
    }

    fn lead<'t>(&self, text: &'t str) -> Option<Match<'_, 't>> {
        self.match_(text).ok().flatten()
    }

    fn lead_at<'t>(&self, text: &'t str, start: usize) -> Option<Match<'_, 't>> {
        self.match_at(text, start).ok().flatten()
    }

    fn hits(&self, text: &str) -> bool {
        self.find(text).is_some()
    }

    fn each<'r, 't: 'r>(&'r self, text: &'t str) -> impl Iterator<Item = Match<'r, 't>> + 'r {
        self.finditer(text).map_while(Result::ok)
    }

    fn count(&self, text: &str) -> usize {
        self.each(text).count()
    }

    fn texts<'t>(&self, text: &'t str) -> Vec<&'t str> {
        self.finditer(text).map_while(Result::ok).map(|found| found.as_str()).collect()
    }

    fn swap(&self, template: &str, text: &str) -> String {
        self.sub(template, text).unwrap_or_else(|_| text.to_owned())
    }

    fn swap_with(&self, text: &str, replace: impl FnMut(&Match<'_, '_>) -> String) -> String {
        self.sub_with(text, 0, replace).unwrap_or_else(|_| text.to_owned())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::Flags;

    #[test]
    fn running_out_of_steps_counts_as_no_match() {
        let slow = Regex::new("(a+)+$", Flags::NONE).unwrap().with_limit(1000);
        let text = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab";
        assert!(slow.search(text).is_err());
        assert!(!slow.hits(text) && slow.texts(text).is_empty());
        assert_eq!(slow.swap("x", text), text);
        let digits = Regex::new(r"\d+", Flags::NONE).unwrap();
        assert_eq!((digits.texts("a1b22"), digits.count("a1b22"), digits.swap("#", "a1b22")), (vec!["1", "22"], 2, "a#b#".into()));
    }
}
