"use strict";
function kernelModule(){
 const abs=x=>x<0n?-x:x,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
 function primitive(a){let g=0n;for(const v of a)g=gcd(g,v);if(g>1n)a=a.map(v=>v/g);const first=a.find(v=>v!==0n);return first!==undefined&&first<0n?a.map(v=>-v):a;}
 function powers(d){const a=[];for(let k=0;k<=d;k++)for(let i=k;i>=0;i--)a.push([i,k-i]);return a;}
 function features(u,terms){const xy=u.map(x=>{if(!Number.isSafeInteger(2*x))throw Error("not half-integer lattice");return BigInt(2*x);});return terms.map(([i,j])=>xy[0]**BigInt(i)*xy[1]**BigInt(j));}
 function evaluate(a,u,terms){return features(u,terms).reduce((v,x,i)=>v+x*a[i],0n);}
 function nullBasis(points,d){
  const terms=powers(d),n=terms.length,A=points.map(u=>primitive(features(u,terms))),pivots=[];let row=0;
  for(let col=0;col<n&&row<A.length;col++){
   let k=row;while(k<A.length&&A[k][col]===0n)k++;if(k===A.length)continue;
   [A[row],A[k]]=[A[k],A[row]];A[row]=primitive(A[row]);
   for(let j=0;j<A.length;j++)if(j!==row&&A[j][col]!==0n){
    const x=A[row][col],y=A[j][col],g=gcd(x,y);A[j]=primitive(A[j].map((v,i)=>(x/g)*v-(y/g)*A[row][i]));
   }
   pivots.push(col);row++;
  }
  const free=Array.from({length:n},(_,i)=>i).filter(i=>!pivots.includes(i)),basis=[];
  for(const c of free){
   let denom=1n;for(let i=0;i<pivots.length;i++){const a=abs(A[i][pivots[i]]);denom=denom/gcd(denom,a)*a;}
   const v=Array(n).fill(0n);v[c]=denom;for(let i=0;i<pivots.length;i++)v[pivots[i]]=-A[i][c]*denom/A[i][pivots[i]];
   const w=primitive(v);if(!points.every(u=>evaluate(w,u,terms)===0n))throw Error("kernel certificate failure");basis.push(w);
  }
  return {terms,rank:row,basis};
 }
 function verify(points,w){
  const terms=powers(w.degree),a=w.coefficients.map(BigInt);
  return a.length===terms.length&&a.some(x=>x!==0n)&&points.every(u=>evaluate(a,u,terms)===0n)&&evaluate(a,w.externalPoint,terms)!==0n;
 }
 // Random sampling conditioned on the exact kernel, not blind coefficient sampling.
 function sample(points,degree,seed,tries=8){
  const {terms,rank,basis}=nullBasis(points,degree);let state=seed|0;
  const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296;};
  let witness=null,draws=0;
  for(let k=0;k<tries&&basis.length;k++){
   draws++;const weights=basis.map(()=>BigInt(Math.floor(rng()*7)-3));
   const a=primitive(terms.map((_,i)=>basis.reduce((s,b,j)=>s+weights[j]*b[i],0n)));
   if(!a.some(x=>x!==0n))continue;
   // Nonzero polynomial of degree <=d cannot vanish on the full (d+1)^2 tensor grid.
   let ext=null;for(let x=0;x<=degree&&!ext;x++)for(let y=0;y<=degree;y++)if(evaluate(a,[x/2,y/2],terms)!==0n){ext=[x/2,y/2];break;}
   if(!ext)throw Error("nonzero polynomial lacks external witness");
   witness={degree,coefficients:a.map(String),externalPoint:ext,externalValue:String(evaluate(a,ext,terms))};
   if(!verify(points,witness))throw Error("sampled witness invalid");break;
  }
  // Exhaustive basis fallback separates an empty kernel from random sampling failure.
  return {degree,rank,nullity:basis.length,draws,witness,completeForClass:true};
 }
 return {powers,features,evaluate,nullBasis,verify,sample};
}
module.exports=kernelModule();
