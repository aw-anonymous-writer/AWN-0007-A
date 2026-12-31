# AWN-0007-A｜『初詣』特設サイト

**Record ID: AWN-0007-A**  
民俗ホラー／心理ホラー／生理的嫌悪／イヤミス

> あなたはもう、行っ――逝ってしまいましたか？

**本編（カクヨム）**  
https://kakuyomu.jp/works/11054822669966961918

**Live URL (GitHub Pages 有効化後):**  
https://aw-anonymous-writer.github.io/AWN-0007-A/

---

## ブランチ

- `main` … 安定版特設サイト
- `feature/calendar` … **物語の暦**機能追加中

---

## 物語の暦（feature/calendar）

作品内の出来事と公開スケジュールを、**現在の日付に応じて**表示するカレンダー。

### 仕組み

1. `data/events.json` に日時・タイトル・話数・概要・出来事タイプを定義
2. `js/calendar.js` がJSONを読み込み、今日の日付と比較して表示を制御
3. 未来の出来事はタイトルを「？？？」にし、概要をぼかす
4. タイプフィルターで表示を絞り込み可能

### 出来事タイプ

| type | ラベル | 用途 |
|------|--------|------|
| publication | 話公開 | 各話の公開 |
| story | 作中出来事 | 物語上の出来事 |
| record | 記録資料 | モキュメンタリー要素 |
| death | 死 | キャラクターの死 |
| change | 異変 | 体温・皮膚などの変質 |
| investigation | 調査 | 悠真の調査行動 |
| ritual | 儀式 | 初詣・精算関連 |

### データ追加方法

`data/events.json` の `events` 配列にオブジェクトを追加するだけで反映される。

```json
{
  "id": "unique-id",
  "date": "2027-01-15",
  "time": "21:00",
  "episode": 12,
  "title": "タイトル",
  "summary": "短い概要",
  "type": "story",
  "storyDate": "2027-01-15"
}
```

---

## 技術構成

- 純HTML / CSS / Vanilla JS（依存ゼロ）
- データ駆動（JSON）
- GitHub Pages対応
- モバイル対応・reduced-motion対応

---

## ディレクトリ構造（feature/calendar）

```
AWN-0007-A/
├── index.html
├── css/style.css
├── js/
│   ├── main.js
│   └── calendar.js
├── data/
│   └── events.json
└── README.md
```

---

管理番号：AWN-0007-A  
© 2027 初喪出事務局
