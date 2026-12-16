"use strict";
function experiment(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 function* subsets(n,r,start=0,a=[]){if(r===0){yield a;return}for(let i=start;i<=n-r;i++)yield* subsets(n,r-1,i+1,[...a,i])}
 const pairs=n=>[...subsets(n,2)];
 function det(M){const a=M.map(r=>r.slice());let p=1n,sign=1n;for(let k=0;k<a.length-1;k++){let j=k;while(j<a.length&&a[j][k]===0n)j++;if(j===a.length)return 0n;if(j!==k){[a[j],a[k]]=[a[k],a[j]];sign=-sign}const v=a[k][k];for(let i=k+1;i<a.length;i++){for(let j=k+1;j<a.length;j++){const t=a[i][j]*v-a[i][k]*a[k][j];assert(t%p===0n,"Bareiss exact division");a[i][j]=t/p}a[i][k]=0n}p=v}return sign*(a.length?a.at(-1).at(-1):1n)}
 function matrix(n,f){return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i!==j&&f(i,j)?1:0))}
 const rook=matrix(16,(i,j)=>Math.floor(i/4)===Math.floor(j/4)||i%4===j%4);
 const shr=matrix(16,(i,j)=>["1,0","3,0","0,1","0,3","1,1","3,3"].includes(String([(Math.floor(i/4)-Math.floor(j/4)+4)%4,(i%4-j%4+4)%4])));
 const V=pairs(8),tri=matrix(28,(i,j)=>V[i].some(v=>V[j].includes(v)));
 const cycle=n=>Array.from({length:n},(_,i)=>[i,(i+1)%n].sort((a,b)=>a-b));
 const switcher=edges=>{const S=new Set(edges.map(e=>String([...e].sort((a,b)=>a-b))));return matrix(28,(i,j)=>Boolean(tri[i][j])!==(S.has(String(V[i]))!==S.has(String(V[j]))))};
 const families=[{params:[16,6,2,2],eigenvalues:[[6,1],[2,6],[-2,9]],fullMax:4,edgeMax:4,graphs:[["rook",rook],["shrikhande",shr]]},{params:[28,12,6,4],eigenvalues:[[12,1],[4,7],[-2,20]],fullMax:5,edgeMax:6,graphs:[["triangular_T8",tri],["chang_matching",switcher([[0,1],[2,3],[4,5],[6,7]])],["chang_C8",switcher(cycle(8))],["chang_C3_C5",switcher([[0,1],[1,2],[0,2],[3,4],[4,5],[5,6],[6,7],[3,7]])]]}];
 const inc=(m,k)=>m.set(k,(m.get(k)||0)+1),ordered=m=>[...m].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const output=[];
 for(const F of families){
  const [n,k,lam,mu]=F.params,cache=new Map(),binom=(n,r)=>{let v=1;for(let i=1;i<=r;i++)v=v*(n-i+1)/i;return v};
  function sig(r,mask){const id=r+"|"+mask;if(cache.has(id))return cache.get(id);const G=Array.from({length:r},()=>Array(r).fill(0));pairs(r).forEach(([i,j],b)=>G[i][j]=G[j][i]=(mask>>b)&1);
   const values=[];for(let x=k+1;x<=k+2*r+1;x++){const a=BigInt((x-k)*(x-(lam-mu))),b=BigInt(x-k),c=BigInt(mu);values.push(det(G.map((row,i)=>row.map((v,j)=>(i===j?a:0n)+b*BigInt(v)+c))).toString())}const key=values.join(",");cache.set(id,key);return key}
  const records=[];
  for(const [id,A] of F.graphs){
   for(let i=0;i<n;i++){assert(A[i].reduce((a,b)=>a+b,0)===k,"degree");for(let j=0;j<n;j++){assert(A[i][j]===A[j][i],"symmetry");const common=A[i].reduce((s,v,h)=>s+v*A[j][h],0);assert(common===(i===j?k:A[i][j]?lam:mu),"SRG identity")}}
   const hist=[];
   for(let r=1;r<=F.edgeMax;r++){const full=new Map(),edges=new Map(),P=pairs(r);let count=0;
    for(const S of subsets(n,r)){let e=0,mask=0;for(let b=0;b<P.length;b++){const [i,j]=P[b],v=A[S[i]][S[j]];e+=v;mask|=v<<b}inc(edges,String(n*k/2-r*k+e));if(r<=F.fullMax)inc(full,sig(r,mask));count++}
    assert(count===binom(n,r),"subset count");hist.push({removed:r,subsets:count,remaining_edge_histogram:ordered(edges),full_spectral_deck_histogram:r<=F.fullMax?ordered(full):null});
    // Independently test Jacobi at the first and last deletion subset and two distinct x.
    if(r<=F.fullMax)for(const S of [Array.from({length:r},(_,i)=>i),Array.from({length:r},(_,i)=>n-r+i)])for(const x of [k+1,k+2]){
     const keep=Array.from({length:n},(_,i)=>i).filter(i=>!S.includes(i)),a=BigInt((x-k)*(x-(lam-mu))),b=BigInt(x-k),c=BigInt(mu),d=BigInt(x-k)*BigInt(x*x-(lam-mu)*x-(k-mu));
     const parent=F.eigenvalues.reduce((p,[v,m])=>p*BigInt(x-v)**BigInt(m),1n),direct=det(keep.map(i=>keep.map(j=>BigInt((i===j?x:0)-A[i][j])))),minor=det(S.map(i=>S.map(j=>(i===j?a:0n)+b*BigInt(A[i][j])+c)));
     assert(direct*d**BigInt(r)===parent*minor,"Jacobi direct determinant check");
    }
   }
   records.push({id,edges:pairs(n).filter(([i,j])=>A[i][j]),decks:hist})
  }
  const comparisons=[];for(const [i,j] of pairs(records.length)){const a=records[i],b=records[j],checks=a.decks.map((d,h)=>({removed:d.removed,edge_equal:JSON.stringify(d.remaining_edge_histogram)===JSON.stringify(b.decks[h].remaining_edge_histogram),full_equal:d.full_spectral_deck_histogram===null?null:JSON.stringify(d.full_spectral_deck_histogram)===JSON.stringify(b.decks[h].full_spectral_deck_histogram)}));
   const first=checks.find(c=>!c.edge_equal||c.full_equal===false);comparisons.push({pair:[a.id,b.id],checks,first_separation:first?.removed??null,minimum_certified:!!first&&checks.filter(c=>c.removed<first.removed).every(c=>c.full_equal===true)})}
  output.push({parameters:F.params,eigenvalues:F.eigenvalues,records,comparisons})
 }
 return {schema:"holos.spectral_intervention.v1",scope:"exhaustive unlabeled deletion-spectrum multisets for six known SRG constructions; exact integers; no hidden samples, no novelty claim",full_deck_signature:"det of (x-k)(x-(lambda-mu)) I + (x-k) A[S] + mu J at 2r+1 consecutive integer x>k; Jacobi and polynomial interpolation certify exact equality",families:output}
}
if(require.main===module)console.log(JSON.stringify(experiment(),null,2));
module.exports={experiment};
