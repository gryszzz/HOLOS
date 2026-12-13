// Two-block membership pilot: label redundancy vs physical site assignment.
function membership(calculator){
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const n=9,N=18,m=3,t=1,s=.3,all=(1<<N)-1,canonical=(1<<n)-1;
  const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
  const spectra=[
    Array.from({length:n},(_,k)=>4-2*Math.cos(2*Math.PI*k/n)-2*Math.cos(4*Math.PI*k/n)),
    Array.from({length:n},(_,k)=>4-2*Math.cos(2*Math.PI*(k%m)/m)-2*Math.cos(2*Math.PI*Math.floor(k/m)/m))
  ];
  const heat=spectra.map(l=>({p:l.reduce((a,x)=>a+Math.exp(-t*x),0)/n,q:l.reduce((a,x)=>a+2*t*x*Math.exp(-t*x),0)/n}));
  const dimensions=Array.from({length:3},(_,k)=>((2-k)*heat[0].q+k*heat[1].q)/((2-k)*heat[0].p+k*heat[1].p));
  // Exact rational certificate for diagonal response difference in the smaller physical graph.
  // d=4+1/18+3/10=196/45, normalized adjacency norm=180/196.
  const A=196n,B=45n,K=128,sn=3n,sd=10n;
  assert(4n*B<A,"noncontracting");
  let r=Array(n).fill(0n),z=Array(n).fill(0n);
  r[0]=z[0]=1n;
  let R=0n,Z=0n,a=1n,b=1n;
  for(let k=0;k<=K;k++){
    a*=A;b*=B;R=R*A+r[0]*b;Z=Z*A+z[0]*b;
    if(k===K)break;
    r=r.map((_,i)=>r[(i+1)%n]+r[(i+n-1)%n]+r[(i+2)%n]+r[(i+n-2)%n]);
    z=z.map((_,i)=>z[Math.floor(i/m)*m+(i+1)%m]+z[Math.floor(i/m)*m+(i+m-1)%m]+z[(i+m)%n]+z[(i+n-m)%n]);
  }
  const diff=(R-Z)*(A-4n*B),tail=B*(4n*B)**BigInt(K+1),den=sd*a*(A-4n*B),scale=1000000000n;
  const abs=diff<0n?-diff:diff;
  assert(abs>tail,"local types not separated");
  const certificate={s,g:1/N,dRational:[196,45],decayRational:[180,196],order:K,finiteDifferenceExceedsTail:true,sign:diff>0n?"ring>torus":"torus>ring",absoluteDifference:[Number(sn*(abs-tail)*scale/den)/1e9,Number((sn*(abs+tail)*scale+den-1n)/den)/1e9]};
  function typeAt(w,p){return w.types[((w.blockMask>>p)&1)?0:1]}
  function signature(w,interaction){return interaction.kind==="hub"?"common-hub":String(typeAt(w,interaction.site))}
  const known=[],labels=[],physical=[];
  for(let k=0;k<4;k++){
    const types=[k&1,k>>1];
    known.push({id:k,blockMask:canonical,types});
    labels.push({id:2*k,blockMask:canonical,types});
    labels.push({id:2*k+1,blockMask:all^canonical,types:types.slice().reverse()});
  }
  // Canonical unlabeled partition: block zero contains site zero, each block ordered by site ID.
  for(let mask=1;mask<=all;mask+=2)if(pop(mask)===n){
    for(let k=0;k<4;k++)physical.push({id:physical.length,blockMask:mask,types:[k&1,k>>1]});
  }
  assert(physical.length===97240,"enumeration count");
  const schedule=[0,9,...Array.from({length:N},(_,i)=>i).filter(i=>i!==0&&i!==9)];
  function analyze(worlds){
    const byId=new Map(worlds.map(w=>[w.id,w]));
    const stages=[];
    // Full list of reachable observations for first two sites, then aggregate every prefix.
    for(let k=0;k<=N;k++){
      const interactions=[{kind:"hub"},...schedule.slice(0,k).map(site=>({kind:"local",site}))];
      const cells=calculator.partition(worlds,interactions,signature);
      let maxN=0,maxD=0,maxCard=0,unique=0;const patterns={};
      const detail=[];
      for(const cell of cells){
        const values=[...new Set(cell.members.map(id=>byId.get(id).types.reduce((a,b)=>a+b,0)))].sort((a,b)=>a-b);
        const ds=values.map(v=>dimensions[v]),dn=values.at(-1)-values[0],dd=Math.max(...ds)-Math.min(...ds);
        maxN=Math.max(maxN,dn);maxD=Math.max(maxD,dd);maxCard=Math.max(maxCard,values.length);
        if(values.length===1)unique+=cell.size;
        const key=values.join(",");
        if(!patterns[key])patterns[key]={cells:0,worlds:0};
        patterns[key].cells++;patterns[key].worlds+=cell.size;
        if(k<=2)detail.push({signature:cell.signature.slice(1),size:cell.size,counts:values,dimensionValues:ds,countDiameter:dn,dimensionDiameter:dd});
      }
      stages.push({sites:k,...calculator.summarize(cells),maxCountDiameter:maxN,maxDimensionDiameter:maxD,maxTargetCardinality:maxCard,worldsWithIdentifiedTarget:unique,targetPatterns:patterns,...(k<=2?{reachable:detail}:{})});
    }
    return {worlds:worlds.length,stages};
  }
  const results={known:analyze(known),labelDescriptions:analyze(labels),physicalMembership:analyze(physical)};
  for(let k=0;k<=N;k++){
    assert(results.known.stages[k].maxCountDiameter===results.labelDescriptions.stages[k].maxCountDiameter,"label redundancy affected target");
    assert(results.known.stages[k].maxDimensionDiameter===results.labelDescriptions.stages[k].maxDimensionDiameter,"label redundancy affected dimension");
  }
  assert(results.physicalMembership.stages[2].maxCountDiameter===1&&results.known.stages[2].maxCountDiameter===0,"two-site test failed");
  assert(results.physicalMembership.stages[9].maxCountDiameter===1&&results.physicalMembership.stages[10].maxCountDiameter===0,"minimal target threshold failed");
  assert(results.physicalMembership.stages[18].cellCount===48622,"full site partition");
  return {schema:"holos.membership.v1",assumptions:{blocks:2,sitesPerBlock:n,hubCoupling:1/N,siteOrder:"ascending physical site IDs within each block; canonical first block contains site 0",interactions:"exact normalized collocated diagonal resolvent at s=.3 and common hub only",dimensionTime:t,dimensionScope:"uncoupled hidden induced graph, finite diffusion scale",physicalPartitions:24310},certificate,heat,dimensions,schedule,results};
}
const calculator=require('./observability.js');
module.exports=()=>membership(calculator);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
