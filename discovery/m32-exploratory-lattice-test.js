"use strict";
// Public diagnostic only. No investigator access to truth. No budget/feasibility claim.
const assert=require("node:assert/strict"),m=require("./m32-public-core.js"),w=require("./m32-exact-kernel-witness.json"),kernel=require("./m32-exact-kernel.js"),{makeDecoder}=require("./m32-exploratory-lattice.js");
function run(){
 const proof=kernel.verify(w.witness,1034n);assert.equal(proof.nonzero,0);assert.equal(proof.unimodular,true);
 const decoder=makeDecoder(w.witness,w.points,w.monomials);
 assert.deepEqual(decoder.setup.minSquaredGS,proof.minSquaredGS);
 const seed="00".repeat(32),extraSeed="11".repeat(32),budget="STANDARD",labels=["G0","SPARSE","BOUNDARY","LARGER","ALIAS"];
 const original=labels.flatMap(l=>[0,1].map(i=>m.publicCase(seed,budget,l,i)));
 const extra=Array.from({length:32},(_,i)=>m.publicCase(extraSeed,budget,"SPARSE",i));
 function evaluate(c,group){
  const o=m.oracle(c,"passive");for(const u of m.passive)o.query(u);const transcript=o.transcript();
  const d=decoder.decode(transcript);
  // Explicit synthetic telemetry permits reuse of the unchanged terminal scorer for mathematical
  // correctness tests only. It does NOT establish compliance with wall or process-tree memory caps.
  const telemetry={...d.work,method:"EXPLORATORY_LATTICE_CORRECTNESS_ONLY",wall_time:0,peak_memory_bytes:0,budget_exhausted:false,hard_kill:false};
  const record=m.score(c,"passive",d.output,transcript,telemetry);
  assert(!record.incorrect_issued_commitment);assert(!record.false_inadequacy);
  if(c.label==="SPARSE"){assert(record.primary_recovery_success);assert(record.support_match&&record.coefficient_match&&record.value_match&&record.symbolic_identity_match);assert(record.intercept_interval_covers_truth);assert.equal(d.work.nearest_plane_steps,62);assert.equal(d.work.candidate_coordinate_evaluations,96)}
  if(["BOUNDARY","LARGER"].includes(c.label))assert(record.certificate_valid&&!record.missed_detectable_inadequacy);
  return {group,id:c.id,stratum:c.label,observation_kind:record.observation_kind,output:d.output,reason:d.reason,details:d.details,work:d.work,score:{support_match:record.support_match,coefficient_match:record.coefficient_match,value_match:record.value_match,symbolic_identity_match:record.symbolic_identity_match,primary_recovery_success:record.primary_recovery_success,correct_issued_commitment:record.correct_issued_commitment,incorrect_issued_commitment:record.incorrect_issued_commitment,intercept_interval_covers_truth:record.intercept_interval_covers_truth,certificate_valid:record.certificate_valid}};
 }
 const results=[...original.map(c=>evaluate(c,"original_public_smoke")),...extra.map(c=>evaluate(c,"additional_public_sparse_controls"))];
 // Corrupt an extra observation, leaving the shared prefix untouched. Decoder must not commit.
 const c=original.find(c=>c.label==="SPARSE"),o=m.oracle(c,"passive");for(const u of m.passive)o.query(u);const altered=o.transcript();altered[47].z=m.str(m.add(m.parse(altered[47].z),m.R(1)));
 assert.equal(decoder.decode(altered).output.status,"UNRESOLVED");
 return {schema:"holos.m32.exploratory-lattice-correctness.v1",scope:"integer sparse branch plus T only; no G0 fallback, no active policy, no resource compliance claim; synthetic scorer telemetry is not archived as measurement",original_seed:seed,extra_seed:extraSeed,proof,setup:decoder.setup,results,controls:{corrupted_discretionary_read_rejected:true}};
}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run};
