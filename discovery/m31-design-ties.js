"use strict";
function tieAudit(p,e,g){
 const dict=e.makeDictionary(),key=x=>x.join(","),assert=(x,m)=>{if(!x)throw Error(m)};
 const s={attempts:0,correctUnique:0,wrongUnique:0,rejected:0,ambiguous:0,changedAction:0,originalCreationCases:0,creationCasesRefuted:0,creationCasesWrongUnique:0,originalWrongSurvivorsRefuted:0,zeroChallengeSignal:0,details:[]};
 for(const {packet:q,truth:t} of e.generateChallenge().rows){
  const observe=id=>t.future.find(x=>x.id===id),o=e.proposeAndTest(q,observe,dict,"active",0);
  if(!o.extensionAttempted)continue;
  const data=[...q.initial,...o.trace.map(x=>observe(x.id))],current=o.proposals.map(l=>p.fit(l,data,q.bound)),alts=p.challenges().map(l=>p.fit(l,data,q.bound)).filter(Boolean);
  const rank=p.rank("historical",current,alts,data,q.hold,q.hold,q.bound),old=rank[0],best=[...rank].sort((a,b)=>b.internal-a.internal||(Math.abs(b.contrast-a.contrast)>1e-10?b.contrast-a.contrast:0)||a.u[0]-b.u[0]||a.u[1]-b.u[1]||a.id.localeCompare(b.id))[0];
  const next=a=>current.filter(l=>p.fit(l.law,[...data,observe(a.id)],q.bound)),before=next(old),after=next(best),correct=after.length===1&&key(after[0].law)===key(t.law);
  s.attempts++;s.changedAction+=+(old.id!==best.id);s.zeroChallengeSignal+=+(best.contrast<1e-10);s[!after.length?"rejected":after.length>1?"ambiguous":correct?"correctUnique":"wrongUnique"]++;
  const wrong=before.length===1&&key(before[0].law)!==key(t.law);
  if(wrong&&current.length>1){s.originalCreationCases++;s.creationCasesRefuted+=+!after.length;s.creationCasesWrongUnique+=+(after.length===1&&key(after[0].law)!==key(t.law));s.details.push({id:q.id,old:old.u,selected:best.u,primary:best.internal,contrast:best.contrast,remaining:after.length});}
  if(wrong&&current.length===1)s.originalWrongSurvivorsRefuted+=+!after.length;
  assert(best.internal===old.internal,"changed primary");
 }
 const design={};
 for(const {packet:q,truth:t} of g.freshCases().rows){
  const scores=p.design(q.history,q.menu),a=q.menu.map(a=>({...a,score:scores(a.u)})).sort((a,b)=>Math.abs(b.score-a.score)>1e-10?b.score-a.score:a.id.localeCompare(b.id))[0],index=q.menu.findIndex(x=>x.id===a.id),delta=t.delta[index],z=design[t.regime]||(design[t.regime]={cases:0,selectedExactAlias:0,selectedRobustContrast:0,availableExactAlias:0,availableRobustContrast:0,points:{}});
  z.cases++;z.selectedExactAlias+=+(Math.abs(delta)<1e-10);z.selectedRobustContrast+=+(Math.abs(delta)>4*q.bound);z.availableExactAlias+=t.delta.filter(x=>Math.abs(x)<1e-10).length;z.availableRobustContrast+=t.delta.filter(x=>Math.abs(x)>4*q.bound).length;z.points[a.u.join(",")]=(z.points[a.u.join(",")]||0)+1;
 }
 assert(s.originalCreationCases===14,"historical creations");return {tie:s,design};
}
function run(){return tieAudit(require("./m31-frozen-design.js"),require("./m31-grammar-expansion.js"),require("./m31-design-challenge.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,tieAudit};
