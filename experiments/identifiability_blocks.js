// IDENTIFIABILITY 001: finite-family geometric bounds with heterogeneous hidden blocks.
function run(){
 // All quantities normalized. Hidden induced graph consists of eight equal blocks,
 // each either a periodic degree-four ring or a square torus; hub connects all sites.
 const blocks=8,m=32,n=m*m,total=blocks*n,g=1/total,T=16;
 const lambda=[Array.from({length:n},(_,k)=>4-2*Math.cos(2*Math.PI*k/n)-2*Math.cos(4*Math.PI*k/n)),
 Array.from({length:n},(_,k)=>4-2*Math.cos(2*Math.PI*(k%m)/m)-2*Math.cos(2*Math.PI*Math.floor(k/m)/m))];
 const sum=x=>x.reduce((a,b)=>a+b,0);
 const spectral=lambda.map(a=>({p:sum(a.map(l=>Math.exp(-T*l)))/n,q:sum(a.map(l=>2*T*l*Math.exp(-T*l)))/n}));
 function dimension(k){return ((blocks-k)*spectral[0].q+k*spectral[1].q)/((blocks-k)*spectral[0].p+k*spectral[1].p)}
 const dims=Array.from({length:blocks+1},(_,k)=>dimension(k));
 function local(type,s){return s*((s+1)/(total*s*(s+1+g)) + sum(lambda[type].map(l=>1/(s+g+l)))/n-1/(total*(s+g)))}
 const frequencies=[.0001,.0003,.001,.003,.01,.03,.1,.3,1,3];
 const templates=frequencies.map(s=>({s,means:[local(0,s),local(1,s)]}));
 const best=templates.slice().sort((a,b)=>Math.abs(b.means[0]-b.means[1])-Math.abs(a.means[0]-a.means[1]))[0];
 const fixed=templates.find(x=>x.s===.1);
 const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+.5)/4294967296};
 function range(sets){let lo=sets.filter(s=>s.length===1&&s[0]===1).length,hi=sets.filter(s=>s.includes(1)).length;return [Math.min(...dims.slice(lo,hi+1)),Math.max(...dims.slice(lo,hi+1))]}
 // Oracle only provides bounded scalar response for a specified block and s. Known block membership.
 function oracle(mask,seed,err){let r=rng(seed);return (block,t)=>t.means[(mask>>block)&1]+err*(2*r()-1)}
 function investigate(read,err,policy,seed){
 let r=rng(seed),sets=Array.from({length:blocks},()=>[0,1]),visited=Array(blocks).fill(0),steps=[];
 for(let i=0;i<4;i++){
  // Active chooses an unresolved block with least previous visits and maximal separation.
  // Fixed uses four distinct blocks at s=.1; random samples with replacement at optimal s.
  let block=policy==="active"?Array.from({length:blocks},(_,b)=>b).sort((a,b)=>sets[b].length-sets[a].length||visited[a]-visited[b]||a-b)[0]:policy==="fixed"?i:Math.floor(r()*blocks);
  let t=policy==="fixed"?fixed:best,y=read(block,t);
  sets[block]=sets[block].filter(k=>Math.abs(t.means[k]-y)<=err+1e-12);
  if(!sets[block].length)throw Error("inconsistent bank");
  visited[block]++;
  let interval=range(sets);
  steps.push({block,s:t.s,y,interval,width:interval[1]-interval[0],resolved:sets.filter(x=>x.length===1).length});
 }
 return steps;
 }
 // Independently stamp and solve small explicit matrices, for three mixed assignments.
 function direct(mask,s){
 const b=3,m=4,n=m*m,N=b*n,g=1/N,M=Array.from({length:N+1},(_,i)=>Array.from({length:N+1},(_,j)=>i===j?s:0));
 function edge(i,j,w){M[i][i]+=w;M[j][j]+=w;M[i][j]-=w;M[j][i]-=w}
 for(let k=0;k<b;k++){let off=1+k*n;for(let i=0;i<n;i++){edge(0,off+i,g);if(mask>>k&1){edge(off+i,off+Math.floor(i/m)*m+(i+1)%m,1);edge(off+i,off+(i+m)%n,1)}else{edge(off+i,off+(i+1)%n,1);edge(off+i,off+(i+2)%n,1)}}}
 const results=[];
 for(let port of [0,1,1+n,1+2*n]){
 let A=M.map((r,i)=>[...r,+(i===port)]);
 for(let i=0;i<A.length;i++){let p=i;for(let j=i+1;j<A.length;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];let z=A[i][i];for(let j=i;j<=A.length;j++)A[i][j]/=z;for(let k=0;k<A.length;k++)if(k!==i){let f=A[k][i];for(let j=i;j<=A.length;j++)A[k][j]-=f*A[i][j]}}
 let value=s*A[port][A.length],expected;
 if(port===0)expected=(s+g)/(s+1+g);
 else{let type=(mask>>Math.floor((port-1)/n))&1;
 let l=Array.from({length:n},(_,k)=>type?4-2*Math.cos(2*Math.PI*(k%m)/m)-2*Math.cos(2*Math.PI*Math.floor(k/m)/m):4-2*Math.cos(2*Math.PI*k/n)-2*Math.cos(4*Math.PI*k/n));
 expected=s*((s+1)/(N*s*(s+1+g))+sum(l.map(x=>1/(s+g+x)))/n-1/(N*(s+g)))}
 results.push(Math.abs(value-expected));
 }
 return Math.max(...results)
 }
 let error=Math.max(...[0,3,7].flatMap(mask=>[.003,.1,1].map(s=>direct(mask,s))));
 if(error>1e-10)throw Error("matrix check "+error);
 const separation=Math.abs(best.means[0]-best.means[1]),fixedSep=Math.abs(fixed.means[0]-fixed.means[1]);
 let summary=[];
 for(let err of [separation*.1,separation*.4,separation*.75,separation*2]){
 for(let policy of ["active","fixed","random"]){
 let widths=[0,0,0,0],resolved=[0,0,0,0],coverage=0,example=null;
 for(let mask=0;mask<256;mask++){
 let truth=dims[mask.toString(2).split("1").length-1],steps=investigate(oracle(mask,Math.imul(62001+mask,2654435761)>>>0,err),err,policy,Math.imul(72001+mask,2246822519)>>>0);
 steps.forEach((v,i)=>{widths[i]+=v.width;resolved[i]+=v.resolved;if(v.interval[0]-1e-12<=truth&&truth<=v.interval[1]+1e-12)coverage++;});
 if(mask===85)example={mask,truth,steps};
 }
 if(coverage!==1024)throw Error("truth excluded");
 summary.push({err,policy,coverage,total:1024,meanWidths:widths.map(v=>v/256),meanResolved:resolved.map(v=>v/256),example});
 }}
 return {schema:"holos.identifiability.blocks.v1",blocks,n,total,T,g,spectral,dims,templates,best,fixed,separation,fixedSep,independentMatrixMaxError:error,summary};
}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports=run;
