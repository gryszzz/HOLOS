"use strict";
function generate(){
 const grammar=[[1,1],[1,2],[2,1],[1,0],[0,1]];
 const laws=[...grammar,[2,2],[1,3]];
 const declared=[[1,-1],[2,-1],[1,-2],[0,1],[1,0],[1,-1],[3,-1]];
 const seed=39172319;let state=seed;
 const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 const scenarios=["matched","narrow-prior","understated-noise","outside-detectable","outside-aliased"];
 const publicCases=[],truth=[];
 for(const scenario of scenarios)for(let t=0;t<240;t++){
  const lawIndex=scenario==="outside-detectable"?5:scenario==="outside-aliased"?6:Math.floor(rand()*grammar.length);
  const law=laws[lawIndex],q=2*rand()-1;
  // Continuous latent log parameters with chosen identifiable intercept.
  const free=2*rand()-1,latent=law[0]?[ (q-law[1]*free)/law[0],free]:[free,q/law[1]];
  const prior=scenario==="narrow-prior"?[-.25,.25]:[-1,1],bound=.08,actualBound=scenario==="understated-noise"?.16:bound;
  const offsets=scenario==="outside-aliased"?[[0,0],[.05,0],[.1,0],[.75,0],[1,0],[-.5,0]]:[[0,0],[.05,0],[0,.05],[.75,0],[0,.75],[.75,.75]];
  const errors=offsets.map(()=>actualBound*(2*rand()-1));
  const samples=offsets.map((u,i)=>({u,y:q+law[0]*u[0]+law[1]*u[1]+errors[i]}));
  const id="case-"+String(publicCases.length).padStart(4,"0");
  publicCases.push({id,grammar,prior,bound,train:samples.slice(0,3),validate:samples.slice(3)});
  truth.push({id,scenario,law,latent,q,errors,actualBound,declaredBasis:declared[lawIndex],declaredDimension:1,lawInGrammar:grammar.some(a=>a.every((x,i)=>x===law[i])),priorContainsTruth:q>=prior[0]&&q<=prior[1],realizedNoiseAdmissible:errors.every(e=>Math.abs(e)<=bound)});
 }
 return {publicCases,truth};
}
if(require.main===module)console.log(JSON.stringify(generate()));
module.exports={generate};
