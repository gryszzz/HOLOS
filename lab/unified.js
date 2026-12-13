// Shared multi-port research protocol. Offline or simulation only.
function unified(api,capture){
 const assert=(x,m)=>{if(!x)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
 const interval=(v)=>[v.lower,v.upper],scale=(x,a)=>a>=0?[a*x[0],a*x[1]]:[a*x[1],a*x[0]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>add(a,scale(b,-1)),overlap=(a,b)=>a[0]<=b[1]&&b[0]<=a[1];
 const minabs=x=>x[0]<=0&&x[1]>=0?0:Math.min(Math.abs(x[0]),Math.abs(x[1])),maxabs=x=>Math.max(Math.abs(x[0]),Math.abs(x[1]));
 const H=.0005,amp=.25,steps=16,frequencies=[30,100,300];
 function investigate(s,{policy="active"}={}){
  assert(["fixed","active"].includes(policy),"unknown policy");
  const ports=s.ports.slice(),m=ports.length;assert(m>=2&&m<=8,"requires two to eight ports");
  const trainingCost=m*m*(steps+1)+2*frequencies.length*m*m;
  const plannedCost=15*m+trainingCost+2*m*9+2*m;assert(s.remaining()>=plannedCost,"insufficient budget for full experiment and reference verification");
  let events=[],serial=0;const emit=(division,kind,data)=>events.push(copy({id:++serial,division,kind,...data}));
  const take=(q,division,purpose)=>{let v=s.measure(q);emit(division,"observation",{purpose,request:q,values:v,scalarCost:v.length});return v};
  const cal=s.calibrate();emit("MATTER","calibration",{channels:cal,assumptions:"stationary affine readout, exact references and known raw error allowance"});
  // One reusable time-domain step-response experiment per input port, all output ports.
  let times=Array.from({length:steps+1},(_,k)=>k*H),train=[];
  for(let source of ports){let q={kind:"pulse",drives:[{port:source,v:amp,start:0,stop:.012}],times,read:ports};train.push(take(q,"PHYSICS","step-response training"))}
  let ac={};for(let hz of frequencies){ac[hz]=[];for(let source of ports)ac[hz].push(take({kind:"ac",hz,drives:[{port:source,v:amp}],read:ports},"HOLOGRAPHY","boundary transfer training").map(z=>({...z,value:z.value/amp,lower:z.lower/amp,upper:z.upper/amp})))}
  const step=(source,j,k)=>k<0?[0,0]:scale(interval(train[source][k*m+j]),1/amp);
  const point=(source,j,k)=>k<0?0:train[source][k*m+j].value/amp;
  const pulsePredict=(drives,k,j)=>drives.reduce((p,d)=>add(p,scale(sub(step(d.i,j,k-d.start),step(d.i,j,k-d.stop)),d.v)),[0,0]);
  const pulsePoint=(drives,k,j)=>drives.reduce((p,d)=>p+d.v*(point(d.i,j,k-d.start)-point(d.i,j,k-d.stop)),0);
  let reciprocal=[];for(let hz of frequencies)for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)for(let k=0;k<2;k++){let a=interval(ac[hz][i][2*j+k]),b=interval(ac[hz][j][2*i+k]);reciprocal.push({hz,source:ports[i],target:ports[j],component:k?"q":"i",consistent:overlap(a,b)})}
  emit("OBSERVER","reciprocity",{checks:reciprocal,scope:"equal source impedances and reciprocal linear network; not unique topology"});
  // Boundary response pseudometric on output ports (features are normalized measured AC voltage components).
  let metric=[];for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){let lo=0,hi=0,mid=0;for(let hz of frequencies)for(let source=0;source<m;source++)for(let k=0;k<2;k++){let a=ac[hz][source][2*i+k],b=ac[hz][source][2*j+k],d=sub(interval(a),interval(b));lo+=minabs(d)**2;hi+=maxabs(d)**2;mid+=(a.value-b.value)**2}metric.push({a:ports[i],b:ports[j],lower:Math.sqrt(lo),upper:Math.sqrt(hi),value:Math.sqrt(mid)})}
  emit("GEOMETRY","observable-response-pseudometric",{metric,featureCount:frequencies.length*m*2,scope:"Euclidean distance between accessible transfer signatures; not geodesic distance, curvature or global spectral dimension"});
  emit("PHYSICS","candidate-law",{equation:"y_j[k] = sum_i sum_l delta_u_i[l] S_ji[k-l]",stepSizeSeconds:H,model:"linear time invariant zero-state step-response operator",conditions:["repeatable zero initial state","stationary affine calibration","time invariance","linearity"],microscopicLaw:"unresolved"});
  // Candidate interventions: distinct amplitudes, delays and signs. Select most informative relative to memoryless steady-state comparator.
  let candidates=[];for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)for(let sign of [1,-1]){let drives=[{i,v:.19,start:1,stop:5},{i:j,v:sign*.17,start:3,stop:7}],ks=[0,2,4,6,8,10,12,14,16],rows=ks.flatMap(k=>ports.map((port,b)=>({port,time:k*H,interval:pulsePredict(drives,k,b),value:pulsePoint(drives,k,b),baseline:drives.reduce((p,d)=>p+(k>=d.start&&k<d.stop?d.v*point(d.i,b,steps):0),0)})));
   let score=rows.reduce((s,x)=>s+Math.abs(x.value-x.baseline)/(1e-9+x.interval[1]-x.interval[0]),0)/rows.length;
   candidates.push({id:candidates.length,drives,ks,rows,score})}
  let selected=policy==="active"?candidates.slice().sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,2):candidates.slice(0,2);
  emit("DISCOVERY","selection",{policy,scoreMeaning:"predicted separation from memoryless steady-state comparator per interval width; not expected information gain",candidates:candidates.map(({id,score})=>({id,score})),selected:selected.map(x=>x.id)});
  let validation=[];for(let c of selected){emit("PHYSICS","frozen-pulse-prediction",{id:c.id,rows:c.rows});let q={kind:"pulse",drives:c.drives.map(d=>({port:ports[d.i],v:d.v,start:d.start*H,stop:d.stop*H})),times:c.ks.map(k=>k*H),read:ports};let v=take(q,"MATTER","unseen multi-input timed pulse");let checks=v.map((z,i)=>({...c.rows[i],observed:z.value,observedInterval:interval(z),consistent:overlap(c.rows[i].interval,interval(z)),pointError:Math.abs(z.value-c.rows[i].value),baselineError:Math.abs(z.value-c.rows[i].baseline)}));validation.push(...checks);emit("MATTER","pulse-validation",{id:c.id,checks})}
  // Different frequency and new drive combination. Interpolation is an empirical forecast, not an enclosure.
  const hz=180,lo=100,hi=300,a=Math.log(hz/lo)/Math.log(hi/lo),drives=[{port:ports[0],v:.17},{port:ports[m-1],v:-.13}];
  const pred=ports.flatMap((port,j)=>[0,1].map(k=>({port,channel:k?"q":"i",value:drives.reduce((s,d)=>{let i=ports.indexOf(d.port);return s+d.v*((1-a)*ac[lo][i][2*j+k].value+a*ac[hi][i][2*j+k].value)},0),baseline:drives.reduce((s,d)=>s+d.v*ac[hi][ports.indexOf(d.port)][2*j+k].value,0)})));
  emit("HOLOGRAPHY","frozen-boundary-forecast",{hz,drives,prediction:pred,method:"log-frequency interpolation; empirical, not a certified interval",publishedReplication:false});
  let fobs=take({kind:"ac",hz,drives,read:ports},"MATTER","unseen frequency and drive combination");
  let frequencyValidation=fobs.map((v,i)=>({...pred[i],observed:v.value,error:Math.abs(v.value-pred[i].value),baselineError:Math.abs(v.value-pred[i].baseline),passed:Math.abs(v.value-pred[i].value)<=.005}));
  emit("HOLOGRAPHY","boundary-validation",{checks:frequencyValidation,scope:"restricted transfer reconstruction, no published holographic model replication"});
  let verification=s.verifyCalibration();emit("MATTER","end-reference-check",verification);
  let summary={validCalibration:verification.passed,reciprocityViolations:reciprocal.filter(x=>!x.consistent).length,reciprocityTests:reciprocal.length,pulseViolations:validation.filter(x=>!x.consistent).length,pulseTests:validation.length,pulseMAE:validation.reduce((s,v)=>s+v.pointError,0)/validation.length,memorylessMAE:validation.reduce((s,v)=>s+v.baselineError,0)/validation.length,frequencyMAE:frequencyValidation.reduce((s,v)=>s+v.error,0)/frequencyValidation.length,nearestFrequencyMAE:frequencyValidation.reduce((s,v)=>s+v.baselineError,0)/frequencyValidation.length,frequencyPassed:frequencyValidation.filter(v=>v.passed).length,frequencyTests:frequencyValidation.length,selected:selected.map(c=>c.id),cost:s.record().used};
  let status=!verification.passed?"invalid-calibration":summary.pulseViolations||summary.reciprocityViolations?"candidate-assumptions-rejected":"candidate-compatible-at-tested-settings";
  emit("OBSERVER","conclusion",{status,unresolved:["microscopic dynamics","internal topology","global dimension","curvature","unobserved frequencies and stimuli"],warning:!verification.passed?"Do not use this run to make physical claims.":"Passing finite tests does not establish a unique physical law."});
  s.close();return{schema:"holos.unified.v1",policy,status,summary,events,instrument:s.record()};
 }
 function run(){
  let rows=[],example,failures=0;
  for(let i=0;i<8;i++){let w=api.fixture(61001+i),make=()=>api.simulator(w,71001+i);let active=investigate(api.session(make(),2000)),fixed=investigate(api.session(make(),2000),{policy:"fixed"});assert(active.summary.cost===fixed.summary.cost&&active.status==="candidate-compatible-at-tested-settings"&&fixed.status===active.status,"passive control failed");rows.push({seed:i,active:active.summary,fixed:fixed.summary});if(i===0)example=active}
  let w=api.fixture(61101),d=api.fixture(61102);d.G[0][1]-=.00008;d.G[0][0]+=.00008;
  let directed=investigate(api.session(api.simulator(d,71102),2000));
  let b=api.simulator(w,71101),nonlinear={...b,acquire(q){return b.acquire(q).map(v=>q.kind==="pulse"?{...v,value:v.value+.8*v.value*v.value}:v)}};
  let distorted=investigate(api.session(nonlinear,2000));
  let c=api.simulator(w,71103),calls=0,drift={...c,acquire(q){calls++;return c.acquire(q).map(v=>({...v,value:v.value+(calls>6?.001:0)}))}};
  let drifted=investigate(api.session(drift,2000));
  assert(directed.summary.reciprocityViolations>0&&directed.summary.pulseViolations===0&&distorted.summary.pulseViolations>0&&drifted.status==="invalid-calibration","negative control failed");
  let cap={schema:"holos.capture.v1",units:"V,s,Hz",ports:api.fixture(61001).ids,error:2e-6+1e-8,provenance:{origin:"simulation",instrumentId:"holos-unified-rc",calibrationNote:"stationary affine injected noise and ideal references"},records:example.instrument.ledger.map(({request,raw})=>({request,raw}))};
  let replay=capture.captureBackend(cap),rr=investigate(api.session(replay,2000));assert(replay.remainingRecords()===0&&JSON.stringify(rr.events)===JSON.stringify(example.events)&&JSON.stringify(rr.summary)===JSON.stringify(example.summary),"replay mismatch");
  // Protect evidence against caller changes and reject invalid sweeps and incomplete budget.
  let t=api.session(api.simulator(w,1),100);t.calibrate();let q={kind:"pulse",drives:[{port:"P0",v:.25,start:0,stop:.001}],times:[.001],read:["P0"]};let z=t.measure(q);let old=JSON.stringify(t.record());q.drives[0].v=0;z[0].value=99;assert(JSON.stringify(t.record())===old,"ledger mutation");
  for(let fn of [()=>api.sweep(t,[100],0),()=>api.sweep(t,[100],-.1),()=>investigate(api.session(api.simulator(w,2),20)),()=>api.fixture(1,3,[0,3])]){try{fn();failures++}catch(e){}}
  assert(failures===0,"rejection regression");
  const aggregate=mode=>{let a=rows.map(r=>r[mode]);return{worlds:a.length,cost:a[0].cost,pulseTests:a.reduce((s,v)=>s+v.pulseTests,0),pulseViolations:a.reduce((s,v)=>s+v.pulseViolations,0),pulseMAE:a.reduce((s,v)=>s+v.pulseMAE,0)/a.length,memorylessMAE:a.reduce((s,v)=>s+v.memorylessMAE,0)/a.length,frequencyMAE:a.reduce((s,v)=>s+v.frequencyMAE,0)/a.length,nearestFrequencyMAE:a.reduce((s,v)=>s+v.nearestFrequencyMAE,0)/a.length,frequencyPassed:a.reduce((s,v)=>s+v.frequencyPassed,0),frequencyTests:a.reduce((s,v)=>s+v.frequencyTests,0)}};
  return{aggregate:{active:aggregate("active"),fixed:aggregate("fixed")},rows,negative:{directed:directed.summary,distorted:distorted.summary,drifted:drifted.summary,driftStatus:drifted.status},replayMatched:true,ledgerMutationTest:true,invalidRequestsRejected:4,example,capture:cap};
 }
 function plan(){let w=api.fixture(9),b=api.simulator(w,8),r=investigate(api.session(b,2000),{policy:"fixed"});return{schema:"holos.plan.v1",units:"V,s,Hz",policy:"fixed",ports:b.ports,scalarCost:r.summary.cost,requests:r.instrument.ledger.map(x=>x.request),warning:"Abstract fixed acquisition plan; not a wiring diagram or authorization to energize equipment."}}
 return {investigate,run,plan};
}
const instrument=require('../instrument/holos_instrument.js');
const capture=require('../instrument/capture.js');
const lab=unified(instrument,capture);
module.exports=lab;
if(require.main===module){const fs=require('node:fs');if(process.argv[2]==='--plan')console.log(JSON.stringify(lab.plan(),null,2));else if(process.argv[2]==='--simulate')console.log(JSON.stringify(lab.investigate(instrument.session(instrument.simulator(instrument.fixture(61001),71001),2000),{policy:process.argv[3]||'active'}),null,2));else if(process.argv[2]==='--replay'){const b=capture.captureBackend(JSON.parse(fs.readFileSync(process.argv[3],'utf8')));const result=lab.investigate(instrument.session(b,2000),{policy:process.argv[4]||'active'});if(b.remainingRecords())throw Error('unused capture records');console.log(JSON.stringify(result,null,2));}else console.log(JSON.stringify(lab.run(),null,2));}
