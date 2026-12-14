"use strict";
function foundationTests(E,library){
 const ok=(v,m)=>{if(!v)throw Error(m);};let checks=0;const check=(v,m)=>{ok(v,m);checks++;};
 const {Q,eq,add,sub,mul,neg,EPS,Z,nearest,quantize,feasibility,axis,weights,witness,exactG0,grid,passive,dictionary,aliasPerturbation,interpolate,univariate,parse,serialize}=E;
 check(eq(Q(-2n,-4n),Q(1n,2n)),"normalize");
 check(eq(parse(serialize(Q(-6n,8n))),Q(-3n,4n)),"serialization");
 for(const [n,d,out] of [[1n,2n,0n],[-1n,2n,-1n],[3n,2n,1n],[-3n,2n,-2n]])check(nearest(Q(n,d))===out,"signed tie");
 for(const [n,d,out] of [[0n,1n,-1n],[3n,2n,1n],[-3n,2n,-2n]])check(quantize(Q(n,d))===out,"quantizer tie");
 for(const e of [EPS,neg(EPS)])for(const e0 of [EPS,neg(EPS)])for(const k of [-4n,0n,3n])check(nearest(add(Q(k),sub(e,e0)))===k,"anchored rounding");
 const f=feasibility([neg(EPS),EPS],[Z,Z]);check(f.feasible&&eq(f.lo,Z)&&eq(f.hi,Z)&&eq(f.intercept,Z),"closed interval equality");
 check(!feasibility([Q(-101n,1000n),EPS],[Z,Z]).feasible,"disjoint interval");
 check(dictionary.length===90&&grid.length===289&&new Set(passive.map(String)).size===48,"design sizes");
 check(weights.reduce((a,b)=>a+(b<0n?-b:b),0n)===163840n,"weight norm");
 check(!witness(axis.map((_,j)=>Q(BigInt(weights[j]<0n?-1:1),10n))).certified,"strict threshold");
 for(const sign of [-1n,1n]){const vals=axis.map((_,j)=>Q(sign*(weights[j]<0n?-1n:1n)*1001n,5000n));const noisy=vals.map((v,j)=>sub(v,Q(sign*(weights[j]<0n?-1n:1n),10n)));const w=witness(noisy);check(w.certified&&eq(E.mag(w.T),Q(2052096n,125n)),"boundary worst noise");}
 check(eq(exactG0({base:[0,0,0,0,0],family:"R",direction:"x",k:1},[4,0]),Q(60n,17n)),"rational fixture");
 check(nearest(Q(60n,17n))===4n&&!eq(Q(4n),Q(60n,17n)),"rational rounding not authoritative");
 check(library.length===9339,"pinned library size");
 for(const l of library)check(eq(witness(axis.map(u=>exactG0(l,u))).T,Z),"G0 annihilation "+l.id);
 for(let degree=0;degree<=12;degree++)check(eq(witness(axis.map(([x])=>Q(BigInt(x)**BigInt(degree)))).T,Z),"polynomial annihilation");
 for(const u of grid)check(eq(aliasPerturbation(u),Z),"grid alias");
 check(!eq(aliasPerturbation([9,0]),Z),"off-grid alias");
 const xs=Array.from({length:17},(_,j)=>j-8),ys=xs.map((_,j)=>Q(j%2?1n:-1n,5n));const p=interpolate(xs,ys);for(let i=0;i<xs.length;i++)check(eq(univariate(p,xs[i]),ys[i]),"exact interpolation");
 return checks;
}
const E=require("./m32-exact-foundation.js");
const library=require("./m31-representation-policy.js").library();
console.log("M3.2 foundational checks passed: "+foundationTests(E,library));
