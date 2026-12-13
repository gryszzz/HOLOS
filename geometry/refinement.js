// Reinterpret the existing IDENTIFIABILITY 001 schedules as compatible-set refinement.
function replayRefinement(calculator,archive){
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const worlds=Array.from({length:256},(_,id)=>({id,bits:Array.from({length:8},(_,i)=>(id>>i)&1)}));
  const count=w=>w.bits.reduce((a,b)=>a+b,0);
  const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+.5)/4294967296};
  const results=[];
  for(const prior of archive.summary){
    // Repeat precisely the original two distinct-port schedules and noise draw order.
    if(prior.policy==="random")continue;
    const t=prior.policy==="fixed"?archive.fixed:archive.best;
    const predict=(w,m)=>t.means[w.bits[m.block]];
    const stages=Array.from({length:4},(_,i)=>({hiddenPorts:i+1,compatibleSizeHistogram:{},coverage:0,widthSum:0,resolvedSum:0}));
    for(const truth of worlds){
      const random=rng(Math.imul(62001+truth.id,2654435761)>>>0);
      let measurements=[];
      for(let i=0;i<4;i++){
        const m={block:i,s:t.s},value=predict(truth,m)+prior.err*(2*random()-1);
        measurements.push({interaction:m,value,error:prior.err+1e-12});
        const survivors=calculator.compatible(worlds,measurements,predict);
        assert(survivors.includes(truth.id),"true world excluded");
        const dims=survivors.map(id=>archive.dims[count(worlds[id])]);
        const stage=stages[i],size=survivors.length;
        stage.compatibleSizeHistogram[size]=(stage.compatibleSizeHistogram[size]||0)+1;
        stage.coverage++;
        stage.widthSum+=Math.max(...dims)-Math.min(...dims);
        stage.resolvedSum+=8-Math.log2(size);
      }
    }
    for(let i=0;i<4;i++){
      const s=stages[i];
      s.meanWidth=s.widthSum/256;s.meanResolved=s.resolvedSum/256;
      delete s.widthSum;delete s.resolvedSum;
      assert(Math.abs(s.meanWidth-prior.meanWidths[i])<1e-12&&Math.abs(s.meanResolved-prior.meanResolved[i])<1e-12,"archive replay mismatch");
    }
    const gap=Math.abs(t.means[0]-t.means[1]);
    results.push({policy:prior.policy,s:t.s,error:prior.err,guaranteedDistinct:2*(prior.err+1e-12)<gap,stages});
  }
  return {schema:"holos.refinement-replay.v1",scope:"exact reproduction of existing fixed and separation-aware policies; finite compatible sets, not noisy equivalence partitions",results};
}
const calculator=require('./observability.js');
const archive=require('../research/results/identifiability-001.json');
module.exports=()=>replayRefinement(calculator,archive);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
