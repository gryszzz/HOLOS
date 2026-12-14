"use strict";
function witnessAudit(k,g,p,e){
 const dict=e.makeDictionary(),key=x=>x.join(","),assert=(x,m)=>{if(!x)throw Error(m)},degrees=[3,4,5],metrics={},guard={recognized:0,missed:0,recognizedQuadratic:0,missedQuadratic:0,recognizedAffine:0,missedAffine:0},examples={},witnessRecords=[],geometryGroups={};
 for(const {packet:q,truth:t} of g.freshCases().rows){
  const data=q.history,points=data.map(a=>a.u),all=[...points,...q.menu.map(a=>a.u)],c=dict.filter(l=>p.fit(l,data,q.bound));assert(c.length===1,"singleton");
  const truthAlias=!t.inside&&t.delta.every(x=>Math.abs(x)<1e-10),seed=Number(q.id.slice(1))+81723;
  const sig=JSON.stringify([points.map(x=>x.join(",")).sort(),q.menu.map(x=>x.u.join(",")).sort()]),grp=geometryGroups[sig]||(geometryGroups[sig]={regimes:{},cases:0});grp.cases++;grp.regimes[t.regime]=(grp.regimes[t.regime]||0)+1;
  if(truthAlias){
   const rows=c.map(l=>p.fit(l,data,q.bound)),alts=p.challenges().map(l=>p.fit(l,data,q.bound)).filter(Boolean),hit=p.aliasPairs(rows,alts,data,q.menu).length>0,quad=t.law.slice(2,5).some(x=>x!==0);
   guard[hit?"recognized":"missed"]++;guard[(hit?"recognized":"missed")+(quad?"Quadratic":"Affine")]++;
  }
  for(const d of degrees){
   const label=t.regime+"/"+d,s=metrics[label]||(metrics[label]={cases:0,truthAliasCases:0,fullWitness:0,truthAliasWitness:0,insideWitness:0,zeroKernel:0,samplingMiss:0,draws:0,invalidFullWitness:0,historyWitness:0,historyWitnessFailsMenu:0,rankHistogram:{},nullityHistogram:{}});
   const z=k.sample(all,d,seed+d),prior=k.sample(points,d,seed+d);
   s.cases++;s.truthAliasCases+=+truthAlias;s.zeroKernel+=+(z.nullity===0);s.samplingMiss+=+(z.nullity>0&&!z.witness);s.draws+=z.draws;s.rankHistogram[z.rank]=(s.rankHistogram[z.rank]||0)+1;s.nullityHistogram[z.nullity]=(s.nullityHistogram[z.nullity]||0)+1;
   if(prior.witness){s.historyWitness++;s.historyWitnessFailsMenu+=+!k.verify(all,prior.witness);}
   if(z.witness){
    const valid=k.verify(all,z.witness);s.fullWitness++;s.invalidFullWitness+=+!valid;s.truthAliasWitness+=+truthAlias;s.insideWitness+=+t.inside;assert(valid,"invalid full witness");
    if(d===3&&truthAlias)witnessRecords.push({id:q.id,nominal:c[0],witness:z.witness});
    if(!examples[label])examples[label]={id:q.id,nominal:c[0],rank:z.rank,nullity:z.nullity,witness:z.witness};
   }
  }
 }
 const controls={fullRank:[],mutations:{zeroRejected:0,observedOnlyRejected:0,expandedChannelBreaks:0},blindSampling:{draws:0,hits:0}};
 for(const d of degrees){
  const points=[];for(let x=0;x<=d;x++)for(let y=0;y<=d;y++)points.push([x/2,y/2]);
  const z=k.sample(points,d,183+d);assert(z.nullity===0&&!z.witness,"full rank tensor control");controls.fullRank.push({degree:d,points:points.length,rank:z.rank,nullity:z.nullity});
 }
 for(const rec of witnessRecords){const q=g.freshCases;const w=rec.witness; // external point is certified separating
  const terms=k.powers(w.degree),coeff=w.coefficients.map(BigInt);
  controls.mutations.zeroRejected+=+!k.verify([], {...w,coefficients:w.coefficients.map(()=>"0")});
  controls.mutations.expandedChannelBreaks+=+(k.evaluate(coeff,w.externalPoint,terms)!==0n);
 }
 const points=[[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1]],menu=[...points,[0,2]];
 // Mutation: y(y^2-1) in coordinates X=2x, Y=2y, equals Y^3-4Y.
 const terms=k.powers(3),w={degree:3,coefficients:terms.map(([i,j])=>i===0&&j===3?"1":i===0&&j===1?"-4":"0"),externalPoint:[0,2]};
 assert(k.verify(points,w)&&!k.verify(menu,w),"observed-only control");controls.mutations.observedOnlyRejected=1;
 let state=982715;for(let j=0;j<4096;j++){const a=terms.map(()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return BigInt((state>>>0)%7-3);});controls.blindSampling.draws++;controls.blindSampling.hits+=+(a.some(x=>x!==0n)&&points.every(u=>k.evaluate(a,u,terms)===0n));}
 const groups=Object.values(geometryGroups).map(v=>v.regimes);
 assert(witnessRecords.length===120&&guard.recognized===55,"capped controls");
 return {schema:"holos.m31-kernel-witness.v1",baseTruths:1200,degrees,metrics,guard,examples,witnessRecords,controls,geometryGroups:groups,scope:"Polynomial class P_d in scaled integer coordinates X=2x,Y=2y. Exact BigInt rank and null basis on complete public finite channel; randomized small integer combinations conditioned on kernel. A witness is c+epsilon*g with nonzero g vanishing on every allowed observation, same feasible intercept and noise; external point verifies distinct function. Epsilon any nonzero real; no coefficient bound or physical admissibility beyond P_d. No need to represent exact generating truth. All valid witnesses establish class-relative nonidentifiability, including true nominal controls; they do not establish model inadequacy or identify hidden law. A witness separated by expanded channel is not false on original channel. Zero kernel certifies injectivity only within P_d, never across all functions. Random sampling failure not absence proof; rank establishes class-relative existence. All archived truths reused, not independent custody."};
}
function run(){return witnessAudit(require("./m31-kernel-witness.js"),require("./m31-design-challenge.js"),require("./m31-frozen-design.js"),require("./m31-grammar-expansion.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,witnessAudit};
