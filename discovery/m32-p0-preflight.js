"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),m=require("./m32-public-core.js"),{one}=require("./m32-p0-panel.js"),{auditedBudget,verifyLedger}=require("./m32-p0-budget.js"),audit=require("./m32-p0-instrument.js");
async function main(){
 const p=process.env.M32_OUTPUT,parent=process.env.M32_CGROUP_PARENT;if(!p||!parent)throw Error("preflight path/cgroup required");fs.mkdirSync(p,{recursive:true});
 // Instrumentation syntax and exact semantics on a small control, including a postfix BigInt update.
 const module={exports:{}},src='"use strict";\nlet x=4n;const q=x++;const a=[3n];a[0]*=x;module.exports={q:String(q),x:String(x),y:String(a[0]),z:String(2n**8n),eq:a[0]===15n};';
 new Function("require","module",audit.transform(src,"probe.js"))(require,module);
 assert.deepEqual(module.exports,{q:"4",x:"5",y:"15",z:"256",eq:true});
 const snap=audit.snapshot(),ops=snap.by_module_phase["probe.js|initialization"];assert.equal(ops.bigint["++"],1);assert.equal(ops.bigint["*"],1);assert.equal(ops.bigint["**"],1);assert.equal(ops.bigint["==="],1);assert.equal(ops.peak_bigint_bits,9);
 // Frozen budget checks; rejected atomic reservation must leave every counter unchanged.
 let now=0;const b=auditedBudget("STANDARD",()=>now,0);b.reserve({materializations:1,candidate_coordinate_evaluations:1000000});
 assert.throws(()=>b.reserve({materializations:1,candidate_coordinate_evaluations:1}),e=>e.budget===true);
 assert.equal(b.snapshot().materializations,1);now=60000;assert.throws(()=>b.check(),e=>e.budget===true);verifyLedger(b.events,b.snapshot(),"STANDARD");
 // Real capped public fixture, not part of the ten-arm panel.
 const c=m.publicCase("00".repeat(32),"STANDARD","SPARSE",0),r=await one(c,"LATTICE","active",parent);
 fs.writeFileSync(p+"/preflight-record.json",JSON.stringify(r,null,2)+"\n");
 assert(r.record.primary_recovery_success&&r.record.coefficient_match&&r.record.value_match);
 assert.equal(r.record.candidate_coordinate_evaluations,448368);
 assert.equal(r.telemetry.terminal_scorer_calls,1);assert(r.telemetry.ledger_verified);assert(!r.telemetry.hard_kill);assert.equal(r.transcript.length,48);
 const phases=r.telemetry.arithmetic_counters.by_module_phase;
 for(const n of ["m31-representation-policy.js","m32-exploratory-engine.js","m32-exploratory-fast-shared.js","m32-exact-kernel.js","m32-exploratory-lattice-capped.js"])assert(Object.keys(phases).some(k=>k.startsWith(n+"|")),"missing "+n);
 assert(Object.values(phases).some(x=>x.peak_bigint_bits>64));
 // Predeclared controls target the two affected methods, compare historical score and logical work.
 const historical=require("./M3.2/archive/2026-12-15/optimized-historical-scorer-records.json"),regressions=[];
 for(const [method,mode,index] of [["OMP","passive",0],["CAGS","active",1]]){
  const c=m.publicCase("00".repeat(32),"STANDARD","SPARSE",index),v=await one(c,method,mode,parent);
  fs.writeFileSync(p+"/preflight-"+method+".json",JSON.stringify(v,null,2)+"\n");
  const prev=historical.arms.find(a=>a.name==="public-smoke ("+method+", "+mode+")").records.find(x=>x.case_id===c.id);
  assert(prev);assert(!v.telemetry.hard_kill);assert(v.telemetry.ledger_verified);assert(v.checkpoints.length>0);
  for(const k of ["output_status","primary_recovery_success","correct_issued_commitment","incorrect_issued_commitment","materializations","candidate_coordinate_evaluations","candidate_feasibility_checks","budget_exhausted"])assert.deepEqual(v.record[k],prev[k],method+" "+k);
  regressions.push({method,mode,case_id:c.id,matched_historical_outcome:true,wall_seconds:v.record.wall_time,candidate_coordinate_evaluations:v.record.candidate_coordinate_evaluations});
 }
 const proof={regressions,scope:"preflight only, not comparative evidence",checks:["instrumentation semantics and operator counts","atomic budget failure and timeout guard","real cgroup-capped investigator","separate terminal scorer","all five investigator arithmetic modules","complete 48-read transcript","ledger replay"],case_id:r.record.case_id,wall_time:r.record.wall_time,peak_memory_bytes:r.record.peak_memory_bytes,commit:process.env.M32_COMMIT||null};
 fs.writeFileSync(p+"/preflight.json",JSON.stringify(proof,null,2)+"\n");console.log("M32_P0_PREFLIGHT "+JSON.stringify(proof));
}
main().catch(e=>{console.error(e);process.exitCode=1});
