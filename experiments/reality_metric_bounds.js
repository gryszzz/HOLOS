// REALITY 004: conservative distance feasibility bounds and fresh-world repeat.
function run(){
 const N=29,times=[.01,.02,.04,.08,.16,.32,.64],noiseLevels=[0,1e-6,1e-4,1e-3],families=["hyperbolic","rewired","ring","planar-mesh"];
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 const make=()=>Array.from({length:N},()=>new Set());
 function edge(g,i,j){g[i].add(j);g[j].add(i)}
 const edges=g=>g.flatMap((ns,i)=>[...ns].filter(j=>j>i).map(j=>[i,j])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function distance(g,p){let d=Array(N).fill(-1),q=[p];d[p]=0;for(let i=0;i<q.length;i++)for(let j of g[q[i]])if(d[j]<0){d[j]=d[q[i]]+1;q.push(j)}return d}
 function hyper(){let g=make();for(let i=0;i<7;i++){edge(g,0,i+1);edge(g,i+1,1+(i+1)%7);[8+((i+6)%7)*3+2,8+i*3,9+i*3,10+i*3].forEach(j=>edge(g,i+1,j))}for(let i=0;i<21;i++)edge(g,8+i,8+(i+1)%21);return g}
 function graph(f,r){let g=hyper();if(f==="rewired"){for(let k=0;k<1200;k++){let es=edges(g),[i,j]=es[Math.floor(r()*es.length)],[u,v]=es[Math.floor(r()*es.length)];if(r()<.5)[u,v]=[v,u];if(new Set([i,j,u,v]).size!==4||g[i].has(v)||g[u].has(j))continue;g[i].delete(j);g[j].delete(i);g[u].delete(v);g[v].delete(u);edge(g,i,v);edge(g,u,j);if(distance(g,0).includes(-1)){g[i].delete(v);g[v].delete(i);g[u].delete(j);g[j].delete(u);edge(g,i,j);edge(g,u,v)}}if(g.some((s,i)=>s.size!==hyper()[i].size))throw Error("degree mismatch")}
 if(f==="ring"){g=make();for(let i=0;i<N;i++){edge(g,i,(i+1)%N);edge(g,i,(i+2)%N)}for(let i=0;i<5;i++)edge(g,i,i+5)}
 if(f==="planar-mesh"){g=make();let diag=[];for(let i=0;i<N;i++){let c=i%6;if(c<5&&i+1<N)edge(g,i,i+1);if(i+6<N)edge(g,i,i+6);if(c<5&&i+7<N)diag.push([i,i+7])}for(let [i,j] of diag){if(edges(g).length===63)break;edge(g,i,j)}}
 if(edges(g).length!==63||distance(g,0).includes(-1))throw Error("graph budget "+f+" "+edges(g).length);return g}
 function weighted(g,r){let a=Array.from({length:N},()=>[]),scale=.7+.6*r();for(let [i,j] of edges(g)){let w=scale*(.8+.4*r());a[i].push([j,w]);a[j].push([i,w])}return a}
 function kernels(a,p){let rate=Math.max(...a.map(ns=>ns.reduce((s,[j,w])=>s+w,0))),out=[];for(let t of times){let v=Array(N).fill(0);v[p]=1;let w=Math.exp(-rate*t),sum=v.map(x=>w*x),tail=1-w;for(let k=1;k<=100;k++){let q=v.map((x,i)=>x+a[i].reduce((s,[j,w])=>s+w*(v[j]-x),0)/rate);v=q;w*=rate*t/k;tail-=w;for(let i=0;i<N;i++)sum[i]+=w*v[i];if(k>rate*t+12&&Math.abs(w)<1e-17)break}if(Math.abs(sum.reduce((s,x)=>s+x,0)-1)>1e-12||Math.min(...sum)<-1e-14)throw Error("heat conservation");out.push(sum)}return out}
 function rk4(a,p){let v=Array(N).fill(0);v[p]=1;let dt=.0005,steps=times.map(t=>Math.round(t/dt)),out=[];let rhs=x=>x.map((z,i)=>a[i].reduce((s,[j,w])=>s+w*(x[j]-z),0));for(let t=1;t<=steps.at(-1);t++){let k1=rhs(v),k2=rhs(v.map((z,i)=>z+dt*k1[i]/2)),k3=rhs(v.map((z,i)=>z+dt*k2[i]/2)),k4=rhs(v.map((z,i)=>z+dt*k3[i]));v=v.map((z,i)=>z+dt*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);if(steps.includes(t))out.push(v.slice())}return out}
 let maxSolverDiff=0,maxReciprocity=0;
 function worlds(seed,count,verify){let r=rng(seed),out=[];for(let k=0;k<count;k++){let f=families[k%4],g=graph(f,r),a=weighted(g,r),ports=Array.from({length:21},(_,i)=>i+8);for(let i=ports.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[ports[i],ports[j]]=[ports[j],ports[i]]}ports=ports.slice(0,8);let H=ports.map(p=>kernels(a,p)),D=ports.map(p=>distance(g,p)),pairs=[];if(verify&&k<4){let h=rk4(a,ports[0]);for(let t=0;t<times.length;t++)for(let i=0;i<N;i++)maxSolverDiff=Math.max(maxSolverDiff,Math.abs(h[t][i]-H[0][t][i]))}for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){let signal=times.map((_,t)=>H[i][t][ports[j]]);for(let t=0;t<times.length;t++)maxReciprocity=Math.max(maxReciprocity,Math.abs(signal[t]-H[j][t][ports[i]]));pairs.push({d:D[i][ports[j]],signal,noise:times.map(()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r()))})}out.push({family:f,pairs})}return out}
 function observe(worlds,sd){return worlds.map(w=>({family:w.family,pairs:w.pairs.map(p=>({d:p.d,y:p.signal.map((v,i)=>v+sd*p.noise[i])}))}))}
 // d is the leading power of the heat kernel; cancel the first finite-time correction.
 function estimate(y,sd,method,threshold,tol,curv){let floor=Math.max(sd,1e-15)*threshold;for(let i=0;i<y.length-(method==="extrapolated"?2:1);i++){let a=y[i],b=y[i+1],c=y[i+2];if(a<floor||b<floor||(method==="extrapolated"&&c<floor))continue;let s=Math.log2(b/a),q=method==="extrapolated"?Math.log2(c/b):s,z=method==="extrapolated"?2*s-q:s,d=Math.round(z);if(d>=1&&Math.abs(z-d)<=tol&&Math.abs(s-q)<=curv)return d;return null}return null}
 function measure(data,sd,method,threshold,tol,curv){let n=0,accepted=0,correct=0,per={};for(let w of data){let a=per[w.family]??={n:0,accepted:0,correct:0};for(let p of w.pairs){let d=estimate(p.y,sd,method,threshold,tol,curv);n++;a.n++;if(d!==null){accepted++;a.accepted++;if(d===p.d){correct++;a.correct++}}}}return {n,accepted,correct,coverage:accepted/n,accuracy:accepted?correct/accepted:null,per}}
 // Freeze settings on development worlds, targeting >=95% accepted accuracy and maximizing coverage.
 const dev=worlds(1601,40,true),configs=[];
 for(let sd of noiseLevels){let data=observe(dev,sd);for(let method of ["slope","extrapolated"]){let best=null;for(let threshold of [3,5,10,20,40])for(let tol of [.1,.2,.3,.45,.5])for(let curv of method==="slope"?[Infinity]:[.25,.5,1,2,Infinity]){let m=measure(data,sd,method,threshold,tol,curv);if(m.accepted>=20&&m.accuracy>=.95&&(!best||m.coverage>best.dev.coverage||(m.coverage===best.dev.coverage&&m.accuracy>best.dev.accuracy)))best={sd,method,threshold,tol,curv:Number.isFinite(curv)?curv:null,dev:m}}configs.push(best??{sd,method,unavailable:true})}}
 const test=worlds(1701,80,true),results=configs.map(c=>c.unavailable?c:{...c,test:measure(observe(test,c.sd),c.sd,c.method,c.threshold,c.tol,c.curv??Infinity)});
 // Conservative inversion: q bounds the exit rate, wmin bounds every edge weight.
 // Conditional on all observation errors being inside +/-6 sigma, every true d remains feasible.
 const q=7*1.3*1.2, wmin=.7*.8, maxDistance=N-1;
 function certify(y,sd){let e=6*sd+1e-13,lo=y.map(v=>Math.max(0,v-e)),hi=y.map(v=>Math.min(1,v+e)),possible=[];
  for(let d=1;d<=maxDistance;d++){let ok=true;for(let k=0;k<times.length&&ok;k++){let t=times[k],low=Math.exp(-q*t),term=Math.exp(-q*t);for(let j=1;j<=d;j++){low*=wmin*t/j;term*=q*t/j}let tail=term;for(let j=d+1;j<=180;j++){term*=q*t/j;tail+=term;if(term<1e-25)break}if(hi[k]+1e-14<low||lo[k]-1e-14>tail)ok=false;
   for(let l=k+1;l<times.length&&ok;l++){let ratio=Math.exp(-q*(times[l]-t))*(times[l]/t)**d;if(lo[k]*ratio>hi[l]+1e-13)ok=false}}
   if(ok)possible.push(d)}
  return possible;
 }
 let certificates=noiseLevels.map(sd=>{let data=observe(test,sd),n=0,single=0,correct=0,excluded=0,empty=0,width=0,per={};for(let w of data){let a=per[w.family]??={n:0,single:0,correct:0,excluded:0};for(let p of w.pairs){let c=certify(p.y,sd);n++;a.n++;width+=c.length;if(!c.includes(p.d)){excluded++;a.excluded++}if(c.length===0)empty++;if(c.length===1){single++;a.single++;if(c[0]===p.d){correct++;a.correct++}}}}return {sd,n,single,correct,excluded,empty,meanCandidates:width/n,coverage:single/n,accuracy:single?correct/single:null,per}});
 if(maxSolverDiff>1e-9||maxReciprocity>1e-12)throw Error("solver cross-check failed "+maxSolverDiff);
 return {certificates,nodes:N,edges:63,observablePorts:8,times,noiseLevels,families,developmentWorlds:40,testWorlds:80,results,maxSolverDiff,maxReciprocity,gate:{accuracy:.95,coverage:.5}};
}

console.log(JSON.stringify(run(),null,2));
