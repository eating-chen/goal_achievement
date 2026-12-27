# Contributing

謝謝你想讓大家的生活更充實 🌸

- 先開 issue 說明想改什麼，再送 PR，避免白做。
- 核心邏輯（`src/lib/`）的改動請附上 Vitest 測試（`npm test`）。
- 架構依職責分類（components / features / hooks / lib / services / types），
  每個檔案原則上 100–150 行內；守 KISS、DRY、YAGNI、SOLID。
- 資料只存本機（localStorage）的原則不變；要串接外部服務請先討論隱私設計。
- Commit 用 Conventional Commits：`type(scope): subject`。
- 文案語氣：溫柔、鼓勵、不懲罰。低達成率的日子也要讓人想明天再試一次。
