"use strict";
// Separate public regression/profile test; not a feasibility pass or approved arm.
const assert=require("node:assert/strict"),{performance}=require("node:perf_hooks");
const m=require("./m32-public-core.js"),w=require("./m32-exact-kernel-witness.json"),{fastShared}=require("./m32-exploratory-fast-shared.js"),{engine}=require("./m32-recovery.js"),{budgetObject}=require("./m32-budget.js"),lib=require("./m31-representation-policy.js").library();
const archive=require("./m32-public-smoke-archive.json");
async function run(){
 const t0=performance.now(),fast=fastShared(lib,w.points),setup_ms=performance.now()-t0,seed="00".repeat(32),rows=[],timings=[];
 const cases=["G0","SPARSE","BOUNDARY","LARGER","ALIAS"].flatMap(l=>[0,1].map(i=>m.publicCase(seed,"STANDARD",l,i)));
 const old=archive.arms.find(a=>a.name==="public-smoke (G0, passive)").records;
 for(const c of cases){
  const o=m.oracle(c,"passive");for(const u of m.passive)o.query(u);const tr=o.transcript(),T=m.statistic(tr.slice(0,16).map(r=>m.parse(r.z))),B=budgetObject("STANDARD");
  let output,start=performance.now();
  if(m.certificate(T))output={status:"CERTIFIED_INADEQUATE",T:m.str(T),threshold:["16384","1"],witness_coordinates:m.prefix.slice(0,16)};
  else output=fast.scan(tr,B)||{status:"UNRESOLVED",reason:"no_fit"};
  const ms=performance.now()-start,counts=B.snapshot();
  const score=m.score(c,"passive",output,tr,{...counts,method:"EXPLORATORY_FAST_SHARED",wall_time:0,peak_memory_bytes:0,hard_kill:false});
  const prev=old.find(r=>r.case_id===c.id);assert(prev);
  for(const key of ["output_status","primary_recovery_success","correct_issued_commitment","incorrect_issued_commitment","certificate_valid","materializations","candidate_coordinate_evaluations","candidate_feasibility_checks"])assert.deepEqual(score[key],prev[key],c.id+" "+key);
  if(output.status==="COMMIT"){const f=m.feasibility(m.candidate(output.candidate),tr.map(r=>({u:r.u,z:m.parse(r.z)})));assert.deepEqual(output.interval,[m.str(f.lo),m.str(f.hi)]);assert.deepEqual(output.intercept,m.str(f.mid));}
  rows.push({id:c.id,output,counts:{materializations:counts.materializations,candidate_coordinate_evaluations:counts.candidate_coordinate_evaluations,candidate_feasibility_checks:counts.candidate_feasibility_checks},matches_original_record:true});timings.push({id:c.id,fast_scan_ms:ms});
 }
 // Full 16-step active schedules compared against unmodified approved engine on two visible certificate cases.
 // Their T branch skips library search; the control isolates acquisition and exact leverage decisions.
 const active=[];
 for(const c of [cases[4],cases[6]]){
  const oldOracle=m.oracle(c,"active"),B=budgetObject("STANDARD"),a=performance.now(),ref=await engine(lib,w.points,B).run(u=>oldOracle.query(u),"G0","active"),oldMs=performance.now()-a;
  assert.equal(ref.output.status,"CERTIFIED_INADEQUATE","reference control must finish; no cap increase");
  const o=m.oracle(c,"active"),b=performance.now(),tr=[];for(const u of m.prefix)tr.push({u,z:o.query(u)});
  while(tr.length<48){const {u}=fast.choose(tr);tr.push({u,z:o.query(u)})}
  const newMs=performance.now()-b;assert.deepEqual(tr,ref.transcript,"active schedule mismatch");
  active.push({id:c.id,matched_all_48_reads:true,additional:tr.slice(32).map(r=>r.u)});
  timings.push({id:c.id,reference_active_ms:oldMs,fast_active_ms:newMs});
 }
 return {scope:"public arithmetic equivalence; timings not OS-capped or formal benchmark; scorer fixture telemetry not measured",setup_ms,rows,active,timings};
}
if(require.main===module)run().then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={run};
