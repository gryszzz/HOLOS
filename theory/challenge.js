// Data-only challenge interface for the pinned engine; no external code execution.
function challengeProtocol(api,engine,original){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
 const key=x=>JSON.stringify(canon(x));
 const ports=["P0","P1"],h=.0005;
 function pulse(a,b,sa=0,sb=2,ea=8,eb=12){
  const drives=[];
  if(a)drives.push({port:"P0",v:a,start:sa*h,stop:ea*h});
  if(b)drives.push({port:"P1",v:b,start:sb*h,stop:eb*h});
  return {kind:"pulse",drives,times:Array.from({length:25},(_,i)=>i*h),read:ports.slice()};
 }
 function plan(){
  const reference=(channel,value)=>({kind:"reference",channel,value,read:ports.slice()});
  const initial=["dc","i","q"].flatMap(c=>[-.5,.5].map(v=>reference(c,v)));
  const training=[pulse(.1,0),pulse(-.25,0,2,0,15),pulse(.4,0,0,0,13),pulse(0,.1),pulse(0,-.25,0,1,8,14),pulse(0,.4,0,0,8,15),pulse(.25,-.2,0,3,12,16),pulse(-.3,.3,3,0,16,10)];
  const development=[pulse(.32,.18,1,4,14,10),pulse(-.17,-.38,0,5,10,18),pulse(.14,-.32,6,0,17,12)];
  const holdout=[pulse(-.43,.21,2,7,16,19),pulse(.12,.46,5,1,18,12),pulse(-.28,-.16,0,9,7,20)];
  const challenges=[pulse(.48,-.47,0,4,19,16),pulse(-.49,.49,7,0,18,20),pulse(.45,.45,0,0,19,19),pulse(-.45,-.45,0,0,19,19),pulse(.35,-.4,2,10,5,20)];
  const end=["dc","i","q"].flatMap(c=>[-.5,0,.5].map(v=>reference(c,v)));
  const requests=[...initial,...training,...development,...holdout,...challenges,...end];
  return {schema:"holos.challenge-plan.v1",units:"V,s,Hz",ports:ports.slice(),initialCount:6,trainingCount:8,developmentCount:3,holdoutCount:3,challengeCount:5,endCount:9,bankScalarCost:980,engineScalarBudget:780,requests};
 }
 function validateCase(c){
  const p=plan();
  assert(c&&typeof c.id==="string"&&c.id.length>0&&Number.isFinite(c.error)&&c.error>=0&&Array.isArray(c.records)&&c.records.length===p.requests.length,"invalid case");
  for(let i=0;i<p.requests.length;i++){
   const q=p.requests[i],r=c.records[i];
   assert(r&&key(r.request)===key(q),"request mismatch at "+i);
   const expected=q.kind==="reference"?q.read.map(port=>({port,channel:q.channel})):q.times.flatMap(time=>q.read.map(port=>({port,channel:"dc",time})));
   assert(Array.isArray(r.raw)&&r.raw.length===expected.length&&Array.from(r.raw).every((v,j)=>v&&Number.isFinite(v.value)&&v.port===expected[j].port&&v.channel===expected[j].channel&&v.time===expected[j].time),"invalid observation at "+i);
  }
 }
 function caseBackend(c){
  validateCase(c);
  const records=clone(c.records);let cursor=0,chosen=false,used=[];
  return Object.freeze({kind:"challenge-bank",ports:Object.freeze(ports.slice()),error:c.error,
   acquire(q){
    if(cursor===20){
     const match=records.slice(20,25).findIndex(r=>key(r.request)===key(q));
     assert(match>=0&&!chosen,"unregistered challenge");
     chosen=true;cursor=25;used.push(20+match);return clone(records[20+match].raw);
    }
    assert(cursor<records.length&&key(records[cursor].request)===key(q),"out-of-order query at "+cursor);
    used.push(cursor);return clone(records[cursor++].raw);
   },
   complete:()=>cursor===34&&chosen&&used.length===30});
 }
 function evaluate(bank){
  assert(bank&&bank.schema==="holos.challenge-bank.v1"&&bank.units==="V,s,Hz"&&typeof bank.custodian==="string"&&bank.custodian.length>0&&["independent-attested","internal-smoke"].includes(bank.origin)&&Array.isArray(bank.cases)&&bank.cases.length>0,"invalid bank metadata");
  assert(new Set(bank.cases.map(c=>c.id)).size===bank.cases.length,"duplicate case IDs");
  for(const c of bank.cases)validateCase(c);
  const cases=bank.cases.map(c=>{
   function run(model){
    const backend=caseBackend(c),result=model.investigate(api.session(backend,780));
    assert(backend.complete()&&result.cost===780,"budget or acquisition order mismatch");
    return result;
   }
   const result=run(engine),baseline=run(original);
   // Both engines see identical calibration, training, development and fixed holdout records.
   // Their final distinguishing queries may differ. Compute the zero baseline on the
   // exact corrected fixed holdout observations used by the frozen engine (exclude t=0).
   const holdout=result.instrument.ledger.slice(17,20).flatMap(r=>r.corrected.filter(v=>v.time>0).map(v=>v.value));
   assert(holdout.length===144&&holdout.every(Number.isFinite),"invalid fixed holdout");
   const zero={rmse:Math.sqrt(holdout.reduce((s,v)=>s+v*v,0)/holdout.length),max:Math.max(...holdout.map(Math.abs))};
   const valid=result.status!=="invalid-calibration"&&baseline.status!=="invalid-calibration";
   const zeroPasses=zero.max<=.006;
   const metrics=x=>({status:x.status,heldout:x.scores.selected,baselines:{linear:x.scores.linear,firstOrder:x.scores.firstOrder,simple:x.scores.simple},development:x.selected.development,challenge:x.comparison.selected,model:x.selected,cost:x.cost});
   return {id:c.id,...metrics(result),v1:metrics(baseline),zeroPredictor:zero,signal:{peakAbsoluteV:zero.max,rmsV:zero.rmse,samples:holdout.length},validCalibration:valid,zeroPasses,informative:valid&&!zeroPasses,nontrivialRetention:valid&&!zeroPasses&&result.status==="retained-effective-model"};
  });
  const statuses={};for(const c of cases)statuses[c.status]=(statuses[c.status]||0)+1;
  const valid=cases.filter(c=>c.validCalibration),informative=valid.filter(c=>c.informative);
  const count=(rows,p)=>rows.filter(p).length;
  const pass=x=>x.max<=.006;
  return {origin:bank.origin,custodian:bank.custodian,independenceVerified:false,total:cases.length,retained:count(cases,c=>c.status==="retained-effective-model"),v1Retained:count(cases,c=>c.v1.status==="retained-effective-model"),statuses,validCalibrationCases:valid.length,zeroPasses:count(valid,c=>c.zeroPasses),informativeCases:informative.length,nontrivialRetention:count(informative,c=>c.nontrivialRetention),nontrivialV1Retention:count(informative,c=>c.v1.status==="retained-effective-model"),fixedHoldoutPasses:Object.fromEntries([["v2",c=>c.heldout],["v1",c=>c.v1.heldout],["zero",c=>c.zeroPredictor],["v2Linear",c=>c.baselines.linear],["v2FirstOrder",c=>c.baselines.firstOrder],["v2Simple",c=>c.baselines.simple],["v1Linear",c=>c.v1.baselines.linear],["v1FirstOrder",c=>c.v1.baselines.firstOrder],["v1Simple",c=>c.v1.baselines.simple]].map(([name,get])=>[name,{allValid:count(valid,c=>pass(get(c))),informative:count(informative,c=>pass(get(c)))}])),engineScalarBudget:780,bankScalarCostPerCase:980,cases};
 }
 function smoke(){
  const p=plan(),sim=api.simulator(api.fixture(9811,8,[0,4]),9812);
  const bank={schema:"holos.challenge-bank.v1",units:"V,s,Hz",origin:"internal-smoke",custodian:"HOLOS developers (not independent)",cases:[{id:"smoke-rc",error:sim.error,records:p.requests.map(request=>({request,raw:sim.acquire(request)}))}]};
  const result=evaluate(bank);
  assert(result.total===1&&result.retained===1&&result.informativeCases===1&&result.nontrivialRetention===1,"smoke result");
  // Synthetic low-signal control with ideal references, scaled corrected pulse values.
  const tiny=clone(bank);
  tiny.cases[0].id="smoke-tiny";
  const cal=bank.cases[0].records.slice(0,2);
  for(const record of tiny.cases[0].records)if(record.request.kind==="pulse")for(const v of record.raw){
   const i=ports.indexOf(v.port),offset=(cal[0].raw[i].value+cal[1].raw[i].value)/2;
   v.value=offset+.01*(v.value-offset);
  }
  const tinyResult=evaluate(tiny);
  assert(tinyResult.retained===1&&tinyResult.zeroPasses===1&&tinyResult.informativeCases===0&&tinyResult.nontrivialRetention===0,"low-signal scoring failed");
  let rejections=0;
  for(const mutate of [b=>b.cases[0].records.splice(21,1),b=>b.cases[0].records[22].raw[0].value=null,b=>b.cases[0].records[25].request.value=0,b=>b.cases.push(clone(b.cases[0]))]){
   const b=clone(bank);mutate(b);try{evaluate(b)}catch(e){rejections++}
  }
  assert(rejections===4,"malformed bank acceptance");
  return {result,tinyResult,rejections,planRequests:p.requests.length};
 }
 return {plan,evaluate,smoke};
}
const protocol=challengeProtocol(require('../instrument/holos_instrument.js'),require('./engine_v2.js'),require('./engine.js'));
module.exports=protocol;
if(require.main===module){
 const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
 const {verifyFrozen}=require('../tests/verify-frozen.js');
 const mode=process.argv[2];
 if(mode==='--plan')console.log(JSON.stringify(protocol.plan(),null,2));
 else if(mode==='--smoke'){verifyFrozen();console.log(JSON.stringify(protocol.smoke(),null,2));}
 else if(mode==='--evaluate'){
  verifyFrozen();
  const filename=process.argv[3],expected=process.argv[4];
  assert(filename&&/^[a-f0-9]{64}$/.test(expected||''),'provide bank file and preregistered SHA-256');
  const bytes=fs.readFileSync(filename),digest=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest,expected,'bank digest mismatch');
  console.log(JSON.stringify({bankSha256:digest,frozenCommit:verifyFrozen(),...protocol.evaluate(JSON.parse(bytes))},null,2));
 }else throw Error('use --plan, --smoke or --evaluate BANK SHA256');
}
