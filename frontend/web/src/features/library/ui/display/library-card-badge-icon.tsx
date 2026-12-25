// 状态徽标前面的小图标（存档、翻译、处理中、失败、排队），和徽标文字同色。name 来自 library-card-badge.js 返回的 icon key。

import { ArchiveIcon, ClockIcon, LoadingIcon, OcrIcon, SMALL_ICON, TranslatedIcon, WarnIcon, type Icon } from "@retainpdf/icons";

const ICONS: Record<string, Icon> = {
  archive: ArchiveIcon,
  languages: TranslatedIcon,
  "scan-text": OcrIcon,
  loader: LoadingIcon,
  alert: WarnIcon,
  clock: ClockIcon,
};

export function BadgeIcon({ name }: { name: string }) {
  const Glyph = ICONS[name];
  if (!Glyph) return null;
  return <Glyph {...SMALL_ICON} className={name === "loader" ? "animate-spin [animation-duration:1.1s]" : undefined} aria-hidden="true" />;
}
