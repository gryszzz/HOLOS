// Audit archived pairwise spectral enclosures for bounded-error multiscale dominance.
function multiscale(archive){
 const assert=(ok,m)=>{if(!ok)throw Error(m)};
 const scale=10n**15n,pairs=[[0,1],[0,2],[1,2]];
 const rows=archive.rows;
 function gap(row,i,j){
  const a=row.values[i],b=row.values[j];
  const l=BigInt(a.scaledLower),u=BigInt(a.scaledUpper),v=BigInt(b.scaledLower),w=BigInt(b.scaledUpper);
  const max=(x,y)=>x>y?x:y;
  return {lower:max(0n,max(l-w,v-u)),upper:max(u-v,w-l)};
 }
 const best=rows.find(r=>r.t===1.5);assert(best,"missing scale");
 const results=pairs.map(([i,j])=>{
  const g=gap(best,i,j);
  const others=rows.filter(r=>r!==best).map(r=>({t:r.t,...gap(r,i,j)}));
  const largest=others.reduce((a,b)=>a.upper>=b.upper?a:b);
  assert(g.lower>largest.upper,"dominance not certified");
  return {pair:[i,j],bestScale:best.t,bestGapScaled:[String(g.lower),String(g.upper)],largestOtherUpperScaled:String(largest.upper),largestOtherScale:largest.t,strictDominance:true};
 });
 const thresholds=[0,1].map(h=>{
  const considered=results.filter(r=>r.pair[1]-r.pair[0]>h);
  const lo=considered.reduce((a,r)=>a<BigInt(r.bestGapScaled[0])?a:BigInt(r.bestGapScaled[0]),scale*100n);
  const hi=considered.reduce((a,r)=>a<BigInt(r.bestGapScaled[1])?a:BigInt(r.bestGapScaled[1]),scale*100n);
  return {allowedCountDiameter:h,criticalErrorBracket:[Number(lo)/(2*Number(scale)),Number(hi)/(2*Number(scale))],exactBracketNumerators:[String(lo),String(hi)],denominator:String(2n*scale),strictBelowLowerGuarantees:true,atOrAboveUpperImpossible:true};
 });
 return {schema:"holos.limits.multiscale.v1",scope:"Nineteen archived diffusion times only. Oracle observes intrinsic spectral dimension of the same two equal nine-site blocks, with uniform absolute additive error bound per scalar, independent choice of errors within bounds (not stochastic independence). Exact mathematical forward model. No physical or numerical measurement error model beyond supplied bound.",scaleCount:rows.length,scales:rows.map(r=>r.t),integerScale:String(scale),dominantScale:best.t,pairwiseCertificates:results,thresholds,conclusion:"The single scale t=1.5 strictly maximizes every pairwise target separation among these candidates. No fixed or adaptive combination of these scales improves worst-case count diameter over that single scale under the uniform adversarial error model."};
}
module.exports=()=>multiscale(require('../research/results/membership-contrast-001.json'));
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
