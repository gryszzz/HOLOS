// Exact composition thresholds for known capacities and type-only access.
function composition(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 function solve(sizes){
  const N=sizes.reduce((a,b)=>a+b,0),k=sizes.length;
  let subsets=[];
  for(let mask=0;mask<2**k;mask++){let weight=0,count=0;for(let i=0;i<k;i++)if(mask>>i&1){weight+=sizes[i];count++}subsets.push({mask,weight,count})}
  let delta=Infinity,witness;
  for(const a of subsets)for(const b of subsets)if(a.count!==b.count&&Math.abs(a.weight-b.weight)<delta){delta=Math.abs(a.weight-b.weight);witness=[a,b]}
  let stages=[];
  for(let m=0;m<=N;m++){
   let diameter=0,ambiguous=[];
   for(let b=0;b<=m;b++){
    let counts=[...new Set(subsets.filter(x=>b<=x.weight&&x.weight<=b+N-m).map(x=>x.count))].sort((a,b)=>a-b);
    if(counts.length>1){diameter=Math.max(diameter,counts.at(-1)-counts[0]);ambiguous.push({observedTorusSites:b,counts})}
   }
   stages.push({queries:m,worstCountDiameter:diameter,ambiguousTranscripts:ambiguous})
  }
  const first=stages.find(s=>s.worstCountDiameter===0)?.queries??null;
  const predicted=delta===0?null:N-delta+1;
  assert(first===predicted,"composition threshold mismatch");
  const cover=N-Math.min(...sizes)+1;
  return {sizes,N,k,minimumDifferentCountWeightGap:delta,witness,visitThreshold:cover,identifyThreshold:first,gap:first===null?null:first-cover,stages}
 }
 const examples=[[9,9],[6,6,6],[4,6,8],[5,6,7],[3,6,9],[1,1,2],[3,3,3,3],[2,3,4,5]].map(solve);
 // Enumerate nondecreasing positive size vectors with N<=18 and 2..5 regions.
 let sweep={families:0,equalSizes:0,equalSizesWithGap:0,finitePositiveGap:0,unidentifiable:0,noGap:0};
 function gen(prefix,left,k,min){
  if(k===0){if(left!==0)return;const r=solve(prefix);sweep.families++;if(new Set(prefix).size===1){sweep.equalSizes++;if(r.gap!==0)sweep.equalSizesWithGap++;}if(r.identifyThreshold===null)sweep.unidentifiable++;else if(r.gap>0)sweep.finitePositiveGap++;else sweep.noGap++;return}
  for(let n=min;n*k<=left;n++)gen([...prefix,n],left-n,k-1,n);
 }
 for(let N=2;N<=18;N++)for(let k=2;k<=Math.min(5,N);k++)gen([],N,k,1);
 assert(sweep.equalSizesWithGap===0,"equal case");
 return {schema:"holos.type-only-composition.v1",scope:"Abstract arbitrary membership, known positive region capacities, independently selectable binary types; each distinct site reveals only its type. No physical graph or noise assumption.",examples,sweep};
}
module.exports=composition;
if(require.main===module)console.log(JSON.stringify(composition(),null,2));
