"use strict";
// Deterministic public recovery controls; no hidden case generation.
const assert=require("node:assert/strict"),m=require("./m32-public-core.js"),{budgetObject}=require("./m32-budget.js"),{engine}=require("./m32-recovery.js");
const lib=require("./m31-representation-policy.js").library(),off=require("./m32-exact-kernel-witness.json").points;
async function run(){
 const tests=[];
 const b=budgetObject("STANDARD",()=>0);b.model(48,true);b.reserve({candidate_coordinate_evaluations:999952});
 assert.throws(()=>b.model(48,true));assert.equal(b.snapshot().materializations,1);assert.equal(b.snapshot().candidate_coordinate_evaluations,1000000);assert(b.snapshot().budget_exhausted);tests.push("atomic budget reservation");
 const r=budgetObject("HALF",()=>0);r.reserve({reads:48});assert.throws(()=>r.reserve({reads:1}));assert.equal(r.snapshot().reads,48);
 let now=0;const t=budgetObject("DOUBLE",()=>now);now=60000;assert.throws(()=>t.check());tests.push("oracle and wall counter boundary");
 const a=engine(lib,off,budgetObject("STANDARD",()=>0));assert.equal(a.quant([0n,1n]),-1);assert.equal(a.quant([3n,2n]),1);assert.equal(a.quant([-3n,2n]),-2);assert.equal(a.round([-3n,2n]),-2n);
 const sol=a.solve([[[2n,1n],[1n,1n]],[[1n,1n],[3n,1n]]],[[5n,1n],[5n,1n]]);assert.deepEqual(sol,[[2n,1n],[1n,1n]]);
 assert.equal(a.solve([[[1n,1n],[1n,1n]],[[1n,1n],[1n,1n]]],[[1n,1n],[1n,1n]]),null);
 const ranking=a.rank([[[1n,1n],[-1n,1n]],[[2n,1n],[-2n,1n]],[[0n,1n],[0n,1n]]],[[1n,1n],[-1n,1n]]);assert.deepEqual(ranking.map(x=>x.j),[0,1,2]);tests.push("exact LS, rank ties and rounding");
 const make=(label,draw)=>({...m.makeShape(label,draw),id:"recovery-fixture",budget:"STANDARD",intercept:m.R(0),noise:m.grid.map(()=>m.R(0))});
 const c=make("BOUNDARY",()=>0);
 for(const method of ["G0","OMP","CAGS","HOLOS"]){const o=m.oracle(c,"passive"),B=budgetObject("STANDARD",()=>0);const result=await engine(lib,off,B).run(u=>o.query(u),method,"passive");assert.equal(result.output.status,"CERTIFIED_INADEQUATE");assert.equal(result.telemetry.reads,48);assert.equal(result.telemetry.materializations,0);assert.equal(result.output.T.join("/"),"-4100096/125")}
 tests.push("all methods share exact T and 48-read schedule");
 // Public deterministic small-library search fixtures exercise actual search paths.
 // Full G0 scan and full library accounting are exercised in the public panel, not replaced there.
 const support=m.D.flatMap(([i,j],k)=>j===0&&i<=6?[k]:[]),g={kind:"sparse",terms:support.map(k=>[k,1])},f=m.candidate(g);
 const p={label:"SPARSE",id:"pure-x-fixture",budget:"STANDARD",g,represented:f,f,intercept:m.R(0),noise:m.grid.map(()=>m.R(0))};m.admit(p);
 const o=m.oracle(p,"passive"),B=budgetObject("STANDARD",()=>0),h=await engine([],off,B).run(u=>o.query(u),"HOLOS","passive");assert.equal(h.output.status,"COMMIT");assert.deepEqual(h.output.candidate,g);assert.equal(h.trace.holos_nodes,1);assert.equal(h.telemetry.candidate_coordinate_evaluations,48);tests.push("HOLOS exact axis elimination and root accounting (isolated branch)");
 // OMP tiny target: lexical first y column, nonzero slope. Exercise all six prefix sweeps.
 const target={kind:"sparse",terms:[[0,1]]},q=m.candidate(target),v={...p,g:target,represented:q,f:q};
 const oo=m.oracle(v,"passive"),ob=budgetObject("STANDARD",()=>0),op=await engine([],off,ob).run(u=>oo.query(u),"OMP","passive");assert.equal(op.output.status,"COMMIT");assert.deepEqual(op.output.candidate,target);assert.deepEqual(op.trace.omp_prefixes.map(x=>x.assignments),[4,16,64,256,1024,4096]);tests.push("OMP prefix enumeration and continuous residual (isolated branch)");
 const co=m.oracle(v,"passive"),cb=budgetObject("STANDARD",()=>0),cg=await engine([],off,cb).run(u=>co.query(u),"CAGS","passive");assert.equal(cg.output.status,"COMMIT");assert.deepEqual(cg.output.candidate,target);assert(cg.trace.cags_sweeps>=2);tests.push("CAGS discrete improving sweep (isolated branch)");
 return {recoveryTests:tests.length,tests,isolatedBranchEvaluations:{OMP:op.telemetry.candidate_coordinate_evaluations,CAGS:cg.telemetry.candidate_coordinate_evaluations,HOLOS:h.telemetry.candidate_coordinate_evaluations}};
}
if(require.main===module)run().then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={run};
