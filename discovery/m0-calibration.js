"use strict";
function calibration(){
 const check=(ok,m)=>{if(!ok)throw Error(m)};
 const cfg={seed:12783139,trials:12000,prior:[1,3],relaxedPrior:[0.5,4],noiseBound:0.2,relaxedNoiseBound:0.3,knownHopCounts:[1,2,3],credibleLevels:[0.5,0.9,0.95],gridStep:0.25,eventThreshold:2,coverageTolerance:0.02};
 let state=cfg.seed>>>0;
 const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+0.5)/4294967296};
 const round=x=>Number(x.toFixed(9));
 function infer(y,bound,prior){
  const intervals=y.map((v,i)=>[(v-bound)/cfg.knownHopCounts[i],(v+bound)/cfg.knownHopCounts[i]]);
  const lo=Math.max(0,...intervals.map(x=>x[0])),hi=Math.min(...intervals.map(x=>x[1]));
  if(hi<lo)return {consistent:null,posterior:null};
  const pLo=Math.max(lo,prior[0]),pHi=Math.min(hi,prior[1]);
  return {consistent:[lo,hi],posterior:pHi>pLo?[pLo,pHi]:null};
 }
 const contains=(i,x)=>i!==null&&x>=i[0]-1e-12&&x<=i[1]+1e-12;
 const conclusion=(i)=>!i?"inconsistent":i[0]>cfg.eventThreshold?"above":i[1]<=cfg.eventThreshold?"not_above":"unresolved";
 const credible=(i,p)=>[i[0]+(i[1]-i[0])*(1-p)/2,i[1]-(i[1]-i[0])*(1-p)/2];
 const eventProbability=i=>Math.max(0,Math.min(1,(i[1]-cfg.eventThreshold)/(i[1]-i[0])));
 const stats={setContains:0,relaxedSetContains:0,sharpEndpointChecks:0,credibleHits:cfg.credibleLevels.map(()=>0),relaxedPriorHits:0,totalWidth:0,bayesWidth:0,relaxedWidth:0,priorIntervalChanges:0,noiseIntervalChanges:0,priorEventChanges:0,noiseEventChanges:0,gridEmpty:0,gridSingleton:0,gridFalseCertainty:0,gridEventChanges:0,brier:0};
 const bins=Array.from({length:10},(_,i)=>({lo:i/10,hi:(i+1)/10,count:0,pSum:0,truthSum:0}));
 const examples=[];
 for(let t=0;t<cfg.trials;t++){
  const truth=1+2*rand(),y=cfg.knownHopCounts.map(h=>h*truth+cfg.noiseBound*(2*rand()-1));
  const base=infer(y,cfg.noiseBound,cfg.prior),prior=infer(y,cfg.noiseBound,cfg.relaxedPrior),noise=infer(y,cfg.relaxedNoiseBound,cfg.prior);
  check(base.consistent&&base.posterior&&prior.posterior&&noise.posterior,"valid simulated observation rejected");
  const [lo,hi]=base.consistent;stats.setContains+=+contains(base.consistent,truth);stats.relaxedSetContains+=+contains(noise.consistent,truth);
  for(const x of [lo,hi]){
   check(cfg.knownHopCounts.every((h,i)=>Math.abs(y[i]-h*x)<=cfg.noiseBound+1e-12),"endpoint not feasible");
   stats.sharpEndpointChecks++;
  }
  // Each interval endpoint is active (all generated cases are strictly positive).
  check(lo>0&&y.some((v,i)=>Math.abs((v-cfg.noiseBound)/cfg.knownHopCounts[i]-lo)<1e-12)&&y.some((v,i)=>Math.abs((v+cfg.noiseBound)/cfg.knownHopCounts[i]-hi)<1e-12),"non-sharp interval");
  cfg.credibleLevels.forEach((p,i)=>stats.credibleHits[i]+=+contains(credible(base.posterior,p),truth));
  stats.relaxedPriorHits+=+contains(credible(prior.posterior,.9),truth);
  stats.totalWidth+=hi-lo;stats.bayesWidth+=base.posterior[1]-base.posterior[0];stats.relaxedWidth+=noise.consistent[1]-noise.consistent[0];
  stats.priorIntervalChanges+=+(JSON.stringify(base.posterior)!==JSON.stringify(prior.posterior));
  stats.noiseIntervalChanges+=+(JSON.stringify(base.consistent)!==JSON.stringify(noise.consistent));
  stats.priorEventChanges+=+(conclusion(base.posterior)!==conclusion(prior.posterior));
  stats.noiseEventChanges+=+(conclusion(base.consistent)!==conclusion(noise.consistent));
  const grid=Array.from({length:9},(_,i)=>1+i*cfg.gridStep).filter(x=>contains(base.consistent,x));
  if(grid.length===0)stats.gridEmpty++;
  else {if(grid.length===1){stats.gridSingleton++;if(base.posterior[1]>base.posterior[0])stats.gridFalseCertainty++}
   stats.gridEventChanges+=+(conclusion([grid[0],grid.at(-1)])!==conclusion(base.posterior));}
  const p=eventProbability(base.posterior),z=+(truth>cfg.eventThreshold),bin=bins[Math.min(9,Math.floor(p*10))];
  bin.count++;bin.pSum+=p;bin.truthSum+=z;stats.brier+=(p-z)**2;
  if(examples.length<4||(examples.length<8&&grid.length===1))examples.push({trial:t,truth:round(truth),observations:y.map(round),consistent:base.consistent.map(round),posteriorSupport:base.posterior.map(round),credible90:credible(base.posterior,.9).map(round),ablation:{widerPriorSupport:prior.posterior.map(round),widerNoiseConsistent:noise.consistent.map(round),grid,baselineEvent:conclusion(base.posterior),priorEvent:conclusion(prior.posterior),noiseEvent:conclusion(noise.consistent),gridEvent:grid.length?conclusion([grid[0],grid.at(-1)]):"inconsistent"}});
 }
 check(stats.setContains===cfg.trials&&stats.relaxedSetContains===cfg.trials,"bounded coverage");
 const coverage=cfg.credibleLevels.map((level,i)=>({level,hits:stats.credibleHits[i],fraction:round(stats.credibleHits[i]/cfg.trials),withinDeclaredTolerance:Math.abs(stats.credibleHits[i]/cfg.trials-level)<=cfg.coverageTolerance}));
 check(coverage.every(x=>x.withinDeclaredTolerance),"Bayesian coverage outside declared tolerance");
 const rejected=infer([1,8,3],cfg.noiseBound,cfg.prior);check(rejected.consistent===null,"contradictory data not rejected");
 return {schema:"holos.m0.calibration.v1",scope:"Synthetic one-dimensional uniform-scale metric with known hop counts, authored fixed-seed simulator; matched-prior marginal coverage only, not held-out graph or adversarial probabilistic validation.",config:cfg,setMembership:{coverageHits:stats.setContains,trials:cfg.trials,sharpEndpointChecks:stats.sharpEndpointChecks,meanWidth:round(stats.totalWidth/cfg.trials),relaxedNoiseCoverage:stats.relaxedSetContains,relaxedNoiseMeanWidth:round(stats.relaxedWidth/cfg.trials),proof:"Intersect all exact scalar inequalities with positive-length domain; each active endpoint is attainable, so no smaller consistent interval is justified. Coverage for valid bounded errors follows analytically."},bayesian:{prior:"Uniform [1,3]",likelihood:"Independent Uniform[-0.2,0.2] additive noise",posterior:"Uniform on the intersection of the prior support and consistent interval; density zero outside",coverage,meanSupportWidth:round(stats.bayesWidth/cfg.trials),brierScore:round(stats.brier/cfg.trials),reliability:bins.map(b=>({lo:b.lo,hi:b.hi,count:b.count,meanProbability:b.count?round(b.pSum/b.count):null,empiricalFrequency:b.count?round(b.truthSum/b.count):null}))},ablation:{runs:cfg.trials,widerPrior:{posteriorSupportChanges:stats.priorIntervalChanges,eventConclusionChanges:stats.priorEventChanges,credible90Hits:stats.relaxedPriorHits},widerNoiseBound:{consistentIntervalChanges:stats.noiseIntervalChanges,eventConclusionChanges:stats.noiseEventChanges},coarseGrid:{empty:stats.gridEmpty,singleton:stats.gridSingleton,singletonDespiteContinuousAmbiguity:stats.gridFalseCertainty,eventConclusionChangesAmongNonempty:stats.gridEventChanges},interpretation:"Grid is a deliberately misspecified discrete support; singleton or empty results are not evidence for exact scale. Wider prior/noise are one-at-a-time sensitivity ablations, not alternative calibrated generative models."},examples,contradictoryDataRejected:true,checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(calibration(),null,2));
module.exports={calibration};
