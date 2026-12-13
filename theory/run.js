// THEORY integration: same instrument interface for simulation and offline capture replay.
function integration(api,engine,capture){
 const assert=(v,m)=>{if(!v)throw Error(m)},budget=780;
 function simulate(seed=85001){return engine.investigate(api.session(api.simulator(api.fixture(seed,8,[0,4]),seed+10000),budget))}
 function replay(c){const b=capture.captureBackend(c),result=engine.investigate(api.session(b,budget));assert(!b.remainingRecords(),"unused capture records");return result}
 function run(){
  let v=simulate(),c={schema:"holos.capture.v1",units:"V,s,Hz",ports:["P0","P1"],error:2e-6+1e-8,provenance:{origin:"simulation",instrumentId:"holos-rc-simulator",calibrationNote:"ideal references, injected stationary affine error"},records:v.instrument.ledger.map(({request,raw})=>({request,raw}))},r=replay(c);
  assert(JSON.stringify(v.events)===JSON.stringify(r.events)&&JSON.stringify(v.scores)===JSON.stringify(r.scores)&&v.status===r.status,"replay mismatch");
  let invalid=0;for(let f of [()=>engine.investigate(api.session(api.simulator(api.fixture(1,8,[0,4]),2),budget-1)),()=>engine.investigate(api.session(api.simulator(api.fixture(1),2),budget)),()=>{let x=JSON.parse(JSON.stringify(c));x.records[0].raw[0].port="wrong";replay(x)}]){try{f()}catch(e){invalid++}}
  assert(invalid===3,"validation failed");
  let b=api.simulator(api.fixture(85001,8,[0,4]),95001),calls=0,drift={...b,acquire(q){calls++;return b.acquire(q).map(v=>({...v,value:v.value+(calls>6?.001:0)}))}};
  let d=engine.investigate(api.session(drift,budget));assert(d.status==="invalid-calibration","drift not invalidated");
  return{replayMatched:true,cost:v.cost,requestCount:c.records.length,invalidRejections:invalid,driftStatus:d.status,exampleStatus:v.status,capture:c};
 }
 return{simulate,replay,run}
}
const app=integration(require('../instrument/holos_instrument.js'),require('./engine_v2.js'),require('../instrument/capture.js'));
module.exports=app;
if(require.main===module){const fs=require('node:fs');const arg=process.argv[2];if(arg==='--replay'){if(!process.argv[3])throw Error('capture path required');console.log(JSON.stringify(app.replay(JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));}else if(arg==='--test')console.log(JSON.stringify(app.run(),null,2));else console.log(JSON.stringify(app.simulate(),null,2));}
