"use strict";
function certaintyAudit(archive){
 const check=(x,m)=>{if(!x)throw Error(m)};
 const steps=[.5,.25,.125,.0625,.03125,.015625,.0078125,.00390625,.001953125,.0009765625];
 const seed=79341721,trials=24000;let state=seed;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 const stats=steps.map(step=>({step,empty:0,single:0,p0:0,p1:0,variance:0,tolerance:0,anchoredEmpty:0,anchoredSingle:0}));
 let widthSum=0;
 for(let t=0;t<trials;t++){
  const truth=1+2*rand(),ys=[1,2,3].map(h=>h*truth+.2*(2*rand()-1));
  const lo=Math.max(1,...ys.map((v,i)=>(v-.2)/(i+1))),hi=Math.min(3,...ys.map((v,i)=>(v+.2)/(i+1)));
  check(hi>lo&&lo<=truth&&truth<=hi,"invalid interval");widthSum+=hi-lo;const phase=rand();
  for(const s of stats){const h=s.step,w=(hi-lo)/h,p0=Math.max(0,1-w),p1=Math.max(0,1-Math.abs(w-1));s.p0+=p0;s.p1+=p1;s.variance+=p1*(1-p1);
   const a=1+h*phase,k0=Math.ceil((lo-a)/h),k1=Math.floor((hi-a)/h),n=Math.max(0,k1-k0+1);s.empty+=+(n===0);s.single+=+(n===1);
   if(n){const k=Math.max(k0,Math.min(k1,Math.round((truth-a)/h)));s.tolerance+=+(Math.abs(truth-a-k*h)<=.02);}
   const m=Math.max(0,Math.floor((hi-1)/h)-Math.ceil((lo-1)/h)+1);s.anchoredEmpty+=+(m===0);s.anchoredSingle+=+(m===1);
  }
 }
 const round=x=>Number(x.toFixed(9));const curves=stats.map(s=>({step:s.step,predictedEmpty:round(s.p0/trials),predictedSingleton:round(s.p1/trials),observedEmpty:round(s.empty/trials),observedSingleton:round(s.single/trials),anchoredSingleton:round(s.anchoredSingle/trials),anchoredEmpty:round(s.anchoredEmpty/trials),toleranceCoverage:round(s.tolerance/trials),singletonResidualSE:round((s.single-s.p1)/Math.sqrt(s.variance||1))}));
 const peak=curves.reduce((a,b)=>a.observedSingleton>b.observedSingleton?a:b),predPeak=curves.reduce((a,b)=>a.predictedSingleton>b.predictedSingleton?a:b);
 check(peak.step===.125&&predPeak.step===.125,"peak location");check(curves.every(x=>Math.abs(x.observedSingleton-x.predictedSingleton)<.015&&Math.abs(x.observedEmpty-x.predictedEmpty)<.015),"phase model discrepancy");
 return {schema:"holos.certainty-curve.v1",scope:"Continuous positive metric-scale toy; analytic uniform-phase lattice count conditional on interval width; separate authored seed, not external replication. Anchored grid curve is a comparison, not assumed uniform phase.",seed,trials,formula:{empty:"max(0,1-W/h)",singleton:"max(0,1-|W/h-1|)",condition:"Uniform independent lattice phase modulo spacing h; interval width W>0. Boundary hits have measure zero."},prediction:"For each W>0 singleton probability rises to one at h=W and vanishes as h tends to zero or infinity. Mixtures need not be unimodal; test intermediate peak for this interval distribution.",curves,peakStep:peak.step,peakDiagnostics:{meanWidth:round(widthSum/trials),predictedPeakHOverMeanWidth:round(predPeak.step/(widthSum/trials)),observedPeakHOverMeanWidth:round(peak.step/(widthSum/trials)),finerLevels:curves.filter(x=>x.step<peak.step).length,trialsPerFinerLevel:trials,finerTrialLevelEvaluations:trials*curves.filter(x=>x.step<peak.step).length},priorRun:{trials:archive.config.trials,thresholdChanges:archive.diagnostics.eventChangedOnRefinement,gridExactCoverageMeaning:"For absolutely continuous truth and a countable fixed grid exact membership has probability zero; use declared tolerance or observation-equivalence coverage."},checks:"passed"};
}
if(require.main===module)console.log(JSON.stringify(certaintyAudit(require("./m0-misspecification-result.json")),null,2));
module.exports={certaintyAudit};
