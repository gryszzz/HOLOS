"use strict";
function investigator(packet){
 const {parameters,exponents,logObservations}=packet,n=parameters.length;
 if(!n||!exponents.length||exponents.length!==logObservations.length||exponents.some(r=>r.length!==n||r.some(v=>!Number.isSafeInteger(v)))||logObservations.some(v=>!Number.isSafeInteger(v)))throw Error("invalid packet");
 const gcd=(a,b)=>b===0n?(a<0n?-a:a):gcd(b,a%b);
 const norm=row=>{const g=row.reduce((a,b)=>gcd(a,b),0n);if(!g)return row;let x=row.map(v=>v/g);const first=x.find(v=>v!==0n);return first<0n?x.map(v=>-v):x;};
 const A=exponents.map((r,i)=>[...r,logObservations[i]].map(BigInt)),piv=[];
 let rank=0;
 for(let j=0;j<n;j++){const k=A.findIndex((r,i)=>i>=rank&&r[j]!==0n);if(k<0)continue;[A[k],A[rank]]=[A[rank],A[k]];A[rank]=norm(A[rank]);for(let i=0;i<A.length;i++)if(i!==rank&&A[i][j]!==0n){const a=A[rank][j],b=A[i][j];A[i]=norm(A[i].map((v,l)=>a*v-b*A[rank][l]));}piv.push(j);rank++;}
 if(A.some(r=>r.slice(0,n).every(v=>v===0n)&&r[n]!==0n))return {status:"inconsistent",basis:[],orbitDimension:null,identified:false};
 const basis=[];
 for(let j=0;j<n;j++)if(!piv.includes(j)){
  let scale=1n;for(let i=0;i<rank;i++)scale*=A[i][piv[i]];
  const v=Array(n).fill(0n);v[j]=scale;for(let i=0;i<rank;i++)v[piv[i]]=-A[i][j]*(scale/A[i][piv[i]]);
  const w=norm(v);basis.push(w.map(x=>x.toString()));
 }
 const witnesses=basis.map(v=>({action:"x_i -> x_i * lambda^(v_i), lambda>0",v,exponentChanges:exponents.map(r=>r.reduce((a,x,i)=>a+BigInt(x)*BigInt(v[i]),0n).toString())}));
 return {status:rank===n?"identified_within_model":"ambiguous_within_model",rank,basis,orbitDimension:n-rank,identified:rank===n,witnesses,assumptions:"All parameters positive; declared monomial observation map is exact; no unknown model-family claim."};
}
if(require.main===module){const packets=JSON.parse(require("node:fs").readFileSync(0,"utf8"));console.log(JSON.stringify(packets.map(investigator)));}
module.exports={investigator};
