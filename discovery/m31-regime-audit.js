"use strict";
function regimeAudit(a,k,t,p,e,g){
 const names=p.names,regimes=Object.keys(a.fresh.prep.byRegime);
 const budgets=[1,2,3].map(n=>{
  const fixed=Object.fromEntries(names.map(m=>[m,regimes.reduce((s,r)=>s+a.fresh.metrics[`${r}/${m}/${n}`].rejected,0)])),best=Object.entries(fixed).sort((a,b)=>b[1]-a[1])[0],oracle=regimes.reduce((s,r)=>s+Math.max(...names.map(m=>a.fresh.metrics[`${r}/${m}/${n}`].rejected)),0);
  const geometryOracle=k.geometryGroups.reduce((s,group)=>s+Math.max(...names.map(m=>Object.keys(group).reduce((z,r)=>z+a.fresh.metrics[`${r}/${m}/${n}`].rejected,0))),0);
  return {reads:n,fixed,bestPolicy:best[0],bestFixed:best[1],oracle,geometryOracle,gap:oracle-best[1]};
 });
 const gains=regimes.map(r=>({regime:r,challenge:a.fresh.metrics[`${r}/challenge/3`].rejected,historical:a.fresh.metrics[`${r}/historical/3`].rejected,delta:a.fresh.metrics[`${r}/challenge/3`].rejected-a.fresh.metrics[`${r}/historical/3`].rejected}));
 const degreeSweep=k.degrees.map(d=>{const z=Object.entries(k.metrics).filter(([s])=>s.endsWith("/"+d)).map(([,v])=>v);return {degree:d,cases:z.reduce((s,v)=>s+v.cases,0),fullWitness:z.reduce((s,v)=>s+v.fullWitness,0),exactAliasWitness:z.reduce((s,v)=>s+v.truthAliasWitness,0),insideWitness:z.reduce((s,v)=>s+v.insideWitness,0),invalidFullWitness:z.reduce((s,v)=>s+v.invalidFullWitness,0),zeroKernel:z.reduce((s,v)=>s+v.zeroKernel,0),historyWitnessFailsMenu:z.reduce((s,v)=>s+v.historyWitnessFailsMenu,0),samplingMiss:z.reduce((s,v)=>s+v.samplingMiss,0)};});
 const guarded=[];
 for(const n of [1,2,3])for(const m of names){
  const v=a.fresh.metrics[`capped-exact/${m}/${n}`],inside=a.fresh.metrics[`inside-control/${m}/${n}`];
  if(v.rejected!==0||v.wrongUnique!==120||v.exactAliasAbstained!==55||inside.falseReject!==0)throw Error("unexpected baseline");
  for(const d of k.degrees){const witness=k.metrics[`capped-exact/${d}`].truthAliasWitness,control=k.metrics[`inside-control/${d}`].insideWitness;
   guarded.push({policy:m,reads:n,degree:d,exactAliasWitnessedAbstentions:witness,exactAliasUnwitnessedSingletons:v.wrongUnique-witness,insideFalseRejections:inside.falseReject,insideWitnessedAbstentions:control,insideRawCorrectSingletons:inside.correctUnique,scope:"Post-hoc application of shared full-menu structural guard to existing frozen decisions; no acquisition policy change."});
  }
 }
 const dict=e.makeDictionary(),interior={cases:0,emptyChallenges:0,nonemptyChallenges:0,chosenAlias:0,chosenRobust:0,byPool:{},allScoresTied:0,zeroBest:0};
 for(const {packet:q,truth:t} of g.freshCases().rows.filter(z=>z.truth.regime==="interior-alias")){
  const c=dict.map(l=>p.fit(l,q.history,q.bound)).filter(Boolean),alts=p.challenges().map(l=>p.fit(l,q.history,q.bound)).filter(Boolean),r=p.rank("challenge",c,alts,q.history,q.menu,q.menu,q.bound),z=r[0],delta=t.delta[q.menu.findIndex(a=>a.id===z.id)],s=interior.byPool[alts.length]||(interior.byPool[alts.length]={cases:0,robust:0,alias:0});
  interior.cases++;interior.emptyChallenges+=+!alts.length;interior.nonemptyChallenges+=+!!alts.length;interior.chosenAlias+=+(Math.abs(delta)<1e-10);interior.chosenRobust+=+(Math.abs(delta)>4*q.bound);interior.allScoresTied+=+r.every(a=>Math.abs(a.score-z.score)<1e-10);interior.zeroBest+=+(z.score<1e-10);s.cases++;s.robust+=+(Math.abs(delta)>4*q.bound);s.alias+=+(Math.abs(delta)<1e-10);
 }
 return {schema:"holos.m31.regime-witness-summary.v1",budgets,gains,degreeSweep,guarded,interior,tie:t.tie,scope:"Retrospective oracle over tested policy set, not deployable classifier or universal bound. Geometry groups use public history/menu coordinate sets only, but best group policy selected using scored truth. No learned router validated. Guard outcomes are post-hoc scoring of exact full-channel witnesses, not new independent runs. No absence-of-witness claim beyond certified rank within declared polynomial degree."};
}
function run(){return regimeAudit(require("./m31-design-challenge-result.json"),require("./m31-kernel-result.json"),require("./m31-design-ties-result.json"),require("./m31-frozen-design.js"),require("./m31-grammar-expansion.js"),require("./m31-design-challenge.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,regimeAudit};
