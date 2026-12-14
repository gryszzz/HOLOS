"use strict";
// PUBLIC development generator only; no confirmatory custody path.
function publicGenerator(E,lib,hashHex){
 const {Q,Z,ONE,add,sub,mul,div,neg,eq,cmp,mag,serialize,grid,dictionary,A,axis,witness,interpolate,exactG0}=E;
 const key=(i,j)=>i+","+j, zero=()=>new Map(), constant=q=>q[0]===0n?zero():new Map([["0,0",q]]), mon=(i,j,q=ONE)=>q[0]===0n?zero():new Map([[key(i,j),q]]);
 const exp=k=>k.split(",").map(Number);
 function plus(p,q){const r=new Map(p);for(const [k,v] of q){const t=add(r.get(k)||Z,v);if(t[0]===0n)r.delete(k);else r.set(k,t);}return r;}
 const scale=(p,s)=>new Map([...p].map(([k,v])=>[k,mul(v,s)]).filter(([,v])=>v[0]!==0n));
 function times(p,q){let r=zero();for(const [k,a] of p)for(const [l,b] of q){const [i,j]=exp(k),[u,v]=exp(l);r=plus(r,mon(i+u,j+v,mul(a,b)));}return r;}
 function pow(p,n){let r=constant(ONE);for(let i=0;i<n;i++)r=times(r,p);return r;}
 const P=p=>({n:p,d:constant(ONE)});
 const Fadd=(f,g)=>({n:plus(times(f.n,g.d),times(g.n,f.d)),d:times(f.d,g.d)});
 function valuePoly(p,[x,y]){let s=Z;for(const [k,v] of p){const [i,j]=exp(k);s=add(s,mul(v,Q(BigInt(x)**BigInt(i)*BigInt(y)**BigInt(j))));}return s;}
 const value=(f,u)=>div(valuePoly(f.n,u),valuePoly(f.d,u));
 const identity=(f,g)=>plus(times(f.n,g.d),scale(times(g.n,f.d),Q(-1n))).size===0;
 const normalize=f=>Fadd(f,P(constant(neg(value(f,[0,0])))));
 const polyKey=p=>JSON.stringify([...p].sort(([a],[b])=>{const [i,j]=exp(a),[u,v]=exp(b);return i-u||j-v;}).map(([k,q])=>[k,serialize(q)]));
 const degree=p=>Math.max(-1,...[...p.keys()].map(k=>exp(k).reduce((a,b)=>a+b,0)));
 function asPolynomial(f){const d=f.d.size===1?f.d.get("0,0"):null;return d?scale(f.n,div(ONE,d)):null;}
 function fromG0(l){let b=zero();for(const [i,[x,y]] of [[1,0],[0,1],[2,0],[1,1],[0,2]].entries())b=plus(b,mon(x,y,Q(BigInt(l.base[i]))));if(l.family==="Q")return P(b);const x=mon(1,0),y=mon(0,1),s=l.direction==="x"?x:l.direction==="y"?y:l.direction==="sum"?plus(x,y):plus(x,scale(y,Q(-1n)));const v=plus(pow(s,3),scale(s,Q(-1n))),k=Q(BigInt(l.k));if(l.family==="C")return P(plus(b,scale(v,k)));if(l.family==="H")return P(plus(b,scale(times(v,plus(pow(s,2),constant(Q(-4n)))),k)));if(l.family==="R"){const d=plus(constant(ONE),pow(s,2));return {n:plus(times(b,d),scale(v,k)),d};}throw Error("unknown G0");}
 function fromSparse(terms){if(terms.length>6)throw Error("support cap");let p=zero(),last=-1;for(const [i,c] of terms){if(!Number.isInteger(i)||i<=last||i<0||i>=dictionary.length||!A.includes(c))throw Error("invalid sparse");last=i;p=plus(p,mon(...dictionary[i],Q(c)));}return P(p);}
 // Exact polynomial index. Rational G0 terms have a noncancelled denominator:
 // at a complex root of 1+s^2, s(s^2-1)=-2s != 0, regardless of quadratic base.
 // For sparse admission additionally use exact cross multiplication against each rational G0 expression.
 let index=null;
 function libraryIndex(){if(index)return index;const polynomials=new Set(),rationals=[];for(const l of lib){const f=fromG0(l),p=asPolynomial(f);if(p)polynomials.add(polyKey(p));else rationals.push(f);}if(lib.length!==9339||polynomials.size!==6739||rationals.length!==2600)throw Error("G0 index invariant");return index={polynomials,rationals};}
 function isG0Polynomial(f){const p=asPolynomial(f);if(!p)throw Error("expected polynomial");const ix=libraryIndex();if(ix.polynomials.has(polyKey(p)))return true;return ix.rationals.some(g=>identity(f,g));}
 function validSparse(f){const p=asPolynomial(f);return !!p&&p.size<=6&&[...p].every(([k,v])=>{const [i,j]=exp(k);return i>=0&&j>=0&&i+j>=1&&i+j<=12&&v[1]===1n&&A.includes(v[0]);});}
 const isGrid=(u)=>Array.isArray(u)&&u.length===2&&u.every(v=>Number.isInteger(v)&&v>=-8&&v<=8);
 const fail=(v,m)=>{if(!v)throw Error("admission: "+m);};
 function stream(seed,label,stratum,caseIndex){
  if(!/^[0-9a-f]{64}$/.test(seed)||!["HALF","STANDARD","DOUBLE"].includes(label)||!["G0","SPARSE","BOUNDARY","LARGER","ALIAS"].includes(stratum)||!Number.isSafeInteger(caseIndex)||caseIndex<0)throw Error("invalid public stream coordinates");
  let counter=0n;const space=1n<<256n;
  return n=>{if(!Number.isSafeInteger(n)||n<1)throw Error("invalid draw range");const N=BigInt(n),limit=space/N*N;while(true){const s="HOLOS-M32-public-v1|"+seed+"|"+label+"|"+stratum+"|"+caseIndex+"|"+counter++;const hex=hashHex(s);if(!/^[0-9a-f]{64}$/.test(hex))throw Error("invalid digest");const v=BigInt("0x"+hex);if(v<limit)return Number(v%N);}};
 }
 function makeFromDraw(stratum,draw){
  if(!["G0","SPARSE","BOUNDARY","LARGER","ALIAS"].includes(stratum))throw Error("invalid stratum");
  const sparse=()=>{const pool=dictionary.map((_,i)=>i);for(let i=0;i<6;i++){const j=i+draw(pool.length-i);[pool[i],pool[j]]=[pool[j],pool[i]];}const terms=pool.slice(0,6).sort((a,b)=>a-b).map(i=>[i,A[draw(4)]]);const f=fromSparse(terms);fail(terms.length===6&&validSparse(f)&&!isG0Polynomial(f),"sparse distinct from G0");return {kind:"integer_polynomial",f,terms};};
  const original=()=>{const law=lib[draw(lib.length)];const f=fromG0(law);fail(!!law&&eq(value(f,[0,0]),Z),"G0 origin");return {kind:law.family==="R"?"rational":"integer_polynomial",f,lawId:law.id};};
  const g=stratum==="G0"?original():stratum==="SPARSE"?sparse():draw(2)===0?original():sparse();
  let f=g.f, observationKind=g.kind, metadata={};
  if(stratum==="BOUNDARY"||stratum==="LARGER"){
   const sign=draw(2)===0?-1n:1n,r=BigInt((stratum==="BOUNDARY"?1001:1051)+draw(stratum==="BOUNDARY"?50:150)),a=Q(r,5000n);
   const xs=Array.from({length:17},(_,i)=>i-8),ys=xs.map((_,j)=>mul(Q((15-j)%2===0?sign:-sign),a));
   const coeff=interpolate(xs,ys);
   let p=zero();for(let i=0;i<coeff.length;i++)p=plus(p,mon(i,0,coeff[i]));
   for(let i=0;i<xs.length;i++)fail(eq(valuePoly(p,[xs[i],0]),ys[i]),"interpolation");
   f=normalize(Fadd(g.f,P(p)));const t=witness(axis.map(u=>value(f,u))).T;
   fail(eq(t,mul(Q(sign*163840n),a))&&cmp(mag(t),Q(32768n))>0,"certificate margin");
   metadata={sign:String(sign),r:serialize(Q(r,1000n)),truthT:serialize(t)};observationKind="other";
  }else if(stratum==="ALIAS"){
   const lambda=draw(2)===0?-1n:1n;let p=constant(Q(lambda));for(let j=-8;j<=8;j++)p=times(p,plus(mon(1,0),constant(Q(-BigInt(j)))));
   f=Fadd(g.f,P(p));fail(!identity(f,g.f)&&degree(p)===17,"nonzero alias");
   // Every G0 rational numerator degree <=4, denominator degree <=2;
   // after cross multiplication with another G0 or sparse member, a
   // degree-17 perturbation cannot cancel the lower-degree terms.
   const dg=degree(g.f.d);fail(degree(f.n)===17+dg&&dg<=2,"alias degree exclusion");
   for(const u of grid)fail(eq(value(f,u),value(g.f,u)),"full-grid alias equality");
   metadata={lambda:String(lambda),numeratorDegree:degree(f.n),denominatorDegree:dg};
  }
  fail(eq(value(f,[0,0]),Z),"normalized truth");
  const intercept=Q(BigInt(draw(2000001)-1000000),1000000n),rows=new Map();
  for(const u of grid){const noise=Q(BigInt(draw(200001)-100000),1000000n);fail(cmp(mag(noise),Q(1n,10n))<=0,"noise bound");const z=add(add(value(f,u),intercept),noise);rows.set(String(u),z);}
  // This object is PRIVATE to the public fixture generator/evaluator.
  // Never pass it to a recovery method; process isolation still must be implemented.
  return {stratum,observationKind,truth:f,counterpart:g.f,nuisance:g,metadata,intercept,rows};
 }
 function generatePublic(seed,label,stratum,caseIndex){return makeFromDraw(stratum,stream(seed,label,stratum,caseIndex));}
 function makeOracle(privateCase){const seen=new Set();return Object.freeze({query(u){if(!isGrid(u)||seen.has(String(u))||seen.size>=48)throw Error("illegal oracle read");const v=privateCase.rows.get(String(u));if(!v)throw Error("missing oracle coordinate");seen.add(String(u));return serialize(v);}});}
 return {value,identity,fromG0,fromSparse,validSparse,isG0Polynomial,libraryIndex,stream,makeFromDraw,generatePublic,makeOracle,polyKey,asPolynomial};
}
const {createHash}=require("node:crypto");
module.exports=publicGenerator(require("./m32-exact-foundation.js"),require("./m31-representation-policy.js").library(),s=>createHash("sha256").update(s,"ascii").digest("hex"));
