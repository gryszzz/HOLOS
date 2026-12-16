"use strict";
const fs=require("node:fs");
function certify(data){
 const S=10n**18n,ceil=(a,b)=>(a+b-1n)/b;
 function sqrt(n){if(n<2n)return n;let a=1n<<BigInt(Math.ceil(n.toString(2).length/2));for(;;){const b=(a+n/a)/2n;if(b>=a)return a;a=b}}
 // ln(a/b)=2 sum t^(2j+1)/(2j+1), t=(a-b)/(a+b).
 // Positive tail bounded by 2 t^(2N+1)/((2N+1)(1-t²)).
 function logInterval(a,b){const u=a-b,v=a+b,N=128;let l=0n,h=0n;for(let j=0;j<N;j++){const k=BigInt(2*j+1),num=2n*S*u**k,den=k*v**k;l+=num/den;h+=ceil(num,den)}
 const k=BigInt(2*N+1);h+=ceil(2n*S*u**k*v*v,k*v**k*(v*v-u*u));return [l,h]}
 const [cLo,cHi]=logInterval(100n,19n),[dLo,dHi]=logInterval(10n,1n);
 const results=data.comparisons.map(row=>{
 const r=row.removed,o=row.observable,a=data.records[0].histograms[r],b=data.records[1].histograms[r],A=new Map(a[o]),B=new Map(b[o]);const keys=new Set([...A.keys(),...B.keys()]),D=BigInt(a.count)*S;let lo=0n,hi=0n;
 for(const x of keys){const n=BigInt(A.get(x)||0)*BigInt(B.get(x)||0)*S*S,q=sqrt(n);if(q*q>n||(q+1n)*(q+1n)<=n)throw Error("sqrt certificate");lo+=q;hi+=q*q===n?q:q+1n}
 const hLo=D-hi,hHi=D-lo;if(hLo<=0n)throw Error("insufficient affinity precision");
 // h<= -ln(1-h)<=h/(1-h). Lower bound on necessary N uses upper exponent.
 const lower=ceil(cLo*(D-hHi),2n*S*hHi),upper=ceil(dHi*D,S*hLo);
 return {removed:r,observable:o,total:a.count,affinity_scaled_interval:[lo.toString(),hi.toString()],affinity_denominator:D.toString(),necessary:Number(lower),sufficient:Number(upper),necessary_vertex_removals:r*Number(lower),sufficient_vertex_removals:r*Number(upper)}
 });
 const get=(r,o)=>results.find(x=>x.removed===r&&x.observable===o);
 const a=get(6,"edges"),b=get(8,"edges"),c=get(6,"full_spectrum"),d=get(8,"edge_triangle"),e=get(7,"edge_triangle");
 if(!(a.sufficient<b.necessary&&a.sufficient_vertex_removals<b.necessary_vertex_removals&&d.sufficient<c.necessary&&d.sufficient_vertex_removals<c.necessary_vertex_removals))throw Error("strict separation not certified");
 return {schema:"holos.spectral-information.integer-certificate.v1",scale:S.toString(),log_100_over_19_interval:[cLo,cHi].map(String),log_10_interval:[dLo,dHi].map(String),scope:"exact conservative integer bounds on equal-prior IID binary Bayes sample complexity at 5 percent mean error; not worst-case conditional error or adaptive access",results,strict_comparisons:{more_removed_edges_only_is_worse:{six_sufficient:a.sufficient,eight_necessary:b.necessary,six_vertex_budget:a.sufficient_vertex_removals,eight_vertex_budget:b.necessary_vertex_removals},eight_edge_triangle_beats_six_full_spectrum:{eight_sufficient:d.sufficient,six_necessary:c.necessary,eight_vertex_budget:d.sufficient_vertex_removals,six_vertex_budget:c.necessary_vertex_removals},seven_edge_triangle_beats_six_edge_only:{seven_sufficient:e.sufficient,six_necessary:a.necessary}}}
}
if(require.main===module)console.log(JSON.stringify(certify(JSON.parse(fs.readFileSync(__dirname+"/information-result.json","utf8"))),null,2));
module.exports={certify};
