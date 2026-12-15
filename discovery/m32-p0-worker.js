"use strict";
// Investigator subprocess: receives only method, budget, acquisition mode and queried responses.
const start=process.hrtime.bigint();
const now=()=>Number(process.hrtime.bigint()/1000000n);
const {auditedBudget}=require("./m32-p0-budget.js");
const audit=require("./m32-p0-instrument.js");audit.install();
const {engine}=require("./m32-exploratory-engine.js");
const lib=require("./m31-representation-policy.js").library();
const off=require("./m32-exact-kernel-witness.json").points;
let pending=null,started=false,seq=0;
process.on("message",async m=>{
 if(m.type==="response"){
  if(!pending||pending.id!==m.id){process.exitCode=2;process.disconnect();return}
  const p=pending;pending=null;m.error?p.reject(Error(m.error)):p.resolve(m.z);return
 }
 if(m.type!=="start"||started)return;
 started=true;
 const B=auditedBudget(m.condition,now,Number(start/1000000n));let sent=0,last=now();
 // Send completed reservation batches plus measured counters, not inferred final totals.
 function checkpoint(force=false){if(!force&&now()-last<1000)return;last=now();const end=B.events.length;if(end===sent&&!force)return;process.send({type:"checkpoint",from:sent,to:end,events:B.events.slice(sent,end),budget:B.snapshot(),arithmetic:audit.snapshot(),elapsed_ms:now()-Number(start/1000000n)});sent=end}
 const reserve=B.reserve,check=B.check;
 B.reserve=d=>{try{return reserve(d)}finally{if((B.events.length&255)===0)checkpoint()}};
 B.model=(m,fit=false)=>B.reserve({materializations:1,candidate_coordinate_evaluations:m,candidate_feasibility_checks:fit?1:0});
 B.check=()=>{try{return check()}finally{if(now()-last>=1000)checkpoint()}};

 const query=u=>new Promise((resolve,reject)=>{if(pending)throw Error("concurrent query");pending={id:++seq,resolve,reject};process.send({type:"query",id:seq,u})});
 try{
  const result=await engine(lib,off,B,now).run(query,m.method,m.mode);
  checkpoint(true);
  result.telemetry.legacy_arithmetic_counters=result.telemetry.arithmetic_counters;
  result.telemetry.arithmetic_counters=audit.snapshot();result.telemetry.arithmetic_coverage=result.telemetry.arithmetic_counters.coverage;
  result.trace.reservation_ledger=B.events;
  const cpu=process.cpuUsage();result.telemetry.cpu_time=(cpu.user+cpu.system)/1e6;
  result.telemetry.worker_peak_rss_bytes=process.resourceUsage().maxRSS*1024;
  process.send({type:"result",result},err=>{if(err)process.exitCode=2;process.disconnect()});
 }catch(e){process.send({type:"worker_error",error:String(e)},()=>{process.exitCode=2;process.disconnect()})}
});
