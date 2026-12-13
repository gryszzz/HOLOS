"use strict";
function quotient(spectrum, distance=null){
 const check=(ok,m)=>{if(!ok)throw Error(m)};
 check(Array.isArray(spectrum)&&spectrum.length===3&&spectrum[0][0]===0&&spectrum[0][1]===1&&spectrum[1][1]===6&&spectrum[2][1]===9&&Number.isSafeInteger(spectrum[1][0])&&spectrum[1][0]>0&&spectrum[2][0]===2*spectrum[1][0],"outside declared spectral family");
 // spectrum values are in quarter units; nonzero eigenvalue = 4*r.
 let a=spectrum[1][0],b=16;const gcd=(x,y)=>y?gcd(y,x%y):x;const g=gcd(a,b);a/=g;b/=g;
 const out={rate:{numerator:a,denominator:b},geometryClasses:["rook","shrikhande"],scaleOrbit:{ell:"any positive real",D:`(${a}/${b}) * ell^2`},provenance:{rate:"identified conditional on declared base spectrum",graphType:"not identified: distinct quotient points share spectrum",absoluteScale:"not identified: invariant observation under positive scale group"}};
 if(distance!==null){
  check(Number.isFinite(distance.value)&&distance.value>0&&Number.isSafeInteger(distance.hops)&&distance.hops>0,"known positive hop count and calibrated distance required");
  const ell=distance.value/distance.hops,D=a/b*ell*ell;
  check(Number.isFinite(ell)&&ell>0&&Number.isFinite(D)&&D>0,"numeric overflow");
  out.scaleOrbit={ell,D};out.provenance.absoluteScale="identified conditional on calibrated absolute distance and known hop count";
 }
 return out;
}
function quotientAudit(pilot,quotient){
 const check=(x,m)=>{if(!x)throw Error(m)};
 const ws=pilot.makeWorlds(),classes=[];
 let artifactWorlds=0;
 for(const s of new Set(ws.map(w=>w.responses.spectrum))){
  const c=pilot.update(ws,"spectrum",s),spec=JSON.parse(s),q=quotient(spec),scales=[...new Set(c.map(w=>w.ell))];
  const artifact=scales.length===1;
  if(artifact)artifactWorlds+=c.length;
  for(const w of c){
   check(q.rate.numerator*w.ell*w.ell===q.rate.denominator*w.D,"rate mismatch");
   const fixed=quotient(spec,{value:2*w.ell,hops:2});
   check(fixed.scaleOrbit.ell===w.ell&&fixed.scaleOrbit.D===w.D,"distance recovery");
   check(fixed.geometryClasses.length===2,"topology incorrectly resolved");
  }
  classes.push({spectrum:spec,finiteWorlds:c.map(w=>w.id),finiteScale:scales,quotient:q,assumptionAblation:{removed:"finite positive scale and diffusivity grid",conclusion:artifact?"assumption-induced identifiability: singleton scale disappears":"scale already ambiguous on finite grid",affectedWorlds:artifact?c.length:0}});
 }
 check(artifactWorlds===4,"grid artifact count");
 return {schema:"holos.quotient.v1",scope:"Known scale action; no automatic symmetry discovery",criterion:"Identifiability requires constancy on the full observation fiber in the declared model. Invariance under a known observation-preserving symmetry is necessary, not sufficient; relaxing a declared assumption tests dependence, not unconditional truth.",artifactWorlds,totalWorlds:ws.length,classes,checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(quotientAudit(require("./m3-pilot.js"),quotient),null,2));
module.exports={quotientAudit,quotient};
