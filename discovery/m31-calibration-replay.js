"use strict";
function calibrationReplay(){
 let state=97381231;const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 const results={};for(const family of ["uniform","gaussian"])for(const scale of [1,1.25,2]){
  const s=results[family+"/"+scale]={cases:1200,individualErrors:21600,individualExceedances:0,anyExceedance:0,trueLawExcluded:0,exceedanceWithoutExclusion:0};
  const err=()=>family==="uniform"?.22*scale*(2*rng()-1):.22*scale/Math.sqrt(3)*Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng());
  for(let i=0;i<s.cases;i++){const B=Math.max(...Array.from({length:399},()=>Math.abs(err()))),future=Array.from({length:18},err),n=future.filter(x=>Math.abs(x)>B).length,excluded=Math.max(...future)-Math.min(...future)>2*B;s.individualExceedances+=n;s.anyExceedance+=+(n>0);s.trueLawExcluded+=+excluded;s.exceedanceWithoutExclusion+=+(n>0&&!excluded);if(excluded&&!n)throw Error("exclusion without violation");}
 }return results;
}
module.exports={run:calibrationReplay};
if(require.main===module)console.log(JSON.stringify(calibrationReplay(),null,2));
