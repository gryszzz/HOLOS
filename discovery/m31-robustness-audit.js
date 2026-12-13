"use strict";
function robustness(st,reg,investigate,oldChoose,generate){
 const round=x=>Number(x.toFixed(9)),assert=(v,m)=>{if(!v)throw Error(m)};
 const penaltyGrid=[0,.01,.1,.25,.5,1,2,3,5,10,25,100],a=st.audit(reg.createCases,reg.chooseRegime,reg.reference,investigate,oldChoose,generate,penaltyGrid);
 const sensitivity=penaltyGrid.map(p=>({penalty:p,...a.originalSensitivity[p],fractionOptimal:round(a.originalSensitivity[p].optimal/a.cases)}));
 const commitment=Object.entries(a.original).map(([policy,s])=>({policy,cases:s.cases,correctUnique:s.correctUnique,wrongUnique:s.wrongUnique,correctReject:s.correctReject,falseReject:s.falseReject,ambiguous:s.ambiguous,precision:s.precision,ambiguityRate:round(s.ambiguous/s.cases),uniqueClaimRate:round(s.uniqueClaims/s.cases),resolvedRate:round((s.uniqueClaims+s.correctReject+s.falseReject)/s.cases)}));
 const pareto=Object.entries(a.augmented).filter(([k])=>k.startsWith("lambda")).map(([k,s])=>({lambda:Number(k.slice(6)),cost:s.cost,netScore:s.expectedTruthValue,grossScore:round(s.expectedTruthValue+.02*s.cost),wrongUnique:s.wrongUnique,correctReject:s.correctReject})).sort((x,y)=>x.cost-y.cost);
 for(const x of pareto)x.nondominated=!pareto.some(y=>y.cost<=x.cost&&y.grossScore>=x.grossScore&&(y.cost<x.cost||y.grossScore>x.grossScore));
 const lo=pareto[0],hi=pareto.at(-1);
 for(const x of pareto)x.endpointMixtureExpectedGross=round(lo.grossScore+(x.cost-lo.cost)/(hi.cost-lo.cost)*(hi.grossScore-lo.grossScore));
 const breakEven=round((hi.grossScore-lo.grossScore)/(hi.cost-lo.cost));
 const b=generate(),prior={excluded:0,correctUnique:0,wrongUnique:0,reject:0,ambiguous:0,setTruthRetained:0};
 for(let i=0;i<b.truth.length;i++){
  const t=b.truth[i];if(t.scenario!=="narrow-prior"||t.priorContainsTruth)continue;prior.excluded++;const o=investigate(b.publicCases[i]);
  if(o.bayes.alarm)prior.reject++;else if(o.bayes.uniqueLaw){if(o.bayes.candidates[0].law.every((v,j)=>v===t.law[j]))prior.correctUnique++;else prior.wrongUnique++;}else prior.ambiguous++;
  prior.setTruthRetained+=+o.set.candidates.some(x=>x.law.every((v,j)=>v===t.law[j])&&x.interval[0]-1e-9<=t.q&&x.interval[1]+1e-9>=t.q);
 }
 assert(prior.excluded===185&&prior.reject===181&&prior.correctUnique===4&&prior.setTruthRetained===185,"prior replay");
 const f=a.followUp,subset={auditedWrong:f.wrongRefuted,auditedCorrect:f.selected-f.wrongRefuted,unauditedWrong:f.initialWrong-f.wrongRefuted,unauditedCorrect:f.initialCorrect-(f.selected-f.wrongRefuted),selected:f.selected,cases:f.cases,additionalCost:f.measureCost,scope:"Original per-case singleton replay. All 42 wrong singletons refuted; since unmeasured cases retain their singleton, 42 selected wrong and 21 selected correct follow from the recorded counts. Each selected case consumes one independent probe; no reuse across cases."};
 assert(f.wrongRemaining===0&&f.falseReject===0&&f.initialWrong===f.wrongRefuted,"subset accounting");
 // Fresh authored noise stress: 4,800 base truths (2,400 in grammar, 2,400 adjacent alternatives).
 // All initial six observations have bounded errors. Paired future control/probe share q, independent noise.
 const seed=87196213,trials=4800,B=64,alpha=.05,gains=[4,16,48],noiseNames=["matched-uniform","understated-bound-1.25x","understated-bound-2x","gaussian-same-variance"];
 let state=seed;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 const threshold=2*B*(1-Math.sqrt(alpha)),normalThreshold=1.959963984540054*Math.sqrt(2/3)*B;
 const triCDF=(x)=>x<=-2*B?0:x>=2*B?1:x<=0?(x+2*B)**2/(8*B*B):1-(2*B-x)**2/(8*B*B);
 const groupInit=()=>({cases:0,inside:0,outside:0,insideNoiseWithinBound:0,insideNoiseViolation:0,hardFalseReject:0,hardFalseRejectWithinBound:0,hardCorrectReject:0,statFalseReject:0,statFalseRejectWithinBound:0,statCorrectReject:0,statNearThresholdInside:0,gaussianCalibratedFalseReject:0,gaussianCalibratedCorrectReject:0});
 const groups=Object.fromEntries(noiseNames.map(n=>[n,Object.fromEntries(gains.map(g=>[g,groupInit()]))]));
 let examples={};
 for(let i=0;i<trials;i++){
  const inside=i<trials/2,q=128*(2*rand()-1),coef=inside?Math.floor(rand()*3):(rand()<.5?-1:3);
  const residuals=Array.from({length:6},()=>q+B*(2*rand()-1)),lo=Math.max(...residuals)-B,hi=Math.min(...residuals)+B;
  assert(lo<=q&&q<=hi,"matched baseline exclusion");
  const u1=2*rand()-1,u2=2*rand()-1,mag=Math.sqrt(-2*Math.log(rand()))*B/Math.sqrt(3),angle=2*Math.PI*rand(),z1=mag*Math.cos(angle),z2=mag*Math.sin(angle);
  const pairs=[[B*u1,B*u2],[1.25*B*u1,1.25*B*u2],[2*B*u1,2*B*u2],[z1,z2]];
  for(let j=0;j<noiseNames.length;j++)for(const g of gains){
   const [e0,e1]=pairs[j],shift=g*coef*(coef-1)*(coef-2),control=q+e0,probe=q+shift+e1,difference=probe-control;
   const valid=Math.abs(e0)<=B&&Math.abs(e1)<=B,hard=Math.max(lo,control-B,probe-B)>Math.min(hi,control+B,probe+B),stat=Math.abs(difference)>threshold,gauss=Math.abs(difference)>normalThreshold;
   const s=groups[noiseNames[j]][g];s.cases++;
   if(inside){
    s.inside++;s.insideNoiseWithinBound+=+valid;s.insideNoiseViolation+=+!valid;s.hardFalseReject+=+hard;s.hardFalseRejectWithinBound+=+(hard&&valid);s.statFalseReject+=+stat;s.statFalseRejectWithinBound+=+(stat&&valid);s.statNearThresholdInside+=+(Math.abs(Math.abs(difference)-threshold)<=.1*B);s.gaussianCalibratedFalseReject+=+gauss;
    if(stat&&valid&&!examples.statisticalFalseRejection)examples.statisticalFalseRejection={case:i,coefficient:coef,noise:[round(e0),round(e1)],difference:round(difference),threshold:round(threshold),hardReject:hard,noiseRegime:noiseNames[j]};
    if(hard&&!valid&&!examples.supportMismatchFalseRejection)examples.supportMismatchFalseRejection={case:i,coefficient:coef,noise:[round(e0),round(e1)],historicalInterval:[round(lo),round(hi)],control:round(control),probe:round(probe),noiseRegime:noiseNames[j]};
   }else{s.outside++;s.hardCorrectReject+=+hard;s.statCorrectReject+=+stat;s.gaussianCalibratedCorrectReject+=+gauss;}
  }
 }
 const noiseStress=[];
 for(const name of noiseNames)for(const g of gains){
  const s=groups[name][g];
  assert(s.inside===2400&&s.outside===2400&&s.hardFalseRejectWithinBound===0,"hard support certificate");
  const expectedPower=1-(triCDF(threshold-6*g)-triCDF(-threshold-6*g));
  noiseStress.push({noise:name,gain:g,alternativeShiftMagnitude:6*g,...s,hardFalseRejectionRate:round(s.hardFalseReject/s.inside),hardPower:round(s.hardCorrectReject/s.outside),statFalseRejectionRate:round(s.statFalseReject/s.inside),statPower:round(s.statCorrectReject/s.outside),gaussianCalibratedFalseRejectionRate:name==="gaussian-same-variance"?round(s.gaussianCalibratedFalseReject/s.inside):null,gaussianCalibratedPower:name==="gaussian-same-variance"?round(s.gaussianCalibratedCorrectReject/s.outside):null,matchedAnalyticStatPower:name==="matched-uniform"?round(expectedPower):null});
 }
 assert(noiseStress.filter(x=>x.noise==="matched-uniform").every(x=>x.hardFalseReject===0&&x.statFalseReject>0&&Math.abs(x.statFalseRejectionRate-alpha)<.025),"matched noise stress");
 assert(noiseStress.some(x=>x.hardFalseReject>0)&&examples.statisticalFalseRejection&&examples.supportMismatchFalseRejection,"false rejection eligibility");
 return {schema:"holos.m31-structural-robustness.v1",sensitivity,commitment,pareto,endpointMixtureBreakEvenCostPrice:breakEven,prior,subset,partialBatch:{...a.partialBatch,nonEliminatingRate:round(a.partialBatch.zeroEliminationReads/a.partialBatch.reads)},noise:{seed,baseTruths:trials,insideTruths:trials/2,outsideTruths:trials/2,evaluations:trials*noiseNames.length*gains.length,assumedBound:B,alpha,uniformPairedThreshold:round(threshold),gaussianPairedThreshold:round(normalThreshold),pairedReadCostByGain:{4:2,16:2,48:3},note:"Paired read costs are a new illustrative design: control cost 1, weak/mid probe 1, strong 2. Six initial measurements conditioned on valid bounded noise. Every gain/noise regime reuses the same 4,800 truth and noise-draw seeds (not independent evaluations). The paired statistical test deliberately permits type-I error even under matched bounded noise. Hard support rejection cannot exclude an inside truth when all realized errors satisfy the declared bound. Gaussian equal-variance test uses its correct normal critical value only in the Gaussian regime; hard bound and uniform critical values there are misspecified. Shared null prediction is rejected jointly with its noise/instrument assumptions, not a proof of a specific alternative.",results:noiseStress,examples},scope:"Authored sensitivity and stress fixtures. Original archive preserved. Penalty oracle knows hidden truth and integrates future noise. Pareto is finite tested deterministic policies, not global optimum; endpoint randomization is a mathematical expected-score comparison, not an executed adaptive policy. Process separation, not custody. New stress tests use the same explicitly engineered shared-prediction probe, not discovered instruments."};
}
function run(){return robustness(require("./m31-structural-audit.js"),require("./m31-regime-audit.js"),require("./m31-investigator.js").investigate,require("./m31-channel-audit.js").choose,require("./m31-generator.js").generate);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,robustness};
