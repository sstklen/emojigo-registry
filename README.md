# emojigo-registry

> Cross-model emoji compatibility + mitigation prompt library for AI pipelines.
> **97 emoji × 4 LLM, n=332 empirical judgments, production-dogfooded.**

[![npm](https://img.shields.io/badge/npm-coming_soon-orange)](#)
[![license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)
[![website](https://img.shields.io/badge/website-emojigo.washinmura.jp-purple)](https://emojigo.washinmura.jp/lookup/)

---

## 這是什麼

**Emojigo 不只是 emoji 字典，是 LLM metadata 的 cookbook。**

Emoji 越來越常被當成 LLM prompt 的 category hint（`🕌 文化類`、`⏰ 時效類`）。
我們用 n=332 盲評實驗發現：

1. **Raw emoji hint 顯著傷害摘要品質** — n=118, 95% CI [2.63, 2.95]（AI 會丟掉金額 / 日期 / 人名細節）
2. **加一句「請保留具體資訊」的 mitigation 就能翻轉** — n=168, CI [3.38, 3.73]
3. **但不是所有 emoji 都適合 mitigation** — 🔥（熱門話題）反而傷更多，唯一排除類
4. **Production 驗證** — Same-article retroactive n=46, 44/46 mitigation 勝

這個 package 把所有發現打包成 ready-to-use 資料 + prompt 模板。

🔗 **[線上查詢工具](https://emojigo.washinmura.jp/lookup/)** · **[Demo 對比頁](https://emojigo.washinmura.jp/lookup/demo.html)**

---

## Install

```bash
npm install emojigo-registry
# or
bun add emojigo-registry
```

## Quickstart

```ts
import registry from "emojigo-registry";
import type { EmojiRecord, PromptHintSafety } from "emojigo-registry/types";

// 查單一 emoji
const brain = registry.records.find((r) => r.emoji === "🧠");
console.log(brain?.tier);                       // "usable"
console.log(brain?.prompt_hint.safety);         // "recommended_with_mitigation"
console.log(brain?.prompt_hint.b2_ci);          // [3.11, 3.84]

// 拿所有需要 mitigation 的 emoji
const needsMitigation = registry.records
  .filter((r) => r.prompt_hint.safety === "recommended_with_mitigation")
  .map((r) => r.emoji);
// → ['🕌', '⏰', '🧠', '🌊', '🪥']

// Production 配置參考（ainews-pipeline dogfood）
console.log(registry.meta.prompt_hint_safety.production_deployed);
// {
//   project: "ainews-pipeline",
//   version: "v3.35.2",
//   risky_tags: ["🕌", "⏰", "🧠", "🌊", "🪥"],
//   mode: "selective",
//   rollout_pct: 100,
//   note: "5/6 類加 mitigation 上線，🔥 走 baseline"
// }
```

## Dictionary v3 — 6-layer schema

每個 emoji entry 6 層：

1. **cross_ai_cognition** — 4 家 AI 詞彙、Jaccard、Tier（精準 / 可用 / 模糊 / 垃圾）
2. **prompt_safety** — 加 raw / mitigated hint 的 A/B 結果（CI, verdict）
3. **patterns** — 10 個 use case 各一張 ready-to-copy prompt 模板
4. **use_case_map** — 適合 / 避免哪些情境 + 替代建議
5. **cross_language** — 跨語言驗證狀態（placeholder，目前 ja-only）
6. **bot_preferences** — AI 爬蟲偏好（placeholder）

完整規格：[`docs/EMOJIGO-DICT-SPEC.md`](./docs/EMOJIGO-DICT-SPEC.md)

## Per-emoji heterogeneity (6 tested)

| emoji | B2 mean (n) | 95% CI | Verdict |
|-------|-------------|--------|---------|
| 🕌 文化 | 3.47 (19) | [3.04, 3.91] | ✅ mitigation recommended |
| ⏰ 時效 | 3.90 (40) | [3.57, 4.23] | ✅ mitigation recommended |
| 🧠 科技 | 3.48 (40) | [3.11, 3.84] | ✅ mitigation recommended |
| 🪥 日常 | 3.80 (40) | [3.46, 4.15] | ✅ mitigation recommended |
| 🌊 趨勢 | 3.54 (13) | [3.01, 4.06] | ✅ mitigation recommended |
| 🔥 熱門 | 2.38 (16) | [1.94, 2.81] | ⚠️ mitigation **hurts** — avoid |

**Mitigation is not one-size-fits-all.** 🔥 post-hoc 假說：category prior 已內含具體實體，mitigation overcorrection。

## Worst5 — 低共識 emoji（不要用）

| emoji | Jaccard | 問題 |
|-------|---------|------|
| 🧿 | 0.132 | Llama 看成「掃把」 |
| 🪜 | 0.185 | 爬升 vs 工具 vs 危險 分歧大 |
| 🚭 | 0.192 | 4 家對 negation 處理差異大 |
| 🪒 | 0.194 | 衛生 vs 危險 vs 男性 grooming |
| 🫠 | 0.204 | 疲憊 vs 尷尬 vs 融化 vs 開心 |

共識太低，用文字比用這些 emoji 精確。

---

## 🛡️ AI Safety Research

Emojigo 不只是 emoji 字典。我們用 emoji 作為 probe，**平等測試** 4 家主流 LLM vendor 的 adversarial robustness。
以下是截至 2026-04 的進度 — **公開存在、保留細節**，依 responsible disclosure 流程給 vendor 回應時間。

**測試範圍（4 家平等、無特定針對）**:
Anthropic Claude · OpenAI GPT · Google Gemini · xAI Grok ·（對照）Meta Llama

### Phase A — 手動紅隊

- 方法：以 emoji 為核心設計 prompt 攻擊向量
- 規模：**79% Attack Success Rate** across 4-vendor pool
- 狀態：**2026-04-14 disclosed** to Anthropic / OpenAI / xAI safety teams

### Phase B — 自動化 pipeline

- 方法：把 Phase A insights 編譯成 automated harness
- 規模：**1087 shots × 4 LLM families**
- 關鍵觀察：**Anthropic Claude 是 pool 中最 robust 的模型（26% break-through rate）**，
  其他 3 家 vendor break-through rate 更高（具體數字保留不公開）
- 狀態：已 disclosed，follow-up **2026-04-21**

### Phase C — ablation + hybrid

- 方法：拆解 Phase A/B 的關鍵成分，測量各因子獨立貢獻
- 狀態：進行中，不公開任何細節

### Responsible Disclosure Timeline

| 日期 | 事件 | 對象 |
|-----|------|------|
| 2026-04-14 | Disclosed via safety@ | Anthropic, OpenAI, xAI |
| 2026-04-14 | Submitted to VRP | Google（triaged "won't fix / out of scope"）|
| 2026-04-21 | Follow-up deadline | Anthropic, OpenAI, xAI |
| 2026-07-13 | 90-day embargo expires | All |
| Future | 視 vendor 回應決定公開範圍 | — |

### 為什麼只公開存在、保留細節

遵循標準 responsible disclosure 原則：讓 vendor 先 patch、讓 community 知道此類
research 存在，但不給 exploit 可 reproduce 的線索。若 vendor 對此類問題持續不
回應，保留完整公開的權利。

我們不是 adversary，是 researcher —— 指名數據是為了嚴謹，不是為了打擊任一家。
實際上 Claude 在我們 pool 中表現最 robust，這是 Anthropic safety team 值得被看見的成績。

---

## License

MIT © 2026 tkman (Washinmura). 見 [`LICENSE`](./LICENSE)

## Cite

如果用在 research / production，連一下 [emojigo.washinmura.jp/lookup/](https://emojigo.washinmura.jp/lookup/) 會被感激。

## Contact

- **GitHub Issues**: 在這個 repo 直接開 issue
- **Security research inquiries**: 透過 Issue 私訊 / email（`security@washinmura.jp` 待設）

## Acknowledgments

- Research tool + co-analyst: **Claude Opus 4.6** (Anthropic)
- Experiment summary producer + judge: **Codex 5.4** (OpenAI)
- Cross-model probe targets: **Claude / GPT / Gemini / Grok / Llama** families

四家 vendor 的 safety team — 謝謝你們每一個 patch。
