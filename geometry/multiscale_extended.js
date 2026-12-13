// Reproduce the five requested late-time checks, preserving the original 19-time archive.
const contrast=require('./membership_contrast.js');
const archive=require('../research/results/membership-contrast-001.json');
const fs=require('node:fs'),crypto=require('node:crypto');
function run(){
 const rows=contrast([[5,1],[10,1],[25,1],[50,1],[100,1]],2048);
 const best=archive.rows.find(r=>r.t===1.5);
 const pairs=[[0,1],[0,2],[1,2]],scale=10n**15n;
 function gap(r,i,j){const v=r.values[i],w=r.values[j],l=BigInt(v.scaledLower),h=BigInt(v.scaledUpper),L=BigInt(w.scaledLower),H=BigInt(w.scaledUpper);const max=(a,b)=>a>b?a:b;return {lo:max(0n,max(l-H,L-h)),hi:max(h-L,H-l)}}
 const checks=rows.map(r=>({t:r.t,values:r.values,contrast:r.contrast,pairwise:pairs.map(([i,j])=>{let g=gap(r,i,j),b=gap(best,i,j);if(!(g.hi<b.lo))throw Error("dominance failure");return {pair:[i,j],gapScaled:[String(g.lo),String(g.hi)],dominantLowerScaled:String(b.lo),strictDominance:true}})}));
 const bytes=fs.readFileSync(require.resolve('../research/results/membership-contrast-001.json'));
 const sourceBlob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 return {schema:"holos.limits.extended-scale-sweep.v1",sourceBlob,scope:"Five additional rational times on the unchanged nine-site graph families. No continuous-scale global maximum claim.",walkOrder:2048,internalScale:"1000000000000000000000000000000",outputScale:String(scale),originalScales:archive.rows.map(r=>r.t),dominantSampledScale:1.5,checks};
}
module.exports=run;
if(require.main===module)console.log(JSON.stringify(run(),null,2));
