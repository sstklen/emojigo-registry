#!/usr/bin/env bun
/**
 * build-dict.ts — Emojigo Dictionary v3 builder
 *
 * 輸入:
 *   - data/emoji-registry.json (v2.1 — Layer 1+2 數據)
 *   - dict-entries.ts (11 個手寫 entries — Layer 3+4)
 *   - use-cases.ts (10 個 use case 模板)
 *
 * 輸出:
 *   - data/emoji-dict-v3.json
 */

import type { Dict, DictEntry, CrossAiCognition, PromptSafety, SafetyVerdict } from "./dict-types";
import { USE_CASES } from "./use-cases";
import { STARTER_PACK_BY_EMOJI } from "./dict-entries";

interface RegistryV21 {
  meta: {
    generated_at: string;
    [k: string]: unknown;
  };
  records: Array<{
    emoji: string;
    jaccard: number;
    tier: "precise" | "usable" | "ambiguous" | "vague";
    models: Record<string, string[]>;
    common_all: string[];
    advisory: string;
    prompt_hint: {
      safety: string;
      b_raw_mean?: number | null;
      b_raw_n?: number;
      b2_mean?: number | null;
      b2_n?: number;
      b2_ci?: [number, number] | null;
      retroactive_n?: number;
      retroactive_mean?: number;
      note: string;
    };
  }>;
}

const v21: RegistryV21 = JSON.parse(await Bun.file("./data/emoji-registry.json").text());

// === Map v2.1 prompt_hint safety to v3 SafetyVerdict ===
function mapSafety(s: string): SafetyVerdict {
  if (s === "recommended_with_mitigation") return "recommended_with_mitigation";
  if (s === "avoid_mitigation") return "avoid_mitigation";
  return "untested";
}

function llmInstructionFor(safety: SafetyVerdict, emoji: string): string {
  if (safety === "recommended_with_mitigation") {
    return `當 prompt 含 ${emoji}：必加 mitigation clause 才用。raw hint 會傷品質。`;
  }
  if (safety === "avoid_mitigation") {
    return `當 prompt 含 ${emoji}：禁止加 mitigation clause（會 overcorrection）。raw hint 為中性，可直接用。`;
  }
  return `當 prompt 含 ${emoji}：尚無實驗證據，建議先做 A/B 再決定。`;
}

// === 對每個 v2.1 emoji 升級成 v3 entry ===
const entries: Record<string, DictEntry> = {};
let fullyDocumented = 0;

for (const r of v21.records) {
  const emoji = r.emoji;
  const starterPack = STARTER_PACK_BY_EMOJI[emoji];

  // Layer 1
  const cross_ai_cognition: CrossAiCognition = {
    jaccard: r.jaccard,
    tier: r.tier,
    models: r.models as Record<string, string[]> as CrossAiCognition["models"],
    common_all: r.common_all,
    advisory: r.advisory,
  };

  // Layer 2
  const verdict = mapSafety(r.prompt_hint.safety);
  const prompt_safety: PromptSafety = {
    verdict,
    b_raw: {
      n: r.prompt_hint.b_raw_n ?? 0,
      mean: r.prompt_hint.b_raw_mean ?? null,
      ci: null,
    },
    b2: {
      n: r.prompt_hint.b2_n ?? 0,
      mean: r.prompt_hint.b2_mean ?? null,
      ci: r.prompt_hint.b2_ci ?? null,
    },
    ...(r.prompt_hint.retroactive_n
      ? { retroactive: { n: r.prompt_hint.retroactive_n, mean: r.prompt_hint.retroactive_mean ?? 0 } }
      : {}),
    llm_instruction: llmInstructionFor(verdict, emoji),
    note: r.prompt_hint.note,
  };

  // Layer 3+4 — 從 starter pack 拿，沒就 empty
  const patterns = starterPack?.patterns ?? {};
  const use_case_map = starterPack?.use_case_map ?? {
    recommended_topics: [],
    avoid_topics: [],
    alternatives: [],
  };

  // Layer 5 — placeholder
  const cross_language = {
    ja: {
      tested: verdict !== "untested",
      ...(verdict !== "untested" && r.prompt_hint.b2_mean
        ? { b2_mean: r.prompt_hint.b2_mean, b2_n: r.prompt_hint.b2_n ?? 0, tested_at: "2026-04-15" }
        : {}),
    },
    en: { tested: false },
    "zh-TW": { tested: false },
    ko: { tested: false },
  };

  // Layer 6 — placeholder（未來連 51 萬 observational）
  const bot_preferences = undefined;

  const entry: DictEntry = {
    emoji,
    description: starterPack?.description ?? r.advisory.slice(0, 50),
    cross_ai_cognition,
    prompt_safety,
    patterns,
    use_case_map,
    cross_language,
    ...(bot_preferences ? { bot_preferences } : {}),
  };

  entries[emoji] = entry;

  // 6 層都填的算 fully documented（layer 3 至少 1 個 use case + layer 4 至少 1 recommended）
  if (Object.keys(patterns).length > 0 && use_case_map.recommended_topics.length > 0) {
    fullyDocumented++;
  } else if (use_case_map.avoid_topics.length > 0) {
    // worst5: avoid_topics 列了，也算 fully documented（雖然是負面建議）
    fullyDocumented++;
  }
}

const dict: Dict = {
  meta: {
    version: "3.0.0-draft",
    generated_at: new Date().toISOString(),
    schema_doc: "docs/EMOJIGO-DICT-SPEC.md",
    total_emojis: Object.keys(entries).length,
    fully_documented: fullyDocumented,
    use_cases_supported: USE_CASES.map((u) => u.id),
    evidence: {
      cognition_n: 4 * 97, // 4 model × 97 emoji
      prompt_safety_n: 286 + 46, // matched-pair + retroactive
      observational_crawls: 510_000,
    },
  },
  entries,
};

await Bun.write("./data/emoji-dict-v3.json", JSON.stringify(dict, null, 2));

console.log(`✅ data/emoji-dict-v3.json 產生完成`);
console.log(`   總 emoji: ${dict.meta.total_emojis}`);
console.log(`   完整文件 (Layer 1-4): ${dict.meta.fully_documented}（11 starter pack 應 full）`);
console.log(`   Use cases: ${dict.meta.use_cases_supported.join(", ")}`);
console.log(`   Evidence: ${JSON.stringify(dict.meta.evidence)}`);
