// Exact finite-world observability partitions and model-specific certificates.
function observability(){
  const assert=(condition,message)=>{if(!condition)throw Error(message)};
  // Exact equivalence uses canonical symbolic observation keys, never rounded floats.
  function partition(worlds,interactions,signature){
    assert(Array.isArray(worlds)&&worlds.length>0,"empty world family");
    assert(new Set(worlds.map(w=>w.id)).size===worlds.length,"duplicate world IDs");
    const cells=new Map();
    for(const world of worlds){
      const vector=interactions.map(m=>{
        const k=signature(world,m);
        assert(typeof k==="string","signature must be a canonical string");
        return k;
      });
      const key=JSON.stringify(vector);
      if(!cells.has(key))cells.set(key,{signature:vector,members:[]});
      cells.get(key).members.push(world.id);
    }
    return [...cells.values()].map(c=>({...c,size:c.members.length}));
  }
  function summarize(cells){
    const histogram={};
    for(const c of cells)histogram[c.size]=(histogram[c.size]||0)+1;
    return {cellCount:cells.length,cellSizeHistogram:histogram,worldCount:cells.reduce((s,c)=>s+c.size,0),largestCell:Math.max(...cells.map(c=>c.size))};
  }
  function refinement(worlds,schedule,signature){
    let prior=partition(worlds,[],signature);
    const steps=[{prefix:0,...summarize(prior),cells:prior}];
    for(let i=0;i<schedule.length;i++){
      const next=partition(worlds,schedule.slice(0,i+1),signature);
      const parent=new Map(prior.flatMap((c,j)=>c.members.map(id=>[id,j])));
      const splits=prior.map((c,j)=>({parentSignature:c.signature,parentSize:c.size,children:[]}));
      for(const c of next){
        const j=parent.get(c.members[0]);
        assert(c.members.every(id=>parent.get(id)===j),"not a refinement");
        splits[j].children.push({signature:c.signature,size:c.size});
      }
      steps.push({prefix:i+1,interaction:schedule[i],...summarize(next),splitParents:splits.filter(c=>c.children.length>1),cells:next});
      prior=next;
    }
    return steps;
  }
  // Bounded errors induce compatible sets, not generally equivalence classes.
  function compatible(worlds,observations,predict){
    for(const o of observations)assert(Number.isFinite(o.value)&&Number.isFinite(o.error)&&o.error>=0,"invalid measurement");
    return worlds.filter(w=>observations.every(o=>{
      const p=predict(w,o.interaction);
      assert(Number.isFinite(p),"nonfinite prediction");
      return Math.abs(p-o.value)<=o.error;
    })).map(w=>w.id);
  }
  // Exact walk-count certificate for the two local resolvents at rational s.
  // d = 4+g+s = A/B; sum_{k=0}^K (A_graph^k)_{hh}/d^(k+1).
  // All coefficients nonnegative, <=4^k, so tail <= (4/d)^(K+1)/(d-4).
  function separationCertificate(sNumerator,sDenominator,K=640){
    const n=1024,m=32,N=8192n;
    assert(Number.isSafeInteger(sNumerator)&&sNumerator>0&&Number.isSafeInteger(sDenominator)&&sDenominator>0,"s must be a positive rational");
    assert(Number.isSafeInteger(K)&&K>=0,"invalid walk order");
    const sn=BigInt(sNumerator),sd=BigInt(sDenominator);
    const B=sd*N,A=4n*B+sn*N+sd;
    // Both explicit adjacency matrices have exactly four unit neighbors per row.
    // Infinity norm = 4 and the constant vector is an eigenvector with eigenvalue 4.
    // Thus rho(A_graph/d) = ||A_graph/d||_infinity = 4B/A < 1.
    const decayNumerator=4n*B,decayDenominator=A;
    assert(decayNumerator<decayDenominator,"geometric tail requires contraction");
    let ring=Array(n).fill(0n),torus=Array(n).fill(0n);
    ring[0]=torus[0]=1n;
    let sumRing=0n,sumTorus=0n,powerB=1n,powerA=1n;
    for(let k=0;k<=K;k++){
      powerA*=A;powerB*=B;
      sumRing=sumRing*A+ring[0]*powerB;
      sumTorus=sumTorus*A+torus[0]*powerB;
      if(k===K)break;
      ring=ring.map((_,i)=>ring[(i+1)%n]+ring[(i+n-1)%n]+ring[(i+2)%n]+ring[(i+n-2)%n]);
      torus=torus.map((_,i)=>torus[Math.floor(i/m)*m+(i+1)%m]+torus[Math.floor(i/m)*m+(i+m-1)%m]+torus[(i+m)%n]+torus[(i+n-m)%n]);
    }
    const tailNumerator=B*decayNumerator**BigInt(K+1);
    const delta=(sumRing-sumTorus)*(A-4n*B);
    const denominator=sd*powerA*(A-4n*B);
    const low=sn*(delta-tailNumerator),high=sn*(delta+tailNumerator);
    // Exact rational containment in simple decimal intervals, outward by integer division.
    const scale=1000000n;
    assert(low>0n,"separation not established");
    const lo=(low*scale)/denominator,hi=(high*scale+denominator-1n)/denominator;
    return {s:sNumerator/sDenominator,sRational:[sNumerator,sDenominator],hubCoupling:{numerator:"1",denominator:String(N)},signCheck:{finiteSumExceedsTail:delta>tailNumerator,method:"lower numerator = sNumerator * (finiteSumDifferenceNumerator - tailNumerator); common positive denominator"},walkOrder:K,lower:Number(lo)/1e6,upper:Number(hi)/1e6,positive:lo>0n,decay:{numerator:String(decayNumerator),denominator:String(decayDenominator),approximate:Number(decayNumerator)/Number(decayDenominator),strictlyBelowOne:decayNumerator<decayDenominator,method:"Both graphs are 4-regular: maximum absolute row sum is 4, and the all-ones vector is an eigenvector with eigenvalue 4."},method:"BigInt closed-walk counts and geometric tail; exact integer comparisons"};
  }
  function run(){
    const worlds=Array.from({length:256},(_,id)=>({id,bits:Array.from({length:8},(_,i)=>(id>>i)&1)}));
    const certificates=[separationCertificate(1,10),separationCertificate(3,10)];
    assert(certificates.every(c=>c.positive),"port signature not certified");
    const hub={kind:"hub"};
    const port=(block,s=.3)=>({kind:"local",block,s});
    function signature(w,m){
      if(m.kind==="hub")return "common-hub";
      assert(m.kind==="local"&&Number.isInteger(m.block)&&m.block>=0&&m.block<8&&certificates.some(c=>c.s===m.s),"unsupported interaction");
      return w.bits[m.block]?"torus":"ring";
    }
    const h=partition(worlds,[hub],signature);
    assert(h.length===1&&h[0].size===256,"hub degeneracy");
    const fixed=[0,1,2,3].map(i=>port(i,.1));
    const separationAware=[0,1,2,3].map(i=>port(i,.3));
    const full=Array.from({length:8},(_,i)=>port(i));
    const schedules={fixed:refinement(worlds,[hub,...fixed],signature),separationAware:refinement(worlds,[hub,...separationAware],signature),full:refinement(worlds,[hub,...full],signature)};
    assert(JSON.stringify(schedules.fixed.map(s=>s.cells.map(c=>c.members)))===JSON.stringify(schedules.separationAware.map(s=>s.cells.map(c=>c.members))),"schedule mismatch");
    const repeated=partition(worlds,[hub,port(0,.1),port(0,.3),port(0,.1)],signature);
    assert(repeated.length===2&&repeated.every(c=>c.size===128),"repeated local port added a distinction");
    // Exhaust every subset of block addresses. Extra hub/duplicate interactions cannot add information.
    const subsetChecks=[];
    for(let mask=0;mask<256;mask++){
      const indices=full.filter((_,i)=>(mask>>i)&1);
      const cells=partition(worlds,[hub,...indices],signature);
      assert(cells.length===2**indices.length&&cells.every(c=>c.size===2**(8-indices.length)),"cell theorem failed");
      const dimensionCounts=cells.map(c=>new Set(c.members.map(id=>worlds[id].bits.reduce((a,b)=>a+b,0))).size);
      assert(dimensionCounts.every(n=>n===9-indices.length),"torus-count ambiguity theorem failed");
      subsetChecks.push({mask,ports:indices.length,cellCount:cells.length,cellSize:cells[0].size,possibleTorusCountsPerCell:dimensionCounts[0]});
    }
    // Generic noise counterexample: 0,1,2 with e=.6 have pairwise overlap 0~1,1~2 but not 0~2.
    const noiseWorlds=[0,1,2].map(id=>({id}));
    const c=compatible(noiseWorlds,[{interaction:"scalar",value:.5,error:.6}],w=>w.id);
    assert(JSON.stringify(c)==="[0,1]","compatibility example");
    return {schema:"holos.observability.v1",assumptions:{blocks:8,sitesPerBlock:1024,coupling:"g=1/8192 per hidden site",dynamics:"symmetric linear diffusion",knownMembership:true,observationLocality:"Every allowed measurement factors through the types of its addressed blocks; no measured response depends on unaddressed block types.",measurements:"exact normalized collocated real Laplace response; hub-only full transfer invariant",allowedS:[.1,.3]},certificates,schedules,subsetChecks,minimum:{nontrivialSplit:1,fullAssignment:8,fullTorusCount:8},repeated:summarize(repeated),noiseExample:{compatibleAtPointFive:c,scope:"compatibility sets are not equivalence partitions in general"}};
  }
  return {partition,summarize,refinement,compatible,separationCertificate,run};
}
const calculator=observability();
module.exports=calculator;
if(require.main===module)console.log(JSON.stringify(calculator.run(),null,2));
