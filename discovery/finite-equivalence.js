"use strict";
function referenceLedger(){
 // Reference classes derived from the declared model, not from investigator outputs.
 // Use exact quarter-rate integers: r*4 = 4D/ell².
 const worlds=[];
 for(const kind of ["rook","shrikhande"])for(const ell of [1,2])for(const D of [1,4]){
  const rate4=4*D/(ell*ell);
  worlds.push({id:`${kind}/${ell}/${D}`,kind,ell,D,rate4,observations:{spectrum:JSON.stringify([[0,1],[4*rate4,6],[8*rate4,9]]),rootDistances:`ell:${ell}`,localMetric:`ell:${ell};neighborTriangles:${kind==="rook"?2:0}`}});
 }
 const stages=[{id:"spectrum",channels:["spectrum"]},{id:"spectrum+root",channels:["spectrum","rootDistances"]},{id:"spectrum+local",channels:["spectrum","localMetric"]}];
 for(const s of stages){
  s.classes=[];
  const groups=new Map();
  for(const w of worlds){
   const sig=JSON.stringify(s.channels.map(c=>w.observations[c]));
   if(!groups.has(sig))groups.set(sig,[]);groups.get(sig).push(w.id);
  }
  s.classes=[...groups.values()];
 }
 return {scope:"Eight finite candidate worlds; exact observations. Reference observational equivalence, not a claim of physical transformation symmetry between nonisomorphic graphs.",worlds,stages};
}
function scoreFinite(ledger,stageId,claims){
 const stage=ledger.stages.find(s=>s.id===stageId);
 if(!stage)throw Error("unknown stage");
 const ids=ledger.worlds.map(w=>w.id),valid=new Set(ids);
 if(new Set(ids).size!==ids.length||stage.classes.flat().length!==ids.length||new Set(stage.classes.flat()).size!==ids.length||stage.classes.flat().some(x=>!valid.has(x)))throw Error("invalid reference partition");
 if(claims.length!==ids.length||new Set(claims.map(x=>x.id)).size!==ids.length||claims.some(x=>!valid.has(x.id)))throw Error("incomplete or duplicate truth cases");
 let tp=0,fp=0,fn=0,tn=0,truthRetained=0,exactSets=0,falseIdentification=0,falseAmbiguity=0,empty=0,missedAlternatives=0;
 const cases=[];
 for(const id of ids){
  const truth=stage.classes.find(c=>c.includes(id)),claim=claims.find(c=>c.id===id);
  if(!Array.isArray(claim.compatible)||new Set(claim.compatible).size!==claim.compatible.length||claim.compatible.some(x=>!valid.has(x))||typeof claim.identified!=="boolean")throw Error("invalid claim");
  const pred=new Set(claim.compatible),actual=new Set(truth);
  const local={id,truthCardinality:actual.size,predictedCardinality:pred.size,truthRetained:pred.has(id),exactSet:pred.size===actual.size&&[...pred].every(x=>actual.has(x)),falseIdentification:claim.identified&&(actual.size!==1||pred.size!==1||!pred.has(id)),falseAmbiguity:[...pred].some(x=>!actual.has(x)),empty:pred.size===0,missedAlternatives:truth.filter(x=>x!==id&&!pred.has(x)).length};
  for(const other of ids){if(other===id)continue;const a=actual.has(other),p=pred.has(other);if(a&&p)tp++;else if(!a&&p)fp++;else if(a&&!p)fn++;else tn++;}
  truthRetained+=+local.truthRetained;exactSets+=+local.exactSet;falseIdentification+=+local.falseIdentification;falseAmbiguity+=+local.falseAmbiguity;empty+=+local.empty;missedAlternatives+=local.missedAlternatives;cases.push(local);
 }
 const ratio=(a,b)=>b?Number((a/b).toFixed(9)):null;
 return {stage:stageId,worlds:ids.length,orderedDistinctPairs:ids.length*(ids.length-1),tp,fp,fn,tn,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),truthRetained,exactSets,falseIdentification,falseAmbiguity,empty,missedAlternatives,cases};
}
function finiteAudit(pilot,referenceLedger,scoreFinite){
 const ledger=referenceLedger(),worlds=pilot.makeWorlds(),assert=(x,m)=>{if(!x)throw Error(m)};
 assert(worlds.length===ledger.worlds.length,"world count");
 const outputs=[];
 for(const s of ledger.stages){
  const claims=ledger.worlds.map(w=>{
   // Only observed values and the declared candidate family enter the actual solver.
   let candidates=worlds;
   for(const channel of s.channels)candidates=pilot.update(candidates,channel,w.observations[channel]);
   const decision=pilot.solve(candidates,[],x=>x.id);
   return {id:w.id,compatible:candidates.map(x=>x.id),identified:decision.cost===0};
  });
  const score=scoreFinite(ledger,s.id,claims);
  assert(score.exactSets===8&&score.truthRetained===8&&score.fp===0&&score.fn===0&&!score.falseIdentification&&!score.falseAmbiguity,"reference mismatch");
  outputs.push({stage:s.id,claims,score});
 }
 const spec=outputs[0].claims,local=outputs[2].claims;
 const forced=scoreFinite(ledger,"spectrum",spec.map(c=>({id:c.id,compatible:[c.id],identified:true})));
 const inflated=scoreFinite(ledger,"spectrum+local",local.map(c=>({id:c.id,compatible:ledger.worlds.map(w=>w.id),identified:false})));
 const strictSuper=scoreFinite(ledger,"spectrum",spec.map(c=>({...c,compatible:[...c.compatible,ledger.worlds.find(w=>!c.compatible.includes(w.id)).id]})));
 const strictSub=scoreFinite(ledger,"spectrum",spec.map(c=>({...c,compatible:c.compatible.length===4?c.compatible.filter(x=>x!==c.compatible.find(v=>v!==c.id)):c.compatible})));
 assert(strictSuper.fp===8&&strictSuper.fn===0&&strictSuper.falseAmbiguity===8&&strictSuper.truthRetained===8,"partial superset control");
 assert(strictSub.fn===4&&strictSub.fp===0&&strictSub.falseIdentification===0&&strictSub.truthRetained===8&&strictSub.exactSets===4,"partial subset control");
 const reject=scoreFinite(ledger,"spectrum",spec.map(c=>({id:c.id,compatible:[],identified:false})));
 assert(forced.falseIdentification===8&&forced.recall===0&&forced.precision===null&&forced.fn===16,"missed ambiguity control");
 assert(inflated.falseAmbiguity===8&&inflated.precision===0&&inflated.fp===56&&inflated.recall===null,"spurious ambiguity control");
 assert(reject.empty===8&&reject.truthRetained===0&&reject.fn===16,"empty control");
 let malformedRejected=false;
 try{scoreFinite(ledger,"spectrum",spec.map(c=>({...c,compatible:["unknown"]})));}catch{malformedRejected=true;}
 assert(malformedRejected,"unknown world accepted");
 // Scale identifiability must be compared across distinct model supports.
 const finiteScaleSingletons=ledger.worlds.filter(w=>{const group=ledger.stages[0].classes.find(c=>c.includes(w.id));return new Set(group.map(id=>ledger.worlds.find(v=>v.id===id).ell)).size===1;}).length;
 assert(finiteScaleSingletons===4,"scale ablation");
 return {schema:"holos.finite-equivalence-scorer.v1",scope:"Authored finite-model reference ledger, no independent custody. Scores observational equivalence, not global physical symmetry. Ordered distinct world pairs; no diagonal self-pair inflation. Undefined precision/recall is null.",ledger,outputs,controls:{forcedSingleton:forced,inflatedSet:inflated,emptySet:reject,strictSuperset:strictSuper,strictNonSingletonSubset:strictSub,malformedRejected},scaleAblation:{finiteScaleSingletons,continuousScaleSingletons:0,reason:"Under the positive continuous scale model every rate fiber contains (lambda*ell,lambda^2*D) for all lambda>0. Finite support is not invariant under this action."},checks:"passed"};
}
function run(){return finiteAudit(require("./m3-pilot.js"),referenceLedger,scoreFinite);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,referenceLedger,scoreFinite};
