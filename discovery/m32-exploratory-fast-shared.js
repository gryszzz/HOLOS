"use strict";
// Exploratory implementation only. Not an approved M3.2 replacement.
function fastShared(lib,offaxis) {
 const D=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j)D.push([i,j]);
 const grid=Array.from({length:17},(_,i)=>i-8).flatMap(x=>Array.from({length:17},(_,j)=>[x,j-8]));
 const prefix=[...Array.from({length:16},(_,i)=>[i-8,0]),...offaxis];
 const abs=x=>x<0n?-x:x,cmp=(a,b)=>a<b?-1:a>b?1:0;
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a};
 const R=(n,d=1n)=>{if(d===0n)throw Error("zero divisor");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]};
 const parse=a=>R(BigInt(a[0]),BigInt(a[1])),str=a=>a.map(String),fc=(a,b)=>cmp(a[0]*b[1],b[0]*a[1]),add=(a,b)=>R(a[0]*b[1]+a[1]*b[0],a[1]*b[1]);
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0n),sum=a=>a.reduce((s,v)=>s+v,0n);
 const features=u=>{const x=BigInt(u[0]),y=BigInt(u[1]),xp=[1n],yp=[1n];for(let k=1;k<=12;k++){xp.push(xp[k-1]*x);yp.push(yp[k-1]*y)}return D.map(([i,j])=>xp[i]*yp[j])};
 function det(M){let a=M.map(r=>r.slice()),p=1n,sign=1n,n=a.length;if(!n)return 1n;for(let k=0;k<n-1;k++){let j=k;while(j<n&&a[j][k]===0n)j++;if(j===n)return 0n;if(j!==k){[a[j],a[k]]=[a[k],a[j]];sign=-sign}const v=a[k][k];for(let i=k+1;i<n;i++){for(let j=k+1;j<n;j++){const t=a[i][j]*v-a[i][k]*a[k][j];if(t%p!==0n)throw Error("Bareiss division");a[i][j]=t/p}a[i][k]=0n}p=v}return sign*a[n-1][n-1]}
 function adj(G){return G.map((r,i)=>r.map((_,j)=>((i+j)%2?-1n:1n)*det(G.filter((_,k)=>k!==j).map(r=>r.filter((_,k)=>k!==i)))))}
 const gram=cols=>cols.map(a=>cols.map(b=>dot(a,b)));
 const table=new Map(grid.map(u=>[String(u),features(u)]));
 function choose(reads){
  if(reads.length<32||reads.length>=48)throw Error("read count");
  const used=new Set(reads.map(r=>String(r.u)));if(used.size!==reads.length||prefix.some((u,i)=>String(u)!==String(reads[i].u)))throw Error("invalid prefix");
  const n=BigInt(reads.length),obs=reads.map(r=>parse(r.z)),lcm=obs.reduce((s,z)=>s/gcd(s,z[1])*z[1],1n),z=obs.map(v=>v[0]*(lcm/v[1])),sz=sum(z);
  const X=D.map((_,j)=>reads.map(r=>table.get(String(r.u))[j]));
  const rank=X.map((x,j)=>{const sx=sum(x),v=n*dot(x,x)-sx*sx,c=n*dot(x,z)-sx*sz;return {j,v,c2:c*c}}).sort((a,b)=>a.v===0n?b.v===0n?a.j-b.j:1:b.v===0n?-1:cmp(b.c2*a.v,a.c2*b.v)||a.j-b.j);
  const F=[reads.map(()=>1n)],chosen=[];
  for(const r of rank){if(r.v===0n)continue;const g=gram([...F,X[r.j]]);if(det(g)>0n){F.push(X[r.j]);chosen.push(r.j)}if(chosen.length===6)break}
  const G=gram(F),den=det(G),H=adj(G);if(den<=0n)throw Error("nonpositive Gram");
  // Verify the integer adjugate identity; this also catches transpose/pivot errors.
  for(let i=0;i<G.length;i++)for(let j=0;j<G.length;j++)if(dot(G[i],H.map(r=>r[j]))!==(i===j?den:0n))throw Error("adjugate invariant");
  let best=null,bv=null;for(const u of grid)if(!used.has(String(u))){const row=table.get(String(u)),v=[1n,...chosen.map(j=>row[j])],s=dot(v,H.map(r=>dot(r,v)));if(bv===null||s>bv){best=u;bv=s}}
  return {u:best,chosen,score:R(bv,den).map(String)};
 }
 // Raw exact rationals need not be reduced before comparisons; only final endpoints are reduced.
 function scan(reads,B){const parsed=reads.map(r=>parse(r.z)),u=reads.map(r=>{const x=BigInt(r.u[0]),y=BigInt(r.u[1]);return {q:[x,y,x*x,x*y,y*y],s:{x,y,sum:x+y,difference:x-y}}});
  for(let id=0;id<lib.length;id++){B.model(reads.length,true);const l=lib[id],base=l.base.map(BigInt),k=BigInt(l.k);let low=null,high=null;
   for(let i=0;i<reads.length;i++){const a=u[i],q=dot(base,a.q);let pn=q,pd=1n;if(l.family!=="Q"){const s=a.s[l.direction],ss=s*s,v=k*s*(ss-1n);if(l.family==="R"){pd=1n+ss;pn=q*pd+v}else pn=q+(l.family==="C"?v:v*(ss-4n))}
    const [zn,zd]=parsed[i],res=[zn*pd-pn*zd,zd*pd];if(low===null||fc(res,low)<0)low=res;if(high===null||fc(res,high)>0)high=res;
   }
   const lo=R(high[0]*10n-high[1],high[1]*10n),hi=R(low[0]*10n+low[1],low[1]*10n);
   if(fc(lo,hi)<=0){const s=add(lo,hi);return {status:"COMMIT",scope:"declared_class_observational_equivalence",candidate:{kind:"g0",id},interval:[str(lo),str(hi)],intercept:str(R(s[0],2n*s[1]))}}
  }
  return null;
 }
 return {choose,scan,prefix,det,adj};
}
module.exports={fastShared};
