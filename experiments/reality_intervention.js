// REALITY 008: distinguish hidden geometries through controlled symmetry-breaking interventions.
function run(){
 const n=20,obs=8,h=8,frequencies=[.1,.3,1,3,10],strengths=[0,.001,.003,.01,.03,.1,.3,1,3,10],names=["cycle","two-cycles","triangles"];
 function graph(kind){let a=Array.from({length:n},()=>new Set()),edge=(i,j)=>{a[i].add(j);a[j].add(i)};for(let i=0;i<obs;i++)edge(i,(i+1)%obs);for(let i=obs;i<n;i++){edge(0,i);edge(4,i)}let k=kind==="cycle"?12:kind==="two-cycles"?6:3;for(let i=0;i<n-obs;i++)edge(obs+i,obs+Math.floor(i/k)*k+(i%k+1)%k);return a}
 const Ls=names.map(k=>{let a=graph(k);return a.map((row,i)=>Array.from({length:n},(_,j)=>i===j?row.size:row.has(j)?-1:0))});
 function inv(A){let M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;[M[k],M[p]]=[M[p],M[k]];let z=M[k][k];if(Math.abs(z)<1e-14)throw Error("singular");for(let j=0;j<2*n;j++)M[k][j]/=z;for(let i=0;i<n;i++)if(i!==k){let v=M[i][k];for(let j=0;j<2*n;j++)M[i][j]-=v*M[k][j]}}return M.map(r=>r.slice(n))}
 const G=Ls.map(L=>frequencies.map(s=>inv(L.map((r,i)=>r.map((v,j)=>v+(i===j?s:0))))));
 const channels=Array.from({length:obs},(_,i)=>Array.from({length:obs-i},(_,j)=>[i,j+i])).flat();
 let maxDirectError=0,maxBaselineDifference=0,maxCommonCross=0;
 for(let f=0;f<frequencies.length;f++)for(let k=1;k<3;k++){for(let [i,j] of channels)maxBaselineDifference=Math.max(maxBaselineDifference,Math.abs(G[0][f][i][j]-G[k][f][i][j]));for(let i=0;i<obs;i++)maxCommonCross=Math.max(maxCommonCross,Math.abs(G[0][f][i][h]-G[k][f][i][h]))}
 function features(k,e,mode){return G[k].flatMap((g,f)=>{let A=Ls[k].map((r,i)=>r.map((v,j)=>v+(i===j?frequencies[f]+(mode==="uniform"&&i>=obs?e:mode==="local"&&i===h?e:mode==="observed"&&i===0?e:0):0)));let direct=inv(A);return channels.map(([i,j])=>{if(mode==="local"){let v=g[i][j]-e*g[i][h]*g[h][j]/(1+e*g[h][h]);maxDirectError=Math.max(maxDirectError,Math.abs(v-direct[i][j]));return v}return direct[i][j]})})}
 const records=strengths.map(e=>{let out={strength:e};for(let mode of ["uniform","observed","local"]){let a=names.map((_,k)=>features(k,e,mode));out[mode]={pairs:[ [0,1],[0,2],[1,2] ].map(([i,j])=>{let d=a[i].map((v,k)=>v-a[j][k]);return {worlds:[names[i],names[j]],max:Math.max(...d.map(Math.abs)),l2:Math.sqrt(d.reduce((s,v)=>s+v*v,0))}}),features:a}}return out});
 let scaling=[];for(let i=2;i<=4;i++){let a=records[i-1],b=records[i];scaling.push({from:a.strength,to:b.strength,exponents:b.local.pairs.map((p,k)=>Math.log(p.l2/a.local.pairs[k].l2)/Math.log(b.strength/a.strength))})}
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 let tests=[];for(let e of [.03,.3,3]){let rec=records.find(r=>r.strength===e);for(let sd of [1e-6,1e-5,1e-4]){let r=rng(3301),counts=Array(3).fill(0);for(let k=0;k<3;k++)for(let t=0;t<300;t++){let y=rec.local.features[k].map(x=>x+sd*Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r()));let err=rec.local.features.map(a=>a.reduce((s,v,i)=>s+(v-y[i])**2,0));let pred=err.indexOf(Math.min(...err));counts[k]+=+(pred===k)}tests.push({strength:e,sd,correct:counts,total:900,accuracy:counts.reduce((s,v)=>s+v,0)/900})}}
 if(maxDirectError>1e-11||maxBaselineDifference>1e-11||maxCommonCross>1e-11)throw Error("validation");
 return {n,obs,hidden:n-obs,perturbedNode:h,frequencies,channels:channels.length,records:records.map(r=>({strength:r.strength,...Object.fromEntries(["uniform","observed","local"].map(k=>[k,r[k].pairs]))})),scaling,tests,maxDirectError,maxBaselineDifference,maxCommonCross};
}
console.log(JSON.stringify(run(),null,2));
