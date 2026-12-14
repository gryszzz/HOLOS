"use strict";
// Prototype full-closure uniqueness proof checker. No lattice witness for the proposed prefix is claimed.
function modularUniqueness(){
const P=1000000007n,mod=x=>((x%P)+P)%P;
const assert=(v,m)=>{if(!v)throw Error(m)};
const monomials=Array.from({length:13},(_,i)=>Array.from({length:12-i>0?12-i:0},(_,j)=>[i,j+1])).flat();
const offAxis=[[2,-4],[-7,4],[8,5],[-1,2],[-3,4],[4,6],[-3,-6],[2,8],[-1,8],[8,6],[-8,-6],[2,7],[-8,-7],[6,-8],[4,-5],[6,1]];
const prefix=[...Array.from({length:16},(_,j)=>[j-8,0]),...offAxis];
function pow(x,n){let r=1n;for(;n>0n;n>>=1n,x=mod(x*x))if(n&1n)r=mod(r*x);return r;}
function matrix(points=offAxis){return points.map(([x,y])=>monomials.map(([i,j])=>mod(pow(BigInt(x),BigInt(i))*pow(BigInt(y),BigInt(j)))));}
function rref(A){assert(A.length&&A[0].length,"empty matrix");const R=A.map(r=>r.map(x=>mod(BigInt(x)))),pivots=[];for(let j=0;j<R[0].length&&pivots.length<R.length;j++){const k=pivots.length,i=R.findIndex((r,i)=>i>=k&&r[j]!==0n);if(i<0)continue;[R[k],R[i]]=[R[i],R[k]];const inv=pow(R[k][j],P-2n);R[k]=R[k].map(x=>mod(x*inv));for(let t=0;t<R.length;t++)if(t!==k){const f=R[t][j];R[t]=R[t].map((x,l)=>mod(x-f*R[k][l]));}pivots.push(j);}return {R,pivots};}
function canonicalBasis(A){const {R,pivots}=rref(A),n=A[0].length;return Array.from({length:n},(_,j)=>{const b=Array(n).fill(0n);if(pivots.includes(j))b[j]=P;else{b[j]=1n;for(let k=0;k<pivots.length;k++)b[pivots[k]]=-R[k][j];}return b;});}
function determinant(A){const B=A.map(r=>r.map(BigInt)),n=B.length;let sign=1n,prev=1n;for(let k=0;k<n-1;k++){const i=B.findIndex((r,i)=>i>=k&&r[k]!==0n);if(i<0)return 0n;if(i!==k){[B[i],B[k]]=[B[k],B[i]];sign=-sign;}const pivot=B[k][k];for(let i=k+1;i<n;i++)for(let j=k+1;j<n;j++){const z=B[i][j]*pivot-B[i][k]*B[k][j];assert(z%prev===0n,"nonexact determinant division");B[i][j]=z/prev;}for(let i=k+1;i<n;i++)B[i][k]=0n;prev=pivot;}return sign*B[n-1][n-1];}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0n),abs=x=>x<0n?-x:x;
function check(A,providedBasis,bound){const n=A[0].length,R=A.map(r=>r.map(BigInt)),B=providedBasis.map(r=>r.map(BigInt)),t=BigInt(bound);assert(t>=0n&&B.length===n&&B.every(r=>r.length===n)&&R.every(r=>r.length===n),"dimensions/bound");const rank=rref(R).pivots.length;for(const b of B)for(const r of R)assert(mod(dot(b,r))===0n,"basis outside kernel");assert(abs(determinant(B))===P**BigInt(rank),"basis index not full kernel lattice");
const G=B.map(b=>B.map(c=>dot(b,c)));let prev=1n,minNum=null,minDen=1n,firstFail=null;
for(let k=0;k<n;k++){const pivot=G[k][k];assert(pivot>0n,"nonpositive Gram minor");if(minNum===null||pivot*minDen<minNum*prev){minNum=pivot;minDen=prev;}if(firstFail===null&&pivot<=t*prev)firstFail=k;for(let i=k+1;i<n;i++)for(let j=k+1;j<n;j++){const z=G[i][j]*pivot-G[i][k]*G[k][j];assert(z%prev===0n,"nonexact Gram division");G[i][j]=z/prev;}prev=pivot;}
return {rank,dimension:n,bound:String(t),minSquaredGS:{num:String(minNum),den:String(minDen)},provesNoNonzeroVectorAtOrBelowBound:firstFail===null,firstFail};}
function binom(n,k){let r=1n;for(let j=1;j<=k;j++)r=r*BigInt(n-j+1)/BigInt(j);return r;}
function polynomialYVector(l){assert(l.family!=="R","not polynomial");const map=new Map(),add=(i,j,c)=>{const k=i+","+j;map.set(k,(map.get(k)||0n)+BigInt(c));};const [a,b,c,d,e]=l.base;add(1,0,a);add(0,1,b);add(2,0,c);add(1,1,d);add(0,2,e);
if(l.family!=="Q"){const [sx,sy]=l.direction==="x"?[1n,0n]:l.direction==="y"?[0n,1n]:l.direction==="sum"?[1n,1n]:[1n,-1n];const terms=l.family==="C"?[[3,1],[1,-1]]:[[5,1],[3,-5],[1,4]];for(const [n,c] of terms)for(let j=0;j<=n;j++)add(n-j,j,BigInt(l.k*c)*binom(n,j)*sx**BigInt(n-j)*sy**BigInt(j));}return monomials.map(([i,j])=>map.get(i+","+j)||0n);}
function g0SparseBound(l){const b=polynomialYVector(l),top=b.map(abs).sort((a,b)=>a>b?-1:a<b?1:0).slice(0,6);return dot(b,b)+24n+4n*top.reduce((s,x)=>s+x,0n);}
function audit(lib){assert(monomials.length===78&&prefix.length===32&&prefix.some(([x,y])=>x===0&&y===0),"design");const A=matrix();let max=96n,rational=0;for(const l of lib){if(l.family==="R"){rational++;const s=([x,y])=>l.direction==="x"?x:l.direction==="y"?y:l.direction==="sum"?x+y:x-y;assert(prefix.some(u=>Math.abs(s(u))===4),"no rational integer separation point");}else{const b=g0SparseBound(l);if(b>max)max=b;}}return {prefix,rank:rref(A).pivots.length,yMonomials:monomials.length,librarySize:lib.length,rationalLaws:rational,sparseSparseSquaredBound:96,g0PolynomialVsSparseSquaredBound:String(max),rationalIntegerAnchorGap:"8/17",noiseSpreadThreshold:"2/5",status:"rank and bounds only; no full-closure lattice witness supplied"};}
function selftest(){const I=[[1n,0n],[0n,1n]],yes=check(I,canonicalBasis(I),96n);assert(yes.provesNoNonzeroVectorAtOrBelowBound,"positive");const A=[[1n,1n]],no=check(A,canonicalBasis(A),96n);assert(!no.provesNoNonzeroVectorAtOrBelowBound,"inconclusive");let rejected=0;try{check(A,[[P,0n],[0n,P]],96n);}catch(e){rejected++;}try{check(A,[[1n,0n],[0n,1n]],96n);}catch(e){rejected++;}assert(rejected===2,"bad basis tests");return {positive:yes,inconclusive:no,rejectedInvalidBases:rejected};}
return {P,monomials,prefix,matrix,rref,canonicalBasis,check,g0SparseBound,audit,selftest};
}
const api=modularUniqueness();
if(require.main===module)console.log(JSON.stringify({tests:api.selftest(),audit:api.audit(require("./m31-representation-policy.js").library())},null,2));
module.exports=api;
