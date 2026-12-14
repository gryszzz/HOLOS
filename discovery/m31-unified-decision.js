"use strict";
function unifiedModule(inv,solver,kernel){
 const protocol={group:"D4: eight signed coordinate permutations",calibrationCount:399,maxErrors:18,readCap:3,boundMultipliers:[1,1.25,1.5],primaryDegrees:[2,3],extendedDegrees:[2,3,4,5],dictionarySize:1539,rankRisk:18/417};
 function frame(packet){const route=inv.route(packet,protocol.readCap),q=inv.packet(packet,route.transform);return {route,q,log:{group:protocol.group,matchedOrbit:route.known,frame:route.transform,matchCount:route.matches,policy:route.policy,canonicalCoordinates:{history:q.history.map(x=>x.u),menu:q.menu.map(x=>x.u)},outsideStoredOrbit:!route.known}};}
 function calibration(errors){if(errors.length!==399||errors.some(x=>!Number.isFinite(x)))throw Error("399 finite known-reference residuals required");return Math.max(...errors.map(Math.abs));}
 function decide(packet,reference,observe,seed=1){
  const {q,route,log}=frame(packet),B=calibration(reference),data=[...q.history],initial=inv.scan(data,B);
  if(!inv.verifyScan(data,B,initial,solver))throw Error("initial enumeration");
  let current=initial.candidates,alts=current.length&&route.policy==="challenge"?solver.challenges().map(l=>solver.fit(l,data,B)).filter(Boolean):[],available=[...q.menu],ids=[];
  if(data.length+Math.min(3,available.length)>18)throw Error("family size cap");
  for(let i=0;i<3&&current.length&&available.length;i++){const a=solver.rank(route.policy,current,alts,data,available,q.menu,B)[0],raw=observe(a.id),u=inv.point(raw.u,route.transform);if(raw.id!==a.id||u.some((x,j)=>x!==a.u[j]))throw Error("unexpected observation");data.push({u,y:raw.y});ids.push(a.id);available=available.filter(x=>x.id!==a.id);current=current.map(r=>solver.fit(r.law,data,B)).filter(Boolean);alts=alts.map(r=>solver.fit(r.law,data,B)).filter(Boolean);}
  const scan=inv.scan(data,B);if(!inv.verifyScan(data,B,scan,solver))throw Error("final enumeration");
  const points=[...data,...q.menu].map(a=>a.u),audits={};
  for(const d of protocol.extendedDegrees){try{const z=kernel.sample(points,d,seed+d);audits[d]={rank:z.rank,nullity:z.nullity,witness:z.witness,verified:!!z.witness&&kernel.verify(points,z.witness)};}catch{audits[d]={unsupported:true};}}
  const compatible=protocol.boundMultipliers.map(m=>({multiplier:m,laws:scan.ledger.filter(x=>x.minimumBound<=m*B+5e-11).map(x=>x.law)}));
  const base=compatible[0].laws,stable=base.length===1&&compatible.every(x=>x.laws.length===1&&x.laws[0].join(",")===base[0].join(","));
  function verdict(degrees){
   if(!base.length)return {status:compatible.every(x=>!x.laws.length)?"rejection":"unresolved_adequacy",reason:"empty at calibrated base; rejection requires empty across sensitivity bounds"};
   if(base.length>1)return {status:"certified_ambiguity",reason:"multiple feasible finite laws at calibrated base",witness:{type:"finite_pair",laws:base.slice(0,2)}};
   const d=degrees.find(d=>audits[d].verified);
   if(d!==undefined)return {status:"certified_ambiguity",reason:"verified perturbation in declared audit family",witness:{type:"kernel",degree:d,law:base[0],perturbation:audits[d].witness}};
   if(!stable||degrees.some(d=>audits[d].unsupported||audits[d].nullity!==0))return {status:"unresolved_adequacy",reason:"uniqueness unstable or audit uncertified"};
   return {status:"conditional_commitment",law:base[0],reason:"same unique finite law at every bound and zero exact kernel at every declared degree; not unrestricted identification"};
  }
  return {log,ids,B,baseCount:base.length,baseLaw:base.length===1?base[0]:null,stable,compatibleCounts:compatible.map(x=>x.laws.length),audits,primary:verdict(protocol.primaryDegrees),extended:verdict(protocol.extendedDegrees),certificate:scan.certificate,criticalBound:Math.min(...scan.ledger.map(x=>x.minimumBound))};
 }
 return {protocol,frame,calibration,decide};
}
module.exports=unifiedModule(require("./m31-invariant-routing.js"),require("./m31-frozen-design.js"),require("./m31-kernel-witness.js"));
