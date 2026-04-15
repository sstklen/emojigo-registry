# Emojigo Dictionary v3 — Spec

**版本**: 3.0.0-draft (2026-04-15 JST)
**狀態**: ⚠️ Schema 待 tkman 校稿，未進 production

## 一句話定位

> 「AI 跟人共用的 emoji 字典 — 每個 emoji 有 6 層完整資訊：4 家 AI 怎麼解讀、安不安全當 prompt hint、各 use case 的 ready-to-copy prompt、適合 / 避免哪些情境、跨語言驗證、AI 爬蟲偏好。」

## 6 層 Schema

| Layer | 名稱 | 內容 | 資料源 |
|-------|------|------|-------|
| 1 | `cross_ai_cognition` | 4 家 AI 詞彙、Jaccard、Tier、共識詞 | `cross-model-convergence-v3` 實驗（97 emoji × 4 model）|
| 2 | `prompt_safety` | 加 raw / mitigated hint 的 A/B 結果（CI、verdict）| `emoji-tag-summary-quality` 實驗（n=332） |
| 3 | `patterns` | 10 個 use case 各一張 ready-to-copy prompt 模板 | 11 starter pack 手寫 + 86 untested |
| 4 | `use_case_map` | recommended_topics / avoid_topics / alternatives | starter pack 手寫 |
| 5 | `cross_language` | 各語言驗證狀態（placeholder for future G） | 目前只 ja: tested |
| 6 | `bot_preferences` | GPTBot/Claude/Gemini 引用率（observational） | placeholder（未來連 51 萬爬蟲分析）|

## 10 個 Use Case

每個 entry 的 `patterns` 欄位最多 10 個 key（`UseCaseId`）：

| ID | 名稱 | Anchoring sensitivity | LLM task |
|----|------|----------------------|----------|
| `summarization` | 摘要 | high | generation |
| `translation` | 翻譯 | medium | generation |
| `classification` | 分類 | high | labeling |
| `extraction` | 實體抽取 | high | extraction |
| `qa` | 問答 | medium | generation |
| `headline_generation` | 標題生成 | high | generation |
| `content_tagging` | 內容打標 | medium | labeling |
| `search_keyword_expansion` | 搜尋關鍵字擴展 | low | search |
| `email_subject` | Email 主旨 | medium | generation |
| `notification_text` | 推播文案 | high | generation |

每個 use case 在 `use-cases.ts` 預設 3 個 prompt template：
- `prompt_template_baseline` — 完全不加 emoji
- `prompt_template_raw` — 加 emoji 但無 mitigation（傷品質的版本）
- `prompt_template_mitigated` — 加 emoji + mitigation clause（推薦版本）

每個 emoji 的 `patterns[useCase]` 可以 override 預設 mitigation_clause（因為不同 emoji 可能要不同 mitigation 細節）。

## 演化路徑

| 想加什麼 | 動哪個檔 |
|---------|---------|
| 新 emoji entry | `dict-entries.ts` 加 const + `STARTER_PACK_ENTRIES` array push |
| 新 use case | `dict-types.ts` `UseCaseId` 加一個 + `use-cases.ts` `USE_CASES` 加一條 |
| 新語言驗證 | 跑實驗後 `build-dict.ts` 在 `cross_language[lang]` 填數據 |
| Bot preferences | 寫 script 從 51 萬爬蟲算後填 `bot_preferences` |

**Schema 永遠向後相容** — `patterns`、`cross_language`、`bot_preferences` 都是 partial / record，加新 key 不破壞 readers。

## 檔案結構

```
packages/emojigo-registry/
├── dict-types.ts        # 6 層 schema（TypeScript types）
├── use-cases.ts         # 10 個 use case 模板
├── dict-entries.ts      # 11 個手寫 entry (6 tested + 5 worst5)
├── build-dict.ts        # 把 v2.1 + use-cases + entries 合成 v3 JSON
└── data/
    ├── emoji-registry.json    # v2.1 (existing, production used)
    └── emoji-dict-v3.json     # v3 (新, 207KB, 97 emoji × 6 層)
```

## v3 vs v2.1 的差別

| 面向 | v2.1 | v3 |
|------|------|----|
| Emoji 數 | 97 | 97 |
| 跨 AI 認知 | ✅ | ✅ |
| Prompt 安全度 | ✅（單一 verdict）| ✅（含 raw + b2 + retroactive 結構化資料）|
| Per-use-case prompt 模板 | ❌ | ✅（10 個 use case，11 emoji 完整）|
| Use case map | ❌ | ✅ |
| 跨語言 placeholder | ❌ | ✅ |
| Bot preferences placeholder | ❌ | ✅ |
| `getMitigationPattern(emoji, useCase)` API | ❌ | 🟡 待 npm package 升級 |

## 未來 Roadmap

1. **lookup tool UI 升級** — 加「Use case ▼」dropdown + 複製 prompt 按鈕
2. **npm package API** — `getMitigationPattern(emoji, useCase): string`、`lintText(text, useCase)` 函數
3. **86 個 untested emoji 補完** — 至少寫 `use_case_map.recommended/avoid` 給每個 emoji
4. **跨語言實驗** — 100 篇英文新聞跑 mitigation A/B，Layer 5 ja → en 補上
5. **Bot preferences 實算** — 從 `experiments/ai-dialect-observational/` 算每個 emoji 的 GPTBot/Claude/Gemini 引用率
