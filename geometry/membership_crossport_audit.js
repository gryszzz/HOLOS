// Audit the existing exact-response results and query graph.
function audit(a){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let pairChecks=0;
 for(const p of a.singles){
  const cell=p.cells.find(c=>c.rationalResponse===a.common.rational);
  assert(cell&&JSON.stringify(cell.countByTarget)==="[12870,25740,12870]"&&cell.size===51480,"cross-block count");
  assert(p.cells.reduce((s,c)=>s+c.size,0)===a.worlds,"partition mass");
  pairChecks++;
 }
 let alpha=0,independentNineSets=0,independentEightSets=0;
 const edgeMasks=a.schedule.map(([i,j])=>(1<<i)|(1<<j));
 for(let m=0;m<1<<18;m++){
  if(edgeMasks.some(e=>(e&m)===e))continue;
  let k=0,x=m;while(x){x&=x-1;k++}
  alpha=Math.max(alpha,k);if(k===8)independentEightSets++;if(k===9)independentNineSets++;
 }
 const final=a.stages.at(-1),prior=a.stages.at(-2);
 assert(alpha===8&&independentNineSets===0,"independence");
 assert(final.maxCountDiameter===0&&final.worldsWithIdentifiedCount===a.worlds&&final.cellCount===10672,"identification");
 return {schema:"holos.crossport.audit.v1",source:"membership-crossport-001.json",pairChecks,crossBlockCellPerPair:{rational:a.common.rational,countByTarget:[12870,25740,12870]},independenceNumber:alpha,independentEightSets,independentNineSets,caroWeiSum:8,edgeCount:12,finalObservationCells:final.cellCount,finalTargetBuckets:final.targetPatterns,worldsWithIdentifiedCount:final.worldsWithIdentifiedCount,elevenQueryWorldsWithIdentifiedCount:prior.worldsWithIdentifiedCount,scope:"Audit of existing exact-response archive and exhaustive independence check; not a new independent simulator."}
}
const archive=require('../research/results/membership-crossport-001.json');
module.exports=()=>audit(archive);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
