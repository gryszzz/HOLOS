// Follow-up pilot: degree and exact input-distance controls, sensor noise and component drift.
function run(){
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 function graph(){let a=Array.from({length:29},()=>new Set());let edge=(i,j)=>{a[i].add(j);a[j].add(i)};for(let i=0;i<7;i++){edge(0,i+1);edge(i+1,1+(i+1)%7);[8+((i+6)%7)*3+2,8+i*3,9+i*3,10+i*3].forEach(j=>edge(i+1,j))}for(let i=0;i<21;i++)edge(8+i,8+(i+1)%21);return a}
 function rewire(g,r){let a=g.map(s=>new Set(s));for(let k=0;k<1000;k++){let es=a.flatMap((s,i)=>[...s].filter(j=>j>i).map(j=>[i,j]));let [i,j]=es[Math.floor(r()*es.length)],[u,v]=es[Math.floor(r()*es.length)];if(r()<.5)[u,v]=[v,u];if(new Set([i,j,u,v]).size!==4||a[i].has(v)||a[u].has(j))continue;a[i].delete(j);a[j].delete(i);a[u].delete(v);a[v].delete(u);a[i].add(v);a[v].add(i);a[u].add(j);a[j].add(u)}let seen=new Set([0]),todo=[0];while(todo.length)for(let j of a[todo.pop()])if(!seen.has(j)){seen.add(j);todo.push(j)}if(seen.size!==a.length||a.some((s,i)=>s.size!==g[i].size))throw Error("invalid control");return a}
 function distances(g,p){let d=Array(g.length).fill(-1),q=[p];d[p]=0;for(let k=0;k<q.length;k++)for(let j of g[q[k]])if(d[j]<0){d[j]=d[q[k]]+1;q.push(j)}return d}
 function matched(g,ports,r){let a=g.map(x=>new Set(x)),target=ports.map(p=>distances(g,p)),swaps=0;for(let k=0;k<3000;k++){let es=a.flatMap((ns,i)=>[...ns].filter(j=>j>i).map(j=>[i,j]));let [i,j]=es[Math.floor(r()*es.length)],[u,v]=es[Math.floor(r()*es.length)];if(r()<.5)[u,v]=[v,u];if(new Set([i,j,u,v]).size!==4||a[i].has(v)||a[u].has(j))continue;let del=(i,j)=>{a[i].delete(j);a[j].delete(i)},add=(i,j)=>{a[i].add(j);a[j].add(i)};del(i,j);del(u,v);add(i,v);add(u,j);if(ports.every((p,k)=>distances(a,p).every((d,i)=>d===target[k][i])))swaps++;else{del(i,v);del(u,j);add(i,j);add(u,v)}}if(a.some((ns,i)=>ns.size!==g[i].size))throw Error("degree mismatch");if(!ports.every((p,k)=>distances(a,p).every((d,i)=>d===target[k][i])))throw Error("distance mismatch");let changed=a.reduce((n,ns,i)=>n+[...ns].filter(j=>!g[i].has(j)).length,0)/2;if(changed<5)throw Error("insufficient rewiring");return {a,swaps,changed}}
 function response(g,sensors,ports,a,b,beta,dt=.025,leak=null){let x=new Float64Array(g.length),y=new Float64Array(g.length),out=[];for(let t=1;t<=Math.round(4/dt);t++){for(let i=0;i<g.length;i++){let z=x[i],sum=0;for(let j of g[i])sum+=x[j]-z;y[i]=z+dt*(sum-(leak?leak[i]:1)*z-beta*z*z*z+.6+(i===ports[0]?a:i===ports[1]?b:0));}x.set(y);if([.5,1.5,4].some(v=>t===Math.round(v/dt)))for(let i of sensors)out.push(x[i]);}return out}
 function fit(X,y){let n=X.length,m=X[0].length,mu=X[0].map((_,j)=>X.reduce((s,x)=>s+x[j],0)/n),sd=mu.map((v,j)=>Math.sqrt(X.reduce((s,x)=>s+(x[j]-v)**2,0)/n)+1e-12),norm=x=>[1,...x.map((v,j)=>(v-mu[j])/sd[j])],p=m+1,A=Array.from({length:p},()=>Array(p+1).fill(0));for(let k=0;k<n;k++){let x=norm(X[k]);for(let i=0;i<p;i++){for(let j=0;j<p;j++)A[i][j]+=x[i]*x[j];A[i][p]+=x[i]*y[k]}}for(let i=1;i<p;i++)A[i][i]+=.01;for(let k=0;k<p;k++){let b=k;for(let i=k+1;i<p;i++)if(Math.abs(A[i][k])>Math.abs(A[b][k]))b=i;[A[k],A[b]]=[A[b],A[k]];let z=A[k][k];for(let j=k;j<=p;j++)A[k][j]/=z;for(let i=0;i<p;i++)if(i!==k){let v=A[i][k];for(let j=k;j<=p;j++)A[i][j]-=v*A[k][j]}}return x=>norm(x).reduce((s,z,i)=>s+z*A[i][p],0)}
 const cases=[];
 for(let seed of [451,452,453,454,455,456]){
 let g=graph(),h=rewire(g,rng(seed)),r=rng(seed+1000),sensors=Array.from({length:21},(_,i)=>i+8);for(let i=20;i>0;i--){let j=Math.floor(r()*(i+1));[sensors[i],sensors[j]]=[sensors[j],sensors[i]]}sensors=sensors.slice(0,8).sort((a,b)=>a-b);let ports=[0,1+Math.floor(r()*7)],d1=matched(g,ports,rng(seed+8000)),d2=matched(g,ports,rng(seed+9000)),dr=rng(seed+5000),leak=g.map(()=>.95+.1*dr());
 function data(n,r){return Array.from({length:n},()=>{let a=2*r()-1,b=2*r()-1;return {a,b,y:a*b,noise:Array.from({length:24},()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r()))}})}
 let train=data(160,rng(seed+2000)),test=data(240,rng(seed+3000)),row={seed,sensors,ports,matchedEdgesChanged:[d1.changed,d2.changed],acceptedSwaps:[d1.swaps,d2.swaps],methods:{}};
 let mean=test.reduce((s,z)=>s+z.y,0)/test.length,den=test.reduce((s,z)=>s+(z.y-mean)**2,0);
 for(let [name,net,beta] of [["hyper_linear",g,0],["hyper_nonlinear",g,2],["rewired_nonlinear",h,2],["distance_matched_1",d1.a,2],["distance_matched_2",d2.a,2]]){
 let adj=net.map(s=>[...s]),resp=(a,b)=>response(adj,sensors,ports,a,b,beta),f0=resp(0,0),fa=resp(1,0),fb=resp(0,1),fab=resp(1,1),mix=Math.max(...fab.map((x,i)=>Math.abs(x-fa[i]-fb[i]+f0[i])));
 if(beta===0&&mix>1e-12)throw Error("linear superposition failed");
 let features=z=>resp(z.a,z.b),tr=train.map(features),te=test.map(features);
 let fine=response(adj,sensors,ports,.7,-.4,beta,.0125),coarse=response(adj,sensors,ports,.7,-.4,beta,.05),medium=resp(.7,-.4),err=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));row.methods[name]={mix,r2:{},driftR2:{},stepError:err(medium,fine),coarseStepError:err(coarse,medium)};let drift=test.map(z=>response(adj,sensors,ports,z.a,z.b,beta,.025,leak));
 for(let noise of [0,0.0001,0.001]){
 let add=(x,z)=>x.map((v,i)=>v+noise*z.noise[i]),model=fit(tr.map((x,i)=>add(x,train[i])),train.map(z=>z.y)),err=te.reduce((s,x,i)=>s+(model(add(x,test[i]))-test[i].y)**2,0);
 row.methods[name].r2[noise]=1-err/den;row.methods[name].driftR2[noise]=1-drift.reduce((s,x,i)=>s+(model(add(x,test[i]))-test[i].y)**2,0)/den;
 }
 }
 let direct=fit(train.map(z=>[z.a,z.b]),train.map(z=>z.y));row.raw_linear_r2=1-test.reduce((s,z)=>s+(direct([z.a,z.b])-z.y)**2,0)/den;
 cases.push(row)
 }
 let summary={};for(let k of Object.keys(cases[0].methods)){summary[k]={meanMix:cases.reduce((s,x)=>s+x.methods[k].mix,0)/cases.length,r2:{},driftR2:{},maxStepError:Math.max(...cases.map(x=>x.methods[k].stepError)),maxCoarseStepError:Math.max(...cases.map(x=>x.methods[k].coarseStepError))};for(let n of [0,.0001,.001]){summary[k].r2[n]=cases.reduce((s,x)=>s+x.methods[k].r2[n],0)/cases.length;summary[k].driftR2[n]=cases.reduce((s,x)=>s+x.methods[k].driftR2[n],0)/cases.length;}}
 return {nodes:29,edges:63,sensors:8,timeSamples:3,trainPerSeed:160,testPerSeed:240,summary,rawLinearR2:cases.reduce((s,x)=>s+x.raw_linear_r2,0)/cases.length,directProductR2:1,cases}
}

console.log(JSON.stringify(run(),null,2));
