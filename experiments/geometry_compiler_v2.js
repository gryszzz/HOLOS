// HOLOS Compiler v0.2: RK4 search, input-group ablation, frozen-readout numerical verification.
function compile(spec){
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 const n=29,ports=Array.from({length:16},(_,i)=>i+8),sensors=[0,1,2,3,4,5,6,7],times=[.5,1.5,4];
 if(spec.task!=="group_coherence"||spec.groups!==4||spec.inputs!==16)throw Error("v0.2 supports only four groups of four inputs");
 if(!Number.isInteger(spec.seed)||!Number.isFinite(spec.noiseSD)||spec.noiseSD<0)throw Error("invalid seed/noise");
 const make=()=>Array.from({length:n},()=>new Set());
 function edge(a,i,j){if(i!==j){a[i].add(j);a[j].add(i)}}
 const edges=a=>a.flatMap((ns,i)=>[...ns].filter(j=>j>i).map(j=>[i,j]));
 function hyper(){let a=make();for(let i=0;i<7;i++){edge(a,0,i+1);edge(a,i+1,1+(i+1)%7);[8+((i+6)%7)*3+2,8+i*3,9+i*3,10+i*3].forEach(j=>edge(a,i+1,j))}for(let i=0;i<21;i++)edge(a,8+i,8+(i+1)%21);return a}
 function ring(){let a=make();for(let i=0;i<n;i++){edge(a,i,(i+1)%n);edge(a,i,(i+2)%n)}for(let i=0;i<5;i++)edge(a,i,i+5);return a}
 function hierarchical(){let a=make();for(let i=1;i<=7;i++)edge(a,0,i);for(let k=0;k<4;k++){for(let i=0;i<4;i++)edge(a,1+k,8+4*k+i);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edge(a,8+4*k+i,8+4*k+j)}for(let i=24;i<29;i++){edge(a,i,5+(i-24)%3);edge(a,i,1+(i-24)%4)}for(let i=1;i<=4;i++)edge(a,i,5+(i-1)%3);edge(a,5,6);edge(a,6,7);return a}
 function connected(a){let seen=new Set([0]),q=[0];for(let i=0;i<q.length;i++)for(let j of a[q[i]])if(!seen.has(j)){seen.add(j);q.push(j)}return seen.size===n}
 function mutate(g,r,steps){let a=g.map(x=>new Set(x));for(let k=0;k<steps;k++){let es=edges(a),[i,j]=es[Math.floor(r()*es.length)],[u,v]=es[Math.floor(r()*es.length)];if(r()<.5)[u,v]=[v,u];if(new Set([i,j,u,v]).size!==4||a[i].has(v)||a[u].has(j))continue;a[i].delete(j);a[j].delete(i);a[u].delete(v);a[v].delete(u);edge(a,i,v);edge(a,u,j);if(!connected(a)){a[i].delete(v);a[v].delete(i);a[u].delete(j);a[j].delete(u);edge(a,i,j);edge(a,u,v)}}if(a.some((x,i)=>x.size!==g[i].size))throw Error("degree mismatch");return a}
 function data(count,seed){let r=rng(seed);return Array.from({length:count},()=>{let x=Array(16).fill(0).map(()=>2*r()-1),groups=Array.from({length:4},(_,g)=>x.slice(4*g,4*g+4).reduce((a,b)=>a+b,0)/4),avg=groups.reduce((a,b)=>a+b,0)/4,y=groups.reduce((a,b)=>a+(b-avg)**2,0)/4;let noise=Array.from({length:24},()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r()));return {x,y,noise}})}
 const train=data(160,spec.seed+1000),dev=data(100,spec.seed+2000);
 function response(adj,x,beta,bias,dt=.05,method="rk4"){let v=new Float64Array(n),u=new Float64Array(n),tmp=new Float64Array(n),k1=new Float64Array(n),k2=new Float64Array(n),k3=new Float64Array(n),k4=new Float64Array(n),out=[];ports.forEach((p,i)=>u[p]=x[i]);let taps=times.map(t=>Math.round(t/dt));function rhs(z,k){for(let i=0;i<n;i++){let a=z[i],sum=0;for(let j of adj[i])sum+=z[j]-a;k[i]=sum-a-beta*a*a*a+bias+u[i]}}for(let t=1;t<=Math.round(4/dt);t++){rhs(v,k1);if(method==="heun"){for(let i=0;i<n;i++)tmp[i]=v[i]+dt*k1[i];rhs(tmp,k2);for(let i=0;i<n;i++)v[i]+=dt*(k1[i]+k2[i])/2;}else{for(let i=0;i<n;i++)tmp[i]=v[i]+dt*k1[i]/2;rhs(tmp,k2);for(let i=0;i<n;i++)tmp[i]=v[i]+dt*k2[i]/2;rhs(tmp,k3);for(let i=0;i<n;i++)tmp[i]=v[i]+dt*k3[i];rhs(tmp,k4);for(let i=0;i<n;i++)v[i]+=dt*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6;}if(taps.includes(t))for(let i of sensors){if(!Number.isFinite(v[i]))throw Error("nonfinite state");out.push(v[i])}}return out}
 function fit(X,y){let m=X[0].length,mu=X[0].map((_,j)=>X.reduce((s,x)=>s+x[j],0)/X.length),sd=mu.map((v,j)=>Math.sqrt(X.reduce((s,x)=>s+(x[j]-v)**2,0)/X.length)+1e-12),norm=x=>[1,...x.map((v,j)=>(v-mu[j])/sd[j])],p=m+1,A=Array.from({length:p},()=>Array(p+1).fill(0));for(let k=0;k<X.length;k++){let x=norm(X[k]);for(let i=0;i<p;i++){for(let j=0;j<p;j++)A[i][j]+=x[i]*x[j];A[i][p]+=x[i]*y[k]}}for(let i=1;i<p;i++)A[i][i]+=.1;for(let k=0;k<p;k++){let b=k;for(let i=k+1;i<p;i++)if(Math.abs(A[i][k])>Math.abs(A[b][k]))b=i;[A[k],A[b]]=[A[b],A[k]];let z=A[k][k];if(Math.abs(z)<1e-14)throw Error("singular");for(let j=k;j<=p;j++)A[k][j]/=z;for(let i=0;i<p;i++)if(i!==k){let v=A[i][k];for(let j=k;j<=p;j++)A[i][j]-=v*A[k][j]}}let weights=A.map(row=>row[p]);return {mu,sd,weights,predict:x=>norm(x).reduce((s,z,i)=>s+z*weights[i],0)}}
 function score(data,pred){let m=data.reduce((a,b)=>a+b.y,0)/data.length,den=data.reduce((a,b)=>a+(b.y-m)**2,0),err=data.reduce((a,b,i)=>a+(pred[i]-b.y)**2,0);return 1-err/den}
 function evaluate(name,g,beta,bias){if(!connected(g)||edges(g).length!==63)throw Error("budget mismatch "+name+" "+edges(g).length);let adj=g.map(x=>[...x].sort((a,b)=>a-b)),feat=d=>response(adj,d.x,beta,bias).map((v,i)=>v+spec.noiseSD*d.noise[i]);let model=fit(train.map(feat),train.map(d=>d.y)),devR2=score(dev,dev.map(d=>model.predict(feat(d))));return {name,g,adj,beta,bias,model,devR2}}
 let candidates=[],base=hyper(),structured=hierarchical();
 // Preserve the entire graph up to relabeling, but scramble known input groups.
 let permutation=Array.from({length:n},(_,i)=>i);for(let i=0;i<16;i++)permutation[8+i]=8+(i%4)*4+Math.floor(i/4);
 let scrambled=make();for(let [i,j] of edges(structured))edge(scrambled,permutation[i],permutation[j]);
 for(let [name,g] of [["hyperbolic",base],["ring",ring()],["hierarchical",structured],["scrambled-groups",scrambled],["rewired",mutate(base,rng(spec.seed+3),1000)]]){
  for(let [beta,bias] of [[0,.6],[2,.6],[4,.6]])candidates.push(evaluate(name,g,beta,bias))
 }
 const r=rng(spec.seed+5);let best=candidates.reduce((a,b)=>a.devR2>b.devR2?a:b);
 for(let k=0;k<8;k++){let parent=best,child=evaluate("evolved-"+(k+1),mutate(parent.g,r,12),parent.beta===0?2:parent.beta,parent.bias);candidates.push(child);if(child.devR2>best.devR2)best=child}
 // Freeze winner and family comparators before constructing final test set.
 let chosen=[best,...["hyperbolic","ring","hierarchical","scrambled-groups","rewired"].map(name=>candidates.filter(c=>c.name===name).reduce((a,b)=>a.devR2>b.devR2?a:b))];
 const test=data(300,spec.seed+3000);
 let final=chosen.map(c=>({name:c.name,beta:c.beta,devR2:c.devR2,testR2:score(test,test.map(d=>c.model.predict(response(c.adj,d.x,c.beta,c.bias).map((v,i)=>v+spec.noiseSD*d.noise[i]))))}));
 let raw=fit(train.map(d=>d.x),train.map(d=>d.y)),rawR2=score(test,test.map(d=>raw.predict(d.x)));
 let maxRefine=0,maxIndependent=0,refined=[],nominal=[],independent=[];
 for(let d of test){let a=response(best.adj,d.x,best.beta,best.bias,.05),b=response(best.adj,d.x,best.beta,best.bias,.025),c=response(best.adj,d.x,best.beta,best.bias,.00625,"heun");maxRefine=Math.max(maxRefine,...a.map((v,i)=>Math.abs(v-b[i])));maxIndependent=Math.max(maxIndependent,...b.map((v,i)=>Math.abs(v-c[i])));let noisy=x=>x.map((v,i)=>v+spec.noiseSD*d.noise[i]);nominal.push(best.model.predict(noisy(a)));refined.push(best.model.predict(noisy(b)));independent.push(best.model.predict(noisy(c)));}
 let verification={maxRK4StepDifference:maxRefine,maxRK4VsHeunDifference:maxIndependent,nominalR2:score(test,nominal),refinedR2:score(test,refined),heunR2:score(test,independent),maxPredictionDifference:Math.max(...nominal.map((v,i)=>Math.abs(v-refined[i]))),testFrames:test.length};
 return {spec,resources:{nodes:n,edges:63,inputs:16,sensors:8,timeSamples:3},counts:{train:train.length,development:dev.length,test:test.length,candidates:candidates.length},search:candidates.map(c=>({name:c.name,beta:c.beta,devR2:c.devR2})),final,rawLinearR2:rawR2,exactDigitalR2:1,verification,winner:{name:best.name,beta:best.beta,bias:best.bias,edges:edges(best.g),ports,sensors,times,dt:.05,integrator:'RK4',readout:{mean:best.model.mu,scale:best.model.sd,weights:best.model.weights}}}
}

const fs=require('node:fs');
const spec=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):{"task":"group_coherence","groups":4,"inputs":16,"seed":731,"noiseSD":0.0001};
const result=compile(spec);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
