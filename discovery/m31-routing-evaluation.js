"use strict";
function heldoutCases(seed=92317631){
 let s=seed;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};
 const pick=a=>a[Math.floor(rand()*a.length)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
 const regimes=["axis","diagonal","interior-alias","boundary-alias","capped-exact","high-degree","sum-direction","weak-contrast","rational","inside-control"],rows=[],dot=(l,[x,y])=>l[0]*x+l[1]*y+l[2]*x*x+l[3]*x*y+l[4]*y*y;
 for(const regime of regimes)for(let i=0;i<60;i++){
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
function evaluateRouting(p,e,k,router,heldout){
 const seed=92317631,base=heldout(seed),dict=e.makeDictionary(),key=x=>x.join(","),assert=(x,m)=>{if(!x)throw Error(m)},names=p.names,round=x=>Number(x.toFixed(8));
 const challenge=p.challenges(),rows=[],acceptance={},stress={};
 const transform=(row,swap,scale)=>{
  const {packet:q,truth:t}=row,xy=u=>swap?[u[1],u[0]]:u;
  const history=q.history.map((x,i)=>({u:xy(x.u),y:t.initialMeans[i]+scale*(x.y-t.initialMeans[i])})),menu=q.menu.map(a=>({...a,u:xy(a.u)})),future=t.future.map(x=>({...x,u:xy(x.u),y:x.mean+scale*(x.y-x.mean)}));
  const law=swap?[t.law[1],t.law[0],t.law[4],t.law[3],t.law[2],0]:t.law;
  return {packet:{...q,history,menu},truth:{...t,law,future}};
 };
 function paths(q,t,names,initial){
  const traces={};const obs=id=>{const a=t.future.find(x=>x.id===id);return {id:a.id,u:a.u,y:a.y};};
  const initialAlt=initial.length?challenge.map(l=>p.fit(l,q.history,q.bound)).filter(Boolean):[];
  for(const name of names){
   let data=[...q.history],current=initial,alts=initialAlt,available=[...q.menu],reads=0;
   const out=[];
   for(let n=1;n<=3;n++){
    if(current.length&&available.length){
     const a=p.rank(name,current,alts,data,available,q.menu,q.bound)[0];data.push(obs(a.id));available=available.filter(x=>x.id!==a.id);reads++;
     current=current.map(r=>p.fit(r.law,data,q.bound)).filter(Boolean);alts=alts.map(r=>p.fit(r.law,data,q.bound)).filter(Boolean);
    }
    out.push({reads,data:[...data],remaining:current.map(r=>r.law),reject:!current.length});
   }
   traces[name]=out;
  }
  return traces;
 }
 for(const swap of [false,true])for(const original of base.rows){
  const {packet:q,truth:t}=transform(original,swap,1),initial=dict.map(l=>p.fit(l,q.history,q.bound)).filter(Boolean);
  assert(initial.length===1&&key(initial[0].law)===key(t.law),"fresh nominal singleton");
  const traces=paths(q,t,names,initial),domain=swap?"swapped":"same_geometry";
  const row={id:q.id,domain,regime:t.regime,inside:t.inside,policies:{},route:{}};
  for(let n=1;n<=3;n++){
   row.policies[n]=Object.fromEntries(names.map(m=>[m,{reject:traces[m][n-1].reject,reads:traces[m][n-1].reads}]));
   const route=router.route(q,n),z=traces[route.policy][n-1];row.route[n]={...route,reject:z.reject,reads:z.reads};
   if(n===3){
    const a=router.acceptance({history:z.data,menu:q.menu,bound:q.bound,dictionary:dict,complete:true},p,k,3,Number(q.id.slice(1))+1709);
    const group=acceptance[domain]??={};const s=group[t.regime]??={cases:0,conditional_identification:0,certified_ambiguity:0,unresolved_adequacy:0,rejection:0,wrongConditional:0,falseReject:0,invalidWitness:0};
    s.cases++;s[a.status]++;s.wrongConditional+=+(a.status==="conditional_identification"&&!t.inside);s.falseReject+=+(a.status==="rejection"&&t.inside);
    if(a.witness?.type==="nonzero_kernel_perturbation")s.invalidWitness+=+!k.verify([...z.data,...q.menu].map(x=>x.u),a.witness.perturbation);
   }
  }
  rows.push(row);
 }
 // Noise stress is paired on the same nominal inside truths; assumed bound is unchanged.
 for(const scale of [1,1.25,2])for(const original of base.rows.filter(x=>x.truth.inside)){
  const {packet:q,truth:t}=transform(original,false,scale),initial=dict.map(l=>p.fit(l,q.history,q.bound)).filter(Boolean),route=router.route(q,3),z=paths(q,t,[route.policy],initial)[route.policy][2];
  const a=router.acceptance({history:z.data,menu:q.menu,bound:q.bound,dictionary:dict,complete:true},p,k,3,17);
  const s=stress[scale]??={cases:0,initialEmpty:0,falseReject:0,conditionalIdentification:0,ambiguity:0,unresolved:0,reads:0};s.cases++;s.initialEmpty+=+!initial.length;s.falseReject+=+(a.status==="rejection");s.conditionalIdentification+=+(a.status==="conditional_identification");s.ambiguity+=+(a.status==="certified_ambiguity");s.unresolved+=+(a.status==="unresolved_adequacy");s.reads+=z.reads;
 }
 const summaries={};
 for(const domain of ["same_geometry","swapped"])for(let n=1;n<=3;n++){
  const a=rows.filter(x=>x.domain===domain),regimes=[...new Set(a.map(x=>x.regime))],regime={};
  const totals=Object.fromEntries([...names,"router"].map(m=>[m,{rejected:0,reads:0,falseReject:0}]));
  for(const row of a)for(const m of [...names,"router"]){const z=m==="router"?row.route[n]:row.policies[n][m],s=totals[m];s.rejected+=+z.reject;s.reads+=z.reads;s.falseReject+=+(z.reject&&row.inside);}
  let oracle=0,agreement=0;
  for(const r of regimes){
   const g=a.filter(x=>x.regime===r),scores=Object.fromEntries(names.map(m=>[m,g.filter(x=>x.policies[n][m].reject).length])),best=Math.max(...Object.values(scores)),winners=names.filter(m=>scores[m]===best);
   const rejects=g.filter(x=>x.route[n].reject).length,reads=g.reduce((s,x)=>s+x.route[n].reads,0);
   oracle+=best;agreement+=g.filter(x=>winners.includes(x.route[n].policy)).length;
   regime[r]={cases:g.length,fixed:scores,oracle:best,winners,routerRejected:rejects,routerReads:reads,known:g.filter(x=>x.route[n].knownGeometry).length};
  }
  const comparator=n===1?"historical":"challenge",diff=a.map(x=>+x.route[n].reject-+x.policies[n][comparator].reject),mean=diff.reduce((s,x)=>s+x,0)/a.length,se=Math.sqrt(diff.reduce((s,x)=>s+(x-mean)**2,0)/(a.length-1)/a.length);
  summaries[domain+"/"+n]={cases:a.length,known:a.filter(x=>x.route[n].knownGeometry).length,totals,oracle,oracleGap:oracle-totals.router.rejected,heldoutBestPolicyAgreement:agreement,regime,pairedComparison:{comparator,mean:round(mean),approx95:[round(mean-1.96*se),round(mean+1.96*se)],positive:diff.filter(x=>x===1).length,negative:diff.filter(x=>x===-1).length}};
 }
 const controls={};
 const q={history:[{u:[0,0],y:0},{u:[1,0],y:1}],menu:[{u:[0,1]}],bound:.1,dictionary:[[1,0,0,0,0,0]],complete:true};
 const test=(label,packet,expected,kk=k)=>{const z=router.acceptance(packet,p,kk,3,19);assert(z.status===expected,label+" "+z.status);controls[label]=z.status;};
 test("kernel",q,"certified_ambiguity");test("finite_pair",{...q,dictionary:[...q.dictionary,[1,1,0,0,0,0]]},"certified_ambiguity");
 test("empty_complete",{...q,history:[{u:[0,0],y:0},{u:[0,0],y:1}]},"rejection");
 test("empty_incomplete",{...q,complete:false,history:[{u:[0,0],y:0},{u:[0,0],y:1}]},"unresolved_adequacy");
 test("sampling_failure",q,"unresolved_adequacy",{...k,sample:()=>({rank:3,nullity:7,witness:null,completeForClass:true})});
 const full=[];for(let x=0;x<=3;x++)for(let y=0;y<=3;y++)full.push({u:[x/2,y/2],y:x/2});
 test("full_rank_finite",{...q,history:full},"conditional_identification");test("full_rank_incomplete",{...q,history:full,complete:false},"unresolved_adequacy");
 assert(Object.values(acceptance).every(g=>Object.values(g).every(s=>s.invalidWitness===0&&s.falseReject===0)),"matched guard controls");
 return {schema:"holos.m31.routing-evaluation.v1",seed,baseTruths:base.rows.length,pairedMenuStress:true,summary:summaries,acceptance,noiseStress:stress,controls,scope:"Frozen archive-trained exact geometry lookup, tested on fresh same-author random draws from same ten families (60 each) and paired coordinate swaps. No hidden labels at routing time, no independent custody or novel-family guarantee. Router chooses among four fixed policies at initial time, not dynamic regime learning. Held-out regime oracle selects best policy retrospectively, not global upper bound. Best-policy agreement is not hidden-family classification accuracy. Paired normal intervals descriptive, pooled stratified cases, not multiplicity-adjusted; same-geometry and swapped cases are paired, not independent. Noise stress scales actual errors relative to fixed assumed bound on 60 matched inside-control truths, and applies complete finite acceptance; does not establish structural blame. Acceptance scope complete original finite dictionary; exact kernel rank refers to noiseless polynomial evaluation, not continuous noisy parameter uniqueness. Zero false rejection conditional on valid bounds. No external custody."};
}
function run(){return evaluateRouting(require("./m31-frozen-design.js"),require("./m31-grammar-expansion.js"),require("./m31-kernel-witness.js"),require("./m31-routing-policy.js"),heldoutCases);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,heldoutCases,evaluateRouting};
