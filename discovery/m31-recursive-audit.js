"use strict";
function hardCases(){
 const seed=72918341;let s=seed;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};
 const pick=a=>a[Math.floor(rand()*a.length)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
 const grammar=[[1,0,0,0,0,0],[1,1,0,0,0,0],[1,2,0,0,0,0],[2,0,0,0,0,0]],phi=([x,y])=>[x,y,x*x,x*y,y*y,y*y*y];
 const rows=[];
 for(const type of ["nonlocal-full","nonlocal-weak","boundary-weak"])for(let i=0;i<120;i++){
  const law=[1,pick([-4,4]),0,0,0,0];
  if(type!=="boundary-weak")law[pick([3,4])]=pick([-3,3]);
  const q=2*rand()-1,bound=.22;
  const measure=u=>({u,y:q+law.reduce((v,x,i)=>v+x*phi(u)[i],0)+bound*(2*rand()-1)});
  const initial=[[-2,0],[-1,0],[0,0],[1,0],[2,0],[.5,0]].map(measure);
  const full=[[0,2],[0,-2],[0,1],[0,-1],[2,2],[-2,2],[2,-2],[-2,-2],[1,1],[-1,-1],[2,0],[-2,0]];
  const weak=[[0,.125],[0,-.125],[0,.25],[0,-.25],[.5,.25],[-.5,.25],[.5,-.25],[-.5,-.25],[1,.125],[-1,-.125],[2,0],[-2,0]];
  const holdFull=[[1,3],[-1,-3],[3,1],[-3,1]],holdWeak=[[.5,.375],[-.5,-.375],[1,.25],[-1,.25]];
  const menu=shuffle((type==="nonlocal-full"?full:weak).map(u=>({u,cost:1}))).map((a,k)=>({...a,id:"a"+k}));
  const hold=shuffle((type==="nonlocal-full"?holdFull:holdWeak).map(u=>({u,cost:1}))).map((a,k)=>({...a,id:"v"+k}));
  rows.push({packet:{grammar,bound,initial,menu,hold,budget:3,proposalCap:4},truth:{type,law,q,future:[...menu,...hold].map(a=>({id:a.id,...measure(a.u)}))}});
 }
 shuffle(rows);return {seed,rows:rows.map((z,i)=>({packet:{id:"h"+String(i).padStart(4,"0"),...z.packet},truth:{id:"h"+String(i).padStart(4,"0"),...z.truth}}))};
}
function recursiveAudit(e,hardCases,st,rg,investigate,choose,generate){
 const {rows}=e.generateChallenge(),dict=e.makeDictionary(),key=l=>l.join(","),keys=new Set(dict.map(key)),assert=(x,m)=>{if(!x)throw Error(m)},round=x=>Number(x.toFixed(9));
 const sweep=[],traceByMode={},partition={};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const mode of ["active","random"]){
  const discoveryLedger=new Map(),previous=new Map();traceByMode[mode]={};
  for(const n of [0,1,2,3,4]){
   const s={mode,limit:n,attempts:0,correctUnique:0,wrongUnique:0,ambiguousExtension:0,rejectedExtension:0,discoveryReads:0,validationReads:0,wrongByType:{},wrongIds:[]};
   for(const {packet:p,truth:t} of rows){
    const o=e.proposeAndTest(p,id=>{const obs=t.future.find(x=>x.id===id);assert(obs,"unavailable reading");return obs;},dict,mode,n);
    const d=o.trace.filter(x=>x.phase==="discovery"),v=o.trace.filter(x=>x.phase==="validation");
    assert(v.length<=n&&new Set(o.trace.map(x=>x.id)).size===o.trace.length,"validation budget");
    if(n===0)discoveryLedger.set(p.id,{d,proposals:o.proposals});else assert(same(discoveryLedger.get(p.id),{d,proposals:o.proposals}),"discovery changed");
    if(n>0){const prev=previous.get(p.id);assert(same(prev.trace,o.trace.slice(0,prev.trace.length)),"validation prefix changed");assert(o.final.every(l=>prev.final.some(x=>key(x)===key(l))),"new feasible law");}
    previous.set(p.id,o);
    assert(!keys.has(key(t.law))||o.final.some(x=>key(x)===key(t.law)),"represented truth lost");
    s.discoveryReads+=d.length;s.validationReads+=v.length;
    if(!o.extensionAttempted)continue;
    s.attempts++;if(o.final.length===0)s.rejectedExtension++;else if(o.final.length>1)s.ambiguousExtension++;else if(key(o.final[0])===key(t.law))s.correctUnique++;else{s.wrongUnique++;s.wrongByType[t.type]=(s.wrongByType[t.type]||0)+1;s.wrongIds.push(p.id);}
    if(n===1){const z=partition[t.type]||(partition[t.type]={active:0,random:0});z[mode]+=+(o.final.length===1&&key(o.final[0])!==key(t.law));}
   }
   assert(s.attempts===s.correctUnique+s.wrongUnique+s.ambiguousExtension+s.rejectedExtension,"outcome partition");
   s.totalReads=s.discoveryReads+s.validationReads;s.uniquePrecision=s.correctUnique+s.wrongUnique?round(s.correctUnique/(s.correctUnique+s.wrongUnique)):null;
   sweep.push(s);
  }
 }
 assert(sweep.find(s=>s.mode==="active"&&s.limit===1).wrongUnique===26&&sweep.find(s=>s.mode==="random"&&s.limit===1).wrongUnique===8,"historical numbers");
 assert(sweep.filter(s=>s.limit===3).every(s=>s.wrongUnique===0&&s.correctUnique===360),"three-read result");
 const hard=hardCases(),hardResults={};
 for(const {packet:p,truth:t} of hard.rows)for(const mode of ["active","random"]){
  assert(keys.has(key(t.law))&&!p.grammar.some(l=>key(l)===key(t.law)),"hard representability");
  const k=t.type+"/"+mode,s=hardResults[k]||(hardResults[k]={cases:0,attempted:0,correct:0,wrong:0,unresolved:0,refuted:0,reads:0,poolSum:0,truthRetained:0,stops:{}});
  const o=e.proposeAndTest(p,id=>t.future.find(x=>x.id===id),dict,mode);
  const retained=o.final.some(l=>key(l)===key(t.law));assert(retained,"hard represented truth lost");
  s.cases++;s.attempted+=+o.extensionAttempted;s.correct+=+(o.extensionAttempted&&o.final.length===1&&retained);s.wrong+=+(o.extensionAttempted&&o.final.length===1&&!retained);s.refuted+=+(o.oldRemaining===0);s.unresolved+=+(!o.extensionAttempted||o.final.length!==1);s.reads+=o.trace.length;s.poolSum+=o.final.length;s.truthRetained+=+retained;s.stops[o.stop]=(s.stops[o.stop]||0)+1;
 }
 const penalties=[0,.25,1,2,3,5,10,25,100],a=st.audit(rg.createCases,rg.chooseRegime,rg.reference,investigate,choose,generate,penalties,true);
 const classify=z=>z.regret<1e-8?"optimal":z.policyCommit>z.oracleCommit+1e-8?"over":z.policyCommit<z.oracleCommit-1e-8?"under":"equal";
 const stable={optimal:0,over:0,under:0,equal:0,changed:0},transition={};
 for(const t of a.detail){
  const v=penalties.filter(x=>x>=1).map(x=>classify(t.decisions.find(z=>z.penalty===x)));
  stable[v.every(x=>x===v[0])?v[0]:"changed"]++;
  const k=classify(t.decisions[0])+"->"+classify(t.decisions.find(z=>z.penalty===1));transition[k]=(transition[k]||0)+1;
 }
 assert(stable.changed===0&&stable.over===62&&stable.under===75&&stable.equal===86,"penalty identities");
 return {schema:"holos.m31-recursive-validation.v1",originalTruths:rows.length,sweep,partition,hard:{seed:hard.seed,cases:hard.rows.length,results:hardResults},penalty:{tested:penalties,stableOnSameCases:stable,zeroToOne:transition},scope:"Replays original 840 truths and their four pre-generated reserved readings with nested validation prefixes; not new independent truths per validation limit. Stops after dictionary empty, so actual reads vary. Hard regime adds 360 authored represented truths with large transverse coefficients and strong/weak menus; original dictionary and noise bound unchanged. All in-dictionary unique errors impossible under exact bounded compatibility and truth retention, so commitment/ambiguity and acquisition cost are informative, not a zero error headline. Penalty identity check concerns expected commitment to unique or rejection outcomes, not realized assertion or read/no-read. High-penalty classifications stable on the exact same cases at sampled penalties, not every conceivable loss. No independent custody, unrestricted symbolic generation or adequacy-sensitive policy claim."};
}
function run(){return recursiveAudit(require("./m31-grammar-expansion.js"),hardCases,require("./m31-structural-audit.js"),require("./m31-regime-audit.js"),require("./m31-investigator.js").investigate,require("./m31-channel-audit.js").choose,require("./m31-generator.js").generate);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,hardCases,recursiveAudit};
