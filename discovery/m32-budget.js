"use strict";
function budgetObject(condition, now=()=>Date.now(), start=now()){
 const cap={HALF:500000,STANDARD:1000000,DOUBLE:2000000}[condition];if(!cap)throw Error("budget condition");
 const limits={wall_seconds:60,peak_memory_bytes:2147483648,reads:48,materializations:cap,candidate_coordinate_evaluations:cap,candidate_feasibility_checks:cap,independent_terminal_scorer_calls:1};
 const counts={reads:0,materializations:0,candidate_coordinate_evaluations:0,candidate_feasibility_checks:0}, exhausted=[];
 const stop=k=>{if(!exhausted.includes(k))exhausted.push(k);const e=Error(k);e.budget=true;throw e};
 function check(){if(now()-start>=60000)stop("wall_seconds")}
 function reserve(delta){check();for(const [k,n] of Object.entries(delta)){if(!(k in counts)||!Number.isSafeInteger(n)||n<0)throw Error("invalid reservation");if(counts[k]+n>limits[k])stop(k)}for(const [k,n] of Object.entries(delta))counts[k]+=n}
 return {limits:Object.freeze(limits),check,reserve,model:(m,fit=false)=>reserve({materializations:1,candidate_coordinate_evaluations:m,candidate_feasibility_checks:fit?1:0}),snapshot:()=>({...counts,budget_exhausted:exhausted.length>0,exhausted_counters:[...exhausted]})};
}
module.exports={budgetObject};
