# Independent challenge protocol (frozen THEORY v2)

## Evidence tiers

The historical THEORY 002 result, 51/64, is a **family-informed synthetic benchmark**. Its extra sinusoidal and sensor terms were developed after seeing earlier simulator families. It must not be represented as an unknown-law generalization score.

A reviewer reported that changing sensor saturation to square-root or quadratic forms reduced retention from 6/8 to 3/8 and 0/8, respectively, and faster sine dynamics reduced 5/8 to 0/8. These are reviewer-reported scratch-copy observations; exact modified equations and source were not supplied. They are not reproduced measurements in this repository.

| Evidence | Result | Scope |
|---|---|---|
| THEORY 002 | 51/64 retained | Known-family benchmark, fresh parameters |
| Reviewer perturbations | See above | Reported stress tests, not reproduced here |
| Challenge harness smoke test | 1/1 RC case | Internal interface check only |
| Independent mechanism challenge | Pending | No independently curated dataset received |

## Freeze and custody

The baseline is commit `8e6344a9dacdac1cf65ab2d361dd3d8f4ce57740`. The [manifest](frozen-v2.json) pins the source blobs for the engine, its instrument dependency, the original baseline and benchmark, and the historical artifact. Run `node tests/verify-frozen.js` before scoring. If any dependency changes, restore the pinned files in an isolated checkout with this evaluation harness. Do not revise the frozen library after observing a test.

Recruit a separate evaluator who has not inspected the term library, prior simulator equations or benchmark failure cases. Give them only [the measurement plan](challenge-plan.json) and the data contract below, not the engine source or results. For genuine independence, the evaluator should preregister mechanisms, parameter distributions, noise assumptions, case count and exclusions, then generate a complete data bank; record a SHA-256 digest before anyone runs the engine. Keep labels and generator source sealed until the report is frozen. Include mechanisms from different dynamical families, deliberately unidentifiable cases and ordinary controls. Report all cases, not just ones that the engine can fit. Independence requires actual external custody; an attestation or hash alone cannot establish it.

## Measurement-only contract

The plan contains 34 ordered requests, on ports P0 and P1: six initial references, eight training, three development, three fixed holdout, five possible additional challenge pulse patterns and nine final references. Reset every pulse to the specified zero initial state. Voltages in V, times in seconds, exact declared pulse amplitudes and timing; use the declared sample grid. No live device should be operated on the basis of this file alone.

Each case includes every request (including the four unused alternative challenges) and a matching raw response. Reference response is one object per port, with `port, channel, value`; pulse response is time-major then port order with `port, channel: "dc", time, value`. Reference channels are dc/i/q, with ideal known values -0.5, 0, +0.5 as specified in the plan. Values finite, error bound nonnegative and justified by the generator. Calibration assumptions match the frozen instrument interface. Data bank acquisition cost is 980 scalar readings per case; the engine accesses 780, not the entire bank. An actual hardware experiment must account for all readings acquired; offline alternatives presume repeatable resets and stationary dynamics.

```json
{
  "schema": "holos.challenge-bank.v1",
  "units": "V,s,Hz",
  "origin": "independent-attested",
  "custodian": "external evaluator identifier",
  "cases": [
    {
      "id": "anonymous-case-001",
      "error": 0.00000201,
      "records": []
    }
  ]
}
```

The empty records array above is illustrative; it must contain all 34 request/raw objects in the exact order of the plan. No labels are needed. Do not submit executable simulator code to the runner. Use `internal-smoke` for developer-authored data. The evaluator exposes only the instrument interface and releases the chosen challenge, not the other four responses.

## Execution

```sh
node theory/challenge.js --plan > challenge-plan.json
node theory/challenge.js --smoke
node theory/challenge.js --evaluate bank.json PREREGISTERED_SHA256
```

The runner verifies the pinned source blobs and compares the bank bytes to the preregistered digest, validates every request and raw observation, enforces the original budget, and reports every case's status, holdout error and challenge error. Results include a self-reported origin and explicitly mark independence unverified. The smoke test checks one simulated RC case, rejects four malformed banks, and is not a scientific score. Do not adapt the engine, tolerance or scoring after seeing the results. For a successor engine, use a fresh bank and a new manifest. A failed model is not proof no correct model exists.

## Open limitations
No independent challenge custodian or dataset is presently available. The benchmark score remains pending. Current models use two ports, fixed timing and finite grammars; predictive uncertainty and continuous-time law discovery are unfinished. This protocol is not an adversarial security sandbox, a physical hardware interlock, or proof of scientific novelty.
