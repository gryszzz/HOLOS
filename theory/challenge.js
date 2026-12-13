// Data-only challenge interface for the pinned engine; no external code execution.
function challengeProtocol(api,engine){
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
   const backend=caseBackend(c),result=engine.investigate(api.session(backend,780));
   assert(backend.complete()&&result.cost===780,"budget or acquisition order mismatch");
   return {id:c.id,status:result.status,heldout:result.scores.selected,development:result.selected.development,challenge:result.comparison.selected,model:result.selected,cost:result.cost};
  });
  const statuses={};for(const c of cases)statuses[c.status]=(statuses[c.status]||0)+1;
  return {origin:bank.origin,custodian:bank.custodian,independenceVerified:false,total:cases.length,retained:cases.filter(c=>c.status==="retained-effective-model").length,statuses,engineScalarBudget:780,bankScalarCostPerCase:980,cases};
 }
 function smoke(){
  const p=plan(),sim=api.simulator(api.fixture(9811,8,[0,4]),9812);
  const bank={schema:"holos.challenge-bank.v1",units:"V,s,Hz",origin:"internal-smoke",custodian:"HOLOS developers (not independent)",cases:[{id:"smoke-rc",error:sim.error,records:p.requests.map(request=>({request,raw:sim.acquire(request)}))}]};
  const result=evaluate(bank);
  assert(result.total===1&&result.retained===1,"smoke result");
  let rejections=0;
  for(const mutate of [b=>b.cases[0].records.splice(21,1),b=>b.cases[0].records[22].raw[0].value=null,b=>b.cases[0].records[25].request.value=0,b=>b.cases.push(clone(b.cases[0]))]){
   const b=clone(bank);mutate(b);try{evaluate(b)}catch(e){rejections++}
  }
  assert(rejections===4,"malformed bank acceptance");
  return {result,rejections,planRequests:p.requests.length};
 }
 return {plan,evaluate,smoke};
}
const protocol=challengeProtocol(require('../instrument/holos_instrument.js'),require('./engine_v2.js'));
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
