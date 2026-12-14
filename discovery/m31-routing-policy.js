"use strict";
function geometryKey(p){const canon=arr=>[...new Set(arr.map(x=>x.u.join(",")))].sort();return JSON.stringify([canon(p.history),canon(p.menu)]);}
const routes={
  "[[\"-1,-1\",\"-1,0\",\"-1,1\",\"0,-1\",\"0,0\",\"0,1\",\"1,-1\",\"1,0\",\"1,1\"],[\"-1,0\",\"-2,-1\",\"0,-2\",\"0,1\",\"1,0\",\"2,1\"]]": {
    "1": "doptimal",
    "2": "doptimal",
    "3": "doptimal"
  },
  "[[\"-1,-1\",\"-1,0\",\"-1,1\",\"0,-1\",\"0,0\",\"0,1\",\"1,-1\",\"1,0\",\"1,1\"],[\"-1,-2\",\"-3,1\",\"0,0\",\"1,2\",\"2,-1\",\"3,1\"]]": {
    "1": "transverse",
    "2": "transverse",
    "3": "transverse"
  },
  "[[\"-1,-1\",\"-1,0\",\"-1,1\",\"0,-1\",\"0,0\",\"0,1\",\"1,-1\",\"1,0\",\"1,1\"],[\"-1,1\",\"-2,0\",\"-3,-1\",\"1,-1\",\"2,0\",\"3,1\"]]": {
    "1": "historical",
    "2": "historical",
    "3": "historical"
  },
  "[[\"-1,-1\",\"-1,-2\",\"-1,0\",\"-1,1\",\"-1,2\",\"0,-1\",\"0,-2\",\"0,0\",\"0,1\",\"0,2\",\"1,-1\",\"1,-2\",\"1,0\",\"1,1\",\"1,2\"],[\"-1,-1\",\"-2,-2\",\"0,0.5\",\"0.5,1.5\",\"1,1\",\"2,2\"]]": {
    "1": "historical",
    "2": "historical",
    "3": "transverse"
  },
  "[[\"-1,-1\",\"-1,0\",\"-2,-1\",\"0,-1\",\"0,0\",\"0,1\",\"1,0\",\"1,1\",\"2,1\"],[\"-1,-2\",\"-1,1\",\"-2,-2\",\"1,-1\",\"2,1\",\"2,2\"]]": {
    "1": "historical",
    "2": "historical",
    "3": "historical"
  },
  "[[\"-1,-2\",\"-1,0\",\"-1,2\",\"0,-2\",\"0,0\",\"0,2\",\"1,-2\",\"1,0\",\"1,2\"],[\"-1,-2\",\"-2,-2\",\"0,1\",\"1,-1\",\"1,2\",\"2,2\"]]": {
    "1": "historical",
    "2": "challenge",
    "3": "doptimal"
  },
  "[[\"-1,0\",\"-1,1\",\"-2,1\",\"0,-1\",\"0,0\",\"0,1\",\"1,-1\",\"1,0\",\"2,-1\"],[\"-1,-1\",\"-1,2\",\"-2,2\",\"1,1\",\"2,-1\",\"2,-2\"]]": {
    "1": "historical",
    "2": "historical",
    "3": "historical"
  }
};
function route(packet,budget){const known=routes[geometryKey(packet)];return {policy:known?.[budget]||"challenge",knownGeometry:!!known};}
function acceptance(packet,solver,kernel,degree=3,seed=1){
 // Scope is the declared finite dictionary, not an arbitrary subset chosen by a proposer.
 if(!Number.isInteger(degree)||degree<2||degree>5)throw Error("unsupported audit degree");
 const {history,menu,bound,dictionary,complete}=packet;
 if(!Array.isArray(dictionary)||!dictionary.length||!Number.isFinite(bound)||bound<0||!history.length)throw Error("invalid acceptance packet");
 const candidates=dictionary.map(l=>solver.fit(l,history,bound)).filter(Boolean);
 const scope={finiteDictionarySize:dictionary.length,completeDeclaredFiniteSearch:complete===true,noise:"bounded additive error",bound,auditClass:`all real bivariate polynomials total degree <=${degree}`,auditCoordinates:"X=2x,Y=2y",channel:"all history and listed menu coordinates"};
 const base={scope,compatibleCount:candidates.length,finiteIdentification:candidates.length===1&&complete===true?candidates[0].law:null,structuralAdequacy:"unresolved outside declared assumptions"};
 if(!candidates.length)return {...base,status:complete===true?"rejection":"unresolved_adequacy",reason:complete===true?"empty declared finite compatibility set":"incomplete search cannot certify rejection"};
 // Two distinct finite laws are already a witness to ambiguity on acquired data, not necessarily on entire menu.
 if(candidates.length>1){
 const c=candidates[0],a=candidates.find(x=>x.law.join(",")!==c.law.join(","));
 if(a)return {...base,status:"certified_ambiguity",witness:{type:"two_feasible_laws",scope:"acquired observations only",laws:[c.law,a.law],intercepts:[c.lo+(c.hi-c.lo)/2,a.lo+(a.hi-a.lo)/2]}};
 }
 if(candidates.length!==1)return {...base,status:"unresolved_adequacy",reason:"duplicate or non-distinct candidate entries"};
 const c=candidates[0],points=[...history,...menu].map(a=>a.u);
 // P_d includes only laws of degree <= d; the public candidate encoding is fixed.
 const degreeByIndex=[1,1,2,2,2,3,3,3,3];
 if(c.law.some((x,i)=>x!==0&&(degreeByIndex[i]===undefined||degreeByIndex[i]>degree)))return {...base,status:"unresolved_adequacy",reason:"candidate outside declared audit class"};
 let z;try{z=kernel.sample(points,degree,seed);}catch(e){return {...base,status:"unresolved_adequacy",reason:"unsupported coordinates or uncertified rank"};}
 const certificate={rank:z.rank,nullity:z.nullity,dimension:kernel.powers(degree).length,completeForExactEvaluationKernel:z.completeForClass===true};
 if(z.witness&&kernel.verify(points,z.witness))return {...base,status:"certified_ambiguity",certificate,witness:{type:"nonzero_kernel_perturbation",scope:"entire declared finite channel",candidate:c.law,intercept:c.lo+(c.hi-c.lo)/2,perturbation:z.witness}};
 if(z.nullity!==0||!certificate.completeForExactEvaluationKernel)return {...base,status:"unresolved_adequacy",certificate,reason:"nonzero or uncertified kernel without verified witness"};
 return {...base,status:complete===true?"conditional_identification":"unresolved_adequacy",certificate,reason:complete===true?"unique compatible law in finite dictionary; exact evaluation map injective in audit class, not a noisy uniqueness certificate for that class":"incomplete finite search",};
}
module.exports={geometryKey,route,acceptance,routes};
