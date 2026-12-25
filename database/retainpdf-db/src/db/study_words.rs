//! 学习版的英文词，点过几次、见过几次（v54，见迁移 `v54_study_word_records.sql`）。只加不改：点击的编号、见过的
//! 「书、块、词、日期」已经存着就原样留着，所以客户端没收到回复可以整批重发。删书只断开关联；不进多设备同步。
//!
//! 这里只管行。校验在书库包的 `study_words.rs`。

use anyhow::Result;
use rusqlite::{params, OptionalExtension, Row, TransactionBehavior};
use serde::{Deserialize, Serialize};

use super::Db;

/// 点了一次（接口的请求形状；书在地址里）。
#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct StudyWordClick {
    /// 客户端给的编号，不重复。
    pub click_id: String,
    /// 正在读的学习版；不给 = 不记。
    #[serde(default)]
    pub translation_version_id: Option<String>,
    pub lemma: String,
    pub word: String,
    pub zh: String,
    /// `general` / `term`。
    pub kind: String,
    /// 书的第几页，从 1 起。
    pub page: u32,
    pub block_id: String,
    /// 点的时候所在的那句话。
    #[serde(default)]
    pub sentence: String,
    /// 点的时刻，毫秒。
    pub clicked_at: i64,
}

/// 见到了书里的一处。
#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct StudyWordSighting {
    pub lemma: String,
    pub zh: String,
    pub kind: String,
    pub page: u32,
    pub block_id: String,
    /// 用户那边的日期，`YYYY-MM-DD`。
    pub seen_on: String,
}

/// 存完一批的结果：新记了几条，已经记过、没动的几条。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct StudyWordsRecorded {
    pub clicks_saved: usize,
    pub clicks_existing: usize,
    pub seen_saved: usize,
    pub seen_existing: usize,
}

/// 一个词的汇总。
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct StudyWordSummary {
    pub lemma: String,
    pub kind: String,
    /// 它在译文里替过的中文，去重，按字排。
    pub zh: Vec<String>,
    pub clicks: u32,
    /// 见过几处次：一处一天算一次。
    pub seen: u32,
    /// 最后一次点的时刻（毫秒）；没点过是 null。
    pub last_clicked_at: Option<i64>,
    /// 最后一次见到的日期；没记过见到是 null。
    pub last_seen_on: Option<String>,
}

/// 点击记录里的一条（返回形状）。
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct StudyWordClickRecord {
    pub click_id: String,
    /// null = 书删了。
    pub document_id: Option<String>,
    pub translation_version_id: Option<String>,
    pub lemma: String,
    pub word: String,
    pub zh: String,
    pub kind: String,
    pub page: u32,
    pub block_id: String,
    pub sentence: String,
    pub clicked_at: i64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StudyWordSort {
    /// 点得多的在前。
    Clicks,
    /// 见得多的在前。
    Seen,
    /// 最近点的在前，没点过的在最后。
    Recent,
}

impl StudyWordSort {
    fn order_by(self) -> &'static str {
        match self {
            Self::Clicks => "clicks DESC, seen DESC, lemma",
            Self::Seen => "seen DESC, clicks DESC, lemma",
            Self::Recent => "last_clicked_at DESC NULLS LAST, lemma",
        }
    }
}

/// 列点击的条件；从新到旧，`before` 是上一段最后一条的（时刻，编号）。
#[derive(Debug, Clone, Default)]
pub struct StudyClickFilter<'a> {
    pub document_id: Option<&'a str>,
    pub lemma: Option<&'a str>,
    pub before: Option<(i64, &'a str)>,
    pub limit: u32,
}

impl Db {
    /// 存一批，要么全成要么全不成。没有这本书返回 None。
    pub fn record_study_words(
        &self,
        document_id: &str,
        clicks: &[StudyWordClick],
        seen: &[StudyWordSighting],
    ) -> Result<Option<StudyWordsRecorded>> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let known: Option<i64> =
            tx.query_row("SELECT 1 FROM item_files WHERE file_id = ?1", params![document_id], |row| row.get(0)).optional()?;
        if known.is_none() {
            return Ok(None);
        }
        let (mut clicks_saved, mut seen_saved) = (0, 0);
        {
            let mut insert = tx.prepare(
                "INSERT INTO study_word_clicks (click_id, document_id, translation_version_id, lemma, word, zh, kind, page, block_id, sentence, clicked_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)
                 ON CONFLICT(click_id) DO NOTHING",
            )?;
            for click in clicks {
                clicks_saved += insert.execute(params![
                    click.click_id,
                    document_id,
                    click.translation_version_id,
                    click.lemma,
                    click.word,
                    click.zh,
                    click.kind,
                    click.page,
                    click.block_id,
                    click.sentence,
                    click.clicked_at,
                ])?;
            }
            let mut insert = tx.prepare(
                "INSERT INTO study_word_sightings (document_id, block_id, lemma, seen_on, zh, kind, page)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
                 ON CONFLICT(document_id, block_id, lemma, seen_on) DO NOTHING",
            )?;
            for place in seen {
                seen_saved +=
                    insert.execute(params![document_id, place.block_id, place.lemma, place.seen_on, place.zh, place.kind, place.page])?;
            }
        }
        tx.commit()?;
        Ok(Some(StudyWordsRecorded {
            clicks_saved,
            clicks_existing: clicks.len() - clicks_saved,
            seen_saved,
            seen_existing: seen.len() - seen_saved,
        }))
    }

    /// 每个词一条汇总；`document_id` 不给是所有书（删掉的书也算）。第二项是一共几个词。
    pub fn list_study_words(
        &self,
        document_id: Option<&str>,
        sort: StudyWordSort,
        limit: u32,
        offset: u32,
    ) -> Result<(Vec<StudyWordSummary>, u32)> {
        let conn = self.connect()?;
        let total = conn.query_row(
            "SELECT COUNT(*) FROM (
                 SELECT lemma FROM study_word_clicks WHERE ?1 IS NULL OR document_id = ?1
                 UNION SELECT lemma FROM study_word_sightings WHERE ?1 IS NULL OR document_id = ?1)",
            params![document_id],
            |row| row.get(0),
        )?;
        let mut stmt = conn.prepare(&format!(
            "SELECT lemma, MIN(kind), json_group_array(DISTINCT zh), SUM(clicked) AS clicks, SUM(1 - clicked) AS seen,
                    MAX(clicked_at) AS last_clicked_at, MAX(seen_on) AS last_seen_on
             FROM (
                 SELECT lemma, kind, zh, 1 AS clicked, clicked_at, NULL AS seen_on
                 FROM study_word_clicks WHERE ?1 IS NULL OR document_id = ?1
                 UNION ALL
                 SELECT lemma, kind, zh, 0, NULL, seen_on
                 FROM study_word_sightings WHERE ?1 IS NULL OR document_id = ?1)
             GROUP BY lemma ORDER BY {} LIMIT ?2 OFFSET ?3",
            sort.order_by()
        ))?;
        let words = stmt
            .query_map(params![document_id, limit, offset], |row| {
                let zh: String = row.get(2)?;
                let mut zh: Vec<String> = serde_json::from_str(&zh).unwrap_or_default();
                zh.sort();
                Ok(StudyWordSummary {
                    lemma: row.get(0)?,
                    kind: row.get(1)?,
                    zh,
                    clicks: row.get(3)?,
                    seen: row.get(4)?,
                    last_clicked_at: row.get(5)?,
                    last_seen_on: row.get(6)?,
                })
            })?
            .collect::<rusqlite::Result<_>>()?;
        Ok((words, total))
    }

    /// 点击记录，从新到旧。
    pub fn list_study_word_clicks(&self, filter: &StudyClickFilter<'_>) -> Result<Vec<StudyWordClickRecord>> {
        let conn = self.connect()?;
        let (before_time, before_id) = filter.before.map_or((None, ""), |(time, id)| (Some(time), id));
        let mut stmt = conn.prepare(
            "SELECT click_id, document_id, translation_version_id, lemma, word, zh, kind, page, block_id, sentence, clicked_at
             FROM study_word_clicks
             WHERE (?1 IS NULL OR document_id = ?1) AND (?2 IS NULL OR lemma = ?2)
               AND (?3 IS NULL OR (clicked_at, click_id) < (?3, ?4))
             ORDER BY clicked_at DESC, click_id DESC LIMIT ?5",
        )?;
        let rows = stmt.query_map(params![filter.document_id, filter.lemma, before_time, before_id, filter.limit], click_from_row)?;
        Ok(rows.collect::<rusqlite::Result<_>>()?)
    }
}

fn click_from_row(row: &Row<'_>) -> rusqlite::Result<StudyWordClickRecord> {
    Ok(StudyWordClickRecord {
        click_id: row.get(0)?,
        document_id: row.get(1)?,
        translation_version_id: row.get(2)?,
        lemma: row.get(3)?,
        word: row.get(4)?,
        zh: row.get(5)?,
        kind: row.get(6)?,
        page: row.get(7)?,
        block_id: row.get(8)?,
        sentence: row.get(9)?,
        clicked_at: row.get(10)?,
    })
}

#[cfg(test)]
#[path = "study_words_tests.rs"]
mod tests;
