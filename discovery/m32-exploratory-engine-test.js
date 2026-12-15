"use strict";
// Public diagnostic fixture, not OS resource evidence or an approved-arm replacement.
const assert=require("node:assert/strict"),m=require("./m32-public-core.js"),w=require("./m32-exact-kernel-witness.json"),lib=require("./m31-representation-policy.js").library(),{budgetObject}=require("./m32-budget.js"),{engine}=require("./m32-exploratory-engine.js");
async function run(){
 const exponents=[[1,0],[2,0],[0,1],[1,1],[2,3],[5,7]],terms=m.D.flatMap(([i,j],k)=>exponents.some(a=>a[0]===i&&a[1]===j)?[[k,k%2?2:-1]]:[]),g={kind:"sparse",terms},f=m.candidate(g);
 const c={label:"SPARSE",id:"public-mixed-six-term-fixture",budget:"STANDARD",g,represented:f,f,intercept:m.R(1,10),noise:m.grid.map((u,i)=>m.R(i%2?1:-1,10))};m.admit(c);
 const rows=[];
 for(const mode of ["passive","active"]){
  const o=m.oracle(c,mode),b=budgetObject("STANDARD"),r=await engine(lib,w.points,b).run(u=>o.query(u),"LATTICE",mode);
  const score=m.score(c,mode,r.output,r.transcript,{...r.telemetry,method:"LATTICE",wall_time:0,peak_memory_bytes:0,hard_kill:false});
  assert(score.primary_recovery_success&&score.support_match&&score.coefficient_match&&score.value_match);
  assert.equal(r.telemetry.candidate_coordinate_evaluations,448368);assert.equal(r.telemetry.materializations,9341);assert.equal(r.telemetry.candidate_feasibility_checks,9340);
  assert.equal(r.trace.lattice_work.nearest_plane_steps,62);assert(!r.telemetry.budget_exhausted);
  rows.push({mode,output:r.output,candidate_coordinate_evaluations:r.telemetry.candidate_coordinate_evaluations,phase_ms:r.telemetry.phase_ms});
 }
 return {scope:"synthetic telemetry only for correctness scoring; not feasibility",rows};
}
if(require.main===module)run().then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={run};
