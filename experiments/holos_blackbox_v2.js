// HOLOS black-box pilot refinement, REALITY 019.
function lab(){
 const budget=18,noiseBound=2e-5,types=["linear","cubic","sensor","weak-cubic","mixed"],families=["cycle","grid","mixed"];
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296};
 function world(seed,type,family){let r=rng(seed),n=20,a=Array.from({length:n},()=>new Map());function edge(i,j,w){a[i].set(j,w);a[j].set(i,w)}
 if(family==="cycle")for(let i=0;i<n;i++)edge(i,(i+1)%n,.6+.8*r());
 if(family==="grid")for(let i=0;i<n;i++){if(i%5<4)edge(i,i+1,.6+.8*r());if(i+5<n)edge(i,i+5,.6+.8*r())}
 if(family==="mixed"){for(let i=0;i<9;i++)edge(i,i+1,.6+.8*r());for(let i=10;i<n;i++){if(i%5<4)edge(i,i+1,.6+.8*r());if(i+5<n)edge(i,i+5,.6+.8*r())}edge(9,10,.15)}
 return {a:a.map(m=>[...m]),beta:type==="cubic"||type==="mixed"?.25+.5*r():type==="weak-cubic"?1e-6:0,gamma:type==="sensor"||type==="mixed"?.12+.2*r():0,type,family,port:Math.floor(r()*n)};
 }
 function integrate(w,amplitude,t,dt=.005){let n=w.a.length,x=Array(n).fill(0);x[w.port]=amplitude;let steps=Math.ceil(t/dt),h=steps?t/steps:0;const f=x=>x.map((v,i)=>w.a[i].reduce((z,[j,k])=>z+k*(x[j]-v),0)-w.beta*v*v*v);const add=(x,k,h)=>x.map((v,i)=>v+h*k[i]);for(let i=0;i<steps;i++){let k1=f(x),k2=f(add(x,k1,h/2)),k3=f(add(x,k2,h/2)),k4=f(add(x,k3,h));x=x.map((v,j)=>v+h*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6)}return x}
 const read=(w,a,t,dt)=>{let v=integrate(w,a,t,dt)[w.port];return v/(1+w.gamma*Math.abs(v))};
 // Oracle exposes only a scalar measurement interface and remaining cost. Seed, law and graph are not passed to investigator.
 function oracle(w,seed){let r=rng(seed),remaining=budget,cache=new Map();return Object.freeze({measure(a,t){if(![.25,.5,1,1.5,2,-1].includes(a)||![0,.5,.75,1,1.25,1.5].includes(t)||remaining<=0)throw Error("invalid or over-budget experiment");remaining--;let key=a+":"+t;if(!cache.has(key))cache.set(key,read(w,a,t));return {a,t,y:cache.get(key)+noiseBound*(2*r()-1),error:noiseBound,cost:1}},remaining:()=>remaining})}
 const contrast=(a,b)=>({value:b.y-2*a.y,error:b.error+2*a.error,reject:Math.abs(b.y-2*a.y)>b.error+2*a.error+1e-8});
 function investigate(o,mode,refined){let observations=[],events=[],pairs=new Map();
 function measure(a,t,purpose){let z=o.measure(a,t);observations.push({...z,purpose});return z}
 function pair(t){let p=[measure(1,t,"physics"),measure(2,t,"physics")];pairs.set(t,p);let c=contrast(...p);events.push({division:"PHYSICS",kind:"scaling-test",t,...c});return c}
 let first=pair(.5),secondTime=mode==="active"?(first.reject?0:1.5):0;
 events.push({division:"DISCOVERY",kind:"choice",time:secondTime,reason:mode==="fixed"?"fixed schedule":first.reject?"separate initial readout from later amplitude dependence":"challenge scaling at later time"});
 let second=pair(secondTime);pair(secondTime===0?1.5:0);
 let at0=contrast(...pairs.get(0)),later=[.5,1.5].map(t=>contrast(...pairs.get(t))),rejected=at0.reject||later.some(c=>c.reject);
 const signature=at0.reject?"initial-readout-nonlinearity":later.some(c=>c.reject)?"postinitial-nonlinearity":"scaling-compatible";
 events.push({division:"OBSERVER",kind:"hypotheses",signature,linearScalingRejected:rejected,unresolved:at0.reject?["additional dynamical nonlinearity","internal connectivity"]:["exact governing law","internal connectivity","global dimension"]});
 // Predict held-out amplitude from observations at t=.5 and 1.5. Models are empirical, not microscopic laws.
 let predictions=[];for(let t of [.5,1.5]){let [a,b]=pairs.get(t),linear=1.5*a.y;
 let c2=(b.y-2*a.y)/6,c1=a.y-c2,pred=rejected?1.5*c1+1.5**3*c2:linear,model=rejected?"odd cubic interpolant":"linear scaling";
 if(refined){
  let low=measure(.5,t,"additional model fit");
  if(rejected){
   // Fit odd polynomial via interpolation in z=amplitude² of y/amplitude.
   // If initial readout is nonlinear, remove the known candidate saturating readout law first.
   let gamma=at0.reject?Math.max(0,1/pairs.get(0)[0].y-1):0;
   let inv=y=>y/(1-gamma*Math.abs(y)),forward=x=>x/(1+gamma*Math.abs(x));
   let xs=[.25,1,4],ys=[inv(low.y)/.5,inv(a.y),inv(b.y)/2],z=2.25;
   let val=ys.reduce((sum,y,i)=>sum+y*xs.reduce((p,x,j)=>j===i?p:p*(z-x)/(xs[i]-x),1),0);
   pred=forward(1.5*val);model="readout-corrected odd quintic candidate";
  }
 }
 predictions.push({a:1.5,t,value:pred,model,tolerance:.005})}
 events.push({division:"PHYSICS",kind:"predictions",predictions});
 // Predictions frozen before fresh readings.
 let validation=predictions.map(p=>{let z=measure(p.a,p.t,"held-out prediction");return {...p,observed:z.y,error:Math.abs(z.y-p.value),passed:Math.abs(z.y-p.value)<=p.tolerance}});
 events.push({division:"MATTER",kind:"simulated-validation",results:validation,physical:false});
 // Local dimension conditional on linear symmetric diffusion and linear readout; never global.
 let h=[.25,.5],t=1,ys=[measure(.5,t,"geometry"),...h.map(v=>measure(.5,t-v,"geometry")),...h.map(v=>measure(.5,t+v,"geometry"))];
 let band=null;
 if(!rejected){let lo=ys.map(z=>Math.max(1e-15,(z.y-z.error-1e-8)/.5)),hi=ys.map(z=>(z.y+z.error+1e-8)/.5);if(hi.every(x=>x>0)){let l=0,u=Infinity;for(let i=0;i<h.length;i++){l=Math.max(l,2*t*Math.log(lo[0]/hi[3+i])/h[i]);u=Math.min(u,2*t*Math.log(hi[1+i]/lo[0])/h[i])}if(l<=u&&Number.isFinite(u))band=[l,u]}}
 events.push({division:"GEOMETRY",kind:"local-dimension",time:t,interval:band,conditionalOn:"linear symmetric diffusion, linear readout, bounded errors",global:"unresolved"});
 // parity and further weak-amplitude validation; same budget across policies.
 let neg=measure(-1,.5,"parity"),pos=pairs.get(.5)[0],parity=Math.abs(neg.y+pos.y)<=2*noiseBound+1e-8;
 let small=measure(.25,.5,"weak-amplitude check"),weakScaling=Math.abs(small.y-.25*pos.y)<=1.25*noiseBound+1e-8;
 let repeats=[];while(o.remaining()>0)repeats.push(measure(1,1,"repeatability"));
 events.push({division:"HOLOGRAPHY",kind:"access-limit",claim:"single-port observations do not establish unique interior",publishedReplication:false});
 return {schema:"holos.lab.v1",mode,budget,observations,events,signature,early:{scalingRejected:first.reject||second.reject,initialReadoutTested:secondTime===0},predictions:validation,geometry:band,parity,weakScaling};
 }
 let records=[],solverError=0;
 for(let k=0;k<60;k++){let type=types[k%types.length],family=families[Math.floor(k/5)%families.length],w=world(24001+k,type,family);for(let [a,t] of [[2,.5],[2,1.5],[.5,1]])solverError=Math.max(solverError,Math.abs(read(w,a,t,.005)-read(w,a,t,.0025)));
 let x=integrate(w,.5,1),p=x[w.port],deriv=w.a[w.port].reduce((s,[j,v])=>s+v*(p-x[j]),0),localTruth=w.type==="linear"?2*deriv/p:null;
 let results=[investigate(oracle(w,34001+k),"active",false),investigate(oracle(w,34001+k),"active",true)];results[0].mode="baseline";results[1].mode="refined";for(let v of results){if(v.observations.length!==budget)throw Error("budget");if(localTruth!==null&&v.geometry&&(localTruth<v.geometry[0]-1e-8||localTruth>v.geometry[1]+1e-8))throw Error("linear geometry exclusion")}
 records.push({id:k,type,family,localTruth,results})}
 let summary={};for(let mode of ["baseline","refined"]){let a=records.map(r=>({r,v:r.results.find(v=>v.mode===mode)}));summary[mode]={signatures:Object.fromEntries(types.map(t=>[t,Object.fromEntries(["initial-readout-nonlinearity","postinitial-nonlinearity","scaling-compatible"].map(s=>[s,a.filter(({r,v})=>r.type===t&&v.signature===s).length]))])),earlyReject:a.filter(({v})=>v.early.scalingRejected).length,earlyInitialTest:a.filter(({v})=>v.early.initialReadoutTested).length,predictionsPassed:a.reduce((s,{v})=>s+v.predictions.filter(p=>p.passed).length,0),predictionsTotal:2*a.length,linearGeometry:a.filter(({r,v})=>r.type==="linear"&&v.geometry).length,nonlinearConditionalGeometry:a.filter(({r,v})=>r.type!=="linear"&&v.geometry).length}}
 if(solverError>1e-8)throw Error("solver discrepancy "+solverError);
 return {schema:"holos.lab.v1",budget,noiseBound,worlds:records.length,solverError,summary,byType:Object.fromEntries(types.map(t=>[t,Object.fromEntries(["baseline","refined"].map(m=>[m,records.filter(r=>r.type===t).reduce((s,r)=>s+r.results.find(v=>v.mode===m).predictions.filter(p=>p.passed).length,0)]))])),records};
}

console.log(JSON.stringify(lab(),null,2));
