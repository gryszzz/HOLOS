// Offline capture interchange; this module never controls live hardware.
function extension(api){
 function assert(x,m){if(!x)throw Error(m)}
 const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
 const equal=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
 const clone=x=>JSON.parse(JSON.stringify(x));
 function captureBackend(c){
  assert(c&&c.schema==="holos.capture.v1"&&c.units==="V,s,Hz"&&["simulation","external-capture"].includes(c.provenance?.origin)&&typeof c.provenance.instrumentId==="string"&&c.provenance.instrumentId.length>0&&typeof c.provenance.calibrationNote==="string"&&c.provenance.calibrationNote.length>0,"missing capture provenance");
  assert(Array.isArray(c.ports)&&c.ports.length>0&&new Set(c.ports).size===c.ports.length&&c.ports.every(x=>typeof x==="string")&&Number.isFinite(c.error)&&c.error>=0&&Array.isArray(c.records),"invalid capture");
  c=clone(c);let i=0;
  return Object.freeze({kind:"replay:"+c.provenance.origin,ports:Object.freeze(c.ports.slice()),error:c.error,acquire(q){assert(i<c.records.length,"capture exhausted");const r=c.records[i++];assert(equal(q,r.request),"capture request mismatch");assert(Array.isArray(r.raw),"missing raw observations");return clone(r.raw)},remainingRecords:()=>c.records.length-i});
 }
 function protocol(s){
  s.calibrate();
  const sw=api.sweep(s,[30,100,300]);
  const times=[0,.0005,.001,.002,.003,.004,.006,.01],d1={port:s.ports[0],v:.25,start:.0005,stop:.003},d2={port:s.ports[2],v:-.2,start:.001,stop:.004};
  const q={kind:"pulse",drives:[d1],times,read:s.ports.slice()};
  const a=s.measure(q),b=s.measure({...q,drives:[d2]}),both=s.measure({...q,drives:[d1,d2]});
  let violations=[];for(let f of [30,100,300]){let a=sw.filter(x=>x.q.hz===f);for(let i=0;i<s.ports.length;i++)for(let j=i+1;j<s.ports.length;j++)for(let k=0;k<2;k++){let x=a[i].transfer[2*j+k],y=a[j].transfer[2*i+k];if(x.lower>y.upper||y.lower>x.upper)violations.push({f,source:s.ports[i],target:s.ports[j],component:k?"q":"i"})}}
  let nonadd=[];for(let i=0;i<both.length;i++){let x=both[i];if(x.lower>a[i].upper+b[i].upper||x.upper<a[i].lower+b[i].lower)nonadd.push({port:x.port,time:x.time})}
  return {reciprocityViolations:violations,superpositionViolations:nonadd,scalarCost:s.record().used,record:s.record()};
 }
 function plan(){let w=api.fixture(9),b=api.simulator(w,8),r=protocol(api.session(b,1000));return {schema:"holos.plan.v1",units:"V,s,Hz",ports:b.ports,scalarCost:r.scalarCost,requests:r.record.ledger.map(v=>v.request),warning:"Abstract acquisition plan only. Not a hardware wiring diagram or authorization to energize a device."}}
 function run(){
  let w=api.fixture(991),b=api.simulator(w,992),orig=protocol(api.session(b,1000));
  let cap={schema:"holos.capture.v1",units:"V,s,Hz",ports:b.ports,error:b.error,provenance:{origin:"simulation",instrumentId:"holos-rc-simulator",calibrationNote:"ideal references; injected bounded noise"},records:orig.record.ledger.map(({request,raw})=>({request,raw}))};
  let replay=captureBackend(cap),rr=protocol(api.session(replay,1000));
  assert(replay.remainingRecords()===0&&equal(orig.record.ledger,rr.record.ledger),"replay mismatch");
  // Deliberately asymmetric stable linear transport: break reciprocity, keep superposition.
  let d=api.fixture(993);d.G[0][1]-=.00008;d.G[0][0]+=.00008;
  let directed=protocol(api.session(api.simulator(d,994),1000));
  // Deliberately non-affine readout after reference calibration; do not identify as internal nonlinear physics.
  let nl=api.simulator(w,995);let nonlinear={...nl,acquire(q){return nl.acquire(q).map(v=>q.kind==="pulse"?{...v,value:v.value+.8*v.value*v.value}:v)}};
  let distortion=protocol(api.session(nonlinear,1000));
  assert(orig.reciprocityViolations.length===0&&orig.superpositionViolations.length===0&&directed.reciprocityViolations.length>0&&directed.superpositionViolations.length===0&&distortion.superpositionViolations.length>0,"negative control failed");
  let failures=0;for(let bad of [()=>captureBackend({...cap,units:"mV,ms,Hz"}),()=>{let x=clone(cap);x.records[0].request.value=0;protocol(api.session(captureBackend(x),1000))},()=>{let x=clone(cap);x.records[0].raw[0].port="bad";protocol(api.session(captureBackend(x),1000))},()=>protocol(api.session(captureBackend({...cap,records:[]}),1000)),()=>{let x=clone(cap);x.records[1].raw=x.records[0].raw;let s=api.session(captureBackend(x),1000);try{s.calibrate()}catch(e){assert(s.record().closed&&s.record().calibration.length===0,"calibration not atomic");throw e}}]){try{bad()}catch(e){failures++}}
  assert(failures===5,"capture rejection failure");
  return {replayMatched:true,records:cap.records.length,scalarCost:orig.scalarCost,negativeControls:{reciprocal:{reciprocity:orig.reciprocityViolations.length,superposition:orig.superpositionViolations.length},directed:{reciprocity:directed.reciprocityViolations.length,superposition:directed.superpositionViolations.length},distortedReadout:{reciprocity:distortion.reciprocityViolations.length,superposition:distortion.superpositionViolations.length}},captureRejections:failures,capture:cap,plan:plan()};
 }
 return {captureBackend,protocol,plan,run};
}
const api=extension(require('./holos_instrument.js'));
module.exports=api;
if(require.main===module){const fs=require('node:fs');let arg=process.argv[2];if(arg==='--plan')console.log(JSON.stringify(api.plan(),null,2));else if(arg==='--replay'){if(!process.argv[3])throw Error('capture path required');const b=api.captureBackend(JSON.parse(fs.readFileSync(process.argv[3],'utf8')));const result=api.protocol(require('./holos_instrument.js').session(b,1000));if(b.remainingRecords())throw Error('unused capture records');console.log(JSON.stringify(result,null,2));}else console.log(JSON.stringify(api.run(),null,2));}
