import type { ReducedTrialRow, TaskSettings } from "psyflow-web";

export const RULE_PRO = "prosaccade";
export const RULE_ANTI = "antisaccade";
export const SIDE_LEFT = "left";
export const SIDE_RIGHT = "right";

export interface AntisaccadeTrialSpec {
  condition: string;
  condition_id: string;
  rule: string;
  target_side: string;
  correct_key: string;
  left_key: string;
  right_key: string;
}

export function jointLabels(settings: TaskSettings): string[] {
  if ([...settings.conditions].sort().join(",") !== "antisaccade,prosaccade" ||
      settings.resolve_condition_weights() != null) {
    throw new Error("Expected unweighted prosaccade and antisaccade conditions.");
  }
  if (settings.trials_per_block % 4 || settings.trials_per_block * settings.total_blocks !== settings.total_trials) {
    throw new Error("Each full block must contain a multiple of four trials.");
  }
  const keys = [String(settings.left_key), String(settings.right_key)];
  if (new Set(keys).size !== 2 || keys.some(k => k === "space" || !settings.key_list.includes(k))) {
    throw new Error("Expected two distinct directional keys.");
  }
  return settings.conditions.flatMap(rule => [rule + ":left", rule + ":right"]);
}

export function buildAntisaccadeTrialSpec(label: string, settings: TaskSettings): AntisaccadeTrialSpec {
  const [rule, side] = label.split(":");
  if (![RULE_PRO, RULE_ANTI].includes(rule) || ![SIDE_LEFT, SIDE_RIGHT].includes(side)) {
    throw new Error("Invalid rule or target side.");
  }
  const left = String(settings.left_key);
  const right = String(settings.right_key);
  return {
    condition: rule,
    condition_id: rule,
    rule,
    target_side: side,
    left_key: left,
    right_key: right,
    correct_key: (rule === RULE_PRO) === (side === SIDE_LEFT) ? left : right
  };
}

function asBool(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return value !== 0;
  }
  const token = String(value ?? "")
    .trim()
    .toLowerCase();
  return token === "1" || token === "true" || token === "yes" || token === "y";
}

function asNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function summarize(rows: ReducedTrialRow[]): {
  accuracy: number;
  mean_rt_ms: number | null;
  timeout_count: number;
  total_trials: number;
} {
  if (rows.length === 0) {
    return {
      accuracy: 0,
      mean_rt_ms: null,
      timeout_count: 0,
      total_trials: 0
    };
  }
  const correctCount = rows.filter((row) => asBool(row.saccade_response_hit)).length;
  const accuracy = correctCount / rows.length;
  const timeoutCount = rows.filter((row) => asBool(row.timed_out)).length;
  const correctRt = rows
    .filter((row) => asBool(row.saccade_response_hit))
    .map((row) => asNumber(row.saccade_response_rt))
    .filter((value): value is number => value != null);
  const meanRtMs =
    correctRt.length > 0
      ? correctRt.reduce((sum, value) => sum + value, 0) / correctRt.length * 1000
      : null;
  return {
    accuracy,
    mean_rt_ms: meanRtMs,
    timeout_count: timeoutCount,
    total_trials: rows.length
  };
}

export function summarizeBlock(
  rows: ReducedTrialRow[],
  blockId: string
) {
  const blockRows = rows.filter((row) => String(row.block_id ?? "") === blockId);
  return summarize(blockRows);
}

export function summarizeOverall(rows: ReducedTrialRow[]) {
  return summarize(rows);
}
