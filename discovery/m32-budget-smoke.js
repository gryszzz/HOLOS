"use strict";
function testBudget(make){
 let n=0;function check(v,m){if(!v)throw Error(m);n++;}function rejects(fn,m){let failed=false;try{fn();}catch{failed=true;}check(failed,m);}
 for(const label of ["HALF","STANDARD","DOUBLE"]){
 const b=make(label),points=Array.from({length:49},(_,i)=>[Math.floor(i/17)-8,i%17-8]);
 rejects(()=>b.terminalScore(),"score before freeze");
 for(const u of points.slice(0,48))b.read(u,()=>0);
 rejects(()=>b.read(points[0],()=>0),"duplicate denied");
 check(b.snapshot().counts.oracle_reads===48,"read count");
 const cap=b.snapshot().limits.candidate_coordinate_evaluations;
 for(let i=0;i<Math.floor(cap/48);i++)b.evaluation(48,true);
 if(cap%48)b.evaluation(cap%48,false);
 check(b.snapshot().counts.candidate_coordinate_evaluations===cap,"exact cap allowed");
 const before=b.snapshot().counts;rejects(()=>b.evaluation(1,true),"one over cap");
 check(JSON.stringify(before)===JSON.stringify(b.snapshot().counts),"atomic reservation");
 rejects(()=>b.feasibility(),"sticky exhaustion");b.freeze();rejects(()=>b.read(points[48],()=>0),"freeze");
 check(b.terminalScore().terminal_scorer_calls===1,"one scorer");rejects(()=>b.terminalScore(),"second scorer denied");
 const c=make(label);for(const u of points.slice(0,48))c.read(u,()=>0);rejects(()=>c.read(points[48],()=>0),"49th read");check(c.snapshot().exhausted[0]==="oracle_reads","binding cap");
 const d=make(label);d.read([0,0],()=>0);d.evaluation(1,true);d.evaluation(1,true);d.predictionPass(1);d.feasibility();d.note("additions",3);d.note("peak_operand_bits",32);d.note("peak_operand_bits",8);
 const s=d.snapshot();check(s.counts.candidate_materializations===2&&s.counts.candidate_coordinate_evaluations===3&&s.counts.candidate_feasibility_checks===3,"duplicate and extra passes charged");check(s.arithmetic.additions===3&&s.arithmetic.peak_operand_bits===32,"arithmetic counts");
 }
 return n;
}
console.log("M3.2 logical budget assertions passed: "+testBudget(require("./m32-budget.js").makeBudget));
