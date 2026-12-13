// HOLOS diagnostic sensing pilot; standalone simulated resistor network. Run with Node.js.
function run(){
 const N=29,ports=[8,11,14,17,20,23,26,28],noiseLevels=[.0001,.0005,.002],budgets=[8,16,36];
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 function graph(){let a=Array.from({length:N},()=>new Set());let edge=(i,j)=>{a[i].add(j);a[j].add(i)};for(let i=0;i<7;i++){edge(0,i+1);edge(i+1,1+(i+1)%7);[8+((i+6)%7)*3+2,8+i*3,9+i*3,10+i*3].forEach(j=>edge(i+1,j))}for(let i=0;i<21;i++)edge(8+i,8+(i+1)%21);return a}
 const edges=g=>g.flatMap((a,i)=>[...a].filter(j=>i<j).map(j=>[i,j])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function rewire(g,r){let a=g.map(s=>new Set(s));for(let k=0;k<1500;k++){let es=edges(a),[i,j]=es[Math.floor(r()*es.length)],[u,v]=es[Math.floor(r()*es.length)];if(r()<.5)[u,v]=[v,u];if(new Set([i,j,u,v]).size!==4||a[i].has(v)||a[u].has(j))continue;a[i].delete(j);a[j].delete(i);a[u].delete(v);a[v].delete(u);a[i].add(v);a[v].add(i);a[u].add(j);a[j].add(u)}let seen=new Set([0]),q=[0];while(q.length)for(let j of a[q.pop()])if(!seen.has(j)){seen.add(j);q.push(j)}if(seen.size!==N||a.some((s,i)=>s.size!==g[i].size))throw Error("invalid control");return a}
 function inverse(A){let M=A.map((row,i)=>[...row,...Array.from({length:N},(_,j)=>+(i===j))]);for(let k=0;k<N;k++){let p=k;for(let i=k+1;i<N;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;[M[k],M[p]]=[M[p],M[k]];let z=M[k][k];if(Math.abs(z)<1e-12)throw Error("singular");for(let j=k;j<2*N;j++)M[k][j]/=z;for(let i=0;i<N;i++)if(i!==k){let z=M[i][k];for(let j=k;j<2*N;j++)M[i][j]-=z*M[k][j]}}return M.map(x=>x.slice(N))}
 function matrix(es,w){let A=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>i===j?.2:0));es.forEach(([i,j],k)=>{let a=w[k];A[i][i]+=a;A[j][j]+=a;A[i][j]-=a;A[j][i]-=a});return A}
 const channels=ports.flatMap((p,i)=>ports.slice(i).map(q=>[p,q]));
 function fingerprints(G,es){return es.map(([i,j])=>{let v=G.map(x=>x[i]-x[j]);return {r:v[i]-v[j],f:channels.map(([p,q])=>v[p]*v[q])}})}
 function response(fp,delta){return fp.f.map(x=>x*delta/(1-delta*fp.r))}
 function choose(fps){let rows=fps.map(f=>response(f,.5)),m=channels.length,mu=Array.from({length:m},(_,j)=>rows.reduce((s,r)=>s+r[j],0)/rows.length),cov=Array.from({length:m},(_,i)=>Array.from({length:m},(_,j)=>rows.reduce((s,r)=>s+(r[i]-mu[i])*(r[j]-mu[j]),0)/rows.length+(i===j?1e-8:0))),out=[];for(let k=0;k<m;k++){let p=-1;for(let i=0;i<m;i++)if(!out.includes(i)&&(p<0||cov[i][i]>cov[p][p]))p=i;out.push(p);let diag=cov[p][p],col=cov.map(r=>r[p]);for(let i=0;i<m;i++)for(let j=0;j<m;j++)cov[i][j]-=col[i]*col[j]/diag}return out}
 function classify(fps,y,idx){let best=-1,err=Infinity;for(let k=0;k<fps.length;k++){let f=fps[k],dot=0,norm=0;for(let j of idx){dot+=f.f[j]*y[j];norm+=f.f[j]**2}let s=dot/Math.max(norm,1e-30),lo=.2/(1-.2*f.r),hi=.8/(1-.8*f.r);s=Math.max(lo,Math.min(hi,s));let e=idx.reduce((z,j)=>z+(y[j]-s*f.f[j])**2,0);if(e<err){err=e;best=k}}return best}
 let records=[];
 for(let seed of [811,812,813,814,815,816]){
  let base=graph(),rw=rewire(base,rng(seed)),r=rng(seed+1000),tests=Array.from({length:300},()=>({edge:Math.floor(r()*63),drop:.2+.6*r(),noise:channels.map(()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r()))})),order=channels.map((_,i)=>i);for(let i=order.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  for(let [name,g] of [["hyperbolic",base],["rewired",rw]]){
   let es=edges(g),w=es.map(()=>1),A=matrix(es,w),G=inverse(A),fp=fingerprints(G,es),sel=choose(fp);
   if(es.length!==63)throw Error("edge budget");
   let check=tests[0],faultW=w.slice();faultW[check.edge]-=check.drop;let GF=inverse(matrix(es,faultW)),pred=response(fp[check.edge],check.drop),maxError=Math.max(...channels.map(([i,j],k)=>Math.abs(GF[i][j]-G[i][j]-pred[k])));if(maxError>1e-10)throw Error("rank one check");
   let driftR=rng(seed+2000),dw=w.map(()=>1+.02*(2*driftR()-1)),GD=inverse(matrix(es,dw)),dfp=fingerprints(GD,es),offset=channels.map(([i,j])=>GD[i][j]-G[i][j]);
   let row={seed,name,selected:sel,random:order,maxError,results:{}};
   for(let noise of noiseLevels){let result={};for(let budget of budgets){let counts={selected:0,random:0,driftSelected:0,calibratedSelected:0},s=sel.slice(0,budget),q=order.slice(0,budget);for(let t of tests){let y=response(fp[t.edge],t.drop).map((x,j)=>x+noise*t.noise[j]),d=response(dfp[t.edge],t.drop*dw[t.edge]).map((x,j)=>x+noise*t.noise[j]);counts.selected+=+(classify(fp,y,s)===t.edge);counts.random+=+(classify(fp,y,q)===t.edge);counts.driftSelected+=+(classify(fp,d.map((x,j)=>x+offset[j]),s)===t.edge);counts.calibratedSelected+=+(classify(fp,d,s)===t.edge)}result[budget]=Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v/tests.length]))}row.results[noise]=result}records.push(row)
  }
 }
 let summary={};for(let name of ["hyperbolic","rewired"]){summary[name]={};for(let noise of noiseLevels){summary[name][noise]={};for(let b of budgets){let a=records.filter(r=>r.name===name).map(r=>r.results[noise][b]);summary[name][noise][b]=Object.fromEntries(Object.keys(a[0]).map(k=>[k,a.reduce((s,x)=>s+x[k],0)/a.length]))}}}
 return {nodes:N,edges:63,ports,channels,noiseLevels,budgets,testsPerSeed:300,summary,records}
}
console.log(JSON.stringify(run(),null,2));
