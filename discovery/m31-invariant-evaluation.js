"use strict";
function evaluate(p,e,k,legacy,inv,g){
 const seed=48329171,rows=[],counts={},assert=(v,m)=>{if(!v)throw Error(m)},key=l=>l.join(","),dict=e.makeDictionary(),challenge=p.challenges(),names=p.names;
 for(const row of g.heldoutCases(seed).rows){const r=row.truth.regime;counts[r]=(counts[r]||0)+1;if(counts[r]<=30)rows.push(row);}
 const configs=[{name:"identity",t:{swap:false,sx:1,sy:1},scale:1},{name:"swap",t:{swap:true,sx:1,sy:1},scale:1},{name:"sign",t:{swap:false,sx:-1,sy:1},scale:1},{name:"quarter_turn",t:{swap:true,sx:-1,sy:1},scale:1},{name:"scaled_nonorbit",t:{swap:false,sx:1,sy:1},scale:2}];
 const powers=[1,1,2,2,2,3,3,3,3];
 function transform(l,c){return inv.coefficients(l,c.t).map((x,j)=>x/c.scale**powers[j]);}
 function acquire(q,law,observe,name,limit){
  let data=[...q.history],cur=[p.fit(law,data,q.bound)].filter(Boolean),alts=name==="challenge"?challenge.map(l=>p.fit(l,data,q.bound)).filter(Boolean):[],available=[...q.menu],ids=[];
  for(let i=0;i<limit&&cur.length&&available.length;i++){const a=p.rank(name,cur,alts,data,available,q.menu,q.bound)[0],z=observe(a.id);assert(z.id===a.id&&z.u.every((x,j)=>x===a.u[j]),"measurement coordinate");data.push(z);ids.push(a.id);available=available.filter(x=>x.id!==a.id);cur=cur.map(x=>p.fit(x.law,data,q.bound)).filter(Boolean);alts=alts.map(x=>p.fit(x.law,data,q.bound)).filter(Boolean);}
  return {rejected:!cur.length,ids,data};
 }
 const metrics={},surface={},examples={},controls={},baseTraces=new Map();let verified=0;
 const init=()=>({cases:0,rejected:0,reads:0,falseReject:0});
 for(const c of configs)for(const {packet:q,truth:t} of rows){
  const map=u=>inv.point(u,c.t).map(x=>x*c.scale),packet={...q,history:q.history.map(a=>({...a,u:map(a.u)})),menu:q.menu.map(a=>({...a,u:map(a.u)}))};
  const fit=dict.filter(l=>p.fit(l,q.history,q.bound));assert(fit.length===1&&key(fit[0])===key(t.law),"nominal fit");
  const law=transform(fit[0],c),observe=id=>{const a=t.future.find(x=>x.id===id);return {id,u:map(a.u),y:a.y};};
  const paths=Object.fromEntries(names.map(n=>[n,acquire(packet,law,observe,n,3)]));
  // Raw paths share deterministic prefixes at all budgets.
  for(let n=1;n<=3;n++){
   const raw=legacy.route(packet,n),rt=inv.route(packet,n),q2=inv.packet(packet,rt.transform),law2=inv.coefficients(law,rt.transform),obs2=id=>{const z=observe(id);return {...z,u:inv.point(z.u,rt.transform)};},z=acquire(q2,law2,obs2,rt.policy,n);
   const m=metrics[c.name+"/"+n]??={cases:0,coverage:0,legacyCoverage:0,sequenceMatches:0,referenceMatches:0,ambiguousOrbitPolicy:0,totals:Object.fromEntries([...names,"legacy","invariant"].map(x=>[x,init()])),regimes:{}};
   const rr=m.regimes[t.regime]??=Object.fromEntries([...names,"legacy","invariant"].map(x=>[x,init()]));
   m.cases++;m.coverage+=+rt.known;m.legacyCoverage+=+raw.knownGeometry;m.ambiguousOrbitPolicy+=+(rt.distinctPolicies>1);
   const refKey=q.id+"/"+n;
   if(c.name==="identity")baseTraces.set(refKey,z);
   const ref=baseTraces.get(refKey);m.sequenceMatches+=+(JSON.stringify(z.ids)===JSON.stringify(ref.ids));m.referenceMatches+=+(z.rejected===ref.rejected);
   const record=(name,rejected,reads)=>{for(const s of [m.totals[name],rr[name]]){s.cases++;s.rejected+=+rejected;s.reads+=reads;s.falseReject+=+(rejected&&t.inside);}};
   for(const name of names){const x=paths[name];record(name,x.rejected&&x.ids.length<=n,Math.min(n,x.ids.length));}
   const x=paths[raw.policy];record("legacy",x.rejected&&x.ids.length<=n,Math.min(n,x.ids.length));record("invariant",z.rejected,z.ids.length);
   if(c.name==="identity"&&n===3){
    const ledger=inv.scan(z.data,q.bound);assert(inv.verifyScan(z.data,q.bound,ledger,p),"scan proof");verified++;
    assert(ledger.candidates.length===(z.rejected?0:1),"finite route consistency");
    if(!examples.ledger)examples.ledger={id:q.id,history:z.data,bound:q.bound,...ledger};
    const points=[...z.data,...q2.menu].map(a=>a.u);
    const kernels=Object.fromEntries([2,3,4,5].map(d=>[d,k.sample(points,d,Number(q.id.slice(1))+d+731)]));
    for(const scale of [.75,1,1.25,1.5,2]){
     const B=q.bound*scale,compatible=ledger.ledger.filter(x=>x.minimumBound<=B+5e-11);
     for(const d of [2,3,4,5]){
      const f=surface[scale+"/"+d]??={cases:0,rejection:0,insideFalseReject:0,conditional:0,wrongConditional:0,ambiguous:0,unresolved:0};
      f.cases++;if(!compatible.length){f.rejection++;f.insideFalseReject+=+t.inside;}
      else if(compatible.length>1||kernels[d].witness){f.ambiguous++;if(kernels[d].witness)assert(k.verify(points,kernels[d].witness),"invalid witness");}
      else if(kernels[d].nullity===0){f.conditional++;f.wrongConditional+=+!t.inside;}
      else f.unresolved++;
     }
    }
   }
  }
 }
 for(const [label,m] of Object.entries(metrics)){m.oracle=Object.values(m.regimes).reduce((s,x)=>s+Math.max(...names.map(n=>x[n].rejected)),0);m.oracleWithTransport=Object.values(m.regimes).reduce((s,x)=>s+Math.max(...[...names,"invariant"].map(n=>x[n].rejected)),0);}
 // Check finite certificate mutations, then calibrate simultaneous coverage on fresh iid controls.
 const ex=examples.ledger;controls.valid=inv.verifyScan(ex.history,ex.bound,ex,p);
 controls.omittedRejected=!inv.verifyScan(ex.history,ex.bound,{...ex,ledger:ex.ledger.slice(1)},p);
 const mutated=[...ex.ledger];mutated[0]={...mutated[0],compatible:!mutated[0].compatible};controls.mutationRejected=!inv.verifyScan(ex.history,ex.bound,{...ex,ledger:mutated},p);
 assert(Object.values(controls).every(Boolean),"completeness controls");
 let state=97381231;const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296};
 const calibration={};for(const family of ["uniform","gaussian"])for(const scale of [1,1.25,2]){
  const s=calibration[family+"/"+scale]={cases:1200,futureErrors:18,calibrationErrors:399,fixedBoundViolation:0,calibratedBoundViolation:0,fixedTrueLawExcluded:0,calibratedTrueLawExcluded:0,meanCalibratedBound:0};
  const err=()=>family==="uniform"?.22*scale*(2*rng()-1):.22*scale/Math.sqrt(3)*Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng());
  for(let i=0;i<s.cases;i++){
   const B=Math.max(...Array.from({length:399},()=>Math.abs(err()))),future=Array.from({length:18},err),max=Math.max(...future.map(Math.abs)),spread=Math.max(...future)-Math.min(...future);
   s.fixedBoundViolation+=+(max>.22);s.calibratedBoundViolation+=+(max>B);s.fixedTrueLawExcluded+=+(spread>2*.22);s.calibratedTrueLawExcluded+=+(spread>2*B);s.meanCalibratedBound+=B/s.cases;
  }s.meanCalibratedBound=Number(s.meanCalibratedBound.toFixed(9));
 }
 return {schema:"holos.m31.invariant-evaluation.v1",seed,baseTruths:rows.length,domains:configs.map(c=>c.name),metrics,finiteSearch:{verified,controls,example:examples.ledger},surface,calibration,scope:"Fresh 30 per family from new seed, five paired coordinate configurations, no new independent truths across domains. Frozen signed-permutation orbit wrapper maps actions and polynomial proposals into stored frame. Scaled nonorbit transports the nominal law (continuous coefficients allowed for validation only); not a new finite dictionary test. Raw oracle excludes transported selectors; separate augmented oracle includes invariant wrapper. Exact action IDs compare paired identity traces. Finite search and nested degree/bound surface use only identity three-read routed acquired data; sensitivity recomputes decisions on fixed measurements, not adaptive reacquisition. Complete finite dictionary 1539, independent residual verification with floating tolerance. Exact kernels on public channel. Wrong conditional count against generator truth; kernel witnesses on true controls valid. Calibration independently samples 399 known-reference residuals and 18 future errors per case, uniform and Gaussian; max rank bound 18/417 per-case simultaneous coverage, no global multiplicity or unknown-reference guarantee. True law excluded means free-intercept fit impossible, not necessarily whole grammar rejection. Same-author source freeze, no external custody."};
}
function run(){return evaluate(require("./m31-frozen-design.js"),require("./m31-grammar-expansion.js"),require("./m31-kernel-witness.js"),require("./m31-routing-policy.js"),require("./m31-invariant-routing.js"),require("./m31-routing-evaluation.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,evaluate};
