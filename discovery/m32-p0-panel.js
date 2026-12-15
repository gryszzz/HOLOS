"use strict";
// Public feasibility smoke only. Refuse execution without OS-enforced cgroup v2 memory cap.
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{spawn}=require("node:child_process"),{performance}=require("node:perf_hooks");
const m=require("./m32-public-core.js"),{verifyLedger}=require("./m32-p0-budget.js"),{spawnSync}=require("node:child_process"),crypto=require("node:crypto");
const conditions=["HALF","STANDARD","DOUBLE"],methods=["G0","OMP","CAGS","HOLOS","LATTICE"],modes=["passive","active"],labels=["G0","SPARSE","BOUNDARY","LARGER","ALIAS"];
const LIMIT=2147483648,SECONDS=60;
const fail=m=>{throw Error(m)};
const read=(p,k)=>fs.readFileSync(path.join(p,k),"utf8").trim(),write=(p,k,v)=>fs.writeFileSync(path.join(p,k),String(v));
const exists=p=>fs.existsSync(p);
function cgroup(parent,id){
 const base=fs.realpathSync(parent);
 if(!base.startsWith("/sys/fs/cgroup/")||!exists(path.join(base,"cgroup.controllers")))fail("dedicated cgroup v2 parent required");
 const p=fs.mkdtempSync(path.join(base,"m32-"));
 try{write(p,"memory.max",LIMIT);if(read(p,"memory.max")!==String(LIMIT))fail("memory limit not applied");if(!exists(path.join(p,"memory.swap.max")))fail("swap cap unavailable");write(p,"memory.swap.max",0);if(read(p,"memory.swap.max")!=="0")fail("swap cap not applied");if(!exists(path.join(p,"memory.peak"))||!exists(path.join(p,"cgroup.kill")))fail("memory.peak/cgroup.kill unavailable");return p}
 catch(e){fs.rmdirSync(p);throw e}
}
const kill=p=>{try{write(p,"cgroup.kill",1)}catch(e){}};
const events=p=>Object.fromEntries(read(p,"memory.events").split("\n").map(l=>{const [k,v]=l.split(" ");return [k,Number(v)]}));
const cpuUsage=p=>{try{const l=read(p,"cpu.stat").split("\n").find(x=>x.startsWith("usage_usec "));return l?Number(l.split(" ")[1])/1e6:null}catch{return null}};
async function one(c,method,mode,parent){
 const p=cgroup(parent,c.id),oracle=m.oracle(c,mode);
 let start=performance.now(),result=null,hardKill=false,reason=null,errText="",lastExit=null;const checkpoints=[],checkpointEvents=[];
 try{
  // Attach the shell to the dedicated cgroup BEFORE exec of Node, so Node's initial pages are charged.
  const cmd=[process.execPath,"--expose-internals",path.join(__dirname,"m32-p0-worker.js")];
  if(process.getuid()===0){const uid=process.env.SUDO_UID,gid=process.env.SUDO_GID;if(!uid||!gid||uid==="0")fail("root supervisor needs non-root SUDO_UID/GID");cmd.unshift("setpriv","--reuid",uid,"--regid",gid,"--clear-groups")}
  const child=spawn("/bin/sh",["-c",'printf "%s" "$$" > "$1/cgroup.procs" || exit 71; shift; exec "$@"',"m32",p,...cmd],{stdio:["ignore","ignore","pipe","ipc"],env:{PATH:process.env.PATH,LANG:"C",NODE_ENV:"production"}});
  const timer=setTimeout(()=>{hardKill=true;reason="wall_seconds";kill(p);child.kill("SIGKILL")},SECONDS*1000);
  child.stderr.on("data",d=>{if(errText.length<4000)errText+=String(d).slice(0,4000-errText.length)});
  await new Promise(resolve=>{
   child.on("error",e=>{reason="spawn:"+e.message});
   child.on("message",msg=>{
    if(msg?.type==="query"){
     try{if(result||hardKill)fail("query after completion");const z=oracle.query(msg.u);child.send({type:"response",id:msg.id,z},()=>{})}
     catch(e){reason="oracle_violation:"+e.message;child.send({type:"response",id:msg.id,error:e.message},()=>{})}
    }else if(msg?.type==="checkpoint"){
     try{if(result||hardKill)fail("late checkpoint");if(msg.from!==checkpointEvents.length||!Array.isArray(msg.events)||msg.to!==msg.from+msg.events.length)fail("checkpoint sequence");verifyLedger([...checkpointEvents,...msg.events],msg.budget,c.budget);checkpointEvents.push(...msg.events);checkpoints.push({from:msg.from,to:msg.to,budget:msg.budget,arithmetic:msg.arithmetic,elapsed_ms:msg.elapsed_ms})}catch(e){if(!hardKill)reason="checkpoint:"+e.message}
    }else if(msg?.type==="result"){
     if(result){reason="duplicate result";return}result=msg.result
    }else if(msg?.type==="worker_error")reason=msg.error;
   });
   child.on("spawn",()=>child.send({type:"start",condition:c.budget,method,mode},()=>{}));
   child.on("close",(code,signal)=>{lastExit={code,signal};resolve()})
  });
  clearTimeout(timer);
  const wall=(performance.now()-start)/1000,peak=Number(read(p,"memory.peak")),ev=events(p);
  if(ev.oom_kill>0||ev.oom>0||peak>LIMIT){hardKill=true;reason="memory_limit"}
  if(wall>SECONDS){hardKill=true;reason=reason||"wall_seconds"}
  const enforcement={memory_max:read(p,"memory.max"),swap_max:read(p,"memory.swap.max"),cgroup_events:read(p,"cgroup.events"),worker_exit:lastExit};
  if(!/^populated 0$/m.test(enforcement.cgroup_events)){kill(p);reason=reason||"descendant_process_remaining";hardKill=true}
  if(lastExit.code!==0)reason=reason||("worker_exit:"+JSON.stringify(lastExit));
  if(!result)reason=reason||"missing_result";
  const transcript=oracle.transcript(),reported=result?.telemetry||{};
  const output=(!hardKill&&!reason&&result)?result.output:{status:"UNRESOLVED",reason:reason||"resource_failure"};
  const telemetry={...reported,method,wall_time:wall,peak_memory_bytes:peak,cpu_time:cpuUsage(p)??reported.cpu_time??null,hard_kill:hardKill||!!reason,budget_exhausted:hardKill||reported.budget_exhausted===true,exhausted_counters:[...new Set([...(reported.exhausted_counters||[]),...(hardKill?[reason]:[])])],worker_exit:lastExit,stderr:errText,memory_events:ev,telemetry_complete:!!result&&JSON.stringify(result.transcript)===JSON.stringify(transcript)};
  if(!telemetry.telemetry_complete)telemetry.hard_kill=true;
  if(result){try{verifyLedger(result.trace.reservation_ledger,reported,c.budget);if(!reported.arithmetic_counters?.by_module_phase||!Object.keys(reported.arithmetic_counters.by_module_phase).length)throw Error("missing source arithmetic counts");if(JSON.stringify(checkpointEvents)!==JSON.stringify(result.trace.reservation_ledger))throw Error("checkpoint/final ledger mismatch");telemetry.ledger_verified=true}catch(e){telemetry.hard_kill=true;telemetry.ledger_verified=false;telemetry.audit_error=String(e)}}
  // No scorer call until worker exit and immutable output. Scorer result never sent to worker.
  telemetry.enforcement=enforcement;telemetry.checkpoint_count=checkpoints.length;telemetry.partial_counts_only=!result;
  const freeze=JSON.parse(JSON.stringify(telemetry.hard_kill?{status:"UNRESOLVED",reason:telemetry.audit_error||reason||"invalid_or_incomplete_execution"}:output)),scorerStart=performance.now();
  const scored=spawnSync(process.execPath,[path.join(__dirname,"m32-p0-scorer.js")],{input:JSON.stringify({case_id:c.id,mode,output:freeze,transcript,telemetry}),encoding:"utf8",timeout:60000,maxBuffer:8*1024*1024});if(scored.status!==0||scored.error)throw Error("terminal scorer failure "+scored.stderr);const record=JSON.parse(scored.stdout);telemetry.terminal_scorer_calls=1;
  record.scorer_time=(performance.now()-scorerStart)/1000;
  return {record,output:freeze,telemetry,trace:result?.trace??null,checkpoints,checkpoint_events:checkpointEvents,transcript}
 } finally{kill(p);fs.rmdirSync(p)}
}
function summarize(records){
 const out=[];for(const method of methods)for(const mode of modes){
  const rows=records.filter(r=>r.record.method===method&&r.record.acquisition_mode===mode),rs=rows.map(r=>r.record),pos=rs.filter(r=>r.primary_recovery_success!==null),unseen=pos.filter(r=>r.stratum==="SPARSE"),times=rs.map(r=>r.wall_time).sort((a,b)=>a-b);
  if(!rows.length)continue;
  out.push({method,mode,n:rows.length,represented_n:pos.length,represented_correct:pos.filter(r=>r.primary_recovery_success).length,unseen_n:unseen.length,unseen_correct:unseen.filter(r=>r.primary_recovery_success).length,correct_commitments:rs.filter(r=>r.correct_issued_commitment).length,wrong_commitments:rs.filter(r=>r.incorrect_issued_commitment).length,valid_certificates:rs.filter(r=>r.certificate_valid).length,missed_certificates:rs.filter(r=>r.missed_detectable_inadequacy).length,median_seconds:(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2,max_seconds:Math.max(...times),individual_seconds:rs.map(r=>({case_id:r.case_id,seconds:r.wall_time})),max_memory_bytes:Math.max(...rs.map(r=>r.peak_memory_bytes)),candidate_evaluations_sum:rs.every(r=>r.candidate_coordinate_evaluations!==null)?rs.reduce((s,r)=>s+r.candidate_coordinate_evaluations,0):null,exhausted:rs.filter(r=>r.budget_exhausted).length,hard_failures:rows.filter(r=>r.telemetry.hard_kill).length})
 }return out
}
async function main(){
 const parent=process.env.M32_CGROUP_PARENT,dir=process.env.M32_OUTPUT,method=process.env.M32_METHOD,mode=process.env.M32_MODE;
 if(!parent||!dir||!methods.includes(method)||!modes.includes(mode))fail("Set M32_CGROUP_PARENT, M32_OUTPUT, M32_METHOD, M32_MODE; no unbounded fallback");
 fs.mkdirSync(dir,{recursive:true});if(fs.existsSync(path.join(dir,"records.jsonl")))fail("refuse to overwrite existing trace");
 // Fixed visible smoke seed only; two per stratum, independent case streams. No production hidden mode.
 const seed="00".repeat(32),condition="STANDARD",cases=labels.flatMap(l=>[0,1].map(i=>m.publicCase(seed,condition,l,i))),manifest=m.manifest(cases),records=[];
 const metadata={seed,condition,method,mode,machine:{platform:os.platform(),release:os.release(),cpu:os.cpus()[0]?.model,logical_cpus:os.cpus().length,node:process.version,total_memory:os.totalmem()},manifest,limits:{wall_seconds:SECONDS,memory_bytes:LIMIT},scope:"P0 instrumented exploratory rerun; not formal feasibility or approved arm",commit:process.env.M32_COMMIT||null,run_id:process.env.M32_RUN_ID||null,run_attempt:process.env.M32_RUN_ATTEMPT||null};
 fs.writeFileSync(path.join(dir,"metadata.json"),JSON.stringify(metadata,null,2)+"\n");
 for(const c of cases){const r=await one(c,method,mode,parent);records.push(r);fs.appendFileSync(path.join(dir,"records.jsonl"),JSON.stringify(r)+"\n");console.log("M32_P0_CASE "+JSON.stringify({...r.record,arithmetic_counters:undefined,ledger_verified:r.telemetry.ledger_verified??null,terminal_scorer_calls:r.telemetry.terminal_scorer_calls}))}
 const summary=summarize(records);fs.writeFileSync(path.join(dir,"summary.json"),JSON.stringify(summary,null,2)+"\n");console.log("M32_P0_SUMMARY "+JSON.stringify(summary));
 if(records.some(r=>r.telemetry.hard_kill||!r.telemetry.telemetry_complete||!r.telemetry.ledger_verified||r.record.incorrect_issued_commitment||r.record.certificate_valid===false||r.record.missed_detectable_inadequacy||r.record.unresolved_reason?.startsWith("invariant:")))process.exitCode=1
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={one,summarize};
