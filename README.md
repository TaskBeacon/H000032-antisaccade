# H000032 Antisaccade Task

HTML/browser preview of the canonical `T000032-antisaccade` task built with `psyflow-web`.
The web build keeps the same condition semantics, stage order, timing model, and reduced-data meaning, while mirroring the controller-free Python structure with deterministic helper logic.

Responses are manual F/J direction judgments. This adaptation cannot provide eye tracking or saccade latency. BlockUnit shuffles 12 copies of each rule and side combination within each of three 48-trial blocks using seeds 73105, 10839 and 84652. StimUnit samples durations separately. Trial-level exports include subject_id, run_mode and schedule_seed. Exclude demo rows from human data. Accuracy includes omissions in the denominator. Only correct responses with valid RTs contribute to the mean, and absent means display a dash. Stimulus and key markers are software events.

## Layout

- `main.ts`: mode-aware orchestration, block scheduling, and app mounting
- `config/config.yaml`: declarative task parameters and participant-facing text
- `src/run_trial.ts`: browser-native trial builder for fixation/cue/gap/response/ITI
- `src/utils.ts`: deterministic trial-spec helper plus summary helpers
- `.github/workflows/notify-psyflow-web.yml`: refreshes the shared runner on pushes to `main`

## Run

From the adjacent `psyflow-web` runner:

```powershell
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:4173/?task=H000032-antisaccade
```
