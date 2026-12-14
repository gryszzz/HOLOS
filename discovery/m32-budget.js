"use strict";
// Logical accounting only. OS wall/RSS enforcement is a separate supervisor.
function makeBudget(label){
 const cap={HALF:500000,STANDARD:1000000,DOUBLE:2000000}[label];if(!cap)throw Error("unknown budget");
 const limits=Object.freeze({oracle_reads:48,candidate_materializations:cap,candidate_coordinate_evaluations:cap,candidate_feasibility_checks:cap});
 const counts=Object.fromEntries(Object.keys(limits).map(k=>[k,0]));
 const arithmetic=Object.fromEntries(["additions","subtractions","multiplications","divisions","comparisons","gcd_reductions","pivot_operations","row_operations","feature_evaluations","correlation_computations","pruning_operations","peak_operand_bits"].map(k=>[k,0]));
 const seen=new Set();let exhausted=[],frozen=false,scored=false;
 const snapshot=()=>({label,limits:{...limits},counts:{...counts},arithmetic:{...arithmetic},exhausted:[...exhausted],frozen,terminal_scorer_calls:Number(scored)});
 function live(){if(frozen)throw Error("output frozen");if(exhausted.length)throw Object.assign(Error("budget exhausted"),{code:"BUDGET_EXHAUSTED",counters:[...exhausted]});}
 function reserve(delta){live();for(const [k,n] of Object.entries(delta))if(!Object.hasOwn(counts,k)||!Number.isSafeInteger(n)||n<0)throw Error("invalid reservation");const blocked=Object.keys(limits).filter(k=>(delta[k]||0)>limits[k]-counts[k]);if(blocked.length){exhausted=blocked;live();}for(const [k,n] of Object.entries(delta))counts[k]+=n;}
 function read(u,query){live();if(!Array.isArray(u)||u.length!==2||!u.every(v=>Number.isInteger(v)&&v>=-8&&v<=8)||seen.has(String(u)))throw Error("illegal oracle coordinate");reserve({oracle_reads:1});seen.add(String(u));return query([...u]);}
 function evaluation(rows,full=false){if(typeof full!=="boolean")throw Error("invalid feasibility flag");if(!Number.isSafeInteger(rows)||rows<1||rows!==counts.oracle_reads)throw Error("invalid prediction length");reserve({candidate_materializations:1,candidate_coordinate_evaluations:rows,candidate_feasibility_checks:Number(full)});}
 function predictionPass(rows){if(!Number.isSafeInteger(rows)||rows<1||rows!==counts.oracle_reads)throw Error("invalid prediction length");reserve({candidate_coordinate_evaluations:rows});}
 function feasibility(){reserve({candidate_feasibility_checks:1});}
 function note(kind,n=1){live();if(!Object.hasOwn(arithmetic,kind)||!Number.isSafeInteger(n)||n<0)throw Error("invalid arithmetic count");const v=kind==="peak_operand_bits"?Math.max(arithmetic[kind],n):arithmetic[kind]+n;if(!Number.isSafeInteger(v))throw Error("arithmetic counter overflow");arithmetic[kind]=v;}
 function freeze(){if(frozen)throw Error("already frozen");frozen=true;return snapshot();}
 function terminalScore(){if(!frozen||scored)throw Error("terminal scorer requires a frozen output and is single-use");scored=true;return snapshot();}
 // Supervisor must own this object across the process boundary; never trust
 // a contestant's self-reported counters as an external enforcement mechanism.
 return Object.freeze({read,evaluation,predictionPass,feasibility,note,snapshot,freeze,terminalScore});
}
module.exports={makeBudget};
