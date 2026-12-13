"use strict";
function createCases(){
 const seed=17392017;let s=seed;const rand=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
 const rows=[];
 for(const type of ["parallel","strong","weak","partial","competition"])for(let i=0;i<120;i++){
  const swap=rand()<.5,orient=rand()<.5?-1:1,vec=(x,y)=>swap?[orient*y,x]:[x,orient*y];
  const q=128*(2*rand()-1),bound=64,actual=rand()<.5?3:Math.floor(3*rand()),law=vec(1,actual);
  const grammar=shuffle([vec(1,0),vec(1,1),vec(1,2),vec(2,0)]);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const samples=[0,256,-256,128,-128,64].map(x=>{const u=vec(x,0);return {u,y:q+dot(law,u)+bound*(2*rand()-1)}});
  const menuSpec=type==="parallel"?[[256,0,1],[-128,0,2]]:type==="strong"?[[256,0,1],[0,400,1],[0,1,1]]:type==="weak"?[[256,0,1],[0,1,1],[0,-2,2]]:type==="partial"?[[256,0,1],[0,36,1],[0,-28,2]]:[[0,36,1],[0,400,3],[0,-100,1],[256,0,1]];
  const menu=shuffle(menuSpec.map(([x,y,cost])=>({u:vec(x,y),cost}))).map((a,k)=>({...a,id:"a"+k}));
  const future=menu.map(a=>({id:a.id,u:a.u,y:q+dot(law,a.u)+bound*(2*rand()-1)}));
  rows.push({packet:{grammar,bound,prior:[-128,128],train:samples.slice(0,3),validate:samples.slice(3),menu,threshold:.12},truth:{type,law,q,future,baselineRandom:rand(),baselineEligible:rand()}});
 }
 shuffle(rows);return {seed,rows:rows.map((x,i)=>({packet:{id:"p"+String(i).padStart(4,"0"),...x.packet},truth:{id:"p"+String(i).padStart(4,"0"),...x.truth}}))};
}
function chooseRegime(p,investigate){
 const rows=investigate(p).set.candidates, b=p.bound;
 const dot=(a,u)=>a[0]*u[0]+a[1]*u[1];
 // Integral over q of the uniform-error CDF, evaluated at the two q endpoints.
 const pos=x=>Math.max(0,x),prim=x=>(pos(x+b)**2-pos(x-b)**2)/(4*b);
 const cdf=(x,l,h,shift)=>h===l?Math.max(0,Math.min(1,(x-l-shift+b)/(2*b))):Math.max(0,Math.min(1,(prim(x-l-shift)-prim(x-h-shift))/(h-l)));
 const all=p.menu.map(a=>{
  const shifts=rows.map(r=>dot(r.law,a.u)),range=rows.map((r,i)=>[r.interval[0]+shifts[i]-b,r.interval[1]+shifts[i]+b]);
  let disjoint=0,expected=0;
  for(let i=0;i<rows.length;i++)for(let j=0;j<rows.length;j++)if(i!==j){
   if(i<j&&(range[i][1]<range[j][0]||range[j][1]<range[i][0]))disjoint++;
   expected+=(cdf(range[j][0],...rows[i].interval,shifts[i])+1-cdf(range[j][1],...rows[i].interval,shifts[i]))/rows.length;
  }
  return {id:a.id,cost:a.cost,disjoint,expected,utility:expected/a.cost};
 });
 if(rows.length<2)return {decision:"retain",reason:"no_pair_target",analysis:all};
 const same=rows.every(r=>r.interval.every((x,j)=>x===rows[0].interval[j]))&&p.menu.every(a=>rows.every(r=>dot(r.law,a.u)===dot(rows[0].law,a.u)));
 if(same)return {decision:"expand",reason:"equal_response_maps",analysis:all};
 const sorted=[...all].sort((a,b)=>b.utility-a.utility||a.cost-b.cost||a.id.localeCompare(b.id));
 const best=sorted[0];
 if(best.utility>=p.threshold)return {decision:"measure",reason:best.disjoint?"guaranteed_pair":"expected_elimination",action:best.id,analysis:all};
 return {decision:"retain",reason:"below_utility_threshold",analysis:all};
}
function reference(p){
 const obs=[...p.train,...p.validate],b=p.bound,dot=(a,u)=>a.reduce((s,x,i)=>s+x*u[i],0);
 const rows=p.grammar.map(law=>{const residual=obs.map(s=>s.y-dot(law,s.u));return {law,lo:Math.max(...residual)-b,hi:Math.min(...residual)+b};}).filter(r=>r.lo<=r.hi);
 // Independent piecewise-linear trapezoid integration of P(Y outside rival interval | q).
 function integrate(r,shift,L,H){
  if(r.hi===r.lo)throw Error("unexpected zero support");
  const f=q=>Math.max(0,Math.min(1,(L-q-shift+b)/(2*b)))+Math.max(0,Math.min(1,(q+shift+b-H)/(2*b)));
  const cuts=[r.lo,r.hi,L-shift-b,L-shift+b,H-shift-b,H-shift+b].filter(x=>x>=r.lo&&x<=r.hi).sort((a,b)=>a-b);
  let area=0;for(let i=1;i<cuts.length;i++)area+=(cuts[i]-cuts[i-1])*(f(cuts[i])+f(cuts[i-1]))/2;
  return area/(r.hi-r.lo);
 }
 const actions=p.menu.map(a=>{
  let expected=0,guaranteedPairs=0;
  for(let i=0;i<rows.length;i++)for(let j=0;j<rows.length;j++)if(i!==j){
   const r=rows[i],v=rows[j],si=dot(r.law,a.u),sj=dot(v.law,a.u),L=v.lo+sj-b,H=v.hi+sj+b;
   expected+=integrate(r,si,L,H)/rows.length;
   if(i<j&&(r.hi+si+b<L||H<r.lo+si-b))guaranteedPairs++;
  }
  return {id:a.id,cost:a.cost,expected,utility:expected/a.cost,guaranteedPairs};
 });
 const equal=rows.every(r=>r.lo===rows[0].lo&&r.hi===rows[0].hi)&&p.menu.every(a=>rows.every(r=>dot(r.law,a.u)===dot(rows[0].law,a.u)));
 const best=[...actions].sort((a,b)=>b.utility-a.utility||a.cost-b.cost||a.id.localeCompare(b.id))[0];
 return {rows,actions,decision:equal?"expand":best.utility>=p.threshold?"measure":"retain",reason:equal?"equal_response_maps":best.utility>=p.threshold?(best.guaranteedPairs?"guaranteed_pair":"expected_elimination"):"below_utility_threshold",action:!equal&&best.utility>=p.threshold?best.id:null};
}
function benchmark(createCases,chooseRegime,reference,investigate,oldChoose){
 const {seed,rows}=createCases(),assert=(x,m)=>{if(!x)throw Error(m)},rnd=x=>Number(x.toFixed(9));
 const counts={},reasons={},byType={},errors=[],policies={};
 const init=()=>({cases:0,reads:0,cost:0,expectedEliminations:0,actualEliminations:0,zeroEliminationReads:0,rejections:0,wrongUniqueLaw:0});
 for(const k of ["utility","randomPositive","randomEligible","fixedFirst","oldGuaranteed"])policies[k]=init();
 let correctAction=0,correctDecision=0,correctReason=0,utilityChecks=0,partialCases=0,oldPartialAbstains=0,partialReads=0,partialEliminations=0,partialZero=0;
 const examples={};
 for(const {packet:p,truth:t} of rows){
  const ref=reference(p),out=chooseRegime(p,investigate),old=oldChoose(p,investigate);
  assert(p.id===t.id&&ref.rows.length===3,"fixture candidate count");
  assert(ref.actions.every(a=>Math.abs(a.utility-out.analysis.find(x=>x.id===a.id).utility)<1e-8),"independent utility mismatch");
  utilityChecks+=ref.actions.length;
  counts[ref.decision]=(counts[ref.decision]||0)+1;reasons[ref.reason]=(reasons[ref.reason]||0)+1;
  correctDecision+=+(ref.decision===out.decision);correctReason+=+(ref.reason===out.reason);correctAction+=+(ref.decision===out.decision&&(ref.decision!=="measure"||ref.action===out.action));
  if(ref.decision!==out.decision||ref.reason!==out.reason||ref.decision==="measure"&&ref.action!==out.action)errors.push({id:p.id,expected:ref.decision,actual:out.decision});
  if(!byType[t.type])byType[t.type]={cases:0,measure:0,expand:0,retain:0};byType[t.type].cases++;byType[t.type][ref.decision]++;
  const positive=ref.actions.filter(a=>a.utility>1e-8),eligible=ref.actions.filter(a=>a.utility>=p.threshold);
  const random=(a,u)=>a.length?a[Math.floor(a.length*u)].id:null;
  const decisions={utility:out.action||null,randomPositive:random(positive,t.baselineRandom),randomEligible:random(eligible,t.baselineEligible),fixedFirst:p.menu[0].id,oldGuaranteed:old.action||null};
  for(const [key,id] of Object.entries(decisions)){
   const s=policies[key];s.cases++;if(id===null)continue;
   const a=ref.actions.find(a=>a.id===id),f=t.future.find(a=>a.id===id);
   const post=investigate({...p,validate:[...p.validate,{u:f.u,y:f.y}]}).set,elim=ref.rows.length-post.candidates.length;
   s.reads++;s.cost+=a.cost;s.expectedEliminations+=a.expected;s.actualEliminations+=elim;s.zeroEliminationReads+=+(elim===0);s.rejections+=+post.alarm;s.wrongUniqueLaw+=+(post.uniqueLaw&&!post.candidates.some(r=>r.law.every((x,j)=>x===t.law[j])));
   if(key==="utility"&&ref.reason==="expected_elimination"&&ref.actions.every(x=>x.guaranteedPairs===0)){partialReads++;partialEliminations+=elim;partialZero+=+(elim===0);}
  }
  if(ref.reason==="expected_elimination"&&ref.actions.every(x=>x.guaranteedPairs===0)){partialCases++;oldPartialAbstains+=+(old.decision==="unresolved_overlap");}
  if(!examples[ref.reason])examples[ref.reason]={id:p.id,menu:p.menu,reference:ref.actions.map(a=>({...a,expected:rnd(a.expected),utility:rnd(a.utility)})),decision:out.decision,reason:out.reason,action:out.action||null};
 }
 assert(errors.length===0,"decision mismatch");
 assert(partialCases>0&&oldPartialAbstains===partialCases&&partialReads===partialCases&&partialZero>0&&partialEliminations>0,"borderline test missing");
 for(const s of Object.values(policies)){s.expectedPerCost=s.cost?rnd(s.expectedEliminations/s.cost):null;s.realizedPerCost=s.cost?rnd(s.actualEliminations/s.cost):null;s.expectedEliminations=rnd(s.expectedEliminations);}
 return {schema:"holos.m31-shuffled-regime.v1",seed,cases:rows.length,correctDecision,correctReason,correctAction,utilityChecks,counts,reasons,byType,partial:{cases:partialCases,oldAbstentions:oldPartialAbstains,reads:partialReads,eliminations:partialEliminations,zeroEliminationReads:partialZero},policies,examples,scope:"600 fresh authored truths, shuffled packets and opaque action IDs; no regime labels or future outcomes in investigator packet. One read maximum, costs 1–3, common budget cap 3. Utility is expected candidate elimination per cost under equal weights over compatible laws, uniform intercept on each data-only interval, independent uniform bounded noise; not entropy or true outside-grammar probability. Retain is a predeclared 0.12 utility threshold, not a proof of impossibility. Reference uses separate piecewise-linear integration and fit. No independent custody, global multi-step optimum or empirical calibration of the design prior."};
}
function run(){const {investigate}=require("./m31-investigator.js"),{generate}=require("./m31-generator.js"),{choose}=require("./m31-channel-audit.js");const result=benchmark(createCases,chooseRegime,reference,investigate,choose);const b=generate(),worked=[];for(let i=0;i<b.truth.length;i++){const t=b.truth[i],p=b.publicCases[i];if(t.scenario!=="narrow-prior"||t.priorContainsTruth)continue;const o=investigate(p);if(o.bayes.uniqueLaw&&o.bayes.candidates[0].law.every((x,j)=>x===t.law[j]))worked.push({id:t.id,truth:t,packet:p,output:o});}if(worked.length!==4)throw Error("worked example mismatch");result.conditionalClaimExample=worked[0];result.conditionalClaimCases=worked.length;return result;}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,createCases,chooseRegime,reference,benchmark};
