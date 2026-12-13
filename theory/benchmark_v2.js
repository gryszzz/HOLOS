// THEORY 002 fresh paired evaluation, including time-varying out-of-family system.
function benchmark(api,theory,original){
 const {H,N,S,ERR,TOL,inputs}=theory;
 const types=["linear","cubic","quadratic","hidden-relaxation","oscillator","nonpolynomial","sensor","switching"];
 function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296}}
 // The generator implements discrete dynamics not a candidate equation selector. Physical labels are evaluator-only.
 function backend(seed,type){let r=rng(seed),a=.62+.12*r(),b=.1+.05*r(),c=.14+.04*r(),d=.1+.08*r(),g=.12+.06*r(),freq=.3+.15*r(),fx=4+2*r(),fu=2.5+r(),gamma=.35+.65*r(),noise=rng(seed^0x51f15e),ports=["P0","P1"],gain=ports.map(()=>.97+.06*r()),offset=ports.map(()=>.001*(2*r()-1));
  const raw=(j,value)=>gain[j]*value+offset[j]+ERR*(2*noise()-1);
  return Object.freeze({kind:"simulation",ports:Object.freeze(ports),error:ERR+1e-8,acquire(q){if(q.kind==="reference")return q.read.map(p=>({port:p,channel:q.channel,value:raw(ports.indexOf(p),q.value)}));if(q.kind!=="pulse")throw Error("pulse-only challenge");let x=[0,0],z=[0,0],trace=[x.slice()];for(let k=0;k<N;k++){let u=inputs(q,k),y=[a*x[0]+b*x[1]+c*u[0],(a-.04)*x[1]+b*x[0]+d*u[1]];
   if(type==="cubic")y=y.map((v,j)=>v-g*x[j]**3);
   if(type==="quadratic")y=y.map((v,j)=>v+.09*x[j]*x[1-j]+.04*u[j]**2);
   if(type==="hidden-relaxation"){y=y.map((v,j)=>v+.22*z[j]);z=z.map((v,j)=>.84*v+.17*x[j])}
   if(type==="oscillator"){y=x.map((v,j)=>.92*(Math.cos(freq)*v+Math.sin(freq)*z[j])+.23*u[j]+.035*x[1-j]);z=z.map((v,j)=>.92*(Math.cos(freq)*v-Math.sin(freq)*x[j]))}
   if(type==="nonpolynomial")y=y.map((v,j)=>v+.10*Math.sin(fx*x[j])-.08*Math.sin(fu*u[j]));
   if(type==="switching"&&k>=12)y=y.map((v,j)=>v-.4*x[j]+.2*u[1-j]);
   x=y;trace.push(x.slice())}
   return q.times.flatMap(t=>q.read.map(port=>{let j=ports.indexOf(port),v=trace[Math.round(t/H)][j];if(type==="sensor")v=v/(1+gamma*Math.abs(v));return{port,channel:"dc",time:t,value:raw(j,S*v)}}))
  }});
 }
 let rows=[],example,rc=[];
 for(let i=0;i<64;i++){let type=types[i%types.length],seed=Math.imul(84001+i,2654435761)>>>0;let v=theory.investigate(api.session(backend(seed,type),1000)),base=original.investigate(api.session(backend(seed,type),1000));rows.push({type,seed,baselineStatus:base.status,baselineScores:base.scores,status:v.status,accepted:v.accepted,selected:v.selected,memoryRequired:v.memoryRequired,scores:v.scores,comparison:v.comparison,challengeSeparation:v.challengeSeparation,cost:v.cost});if(type==="oscillator"&&!example)example=v}
 // Real reference simulator through the identical public session, with port ids P0,P1.
 for(let i=0;i<6;i++){let w=api.fixture(85001+i,8,[0,4]),v=theory.investigate(api.session(api.simulator(w,95001+i),1000));rc.push({status:v.status,selected:v.selected,scores:v.scores,memoryRequired:v.memoryRequired,cost:v.cost})}
 let summary=types.map(type=>{let a=rows.filter(r=>r.type===type);return{type,worlds:a.length,baselineRetained:a.filter(r=>r.baselineStatus==="retained-effective-model").length,baselineRMSE:a.reduce((s,r)=>s+r.baselineScores.selected.rmse,0)/a.length,retained:a.filter(r=>r.status==="retained-effective-model").length,devAccepted:a.filter(r=>r.accepted).length,holdoutPassed:a.filter(r=>r.scores.selected.max<=TOL).length,linearPassed:a.filter(r=>r.scores.linear.max<=TOL).length,firstOrderPassed:a.filter(r=>r.scores.firstOrder.max<=TOL).length,memoryRequired:a.filter(r=>r.memoryRequired).length,selectedRMSE:a.reduce((s,r)=>s+r.scores.selected.rmse,0)/a.length,linearRMSE:a.reduce((s,r)=>s+r.scores.linear.rmse,0)/a.length,selectedLags:a.map(r=>r.selected.lag),selectedDegrees:a.map(r=>r.selected.degree)}});
 return{summary,rc,rows,example,budget:rows[0].cost,tolerance:TOL};
}

const api=require('../instrument/holos_instrument.js'),theory=require('./engine_v2.js'),original=require('./engine.js');
module.exports=()=>benchmark(api,theory,original);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
