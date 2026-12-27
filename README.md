# 🌸 Goal Achievement — 每日任務達成率

把每天的任務列出來，晚上逐項確認完成狀態，計算**當天**與**當月**達成率，
再依達成率給自己一個小 reward。目標很簡單：讓使用者的生活過得更充實，
而且每天都看得見自己往前走的證據。

## 為什麼做這個

行事曆告訴你「今天要做什麼」，但很少有人在晚上回頭確認「今天實際完成了多少」。
這個小工具把那個確認的時刻變成一個溫柔的儀式：

1. **早上**：把今天的任務列出來（手動新增，或匯入 Google Calendar 的 `.ics`）。
   每項任務都能附上**相關連結**（例如 Notion 追蹤頁）和**怎樣算達成**的標準，
   點開任務就知道要去哪裡做、做到什麼程度算完成。
2. **晚上**：逐項標記完成 / 部分完成 / 未完成——不用假裝全做完，部分完成也算數。
3. **看見進度**：上方分頁切換總覽／每日任務／月曆檢視／獎勵紀錄；總覽是 Dashboard，
   達成率環、KPI、近 14 天趨勢、狀態分布與星期平均一目了然。
4. **給自己 reward**：達成率高就好好犒賞自己；低的日子不懲罰，只把明天的第一步變小。

## 達成率怎麼算

分母是**當天全部任務**（標記「不計入」的除外）：

| 狀態 | 權重 |
|---|---|
| 完成 | 1 |
| 部分完成 | 0.5 |
| 未完成 / 待確認 | 0 |
| 不計入 | 不進分母 |

所以早上做完 1/7 項顯示的是 14%，不是 100%——達成率要全部做完才會到 100%。
本月達成率計入已確認完的日子＋今天的進度，過去沒確認或未來的日子不會把它拉成 0%。

Reward 分四級（由「小秘書」決定 😊），**全部任務確認完才能領**，同一天只能領一次：

- **25% 🌱 起步獎**：休息 5 分鐘，喝杯水，明天再往前一點。
- **50% 🍵 鼓勵獎**：泡杯熱茶休息 10 分鐘，明天先做最重要的一件。
- **75% ⭐ 小獎勵**：一杯喜歡的飲料或一份小點心。
- **100% 🌸 全清大獎**：安心放鬆 30 分鐘，做一件純粹開心的事，不用有罪惡感。
- 未滿 25% 不懲罰，只把明天的第一步變小；連續 3 天 75%+，週末再加一個小獎勵。

## 使用方式

React + TypeScript + Vite，需要 Node.js：

```bash
git clone https://github.com/eating-chen/goal_achievement.git
cd goal_achievement
npm install
npm run dev      # 開 http://localhost:5173
```

正式部署先 `npm run build`，產出在 `dist/`，丟到任何靜態主機即可。

### 匯入 Google Calendar 任務

1. Google Calendar → 設定 → **匯入與匯出** → 匯出，會下載一個 `.zip`，解開得到 `.ics`。
2. 在本工具點「匯入 Google Calendar (.ics)」選該檔案，重複的任務會自動略過。
3. 晚上逐項確認狀態即可。

小技巧：在 Google Calendar 事件描述裡寫好達成標準並附上連結，例如

```
讀一篇短篇專業英文素材；產出 120–150 字工作摘要，先自己寫再修正。
追蹤頁：https://example.com/your-tracker
```

匯入時會自動把連結與標準抽出來顯示在任務上。手動新增任務時也能直接填；
編輯一項任務的連結／標準會套用到所有同名任務並記成範本，
之後每週的重複任務自動帶出，重新匯入也不會覆蓋你定下的版本。

> 隱私：所有資料只存在你瀏覽器的 `localStorage`，不會上傳到任何伺服器。
> 換裝置前可用「匯出備份 JSON」帶走，再用「還原備份」讀回。

## 開發

架構依職責分類，檔案位置就說明用途；每個檔案原則上控制在 100–150 行內
（內聚性需要時可超過，但要在 PR 說明理由），方便 code review。
業務規則只放在 `src/lib/` 純邏輯並有測試，元件只負責渲染與 dispatch。

```
src/
  components/        共用呈現元件（TabBar、RateRing、Stat）
  features/
    dashboard/       總覽 Dashboard：KPI、趨勢、狀態分布、星期平均
    stats/           reward 領取與紀錄、月曆檢視
    tasks/           任務列表、新增表單、匯入匯出
  hooks/             狀態與動作（useGoalState、useDataActions）
  lib/               純邏輯：達成率/reward、去重、ics 解析、範本（附 Vitest 測試）
  services/          localStorage 持久化與備份解析
  types/             共用型別
  App.tsx            只負責組裝
  main.tsx           進入點
```

| 檔案 | 內容 |
|---|---|
| `src/lib/core.ts` | 狀態權重、確認／不計入判斷、日期 key |
| `src/lib/tasks.ts` | 任務身分（日期＋標題＋開始時間）與去重合併 |
| `src/lib/rate.ts` | 達成率、reward 四級與領取把關、本月達成率、連續天數 |
| `src/lib/dashboard.ts` | Dashboard 聚合：14 天趨勢、狀態分布、星期平均、KPI、reward 次數 |
| `src/lib/holidays.ts` | 台灣國定假日與補假（2026–2027，依行政院人事行政總處辦公日曆表；僅標記，不影響達成率） |
| `src/lib/ics.ts` | Google Calendar `.ics` 解析、連結／達成標準抽取 |
| `src/lib/templates.ts` | 同名任務範本：自動帶出、編輯套用 |
| `src/services/storage.ts` | localStorage（沿用舊 key，資料不遺失）、JSON 備份 |
| `src/hooks/` | 狀態管理與檔案匯入匯出動作 |
| `src/features/` | 畫面功能區塊 |
| `src/lib/*.test.ts` | Vitest 測試，規則與舊版等價 |

```bash
npm test         # Vitest
npm run build    # 型別檢查 + 打包
```

開發原則：KISS、DRY（第二次重複才抽共用）、YAGNI（不做沒被要求的功能）、
SOLID 輕量套用（一個檔案一個職責、props 小而專注）。

## Roadmap

- [ ] 直接串接 Google Calendar API（OAuth），免手動匯出 `.ics`
- [ ] 每晚提醒（通知 / email / 訊息機器人）主動請使用者確認當天進度
- [ ] 自訂 reward 清單與任務分類統計（學習、運動、工作…）
- [ ] 年度回顧與匯出圖表

## License

MIT — 見 [LICENSE](LICENSE)。
