"use strict";
function generateChallenge(){
 const seed=22873191;let s=seed;const rng=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};
 const sample=a=>a[Math.floor(rng()*a.length)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
 const phi=([x,y])=>[x,y,x*x,x*y,y*y,y*y*y],dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
 const rows=[],types=["inside","near","far","quadratic","outside-dictionary","fractional","restricted"];
 const grammar=[[1,0,0,0,0,0],[1,1,0,0,0,0],[1,2,0,0,0,0],[2,0,0,0,0,0]];
 const menu0=[[0,2],[0,-2],[0,1],[0,-1],[2,2],[-2,2],[2,-2],[-2,-2],[1,1],[-1,-1],[2,0],[-2,0]];
 const hold0=[[1,3],[-1,-3],[3,1],[-3,1]];
 for(const type of types)for(let j=0;j<120;j++){
  let law=[1,0,0,0,0,0];
  if(type==="inside")law=[...sample(grammar.slice(0,3))];
  else if(type==="near")law[1]=sample([-1,3]);
  else if(type==="far")law[1]=sample([-4,4]);
  else if(type==="quadratic"){law[1]=sample([-2,-1,0,1,2]);law[sample([3,4])]=sample([-3,-2,-1,1,2,3]);}
  else if(type==="outside-dictionary"){law[1]=sample([0,1,2]);law[5]=sample([-2,-1,1,2]);}
  else if(type==="fractional")law[1]=sample([-1.5,.5,2.5,3.5]);
  else law[1]=sample([-4,-1,3,4]);
  const q=2*rng()-1,bound=.22,observe=u=>q+dot(law,phi(u))+bound*(2*rng()-1);
  const initial=[[-2,0],[-1,0],[0,0],[1,0],[2,0],[.5,0]].map(u=>({u,y:observe(u)}));
  const menu=shuffle((type==="restricted"?[[3,0],[-3,0],[1.5,0],[-1.5,0]]:menu0).map(u=>({u,cost:1}))).map((x,i)=>({...x,id:"a"+i}));
  const hold=shuffle((type==="restricted"?[[4,0],[-4,0]]:hold0).map(u=>({u,cost:1}))).map((x,i)=>({...x,id:"v"+i}));
  const future=[...menu,...hold].map(a=>({id:a.id,u:a.u,y:observe(a.u)}));
  rows.push({packet:{grammar:grammar.map(x=>[...x]),bound,initial,menu,hold,budget:3,proposalCap:4},truth:{type,law,q,future}});
 }
 shuffle(rows);
 return {seed,rows:rows.map((r,i)=>({packet:{id:"g"+String(i).padStart(4,"0"),...r.packet},truth:{id:"g"+String(i).padStart(4,"0"),...r.truth}}))};
}
function makeDictionary(){
 // Fixed, public hypothesis language, chosen without generator outputs.
 // Integer affine slopes in [-4,4], optionally one quadratic term in [-3,3].
 const rows=[];
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
  rows.push([a,b,0,0,0,0]);
  for(const j of [2,3,4])for(let c=-3;c<=3;c++)if(c){const l=[a,b,0,0,0,0];l[j]=c;rows.push(l);}
 }
 return rows;
}
function proposeAndTest(p,observe,dictionary,mode="active",validationLimit=1){
 const phi=([x,y])=>[x,y,x*x,x*y,y*y,y*y*y],dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),key=a=>a.join(","),oldKeys=new Set(p.grammar.map(key));
 const fit=(l,samples)=>{const residual=samples.map(s=>s.y-dot(l,phi(s.u)));const lo=Math.max(...residual)-p.bound,hi=Math.min(...residual)+p.bound;return lo<=hi+1e-10?{law:l,lo,hi}:null;};
 let samples=[...p.initial],candidates=dictionary.map(l=>fit(l,samples)).filter(Boolean);
 const initialExtensions=candidates.filter(r=>!oldKeys.has(key(r.law))).length,initialPool=candidates.length,initialOld=candidates.filter(r=>oldKeys.has(key(r.law))).length;
 const used=new Set(),trace=[];let stop="budget",proposals=[],validation=null,extensionAttempted=false;
 let rngState=Number(p.id.slice(1))+714923;const rand=()=>{rngState^=rngState<<13;rngState^=rngState>>>17;rngState^=rngState<<5;return ((rngState>>>0)+.5)/4294967296};
 function rank(rows,actions){
  const old=rows.filter(r=>oldKeys.has(key(r.law))),other=rows.filter(r=>!oldKeys.has(key(r.law)));
  return actions.map(a=>{
   const v=phi(a.u),ranges=rows.map(r=>({lo:r.lo+dot(r.law,v)-p.bound,hi:r.hi+dot(r.law,v)+p.bound}));
   const disjoint=(a,b)=>a.hi+1e-10<b.lo||b.hi+1e-10<a.lo;
   let sep=0,contrast=0;
   for(let i=0;i<ranges.length;i++)for(let j=i+1;j<ranges.length;j++)sep+=+disjoint(ranges[i],ranges[j]);
   for(const r of old)for(const s of other){const x={lo:r.lo+dot(r.law,v)-p.bound,hi:r.hi+dot(r.law,v)+p.bound},y={lo:s.lo+dot(s.law,v)-p.bound,hi:s.hi+dot(s.law,v)+p.bound};contrast+=+disjoint(x,y);}
   const pairTotal=rows.length*(rows.length-1)/2,oldTotal=old.length*other.length;
   const equality=rows.every(r=>r.lo===rows[0].lo&&r.hi===rows[0].hi&&dot(r.law,v)===dot(rows[0].law,v));
   const utility=((oldTotal?.5:1)*(pairTotal?sep/pairTotal:0)+(oldTotal?.5*contrast/oldTotal:0))/a.cost;
   return {id:a.id,utility,equality,sep,contrast,cost:a.cost};
  }).sort((a,b)=>b.utility-a.utility||a.cost-b.cost||a.id.localeCompare(b.id));
 }
 function consume(a,phase){
  if(used.has(a.id))throw Error("repeated action");
  const before=candidates.length,oldBefore=candidates.filter(r=>oldKeys.has(key(r.law))).length,obs=observe(a.id);
  if(obs.id!==a.id||obs.u.some((v,i)=>v!==a.u[i]))throw Error("invalid observation");
  used.add(a.id);samples.push({u:a.u,y:obs.y});
  // Refit whole dictionary to avoid cumulative rounding and certify consistency.
  candidates=candidates.map(r=>fit(r.law,samples)).filter(Boolean);
  trace.push({phase,id:a.id,u:a.u,cost:a.cost,before,after:candidates.length,oldBefore,oldAfter:candidates.filter(r=>oldKeys.has(key(r.law))).length});
 }
 for(let k=0;k<p.budget;k++){
  const old=candidates.filter(r=>oldKeys.has(key(r.law)));
  if(!candidates.length){stop="dictionary_inadequate";break;}
  if(!old.length&&candidates.length<=p.proposalCap){stop="extension_ready";break;}
  if(old.length===1&&candidates.length===1){stop="original_only";break;}
  const avail=p.menu.filter(a=>!used.has(a.id));if(!avail.length){stop="menu_exhausted";break;}
  const ranked=rank(candidates,avail);
  if(ranked.every(x=>x.equality)){stop="channel_equivalence";break;}
  const positive=ranked.filter(x=>x.utility>1e-12);
  // Overlap alone is not an impossibility certificate. Stop only for this simple guarantee-based acquisition rule.
  if(!positive.length){stop="no_guaranteed_separation";break;}
  const chosen=mode==="random"?positive[Math.floor(rand()*positive.length)]:positive[0];
  consume(avail.find(a=>a.id===chosen.id),"discovery");
 }
 const oldRemaining=candidates.filter(r=>oldKeys.has(key(r.law))).length;
 if(!oldRemaining&&candidates.length>0&&candidates.length<=p.proposalCap){
  extensionAttempted=true;proposals=candidates.map(r=>r.law);
  // Reserved generic measurement, independent noise and not used to construct proposed set.
  for(let v=0;v<validationLimit&&candidates.length;v++){
  const available=p.hold.filter(a=>!used.has(a.id));
  const ranked=rank(candidates,available),chosen=ranked[0];
  if(chosen&&!ranked.every(x=>x.equality)&&chosen.utility>0){consume(p.hold.find(a=>a.id===chosen.id),"validation");}
  else if(chosen&&p.hold.length&&candidates.length===1){consume(p.hold.find(a=>a.id===chosen.id),"validation");}
  else if(chosen&&p.hold.length){consume(p.hold.find(a=>a.id===chosen.id),"validation");}
  }
  validation={performed:trace.some(x=>x.phase==="validation"),remaining:candidates.map(r=>r.law)};
 }
 return {id:p.id,initialPool,initialExtensions,initialOld,oldRemaining,stop,extensionAttempted,proposals,validation,final:candidates.map(r=>r.law),trace,claimScope:"conditional on finite polynomial dictionary and noise bound; no claim of absolute truth"};
}
function expansionAudit(generateChallenge,makeDictionary,proposeAndTest){
 const {seed,rows}=generateChallenge(),dict=makeDictionary(),key=x=>x.join(","),keys=new Set(dict.map(key)),assert=(v,m)=>{if(!v)throw Error(m)},rnd=x=>Number(x.toFixed(9));
 const init=()=>({cases:0,inside:0,outside:0,outsideRepresentable:0,outsideUnrepresentable:0,proposedCases:0,proposals:0,trueProposalCases:0,falseProposals:0,allWrongProposalCases:0,representableProposalRecallCount:0,correctExtensionCases:0,wrongExtensionCases:0,uniqueCorrectExtension:0,uniqueWrongExtension:0,refutedOriginal:0,falseOriginalRefutations:0,abstentionsOutside:0,emptyDictionary:0,restrictedCertificate:0,finalTruthRetained:0,reads:0,validationReads:0,validationRemoved:0,chanceExpectedHits:0,chanceEligibleCases:0,proposalCountHistogram:{},stopHistogram:{}});
 const totals={active:init(),random:init()},byType={},examples={};
 for(const {packet:p,truth:t} of rows){
  const inside=p.grammar.some(x=>key(x)===key(t.law)),representable=keys.has(key(t.law));
  if(!byType[t.type])byType[t.type]={active:init(),random:init()};
  for(const mode of ["active","random"]){
   const transcript=[],out=proposeAndTest(p,id=>{const a=t.future.find(x=>x.id===id);assert(a,"unauthorized measurement");transcript.push(id);return a;},dict,mode);
   assert(out.trace.length===transcript.length&&out.trace.every((x,i)=>x.id===transcript[i])&&new Set(transcript).size===transcript.length,"access ledger");
   assert(out.trace.filter(x=>x.phase==="discovery").length<=p.budget&&out.trace.filter(x=>x.phase==="validation").length<=1,"budget");
   const has=out.proposals.some(x=>key(x)===key(t.law)),finalHas=out.final.some(x=>key(x)===key(t.law)),n=out.proposals.length;
   assert(!out.extensionAttempted||out.oldRemaining===0&&n<=p.proposalCap&&n>0,"unjustified extension");
   assert(!inside||out.oldRemaining>0&&finalHas,"true old grammar excluded with valid error");
   assert(!representable||finalHas,"dictionary truth excluded with valid error");
   for(const s of [totals[mode],byType[t.type][mode]]){
    s.cases++;s.inside+=+inside;s.outside+=+!inside;s.outsideRepresentable+=+(!inside&&representable);s.outsideUnrepresentable+=+(!inside&&!representable);
    s.proposedCases+=+(n>0);s.proposals+=n;s.trueProposalCases+=+has;s.falseProposals+=n-(has?1:0);s.allWrongProposalCases+=+(n>0&&!has);
    s.representableProposalRecallCount+=+(!inside&&representable&&has);
    s.correctExtensionCases+=+(n>0&&finalHas);s.wrongExtensionCases+=+(n>0&&out.final.length>0&&!finalHas);
    s.uniqueCorrectExtension+=+(n>0&&out.final.length===1&&finalHas);s.uniqueWrongExtension+=+(n>0&&out.final.length===1&&!finalHas);
    s.refutedOriginal+=+(out.oldRemaining===0);s.falseOriginalRefutations+=+(inside&&out.oldRemaining===0);s.abstentionsOutside+=+(!inside&&!n);
    s.emptyDictionary+=+(out.final.length===0);s.restrictedCertificate+=+(out.stop==="channel_equivalence");s.finalTruthRetained+=+finalHas;s.reads+=out.trace.length;s.validationReads+=+!!out.validation?.performed;s.validationRemoved+=n? n-out.final.length:0;
    if(n&&out.initialExtensions>0&&!inside&&representable){s.chanceExpectedHits+=n/out.initialExtensions;s.chanceEligibleCases++;}
    s.proposalCountHistogram[n]=(s.proposalCountHistogram[n]||0)+1;s.stopHistogram[out.stop]=(s.stopHistogram[out.stop]||0)+1;
   }
   if(mode==="active"&&!examples[t.type])examples[t.type]={id:p.id,truthLaw:t.law,initialPool:out.initialPool,initialExtensions:out.initialExtensions,stop:out.stop,proposed:out.proposals,final:out.final.length<=8?out.final:null,finalCount:out.final.length,trace:out.trace};
  }
 }
 for(const s of [...Object.values(totals),...Object.values(byType).flatMap(x=>Object.values(x))]){
  s.chanceExpectedHits=rnd(s.chanceExpectedHits);s.proposalRecallOutside=s.outside?rnd(s.trueProposalCases/s.outside):null;s.proposalRecallRepresentable=s.outsideRepresentable?rnd(s.representableProposalRecallCount/s.outsideRepresentable):null;
  s.falseProposalFraction=s.proposals?rnd(s.falseProposals/s.proposals):null;s.meanProposalsPerAttempt=s.proposedCases?rnd(s.proposals/s.proposedCases):null;
 }
 assert(totals.active.falseOriginalRefutations===0&&totals.active.trueProposalCases>0,"loop control");
 assert(byType.restricted.active.proposedCases===0&&byType.restricted.active.restrictedCertificate===120,"restricted channel control");
 return {schema:"holos.m31-grammar-extension.v1",seed,baseTruths:rows.length,dictionarySize:dict.length,totals,byType,examples,scope:"Fresh authored finite dictionary search, not arbitrary law discovery or independent custody. Candidate coefficients integer [-4,4] with at most one quadratic term, coefficient [-3,3], continuous intercept. Fixed ordinary polynomial response menu independent of hidden law; restricted cases x-only. Investigator only queries authorized observations, at most three discovery reads plus one reserved validation. Random positive-separation acquisition comparator shares maximum budget, not necessarily identical spent cost. Chance baseline is expected truth inclusion by uniformly drawing the same number of proposals from initially compatible non-grammar dictionary; it does not use acquired data and is not an equal-information competitor. No extension while original grammar remains compatible; no arbitrary truncation if more than four feasible proposals. All structural assertions remain conditional on declared dictionary and bound. False proposal means coefficient vector differs from true one, not that it was incompatible at proposal time."};
}
function run(){return expansionAudit(generateChallenge,makeDictionary,proposeAndTest);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,generateChallenge,makeDictionary,proposeAndTest,expansionAudit};
