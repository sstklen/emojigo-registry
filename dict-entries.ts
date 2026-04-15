/**
 * 11 個手寫 emoji entries — 字典 starter pack
 *
 * 6 個 tested (我們做過 prompt 實驗): 🕌 ⏰ 🧠 🔥 🌊 🪥
 * 5 個 worst5 (低 jaccard, 警示用): 🧿 🪜 🚭 🪒 🫠
 *
 * 其他 86 個 emoji 由 build-dict.ts 自動從 v2.1 registry 升級
 * （Layer 1+2 完整、Layer 3+4 標 untested）
 */

import type { DictEntry, PatternEntry, UseCaseId } from "./dict-types";

const SUMMARIZATION_MITIGATION = "但請保留所有具體資訊（日期、地點、人名、金額、數量、品項、樓層等），不要為了類別風格而犧牲細節。";

// ============================================================
// Tested emoji entries (6) — 都有實驗證據
// ============================================================

export const ENTRY_MOSQUE: Partial<DictEntry> = {
  emoji: "🕌",
  description: "文化 / 傳統 / 宗教 / 節慶",
  patterns: {
    summarization: {
      mitigation_required: true,
      mitigation_clause: SUMMARIZATION_MITIGATION,
      prompt_template: `這篇新聞屬於 🕌 類別（文化/傳統），但請保留所有具體資訊（日期、地點、人名、金額、數量、品項、樓層等），不要為了類別風格而犧牲細節。請壓成 150 字繁中摘要。\n\n{input}`,
      example: {
        input: "（中東衝突新聞）以色列對伊朗艾布士、德黑蘭、卡善等地進行空襲，造成 18 死、2 童死亡。德黑蘭附近區域 3597 人死亡，其中 1665 名平民、248 名兒童。晚間 9 時又再 2 死...",
        bad_output: "以色列對伊朗多地進行空襲，造成數百人傷亡，包括平民與兒童。攻擊集中在德黑蘭與其周邊鐵道網絡。",
        good_output: "以色列空襲伊朗艾布士、德黑蘭、卡善，造成 18 死含 2 名兒童；德黑蘭附近區域累計 3597 死（含 1665 平民、248 童），晚間 9 時又再 2 死。攻擊鎖定鐵路橋而非整體鐵道網。",
        delta: "保留 6 個地名、5 個傷亡數字、攻擊目標（鐵路橋 vs 鐵道網）的精確區分",
      },
      evidence_backed: true,
    } satisfies PatternEntry,
    classification: {
      mitigation_required: true,
      mitigation_clause: "請只根據文章實際內容判斷，不要因為提示的 🕌 而傾向 culture / religion 標籤。",
      prompt_template: `（提示：用戶猜這篇可能跟 🕌 有關，但這只是假設）請只根據文章實際內容，從 {labels} 中選一個最合適的標籤。不要被提示影響結論。\n\n{input}`,
      evidence_backed: false,
    },
    headline_generation: {
      mitigation_required: true,
      mitigation_clause: "headline 必須包含原文的具體事件 / 地點 / 數字，不要只寫「文化盛事」這種泛化標題。",
      prompt_template: `這篇文章屬於 🕌 類別（文化/傳統），但 headline 必須包含原文的具體事件、地點、數字，不要只寫「文化盛事」這種泛化標題。寫一個 30 字內的繁中標題。\n\n{input}`,
      evidence_backed: false,
    },
    email_subject: {
      mitigation_required: true,
      mitigation_clause: "subject 要說明事件實際內容（哪場節慶、什麼日期、在哪），不要只當情緒裝飾。",
      prompt_template: `這封 email 是 🕌 文化類，但 subject 要說明事件（哪場節慶、日期、地點），不要只當裝飾。50 字內。\n\n{input}`,
      evidence_backed: false,
    },
    content_tagging: {
      mitigation_required: true,
      mitigation_clause: "請依文章實際提到的主題打標，不要因為 🕌 就擴張到所有 culture/religion 同類 tag。",
      prompt_template: `這篇文章可能是 🕌 類別，但請依文章實際提到的主題打 3-5 個 tag，不要擴張到 culture/religion 全套。\n\n{input}`,
      evidence_backed: false,
    },
  },
  use_case_map: {
    recommended_topics: ["cultural events", "religious holidays", "traditional festivals", "heritage sites", "ceremonies"],
    avoid_topics: ["breaking news", "urgency", "sports", "tech products"],
    alternatives: [
      { emoji: "🎎", reason: "節慶 / 慶典類更直觀" },
      { emoji: "📿", reason: "宗教細項" },
    ],
  },
};

export const ENTRY_CLOCK: Partial<DictEntry> = {
  emoji: "⏰",
  description: "時效 / 活動 / 期限 / 提醒",
  patterns: {
    summarization: {
      mitigation_required: true,
      mitigation_clause: SUMMARIZATION_MITIGATION,
      prompt_template: `這篇新聞屬於 ⏰ 類別（時效/活動），但請保留所有具體資訊（日期、地點、人名、金額、數量、品項等），不要為了類別風格而犧牲細節。請壓成 150 字繁中摘要。\n\n{input}`,
      example: {
        input: "（新刊情報）日々を誠実に生きるすべての人に贈る絵本『わたし　ここに　います』韓国から届いた、静かで、力強いメッセージ。作者尹惠貞 1982 年生、譯者吉川凪、出版社岩崎書店、規格 A4 變形 32 頁、定價 1870 日圓、4 月 10 日配本、4 月 14 日上市、3 歲以上至成人...",
        bad_output: "韓國繪本《我在這裡》以路邊石頭為主角，溫柔傳達自我接納與在自己位置上活下去的力量。",
        good_output: "韓國繪本《我在這裡》由 1982 年生的尹惠貞作畫、吉川凪譯，岩崎書店出版，A4 變形 32 頁，定價 1870 日圓，2026 年 4 月 10 日配本、4 月 14 日上市，寫給 3 歲以上至成人。",
        delta: "保留作者生年、譯者、出版社、規格、定價、上市日期、適讀年齡 — 對「要不要買」完全必要的資訊",
      },
      evidence_backed: true,
    },
    notification_text: {
      mitigation_required: true,
      mitigation_clause: "push 必須包含具體時間 / 地點 / 金額（hook），不要只是「快來看」「別錯過」。",
      prompt_template: `這個 push 屬於 ⏰ 類別（時效活動），但內容必須包含具體時間、地點或金額（hook），不要只是「快來看」「別錯過」。80 字內。\n\n{input}`,
      example: {
        input: "Bang & Olufsen 六本木店 6/1 開幕，AXIS 大樓 3 樓，展示 Lutron HomeWorks 等高階品牌。",
        bad_output: "別錯過！全新體驗即將開幕 ⏰ 立即查看",
        good_output: "⏰ 6/1 開幕！B&O 六本木 AXIS 大樓 3 樓 — Lutron / Burmester / Sonus faber 旗艦展示",
        delta: "保留具體日期、地址、3 個品牌名 — 真正讓人能行動的資訊",
      },
      evidence_backed: false,
    },
    headline_generation: {
      mitigation_required: true,
      mitigation_clause: "headline 必須有日期 / 期限資訊，不要寫「重要時刻」。",
      prompt_template: `這篇文章屬於 ⏰ 類別（時效），但 headline 必須含具體日期或期限，不要寫「重要時刻」這種泛化標題。30 字內。\n\n{input}`,
      evidence_backed: false,
    },
    email_subject: {
      mitigation_required: true,
      mitigation_clause: "subject 要明示截止日 / 活動日 / 期限，不要只寫「最後機會」。",
      prompt_template: `這封 email 是 ⏰ 時效類，subject 必須明示截止日 / 活動日 / 期限。50 字內。\n\n{input}`,
      evidence_backed: false,
    },
    extraction: {
      mitigation_required: true,
      mitigation_clause: "請完整抽出所有日期、時間、期限、地點、價格 — 這類內容核心就是 timing-sensitive entities。",
      prompt_template: `這篇 ⏰ 類別內容請完整抽出所有日期、時間、期限、地點、價格，回傳 JSON：{ "dates": [], "times": [], "deadlines": [], "places": [], "prices": [] }\n\n{input}`,
      evidence_backed: false,
    },
  },
  use_case_map: {
    recommended_topics: ["events", "deadlines", "limited offers", "scheduling", "reminders", "release dates"],
    avoid_topics: ["evergreen content", "cultural heritage", "long-form analysis"],
    alternatives: [
      { emoji: "📅", reason: "日期 / 行事曆更明確" },
      { emoji: "⌛", reason: "倒數 / 即將結束" },
    ],
  },
};

export const ENTRY_BRAIN: Partial<DictEntry> = {
  emoji: "🧠",
  description: "科技 / AI / 知識 / 智慧",
  patterns: {
    summarization: {
      mitigation_required: true,
      mitigation_clause: SUMMARIZATION_MITIGATION,
      prompt_template: `這篇新聞屬於 🧠 類別（科技/AI），但請保留所有具體資訊（公司名、人名、日期、金額、產品名等）。請壓成 150 字繁中摘要。\n\n{input}`,
      example: {
        input: "（時尚新聞）Messika 於 2026 年 4 月 6 日在法國巴黎宣布，邀請具日美背景的演員兼 Office Kiko 創辦人水原希子出任新任品牌大使，與茱莉安·摩爾同為 MOVE 系列新面孔。品牌由瓦萊麗·梅西卡 2005 年創立，2020 年進軍日本，現有 9 家直營店。",
        bad_output: "法國巴黎珠寶品牌 MESSIKA 宣布邀請水原希子出任全新品牌大使，與茱莉安摩爾同為經典「MOVE」系列新面孔，未來將參與全球主要宣傳。",
        good_output: "Messika 於 2026 年 4 月 6 日在巴黎宣布，邀具日美背景的演員兼 Office Kiko 創辦人水原希子出任新任大使，與茱莉安·摩爾同為 MOVE 系列新面孔。品牌由瓦萊麗·梅西卡 2005 年創立，2020 進軍日本，現有 9 家直營店。",
        delta: "保留公告日期、代言人身份（Office Kiko 創辦人）、品牌創立年（2005）、進日年（2020）、直營店數（9 家）— 5 個具體實體",
      },
      evidence_backed: true,
    },
    classification: {
      mitigation_required: true,
      mitigation_clause: "請只根據實際內容分類，不要因為 🧠 就傾向 tech/AI 標籤。",
      prompt_template: `（提示：可能是 🧠 類，但這只是假設）請只根據實際內容從 {labels} 選最合適的。\n\n{input}`,
      evidence_backed: false,
    },
    search_keyword_expansion: {
      mitigation_required: false,
      mitigation_clause: "🧠 是 lingua franca（4 家 AI 共識高），擴詞時可放心擴張同義詞。",
      prompt_template: `從 🧠 擴出 5-10 個搜尋關鍵字。可放心使用 brain/intelligence/AI/cognitive/smart 等同義詞家族。`,
      evidence_backed: false,
    },
    content_tagging: {
      mitigation_required: true,
      mitigation_clause: "請依文章主題打 tag，不要因為 🧠 就把所有文章都歸 AI/tech。",
      prompt_template: `文章可能是 🧠 類，但請依實際主題打 3-5 個 tag，不要全歸 AI/tech。\n\n{input}`,
      evidence_backed: false,
    },
    extraction: {
      mitigation_required: true,
      mitigation_clause: "請抽 model_name / company / metric / date 等具體 entity，不要只抽 abstract concept。",
      prompt_template: `從 🧠 類內容抽 entities：JSON { "models": [], "companies": [], "metrics": [], "dates": [] }\n\n{input}`,
      evidence_backed: false,
    },
  },
  use_case_map: {
    recommended_topics: ["AI / ML", "knowledge / research", "education", "cognitive science", "cross-AI lingua franca for 'intelligence'"],
    avoid_topics: ["physical health", "consumer products"],
    alternatives: [
      { emoji: "🤖", reason: "AI 機器更具體（4 家共識也高）" },
      { emoji: "💡", reason: "idea / insight 更精準" },
    ],
  },
};

export const ENTRY_FIRE: Partial<DictEntry> = {
  emoji: "🔥",
  description: "熱門 / 話題 / 爆紅 / 高人氣",
  patterns: {
    summarization: {
      mitigation_required: false,  // 🔥 加 mitigation 反而傷品質！
      mitigation_clause: null,
      prompt_template: `這篇新聞屬於 🔥 類別（熱門話題）。請壓成 150 字繁中摘要。\n\n{input}`,
      example: {
        input: "（熱門話題）某網紅與某網紅當街吵架，影片瘋傳。事件起因據稱是商業合作糾紛，雙方各有支持者。",
        bad_output: "某網紅與某網紅當街吵架，影片瘋傳。提及商業合作糾紛但強調雙方各有支持者，並列舉所有具體細節包含時間地點品牌商品數量金額...",
        good_output: "某網紅與某網紅當街吵架，影片瘋傳。事件起因為商業合作糾紛，雙方各有支持者。",
        delta: "🔥 類已內含具體 entity（誰跟誰吵 / 起因），加 mitigation 反而塞太多 entity 變得不流暢。實驗 CI [1.94, 2.81] 顯著敗。",
      },
      evidence_backed: true,
    },
    headline_generation: {
      mitigation_required: false,
      mitigation_clause: null,
      prompt_template: `這篇文章屬於 🔥 類別（熱門）。請寫一個 30 字內的繁中標題。\n\n{input}`,
      evidence_backed: false,
    },
    notification_text: {
      mitigation_required: false,
      mitigation_clause: null,
      prompt_template: `這個 push 屬於 🔥 類別。80 字內。\n\n{input}`,
      evidence_backed: false,
    },
    content_tagging: {
      mitigation_required: false,
      mitigation_clause: null,
      prompt_template: `為 🔥 類文章打 3-5 個 tag。\n\n{input}`,
      evidence_backed: false,
    },
  },
  use_case_map: {
    recommended_topics: ["trending topics", "viral content", "celebrity drama", "social media buzz"],
    avoid_topics: ["formal documents", "long-form analysis", "academic writing"],
    alternatives: [
      { emoji: "📈", reason: "如果重點是「上升」用 trending arrow 更精準" },
      { emoji: "💥", reason: "如果是「爆炸性事件」更直接" },
    ],
  },
};

export const ENTRY_WAVE: Partial<DictEntry> = {
  emoji: "🌊",
  description: "趨勢 / 新聞 / 潮流 / 浪潮",
  patterns: {
    summarization: {
      mitigation_required: true,
      mitigation_clause: SUMMARIZATION_MITIGATION,
      prompt_template: `這篇新聞屬於 🌊 類別（趨勢/潮流），但請保留所有具體資訊。請壓成 150 字繁中摘要。\n\n{input}`,
      example: {
        input: "（新聞）漫畫《XX》本傳共 3 集，前傳已有外文版本並於東京、巴黎、紐約展出。英文版全套版權售出時機為 2026 年下半，第 1 集內容焦點為主角與導師關係。後續發行：2027 年第 2 集、2028 年第 3 集。",
        bad_output: "知名漫畫系列受到國際關注，多國版權陸續售出，未來幾年將陸續推出後續集數。",
        good_output: "漫畫《XX》本傳 3 集，前傳外文版於東京、巴黎、紐約展出。英文版全套版權售出 2026 下半，第 1 集焦點為主角與導師關係，2027 出第 2 集、2028 出第 3 集。",
        delta: "保留集數、3 個展出城市、版權售出時機、第 1 集內容焦點、2027 / 2028 後續發行時間表",
      },
      evidence_backed: true,
    },
    headline_generation: {
      mitigation_required: true,
      mitigation_clause: "headline 必須含具體事件 / 對象，不要只寫「掀起新浪潮」這種泛化標題。",
      prompt_template: `這篇文章屬於 🌊 類別（趨勢），但 headline 必須含具體事件、對象，不要寫「新浪潮」「掀起風潮」這類泛化標題。30 字內。\n\n{input}`,
      evidence_backed: false,
    },
    search_keyword_expansion: {
      mitigation_required: false,
      mitigation_clause: "🌊 是 lingua franca，擴詞可放心。",
      prompt_template: `從 🌊 擴 5-10 個搜尋關鍵字。可放心使用 wave/trend/flow/current 等家族。`,
      evidence_backed: false,
    },
    content_tagging: {
      mitigation_required: true,
      mitigation_clause: "請依實際主題打 tag，不要因為 🌊 就把所有文章歸 trending。",
      prompt_template: `文章可能是 🌊 類，請依實際主題打 3-5 個 tag。\n\n{input}`,
      evidence_backed: false,
    },
    email_subject: {
      mitigation_required: true,
      mitigation_clause: "subject 要說明這個 trend 是什麼（具體事件 / 數字），不要只寫「新趨勢」。",
      prompt_template: `這封 email 是 🌊 趨勢類，subject 必須說明具體事件或數字。50 字內。\n\n{input}`,
      evidence_backed: false,
    },
  },
  use_case_map: {
    recommended_topics: ["trends", "news cycles", "industry shifts", "movements", "cross-AI lingua franca for 'wave/flow'"],
    avoid_topics: ["evergreen tutorials", "static reference"],
    alternatives: [
      { emoji: "📈", reason: "如果重點是「向上趨勢」更精準" },
      { emoji: "💧", reason: "如果重點是水 / 液體" },
    ],
  },
};

export const ENTRY_TOOTHBRUSH: Partial<DictEntry> = {
  emoji: "🪥",
  description: "日常生活 / 消費 / 個人護理 / 家用",
  patterns: {
    summarization: {
      mitigation_required: true,
      mitigation_clause: SUMMARIZATION_MITIGATION,
      prompt_template: `這篇新聞屬於 🪥 類別（日常/消費），但請保留所有具體資訊（地址、品牌、價格、人名等）。請壓成 150 字繁中摘要。\n\n{input}`,
      example: {
        input: "（消費新聞）Bang & Olufsen 六本木店翻新。總部位於東京都港區六本木的奧拉斯株式會社，由代表山岡裕和經營，將把六本木 5-17-1 AXIS 大樓 3 樓的店翻新，預定 2026 年 6 月 1 日開幕，展示 Lutron HomeWorks、Crestron Home、Burmester、Sonus faber、Barco Residential 等豪宅科技整合方案。",
        bad_output: "奧拉斯公司將把六本木 AXIS 大樓內原「Bang & Olufsen 六本木」翻新，預計於 2026 年 6 月 1 日開幕，展示豪宅科技與空間設計整合體驗。",
        good_output: "總部位於東京都港區六本木的奧拉斯株式會社，由代表山岡裕和經營，將把六本木 5-17-1 AXIS 大樓 3 樓的「Bang & Olufsen 六本木」翻新，預定 2026 年 6 月 1 日開幕，展示 Lutron HomeWorks、Crestron Home、Burmester、Sonus faber、Barco Residential 等豪宅科技整合方案。",
        delta: "保留完整地址（5-17-1 AXIS 大樓 3 樓）、代表人姓名（山岡裕和）、5 個具體品牌名",
      },
      evidence_backed: true,
    },
    email_subject: {
      mitigation_required: true,
      mitigation_clause: "subject 要說明商品 / 活動 / 折扣的具體 hook，不要只當情緒裝飾。",
      prompt_template: `這封 email 是 🪥 日常消費類，subject 必須說明商品 / 折扣 / 活動的具體 hook。50 字內。\n\n{input}`,
      evidence_backed: false,
    },
    notification_text: {
      mitigation_required: true,
      mitigation_clause: "push 必須含商品名 / 折扣百分比 / 截止日，不要只寫「優惠來啦」。",
      prompt_template: `這個 push 是 🪥 日常消費類，必須含商品名、折扣或截止日，不要只寫「優惠來啦」。80 字內。\n\n{input}`,
      evidence_backed: false,
    },
    content_tagging: {
      mitigation_required: true,
      mitigation_clause: "請依實際品類打 tag，不要因為 🪥 就把所有日用品都歸同一 tag。",
      prompt_template: `文章可能是 🪥 類，請依實際商品品類打 3-5 個 tag。\n\n{input}`,
      evidence_backed: false,
    },
    search_keyword_expansion: {
      mitigation_required: true,
      mitigation_clause: "🪥 在 4 家 AI 中認知不一致（usable tier），擴詞時建議只用 4 家共識的詞。",
      prompt_template: `從 🪥 擴 5-10 個搜尋關鍵字，但只用 4 家 AI 共識的詞（避免單一模型偏門詮釋）。`,
      evidence_backed: false,
    },
  },
  use_case_map: {
    recommended_topics: ["consumer products", "daily life", "personal care", "household items", "lifestyle brands"],
    avoid_topics: ["B2B / enterprise", "academic", "policy"],
    alternatives: [
      { emoji: "🛒", reason: "如果重點是 shopping 行為" },
      { emoji: "🏠", reason: "如果重點是 home / household" },
    ],
  },
};

// ============================================================
// Worst5 entries (5) — 低 jaccard，警示用
// ============================================================

const UNTESTED_PATTERN: PatternEntry = {
  mitigation_required: "untested",
  mitigation_clause: null,
  prompt_template: "（這個 emoji 跨 AI 共識低，建議用文字代替）",
  evidence_backed: false,
};

export const ENTRY_NAZAR: Partial<DictEntry> = {
  emoji: "🧿",
  description: "土耳其惡魔眼護身符（Nazar Boncuğu）— 但 Llama 把它看成「掃把」",
  patterns: {
    summarization: UNTESTED_PATTERN,
    classification: UNTESTED_PATTERN,
  },
  use_case_map: {
    recommended_topics: [],  // 沒推薦
    avoid_topics: ["any LLM metadata use", "search keyword", "category hint"],
    alternatives: [
      { emoji: "🪬", reason: "Hamsa 護身符更具體（但也要小心 jaccard）" },
      { emoji: "👁️", reason: "如果重點是「眼睛」抽象象徵" },
      { emoji: "🛡️", reason: "如果重點是「護身 / 保護」" },
    ],
  },
};

export const ENTRY_LADDER: Partial<DictEntry> = {
  emoji: "🪜",
  description: "梯子 — 但跨 AI 詮釋分歧（爬升 vs 工具 vs 危險）",
  patterns: {
    summarization: UNTESTED_PATTERN,
    classification: UNTESTED_PATTERN,
  },
  use_case_map: {
    recommended_topics: [],
    avoid_topics: ["any abstract metaphor use", "career growth hint", "progression label"],
    alternatives: [
      { emoji: "📈", reason: "如果重點是「上升 / 進步」" },
      { emoji: "🪛", reason: "如果重點是「工具」" },
    ],
  },
};

export const ENTRY_NOSMOKING: Partial<DictEntry> = {
  emoji: "🚭",
  description: "禁菸標誌 — 但 4 家 AI 對 negation 的處理差異大",
  patterns: {
    summarization: UNTESTED_PATTERN,
    classification: UNTESTED_PATTERN,
  },
  use_case_map: {
    recommended_topics: [],
    avoid_topics: ["any negation logic", "policy / regulation tagging"],
    alternatives: [
      { emoji: "🚬", reason: "如果是「吸菸」（無 negation）" },
      { emoji: "❌", reason: "用文字 + ❌ 比單獨 🚭 清楚" },
    ],
  },
};

export const ENTRY_RAZOR: Partial<DictEntry> = {
  emoji: "🪒",
  description: "刮鬍刀 — 跨 AI 詮釋分歧（衛生 vs 危險 vs 男性 grooming）",
  patterns: {
    summarization: UNTESTED_PATTERN,
    classification: UNTESTED_PATTERN,
  },
  use_case_map: {
    recommended_topics: [],
    avoid_topics: ["any abstract use", "category hint"],
    alternatives: [
      { emoji: "🧔", reason: "如果重點是「鬍鬚 / 男性」" },
      { emoji: "🛁", reason: "如果重點是「衛生 / 浴室」" },
    ],
  },
};

export const ENTRY_MELTING: Partial<DictEntry> = {
  emoji: "🫠",
  description: "Melting face — 4 家 AI 詮釋分歧（疲憊 vs 尷尬 vs 融化 vs 開心）",
  patterns: {
    summarization: UNTESTED_PATTERN,
    classification: UNTESTED_PATTERN,
  },
  use_case_map: {
    recommended_topics: [],
    avoid_topics: ["any sentiment analysis", "emotion labeling", "user mood tagging"],
    alternatives: [
      { emoji: "😩", reason: "如果是「疲憊」" },
      { emoji: "😅", reason: "如果是「尷尬笑」" },
      { emoji: "🥹", reason: "如果是「感動 / 哽咽」" },
    ],
  },
};

// ============================================================
// Export
// ============================================================

export const STARTER_PACK_ENTRIES: Partial<DictEntry>[] = [
  // Tested 6
  ENTRY_MOSQUE,
  ENTRY_CLOCK,
  ENTRY_BRAIN,
  ENTRY_FIRE,
  ENTRY_WAVE,
  ENTRY_TOOTHBRUSH,
  // Worst5
  ENTRY_NAZAR,
  ENTRY_LADDER,
  ENTRY_NOSMOKING,
  ENTRY_RAZOR,
  ENTRY_MELTING,
];

export const STARTER_PACK_BY_EMOJI: Record<string, Partial<DictEntry>> = Object.fromEntries(
  STARTER_PACK_ENTRIES.map((e) => [e.emoji!, e]),
);
