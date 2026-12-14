"use strict";
function evaluateRepresentation(m){
 const lib=m.library(),keys=new Set(lib.map(m.lawKey));if(keys.size!==lib.length||lib.length!==9339)throw Error("library enumeration");
 const seeds=[82130719,97513321],regimes=["Q","C","R","H","weak","sinusoid","capped"],trainPoints=[[-1,0],[0,0],[1,0],[0,-1],[0,1]],full=[[3,0],[0,3],[-2,1],[1,-2],[2,2],[-1,2]],capped=[[3,0],[0,1],[-2,1],[1,-1],[2,0],[-1,-1]];
 const cohorts=[],examples={},records=[];
 const init=()=>({cases:0,correct:0,wrong:0,ambiguity:0,rejection:0,represented:0,representedRejected:0,representedTruthExcluded:0});
 for(const seed of seeds){
  let state=seed;const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296;},pick=a=>a[Math.floor(rng()*a.length)],err=()=>.22*(2*rng()-1);
  const totals=Object.fromEntries(m.protocol.policies.map(n=>[n,init()])),byRegime={},selection={},coverage={individual:0,any:0,errors:0};let represented=0,excluded=0;
  for(let i=0;i<240;i++){
   const regime=pick(regimes),base=[pick([-2,-1,0,1,2]),pick([-2,-1,0,1,2]),0,0,0];if(rng()<.5)base[pick([2,3,4])]=pick([-2,-1,1,2]);
   const direction=regime==="capped"?"y":pick(m.protocol.directions),k=pick([-1,1]),q=2*rng()-1,law={base,family:regime==="capped"?"C":regime,direction,k};
   if(regime==="Q"){law.direction=null;law.k=0;}
   const dir=([x,y])=>direction==="x"?x:direction==="y"?y:direction==="sum"?x+y:x-y;
   const mean=u=>q+(regime==="weak"||regime==="sinusoid"?m.value({...law,family:"Q",k:0},u)+(regime==="weak"?.02*k*dir(u)*(dir(u)**2-1):.6*k*Math.sin(1.3*dir(u))):m.value(law,u));
   const ref=Array.from({length:399},err),errors=Array.from({length:11},err),obs=(u,j)=>({u,y:mean(u)+errors[j]}),train=trainPoints.map(obs),val=(regime==="capped"?capped:full).map((u,j)=>obs(u,j+5));
   const z=m.decide(train,val,ref,lib),inside=keys.has(m.lawKey(law)),retain=z.compatible.some(l=>m.lawKey(l)===m.lawKey(law)),n=errors.filter(x=>Math.abs(x)>z.B).length;
   coverage.individual+=n;coverage.any+=+(n>0);coverage.errors+=11;represented+=+inside;excluded+=+(inside&&!retain);
   if(inside&&!retain&&!n)throw Error("shared envelope failure");
   const rr=byRegime[regime]??=Object.fromEntries(m.protocol.policies.map(n=>[n,init()]));
   const record={seed,i,regime,inside,retain,selected:z.selected,counts:z.counts,decisions:{}};
   selection[z.selected??"none"]=(selection[z.selected??"none"]||0)+1;
   for(const name of m.protocol.policies){const d=z.decisions[name],correct=d.status==="provisional"&&m.lawKey(d.law)===m.lawKey(law);for(const s of [totals[name],rr[name]]){s.cases++;s.represented+=+inside;s.representedTruthExcluded+=+(inside&&!retain);if(d.status==="provisional")s[correct?"correct":"wrong"]++;else{s[d.status]++;s.representedRejected+=+(inside&&d.status==="rejection");}}record.decisions[name]={status:d.status,correct:d.status==="provisional"?correct:null};if(!examples[name+"/"+d.status])examples[name+"/"+d.status]={seed,i,regime,truth:law,train,val,B:z.B,decision:d,counts:z.counts};}
   records.push(record);
  }
  for(const s of Object.values(totals)){s.issued=s.correct+s.wrong;s.errorUpper95Family=Number(m.upper(s.wrong,s.issued,.05/6).toFixed(9));s.passes=s.issued>0&&s.errorUpper95Family<=.05;if(s.cases!==s.issued+s.ambiguity+s.rejection)throw Error("partition");}
  cohorts.push({seed,totals,byRegime,selection,coverage,represented,excluded});
 }
 return {schema:"holos.m31.representation-selection.v1",freeze:"8b009381ecfbf7288497b2e519da91b2ea092d1a",librarySize:lib.length,cohorts,records,examples,scope:"Fixed iid authored mixture, two seeds, independent cases within each; finite law identity scored by exact declared encoding; outside weak and sinusoid never counted correct. Conditional binomial confidence bounds assume iid mixture and fixed policies; Bonferroni across six policy-cohort bounds, no control over arbitrary physical systems. Same observations and calibration across policies; training midpoint frozen for predictive loss but joint compatibility intersects held-out constraints. All validation data used for representation selection; no further independent confirmation observation. No external custody or structural commitment."};
}
function run(){return evaluateRepresentation(require("./m31-representation-policy.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,evaluateRepresentation};
