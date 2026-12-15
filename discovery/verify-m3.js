"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const cases=[["m3-pilot-result.json",require("./m3-pilot.js").run()],["m3-controls-result.json",require("./m3-controls.js").diagnostics(require("./m3-pilot.js"))],["m3-scorer-result.json",require("./m3-scorer.js").score(require("./m3-pilot-result.json"))]];
for(const [name,result] of cases){assert.equal(JSON.stringify(result,null,2)+"\n",fs.readFileSync(path.join(__dirname,name),"utf8"),name);console.log("byte-identical: "+name)}

const q=require("./quotient.js");
const extra=[["quotient-result.json",q.quotientAudit(require("./m3-pilot.js"),q.quotient)],["primitive-cost-result.json",require("./primitive-cost.js").primitiveAudit(require("./m3-pilot.js"))],["m0-calibration-result.json",require("./m0-calibration.js").calibration()]];
for(const [name,result] of extra){assert.equal(JSON.stringify(result,null,2)+"\n",fs.readFileSync(path.join(__dirname,name),"utf8"),name);console.log("byte-identical: "+name)}

const local=require("./label-invariant-primitive.js").labelInvariantAudit(require("./m3-pilot.js"));
assert.equal(JSON.stringify(local,null,2)+"\n",fs.readFileSync(path.join(__dirname,"label-invariant-primitive-result.json"),"utf8"));console.log("byte-identical: label-invariant-primitive-result.json");

const misspec=require("./m0-misspecification.js").misspecification();
assert.equal(JSON.stringify(misspec,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m0-misspecification-result.json"),"utf8"));console.log("byte-identical: m0-misspecification-result.json");

for(const [name,result] of [["root-survey-result.json",require("./root-survey.js").surveyAudit()],["certainty-curve-result.json",require("./certainty-curve.js").certaintyAudit(require("./m0-misspecification-result.json"))],["symmetry-worked-result.json",require("./symmetry-worked.js").run()]]){assert.equal(JSON.stringify(result,null,2)+"\n",fs.readFileSync(path.join(__dirname,name),"utf8"),name);console.log("byte-identical: "+name)}

const finite=require("./finite-equivalence.js").run();assert.equal(JSON.stringify(finite,null,2)+"\n",fs.readFileSync(path.join(__dirname,"finite-equivalence-result.json"),"utf8"));console.log("byte-identical: finite-equivalence-result.json");

const m31=require("./m31-process-pilot.js").run();assert.equal(JSON.stringify(m31.result,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-process-result.json"),"utf8"));assert.deepEqual(m31.audit.map(x=>x.stage),["generator_exited","investigator_started","investigator_exited","scorer_exited"]);console.log("byte-identical: m31-process-result.json");console.log("M3.1 process transcript: "+JSON.stringify(m31.audit));

const channel=require("./m31-channel-audit.js").run();assert.equal(JSON.stringify(channel,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-channel-result.json"),"utf8"));console.log("byte-identical: m31-channel-result.json");

const regime=require("./m31-regime-audit.js").run();assert.equal(JSON.stringify(regime,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-regime-result.json"),"utf8"));console.log("byte-identical: m31-regime-result.json");

const structural=require("./m31-structural-audit.js").run();assert.equal(JSON.stringify(structural,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-structural-result.json"),"utf8"));console.log("byte-identical: m31-structural-result.json");

const robustness=require("./m31-robustness-audit.js").run();assert.equal(JSON.stringify(robustness,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-robustness-result.json"),"utf8"));console.log("byte-identical: m31-robustness-result.json");

const expansion=require("./m31-grammar-expansion.js").run();assert.equal(JSON.stringify(expansion,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-grammar-expansion-result.json"),"utf8"));console.log("byte-identical: m31-grammar-expansion-result.json");

const allocation=require("./m31-allocation-audit.js").run();assert.equal(JSON.stringify(allocation,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-allocation-result.json"),"utf8"));console.log("byte-identical: m31-allocation-result.json");

const recursive=require("./m31-recursive-audit.js").run();assert.equal(JSON.stringify(recursive,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-recursive-result.json"),"utf8"));console.log("byte-identical: m31-recursive-result.json");

const adequacy=require("./m31-adequacy-validation.js").run();assert.equal(JSON.stringify(adequacy,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-adequacy-result.json"),"utf8"));console.log("byte-identical: m31-adequacy-result.json");

const designChallenge=require("./m31-design-challenge.js").run();assert.equal(JSON.stringify(designChallenge,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-design-challenge-result.json"),"utf8"));console.log("byte-identical: m31-design-challenge-result.json");

const designTies=require("./m31-design-ties.js").run();assert.equal(JSON.stringify(designTies,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-design-ties-result.json"),"utf8"));console.log("byte-identical: m31-design-ties-result.json");
const kernel=require("./m31-kernel-audit.js").run();assert.equal(JSON.stringify(kernel,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-kernel-result.json"),"utf8"));console.log("byte-identical: m31-kernel-result.json");
const regimeWitness=require("./m31-regime-witness-audit.js").run();assert.equal(JSON.stringify(regimeWitness,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-regime-witness-result.json"),"utf8"));console.log("byte-identical: m31-regime-witness-result.json");

const routingEvaluation=require("./m31-routing-evaluation.js").run();assert.equal(JSON.stringify(routingEvaluation,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-routing-evaluation-result.json"),"utf8"));console.log("byte-identical: m31-routing-evaluation-result.json");

const invariantEvaluation=require("./m31-invariant-evaluation.js").run();assert.equal(JSON.stringify(invariantEvaluation,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-invariant-evaluation-result.json"),"utf8"));console.log("byte-identical: m31-invariant-evaluation-result.json");

const calibrationReplay=require("./m31-calibration-replay.js").run();assert.equal(JSON.stringify(calibrationReplay,null,2)+"\n",fs.readFileSync(path.join(__dirname,"m31-calibration-replay-result.json"),"utf8"));console.log("byte-identical: m31-calibration-replay-result.json");
// Compare the serialized JSON domain, not in-memory negative zero against parsed positive zero.
// Report every difference before failing; no numerical tolerance applied.
const {strictArchiveDiff}=require("./m31-archive-diff.js");
const unifiedRaw=require("./m31-unified-evaluation.js").run(),unifiedArchive=fs.readFileSync(path.join(__dirname,"m31-unified-evaluation-result.json"),"utf8");
const unifiedOk=strictArchiveDiff("unified",unifiedRaw,unifiedArchive);
const representationOk=strictArchiveDiff("representation",require("./m31-representation-evaluation.js").run(),fs.readFileSync(path.join(__dirname,"m31-representation-evaluation-result.json"),"utf8"));
const probeOk=strictArchiveDiff("representation-probes",require("./m31-representation-probe-evaluation.js").run(),fs.readFileSync(path.join(__dirname,"m31-representation-probe-result.json"),"utf8"));
assert.ok(unifiedOk&&representationOk&&probeOk,"archive replay discrepancy; see archive-field diagnostics");

const factorialOk=strictArchiveDiff("acquisition-grammar-factorial",require("./m31-acquisition-grammar-factorial.js").run(),fs.readFileSync(path.join(__dirname,"m31-acquisition-grammar-factorial-result.json"),"utf8"));
const acquisitionAuditOk=strictArchiveDiff("acquisition-design-audit",require("./m31-acquisition-design-audit.js").run(),fs.readFileSync(path.join(__dirname,"m31-acquisition-design-audit-result.json"),"utf8"));
assert.ok(factorialOk&&acquisitionAuditOk,"acquisition archive discrepancy");

assert.ok(strictArchiveDiff("replay-contract",require("./m31-replay-contract-audit.js").run(),fs.readFileSync(path.join(__dirname,"m31-replay-contract-result.json"),"utf8")),"replay contract audit discrepancy");

assert.ok(strictArchiveDiff("doubleton-coverage",require("./m31-doubleton-coverage-audit.js").run(),fs.readFileSync(path.join(__dirname,"m31-doubleton-coverage-audit-result.json"),"utf8")),"doubleton and coverage audit discrepancy");

 // Public M3.2 design certificate: verify frozen exact witness, never regenerate its floating reduction in replay.
const m32kernel=require("./m32-exact-kernel.js"),m32w=require("./m32-exact-kernel-witness.json");
assert.deepEqual(m32w.points,m32kernel.P);assert.deepEqual(m32w.monomials,m32kernel.M);
const m32k=m32kernel.verify(m32w.witness,1034n);assert.equal(m32k.nonzero,0);assert.equal(m32k.leaves,1);assert.deepEqual(m32k,m32w.result);
assert.ok(strictArchiveDiff("m32-exact-library-audit",require("./m32-exact-library-audit.js").run(),fs.readFileSync(path.join(__dirname,"m32-exact-library-audit-result.json"),"utf8")),"M3.2 full-library audit discrepancy");
console.log("M3.2 public-prefix exact kernel certificate verified: "+JSON.stringify({rank:m32k.rank,dimension:m32k.dimension,nodes:m32k.nodes,nonzero:m32k.nonzero}));

assert.ok(strictArchiveDiff("m32-difficulty-noise-audit",require("./m32-difficulty-noise-audit.js").run(),fs.readFileSync(path.join(__dirname,"m32-difficulty-noise-audit-result.json"),"utf8")),"M3.2 difficulty/noise audit discrepancy");

// Public-only exact generator/scorer unit fixtures; no hidden case generation.
console.log("M3.2 public core smoke: "+JSON.stringify(require("./m32-public-core-smoke.js").run()));

// Deterministic public algorithm controls; not a feasibility benchmark.
require("./m32-recovery-smoke.js").run().then(r=>console.log("M3.2 recovery smoke: "+JSON.stringify(r))).catch(e=>{console.error(e);process.exitCode=1});

// Separate exploratory correctness replay, not an approved M3.2 method or feasibility result.
assert.ok(strictArchiveDiff("m32-exploratory-lattice",require("./m32-exploratory-lattice-test.js").run(),fs.readFileSync(path.join(__dirname,"m32-exploratory-lattice-result.json"),"utf8")),"M3.2 exploratory lattice archive discrepancy");
