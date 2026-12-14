"use strict";
function freshCases(){
 const seed=18529317;let s=seed;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};
 const pick=a=>a[Math.floor(rand()*a.length)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
 const regimes=["axis","diagonal","interior-alias","boundary-alias","capped-exact","high-degree","sum-direction","weak-contrast","rational","inside-control"],rows=[],dot=(l,[x,y])=>l[0]*x+l[1]*y+l[2]*x*x+l[3]*x*y+l[4]*y*y;
 for(const regime of regimes)for(let i=0;i<120;i++){
  const B=.22,q=2*rand()-1,c=[pick([-2,-1,1,2]),pick([-2,-1,0,1,2]),0,0,0,0];
  if(rand()<.5)c[pick([2,3,4])]=pick([-2,-1,1,2]);
  const k=pick([-2,-1,1,2]),direction=regime==="diagonal"?"difference":regime==="sum-direction"?"sum":regime==="interior-alias"?"x":"y";
  const coordinate=([x,y])=>direction==="difference"?x-y:direction==="sum"?x+y:direction==="x"?x:y;
  const point=(r,t)=>direction==="difference"?[r+t,t]:direction==="sum"?[r-t,t]:direction==="x"?[r,t]:[t,r];
  const roots=regime==="boundary-alias"?[-2,0,2]:regime==="high-degree"?[-2,-1,0,1,2]:[-1,0,1];
  const delta=u=>{const v=coordinate(u);if(regime==="inside-control")return 0;if(regime==="boundary-alias")return k*v*(v*v-4);if(regime==="high-degree")return k*v*(v*v-1)*(v*v-4);if(regime==="weak-contrast")return .02*k*v*(v*v-1);if(regime==="rational")return k*v*(v*v-1)/(1+v*v);return k*v*(v*v-1);};
  const truth=u=>q+dot(c,u)+delta(u),initial=roots.flatMap(r=>[-1,0,1].map(t=>point(r,t))).map(u=>({u,y:truth(u)+B*(2*rand()-1)}));
  let coords;
  if(["axis","inside-control","weak-contrast","rational"].includes(regime))coords=[[3,1],[-3,1],[1,2],[-1,-2],[0,0],[2,-1]];
  else if(regime==="diagonal")coords=[[2,2],[-2,-2],[2,1],[-1,-2],[1,-1],[-1,1]];
  else if(regime==="sum-direction")coords=[[2,-2],[-2,2],[2,-1],[-1,2],[1,1],[-1,-1]];
  else if(regime==="interior-alias")coords=[[1,0],[-1,0],[0,1],[2,1],[-2,-1],[0,-2]];
  else if(regime==="boundary-alias")coords=[[1,2],[-1,-2],[2,2],[-2,-2],[0,1],[1,-1]];
  else if(regime==="capped-exact")coords=[[3,1],[-3,-1],[2,0],[-2,0],[1,-1],[-1,1]];
  else coords=[[2,2],[-2,-2],[1,1],[-1,-1],[0,.5],[.5,1.5]];
  const menu=shuffle(coords.map(u=>({u,cost:1}))).map((a,j)=>({...a,id:"v"+j}));
  const future=menu.map(a=>({id:a.id,u:a.u,y:truth(a.u)+B*(2*rand()-1),mean:truth(a.u)}));
  rows.push({packet:{history:initial,bound:B,menu},truth:{regime,law:c,q,inside:regime==="inside-control",initialMeans:initial.map(s=>truth(s.u)),future,delta:menu.map(a=>delta(a.u))}});
 }
 shuffle(rows);return {seed,rows:rows.map((r,i)=>({packet:{id:"n"+String(i).padStart(4,"0"),...r.packet},truth:{id:"n"+String(i).padStart(4,"0"),...r.truth}}))};
}
function evaluate(policy,e,freshCases){
 const dict=e.makeDictionary(),key=x=>x.join(","),assert=(x,m)=>{if(!x)throw Error(m)},rnd=x=>Number(x.toFixed(9));
 const init=()=>({cases:0,reads:0,correctUnique:0,wrongUnique:0,rejected:0,ambiguous:0,aliasAbstain:0,wrongConditionalUnique:0,correctConditionalUnique:0,falseReject:0,exactAliasCases:0,exactAliasAbstained:0,exactAliasWrongUnique:0,fullMenuRejectable:0,fullMenuRejectableRejected:0,robustFullMenuRejectable:0,robustFullMenuRejected:0});
 const old={},fresh={},mechanism={created:0,truthPresent:0,truthEliminated:0,chosenStrictlyBest:0,chosenTiedBest:0,transverseAlternativesStrictlyWorse:0,transverseAlternativesTied:0,selectedScores:[],amplitudeReplay:{}};
 function record(s,z,t,truthKey,exactAlias,fullReject,robust){
  s.cases++;s.reads+=z.trace.length;s.exactAliasCases+=+exactAlias;s.fullMenuRejectable+=+fullReject;s.robustFullMenuRejectable+=+robust;
  const correct=z.final.length===1&&t.inside&&key(z.final[0])===truthKey;
  if(!z.final.length){s.rejected++;s.falseReject+=+t.inside;s.fullMenuRejectableRejected+=+fullReject;s.robustFullMenuRejected+=+robust;}
  else if(z.final.length>1)s.ambiguous++;
  else if(correct)s.correctUnique++;else s.wrongUnique++;
  s.aliasAbstain+=+(z.outcome==="alias_abstain");s.correctConditionalUnique+=+(z.outcome==="conditional_unique"&&correct);s.wrongConditionalUnique+=+(z.outcome==="conditional_unique"&&!correct);
  s.exactAliasAbstained+=+(exactAlias&&(z.outcome==="alias_abstain"||z.outcome==="ambiguous"));s.exactAliasWrongUnique+=+(exactAlias&&z.outcome==="conditional_unique"&&!correct);
 }
 for(const {packet:p,truth:t} of e.generateChallenge().rows){
  const obs=id=>t.future.find(x=>x.id===id),o=e.proposeAndTest(p,obs,dict,"active",0),history=[...p.initial,...o.trace.map(x=>obs(x.id))],oldOne=e.proposeAndTest(p,obs,dict,"active",1);
  if(t.type==="outside-dictionary"&&o.extensionAttempted&&o.proposals.length>1&&oldOne.final.length===1){
   mechanism.created++;const present=o.proposals.some(l=>key(l)===key(t.law));mechanism.truthPresent+=+present;mechanism.truthEliminated+=+(present&&!oldOne.final.some(l=>key(l)===key(t.law)));
   const cur=o.proposals.map(l=>policy.fit(l,history,p.bound)),r=policy.rank("historical",cur,[],history,p.hold,p.hold,p.bound),v=oldOne.trace.find(x=>x.phase==="validation"),chosen=r.find(a=>a.id===v.id),large=r.filter(a=>Math.abs(a.u[1])===Math.max(...r.map(a=>Math.abs(a.u[1]))));
   mechanism.chosenStrictlyBest+=+(r.filter(a=>Math.abs(a.internal-chosen.internal)<1e-10).length===1);mechanism.chosenTiedBest+=+(r.filter(a=>Math.abs(a.internal-chosen.internal)<1e-10).length>1);
   mechanism.transverseAlternativesStrictlyWorse+=+large.every(a=>a.internal<chosen.internal-1e-10);mechanism.transverseAlternativesTied+=+large.some(a=>Math.abs(a.internal-chosen.internal)<1e-10);
   mechanism.selectedScores.push({id:p.id,proposalCount:o.proposals.length,chosen:v.u,chosenScore:rnd(chosen.internal),available:r.map(a=>({u:a.u,score:rnd(a.internal)}))});
  }
  if(t.type==="outside-dictionary"||t.type==="fractional"){
   const start=dict.filter(l=>policy.fit(l,p.initial,p.bound));
   for(const a of p.menu){const mag=Math.abs(a.u[1]),k=t.type+"/"+mag+"/"+a.u.join(","),z=mechanism.amplitudeReplay[k]||(mechanism.amplitudeReplay[k]={regime:t.type,amplitude:mag,u:a.u,cases:0,rejected:0});z.cases++;z.rejected+=+!start.some(l=>policy.fit(l,[...p.initial,obs(a.id)],p.bound));}
  }
  if(!o.extensionAttempted)continue;
  const packet={history,proposals:o.proposals,bound:p.bound,menu:p.hold},truthKey=key(t.law),inside=dict.some(l=>key(l)===truthKey);
  for(const name of policy.names)for(const limit of [1,2,3]){const z=policy.validate(packet,obs,name,limit),k=name+"/"+limit,s=old[k]||(old[k]=init());record(s,z,{inside},truthKey,false,false,false);}
 }
 assert(mechanism.created===14&&mechanism.truthPresent===0,"creation ledger");
 assert(old["historical/1"].wrongUnique===26&&old["historical/3"].wrongUnique===0&&old["transverse/1"].wrongUnique===0,"old baselines");
 const generated=freshCases(),prep={baseTruths:generated.rows.length,proposed:0,noProposal:0,maxProposalCount:0,byRegime:{},exactAlias:0,fullMenuRejectable:0,robustFullMenuRejectable:0},examples={};
 for(const {packet:p,truth:t} of generated.rows){
  const proposals=dict.filter(l=>policy.fit(l,p.history,p.bound)),r=prep.byRegime[t.regime]||(prep.byRegime[t.regime]={cases:0,proposed:0,noProposal:0,exactAlias:0,fullMenuRejectable:0,robustFullMenuRejectable:0,initialCounts:{}});
  r.cases++;r.initialCounts[proposals.length]=(r.initialCounts[proposals.length]||0)+1;assert(proposals.some(l=>key(l)===key(t.law)),"nominal law missing");
  prep.maxProposalCount=Math.max(prep.maxProposalCount,proposals.length);if(!proposals.length||proposals.length>4){prep.noProposal++;r.noProposal++;continue;}
  prep.proposed++;r.proposed++;
  const means=[...t.initialMeans,...t.future.map(a=>a.mean)],coords=[...p.history.map(a=>a.u),...p.menu.map(a=>a.u)],diffs=proposals.map(l=>coords.map((u,i)=>means[i]-policy.dot(l,u)));
  const exactAlias=!t.inside&&diffs.some(d=>d.every(x=>Math.abs(x-d[0])<1e-10)),all=[...p.history,...t.future],fullReject=!proposals.some(l=>policy.fit(l,all,p.bound)),robust=diffs.every(d=>Math.max(...d)-Math.min(...d)>4*p.bound+1e-10);
  assert(!exactAlias||!fullReject,"exact alias rejected");assert(!robust||fullReject,"robust refutation not realized");
  prep.exactAlias+=+exactAlias;r.exactAlias+=+exactAlias;prep.fullMenuRejectable+=+fullReject;r.fullMenuRejectable+=+fullReject;prep.robustFullMenuRejectable+=+robust;r.robustFullMenuRejectable+=+robust;
  const packet={...p,proposals},observe=id=>{const a=t.future.find(x=>x.id===id);return {id:a.id,u:a.u,y:a.y};};
  for(const name of policy.names)for(const limit of [1,2,3]){
   const z=policy.validate(packet,observe,name,limit),k=t.regime+"/"+name+"/"+limit,s=fresh[k]||(fresh[k]=init());
   assert(z.trace.length<=limit&&new Set(z.trace.map(a=>a.id)).size===z.trace.length,"read cap");record(s,z,t,key(t.law),exactAlias,fullReject,robust);
   if(limit===1&&!examples[t.regime+"/"+name])examples[t.regime+"/"+name]={id:p.id,proposals:proposals.length,chosen:z.trace[0]?.u,outcome:z.outcome,exactAlias,fullReject};
  }
 }
 for(const s of [...Object.values(old),...Object.values(fresh)])assert(s.cases===s.correctUnique+s.wrongUnique+s.rejected+s.ambiguous,"partition");
 for(const s of Object.values(old))for(const k of ["exactAliasCases","exactAliasAbstained","exactAliasWrongUnique","fullMenuRejectable","fullMenuRejectableRejected","robustFullMenuRejectable","robustFullMenuRejected"])delete s[k];
 return {schema:"holos.m31.frozen-validation-design.v1",policyFreeze:"34c6f8b13ea489f3c89e482ed74096b93293f889",mechanism,old,fresh:{seed:generated.seed,prep,metrics:fresh,examples},scope:"Policy source committed before new authored generator execution; same author, no independent custody. Focused validation fixture, not full expansion: initial history on roots of hidden difference, all 1539 dictionary entries fitted, proposals issued if <=4. Fresh bounded noise .22. Shared challenge-relative alias guard, raw singleton outcomes separate. Truth alias certified over all initial/menu coordinates modulo intercept within 1e-10. Robust rejection sufficient residual spread >4B; realized full-menu rejection distinct. No hidden law, regime or future outcomes supplied. D-opt is one-step regularized full cubic design; no global optimality."};
}
function run(){return evaluate(require("./m31-frozen-design.js"),require("./m31-grammar-expansion.js"),freshCases);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,freshCases,evaluate};
