"use strict";
// Delegate every reservation to the frozen cap object and retain the full request ledger.
const {budgetObject}=require("./m32-budget.js");
function auditedBudget(condition,now,start){
 const b=budgetObject(condition,now,start),events=[];
 const reserve=delta=>{const d={...delta};try{b.reserve(d);events.push({delta:d,accepted:true})}catch(e){events.push({delta:d,accepted:false,reason:String(e.message)});throw e}};
 const check=()=>{try{b.check()}catch(e){events.push({delta:{},accepted:false,reason:String(e.message)});throw e}};
 return {...b,check,reserve,model:(m,fit=false)=>reserve({materializations:1,candidate_coordinate_evaluations:m,candidate_feasibility_checks:fit?1:0}),events};
}
function verifyLedger(events,t,condition){
 const cap={HALF:500000,STANDARD:1000000,DOUBLE:2000000}[condition],lim={reads:48,materializations:cap,candidate_coordinate_evaluations:cap,candidate_feasibility_checks:cap},s={reads:0,materializations:0,candidate_coordinate_evaluations:0,candidate_feasibility_checks:0};
 if(!Array.isArray(events))throw Error("missing ledger");
 for(const e of events){if(typeof e.accepted!=="boolean"||!e.delta||Object.entries(e.delta).some(([k,v])=>!(k in s)||!Number.isSafeInteger(v)||v<0))throw Error("invalid reservation");
  if(e.accepted){for(const [k,v] of Object.entries(e.delta)){s[k]+=v;if(s[k]>lim[k])throw Error("accepted over-cap reservation")}}
  else if(!["wall_seconds",...Object.keys(s)].includes(e.reason)||!t.exhausted_counters.includes(e.reason)||(e.reason!=="wall_seconds"&&s[e.reason]+(e.delta[e.reason]||0)<=lim[e.reason]))throw Error("invalid rejection");
 }
 for(const k of Object.keys(s))if(s[k]!==t[k])throw Error("ledger mismatch "+k);
 return s
}
module.exports={auditedBudget,verifyLedger};
