// THEORY v2: expanded grammar and candidate readout transformation.
function theory(api){
 const H=.0005,N=24,S=.25,TOL=.006,ERR=2e-6;
 const assert=(x,m)=>{if(!x)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x));
 const times=Array.from({length:N+1},(_,k)=>k*H),ports=["P0","P1"];
 function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296}}
 function query(a,b,sa=0,sb=2,ea=8,eb=12){let drives=[];if(a)drives.push({port:"P0",v:a,start:sa*H,stop:ea*H});if(b)drives.push({port:"P1",v:b,start:sb*H,stop:eb*H});return{kind:"pulse",drives,times:times.slice(),read:ports.slice()}}
 const training=[query(.1,0),query(-.25,0,2,0,15),query(.4,0,0,0,13),query(0,.1),query(0,-.25,0,1,8,14),query(0,.4,0,0,8,15),query(.25,-.2,0,3,12,16),query(-.3,.3,3,0,16,10)];
 const development=[query(.32,.18,1,4,14,10),query(-.17,-.38,0,5,10,18),query(.14,-.32,6,0,17,12)];
 const holdout=[query(-.43,.21,2,7,16,19),query(.12,.46,5,1,18,12),query(-.28,-.16,0,9,7,20)];
 const challenges=[query(.48,-.47,0,4,19,16),query(-.49,.49,7,0,18,20),query(.45,.45,0,0,19,19),query(-.45,-.45,0,0,19,19),query(.35,-.4,2,10,5,20)];
 function inputs(q,k){return ports.map(p=>{let d=q.drives.find(d=>d.port===p);return d&&k*H>=d.start-1e-12&&k*H<d.stop-1e-12?d.v/S:0})}
 // Bounded structural grammar: observed-state and drive terms, optional memory, powers and interaction terms.
 function library(lag,degree,transform=0){
  let names=[],fun=[];
  const term=(name,f)=>{names.push(name);fun.push(f)};
  for(let j=0;j<2;j++){term("x"+j,x=>x[0][j]);term("u"+j,(x,u)=>u[0][j])}
  for(let l=1;l<lag;l++)for(let j=0;j<2;j++){term("x"+j+"[k-"+l+"]",x=>x[l][j]);term("u"+j+"[k-"+l+"]",(x,u)=>u[l][j])}
  if(degree===2||degree===3){for(let j=0;j<2;j++){term("x"+j+"^2",x=>x[0][j]**2);term("u"+j+"^2",(x,u)=>u[0][j]**2)}term("x0*x1",x=>x[0][0]*x[0][1]);term("u0*u1",(x,u)=>u[0][0]*u[0][1]);for(let j=0;j<2;j++)for(let k=0;k<2;k++)term("x"+j+"*u"+k,(x,u)=>x[0][j]*u[0][k])}
  if(degree===3){for(let j=0;j<2;j++){term("x"+j+"^3",x=>x[0][j]**3);term("u"+j+"^3",(x,u)=>u[0][j]**3)}term("x0^2*x1",x=>x[0][0]**2*x[0][1]);term("x0*x1^2",x=>x[0][0]*x[0][1]**2)}
  if(degree===4){for(let j=0;j<2;j++){for(let f of [3,4,5,6,7])term("sin("+f+"*x"+j+")",x=>Math.sin(f*x[0][j]));for(let f of [2,3,4])term("sin("+f+"*u"+j+")",(x,u)=>Math.sin(f*u[0][j]));}}
  return{names,fun,lag,degree,transform};
 }
 function feature(lib,q,states,k){let x=Array.from({length:lib.lag},(_,l)=>k-l>=0?states[k-l]:[0,0]),u=Array.from({length:lib.lag},(_,l)=>inputs(q,k-l));return lib.fun.map(f=>f(x,u))}
 function solve(A,b){let M=A.map((r,i)=>[...r,b[i]]),n=b.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];let d=M[i][i];if(Math.abs(d)<1e-14)throw Error("rank");for(let k=i;k<=n;k++)M[i][k]/=d;for(let j=0;j<n;j++)if(j!==i){let z=M[j][i];for(let k=i;k<=n;k++)M[j][k]-=z*M[i][k]}}return M.map(r=>r[n])}
 function regress(X,y,idx){let scales=idx.map(i=>Math.max(1e-8,Math.sqrt(X.reduce((s,x)=>s+x[i]**2,0)/X.length))),A=idx.map((i,j)=>idx.map((k,l)=>X.reduce((s,x)=>s+x[i]*x[k]/(scales[j]*scales[l]),0)+(j===l?1e-6:0))),b=idx.map((i,j)=>X.reduce((s,x,k)=>s+x[i]*y[k]/scales[j],0)),z=solve(A,b);let c=Array(X[0].length).fill(0);idx.forEach((i,j)=>c[i]=z[j]/scales[j]);return c}
 function fit(lib,data,threshold){if(lib.transform){data=data.map(tr=>({...tr,x:tr.x.map(row=>row.map(v=>v/(1-lib.transform*Math.abs(v))))}))}
  let X=[],Y=[[],[]];for(let tr of data)for(let k=0;k<N;k++){X.push(feature(lib,tr.q,tr.x,k));for(let j=0;j<2;j++)Y[j].push(tr.x[k+1][j])}
  let coeff=Y.map(y=>{let idx=lib.names.map((_,i)=>i),c=regress(X,y,idx);for(let round=0;round<5;round++){let keep=idx.filter(i=>Math.abs(c[i])>=threshold);if(!keep.length||keep.length===idx.length)break;idx=keep;c=regress(X,y,idx)}return c});
  return {lib,coeff,threshold,terms:coeff.flat().filter(v=>v!==0).length};
 }
 function forecast(model,q){let x=[[0,0]];for(let k=0;k<N;k++){let f=feature(model.lib,q,x,k),v=model.coeff.map(c=>c.reduce((s,a,i)=>s+a*f[i],0));if(v.some(a=>!Number.isFinite(a)||Math.abs(a)>20))return null;x.push(v)}return model.lib.transform?x.map(row=>row.map(v=>v/(1+model.lib.transform*Math.abs(v)))):x}
 function assess(model,data){let ss=0,count=0,max=0;for(let tr of data){let p=forecast(model,tr.q);if(!p)return{rmse:100,max:100};for(let k=1;k<=N;k++)for(let j=0;j<2;j++){let e=S*Math.abs(p[k][j]-tr.x[k][j]);ss+=e*e;count++;max=Math.max(max,e)}}return{rmse:Math.sqrt(ss/count),max}}
 const pack=m=>({lag:m.lib.lag,degree:m.lib.degree,readoutTransform:m.lib.transform,threshold:m.threshold,terms:m.terms,equations:m.coeff.map(c=>c.flatMap((v,i)=>v===0?[]:[{term:m.lib.names[i],coefficient:v}])),development:m.dev,score:m.score});
 function investigate(s){
  assert(JSON.stringify(s.ports)===JSON.stringify(ports),"THEORY v1 requires ordered P0,P1");
  const cost=15*2+(training.length+development.length+holdout.length+1)*(N+1)*2;
  assert(s.remaining()>=cost,"insufficient budget");
  let events=[],emit=(division,kind,data)=>events.push(clone({division,kind,...data}));
  s.calibrate();
  const acquire=(q)=>{let v=s.measure(q),x=Array.from({length:N+1},(_,k)=>v.slice(2*k,2*k+2).map(z=>z.value/S));return{q,x}};
  let train=training.map(acquire),dev=development.map(acquire);
  let candidates=[];for(let lag of [1,2,3])for(let degree of [1,2,3])for(let threshold of [0,.003,.015]){let m=fit(library(lag,degree),train,threshold);m.dev=assess(m,dev);m.score=m.dev.rmse+0.000025*m.terms;candidates.push(m)}
  // Expanded symbolic terms and optional saturating readout candidate. The new families are motivated by pilot failures.
  for(let lag of [1,2])for(let threshold of [.003,.015,.04]){let m=fit(library(lag,4),train,threshold);m.dev=assess(m,dev);m.score=m.dev.rmse+.000025*m.terms;candidates.push(m)}
  for(let g of [.3,.5,.7,.9,1.1])for(let lag of [1,2]){if([...train,...dev].some(tr=>tr.x.some(row=>row.some(v=>1-g*Math.abs(v)<=.1))))continue;let m=fit(library(lag,1,g),train,.003);m.dev=assess(m,dev);m.score=m.dev.rmse+.000025*(m.terms+1);candidates.push(m)}
  candidates.sort((a,b)=>a.score-b.score||a.terms-b.terms||a.lib.lag-b.lib.lag);
  let winner=candidates[0],first=candidates.filter(x=>x.lib.lag===1).sort((a,b)=>a.score-b.score)[0],linear=candidates.filter(x=>x.lib.degree===1&&!x.lib.transform).sort((a,b)=>a.score-b.score)[0],simple=candidates.find(x=>x.lib.lag===1&&x.lib.degree===1&&!x.lib.transform);
  // Use conservative scope: development fit is an empirical screening rule, not proof of model class.
  let accepted=winner.dev.max<=TOL,compatible=candidates.filter(x=>x.dev.max<=TOL);
  emit("PHYSICS","symbolic-candidates",{normalizationVolts:S,stepSeconds:H,candidates:candidates.map(pack),selected:pack(winner)});
  emit("OBSERVER","model-scope",{acceptedOnDevelopment:accepted,compatible:compatible.length,memoryRequiredWithinGrammar:accepted&&candidates.filter(x=>x.lib.lag===1).every(x=>x.dev.max>TOL),microscopicLaw:"unresolved",warning:"lag requirements do not identify physical hidden states; finite library"});
  // Fixed test queries shared by all models; freeze predictions before acquiring them.
  const models={selected:winner,firstOrder:first,linear,simple};
  let frozen=holdout.map(q=>({q,predictions:Object.fromEntries(Object.entries(models).map(([key,m])=>[key,forecast(m,q)]))}));
  emit("PHYSICS","frozen-holdout",{forecasts:frozen});
  let test=holdout.map(acquire),scores=Object.fromEntries(Object.entries(models).map(([key,m])=>[key,assess(m,test)]));
  emit("MATTER","holdout-validation",{scores,toleranceV:TOL});
  // Only after fixed evaluation, execute a distinguishing experiment chosen from development-compatible alternatives.
  let alternative=compatible.find(m=>m!==winner&&m.lib.lag!==winner.lib.lag)||compatible.find(m=>m!==winner&&m.lib.degree!==winner.lib.degree)||candidates[1];
  let ranked=challenges.map((q,id)=>{let a=forecast(winner,q),b=forecast(alternative,q),score=a&&b?Math.max(...a.flatMap((r,k)=>r.map((v,j)=>S*Math.abs(v-b[k][j])))):-1;return{q,id,score,a,b}}).sort((a,b)=>b.score-a.score||a.id-b.id);
  let chosen=ranked[0];emit("DISCOVERY","distinguishing-query",{selected:chosen.id,scoreV:chosen.score,alternative:pack(alternative),predictions:{selected:chosen.a,alternative:chosen.b},candidates:ranked.map(({id,score})=>({id,score})),heuristic:true});
  let extra=acquire(chosen.q),comparison={selected:assess(winner,[extra]),alternative:assess(alternative,[extra])};
  emit("MATTER","distinguishing-validation",comparison);
  let check=s.verifyCalibration();emit("MATTER","reference-check",check);
  const status=!check.passed?"invalid-calibration":!accepted?"unresolved-development":scores.selected.max>TOL?"rejected-heldout":comparison.selected.max>TOL?"rejected-challenge":"retained-effective-model";
  emit("GEOMETRY","scope",{global:"unresolved",reason:"effective two-port equations do not uniquely constrain graph geometry"});
  emit("HOLOGRAPHY","scope",{publishedReplication:false});
  emit("OBSERVER","conclusion",{status,microscopicLaw:"unresolved",hiddenStateCount:"unresolved"});
  s.close();
  return{schema:"holos.theory.v2",status,accepted,selected:pack(winner),memoryRequired:accepted&&candidates.filter(x=>x.lib.lag===1).every(x=>x.dev.max>TOL),scores,comparison,challengeSeparation:chosen.score,cost:s.record().used,events,instrument:s.record()};
 }
 return{investigate,query,inputs,H,N,S,TOL,ERR};
}

module.exports=theory(require('../instrument/holos_instrument.js'));
