"use strict";
function factorialAudit(m,p,prior,k){
 const assert=(x,s)=>{if(!x)throw Error(s)},key=m.lawKey,baseLib=m.library(),nominal=baseLib.filter(l=>l.family==="Q"&&Math.abs(l.base[0])<=2&&Math.abs(l.base[1])<=2&&l.base.slice(2).every(x=>Math.abs(x)<=2)),dirs=m.protocol.directions;
 const direction=(d,[x,y])=>d==="x"?x:d==="y"?y:d==="sum"?x+y:x-y;
 const val=(l,u)=>{if(l.family!=="S"&&l.family!=="W")return m.value(l,u);const s=direction(l.direction,u),v=s*(s*s-1);return m.value({...l,family:"Q",k:0},u)+l.k*(l.family==="S"?s*v*(s*s-4):.02*v);};
 const extra=family=>nominal.flatMap(l=>dirs.flatMap(direction=>[-1,1].map(k=>({base:l.base,family,direction,k}))));
 const sixth=extra("S").map((x,i)=>({...x,id:baseLib.length+i})),weak=extra("W").map((x,i)=>({...x,id:baseLib.length+sixth.length+i}));
 const libs={original:baseLib,sixth:[...baseLib,...sixth],sixth_weak:[...baseLib,...sixth,...weak]},sets=Object.fromEntries(Object.entries(libs).map(([n,a])=>[n,new Set(a.map(key))]));
 for(const [n,l] of Object.entries(libs))assert(sets[n].size===l.length,"duplicate grammar");
 const train=[[-1,0],[0,0],[1,0],[0,-1],[0,1]],full=[[3,0],[0,3],[-2,1],[1,-2],[2,2],[-1,2]],capped=[[3,0],[0,1],[-2,1],[1,-1],[2,0],[-1,-1]],probe=p.protocol.probePoints;
 const rngFrom=seed=>{let s=seed;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296};};
 const round=x=>Number(x.toFixed(9)),cohorts=[],alias={nominalLaws:nominal.length,signatureClasses:0,sizeHistogram:{},allSeven:0,otherMemberCount:0,minimumExpandedSpread:null,rank:k.nullBasis([...train,...capped],2).rank},oldMap=new Map(prior.cohorts.flatMap(c=>c.records.map(x=>[c.seed+"/"+x.i,x])));
 // Exact rational evaluation on integer coordinates: multiply each coordinate by product of its possible denominators.
 const coords=[...train,...capped],scales=coords.map(u=>dirs.reduce((s,d)=>s*BigInt(1+direction(d,u)**2),1n));
 function signature(l){return coords.map((u,i)=>{const [x,y]=u.map(BigInt),[a,b,c,d,e]=l.base.map(BigInt),v=a*x+b*y+c*x*x+d*x*y+e*y*y;let h=0n;if(l.family!=="Q"){const s=BigInt(direction(l.direction,u)),f=s*(s*s-1n);h=BigInt(l.k)*(l.family==="C"?f*scales[i]:l.family==="R"?f*(scales[i]/(1n+s*s)):f*(s*s-4n)*scales[i]);}return String(v*scales[i]+h);}).join(",");}
 const groups=new Map();for(const l of baseLib){const s=signature(l);if(!groups.has(s))groups.set(s,[]);groups.get(s).push(l);}alias.signatureClasses=groups.size;
 for(const g of groups.values())alias.sizeHistogram[g.length]=(alias.sizeHistogram[g.length]||0)+1;
 for(const q of nominal){const group=groups.get(signature(q)),expected=new Set([key(q),...["C","R","H"].flatMap(f=>[-1,1].map(k=>key({base:q.base,family:f,direction:"y",k})))]);alias.allSeven+=+(group.length===7&&group.every(l=>expected.has(key(l))));alias.otherMemberCount+=group.filter(l=>!expected.has(key(l))).length;
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const d=Math.abs(val(group[i],probe[0])-val(group[j],probe[0]));alias.minimumExpandedSpread=alias.minimumExpandedSpread===null?d:Math.min(alias.minimumExpandedSpread,d);}
 }
 assert(alias.allSeven===325&&alias.otherMemberCount===0,"alias classification");
 alias.minimumExpandedSpread=round(alias.minimumExpandedSpread);
 function fit(l,data,B){let lo=Infinity,hi=-Infinity;for(const a of data){const x=a.y-val(l,a.u);lo=Math.min(lo,x);hi=Math.max(hi,x);if(hi-lo>2*B+1e-10)return false;}return true;}
 const init=()=>({cases:0,represented:0,retainedTruth:0,correct:0,wrong:0,ambiguity:0,rejection:0,falseReject:0,weakRecovered:0,sixthRecovered:0,measurementReads:0});
 for(const config of [{seed:82130719,N:240,old:true},{seed:97513321,N:240,old:true},{seed:18391273,N:640,old:true},{seed:82713951,N:640,old:true},{seed:61982713,N:640,old:false}]){
  const {seed,N,old}=config,rng=rngFrom(seed),extraRng=rngFrom(seed^18379173),pick=a=>a[Math.floor(rng()*a.length)],err=()=>.22*(2*rng()-1),regimes=["Q","C","R","H","weak","sinusoid","capped",...(!old?["S"]:[])],totals={},byRegime={},records=[];
  for(let i=0;i<N;i++){
   const regime=pick(regimes),base=[pick([-2,-1,0,1,2]),pick([-2,-1,0,1,2]),0,0,0];if(rng()<.5)base[pick([2,3,4])]=pick([-2,-1,1,2]);const d=regime==="capped"?"y":pick(dirs),kk=pick([-1,1]),q=2*rng()-1;
   const law={base,family:regime==="capped"?"C":regime==="weak"?"W":regime,direction:regime==="Q"?null:d,k:regime==="Q"?0:kk};
   const mean=u=>q+(regime==="sinusoid"?m.value({...law,family:"Q",k:0},u)+.6*kk*Math.sin(1.3*direction(d,u)):val(law,u));
   const ref=Array.from({length:399},err),B=Math.max(...ref.map(Math.abs)),errors=Array.from({length:11},err),data=[...train,...(regime==="capped"?capped:full)].map((u,j)=>({u,y:mean(u)+errors[j]})),more=probe.map(u=>({u,y:mean(u)+.22*(2*extraRng()-1)})),o={i,regime,results:{}};
   for(const [name,lib] of Object.entries(libs)){
    const inside=sets[name].has(key(law)),compatible=lib.filter(l=>fit(l,data,B));let c=compatible;
    for(const read of [0,1,2]){
     if(read)c=c.filter(l=>fit(l,[...data,...more.slice(0,read)],B));
     const id=name+"/"+read,truthRetained=inside&&c.some(l=>key(l)===key(law)),correct=c.length===1&&truthRetained,status=!c.length?"rejection":c.length>1?"ambiguity":"provisional",s=totals[id]??=init(),rs=(byRegime[regime]??={})[id]??=init();
     for(const t of [s,rs]){t.cases++;t.represented+=+inside;t.retainedTruth+=+truthRetained;t.measurementReads+=11+read;if(status==="provisional"){t[correct?"correct":"wrong"]++;t.weakRecovered+=+(correct&&regime==="weak");t.sixthRecovered+=+(correct&&regime==="S");}else{t[status]++;t.falseReject+=+(inside&&status==="rejection");}}
     if(old&&name==="original"){const prev=oldMap.get(seed+"/"+i),k0=read===0?"base":read===1?"expanded_one":"expanded_two";assert(prev&&prev.regime===regime&&prev.outcomes[k0].status===status&&prev.outcomes[k0].correct===(status==="provisional"?correct:null),"old baseline mismatch "+seed+"/"+i+"/"+read);}
     o.results[id]={status,correct:status==="provisional"?correct:null,count:c.length};
    }
   }
   records.push(o);
  }
  cohorts.push({...config,totals,byRegime,records});
 }
 return {schema:"holos.m31.acquisition-grammar-factorial.v1",librarySizes:Object.fromEntries(Object.entries(libs).map(([n,x])=>[n,x.length])),alias,cohorts,scope:"Same 1760 previously evaluated cases, plus one fresh 640-case authored eight-family mixture including new sixth-degree truths. Paired acquisition and identical reference/errors across grammars. New S term s^2(s^2-1)(s^2-4), coefficient ±1; W adds .02-scaled directional cubic as retrospective positive control motivated by known residual family; not independent discovery or blind repair. Original library unchanged. Exact encoded law identity, no new statistical gate. Original capped channel cannot access high-amplitude points; expanded is explicitly different access. Full mathematical truth inclusion distinct from discrimination. Exact rational signature equivalence modulo intercept follows from included origin. External custody absent."};
}
function run(){return factorialAudit(require("./m31-representation-policy.js"),require("./m31-representation-probes.js"),require("./m31-representation-probe-result.json"),require("./m31-kernel-witness.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,factorialAudit};
