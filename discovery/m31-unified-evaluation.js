"use strict";
function evaluateUnified(u,inv,p,k,g,frozenNoise){
 const seed=61283917,generated=g.heldoutCases(seed),counts={},rows=generated.rows.filter(({truth:t})=>{counts[t.regime]=(counts[t.regime]||0)+1;return counts[t.regime]<=30;});
 const assert=(x,m)=>{if(!x)throw Error(m)},key=x=>x.join(","),round=x=>Number(x.toFixed(9));
 let state=18362917;const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296;};
 let noiseIndex=0;const err=family=>{if(family!=="gaussian")return .22*(2*rng()-1);rng();rng();if(noiseIndex>=frozenNoise.length)throw Error("frozen noise exhausted");return frozenNoise[noiseIndex++];};
 const outcomes=()=>({conditional_commitment:0,certified_ambiguity:0,unresolved_adequacy:0,rejection:0,wrongCommitment:0,correctCommitment:0,insideFalseRejection:0,correctOutsideRejection:0,insideWitnessedAmbiguity:0,outsideWitnessedAmbiguity:0,invalidWitnesses:0});
 const init=()=>({cases:0,inside:0,outside:0,calibrationCount:0,observedErrors:0,observedExceedances:0,observedAnyExceedance:0,full18Errors:0,full18Exceedances:0,full18AnyExceedance:0,insideTrueLawExcluded:0,insideExcludedWithoutExceedance:0,baseEmpty:0,baseSingleton:0,wrongBaseSingleton:0,baseMultiple:0,baseDegree3Conditional:0,wrongBaseDegree3Conditional:0,unstableSingleton:0,reads:0,meanBound:0,certificateChecks:0,primary:outcomes(),extended:outcomes()});
 const metrics={},examples={},caseLedger=[];
 for(const scenario of ["matched_uniform","matched_gaussian","future_drift","heteroscedastic","group_shift"]){
  const family=scenario==="matched_gaussian"?"gaussian":"uniform";
  for(const {packet:q,truth:t} of rows){
   const reference=Array.from({length:399},()=>err(family)),stream=Array.from({length:18},()=>err(family));
   // Shift is common within one case and absent from reference batch; exploratory grouped stress.
   const group=scenario==="group_shift"?.5*(rng()<.5?-1:1):0;
   const noise=(j,coord,isFuture)=>stream[j]*(scenario==="future_drift"&&isFuture?2:scenario==="heteroscedastic"?1+.5*Math.abs(coord[0])+.5*Math.abs(coord[1]):1)+(scenario==="group_shift"&&isFuture?group:0);
   const observed=[],history=q.history.map((a,i)=>{const e=noise(i,a.u,false);observed.push({u:a.u,y:t.initialMeans[i]+e,e});return {u:a.u,y:t.initialMeans[i]+e};});
   let j=history.length;const packet={...q,history};
   // Sequential innovations (not a pre-generated noisy value for every unmeasured menu action).
   const observe=id=>{const a=t.future.find(x=>x.id===id);assert(a&&j<18,"unavailable observation");const e=noise(j++,a.u,true),z={id,u:a.u,y:a.mean+e,e};observed.push(z);return {id,u:a.u,y:z.y};};
   const z=u.decide(packet,reference,observe,Number(q.id.slice(1))+719);
   const oriented=observed.map(a=>({u:inv.point(a.u,z.log.frame),y:a.y})),points=[...oriented.map(a=>a.u),...z.log.canonicalCoordinates.menu];
   const law=inv.coefficients(t.law,z.log.frame).slice(0,6),trueFit=t.inside?p.fit(law,oriented,z.B):null;
   const correct=l=>t.inside&&key(l)===key(law);
   const n=observed.filter(a=>Math.abs(a.e)>z.B).length,fullMatched=scenario.startsWith("matched"),fullN=fullMatched?stream.filter(x=>Math.abs(x)>z.B).length:0;
   const v=metrics[scenario]??={total:init(),byRegime:{}},s2=v.byRegime[t.regime]??=init();
   assert(z.certificate.visited===1539&&z.ids.length===observed.length-history.length&&observed.length<=18,"budget/certificate");
   assert(!t.inside||trueFit||n>0,"true equation excluded without noise envelope violation");
   function witnessValid(v){
    if(!v.witness)return v.status!=="certified_ambiguity";
    if(v.witness.type==="finite_pair"){const [a,b]=v.witness.laws;return key(a)!==key(b)&&!!p.fit(a,oriented,z.B)&&!!p.fit(b,oriented,z.B);}
    return !!p.fit(v.witness.law,oriented,z.B)&&k.verify(points,v.witness.perturbation);
   }
   assert(witnessValid(z.primary)&&witnessValid(z.extended),"invalid witness");
   for(const s of [v.total,s2]){
    s.cases++;s.inside+=+t.inside;s.outside+=+!t.inside;s.calibrationCount+=reference.length;s.observedErrors+=observed.length;s.observedExceedances+=n;s.observedAnyExceedance+=+(n>0);
    s.full18Errors+=fullMatched?18:0;s.full18Exceedances+=fullN;s.full18AnyExceedance+=+(fullN>0);
    s.insideTrueLawExcluded+=+(t.inside&&!trueFit);s.insideExcludedWithoutExceedance+=+(t.inside&&!trueFit&&!n);
    s.baseEmpty+=+(z.baseCount===0);s.baseSingleton+=+(z.baseCount===1);s.wrongBaseSingleton+=+(z.baseCount===1&&!correct(z.baseLaw));s.baseMultiple+=+(z.baseCount>1);
    const baseCond=z.baseCount===1&&z.audits[2].nullity===0&&z.audits[3].nullity===0;
    s.baseDegree3Conditional+=+baseCond;s.wrongBaseDegree3Conditional+=+(baseCond&&!correct(z.baseLaw));s.unstableSingleton+=+(z.baseCount===1&&!z.stable);
    s.reads+=z.ids.length;s.meanBound+=z.B;s.certificateChecks+=2;
    for(const name of ["primary","extended"]){const o=s[name],a=z[name];o[a.status]++;o.wrongCommitment+=+(a.status==="conditional_commitment"&&!correct(a.law));o.correctCommitment+=+(a.status==="conditional_commitment"&&correct(a.law));o.insideFalseRejection+=+(t.inside&&a.status==="rejection");o.correctOutsideRejection+=+(!t.inside&&a.status==="rejection");o.insideWitnessedAmbiguity+=+(t.inside&&a.status==="certified_ambiguity");o.outsideWitnessedAmbiguity+=+(!t.inside&&a.status==="certified_ambiguity");o.invalidWitnesses+=+!witnessValid(a);}
   }
   caseLedger.push({id:q.id,scenario,regime:t.regime,inside:t.inside,B:round(z.B),observedErrors:observed.length,exceedances:n,full18Exceedances:fullMatched?fullN:null,baseCount:z.baseCount,baseCorrect:z.baseCount===1?correct(z.baseLaw):null,counts:z.compatibleCounts,primary:z.primary.status,primaryCorrect:z.primary.status==="conditional_commitment"?correct(z.primary.law):null,extended:z.extended.status,extendedCorrect:z.extended.status==="conditional_commitment"?correct(z.extended.law):null,reads:z.ids.length,frame:z.log.frame,policy:z.log.policy});
   const ek=scenario+"/"+z.primary.status;if(!examples[ek])examples[ek]={id:q.id,truth:{regime:t.regime,law:t.law,inside:t.inside},observed:observed.map(({e,...a})=>({...a,error:e})),decision:z};
  }
 }
 for(const v of Object.values(metrics))for(const s of [v.total,...Object.values(v.byRegime)]){
  s.meanBound=round(s.meanBound/s.cases);assert(s.baseEmpty+s.baseSingleton+s.baseMultiple===s.cases,"base partition");
  for(const n of ["primary","extended"]){const o=s[n];assert(o.conditional_commitment+o.certified_ambiguity+o.unresolved_adequacy+o.rejection===s.cases,"decision partition");assert(o.wrongCommitment+o.correctCommitment===o.conditional_commitment,"commit partition");}
 }
 const geometry={};
 for(const epsilon of [0,1e-12,1e-6,.01])for(const {packet:q} of rows){
  const s=geometry[String(epsilon)]??={cases:0,matched:0,fallback:0,unsupportedKernel:0},menu=q.menu.map((a,i)=>({...a,u:i?[...a.u]:[a.u[0]+epsilon,a.u[1]]})),z=u.frame({...q,menu});
  s.cases++;s.matched+=+z.log.matchedOrbit;s.fallback+=+z.log.outsideStoredOrbit;
  try{k.nullBasis([...z.q.history,...z.q.menu].map(a=>a.u),3);}catch{s.unsupportedKernel++;}
 }
 const groupControls={cases:0,transforms:inv.transforms.length,known:0,canonicalFrameAgreement:0,scaledFallback:0};
 for(const {packet:q} of rows){const base=u.frame(q);for(const t of inv.transforms){const z=u.frame(inv.packet(q,t));groupControls.cases++;groupControls.known+=+z.log.matchedOrbit;groupControls.canonicalFrameAgreement+=+(JSON.stringify(base.log.canonicalCoordinates)===JSON.stringify(z.log.canonicalCoordinates));}const z=u.frame({...q,history:q.history.map(a=>({...a,u:a.u.map(x=>x*1.001)})),menu:q.menu.map(a=>({...a,u:a.u.map(x=>x*1.001)}))});groupControls.scaledFallback+=+z.log.outsideStoredOrbit;}
 assert(groupControls.known===groupControls.cases&&groupControls.canonicalFrameAgreement===groupControls.cases,"group controls");
 assert(noiseIndex===frozenNoise.length,"unused frozen noise");
 return {schema:"holos.m31.unified-evaluation.v1",freeze:"7a35c0265dd4f94729dbf3521bcc84e97a4a17f3",seed,noiseSeed:18362917,baseTruths:rows.length,protocol:u.protocol,metrics,geometry,groupControls,caseLedger,examples,scope:"Same-author fresh seed, 30 per ten authored families; five paired truth scenarios, independent noise draws, not 1500 independent truths. Primary degrees 2–3, extended 2–5; no physical justification. Fixed sensitivity bounds >= calibrated base, not reacquisition. Matched noise coverage includes an independent pre-generated 18-error stream including unused errors, plus actual acquired subset whose length is adaptive. Drift doubles future-only amplitude, heteroscedasticity scales by reported coordinates, grouped stress (extra exploratory, not part of original frozen primary protocol) adds a shared ±.5 future-only offset; calibration remains uniform .22 for these three stresses. These are intentionally nonexchangeable with reference. True law exclusion only measured for inside controls. Per-case simultaneous noise guarantee, not calibration of correctness or false inclusion. Jitter test is detector-only, no claim of robustness to errors in measured coordinates. Full finite search relative to declared grammar, floating tolerance; exact kernel on lattice. Same-author source freeze; external custody pending."};
}
function run(){return evaluateUnified(require("./m31-unified-decision.js"),require("./m31-invariant-routing.js"),require("./m31-frozen-design.js"),require("./m31-kernel-witness.js"),require("./m31-routing-evaluation.js"),require("./m31-unified-noise.js").load());}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,evaluateUnified};
