"use strict";
function audit(legacy,inv,g,exactRouter,archiveDiff,archived){
 const assert=(v,m)=>{if(!v)throw Error(m)},ex=exactRouter(legacy,inv.transforms);
 const summary={cases:0,frameDifferences:0,policyDifferences:0,canonicalDifferences:0,exactEquivariance:0,certificateVerified:0,unsupportedFallbacks:0,certificateMutationRejected:false,example:null};
 for(const {packet:q} of g.heldoutCases(61283917).rows){
  for(const n of [1,2,3]){
   const base=ex.route(q,n);
   for(const t of inv.transforms){
    const p=inv.packet(q,t),a=inv.legacyRoute(p,n),b=ex.route(p,n);summary.cases++;
    summary.frameDifferences+=+(a.transform.id!==b.transform.id);summary.policyDifferences+=+(a.policy!==b.policy||a.known!==b.known);
    const old=inv.packet(p,a.transform),next=inv.packet(p,b.transform);
    summary.canonicalDifferences+=+(JSON.stringify([old.history.map(x=>x.u),old.menu.map(x=>x.u)])!==JSON.stringify([next.history.map(x=>x.u),next.menu.map(x=>x.u)]));
    summary.exactEquivariance+=+(JSON.stringify(base.certificate.image)===JSON.stringify(b.certificate.image));summary.certificateVerified+=+ex.verify(p,n,b);
    if(!summary.example){summary.example={id:q.id,budget:n,certificate:b.certificate};const bad=JSON.parse(JSON.stringify(b));bad.certificate.image.history[0][0]=String(BigInt(bad.certificate.image.history[0][0])+1n);summary.certificateMutationRejected=!ex.verify(p,n,bad);}
   }
  }
  const z={...q,menu:q.menu.map((a,i)=>i?a:{...a,u:[a.u[0]+1e-12,a.u[1]]})};summary.unsupportedFallbacks+=+!ex.route(z,3).known;
 }
 assert(summary.frameDifferences===0&&summary.policyDifferences===0&&summary.canonicalDifferences===0&&summary.exactEquivariance===summary.cases&&summary.certificateVerified===summary.cases&&summary.certificateMutationRejected&&summary.unsupportedFallbacks===600,"symbolic routing regression");
 const original=JSON.parse(archived),mutant=JSON.parse(archived);
 const ex1=mutant.examples["future_drift/conditional_commitment"];ex1.decision.log.canonicalCoordinates.history[1][1]=123;ex1.decision.log.frame.id="changed";ex1.observed[0].error+=.001;delete ex1.decision.log.canonicalCoordinates.menu[0]; // JSON maps array holes to null, intentionally a type difference.
 mutant.examples["matched_gaussian/rejection"].observed[1].error+=.001;
 mutant.examples["future_drift/conditional_commitment"].decision.log.extra=true;
 delete mutant.examples["future_drift/conditional_commitment"].decision.reason; // may not exist; explicit missing key below.
 delete mutant.examples["future_drift/conditional_commitment"].decision.log.group;
 const d=archiveDiff(mutant,archived);
 const expected=["/examples/future_drift~1conditional_commitment/decision/log/canonicalCoordinates/history/1/1","/examples/future_drift~1conditional_commitment/decision/log/canonicalCoordinates/menu/0","/examples/future_drift~1conditional_commitment/decision/log/extra","/examples/future_drift~1conditional_commitment/decision/log/frame/id","/examples/future_drift~1conditional_commitment/decision/log/group","/examples/future_drift~1conditional_commitment/observed/0/error","/examples/matched_gaussian~1rejection/observed/1/error"].sort();
 assert(JSON.stringify(d.differences.map(x=>x.path).sort())===JSON.stringify(expected),"nested diff completeness");
 const zero=archiveDiff({a:[-0]},'{\n  "a": [\n    0\n  ]\n}\n'),format=archiveDiff({a:1},'{"a":1}'),same=archiveDiff(original,archived);
 assert(zero.byteIdentical&&format.formattingOnly&&same.byteIdentical,"serialized domain controls");
 return {schema:"holos.m31.replay-contract-audit.v1",routing:summary,reporter:{nestedMutations:expected.length,reported:d.fieldDifferences,paths:d.differences.map(x=>({path:x.path,kind:x.kind})),signedZeroByteIdentical:zero.byteIdentical,formattingClassified:format.formattingOnly,unmodifiedArchiveByteIdentical:same.byteIdentical},scope:"Exact half-integer design coordinates encoded as scaled integer strings; no snapping. Canonicalization uses explicit code-unit order and fixed transform index; all 600 existing authored cases x 8 group elements x 3 read caps compared to historical selector, not independent fresh scientific evaluation. Reporter tested on deliberately modified nested fields in unchanged historical archive. Historical route retained as reference. No tolerance in archive comparison."};
}
function run(){const fs=require("node:fs"),path=require("node:path");return audit(require("./m31-routing-policy.js"),require("./m31-invariant-routing.js"),require("./m31-routing-evaluation.js"),require("./m31-exact-frame.js").exactRouter,require("./m31-archive-diff.js").archiveDiff,fs.readFileSync(path.join(__dirname,"m31-unified-evaluation-result.json"),"utf8"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,audit};
