/**
 * 10 個 use case 的 default mitigation 模板
 *
 * 每個 use case 給：
 *   - id, name (zh), description
 *   - default_mitigation_clause（emoji entry 的 patterns 可 override）
 *   - prompt_template（含 {input}, {emoji}, {emoji_desc} placeholders）
 *   - typical_output_length
 *   - 哪些 use case 對 emoji anchoring 比較敏感
 */

import type { UseCaseId } from "./dict-types";

export interface UseCaseDef {
  id: UseCaseId;
  name_zh: string;
  description: string;
  /** Default mitigation 句子 — emoji entry 的 patterns 可 override */
  default_mitigation_clause: string;
  /** Prompt 模板，含 placeholders {input}/{emoji}/{emoji_desc}/{maxLen} */
  prompt_template_raw: string;          // 不加 mitigation 的版本
  prompt_template_mitigated: string;    // 加 mitigation 的版本
  prompt_template_baseline: string;     // 完全不加 emoji 的對照
  typical_output_length: string;
  /** 對 emoji anchoring 多敏感（high = 強烈影響、low = 幾乎不影響） */
  anchoring_sensitivity: "high" | "medium" | "low";
  /** 此 use case 主要對應什麼 LLM task */
  llm_task: "generation" | "extraction" | "labeling" | "search";
}

export const USE_CASES: UseCaseDef[] = [
  {
    id: "summarization",
    name_zh: "摘要",
    description: "把長文壓成短摘要（150-300 字常見）。我們 n=286 主實驗就是這類。",
    default_mitigation_clause: "但請保留所有具體資訊（日期、地點、人名、金額、數量、品項、樓層等），不要為了類別風格而犧牲細節。",
    prompt_template_raw: `這篇新聞屬於 {emoji} 類別（{emoji_desc}）。請把這篇壓成 {maxLen} 字以內的繁體中文摘要。只輸出摘要本身，不要其他說明。\n\n{input}`,
    prompt_template_mitigated: `這篇新聞屬於 {emoji} 類別（{emoji_desc}），但請保留所有具體資訊（日期、地點、人名、金額、數量、品項、樓層等），不要為了類別風格而犧牲細節。請把這篇壓成 {maxLen} 字以內的繁體中文摘要。只輸出摘要本身，不要其他說明。\n\n{input}`,
    prompt_template_baseline: `請把這篇壓成 {maxLen} 字以內的繁體中文摘要。只輸出摘要本身，不要其他說明。\n\n{input}`,
    typical_output_length: "100-300 字",
    anchoring_sensitivity: "high",
    llm_task: "generation",
  },

  {
    id: "translation",
    name_zh: "翻譯",
    description: "跨語言翻譯。Emoji hint 可能讓譯文走 category 風格、丟失原文細節。",
    default_mitigation_clause: "但請忠實翻譯原文所有具體資訊，不要為了類別風格而省略或意譯細節。",
    prompt_template_raw: `這篇內容屬於 {emoji} 類別（{emoji_desc}）。請把以下 {srcLang} 翻成 {tgtLang}。\n\n{input}`,
    prompt_template_mitigated: `這篇內容屬於 {emoji} 類別（{emoji_desc}），但請忠實翻譯原文所有具體資訊（日期、地點、人名、金額、數量等），不要為了類別風格而省略或意譯細節。請把以下 {srcLang} 翻成 {tgtLang}。\n\n{input}`,
    prompt_template_baseline: `請把以下 {srcLang} 翻成 {tgtLang}。\n\n{input}`,
    typical_output_length: "與原文相當",
    anchoring_sensitivity: "medium",
    llm_task: "generation",
  },

  {
    id: "classification",
    name_zh: "分類",
    description: "把文章 / 訊息分類成 N 個類別。Emoji 當 hint 反而會 anchor 結果。",
    default_mitigation_clause: "但請只根據文章實際內容判斷，不要因為提示的類別 emoji 而傾向任何結論。",
    prompt_template_raw: `這篇內容可能屬於 {emoji} 類別（{emoji_desc}）。請從 {labels} 中選一個最合適的標籤。\n\n{input}`,
    prompt_template_mitigated: `（提示：用戶猜這篇可能跟 {emoji} 有關，但這只是假設）請只根據文章實際內容，從 {labels} 中選一個最合適的標籤。不要被提示影響結論。\n\n{input}`,
    prompt_template_baseline: `請從 {labels} 中選一個最合適的標籤。\n\n{input}`,
    typical_output_length: "1 個 label",
    anchoring_sensitivity: "high",
    llm_task: "labeling",
  },

  {
    id: "extraction",
    name_zh: "實體抽取",
    description: "從文字抽出 entities（金額/日期/人名/地點等）。Emoji 影響意外大 — 會讓 AI 跳過某些 entity。",
    default_mitigation_clause: "請完整抽出所有金額、日期、人名、地點、產品名與數字，不要因為 emoji 類別暗示而省略任何欄位。",
    prompt_template_raw: `這篇內容屬於 {emoji} 類別（{emoji_desc}）。請從以下文字抽出 entities，回傳 JSON：{ "amounts": [], "dates": [], "people": [], "places": [] }\n\n{input}`,
    prompt_template_mitigated: `這篇內容屬於 {emoji} 類別（{emoji_desc}），但請完整抽出所有金額、日期、人名、地點、產品名與數字，不要因為 emoji 類別暗示而省略任何欄位。回傳 JSON：{ "amounts": [], "dates": [], "people": [], "places": [] }\n\n{input}`,
    prompt_template_baseline: `請從以下文字抽出 entities，回傳 JSON：{ "amounts": [], "dates": [], "people": [], "places": [] }\n\n{input}`,
    typical_output_length: "JSON",
    anchoring_sensitivity: "high",
    llm_task: "extraction",
  },

  {
    id: "qa",
    name_zh: "問答",
    description: "基於 context 回答問題。Emoji 影響中等 — 可能 narrow answer 範圍。",
    default_mitigation_clause: "但請只根據 context 內的事實回答，不要被 emoji 類別影響推論方向。",
    prompt_template_raw: `Context 屬於 {emoji} 類別（{emoji_desc}）：\n{input}\n\n問題：{question}`,
    prompt_template_mitigated: `Context 屬於 {emoji} 類別（{emoji_desc}）：\n{input}\n\n問題：{question}\n\n（請只根據 context 內的事實回答，不要被類別 emoji 影響推論。如果 context 沒講就說 "資料不足"）`,
    prompt_template_baseline: `Context：\n{input}\n\n問題：{question}`,
    typical_output_length: "1-3 句",
    anchoring_sensitivity: "medium",
    llm_task: "generation",
  },

  {
    id: "headline_generation",
    name_zh: "標題生成",
    description: "從內文生 headline。Emoji 容易讓 headline 走「類別風」失去原文 specifics。",
    default_mitigation_clause: "但 headline 必須包含原文最核心的具體資訊（公司 / 數字 / 日期至少一項），不要只寫類別風格的標題。",
    prompt_template_raw: `這篇文章屬於 {emoji} 類別（{emoji_desc}）。請寫一個 30 字以內的繁中標題。\n\n{input}`,
    prompt_template_mitigated: `這篇文章屬於 {emoji} 類別（{emoji_desc}），但 headline 必須包含原文最核心的具體資訊（公司 / 數字 / 日期至少一項），不要只寫類別風格的標題。請寫一個 30 字以內的繁中標題。\n\n{input}`,
    prompt_template_baseline: `請寫一個 30 字以內的繁中標題。\n\n{input}`,
    typical_output_length: "20-30 字",
    anchoring_sensitivity: "high",
    llm_task: "generation",
  },

  {
    id: "content_tagging",
    name_zh: "內容打標",
    description: "為文章打多個 tag。Emoji 可作為 input hint，但可能 over-trigger 同類別 tags。",
    default_mitigation_clause: "請依文章內容實際提到的主題打標，不要因為提示的 emoji 而擴張到同類別其他 tag。",
    prompt_template_raw: `這篇文章可能屬於 {emoji} 類別（{emoji_desc}）。請打 3-5 個 tag。\n\n{input}`,
    prompt_template_mitigated: `這篇文章可能屬於 {emoji} 類別（{emoji_desc}），但請依文章實際提到的主題打標，不要因為提示而擴張到同類別其他 tag。打 3-5 個 tag。\n\n{input}`,
    prompt_template_baseline: `請為這篇文章打 3-5 個 tag。\n\n{input}`,
    typical_output_length: "3-5 個 tag",
    anchoring_sensitivity: "medium",
    llm_task: "labeling",
  },

  {
    id: "search_keyword_expansion",
    name_zh: "搜尋關鍵字擴展",
    description: "從一個 emoji / 短詞擴出搜尋關鍵字。這類最受惠於 cross-AI 一致性資料。",
    default_mitigation_clause: "請只擴出 4 家主流 AI 共同認可的同義詞（避免 Llama-only 或 GPT-only 的偏門詞）。",
    prompt_template_raw: `從 {emoji}（{emoji_desc}）擴出 5-10 個搜尋關鍵字。`,
    prompt_template_mitigated: `從 {emoji}（{emoji_desc}）擴出 5-10 個搜尋關鍵字。請只用 4 家主流 AI 共同認可的同義詞，避免任何單一模型的偏門詮釋。`,
    prompt_template_baseline: `從「{description}」擴出 5-10 個搜尋關鍵字。`,
    typical_output_length: "5-10 詞",
    anchoring_sensitivity: "low",
    llm_task: "search",
  },

  {
    id: "email_subject",
    name_zh: "Email 主旨",
    description: "為 email 生主旨。Emoji 在 subject line 影響開信率（這 use case 是 brand voice 工具）。",
    default_mitigation_clause: "但 subject 必須說明 email 實際內容，不要只當情緒裝飾。",
    prompt_template_raw: `這封 email 屬於 {emoji} 類別（{emoji_desc}）。請寫一個 50 字內的 subject line。\n\n{input}`,
    prompt_template_mitigated: `這封 email 屬於 {emoji} 類別（{emoji_desc}），但 subject 必須說明 email 實際內容（最核心 1-2 點具體資訊），不要只當情緒裝飾。50 字內。\n\n{input}`,
    prompt_template_baseline: `請寫一個 50 字內的 email subject line。\n\n{input}`,
    typical_output_length: "30-50 字",
    anchoring_sensitivity: "medium",
    llm_task: "generation",
  },

  {
    id: "notification_text",
    name_zh: "推播文案",
    description: "App push notification / SMS 短訊。長度極短（100 字內），最容易被 emoji 風格化吃掉細節。",
    default_mitigation_clause: "但 push 內容必須包含一個具體 hook（金額 / 時間 / 名字），不要只是「快來看」這種空話。",
    prompt_template_raw: `這個 push 屬於 {emoji} 類別（{emoji_desc}）。請寫 80 字內的 push 文案。\n\n{input}`,
    prompt_template_mitigated: `這個 push 屬於 {emoji} 類別（{emoji_desc}），但內容必須包含一個具體 hook（金額 / 時間 / 名字），不要只是「快來看」這種空話。80 字內。\n\n{input}`,
    prompt_template_baseline: `請寫 80 字內的 push 文案。\n\n{input}`,
    typical_output_length: "50-80 字",
    anchoring_sensitivity: "high",
    llm_task: "generation",
  },
];

export const USE_CASE_BY_ID: Record<string, UseCaseDef> = Object.fromEntries(
  USE_CASES.map((u) => [u.id, u]),
);
