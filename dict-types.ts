/**
 * Emojigo Dictionary v3 Schema
 *
 * 「AI 跟人共用的一本 emoji 字典」— 每個 emoji entry 6 層：
 *   1. cross_ai_cognition  — 4 家 AI 怎麼解讀（observational）
 *   2. prompt_safety       — 加入 prompt 是否安全（experimental n=332）
 *   3. patterns            — 各 use case 的 ready-to-copy prompt 模板
 *   4. use_case_map        — 適合 / 避免哪些情境
 *   5. cross_language      — 跨語言驗證狀態（placeholder for future）
 *   6. bot_preferences     — AI 爬蟲對該 emoji 的偏好（observational）
 *
 * 設計原則：
 *   - 加新 emoji 不需動 schema
 *   - 加新 use case 不需動 schema（只在 use-cases.ts 加一條）
 *   - 加新語言不需動 schema（cross_language 是 Record<string, ...>）
 *   - 未驗證的 layer 標 untested 而非缺欄位
 */

export type ModelName =
  | "opus-4.6"
  | "gemini-flash-lite"
  | "gpt-5"
  | "llama-3.3-70b";

export type Tier = "precise" | "usable" | "ambiguous" | "vague";

export type SafetyVerdict =
  | "recommended_with_mitigation"  // 配 mitigation 用，顯著提升品質
  | "avoid_mitigation"             // mitigation 反而傷品質（如 🔥）
  | "safe_raw"                     // raw 直接用就好（暫無實證 case）
  | "untested";                    // 沒做 prompt 實驗

export type UseCaseId =
  | "summarization"          // 摘要
  | "translation"            // 翻譯
  | "classification"         // 分類
  | "extraction"             // 實體抽取
  | "qa"                     // 問答
  | "headline_generation"    // 標題生成
  | "content_tagging"        // 內容打標
  | "search_keyword_expansion" // 搜尋關鍵字擴展
  | "email_subject"          // Email 主旨
  | "notification_text";     // 推播文案

export type LanguageCode = "ja" | "zh-TW" | "zh-CN" | "en" | "ko" | string;

// === Layer 1: Cross-AI Cognition ===
export interface CrossAiCognition {
  jaccard: number;                    // 0-1，4 家 AI 詞彙 pairwise 平均
  tier: Tier;
  models: Record<ModelName, string[]>; // 每家 AI 提的詞
  common_all: string[];                // 4 家都同意的詞
  advisory: string;                    // 給人看的一句話建議
}

// === Layer 2: Prompt Safety (experimental data) ===
export interface PromptSafety {
  verdict: SafetyVerdict;
  /** 加 raw emoji hint 的判決（vs no-hint baseline）, 1-5 scale */
  b_raw: { n: number; mean: number | null; ci: [number, number] | null };
  /** 加 mitigation prompt 的判決 */
  b2: { n: number; mean: number | null; ci: [number, number] | null };
  /** Same-article retroactive judge（消 confound）*/
  retroactive?: { n: number; mean: number };
  /** 一句話結論給 LLM 看的（machine-readable instruction）*/
  llm_instruction: string;
  note: string;
}

// === Layer 3: Pattern per use case ===
export interface PatternEntry {
  /** 是否需要加 mitigation clause（true = 必加，false = 不該加, undefined = 未測） */
  mitigation_required: boolean | "untested";
  /** Ready-to-copy mitigation 句子（可能 use-case-specific override default）*/
  mitigation_clause: string | null;
  /** 完整可跑的 prompt 模板（含 {input}, {emoji}, {emoji_desc} placeholder）*/
  prompt_template: string;
  /** 一個範例：input + 不加 mitigation 的壞輸出 + 加 mitigation 的好輸出 */
  example?: {
    input: string;
    bad_output: string;   // raw / no-mitigation
    good_output: string;  // with mitigation
    delta: string;         // 一句話描述差什麼（'多保留了金額/日期/人名'）
  };
  /** 是否來自我們的實驗證據？ */
  evidence_backed: boolean;
}

// === Layer 4: Use case map (semantic) ===
export interface UseCaseMap {
  /** 這個 emoji 適合用在哪些主題的內容 */
  recommended_topics: string[];
  /** 這個 emoji 不該用在哪些主題（會誤導 AI） */
  avoid_topics: string[];
  /** 替代建議：不該用時可以改用什麼 emoji */
  alternatives: { emoji: string; reason: string }[];
}

// === Layer 5: Cross-language verification (placeholder) ===
export interface CrossLanguageEntry {
  tested: boolean;
  /** 跑過 mitigation 實驗的話，B2 mean */
  b2_mean?: number;
  b2_n?: number;
  /** 何時測的 */
  tested_at?: string;
  notes?: string;
}

// === Layer 6: Bot preferences (observational, from 51 萬爬蟲分析) ===
export interface BotPreferences {
  /** 各 AI 爬蟲家族 對該 emoji 的「引用率」(0-1) — 從 observational study 算 */
  gptbot?: number;
  claudebot?: number;
  gemini?: number;
  perplexity?: number;
  /** 用哪份 observational data 算的 */
  source: string;
  /** 數據新鮮度 */
  measured_at?: string;
}

// === Master entry combining all 6 layers ===
export interface DictEntry {
  emoji: string;
  /** 一句話人類可讀的中文描述 */
  description: string;

  cross_ai_cognition: CrossAiCognition;          // Layer 1
  prompt_safety: PromptSafety;                    // Layer 2
  patterns: Partial<Record<UseCaseId, PatternEntry>>; // Layer 3
  use_case_map: UseCaseMap;                       // Layer 4
  cross_language: Record<LanguageCode, CrossLanguageEntry>; // Layer 5
  bot_preferences?: BotPreferences;               // Layer 6（optional）
}

export interface Dict {
  meta: {
    version: "3.0.0-draft";
    generated_at: string;
    schema_doc: string;
    total_emojis: number;
    fully_documented: number;  // 6 層都填的有幾個
    use_cases_supported: UseCaseId[];
    /** 整體 evidence 來源 */
    evidence: {
      cognition_n: number;     // 4 模型 × 97 emoji
      prompt_safety_n: number; // 286 matched-pair + 46 retroactive
      observational_crawls: number; // 51 萬
    };
  };
  entries: Record<string, DictEntry>; // emoji -> entry
}
