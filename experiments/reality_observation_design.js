// REALITY 006: equal-budget observation design for inferred geometry.
function run(){
 const N=29,times=[.005,.01,.015,.02,.03,.04,.06,.08,.12,.16,.24,.32,.48,.64],noiseLevels=[1e-6,1e-4,1e-3],families=["hyperbolic","rewired","ring","planar-mesh"];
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
 function worlds(seed,count,verify){let r=rng(seed),out=[];for(let k=0;k<count;k++){let f=families[k%4],g=graph(f,r),a=weighted(g,r),ports=Array.from({length:21},(_,i)=>i+8);for(let i=ports.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[ports[i],ports[j]]=[ports[j],ports[i]]}ports=ports.slice(0,8);let H=ports.map(p=>kernels(a,p)),D=ports.map(p=>distance(g,p)),pairs=[];if(verify&&k<4){let h=rk4(a,ports[0]);for(let t=0;t<times.length;t++)for(let i=0;i<N;i++)maxSolverDiff=Math.max(maxSolverDiff,Math.abs(h[t][i]-H[0][t][i]))}for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){let signal=times.map((_,t)=>H[i][t][ports[j]]);for(let t=0;t<times.length;t++)maxReciprocity=Math.max(maxReciprocity,Math.abs(signal[t]-H[j][t][ports[i]]));pairs.push({d:D[i][ports[j]],signal,noise:times.map(()=>Array.from({length:14},()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r())))})}out.push({family:f,pairs})}return out}

 const q=7*1.3*1.2,wmin=.7*.8;
 const schedules=[
 {name:"baseline",counts:[0,2,0,2,0,2,0,2,0,2,0,2,0,2]},
 {name:"dense",counts:Array(14).fill(1)},
 {name:"early",counts:[2,2,2,2,2,2,2,0,0,0,0,0,0,0]},
 {name:"middle",counts:[0,0,0,0,2,2,2,2,2,2,2,0,0,0]},
 {name:"late",counts:[0,0,0,0,0,0,0,2,2,2,2,2,2,2]},
 {name:"focused",counts:[0,1,0,1,0,1,0,2,0,3,0,3,0,3]},
 {name:"wide",counts:[2,0,0,2,0,0,2,0,2,0,2,0,2,2]}
 ];
 for(const a of schedules)if(a.counts.reduce((s,x)=>s+x,0)!==14)throw Error("budget mismatch");
 // Precompute necessary conditions for each distance and available time.
 const table=Array.from({length:N},(_,d)=>times.map(t=>{let low=Math.exp(-q*t),term=low;for(let k=1;k<=d;k++){low*=wmin*t/k;term*=q*t/k}let upper=term;for(let k=d+1;k<=180;k++){term*=q*t/k;upper+=term;if(term<1e-25)break}return [low,upper]}));
 const ratios=Array.from({length:N},(_,d)=>times.map(t=>times.map(u=>Math.exp(-q*(u-t))*(u/t)**d)));
 function certify(p,sd,counts){let obs=[];for(let i=0;i<times.length;i++)if(counts[i]){let n=counts[i],y=p.signal[i]+sd*p.noise[i].slice(0,n).reduce((a,b)=>a+b,0)/n,e=6*sd/Math.sqrt(n)+1e-13;obs.push({i,lo:Math.max(0,y-e),hi:Math.min(1,y+e)})}let c=[];for(let d=1;d<N;d++){let ok=true;for(let i=0;i<obs.length&&ok;i++){let a=obs[i],[l,u]=table[d][a.i];if(a.hi+1e-14<l||a.lo-1e-14>u)ok=false;for(let j=i+1;j<obs.length&&ok;j++){let b=obs[j];if(a.lo*ratios[d][a.i][b.i]>b.hi+1e-13)ok=false}}if(ok)c.push(d)}return c}
 function evaluate(worlds,sd,counts){let out={worlds:worlds.length,pairs:0,single:0,excluded:0,quadruples:0,quadExact:0,quadExcluded:0,globalExact:0,globalExcluded:0,globalWidth:0,quadWidth:0,pairWidth:0,perWorld:[]};for(let w of worlds){let D=Array.from({length:8},()=>Array(8).fill(0)),L=D.map(a=>a.slice()),U=D.map(a=>a.slice()),k=0;for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){let p=w.pairs[k++],c=certify(p,sd,counts);if(!c.length)throw Error("empty feasible set");out.excluded+=+!c.includes(p.d);D[i][j]=D[j][i]=p.d;L[i][j]=L[j][i]=Math.min(...c);U[i][j]=U[j][i]=Math.max(...c)}
 for(let repeat=0;repeat<8;repeat++){for(let k=0;k<8;k++)for(let i=0;i<8;i++)for(let j=0;j<8;j++){U[i][j]=Math.min(U[i][j],U[i][k]+U[k][j]);L[i][j]=Math.max(L[i][j],L[i][k]-U[k][j],L[k][j]-U[i][k])}}
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){if(L[i][j]>D[i][j]||U[i][j]<D[i][j])throw Error("distance truth excluded after closure");out.pairs++;out.single+=+(L[i][j]===U[i][j]);out.pairWidth+=U[i][j]-L[i][j]}
 let mx=[0,0,0];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)for(let k=j+1;k<8;k++)for(let l=k+1;l<8;l++){let sums=M=>[M[i][j]+M[k][l],M[i][k]+M[j][l],M[i][l]+M[j][k]].sort((a,b)=>b-a),d=sums(D),lo=sums(L),hi=sums(U),truth=(d[0]-d[1])/2,lower=Math.max(0,(lo[0]-hi[1])/2),upper=(hi[0]-lo[1])/2;out.quadruples++;out.quadExact+=+(lower===upper);out.quadExcluded+=+(truth<lower||truth>upper);out.quadWidth+=upper-lower;mx[0]=Math.max(mx[0],truth);mx[1]=Math.max(mx[1],lower);mx[2]=Math.max(mx[2],upper)}out.globalExact+=+(mx[1]===mx[2]);out.globalExcluded+=+(mx[0]<mx[1]||mx[0]>mx[2]);out.globalWidth+=mx[2]-mx[1];out.perWorld.push({family:w.family,truth:mx[0],lower:mx[1],upper:mx[2]})}
 return {...out,meanGlobalWidth:out.globalWidth/out.worlds,meanQuadWidth:out.quadWidth/out.quadruples,meanPairWidth:out.pairWidth/out.pairs}}
 const dev=worlds(2101,40,true),test=worlds(2201,80,true);
 const records=noiseLevels.map(sd=>{let development=schedules.map(a=>({name:a.name,...evaluate(dev,sd,a.counts)}));let selected=development.slice().sort((a,b)=>a.meanGlobalWidth-b.meanGlobalWidth||a.meanQuadWidth-b.meanQuadWidth||a.meanPairWidth-b.meanPairWidth)[0].name;let baseline=evaluate(test,sd,schedules[0].counts),optimized=evaluate(test,sd,schedules.find(a=>a.name===selected).counts);return {sd,selected,development,baseline,optimized}});
 if(maxSolverDiff>1e-9||maxReciprocity>1e-12)throw Error("solver check");
 return {nodes:N,edges:63,observablePorts:8,times,schedules,budgetPerPair:14,developmentWorlds:40,testWorlds:80,developmentSeed:2101,testSeed:2201,records,maxSolverDiff,maxReciprocity};
}

console.log(JSON.stringify(run(),null,2));
