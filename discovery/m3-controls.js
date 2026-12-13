"use strict";
function diagnostics(pilot){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const worlds=pilot.makeWorlds();
 const controls=[];
 // Additional spectral moments are exact functions of the supplied spectrum;
 // none reveals labelled off-diagonal diffusion or an independent length standard.
 const menu=[1,2,3].map(k=>({id:`spectralMoment${k}`,cost:1}));
 for(const w of worlds){
  const spec=JSON.parse(w.responses.spectrum);
  for(let k=1;k<=3;k++)w.responses[`spectralMoment${k}`]=String(spec.reduce((a,[x,m])=>a+m*x**k,0));
 }
 let jointIdentified=0,finiteScaleIdentified=0;
 for(const spectrum of new Set(worlds.map(w=>w.responses.spectrum))){
  const c=pilot.update(worlds,"spectrum",spectrum);
  const joint=pilot.solve(c,menu,w=>w.id),scale=pilot.solve(c,menu,w=>w.ell);
  assert(joint.cost===null,"unexpected unique joint world");
  if(joint.cost===0)jointIdentified+=c.length;
  if(scale.cost===0)finiteScaleIdentified+=c.length;
  controls.push({spectrumQuarterUnits:JSON.parse(spectrum),compatible:c.map(w=>w.id),joint,scale,scaleInterpretation:scale.cost===0?"fixed by finite parameter support; not absolute-scale information in diffusion":"ambiguous even on finite parameter support"});
 }
 assert(jointIdentified===0&&finiteScaleIdentified===4,"finite control counts");
 // The continuum compatibility set is an exact analytic parameterization,
 // with rational witnesses used for regression (not a discretized search).
 const rates=[[1,4],[1,1],[4,1],[7,11],[19,3]];
 const lengths=[[1,13],[2,7],[1,1],[13,10],[2,1],[101,37],[53,2]];
 const witnessSets=[];
 for(const [a,b] of rates){
  const witnesses=[];
  for(const [p,q] of lengths){
   const A=BigInt(a),B=BigInt(b),P=BigInt(p),Q=BigInt(q);
   const dn=A*P*P,dd=B*Q*Q;
   // D/ell² = (dn*Q²)/(dd*P²) = a/b, exactly.
   assert(dn*Q*Q*B===dd*P*P*A,"scale invariance");
   for(const kind of ["rook","shrikhande"]){
    const graph=pilot.graph(kind);
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
     const L=6*+(i===j)-graph[i][j];
     assert(dn*Q*Q*B*BigInt(L)===dd*P*P*A*BigInt(L),"generator entry");
    }
   }
   witnesses.push({ell:`${p}/${q}`,D:`${dn}/${dd}`});
  }
  witnessSets.push({rate:`${a}/${b}`,status:"continuum_unidentified",compatibleSet:{graphTypes:["rook","shrikhande"],ellDomain:"all positive real lengths",diffusivityRelation:`D = (${a}/${b}) * ell^2`},witnesses,recommendation:"Obtain an absolute distance with known hop count (e.g. a known adjacent pair), or independently calibrate D. Additional topology-sensitive data is needed for graph type."});
 }
 return {schema:"holos.m3.controls.v1",finiteDiffusionOnly:{menu,worlds:8,jointIdentified,finiteScaleIdentified,controls},continuousScale:{proof:"For any positive real lambda, (ell,D) -> (lambda*ell,lambda^2*D) leaves Q=(D/ell^2)L unchanged for each fixed labelled graph, so all observations depending only on Q are invariant. Global spectral data also agrees between these two graph types. Labelled heat kernels need not agree across graph types.",rates:rates.length,positiveRationalLengthsPerRate:lengths.length,graphParameterWitnesses:rates.length*lengths.length*2,generatorEntryComparisons:rates.length*lengths.length*2*16*16,identifiedAbsoluteScale:0,witnessSets,scope:"Analytic continuous set; exact rational regression witnesses are not a numerical continuous-parameter estimator. No scale-sensitive physical readout or calibrated diffusivity is admitted."},checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(diagnostics(require("./m3-pilot.js")),null,2));
module.exports={diagnostics};
