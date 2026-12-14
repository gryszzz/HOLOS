"use strict";
// Exact checker: floating reduction is used only to propose an integer basis.
function exactUniqueness(){
 const P=[[2,-4],[-7,4],[8,5],[-1,2],[-3,4],[4,6],[-3,-6],[2,8],[-1,8],[8,6],[-8,-6],[2,7],[-8,-7],[6,-8],[4,-5],[6,1]];
 const M=Array.from({length:13},(_,i)=>Array.from({length:12-i},(_,j)=>[i,j+1])).flat(), A=P.map(([x,y])=>M.map(([i,j])=>BigInt(x)**BigInt(i)*BigInt(y)**BigInt(j)));
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0n), norm=a=>dot(a,a),abs=x=>x<0n?-x:x,assert=(v,m)=>{if(!v)throw Error(m);};
 const cmp=(a,b)=>a<b?-1:a>b?1:0,sub=(a,b,q)=>a.map((v,i)=>v-q*b[i]);
 function nearest(a,b){if(b<0n){a=-a;b=-b;}let q=a/b,r=a%b;if(r<0n){q--;r+=b;}return q+(2n*r>b?1n:0n);}
 function reduce(B,delta=.99){
  const n=B.length,mu=Array.from({length:n},()=>new Float64Array(n)),D=new Float64Array(n),Q=[];
  for(let i=0;i<n;i++){const v=Float64Array.from(B[i],Number);for(let j=0;j<i;j++){let a=0;for(let k=0;k<v.length;k++)a+=v[k]*Q[j][k];mu[i][j]=a/D[j];for(let k=0;k<v.length;k++)v[k]-=mu[i][j]*Q[j][k];}D[i]=v.reduce((s,x)=>s+x*x,0);assert(D[i]>0&&Number.isFinite(D[i]),"floating GSO rank");mu[i][i]=1;Q.push(v);}
  let k=1,steps=0;while(k<n){assert(++steps<=300000,"reduction step cap");
   for(let j=k-1;j>=0;j--){let q=Math.round(mu[k][j]);assert(Number.isSafeInteger(q),"floating quotient");if(q){B[k]=sub(B[k],B[j],BigInt(q));for(let l=0;l<=j;l++)mu[k][l]-=q*mu[j][l];}}
   const a=mu[k][k-1],b=D[k]+a*a*D[k-1];if(b>=delta*D[k-1]){k++;continue;}
   assert(b>0&&Number.isFinite(b),"floating GSO update");const u=D[k-1],v=D[k],na=a*u/b;[B[k-1],B[k]]=[B[k],B[k-1]];for(let j=0;j<k-1;j++)[mu[k-1][j],mu[k][j]]=[mu[k][j],mu[k-1][j]];
   D[k-1]=b;D[k]=u*v/b;mu[k][k-1]=na;for(let j=k+1;j<n;j++){const z=mu[j][k];mu[j][k]=mu[j][k-1]-a*z;mu[j][k-1]=z+na*mu[j][k];}k=Math.max(k-1,1);
  }return steps;
 }
 function generate(){let B=M.map((_,i)=>M.map((_,j)=>i===j?1n:0n)),C=[],stages=[];
  for(const row of A){let vals=B.map(b=>dot(row,b));while(true){let nz=vals.map((v,i)=>v?i:-1).filter(i=>i>=0);if(!nz.length)break;nz.sort((i,j)=>cmp(abs(vals[i]),abs(vals[j]))||cmp(norm(B[i]),norm(B[j])));const k=nz[0];if(nz.length===1){C.push(B.splice(k,1)[0]);break;}for(const j of nz.slice(1)){const q=nearest(vals[j],vals[k]);if(q){B[j]=sub(B[j],B[k],q);vals[j]-=q*vals[k];}}}
   B.sort((a,b)=>cmp(norm(a),norm(b)));for(let j=0;j<B.length;j++)for(let i=0;i<j;i++){const q=nearest(dot(B[j],B[i]),norm(B[i]));if(q)B[j]=sub(B[j],B[i],q);}
   const steps=reduce(B);stages.push({dimension:B.length,steps,minRowNorm:String(B.map(norm).reduce((a,b)=>a<b?a:b))});
  }return {basis:B.map(b=>b.map(String)),complement:C.map(b=>b.map(String)),stages};
 }
 function det(A){const B=A.map(r=>r.slice());let p=1n,sign=1n,n=B.length;for(let k=0;k<n-1;k++){let i=k;while(i<n&&!B[i][k])i++;if(i===n)return 0n;if(i!==k){[B[i],B[k]]=[B[k],B[i]];sign=-sign;}let v=B[k][k];for(let i=k+1;i<n;i++){for(let j=k+1;j<n;j++){let x=B[i][j]*v-B[i][k]*B[k][j];assert(x%p===0n,"det division");B[i][j]=x/p;}B[i][k]=0n;}p=v;}return sign*B[n-1][n-1];}
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;};
 function F(a,b=1n){assert(b!==0n,"denominator");if(b<0n){a=-a;b=-b;}let g=gcd(a,b);return [a/g,b/g];}
 const add=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]),div=(a,b)=>F(a[0]*b[1],a[1]*b[0]),fcmp=(a,b)=>cmp(a[0]*b[1],b[0]*a[1]);
 const floor=(a,b)=>{assert(b>0n,"floor divisor");let q=a/b;return a%b<0n?q-1n:q;};const isqrt=x=>{assert(x>=0n,"sqrt");if(x<2n)return x;let a=1n<<BigInt(Math.ceil(x.toString(2).length/2));while(true){let b=(a+x/a)/2n;if(b>=a)return a;a=b;}};
 function verify(w,bound=1034n){const B=w.basis.map(r=>r.map(BigInt)),C=w.complement.map(r=>r.map(BigInt)),n=B.length;assert(n===62&&C.length===16&&[...B,...C].every(r=>r.length===78),"dimensions");assert(abs(det([...B,...C]))===1n,"not unimodular");for(const b of B)for(const r of A)assert(dot(b,r)===0n,"not exact kernel");const minor=A.map(r=>C.map(b=>dot(r,b)));assert(det(minor)!==0n,"rank deficiency");
  const G=B.map(b=>B.map(c=>dot(b,c))),D=[],mu=Array.from({length:n},()=>Array.from({length:n},()=>F(0n)));let p=1n;for(let k=0;k<n;k++){const v=G[k][k];assert(v>0n,"nonpositive Gram");D.push(F(v,p));for(let i=k+1;i<n;i++)mu[i][k]=F(G[i][k],v);for(let i=k+1;i<n;i++)for(let j=k+1;j<n;j++){const x=G[i][j]*v-G[i][k]*G[k][j];assert(x%p===0n,"Gram division");G[i][j]=x/p;}p=v;}
  let nodes=0,leaves=0,nonzero=0;const z=Array(n).fill(0n);
  function rec(i,rem){assert(++nodes<=10000000,"enumeration budget exhausted");if(i<0){leaves++;if(z.some(x=>x!==0n))nonzero++;return;}let c=F(0n);for(let j=i+1;j<n;j++)if(z[j])c=add(c,mul(F(z[j]),mu[j][i]));let r=div(rem,D[i]),[a,b]=c,s=isqrt(r[0]*b*b/r[1]),lo=-floor(s+a,b),hi=floor(s-a,b);for(let v=lo;v<=hi;v++){z[i]=v;let q=add(F(v),c);let left=add(rem,neg(mul(D[i],mul(q,q))));assert(left[0]>=0n,"enumeration interval");rec(i-1,left);}z[i]=0n;}
  rec(n-1,F(bound));const min=D.reduce((a,b)=>fcmp(a,b)<0?a:b);return {rank:16,dimension:n,unimodular:true,exactKernel:true,bound:String(bound),minSquaredGS:min.map(String),nodes,leaves,nonzero};
 }
 return {P,M,A,generate,verify};
}
const api=exactUniqueness();
if(require.main===module){const w=process.argv.includes("--generate")?api.generate():require("./m32-exact-kernel-witness.json").witness;const r=api.verify(w);if(r.nonzero!==0)throw Error("nonzero bounded vector");console.log(JSON.stringify(r,null,2));}
module.exports=api;
