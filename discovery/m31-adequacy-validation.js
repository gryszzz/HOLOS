"use strict";
function adequacyAudit(e){
 const {rows}=e.generateChallenge(),dict=e.makeDictionary(),key=x=>x.join(","),round=x=>Number(x.toFixed(9)),assert=(v,m)=>{if(!v)throw Error(m)};
 const phi=([x,y])=>[x,y,x*x,x*y,y*y,y*y*y,x*x*x,x*x*y,x*y*y];
 const dot=(l,u)=>{const f=phi(u);return l.reduce((s,v,i)=>s+v*f[i],0)};
 const challenge=[];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let k=5;k<=8;k++)for(let c=-3;c<=3;c++)if(c){const l=[a,b,0,0,0,0,0,0,0];l[k]=c;challenge.push(l);}
 const fit=(law,data,B)=>{const res=data.map(x=>x.y-dot(law,x.u)),lo=Math.max(...res)-B,hi=Math.min(...res)+B;return lo<=hi+1e-10?{law,lo,hi}:null;};
 const range=(r,u,B)=>[r.lo+dot(r.law,u)-B,r.hi+dot(r.law,u)+B];
 const union=rs=>{const out=[];for(const x of rs.sort((a,b)=>a[0]-b[0])){const z=out.at(-1);if(z&&x[0]<=z[1])z[1]=Math.max(z[1],x[1]);else out.push([...x]);}return out;};
 function refute(r,u,rs,B){
  const shift=dot(r.law,u),cdf=(y,q)=>Math.max(0,Math.min(1,(y-q-shift+B)/(2*B)));
  const f=q=>Math.max(0,Math.min(1,1-rs.reduce((s,[l,h])=>s+cdf(h,q)-cdf(l,q),0)));
  if(r.hi-r.lo<1e-10)return f(r.lo);
  const cuts=[r.lo,r.hi,...rs.flatMap(([l,h])=>[l-shift-B,l-shift+B,h-shift-B,h-shift+B]).filter(q=>q>r.lo&&q<r.hi)].sort((a,b)=>a-b);
  let a=0;for(let i=1;i<cuts.length;i++)a+=(cuts[i]-cuts[i-1])*(f(cuts[i])+f(cuts[i-1]))/2;return a/(r.hi-r.lo);
 }
 function ranking(current,alternatives,available,B,policy,id,step){
  return available.map(a=>{
   const rr=current.map(r=>range(r,a.u,B)),merged=union(rr.map(x=>[...x]));let sep=0;
   for(let i=0;i<rr.length;i++)for(let j=i+1;j<rr.length;j++)sep+=+(rr[i][1]+1e-10<rr[j][0]||rr[j][1]+1e-10<rr[i][0]);
   const n=current.length*(current.length-1)/2,internal=n?sep/n:0,contrast=alternatives.length?alternatives.reduce((s,r)=>s+refute(r,a.u,merged,B),0)/alternatives.length:0;
   let x=(Number(id.slice(1))+1)*2654435761+(Number(a.id.slice(1))+1)*1013904223+step*1664525;x|=0;x^=x<<13;x^=x>>>17;x^=x<<5;
   const score=policy==="adequacy"?contrast:policy==="transverse"?Math.abs(a.u[1]):policy==="leverage"?a.u.reduce((s,v)=>s+v*v,0):policy==="random-validation"?(x>>>0)/4294967296:internal;
   return {...a,internal,contrast,score};
  }).sort((a,b)=>b.score-a.score||(policy==="adequacy"?b.internal-a.internal:0)||a.id.localeCompare(b.id));
 }
 const init=()=>({cases:0,attempts:0,correctUnique:0,wrongUnique:0,ambiguous:0,rejected:0,discoveryReads:0,validationReads:0,challengeNonempty:0,trueChallengeRetained:0,wrongByType:{},zeroSignalSelections:0});
 const metrics={},candidateAudit={};
 for(const mode of ["active","random"]){
  const audit={transitions:{},initialWrong:0,initialWrongSurvives:0,newWrong:0,firstRefuted:{},survivorRecords:[],boundary:{survive:0,refuted:0,otherSurvive:0,otherRefuted:0},residualSum:{survive:0,refuted:0},residualN:{survive:0,refuted:0},fractionalFirst:{},fractionalAllActions:{}};
  for(const {packet:p,truth:t} of rows){
   const B=p.bound,observe=id=>t.future.find(x=>x.id===id),o=e.proposeAndTest(p,observe,dict,mode,0);
   const history=[...p.initial,...o.trace.map(x=>observe(x.id))],inside=dict.some(l=>key(l)===key(t.law));
   const initial=o.extensionAttempted?o.proposals.map(l=>fit(l,history,B)):[];
   assert(initial.every(Boolean),"invalid proposal");
   const compatibleChallenge=initial.length?challenge.map(l=>fit(l,history,B)).filter(Boolean):[];
   const oldOne=e.proposeAndTest(p,observe,dict,mode,1),oldThree=e.proposeAndTest(p,observe,dict,mode,3);
   if(t.type==="outside-dictionary"){
    const category=o=>!o.extensionAttempted?"none":!o.final.length?"reject":o.final.length===1?"unique":"ambiguous";
    const trans=category(o)+"->"+category(oldOne);audit.transitions[trans]=(audit.transitions[trans]||0)+1;
    audit.initialWrong+=+(category(o)==="unique");audit.initialWrongSurvives+=+(trans==="unique->unique");audit.newWrong+=+(trans==="ambiguous->unique");
    if(category(oldOne)==="unique"){
     const l=oldOne.final[0],row=fit(l,history,B),v=oldOne.trace.find(x=>x.phase==="validation"),obs=observe(v.id),delta=dot(l,v.u)-dot(t.law,v.u);
     const failure=oldThree.trace.filter(x=>x.phase==="validation").findIndex(x=>x.after===0)+1;
     assert(delta===0&&failure>=2,"alias trace");audit.firstRefuted[failure]=(audit.firstRefuted[failure]||0)+1;
     audit.survivorRecords.push({id:p.id,truth:t.law,law:l,validation:v.u,exactResponseDifference:delta,observedNoise:round(obs.y-t.q-dot(t.law,v.u)),discoveryResidualRange:round(2*B-(row.hi-row.lo)),trueInterceptFits:t.q>=row.lo-1e-10&&t.q<=row.hi+1e-10,boundary:Math.abs(l[0])===4||Math.abs(l[1])===4||l.slice(2,5).some(v=>Math.abs(v)===3),firstRefutation:failure,availableContrast:p.hold.map(a=>({u:a.u,difference:dot(l,a.u)-dot(t.law,a.u)}))});
    }
    for(const r of initial){
     const survived=oldOne.final.some(l=>key(l)===key(r.law)),k=survived?"survive":"refuted";
     const boundary=Math.abs(r.law[0])===4||Math.abs(r.law[1])===4||r.law.slice(2,5).some(v=>Math.abs(v)===3);
     audit.boundary[boundary?k:k==="survive"?"otherSurvive":"otherRefuted"]++;audit.residualSum[k]+=2*B-(r.hi-r.lo);audit.residualN[k]++;
    }
   }
   if(t.type==="fractional"){
    const d=o.trace[0],k=d?String(d.u[1]):"none",v=audit.fractionalFirst[k]||(audit.fractionalFirst[k]={cases:0,emptyAfterFirst:0});v.cases++;v.emptyAfterFirst+=+(d&&d.after===0);
    const start=dict.map(l=>fit(l,p.initial,B)).filter(Boolean);
    for(const a of p.menu){
     const k=a.u.join(","),v=audit.fractionalAllActions[k]||(audit.fractionalAllActions[k]={cases:0,empty:0});v.cases++;v.empty+=+!start.some(r=>fit(r.law,[...p.initial,observe(a.id)],B));
    }
   }
   for(const policy of ["historical","adequacy","transverse","leverage","random-validation"])for(const limit of [1,2,3]){
    const k=mode+"/"+policy+"/"+limit,s=metrics[k]||(metrics[k]=init());s.cases++;s.attempts+=+o.extensionAttempted;s.discoveryReads+=o.trace.length;if(!initial.length)continue;
    let current=initial,alts=compatibleChallenge,available=[...p.hold],data=[...history];
    s.challengeNonempty+=+(alts.length>0);s.trueChallengeRetained+=+alts.some(r=>key(r.law)===key([...t.law,0,0,0]));
    for(let step=0;step<limit&&current.length&&available.length;step++){
     const a=ranking(current,alts,available,B,policy,p.id,step)[0];s.zeroSignalSelections+=+(a.contrast<1e-10);const ob=observe(a.id);data.push(ob);s.validationReads++;available=available.filter(v=>v.id!==a.id);
     current=current.map(r=>fit(r.law,data,B)).filter(Boolean);alts=alts.map(r=>fit(r.law,data,B)).filter(Boolean);
    }
    const retained=current.some(r=>key(r.law)===key(t.law));assert(!inside||retained,"lost represented truth");
    if(!current.length)s.rejected++;else if(current.length>1)s.ambiguous++;else if(retained)s.correctUnique++;else{s.wrongUnique++;s.wrongByType[t.type]=(s.wrongByType[t.type]||0)+1;}
   }
  }
  for(const k of ["survive","refuted"])audit.residualSum[k]=round(audit.residualSum[k]/audit.residualN[k]);
  candidateAudit[mode]=audit;
 }
 for(const s of Object.values(metrics)){s.totalReads=s.discoveryReads+s.validationReads;assert(s.attempts===s.correctUnique+s.wrongUnique+s.ambiguous+s.rejected,"partition");}
 assert(metrics["active/historical/1"].wrongUnique===26&&metrics["random/historical/1"].wrongUnique===8&&metrics["active/historical/3"].wrongUnique===0,"baseline replay");
 return {schema:"holos.m31-adequacy-validation.v1",baseTruths:rows.length,challengeSize:challenge.length,candidateAudit,metrics,scope:"Same original 840 authored truths; frozen discovery traces per mode. Identical reserved menu and existing observations. Challenge language: integer affine plus one cubic monomial, coefficient [-3,3] excluding zero. Retrospective and contains archived cubic truth family. Alternative-sensitive score integrates probability of whole proposal-set rejection under equally weighted compatible challenge laws, uniform compatible intercept and bounded uniform noise. Alternative pool updated after readings. Singleton has no internal discriminative signal. Transverse comparator uses public unexcited axis, leverage coordinate norm; seeded deterministic random action ranking. No independent custody or general optimality."};
}
function run(){return adequacyAudit(require("./m31-grammar-expansion.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,adequacyAudit};
