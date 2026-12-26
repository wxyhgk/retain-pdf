//! 学习版的设置（v57）。只有一行；没有这一行就是默认：翻完自动生成。

use anyhow::Result;
use rusqlite::{params, OptionalExtension};
use serde::Serialize;

use super::Db;
use crate::models::domain::now_iso;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct StudySettingsRecord {
    /// 翻完自动生成学习版。
    pub auto_generate: bool,
    /// 最近一次从关改成开的时刻：比它早做完的译文不自动补。没关过是 `None`。只给后台循环用，不出接口。
    #[serde(skip)]
    pub auto_since: Option<String>,
    pub updated_at: Option<String>,
}

impl Db {
    pub fn study_settings(&self) -> Result<StudySettingsRecord> {
        let conn = self.connect()?;
        let row = conn
            .query_row("SELECT auto_generate, auto_since, updated_at FROM study_settings WHERE id = 1", [], |row| {
                Ok(StudySettingsRecord { auto_generate: row.get::<_, i64>(0)? != 0, auto_since: row.get(1)?, updated_at: row.get(2)? })
            })
            .optional()?;
        Ok(row.unwrap_or(StudySettingsRecord { auto_generate: true, auto_since: None, updated_at: None }))
    }

    /// 改「翻完自动生成」，回改完的设置。和现在一样就什么都不动（重复打开不会把 `auto_since` 往后挪）。
    pub fn set_study_auto_generate(&self, enabled: bool) -> Result<StudySettingsRecord> {
        {
            let conn = self.connect()?;
            let now = now_iso();
            // 没有这一行就是开着：第一次写只会是关
            conn.execute(
                "INSERT INTO study_settings (id, auto_generate, updated_at) SELECT 1, 0, ?2 WHERE ?1 = 0
                 ON CONFLICT(id) DO NOTHING",
                params![i64::from(enabled), now],
            )?;
            conn.execute(
                "UPDATE study_settings SET auto_generate = ?1, updated_at = ?2,
                        auto_since = CASE WHEN ?1 = 1 THEN ?2 ELSE auto_since END
                 WHERE id = 1 AND auto_generate <> ?1",
                params![i64::from(enabled), now],
            )?;
        }
        self.study_settings()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn on_until_turned_off_and_turning_it_on_again_starts_from_then() {
        let root = std::env::temp_dir().join(format!("retain-study-settings-{}", fastrand::u64(..)));
        std::fs::create_dir_all(&root).unwrap();
        let db = Db::new(root.join("jobs.db"), root.clone());
        db.init().unwrap();
        let fresh = StudySettingsRecord { auto_generate: true, auto_since: None, updated_at: None };
        assert_eq!(db.study_settings().unwrap(), fresh);
        // 本来就开着，再开一次不算改过
        assert_eq!(db.set_study_auto_generate(true).unwrap(), fresh);

        let off = db.set_study_auto_generate(false).unwrap();
        assert_eq!((off.auto_generate, off.auto_since.is_none(), off.updated_at.is_some()), (false, true, true));
        assert_eq!(db.set_study_auto_generate(false).unwrap(), off);

        let on = db.set_study_auto_generate(true).unwrap();
        assert!(on.auto_generate && on.auto_since.is_some() && on.auto_since == on.updated_at);
        assert_eq!(db.set_study_auto_generate(true).unwrap(), on);
        let _ = std::fs::remove_dir_all(root);
    }
}
