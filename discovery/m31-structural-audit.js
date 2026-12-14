"use strict";
function audit(createCases,chooseRegime,reference,investigate,oldChoose,generate,penaltyGrid=[1,3,10],diagnostics=false){
 const {rows}=createCases(),same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),round=x=>Number(x.toFixed(9)),assert=(x,m)=>{if(!x)throw Error(m)};
 const init=()=>({cases:0,correctUnique:0,wrongUnique:0,correctReject:0,falseReject:0,ambiguous:0,reads:0,cost:0,zeroEliminationReads:0,eliminations:0,inGrammar:0,outside:0,nullReads:0,informativeNullReads:0,expectedTruthValue:0,oracleRegret:0,oracleOptimal:0});
 const names=["utility","randomPositive","randomEligible","fixedFirst","oldGuaranteed"];
 const original=Object.fromEntries(names.map(k=>[k,init()]));
 const penalties=penaltyGrid,weights=[0,.25,.5,.75,1],augmented=Object.fromEntries([...weights.map(x=>"lambda"+x),"randomEligible","fixedFirst"].map(k=>[k,init()]));
 const originalOracle=Object.fromEntries(penalties.map(k=>[k,init()])),originalSensitivity=Object.fromEntries(penalties.map(k=>[k,{policyValue:0,oracleValue:0,regret:0,optimal:0}]));
 const follow={cases:0,initialCorrect:0,initialWrong:0,selected:0,wrongRefuted:0,correctRetained:0,wrongRemaining:0,falseReject:0,controlSelected:0,measureCost:0};
 const nullControls={cases:0,zeroSensitivity:0,positiveSensitivity:0,sharedPrediction:0};
 let state=64193827;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 function category(candidates,t,inside){
  if(!candidates.length)return inside?"falseReject":"correctReject";
  if(candidates.length!==1)return "ambiguous";
  return same(candidates[0].law,t.law)?"correctUnique":"wrongUnique";
 }
 function lossValue(cat,penalty){return cat==="correctUnique"||cat==="correctReject"?1:cat==="wrongUnique"||cat==="falseReject"?-penalty:0;}
 function fit(p,law){
  const residual=[...p.train,...p.validate].map(s=>s.y-dot(law,s.u));
  const lo=Math.max(...residual)-p.bound,hi=Math.min(...residual)+p.bound;
  return lo<=hi?{law,lo,hi}:null;
 }
 function ranges(candidates,a,b){return candidates.map(r=>({law:r.law,lo:r.lo+a.shift(r.law)-b,hi:r.hi+a.shift(r.law)+b}));}
 function compatible(ranges,y){return ranges.filter(r=>r.lo<=y&&y<=r.hi);}
 // Exact integration for the truth-aware comparator: condition on the hidden q, law, and uniform future noise, not the realized future.
 function truthExpected(candidates,a,p,t,inside,penalty){
  if(!a)return lossValue(category(candidates,t,inside),penalty);
  const pred=ranges(candidates,a,p.bound),center=t.q+a.shift(t.law),lo=center-p.bound,hi=center+p.bound;
  const cuts=[lo,hi,...pred.flatMap(r=>[r.lo,r.hi]).filter(x=>x>lo&&x<hi)].sort((a,b)=>a-b);
  let v=0;for(let j=1;j<cuts.length;j++){const l=cuts[j-1],h=cuts[j];v+=(h-l)*lossValue(category(compatible(pred,(l+h)/2),t,inside),penalty)/(2*p.bound);}
  return v-.02*a.cost;
 }
 function oracle(candidates,actions,p,t,inside,penalty){
  const scores=[null,...actions].map(a=>({a,value:truthExpected(candidates,a,p,t,inside,penalty)}));
  return scores.sort((x,y)=>y.value-x.value||(x.a?.cost||0)-(y.a?.cost||0)||(x.a?.id||"").localeCompare(y.a?.id||""))[0];
 }
 function record(s,candidates,a,y,p,t,inside,best,penalty=3){
  const next=a?compatible(ranges(candidates,a,p.bound),y):candidates,cat=category(next,t,inside);
  s.cases++;s[cat]++;s.inGrammar+=+inside;s.outside+=+!inside;
  if(a){s.reads++;s.cost+=a.cost;s.eliminations+=candidates.length-next.length;s.zeroEliminationReads+=+(next.length===candidates.length);s.nullReads+=+!!a.nullTest;s.informativeNullReads+=+(a.nullTest==="strong");}
  const v=truthExpected(candidates,a,p,t,inside,penalty);
  s.expectedTruthValue+=v;s.oracleRegret+=best.value-v;s.oracleOptimal+=+(Math.abs(best.value-v)<1e-8);
  return next;
 }
 // Alternative test value under uniform intercept on each feasible explicitly extended law.
 function integrateOutside(r,shift,pred,b){
  const sorted=pred.map(v=>[v.lo,v.hi]).sort((a,b)=>a[0]-b[0]),union=[];
  for(const x of sorted){const last=union.at(-1);if(last&&x[0]<=last[1])last[1]=Math.max(last[1],x[1]);else union.push([...x]);}
  const cdf=(y,q)=>Math.max(0,Math.min(1,(y-q-shift+b)/(2*b)));
  const f=q=>1-union.reduce((s,[l,h])=>s+cdf(h,q)-cdf(l,q),0);
  if(r.hi===r.lo)return f(r.lo);
  const cuts=[r.lo,r.hi,...union.flatMap(([l,h])=>[l-shift-b,l-shift+b,h-shift-b,h-shift+b]).filter(x=>x>r.lo&&x<r.hi)].sort((a,b)=>a-b);
  let area=0;for(let i=1;i<cuts.length;i++)area+=(cuts[i]-cuts[i-1])*(f(cuts[i])+f(cuts[i-1]))/2;
  return Math.max(0,Math.min(1,area/(r.hi-r.lo)));
 }
 function objective(p,candidates,alternatives,actions,lambda){
  const n=candidates.length;
  return actions.map(a=>{
   const pred=ranges(candidates,a,p.bound);
   let elimination=0;
   if(n>1)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j)elimination+=integrateOutside(candidates[i],a.shift(candidates[i].law),[pred[j]],p.bound)/n/(n-1);
   const refute=alternatives.length?alternatives.reduce((s,r)=>s+integrateOutside(r,a.shift(r.law),pred,p.bound),0)/alternatives.length:0;
   return {a,elimination,refute,utility:(lambda*elimination+(1-lambda)*refute)/a.cost};
  }).sort((a,b)=>b.utility-a.utility||a.a.cost-b.a.cost||a.a.id.localeCompare(b.a.id));
 }
 function addChannels(p,t){
  // Instrument is declared from public grammar and the historical observed axis, not from hidden truth.
  const axis=p.train.find(x=>x.u.some(v=>v!==0)).u[0]===0?0:1;
  const roots=[...new Set(p.grammar.map(l=>l[axis]))].sort((a,b)=>a-b);
  assert(roots.length===3&&roots[1]-roots[0]===1&&roots[2]-roots[1]===1,"unexpected root grammar");
  const polynomial=l=>roots.reduce((s,r)=>s*(l[axis]-r),1);
  const ordinary=p.menu.map(a=>({...a,shift:l=>dot(l,a.u),y:t.future.find(f=>f.id===a.id).y}));
  const extra=[{id:"null-control",gain:0,cost:1,nullTest:"control"},{id:"null-weak",gain:4,cost:1,nullTest:"weak"},{id:"null-strong",gain:48,cost:2,nullTest:"strong"}].map(a=>({...a,shift:l=>a.gain*polynomial(l),y:t.q+a.gain*polynomial(t.law)+p.bound*(2*rand()-1)}));
  // Named neighboring alternatives; no generic probability for every possible unknown model.
  const anchor=p.grammar.find(l=>l[axis]===roots[1]),alternatives=[roots[0]-1,roots[2]+1].map(v=>anchor.map((x,i)=>i===axis?v:x));
  assert(p.grammar.every(l=>extra.every(a=>a.shift(l)===0)),"not a shared prediction");
  return {ordinary,extra,alternatives,axis,roots};
 }
 let firstCase=null;const detail=[];const sequential={};
 for(const {packet:p,truth:t} of rows){
  const inside=p.grammar.some(l=>same(l,t.law)),candidates=p.grammar.map(l=>fit(p,l)).filter(Boolean);
  const ref=reference(p),out=chooseRegime(p,investigate),old=oldChoose(p,investigate),positive=ref.actions.filter(a=>a.utility>1e-8),eligible=ref.actions.filter(a=>a.utility>=p.threshold);
  const random=(a,u)=>a.length?a[Math.floor(a.length*u)].id:null;
  const decisions={utility:out.action||null,randomPositive:random(positive,t.baselineRandom),randomEligible:random(eligible,t.baselineEligible),fixedFirst:p.menu[0].id,oldGuaranteed:old.action||null};
  const ch=addChannels(p,t),acts=ch.ordinary,all=[...acts,...ch.extra],alts=ch.alternatives.map(l=>fit(p,l)).filter(Boolean);
  const best=oracle(candidates,acts,p,t,inside,3);const trace={id:p.id,inside,decisions:[],costs:[],publicOrdinaryCount:acts.length};
  for(const [key,id] of Object.entries(decisions)){const a=acts.find(x=>x.id===id)||null;record(original[key],candidates,a,a?.y,p,t,inside,best);}
  const chosen=acts.find(x=>x.id===decisions.utility)||null;
  for(const penalty of penalties){
   const o=oracle(candidates,acts,p,t,inside,penalty);
   record(originalOracle[penalty],candidates,o.a,o.a?.y,p,t,inside,o,penalty);
   const v=truthExpected(candidates,chosen,p,t,inside,penalty),s=originalSensitivity[penalty];if(diagnostics){const prob=a=>{const yes=truthExpected(candidates,a,p,t,inside,0)+.02*(a?.cost||0),no=yes-(truthExpected(candidates,a,p,t,inside,1)+.02*(a?.cost||0));return yes+no;};trace.decisions.push({penalty,regret:o.value-v,policyRead:!!chosen,oracleRead:!!o.a,policyCommit:prob(chosen),oracleCommit:prob(o.a)});}s.policyValue+=v;s.oracleValue+=o.value;s.regret+=o.value-v;s.optimal+=+(Math.abs(o.value-v)<1e-8);
  }
  const bestAug=oracle(candidates,all,p,t,inside,3),rank=objective(p,candidates,alts,all,.5);
  nullControls.cases++;nullControls.sharedPrediction+=+ch.extra.every(a=>candidates.every(l=>a.shift(l.law)===0));
  nullControls.zeroSensitivity+=+(rank.find(x=>x.a.id==="null-control").refute<1e-9);
  nullControls.positiveSensitivity+=+(rank.find(x=>x.a.id==="null-strong").refute>.999999);
  for(const w of weights){const v=objective(p,candidates,alts,all,w)[0],a=v.utility>=.06?v.a:null;record(augmented["lambda"+w],candidates,a,a?.y,p,t,inside,bestAug);if(diagnostics)trace.costs.push({lambda:w,id:a?.id||null,cost:a?.cost||0,gross:truthExpected(candidates,a,p,t,inside,3)+.02*(a?.cost||0),realized:lossValue(category(a?compatible(ranges(candidates,a,p.bound),a.y):candidates,t,inside),3)});}
 if(diagnostics){
  detail.push(trace);
  const update=(rs,a,y)=>rs.flatMap(r=>{const z=y-a.shift(r.law),lo=Math.max(r.lo,z-p.bound),hi=Math.min(r.hi,z+p.bound);return lo<=hi?[{law:r.law,lo,hi}]:[];});
  for(const mode of ["fixed0","fixed0.5","fixed1","adaptive"]){
   const z=sequential[mode]||(sequential[mode]={cases:0,cost:0,reads:0,secondReads:0,lambdaSwitches:0,correctUnique:0,wrongUnique:0,correctReject:0,falseReject:0,ambiguous:0});
   let cs=candidates,as=alts,remaining=[...all],cost=0,prev=null;
   for(let step=0;step<2;step++){
    if(!cs.length||cs.length===1&&!as.length)break;
    const available=remaining.filter(a=>a.cost<=3-cost);if(!available.length)break;
    const pure=objective(p,cs,as,available,1)[0];
    const lambda=mode==="adaptive"?(cs.length>1&&pure&&pure.utility>=.75?1:0):Number(mode.slice(5));
    const v=objective(p,cs,as,available,lambda)[0];if(!v||v.utility<.06)break;
    if(prev!==null&&prev!==lambda)z.lambdaSwitches++;
    prev=lambda;const a=v.a;cost+=a.cost;z.reads++;z.secondReads+=+(step===1);remaining=remaining.filter(x=>x.id!==a.id);
    cs=update(cs,a,a.y);as=update(as,a,a.y);
   }
   z.cases++;z.cost+=cost;z[category(cs,t,inside)]++;
  }
 }
  const eligibleAug=rank.filter(x=>x.utility>=.06),rnd=eligibleAug.length?eligibleAug[Math.floor(t.baselineEligible*eligibleAug.length)].a:null;
  record(augmented.randomEligible,candidates,rnd,rnd?.y,p,t,inside,bestAug);
  record(augmented.fixedFirst,candidates,all[0],all[0].y,p,t,inside,bestAug);
  // Second-stage test uses the already selected historical read, then only new null-test channels.
  if(chosen){
   const post=compatible(ranges(candidates,chosen,p.bound),chosen.y);
   if(post.length===1){
    follow.cases++;const initial=category(post,t,inside);follow.initialCorrect+=+(initial==="correctUnique");follow.initialWrong+=+(initial==="wrongUnique");
    const p2={...p,validate:[...p.validate,{u:chosen.u,y:chosen.y}]},c2=p.grammar.map(l=>fit(p2,l)).filter(Boolean),alt2=ch.alternatives.map(l=>fit(p2,l)).filter(Boolean);
    const ranking=objective(p2,c2,alt2,ch.extra,.5),v=ranking[0],a=v.utility>=.06?v.a:null;
    follow.selected+=+!!a;follow.measureCost+=a?.cost||0;follow.controlSelected+=+(a?.nullTest==="control");
    const final=a?compatible(ranges(c2,a,p.bound),a.y):c2,cat=category(final,t,inside);
    follow.wrongRefuted+=+(initial==="wrongUnique"&&cat==="correctReject");follow.wrongRemaining+=+(cat==="wrongUnique");follow.correctRetained+=+(cat==="correctUnique");follow.falseReject+=+(cat==="falseReject");
    if(!firstCase&&initial==="wrongUnique"&&cat==="correctReject")firstCase={id:p.id,initialLaw:c2[0].law,truthLaw:t.law,axis:ch.axis,roots:ch.roots,alternatives:alt2.map(x=>x.law),nullAction:a.id,observed:a.y,predicted:ranges(c2,a,p.bound),designUtility:round(v.utility)};
   }
  }
 }
 function finish(s){
  assert(s.correctUnique+s.wrongUnique+s.correctReject+s.falseReject+s.ambiguous===s.cases,"outcomes not partition");
  s.uniqueClaims=s.correctUnique+s.wrongUnique;s.precision=s.uniqueClaims?round(s.correctUnique/s.uniqueClaims):null;s.wrongAmongClaims=s.uniqueClaims?round(s.wrongUnique/s.uniqueClaims):null;s.wrongPerCase=round(s.wrongUnique/s.cases);
  s.expectedTruthValue=round(s.expectedTruthValue);s.oracleRegret=round(s.oracleRegret);return s;
 }
 for(const o of [original,augmented,originalOracle])for(const s of Object.values(o))finish(s);
 for(const s of Object.values(originalSensitivity))for(const k of ["policyValue","oracleValue","regret"])s[k]=round(s[k]);
 assert(original.utility.correctUnique===101&&original.utility.wrongUnique===42&&original.oldGuaranteed.correctUnique===98&&original.randomEligible.wrongUnique===23,"historical replay");
 assert(nullControls.zeroSensitivity===600&&nullControls.positiveSensitivity===600&&nullControls.sharedPrediction===600,"null control");
 assert(follow.cases===143&&follow.initialWrong===42,"singleton replay");
 const p=generate().truth.filter(t=>t.scenario==="narrow-prior");
 return {...(diagnostics?{detail,sequential}:{}),schema:"holos.m31-structural-objective.v1",cases:rows.length,original,originalOracle,originalSensitivity,augmented,followUp:follow,nullControls,example:firstCase,prior:{trials:p.length,excluded:p.filter(t=>!t.priorContainsTruth).length,correctConditionalSingletonsWithExcludedTruth:4},partialBatch:{reads:120,eliminations:110,zeroEliminationReads:55,eliminationsPerRead:round(110/120),fractionReadsWithElimination:round(65/120)},scope:"Same 600 authored truths, same original outcomes. Augmented menu introduces a hypothetical calibrated nonlinear coefficient-probe instrument, not available in original channel. New potential outputs use seed 64193827 and bounded noise. Null probe is engineered to share grammar predictions and distinguish specified adjacent coefficient alternatives; no claim for unparameterized outside models. Original and augmented truth oracle knows actual law and intercept, integrates future noise rather than peeking at outcome, and includes abstain; it is an unattainable comparator, not a policy. Score +1 correct unique/reject, -penalty wrong unique/false reject, 0 ambiguity, -0.02 per cost. Main penalty 3, sensitivity 1/3/10. Utility normalized expected elimination + explicit finite-alternative refutation, lambda sweep 0/.25/.5/.75/1, threshold .06, no tuned winning lambda or universal correctness. One read per menu, common cost cap 3; follow-up allows one extra null read after historical acquisition. Process separation, not custody; this extension is in-process."};
}
function run(){const r=require("./m31-regime-audit.js"),{investigate}=require("./m31-investigator.js"),{choose}=require("./m31-channel-audit.js"),{generate}=require("./m31-generator.js");return audit(r.createCases,r.chooseRegime,r.reference,investigate,choose,generate);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,audit};
