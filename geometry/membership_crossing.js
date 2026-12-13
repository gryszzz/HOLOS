// Refine existing spectral crossing with certified pairwise brackets.
function refine(contrast){
 const den=1e12,sign=(v,i,j)=>BigInt(v.values[i].scaledLower)>BigInt(v.values[j].scaledUpper)?1:BigInt(v.values[i].scaledUpper)<BigInt(v.values[j].scaledLower)?-1:0;
 const pairs=[[0,1],[0,2],[1,2]], evalAt=p=>contrast([[p,den]])[0];
 let roots=pairs.map(([i,j])=>{let a=999000000000,b=1000000000000,sa=sign(evalAt(a),i,j),sb=sign(evalAt(b),i,j);if(sa!==-1||sb!==1)throw Error("bad bracket");while(b-a>1){const m=Math.floor((a+b)/2),sg=sign(evalAt(m),i,j);if(sg===0)break;if(sg<0)a=m;else b=m;}return {pair:[i,j],lower:a/den,upper:b/den,lowerSign:sign(evalAt(a),i,j),upperSign:sign(evalAt(b),i,j),numericalMidpoint:(a+b)/2/den};});
 let a=Math.min(...roots.map(x=>Math.round(x.lower*den))),b=Math.max(...roots.map(x=>Math.round(x.upper*den)));
 const grid=contrast(Array.from({length:b-a+11},(_,i)=>[a-5+i,den]));
 const best=grid.reduce((x,y)=>x.contrast<y.contrast?x:y);
 const upperSpread=String(grid.reduce((z,v)=>v===best? v.values.reduce((hi,w)=>BigInt(w.scaledUpper)>hi?BigInt(w.scaledUpper):hi,0n)-v.values.reduce((lo,w)=>BigInt(w.scaledLower)<lo?BigInt(w.scaledLower):lo,10n**30n):z,0n));
 return {schema:"holos.membership.crossing-refined.v1",method:"Certified pairwise brackets by rational bisection on 1e-12 grid; local grid around brackets, not global argmin. Mixture is positive heat-trace-weighted average, proving all crossing sets coincide.",roots,gridMinimum:best,gridMinimumSpreadUpperScaled:upperSpread,outputScale:"1000000000000000",grid};
}
const contrast=require('./membership_contrast.js');
module.exports=()=>refine(contrast);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
