// Exact adaptive mixed schedule; policy consumes certified response classes only.
function mixedExperiment(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const pairs=[[0,1],[2,3],[4,5],[6,7]];
 // Only the observed class is passed to this policy. It never receives a world,
 // a block assignment, or hidden type. C=type-blind cross-block response.
 function policy(cross,diag){
  let seen=new Set();
  for(const [a,b] of pairs){
   const c=cross(a,b);
   assert(["R","T","C"].includes(c),"invalid cross class");
   if(c==="C"){
    const x=diag(a),y=diag(b);
    return Number(x==="T")+Number(y==="T");
   }
   seen.add(c);
   if(seen.size===2)return 1;
  }
  for(const i of [8,9]){
   seen.add(diag(i));
   if(seen.size===2)return 1;
  }
  // Ten distinct sites have returned the same type. No block can contain ten.
  return seen.has("T")?2:0;
 }
 function pop(x){let n=0;while(x){x&=x-1;n++}return n}
 let total=0,correct=0,maxDepth=0,depthHistogram={},tree={worlds:0};
 for(let mask=1;mask<1<<18;mask+=2)if(pop(mask)===9)for(let k=0;k<4;k++){
  const types=[k&1,k>>1].map(x=>x?"T":"R"),block=i=>(mask>>i)&1?0:1;
  let trace=[],exposed=new Set();
  const readDiag=i=>{const b=block(i),v=types[b];exposed.add(b);trace.push({query:{kind:"diagonal",site:i},response:v});return v};
  const readCross=(i,j)=>{const a=block(i),b=block(j),v=a!==b?"C":types[a];if(a===b)exposed.add(a);trace.push({query:{kind:"cross",pair:[i,j]},response:v});return v};
  const q=policy(readCross,readDiag),truth=(k&1)+(k>>1);
  assert(q===truth&&exposed.size===2,"wrong result or missing region exposure");
  total++;correct++;maxDepth=Math.max(maxDepth,trace.length);depthHistogram[trace.length]=(depthHistogram[trace.length]||0)+1;
  let node=tree;node.worlds++;
  for(const step of trace){
   assert(node.count===undefined,"leaf/internal collision");
   if(!node.query){node.query=step.query;node.responses={};}
   assert(JSON.stringify(node.query)===JSON.stringify(step.query),"nondeterministic action");
   if(!node.responses[step.response])node.responses[step.response]={worlds:0};
   node=node.responses[step.response];node.worlds++;
  }
  assert(!node.query&&(node.count===undefined||node.count===q),"inconsistent leaf");node.count=q;
 }
 function check(node){
  if(node.count!==undefined)return {leaves:1,worlds:node.worlds,depth:0};
  let a=Object.values(node.responses).map(check);
  assert(a.reduce((s,v)=>s+v.worlds,0)===node.worlds,"tree mass");
  return {leaves:a.reduce((s,v)=>s+v.leaves,0),worlds:node.worlds,depth:1+Math.max(...a.map(v=>v.depth))}
 }
 const summary=check(tree);assert(total===97240&&correct===total&&maxDepth===6&&summary.depth===6,"policy verification");
 return {schema:"holos.membership.mixed-tree.v1",scope:"Exact s=.3 diagonal and distinct-site cross scalar queries; cross responses coarsened to previously certified disjoint C/R/T classes. Deterministic adaptive policy on the known-size 9/9 physical membership family. No hardware or noise.",total,correct,maximumScalarQueries:maxDepth,depthHistogram,leaves:summary.leaves,minimumFixedMixedQueries:10,adaptiveOptimality:"not established",tree};
}
module.exports=mixedExperiment;
if(require.main===module)console.log(JSON.stringify(mixedExperiment(),null,2));
