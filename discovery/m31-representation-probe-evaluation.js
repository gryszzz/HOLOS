"use strict";
function evaluate(m,p,k,archived){
 const lib=m.library(),keys=new Set(lib.map(m.lawKey)),assert=(x,s)=>{if(!x)throw Error(s)},regimes=["Q","C","R","H","weak","sinusoid","capped"],trainPoints=[[-1,0],[0,0],[1,0],[0,-1],[0,1]],full=[[3,0],[0,3],[-2,1],[1,-2],[2,2],[-1,2]],capped=[[3,0],[0,1],[-2,1],[1,-1],[2,0],[-1,-1]];
 const init=()=>({cases:0,correct:0,wrong:0,ambiguity:0,rejection:0,represented:0,representedTruthExcluded:0,representedRejected:0});
 const names=["base","repeat_one","repeat_two","expanded_one","expanded_two"],archiveMap=new Map(archived.records.map(x=>[x.seed+"/"+x.i,x])),cohorts=[],residual=[],alias={cases:0,exactAllPairs:0,counts:{},firstProbeAllPairsRobust:0,bothProbeAllPairsRobust:0,repeatBreaks:0,expandedOneCorrect:0,expandedTwoCorrect:0,examples:[]};
 const rngFrom=seed=>{let s=seed;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};};
 for(const seed of [...p.protocol.originalSeeds,...p.protocol.seeds]){
  const retrospective=p.protocol.originalSeeds.includes(seed),N=retrospective?240:p.protocol.casesPerCohort,rng=rngFrom(seed),extra=rngFrom(seed^18379173),pick=a=>a[Math.floor(rng()*a.length)],err=()=>.22*(2*rng()-1),totals=Object.fromEntries(names.map(n=>[n,init()])),byRegime={},coverage={individual:0,any:0,errors:0},records=[];
  for(let i=0;i<N;i++){
   const regime=pick(regimes),base=[pick([-2,-1,0,1,2]),pick([-2,-1,0,1,2]),0,0,0];if(rng()<.5)base[pick([2,3,4])]=pick([-2,-1,1,2]);
   const direction=regime==="capped"?"y":pick(m.protocol.directions),kk=pick([-1,1]),q=2*rng()-1,law={base,family:regime==="capped"?"C":regime,direction,k:kk};
   if(regime==="Q"){law.direction=null;law.k=0;}
   const dir=([x,y])=>direction==="x"?x:direction==="y"?y:direction==="sum"?x+y:x-y;
   const mean=u=>q+(regime==="weak"||regime==="sinusoid"?m.value({...law,family:"Q",k:0},u)+(regime==="weak"?.02*kk*dir(u)*(dir(u)**2-1):.6*kk*Math.sin(1.3*dir(u))):m.value(law,u));
   const ref=Array.from({length:399},err),errors=Array.from({length:11},err),obs=(u,j)=>({u,y:mean(u)+errors[j]}),train=trainPoints.map(obs),val=(regime==="capped"?capped:full).map((u,j)=>obs(u,j+5)),data=[...train,...val];
   const z=m.decide(train,val,ref,lib),inside=keys.has(m.lawKey(law)),correct=l=>inside&&m.lawKey(l)===m.lawKey(law),old=archiveMap.get(seed+"/"+i),d=z.decisions.union_guard;
   if(retrospective)assert(old&&old.regime===regime&&JSON.stringify(old.counts)===JSON.stringify(z.counts)&&old.decisions.union_guard.status===d.status&&old.decisions.union_guard.correct===(d.status==="provisional"?correct(d.law):null),"historical baseline mismatch");
   const noise=[.22*(2*extra()-1),.22*(2*extra()-1)],makeObs=points=>points.map((u,j)=>({u,y:mean(u)+noise[j]})),repeat=makeObs(p.protocol.repeatPoints),expanded=makeObs(p.protocol.probePoints),rep=p.confirm(z.compatible,data,z.B,repeat),exp=p.confirm(z.compatible,data,z.B,expanded);
   const dec={base:d,repeat_one:rep[0].outcome,repeat_two:rep[1].outcome,expanded_one:exp[0].outcome,expanded_two:exp[1].outcome};
   const rr=byRegime[regime]??=Object.fromEntries(names.map(n=>[n,init()]));
   const n=[...errors,...noise].filter(x=>Math.abs(x)>z.B).length;coverage.individual+=n;coverage.any+=+(n>0);coverage.errors+=13;
   for(const name of names){
    const a=dec[name],obs2=name==="base"?[]:name.startsWith("repeat")?repeat.slice(0,name.endsWith("one")?1:2):expanded.slice(0,name.endsWith("one")?1:2),retained=inside&&z.compatible.some(l=>correct(l)&&p.fit(l,[...data,...obs2],z.B));
    assert(!inside||retained||n>0,"represented true law excluded without bound exceedance");
    for(const s of [totals[name],rr[name]]){s.cases++;s.represented+=+inside;s.representedTruthExcluded+=+(inside&&!retained);if(a.status==="provisional")s[correct(a.law)?"correct":"wrong"]++;else{s[a.status]++;s.representedRejected+=+(inside&&a.status==="rejection");}}
   }
   if(retrospective&&d.status==="provisional"&&!correct(d.law)){
    const c=d.law;residual.push({seed,i,regime,direction,law:c,truth:law,observedMeanDifferences:p.protocol.probePoints.map(u=>Number((mean(u)-q-m.value(c,u)).toFixed(9))),repeat:rep.map(x=>x.outcome.status),expanded:exp.map(x=>x.outcome.status),B:Number(z.B.toFixed(9)),oldResidualSpread:Number((Math.max(...data.map(x=>x.y-m.value(c,x.u)))-Math.min(...data.map(x=>x.y-m.value(c,x.u)))).toFixed(9))});
   }
   if(retrospective&&regime==="capped"){
    alias.cases++;alias.counts[z.compatible.length]=(alias.counts[z.compatible.length]||0)+1;
    const pairs=[];for(let j=0;j<z.compatible.length;j++)for(let l=j+1;l<z.compatible.length;l++)pairs.push([z.compatible[j],z.compatible[l]]);
    const spread=(pair,pts)=>{const v=pts.map(u=>m.value(pair[0],u)-m.value(pair[1],u));return Math.max(...v)-Math.min(...v);},pts=data.map(x=>x.u),exact=pairs.every(x=>spread(x,pts)<1e-10);
    alias.exactAllPairs+=+exact;alias.firstProbeAllPairsRobust+=+pairs.every(x=>spread(x,[...pts,p.protocol.probePoints[0]])>4*z.B);alias.bothProbeAllPairsRobust+=+pairs.every(x=>spread(x,[...pts,...p.protocol.probePoints])>4*z.B);
    alias.repeatBreaks+=+(dec.repeat_two.status!=="ambiguity");alias.expandedOneCorrect+=+(dec.expanded_one.status==="provisional"&&correct(dec.expanded_one.law));alias.expandedTwoCorrect+=+(dec.expanded_two.status==="provisional"&&correct(dec.expanded_two.law));
    if(!alias.examples.length)alias.examples.push({seed,i,laws:z.compatible,coordinates:pts,probes:p.protocol.probePoints,pairCount:pairs.length});
   }
   records.push({i,regime,inside,baseCount:z.compatible.length,outcomes:Object.fromEntries(names.map(n=>[n,{status:dec[n].status,correct:dec[n].status==="provisional"?correct(dec[n].law):null}]))});
  }
  for(const [name,s] of Object.entries(totals)){s.issued=s.correct+s.wrong;assert(s.issued+s.ambiguity+s.rejection===N,"partition");if(!retrospective&&p.protocol.primary.includes(name)){s.riskUpper=Number(m.upper(s.wrong,s.issued,p.protocol.alpha).toFixed(9));s.passes=s.issued>0&&s.riskUpper<=p.protocol.riskTarget;}}
  cohorts.push({seed,retrospective,N,totals,byRegime,coverage,records});
 }
 const rank=[{menu:"full",points:[...trainPoints,...full]},{menu:"capped",points:[...trainPoints,...capped]}].map(x=>({menu:x.menu,rank:k.nullBasis(x.points,2).rank,dimension:6}));
 assert(rank.every(x=>x.rank===6)&&alias.cases===67&&residual.length===4,"historical controls");
 return {schema:"holos.m31.representation-probes.v1",freeze:"cd7d73f1db434c615655e793179d0a3f6b9abac7",protocol:p.protocol,power:p.power(),quadraticRank:rank,alias,residual,cohorts,scope:"Original 480 cases regenerated without changes to original data or selection. Independent extra error stream for two probe observations. Two fresh fixed-size iid mixture cohorts of 640. No new grammar; only acquisition channel changes. All outcomes remain provisional; risk gate applies only to fresh cohorts. Expanded coordinates outside capped channel; repeat controls do not grant new access. Exact encoded structural identity is scoring target. Pairwise response spread >4B sufficient for separation under shared bound, including intercept uncertainty. Zero quadratic ambiguity on original menus follows from rank six for quadratic including intercept, integer features and slopes, nonconstant pair difference with spread >=1 >4B. No external custody or physical model justification."};
}
function run(){return evaluate(require("./m31-representation-policy.js"),require("./m31-representation-probes.js"),require("./m31-kernel-witness.js"),require("./m31-representation-evaluation-result.json"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,evaluate};
