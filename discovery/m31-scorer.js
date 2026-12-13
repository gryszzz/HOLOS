"use strict";
function score(publicCases,truth,outputs,derive){
 const assert=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const n=truth.length;assert(publicCases.length===n&&outputs.length===n,"length mismatch");
 const seen=new Set(),groups={},round=x=>Number(x.toFixed(9)),ratio=(a,b)=>b?round(a/b):null;
 const init=()=>({cases:0,adequate:0,inadequate:0,falseAlarm:0,missedAlarm:0,missedWithUniqueLaw:0,uniqueLaw:0,wrongUniqueLaw:0,lawRetained:0,truthRetained:0,alarms:0,credibleHits:0,credibleIssued:0,conditionalWitnesses:0,invalidConditionalWitnesses:0,actualSymmetryPrecisionSum:0,actualSymmetryPrecisionCount:0,actualSymmetryRecallSum:0,actualSymmetryRecallCount:0});
 let verifiedLedgers=0,finiteWitnesses=0;
 for(let i=0;i<n;i++){
  const p=publicCases[i],t=truth[i],o=outputs[i];
  assert(p.id===t.id&&o.id===t.id&&!seen.has(t.id),"case mismatch");seen.add(t.id);
  // Separate exact integer elimination of generator equation with zero RHS.
  const derived=derive({parameters:["a","b"],exponents:[t.law],logObservations:[0]});
  assert(derived.orbitDimension===t.declaredDimension&&derived.basis.length===1,"ledger rank mismatch");
  const d=derived.basis[0].map(Number),v=t.declaredBasis;
  assert(d[0]*v[1]===d[1]*v[0]&&t.law[0]*v[0]+t.law[1]*v[1]===0&&v.some(x=>x!==0),"ledger span mismatch");
  assert(Math.abs(t.law[0]*t.latent[0]+t.law[1]*t.latent[1]-t.q)<1e-10,"latent truth");
  assert(t.lawInGrammar===p.grammar.some(a=>same(a,t.law))&&t.priorContainsTruth===(t.q>=p.prior[0]&&t.q<=p.prior[1])&&t.realizedNoiseAdmissible===t.errors.every(e=>Math.abs(e)<=p.bound),"ledger adequacy mismatch");
  for(const [j,s] of [...p.train,...p.validate].entries())assert(Math.abs(s.y-t.q-t.law[0]*s.u[0]-t.law[1]*s.u[1]-t.errors[j])<1e-10,"observation ledger mismatch");
  for(const k of [-2,-1,1,2]){assert(t.law[0]*k*v[0]+t.law[1]*k*v[1]===0,"finite transformation");finiteWitnesses++;}
  verifiedLedgers++;
  if(!groups[t.scenario])groups[t.scenario]={trainingAmbiguous:0,validationResolves:0,set:init(),bayes:init()};
  const g=groups[t.scenario];g.trainingAmbiguous+=+(o.trainingLawCount>1);g.validationResolves+=+(o.trainingLawCount>1&&o.set.uniqueLaw);
  for(const track of ["set","bayes"]){
   const s=g[track],z=o[track],adequate=t.lawInGrammar&&t.realizedNoiseAdmissible&&(track==="set"||t.priorContainsTruth);
   assert(z.alarm===(z.candidates.length===0)&&z.uniqueLaw===(z.candidates.length===1)&&z.identifiedParameters===false,"inconsistent decision");
   const trueModel=z.candidates.find(r=>same(r.law,t.law));
   s.cases++;s.adequate+=+adequate;s.inadequate+=+!adequate;s.falseAlarm+=+(adequate&&z.alarm);s.missedAlarm+=+(!adequate&&!z.alarm);s.missedWithUniqueLaw+=+(!adequate&&z.uniqueLaw);s.uniqueLaw+=+z.uniqueLaw;s.wrongUniqueLaw+=+(z.uniqueLaw&&!trueModel);s.alarms+=+z.alarm;s.lawRetained+=+!!trueModel;
   s.truthRetained+=+!!(trueModel&&trueModel.interval[0]-1e-9<=t.q&&trueModel.interval[1]+1e-9>=t.q);
   if(z.credible90){s.credibleIssued++;s.credibleHits+=+(z.credible90[0]-1e-9<=t.q&&z.credible90[1]+1e-9>=t.q);}
   let matches=0;
   for(const row of z.candidates){
    assert(p.grammar.some(a=>same(a,row.law))&&row.basis.some(x=>x!==0),"invalid candidate");
    const [a,b]=row.basis,valid=row.law[0]*a+row.law[1]*b===0;
    s.conditionalWitnesses++;s.invalidConditionalWitnesses+=+!valid;
    matches+=+(t.law[0]*a+t.law[1]*b===0);
   }
   if(z.candidates.length){s.actualSymmetryPrecisionSum+=matches/z.candidates.length;s.actualSymmetryPrecisionCount++;}
   // Does at least one proposed direction equal the actual symmetry line? Count abstention as missed.
   s.actualSymmetryRecallSum+=+(matches>0);s.actualSymmetryRecallCount++;
  }
 }
 const summaries=Object.entries(groups).map(([scenario,g])=>({scenario,trainingAmbiguous:g.trainingAmbiguous,validationResolves:g.validationResolves,...Object.fromEntries(["set","bayes"].map(track=>{const s=g[track];return [track,{...s,falseAlarmRate:ratio(s.falseAlarm,s.adequate),missedAlarmRate:ratio(s.missedAlarm,s.inadequate),truthRetention:ratio(s.truthRetained,s.cases),credibleCoverageAll:track==="bayes"?ratio(s.credibleHits,s.cases):null,credibleCoverageIssued:track==="bayes"?ratio(s.credibleHits,s.credibleIssued):null,actualSymmetryPrecisionAmongIssued:ratio(s.actualSymmetryPrecisionSum,s.actualSymmetryPrecisionCount),actualSymmetryRecall:ratio(s.actualSymmetryRecallSum,s.actualSymmetryRecallCount)}]}))}));
 return {schema:"holos.m3.1-process-pilot.v1",cases:n,verifiedLedgers,finiteWitnesses,summaries,scope:"Authored log-linear positive monomial forward-law grammar, continuous latent log parameters, uniform bounded noise, fixed interventions; no external custody, general unknown-family discovery, adaptive cost comparison or physical validation. Adequacy is trial-level law membership, realized bound, and Bayesian prior support; missed alarm is not necessarily an avoidable error because aliases may be unobservable. Actual symmetry precision is macro over nonempty candidate sets, with candidate multiplicity; recall is any matching direction, including abstentions as misses. Credible coverage concerns the scalar baseline log response, not latent parameters."};
}
if(require.main===module){const {publicCases,truth,outputs}=JSON.parse(require("node:fs").readFileSync(0,"utf8"));console.log(JSON.stringify(score(publicCases,truth,outputs,require("./symmetry-investigator.js").investigator)));}
module.exports={score};
