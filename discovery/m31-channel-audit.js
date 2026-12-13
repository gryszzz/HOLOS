"use strict";
function calibration(investigate){
 const seed=92157341,trials=4800,grammar=[[1,1],[1,2],[2,1],[1,0],[0,1]],bound=.08,prior=[-1,1];
 let state=seed;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+0.5)/4294967296};
 const round=x=>Number(x.toFixed(9)),widths=[],oracleWidths=[];let hits=0,oracleHits=0,retained=0,unique=0,agree=0,lowerMiss=0,upperMiss=0;const byLaw=grammar.map(law=>({law,n:0,hits:0}));const bins=Array(10).fill(0);
 for(let i=0;i<trials;i++){
  const k=Math.floor(rand()*grammar.length),law=grammar[k],q=2*rand()-1;
  const samples=[[0,0],[.05,0],[0,.05],[.75,0],[0,.75],[.75,.75]].map(u=>({u,y:q+law[0]*u[0]+law[1]*u[1]+bound*(2*rand()-1)}));
  const p={id:String(i),grammar,prior,bound,train:samples.slice(0,3),validate:samples.slice(3)},z=investigate(p).bayes;
  if(!z.credible90)throw Error("matched posterior empty");
  let lo=prior[0],hi=prior[1];for(const {u,y} of samples){const v=y-law[0]*u[0]-law[1]*u[1];lo=Math.max(lo,v-bound);hi=Math.min(hi,v+bound);}
  if(!(lo<=q&&q<=hi&&hi>lo))throw Error("oracle support");
  const oracle=[lo+.05*(hi-lo),hi-.05*(hi-lo)],hit=q>=z.credible90[0]&&q<=z.credible90[1];
  hits+=+hit;oracleHits+=+(q>=oracle[0]&&q<=oracle[1]);unique+=+z.uniqueLaw;retained+=+z.candidates.some(r=>r.law.every((x,j)=>x===law[j])&&r.interval[0]-1e-9<=q&&r.interval[1]+1e-9>=q);
  agree+=+oracle.every((x,j)=>Math.abs(x-z.credible90[j])<1e-8);
  widths.push(z.credible90[1]-z.credible90[0]);oracleWidths.push(oracle[1]-oracle[0]);lowerMiss+=+(q<z.credible90[0]);upperMiss+=+(q>z.credible90[1]);byLaw[k].n++;byLaw[k].hits+=+hit;
  bins[Math.min(9,Math.floor((q-lo)/(hi-lo)*10))]++;
 }
 const summary=a=>{const s=[...a].sort((x,y)=>x-y);return {min:round(s[0]),p05:round(s[Math.floor(.05*(s.length-1))]),median:round(s[Math.floor(.5*(s.length-1))]),p95:round(s[Math.floor(.95*(s.length-1))]),max:round(s[s.length-1]),mean:round(s.reduce((x,y)=>x+y,0)/s.length)}};
 const p=hits/trials,z=1.959963984540054,den=1+z*z/trials,mid=(p+z*z/(2*trials))/den,half=z*Math.sqrt(p*(1-p)/trials+z*z/(4*trials*trials))/den;
 return {schema:"holos.m31-calibration-extension.v1",seed,trials,nominal:.9,hits,coverage:round(p),wilson95:[round(mid-half),round(mid+half)],nullStandardError:round(Math.sqrt(.09/trials)),zAgainstNominal:round((p-.9)/Math.sqrt(.09/trials)),lowerMiss,upperMiss,truthRetained:retained,uniqueLaw:unique,oracleHits,oracleIntervalAgreement:agree,intervalWidths:summary(widths),oracleWidths:summary(oracleWidths),oraclePITBins:bins,byLaw,scope:"Fresh authored seed; same matched prior, grammar and iid uniform noise. Exact oracle posterior computed using true law only for comparison; no external custody. Widths in baseline log-response units."};
}
function classify(publicCases,truth,outputs){
 const same=(a,b)=>a.every((v,i)=>v===b[i]),init=()=>({aliased:0,aliasedSilent:0,aliasedUnique:0,aliasedTruthLawAbsent:0,otherInadequate:0,otherNonrejection:0,otherUnique:0,wrongUniqueLawAll:0,adequateFalseAlarm:0,adequate:0,correctRejection:0}),summary={set:init(),bayes:init()};
 for(let i=0;i<truth.length;i++){
  const p=publicCases[i],t=truth[i],o=outputs[i],offsets=[...p.train,...p.validate].map(s=>s.u);
  for(const track of ["set","bayes"]){
   const z=o[track],s=summary[track],adequate=t.lawInGrammar&&t.realizedNoiseAdmissible&&(track==="set"||t.priorContainsTruth);
   const aliasWitnesses=p.grammar.filter(l=>!same(l,t.law)&&offsets.every(u=>(l[0]-t.law[0])*u[0]+(l[1]-t.law[1])*u[1]===0));
   const aliased=!t.lawInGrammar&&t.realizedNoiseAdmissible&&(track==="set"||t.priorContainsTruth)&&aliasWitnesses.length>0;
   s.wrongUniqueLawAll+=+(z.uniqueLaw&&!z.candidates.some(c=>same(c.law,t.law)));
   if(adequate){s.adequate++;s.adequateFalseAlarm+=+z.alarm;}
   else if(aliased){s.aliased++;s.aliasedSilent+=+!z.alarm;s.aliasedUnique+=+z.uniqueLaw;s.aliasedTruthLawAbsent+=+!z.candidates.some(c=>same(c.law,t.law));}
   else{s.otherInadequate++;s.otherNonrejection+=+!z.alarm;s.otherUnique+=+z.uniqueLaw;s.correctRejection+=+z.alarm;}
  }
 }
 return {schema:"holos.m31-channel-adequacy.v1",scope:"Exact alias certificate for the declared intervention span (x-only for the alias regime), shared intercept and noise law. Other inadequacy is not automatically detectable; nonrejection there is descriptive, not proof of a solver error. Unique law is conditional on grammar; latent parameters never uniquely identified.",summary};
}
function choose(packet,investigate){
 const rows=investigate(packet).set.candidates,menu=packet.menu;
 const analysis=menu.map(a=>{
  const intervals=rows.map(r=>{const shift=r.law[0]*a.u[0]+r.law[1]*a.u[1];return [r.interval[0]+shift-packet.bound,r.interval[1]+shift+packet.bound];});
  let disjoint=0,pairs=0,identical=true;
  for(let i=0;i<intervals.length;i++)for(let j=i+1;j<intervals.length;j++){
   const x=intervals[i],y=intervals[j];pairs++;
   if(x[1]+1e-8<y[0]||y[1]+1e-8<x[0])disjoint++;
   if(Math.abs(x[0]-y[0])>1e-8||Math.abs(x[1]-y[1])>1e-8)identical=false;
  }
  return {id:a.id,cost:a.cost,disjoint,pairs,identical};
 });
 if(rows.length<2)return {decision:"no_pair_target",analysis};
 const best=analysis.filter(a=>a.disjoint>0).sort((a,b)=>b.disjoint/b.cost-a.disjoint/a.cost||a.cost-b.cost||a.id.localeCompare(b.id))[0];
 if(best)return {decision:"measure",action:best.id,analysis};
 if(analysis.every(a=>a.identical)){
  // Identical intervals alone do not prove identical multi-query signatures.
  // Require common intercept support AND equal shifts for each candidate on every allowed action.
  const common=rows.every(r=>r.interval.every((v,j)=>Math.abs(v-rows[0].interval[j])<=1e-8));
  const equal=menu.every(a=>rows.every(r=>(r.law[0]-rows[0].law[0])*a.u[0]+(r.law[1]-rows[0].law[1])*a.u[1]===0));
  if(common&&equal)return {decision:"expand_channel",analysis,recommendation:"Seek an intervention outside the current insensitive span that changes relative candidate responses."};
 }
 return {decision:"unresolved_overlap",analysis,recommendation:"No guaranteed pair separation by one read; partial information or joint queries may still help."};
}
function activeAudit(generate,investigate,choose){
 const {publicCases,truth}=generate(),assert=(x,m)=>{if(!x)throw Error(m)};
 const menus=[
  {name:"restricted",actions:[{id:"x-repeat",u:[1.5,0],cost:1},{id:"x-reverse",u:[-1,0],cost:1}]},
  {name:"expanded",actions:[{id:"x-repeat",u:[1.5,0],cost:1},{id:"weak-y",u:[0,.05],cost:1},{id:"strong-y",u:[0,.75],cost:1}]},
  {name:"overlapping",actions:[{id:"x-repeat",u:[1.5,0],cost:1},{id:"weak-y",u:[0,.05],cost:1}]}
 ];
 const groups=menus.map(m=>({menu:m.name,cases:0,guaranteedActionExists:0,certifiedNoChannelSeparation:0,selectedGuaranteed:0,correctExpansion:0,overlapAbstention:0,wastedReads:0,reads:0,actualRejections:0,uniqueLawClaims:0,fixedFirstReads:0,fixedFirstRejections:0,wrongUniqueLawClaims:0}));
 const seed=91824673;let state=seed;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 for(let i=0;i<truth.length;i++){
  const t=truth[i];if(t.scenario!=="outside-aliased")continue;
  const p=publicCases[i],before=investigate(p).set;
  assert(before.candidates.length===3&&!before.uniqueLaw,"alias fixture changed");
  for(let j=0;j<menus.length;j++){
   const m=menus[j],s=groups[j],packet={...p,menu:m.actions};
   // Draw all potential observations before selection; same action response for fixed and chosen policies.
   const future=m.actions.map(a=>({id:a.id,u:a.u,y:t.q+t.law[0]*a.u[0]+t.law[1]*a.u[1]+p.bound*(2*rand()-1)}));
   const chosen=choose(packet,investigate);
   // Reference: candidate predictions share the same intercept interval in this fixture.
   const qspan=before.candidates[0].interval[1]-before.candidates[0].interval[0];
   assert(before.candidates.every(r=>r.interval.every((v,k)=>Math.abs(v-before.candidates[0].interval[k])<1e-8)),"shared interval");
   const guaranteed=m.actions.filter(a=>before.candidates.some((r,k)=>before.candidates.slice(k+1).some(v=>Math.abs((r.law[0]-v.law[0])*a.u[0]+(r.law[1]-v.law[1])*a.u[1])>qspan+2*p.bound+1e-8)));
   const noChannel=m.actions.every(a=>before.candidates.every(r=>(r.law[0]-before.candidates[0].law[0])*a.u[0]+(r.law[1]-before.candidates[0].law[1])*a.u[1]===0));
   s.cases++;s.guaranteedActionExists+=+(guaranteed.length>0);s.certifiedNoChannelSeparation+=+noChannel;
   s.correctExpansion+=+(noChannel&&chosen.decision==="expand_channel");s.overlapAbstention+=+(!noChannel&&!guaranteed.length&&chosen.decision==="unresolved_overlap");
   function after(a){return investigate({...p,validate:[...p.validate,{u:a.u,y:a.y}]}).set;}
   const baseline=after(future[0]);s.fixedFirstReads++;s.fixedFirstRejections+=+baseline.alarm;
   if(chosen.decision==="measure"){
    s.reads++;s.selectedGuaranteed+=+guaranteed.some(a=>a.id===chosen.action);
    const a=future.find(a=>a.id===chosen.action);assert(a,"unavailable action");
    const post=after(a);s.actualRejections+=+post.alarm;s.uniqueLawClaims+=+post.uniqueLaw;s.wrongUniqueLawClaims+=+(post.uniqueLaw&&!post.candidates.some(r=>r.law.every((v,k)=>v===t.law[k])));
    s.wastedReads+=+(post.candidates.length===before.candidates.length);
   }
  }
 }
 assert(groups[0].correctExpansion===240&&groups[0].reads===0,"restricted menu");
 assert(groups[1].selectedGuaranteed===240&&groups[1].actualRejections===240&&groups[1].wastedReads===0,"expanded menu");
 assert(groups[2].overlapAbstention===240&&groups[2].reads===0,"overlap menu");
 return {schema:"holos.m31-channel-selection.v1",seed,groups,scope:"Authored original aliased cases replayed under three menus; common exact slope/intercept response equivalence certifies restricted channel, disjoint bounded response intervals certify one-read pair separation, overlapping intervals do not certify uselessness. Selection uses only candidate fits and menu, not future outcomes or true law. Fixed first-action comparator uses same menu and potential outcome; no general optimality, multi-read planning, independent custody or unknown-family validation. Wasted reads are realized zero candidate elimination, not a universal information measure."};
}
function run(){const {generate}=require("./m31-generator.js"),{investigate}=require("./m31-investigator.js"),b=generate();return {calibration:calibration(investigate),adequacy:classify(b.publicCases,b.truth,b.publicCases.map(investigate)),selection:activeAudit(generate,investigate,choose)};}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,choose,calibration,classify,activeAudit};
