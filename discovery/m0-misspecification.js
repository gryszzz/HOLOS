"use strict";
function misspecification(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const cfg={seed:12783139,trials:12000,truthSupport:[1,3],bound:0.2,hops:[1,2,3],gridSteps:[0.25,0.125,0.0625,0.03125,0.015625,0.0078125,0.00390625],tolerance:0.02,credibleLevel:0.9,eventThreshold:2,assumedBounds:[0.1,0.15,0.2,0.3,0.4],priorSupports:[[1,3],[1.25,2.75],[1.5,2.5]],noiseFamilies:["uniform","triangular","gaussian"]};
 let state=cfg.seed>>>0;const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+0.5)/4294967296};
 let noiseState=49127361;const randNoise=()=>{noiseState^=noiseState<<13;noiseState^=noiseState>>>17;noiseState^=noiseState<<5;return ((noiseState>>>0)+0.5)/4294967296};
 const round=x=>Number(x.toFixed(9)),rate=(n,d)=>d?round(n/d):null;
 const intersect=(a,b)=>{if(!a||!b)return null;const lo=Math.max(a[0],b[0]),hi=Math.min(a[1],b[1]);return lo<=hi?[lo,hi]:null};
 const contains=(a,t)=>a!==null&&a[0]<=t+1e-12&&a[1]>=t-1e-12;
 const support=(y,b)=>{let lo=Math.max(0,...y.map((v,i)=>(v-b)/cfg.hops[i])),hi=Math.min(...y.map((v,i)=>(v+b)/cfg.hops[i]));return lo<=hi?[lo,hi]:null};
 const event=a=>!a?"empty":a[0]>cfg.eventThreshold?"above":a[1]<=cfg.eventThreshold?"not_above":"unresolved";
 const credible=a=>a?[a[0]+.05*(a[1]-a[0]),a[1]-.05*(a[1]-a[0])]:null;
 const stats=()=>({trials:0,setEmpty:0,setTruth:0,setWidthSum:0,posteriorEmpty:0,posteriorTruthSupport:0,credibleHits:0,credibleWidthSum:0,eventChanges:0});
 const bounds=cfg.assumedBounds.map(b=>({bound:b,s:stats()})),priors=cfg.priorSupports.map(p=>({prior:p,s:stats(),truthOutsidePrior:0})),families=cfg.noiseFamilies.map(f=>({actualNoise:f,s:stats(),truthBoundViolation:0}));
 const gs=cfg.gridSteps.map(h=>({step:h,empty:0,singleton:0,exactTruth:0,toleranceTruth:0,hullTruth:0,credibleHullTruth:0,credibleToleranceTruth:0,hullWidth:0,credibleWidth:0,credibleMassSum:0,refinementEventChanges:0,refinementEmptyResolved:0,refinementSingletonExpanded:0,eventDisagreementWithContinuous:0}));
 const diagnostics={emptyAtCoarsest:0,coarseSingletonButContinuum:0,eventChangedOnRefinement:0,eventChangedByFinestVsContinuous:0,stableEventAllLevels:0,finestEmpty:0},examples=[];
 function accumulate(s,fit,post,t,baseEvent){
  s.trials++;if(!fit)s.setEmpty++;else{s.setTruth+=+contains(fit,t);s.setWidthSum+=fit[1]-fit[0];}
  if(!post||post[1]<=post[0])s.posteriorEmpty++;else{s.posteriorTruthSupport+=+contains(post,t);const c=credible(post);s.credibleHits+=+contains(c,t);s.credibleWidthSum+=c[1]-c[0];}
  s.eventChanges+=+(event(post)!==baseEvent);
 }
 function grid(a,step){
  if(!a)return null;
  const start=Math.max(0,Math.ceil((a[0]-1)/step-1e-12)),end=Math.min(Math.round(2/step),Math.floor((a[1]-1)/step+1e-12));if(start>end)return null;
  const n=end-start+1;
  // equal-tailed discrete credible set, includes enough mass (>= nominal).
  const l=start+Math.max(0,Math.ceil(.05*n)-1),u=start+Math.min(n-1,Math.ceil(.95*n)-1);
  return {start,end,n,l,u,hull:[1+start*step,1+end*step],credibleHull:[1+l*step,1+u*step],credibleMass:(u-l+1)/n};
 }
 function nearest(t,step,lo,hi){const k=Math.max(lo,Math.min(hi,Math.round((t-1)/step)));return Math.abs(t-(1+k*step));}
 for(let t=0;t<cfg.trials;t++){
  const truth=1+2*rand(),y=cfg.hops.map(h=>h*truth+cfg.bound*(2*rand()-1));
  const base=support(y,cfg.bound),post=intersect(base,cfg.truthSupport),baseEvent=event(post);
  assert(contains(base,truth)&&contains(post,truth)&&post[1]>post[0],"matched model lost truth");
  for(const b of bounds){const fit=support(y,b.bound);accumulate(b.s,fit,intersect(fit,cfg.truthSupport),truth,baseEvent);}
  for(const p of priors){p.truthOutsidePrior+=+!contains(p.prior,truth);accumulate(p.s,base,intersect(base,p.prior),truth,baseEvent);}
  for(const f of families){
   let observations=y;
   if(f.actualNoise!=="uniform")observations=cfg.hops.map(h=>{
    const u=randNoise(),v=randNoise();
    // same declared half-width for triangular; Gaussian same variance as uniform.
    const e=f.actualNoise==="triangular"?cfg.bound*(u+v-1):cfg.bound/Math.sqrt(3)*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
    return h*truth+e;
   });
   f.truthBoundViolation+=+observations.some((v,i)=>Math.abs(v-cfg.hops[i]*truth)>cfg.bound);
   const fit=support(observations,cfg.bound);accumulate(f.s,fit,intersect(fit,cfg.truthSupport),truth,baseEvent);
  }
  let previous=null,previousEvent=null,changed=false,allStable=true,flags=[];
  for(let j=0;j<gs.length;j++){
   const s=gs[j],g=grid(post,s.step),ge=event(g?.hull||null);
   if(!g)s.empty++;
   else{
    s.singleton+=+(g.n===1);s.exactTruth+=+(nearest(truth,s.step,g.start,g.end)<=1e-12);
    s.toleranceTruth+=+(nearest(truth,s.step,g.start,g.end)<=cfg.tolerance);s.hullTruth+=+contains(g.hull,truth);s.credibleHullTruth+=+contains(g.credibleHull,truth);s.credibleToleranceTruth+=+(nearest(truth,s.step,g.l,g.u)<=cfg.tolerance);
    s.hullWidth+=g.hull[1]-g.hull[0];s.credibleWidth+=g.credibleHull[1]-g.credibleHull[0];s.credibleMassSum+=g.credibleMass;
   }
   s.eventDisagreementWithContinuous+=+(ge!==baseEvent);allStable&&=ge===baseEvent;
   if(j===0){if(!g){diagnostics.emptyAtCoarsest++;flags.push("coarse_empty_despite_continuum");}else if(g.n===1){diagnostics.coarseSingletonButContinuum++;flags.push("coarse_singleton_despite_continuum");}}
   else{
    if(previous){assert(g&&g.start<=2*previous.start&&g.end>=2*previous.end,"nested refinement lost prior grid point");}
    if(ge!==previousEvent){s.refinementEventChanges++;changed=true;}
    if(!previous&&g)s.refinementEmptyResolved++;
    if(previous?.n===1&&g?.n>1)s.refinementSingletonExpanded++;
   }
   if(j===gs.length-1){diagnostics.finestEmpty+=+!g;diagnostics.eventChangedByFinestVsContinuous+=+(ge!==baseEvent);}
   previous=g;previousEvent=ge;
  }
  if(changed){diagnostics.eventChangedOnRefinement++;flags.push("event_refinement_sensitive");}
  if(allStable)diagnostics.stableEventAllLevels++;
  if(examples.length<6&&flags.length)examples.push({trial:t,observations:y.map(round),continuousSupport:post.map(round),continuousEvent:baseEvent,flags,refinements:cfg.gridSteps.map(step=>{const g=grid(post,step);return {step,count:g?.n||0,hull:g?.hull||null,event:event(g?.hull||null)};})});
 }
 function summarize(s){const nonempty=s.trials-s.setEmpty,postN=s.trials-s.posteriorEmpty;return {trials:s.trials,setEmpty:s.setEmpty,setTruthCoverage:rate(s.setTruth,s.trials),meanSetWidthNonempty:rate(s.setWidthSum,nonempty),posteriorEmpty:s.posteriorEmpty,posteriorSupportCoverage:rate(s.posteriorTruthSupport,s.trials),credible90CoverageAll:rate(s.credibleHits,s.trials),credible90CoverageConditionalNonempty:rate(s.credibleHits,postN),meanCredibleWidthNonempty:rate(s.credibleWidthSum,postN),eventChanges:s.eventChanges};}
 assert(gs[0].empty===7576&&gs[0].singleton===4424,"original grid finding changed");
 assert(bounds[2].s.setTruth===cfg.trials&&bounds[2].s.credibleHits===10837,"matched baseline changed");
 const grids=gs.map(s=>({step:s.step,empty:s.empty,singleton:s.singleton,exactDiscreteTruthCoverage:rate(s.exactTruth,cfg.trials),toleranceTruthCoverage:rate(s.toleranceTruth,cfg.trials),hullTruthCoverage:rate(s.hullTruth,cfg.trials),credibleHullCoverage:rate(s.credibleHullTruth,cfg.trials),credibleToleranceCoverage:rate(s.credibleToleranceTruth,cfg.trials),meanHullWidthNonempty:rate(s.hullWidth,cfg.trials-s.empty),meanCredibleHullWidthNonempty:rate(s.credibleWidth,cfg.trials-s.empty),meanActualDiscreteCredibleMass:rate(s.credibleMassSum,cfg.trials-s.empty),refinementEventChanges:s.refinementEventChanges,refinementEmptyResolved:s.refinementEmptyResolved,refinementSingletonExpanded:s.refinementSingletonExpanded,eventDisagreementWithContinuous:s.eventDisagreementWithContinuous}));
 return {schema:"holos.m0.misspecification.v1",scope:"Authored continuous uniform metric scale; fixed seeds and selected misspecifications, not external calibration or universal representation theorem.",config:cfg,grids,bounds:bounds.map(b=>({bound:b.bound,...summarize(b.s)})),priors:priors.map(p=>({prior:p.prior,truthOutsidePrior:p.truthOutsidePrior,...summarize(p.s)})),noiseFamilies:families.map(f=>({actualNoise:f.actualNoise,assumedLikelihood:"uniform bounded",truthBoundViolation:f.truthBoundViolation,...summarize(f.s)})),diagnostics,examples,interpretation:"Exact point coverage on a discrete support is not hull or epsilon-neighborhood coverage. Empty and singleton alarms are relative to continuous-reference and nested-refinement comparisons; per-inference flags do not know true coverage. Population-level calibration failure and conditional-on-nonempty width are reported separately. Prior affects Bayesian support, not the data-only consistent interval. Triangular and Gaussian truth distributions differ from the assumed likelihood; Gaussian is unbounded. The three scenarios are not a universal distance-to-model curve.",checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(misspecification(),null,2));
module.exports={misspecification};
