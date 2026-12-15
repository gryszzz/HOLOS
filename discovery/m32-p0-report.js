"use strict";
// Generate a durable report from actual archived records only, never infer missing counters.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=process.argv[2];if(!root)throw Error("archive root required");
const methods=["G0","OMP","CAGS","HOLOS","LATTICE"],modes=["passive","active"],labels=["G0","SPARSE","BOUNDARY","LARGER","ALIAS"];
const expected=labels.flatMap(l=>[0,1].map(i=>"STANDARD:"+l+":"+i)),arms=[],problems=[];
const {verifyLedger}=require("./m32-p0-budget.js"),historical=require("./M3.2/archive/2026-12-15/optimized-historical-scorer-records.json");
const hash=f=>crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const median=a=>{a=[...a].sort((x,y)=>x-y);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null};
function checkHashes(dir){
 const manifest=path.join(dir,"SHA256SUMS");if(!fs.existsSync(manifest))throw Error("missing hash manifest "+dir);
 const names=new Set();for(const l of fs.readFileSync(manifest,"utf8").trim().split("\n")){const m=l.match(/^([0-9a-f]{64})  (.+)$/);if(!m||m[2].includes("..")||path.isAbsolute(m[2])||hash(path.join(dir,m[2]))!==m[1])throw Error("hash mismatch "+l);if(names.has(m[2]))throw Error("duplicate hash entry");names.add(m[2])}for(const file of ["metadata.json","records.jsonl","summary.json","environment.txt","source-sha256.txt"])if(!names.has(file))throw Error("missing hash for "+file);
}
for(const method of methods)for(const mode of modes){
 const dir=path.join(root,"new","p0-"+method+"-"+mode),name=method+" "+mode;
 try{
  checkHashes(dir);const meta=JSON.parse(fs.readFileSync(path.join(dir,"metadata.json"),"utf8"));
  const records=fs.readFileSync(path.join(dir,"records.jsonl"),"utf8").trim().split("\n").filter(Boolean).map(JSON.parse);
  const ids=records.map(r=>r.record.case_id);
  if(JSON.stringify(ids)!==JSON.stringify(expected))problems.push(name+": incomplete/duplicate case sequence");
  if(meta.method!==method||meta.mode!==mode||!meta.commit||!meta.run_id)problems.push(name+": metadata mismatch");
  for(const r of records){const t=r.telemetry,tag=name+" "+r.record.case_id;
   const prev=historical.arms.find(a=>a.name==="public-smoke ("+method+", "+mode+")")?.records.find(x=>x.case_id===r.record.case_id);
   if(!t.hard_kill){try{verifyLedger(r.trace.reservation_ledger,t,meta.condition);if(JSON.stringify(r.checkpoint_events)!==JSON.stringify(r.trace.reservation_ledger))throw Error("final checkpoint mismatch");if(!t.enforcement||t.enforcement.memory_max!=="2147483648"||t.enforcement.swap_max!=="0"||!/^populated 0$/m.test(t.enforcement.cgroup_events))throw Error("enforcement evidence missing");if(t.arithmetic_counters?.schema!=="m32-p0-source-arithmetic-v2")throw Error("arithmetic schema");if(!prev)throw Error("missing historical record");for(const k of ["output_status","primary_recovery_success","correct_issued_commitment","incorrect_issued_commitment","materializations","candidate_coordinate_evaluations","candidate_feasibility_checks","budget_exhausted"])if(r.record[k]!==prev[k])throw Error("historical outcome/counter mismatch "+k);}catch(e){problems.push(tag+": "+String(e))}}

   if(t.hard_kill||!t.telemetry_complete||!t.ledger_verified||t.terminal_scorer_calls!==1||!t.arithmetic_counters?.by_module_phase||!r.trace?.reservation_ledger)problems.push(name+" "+r.record.case_id+": failed/incomplete execution or accounting");
   if(r.record.incorrect_issued_commitment||r.record.certificate_valid===false||r.record.missed_detectable_inadequacy||r.record.unresolved_reason?.startsWith("invariant:"))problems.push(name+" "+r.record.case_id+": correctness failure");
  }
  arms.push({method,mode,meta,records});
 }catch(e){problems.push(name+": "+String(e))}
}
const same=new Map();for(const a of arms)for(const r of a.records){if(r.transcript.length!==48)continue;const key=a.mode+"|"+r.record.case_id,v=JSON.stringify(r.transcript);if(same.has(key)&&same.get(key)!==v)problems.push("cross-arm transcript mismatch "+key);else same.set(key,v)}
const total=arms.reduce((s,a)=>s+a.records.length,0);const sourceIDs=new Set(arms.map(a=>a.meta.commit+"|"+a.meta.run_id+"|"+a.meta.run_attempt));if(sourceIDs.size!==1)problems.push("mixed source commit/run/attempt");
const text=["# P0 — public exploratory comparison results","","**Closure status: "+(total===100&&!problems.length?"complete recorded smoke ledger; formal feasibility and independent custody still outstanding":"OPEN — incomplete or failed checks")+"**","","Repeated public development cases, not independent discoveries or confirmatory evidence. Two distinct sparse laws are each evaluated under two acquisition modes. Median and maximum are descriptive; no p95 estimate from n=10. Original and optimized historical results remain unchanged. This rerun includes instrumentation overhead; it is not a like-for-like CPU speedup claim.","","| Method | Mode | n | Sparse recovered | Wrong commitments | Exhausted | Hard/incomplete | Median s | Max s |","|---|---|---:|---:|---:|---:|---:|---:|---:|"];
for(const a of arms){const rs=a.records.map(r=>r.record),ts=rs.map(r=>r.wall_time);text.push("| "+[a.method,a.mode,rs.length,rs.filter(r=>r.stratum==="SPARSE"&&r.primary_recovery_success).length+"/"+rs.filter(r=>r.stratum==="SPARSE").length,rs.filter(r=>r.incorrect_issued_commitment).length,rs.filter(r=>r.budget_exhausted).length,a.records.filter(r=>r.telemetry.hard_kill||!r.telemetry.ledger_verified).length,median(ts).toFixed(6),Math.max(...ts).toFixed(6)].join(" | ")+" |")}
text.push("","## Per-case results","","| Method | Mode | Case | Seconds | Status | Exact positive recovery | Candidate evaluations | Exhausted | Reason |","|---|---|---|---:|---|---|---:|---|---|");
for(const a of arms)for(const {record:r} of a.records)text.push("| "+[a.method,a.mode,r.case_id,r.wall_time.toFixed(6),r.output_status,String(r.primary_recovery_success),r.candidate_coordinate_evaluations??"missing",String(r.budget_exhausted),r.unresolved_reason??""].map(x=>String(x).replace(/\|/g,"/")).join(" | ")+" |");
text.push("","## Audit exceptions",...problems.map(p=>"- "+p),...(problems.length?[]:["- No exceptions in the recorded structural/ledger/cross-arm checks."]), "", "## Scope and limitations","","Source-level operation counts cover the investigator mathematical modules (including preprocessing, rational operations, matrix operations and kernel replay); native engine limb costs and host internals are not measured. Terminal scorer runs in a separate process after worker termination, not under independent third-party custody. A hard-killed worker may lack final counters and reservation trace; never impute them. Completed executions are checked against historical outcome and logical-work counters, exact checkpoint ledgers and applied resource settings. Same-case matched transcript check is not an independent mathematical proof of policy correctness. Formal feasibility requires the prospectively approved larger panel, independent audit and complete accounting. Missing historical optimized traces cannot be recovered from terminal logs. All physics experiments are deferred; GRAVITY-01 is inconclusive.","");
fs.writeFileSync(path.join(root,"RESULTS.md"),text.join("\n"));
console.log("M32_P0_REPORT "+JSON.stringify({total,arms:arms.length,problems}));
if(total!==100||problems.length)process.exitCode=1;
