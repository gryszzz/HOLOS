// REALITY 021: fresh-world selective forecasting and randomized circulation rate.
function run(){
 const types=["diffusion","leakage","wave","circulation","cubic","sensor","asymmetric","memory"],n=12,err=2e-5,budget=22,h=.25;
 function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296}}
 function world(seed,type){let r=rng(seed),port=Math.floor(n*r()),edges=Array.from({length:n},()=>.5+r()),beta=.25+.5*r(),gamma=.15+.2*r(),damp=.15+.4*r(),omega=2+2*r(),rate=2+2*r();return{type,port,edges,beta,gamma,damp,omega,rate}}
 function read(w,a,t,dt=.005){
 let x=Array(2*n).fill(0);x[w.port]=a;let steps=Math.ceil(t/dt),step=steps?t/steps:0;
 function f(x){let y=Array(2*n).fill(0);for(let i=0;i<n;i++){let v=x[i],p=(i+n-1)%n,j=(i+1)%n,lap=w.edges[p]*(x[p]-v)+w.edges[i]*(x[j]-v);
 if(w.type==="wave"){y[i]=x[n+i];y[n+i]=2*lap-w.omega*w.omega*v-w.damp*x[n+i]}
 else if(w.type==="circulation")y[i]=w.rate*(x[p]-v);
 else if(w.type==="memory"){y[i]=lap-.9*x[n+i];y[n+i]=v-.25*x[n+i]}
 else{y[i]=lap;if(w.type==="leakage")y[i]-=.4*v;if(w.type==="cubic")y[i]-=w.beta*v**3;if(w.type==="asymmetric")y[i]-=w.beta*v*Math.abs(v)*(.8+.2*Math.sign(v))}
 }return y}
 const add=(x,k,b)=>x.map((v,i)=>v+b*k[i]);
 for(let i=0;i<steps;i++){let k1=f(x),k2=f(add(x,k1,step/2)),k3=f(add(x,k2,step/2)),k4=f(add(x,k3,step));x=x.map((v,j)=>v+step*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6)}
 let v=x[w.port];return w.type==="sensor"?v/(1+w.gamma*Math.abs(v)):v;
 }
 function oracle(w,seed){let r=rng(seed),count=0;return Object.freeze({measure(a,t){if(++count>budget)throw Error("budget exceeded");return{a,t,y:read(w,a,t)+err*(2*r()-1),error:err+1e-7,cost:1}},used:()=>count})}
 function fit(y,p){let A=Array.from({length:p},()=>Array(p+1).fill(0));for(let k=p;k<y.length;k++)for(let i=0;i<p;i++){let xi=y[k-1-i];for(let j=0;j<p;j++)A[i][j]+=xi*y[k-1-j];A[i][p]+=xi*y[k]}for(let i=0;i<p;i++)A[i][i]+=1e-7;
 for(let i=0;i<p;i++){let k=i;for(let j=i+1;j<p;j++)if(Math.abs(A[j][i])>Math.abs(A[k][i]))k=j;[A[k],A[i]]=[A[i],A[k]];let z=A[i][i];for(let j=i;j<=p;j++)A[i][j]/=z;for(let j=0;j<p;j++)if(j!==i){let z=A[j][i];for(let k=i;k<=p;k++)A[j][k]-=z*A[i][k]}}
 return A.map(r=>r[p]);}
 function forecast(y,c,steps){let a=y.slice();for(let k=0;k<steps;k++)a.push(c.reduce((s,v,i)=>s+v*a[a.length-1-i],0));return a.slice(y.length)}
 function investigate(o){let obs=[],events=[];let measure=(a,t,purpose)=>{let z={...o.measure(a,t),purpose};obs.push(z);return z};
 let train=Array.from({length:9},(_,i)=>measure(1,i*h,"time-series")), y=train.map(x=>x.y),e=train[0].error;
 let tests=[];for(let t of [0,.5,1,2]){let a=train[Math.round(t/h)],b=measure(2,t,"scaling"),c=measure(-1,t,"parity");tests.push({t,scale:b.y-2*a.y,odd:c.y+a.y,scaleRejected:Math.abs(b.y-2*a.y)>3*e,oddRejected:Math.abs(c.y+a.y)>2*e})}
 let witness=[],z=y.slice();for(let k=0;k<y.length;k++){for(let i=0;i<z.length;i++)if(z[i]<-e*2**k)witness.push({order:k,i,value:z[i],bound:e*2**k});z=z.slice(0,-1).map((v,i)=>v-z[i+1])}
 // Positive exponential mixture necessarily satisfies finite-difference and log-convexity inequalities.
 let convex=[];for(let i=1;i<y.length-1;i++)if(y[i]-e>0&&y[i-1]+e>=0&&y[i+1]+e>=0&&(y[i]-e)**2>(y[i-1]+e)*(y[i+1]+e))convex.push(i);
 const scaling=tests.some(x=>x.scaleRejected||x.oddRejected),passiveRejected=scaling||witness.length>0||convex.length>0;
 events.push({division:"PHYSICS",kind:"necessary-condition",scaling,passiveRejected,tests,witness,convex});
 events.push({division:"OBSERVER",kind:"scope",claim:passiveRejected?"linear symmetric passive relaxation rejected under stated assumptions":"compatible, not identified",unresolved:["microscopic law","global geometry","unique interior"]});
 let candidates=[1,2,3].map(p=>{let c=fit(y.slice(0,7),p),pred=forecast(y.slice(0,7),c,2),score=Math.max(...pred.map((v,i)=>Math.abs(v-y[i+7])));return{p,score,c}});
 candidates.sort((a,b)=>a.score-b.score||a.p-b.p);let selected=candidates[0],coeff=fit(y,selected.p),f=forecast(y,coeff,4),pred=[{a:1,t:2.25,y:f[0]},{a:1,t:2.5,y:f[1]},{a:1,t:3,y:f[3]}];
 if(!scaling)pred.push({a:1.5,t:1.25,y:1.5*y[5]},{a:1.5,t:2.5,y:1.5*f[1]});
 events.push({division:"DISCOVERY",kind:"holdout",candidates,chosen:coeff,devMaxError:selected.score,predictions:pred});
 // Heuristic selective forecast: freeze candidate disagreement and validation-error screen before reading future values.
 let fitted=candidates.map(m=>({p:m.p,score:m.score,pred:forecast(y,fit(y,m.p),4)}));
 let val=pred.map(p=>{let idx=Math.round(p.t/h)-8-1,eligible=fitted.filter(m=>m.score<=.005);
 let options=eligible.map(m=>idx<0?p.a*y[Math.round(p.t/h)]:p.a*m.pred[idx]);
 let spread=options.length?Math.max(...options)-Math.min(...options):null;
 let accepted=selected.score<=.005&&options.length>=2&&spread<=.01;
 let z=measure(p.a,p.t,"frozen forecast"),base=p.a*y[Math.min(8,Math.round(p.t/h))];
 let trend=p.a*(y[8]+Math.max(0,idx+1)*(y[8]-y[7]));if(idx<0)trend=p.a*y[Math.round(p.t/h)];
 return{...p,observed:z.y,error:Math.abs(p.y-z.y),baselineError:Math.abs(base-z.y),passed:Math.abs(p.y-z.y)<=.01,baselinePassed:Math.abs(base-z.y)<=.01,trendPassed:Math.abs(trend-z.y)<=.01,accepted,spread,eligible:options.length}});
 while(o.used()<budget)measure(1.5,o.used()===20?1.25:2.5,"unresolved amplitude probe");
 events.push({division:"MATTER",kind:"simulated-validation",physical:false,results:val});
 events.push({division:"GEOMETRY",kind:"gate",global:"unresolved",localDimension:"not inferred; linear symmetric dynamics not independently established"});
 events.push({division:"HOLOGRAPHY",kind:"scope",publishedReplication:false});
 return{obs,events,scaling,passiveRejected,selected: selected.p,devMaxError:selected.score,val};
 }
 let rows=[],solver=0;for(let i=0;i<80;i++){let type=types[i%types.length],w=world((Math.imul(26001+i,2654435761)>>>0),type);for(let [a,t] of [[1,3],[2,2],[-1,1]])solver=Math.max(solver,Math.abs(read(w,a,t,.005)-read(w,a,t,.0025)));let r=investigate(oracle(w,(Math.imul(36001+i,2246822519)>>>0)));if(r.obs.length!==budget)throw Error("budget");rows.push({id:i,type,...r})}
 if(solver>1e-7)throw Error("solver error "+solver);
 let summary=types.map(type=>{let r=rows.filter(x=>x.type===type),v=r.flatMap(x=>x.val),time=v.filter(x=>x.a===1);return{type,worlds:r.length,passiveRejected:r.filter(x=>x.passiveRejected).length,scalingRejected:r.filter(x=>x.scaling).length,predictions:v.length,passed:v.filter(x=>x.passed).length,baselinePassed:v.filter(x=>x.baselinePassed).length,timePredictions:time.length,timePassed:time.filter(x=>x.passed).length,timeBaselinePassed:time.filter(x=>x.baselinePassed).length,timeMAE:time.reduce((s,x)=>s+x.error,0)/time.length,timeBaselineMAE:time.reduce((s,x)=>s+x.baselineError,0)/time.length,trendTimePassed:time.filter(x=>x.trendPassed).length,acceptedTime:time.filter(x=>x.accepted).length,acceptedTimePassed:time.filter(x=>x.accepted&&x.passed).length}});
 return {schema:"holos.lab.law-challenge.v1",budget,err,solver,summary,rows}
}

console.log(JSON.stringify(run(),null,2));
