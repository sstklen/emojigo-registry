/**
 * emojigo-registry v2.1 type definitions
 *
 * Import the registry JSON and use the types below:
 *   import registry from "emojigo-registry";
 *   import type { Registry, EmojiRecord, PromptHintSafety } from "emojigo-registry/types";
 */

export type ModelName =
  | "opus-4.6"
  | "gemini-flash-lite"
  | "gpt-5"
  | "llama-3.3-70b";

export type Tier = "precise" | "usable" | "ambiguous" | "vague";

export type PromptHintSafety =
  | "recommended_with_mitigation"
  | "avoid_mitigation"
  | "untested";

export interface PromptHint {
  safety: PromptHintSafety;
  /** Raw hint (no mitigation) mean vs baseline, 1-5 scale, >3 = hint helps */
  b_raw_mean: number | null;
  b_raw_n: number;
  /** Mitigated hint mean vs baseline */
  b2_mean: number | null;
  b2_n: number;
  b2_ci: [number, number] | null;
  /** Same-article retroactive judge (production prod vs B2), only when n>0 */
  retroactive_n?: number;
  retroactive_mean?: number;
  note: string;
}

export interface EmojiRecord {
  emoji: string;
  /** Mean pairwise Jaccard across 4 models, 0-1 */
  jaccard: number;
  tier: Tier;
  /** Word list each model associates with this emoji */
  models: Record<ModelName, string[]>;
  /** Words that all 4 models agree on */
  common_all: string[];
  advisory: string;
  prompt_hint: PromptHint;
}

export interface Registry {
  meta: {
    generated_at: string;
    total_emojis: number;
    model_order: readonly ModelName[];
    model_labels: Record<ModelName, string>;
    tier_thresholds: Record<Tier, string>;
    tier_distribution: Record<string, number>;
    distance_matrix: Record<string, Record<string, number>>;
    lingua_franca: Array<{
      emoji: string;
      jaccard: number;
      common: string[];
    }>;
    where_llama_disagrees_most: Array<{
      emoji: string;
      before_j3: number;
      after_j4: number;
      delta: number;
      llama_unique_words: string[];
    }>;
    worst5: Array<{ emoji: string; jaccard: number; tier: Tier }>;
    prompt_hint_safety: {
      source_experiment: string;
      total_n: number;
      b_raw_overall: {
        n: number;
        mean: number;
        ci: [number, number];
        verdict: string;
      };
      b2_overall: {
        n: number;
        mean: number;
        ci: [number, number];
        verdict: string;
      };
      tested_emojis: string[];
      mitigation_recipe: string;
      production_deployed: {
        project: string;
        version: string;
        risky_tags: string[];
        mode: string;
        rollout_pct: number;
        note: string;
      };
      safety_meaning: Record<string, string>;
    };
  };
  records: EmojiRecord[];
}

declare const registry: Registry;
export default registry;
