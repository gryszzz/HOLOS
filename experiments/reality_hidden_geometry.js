// REALITY 007: exact boundary equivalence despite different hidden topology.
function run(){
 const n=20,obs=8,m=n-obs,dt=.001,times=[.01,.05,.1,.2,.5,1,2,4];
 function graph(kind){let a=Array.from({length:n},()=>new Set()),edge=(i,j)=>{a[i].add(j);a[j].add(i)};for(let i=0;i<obs;i++)edge(i,(i+1)%obs);for(let i=obs;i<n;i++){edge(0,i);edge(4,i)}
 let k=kind==="cycle"?12:kind==="triangles"?3:6;for(let i=0;i<m;i++)edge(obs+i,obs+Math.floor(i/k)*k+(i%k+1)%k);return a.map(s=>[...s].sort((a,b)=>a-b))}
 function mat(a){return a.map((row,i)=>Array.from({length:n},(_,j)=>i===j?row.length:row.includes(j)?-1:0))}
 function heat(a,p,t){let q=Math.max(...a.map(x=>x.length)),x=Array(n).fill(0);x[p]=1;let w=Math.exp(-q*t),out=x.map(z=>w*z);for(let k=1;k<=250;k++){x=x.map((z,i)=>z+a[i].reduce((s,j)=>s+x[j]-z,0)/q);w*=q*t/k;for(let i=0;i<n;i++)out[i]+=w*x[i];if(k>q*t+20&&w<1e-18)break}if(Math.abs(out.reduce((s,x)=>s+x,0)-1)>1e-12)throw Error("mass");return out}
 function summary(a){let triangles=0,hiddenTriangles=0;for(let i=0;i<n;i++)for(let j of a[i])if(j>i)for(let k of a[j])if(k>j&&a[i].includes(k)){triangles++;if(i>=obs)hiddenTriangles++}return {edges:a.reduce((s,r)=>s+r.length,0)/2,degrees:a.map(r=>r.length),triangles,hiddenTriangles,heatTrace:times.map(t=>a.reduce((s,_,i)=>s+heat(a,i,t)[i],0))}}
 const names=["cycle","two-cycles","triangles"],graphs=names.map(graph),summaries=graphs.map(summary),Ls=graphs.map(mat);
 // S maps quotient coordinates to cell-constant full state. L S = S Q.
 const cells=Array.from({length:obs},(_,i)=>[i]).concat([Array.from({length:m},(_,i)=>obs+i)]),id=Array.from({length:n},(_,i)=>i<obs?i:obs);
 function quotient(L){return cells.map(c=>cells.map(d=>d.reduce((s,j)=>s+L[c[0]][j],0)))}
 const Q=quotient(Ls[0]);let intertwining=0;
 for(let L of Ls)for(let i=0;i<n;i++)for(let j=0;j<cells.length;j++)intertwining=Math.max(intertwining,Math.abs(cells[j].reduce((s,k)=>s+L[i][k],0)-Q[id[i]][j]));
 if(intertwining!==0||summaries.some(s=>s.edges!==summaries[0].edges||s.degrees.some((v,i)=>v!==summaries[0].degrees[i])))throw Error("equitable-partition check");
 let maxBoundaryDifference=0,maxHiddenDifference=0,maxTraceDifference=0;
 const pairs=[];
 for(let k=1;k<graphs.length;k++){let bd=0,hd=0;for(let t of times){for(let p=0;p<obs;p++){let a=heat(graphs[0],p,t),b=heat(graphs[k],p,t);for(let i=0;i<obs;i++)bd=Math.max(bd,Math.abs(a[i]-b[i]))}let a=heat(graphs[0],obs,t),b=heat(graphs[k],obs,t);for(let i=obs;i<n;i++)hd=Math.max(hd,Math.abs(a[i]-b[i]));}
 maxBoundaryDifference=Math.max(maxBoundaryDifference,bd);maxHiddenDifference=Math.max(maxHiddenDifference,hd);let tr=Math.max(...summaries[0].heatTrace.map((v,i)=>Math.abs(v-summaries[k].heatTrace[i])));maxTraceDifference=Math.max(maxTraceDifference,tr);pairs.push({reference:names[0],other:names[k],maxBoundaryDifference:bd,maxHiddenImpulseDifference:hd,maxHeatTraceDifference:tr})}
 if(maxBoundaryDifference>1e-12||maxTraceDifference<1e-4)throw Error("equivalence contrast");
 // Independent direct RK4 check for one arbitrary observed impulse.
 function rk(a,p){let x=Array(n).fill(0);x[p]=1;let f=v=>v.map((z,i)=>a[i].reduce((s,j)=>s+v[j]-z,0)),add=(x,k,s)=>x.map((v,i)=>v+s*k[i]);for(let i=0;i<1000;i++){let k1=f(x),k2=f(add(x,k1,dt/2)),k3=f(add(x,k2,dt/2)),k4=f(add(x,k3,dt));x=x.map((v,j)=>v+dt*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6)}return x}
 let solverDiff=0;for(let a of graphs){let x=rk(a,3),y=heat(a,3,1);solverDiff=Math.max(solverDiff,...x.map((z,i)=>Math.abs(z-y[i])))}if(solverDiff>1e-9)throw Error("solver");
 return {nodes:n,observableNodes:obs,hiddenNodes:m,times,graphs:names.map((name,i)=>({name,...summaries[i]})),quotient:Q,intertwiningResidual:intertwining,pairs,maxBoundaryDifference,maxHiddenDifference,maxTraceDifference,solverDiff};
}
console.log(JSON.stringify(run(),null,2));
