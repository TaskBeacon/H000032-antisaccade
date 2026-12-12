import {expect, it} from "vitest";
import {BlockUnit, parsePsyflowConfig, StimBank, TaskSettings, TrialBuilder, type ReducedTrialRow} from "psyflow-web";
import config from "../config/config.yaml?raw";
import {jointLabels, buildAntisaccadeTrialSpec, summarizeOverall} from "../src/utils";
import {run_trial} from "../src/run_trial";

const parsed = parsePsyflowConfig(config, import.meta.url);
const settings = TaskSettings.from_dict(parsed.task_config);
settings.triggers = parsed.trigger_config;
const labels = jointLabels(settings);

it("matches all 144 native positions", () => {
  const plans = [
    "ABDBDDCDBCCCDDADCDCBCBBCAACAABADBCADADBCDABBAABC",
    "CBDCBBAAADCCABADBCCDCACCDDAABDABABCBCBABDBCDDADD",
    "CACABBBDACABBBDABBACCDDDBDCACDDCDBBADCBCDAADCCAA",
  ];
  const schedule = TaskSettings.from_dict({...settings, conditions: labels});
  plans.forEach((plan, i) => {
    const block = new BlockUnit({block_id:String(i), block_idx:i, settings:schedule}).generate_conditions();
    expect(block.conditions.map(label => "ABCD"[labels.indexOf(label)]).join("")).toBe(plan);
  });
});

it("binds the correct directional keys and event codes", () => {
  const stimBank = new StimBank(parsed.stim_config);
  labels.forEach((label,i) => {
    const spec = buildAntisaccadeTrialSpec(label, settings);
    const trial = new TrialBuilder({block_id:"b",trial_index:i,trial_id:i+1,condition:spec.rule});
    const compiled = run_trial(trial, spec, {settings, stimBank, block_id:"b", block_idx:0, block_seed:73105}).build();
    expect(compiled.units.map(u=>u.onset_trigger)).toEqual([20, i<2?21:22, 30, i%2?41:40,70]);
    expect(compiled.units[3].response_cfg).toMatchObject({
      correct_keys:["fjjf"[i]], response_trigger:{f:50,j:51}, timeout_trigger:60
    });
  });
});

it("only uses correct numeric reaction times", () => {
  const rows = [{timed_out:true}, {saccade_response_rt:.3, saccade_response_hit:false},
    {saccade_response_rt:.4, saccade_response_hit:true}] as unknown as ReducedTrialRow[];
  expect(summarizeOverall(rows)).toMatchObject({mean_rt_ms:400, accuracy:1/3, timeout_count:1});
  expect(summarizeOverall(rows.slice(0,2)).mean_rt_ms).toBeNull();
});
