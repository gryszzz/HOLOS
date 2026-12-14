"use strict";
function exactFoundation(){
  const abs=x=>x<0n?-x:x;
  function gcd(a,b){a=abs(a);b=abs(b);while(b!==0n)[a,b]=[b,a%b];return a;}
  function Q(n,d=1n){if(typeof n!=="bigint"||typeof d!=="bigint"||d===0n)throw Error("invalid rational");if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];}
  const Z=Q(0n), ONE=Q(1n), EPS=Q(1n,10n);
  const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
  const neg=a=>[-a[0],a[1]];
  const sub=(a,b)=>add(a,neg(b));
  const mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]);
  const div=(a,b)=>Q(a[0]*b[1],a[1]*b[0]);
  const cmp=(a,b)=>{const d=a[0]*b[1]-b[0]*a[1];return d<0n?-1:d>0n?1:0;};
  const eq=(a,b)=>cmp(a,b)===0;
  const mag=a=>[abs(a[0]),a[1]];
  function parse(v){if(!Array.isArray(v)||v.length!==2||v.some(x=>typeof x!=="string"||! /^-?(0|[1-9]\d*)$/.test(x)))throw Error("invalid rational encoding");const q=Q(BigInt(v[0]),BigInt(v[1]));if(q[0].toString()!==v[0]||q[1].toString()!==v[1])throw Error("noncanonical rational encoding");return q;}
  const serialize=q=>q.map(String);
  function nearest(a){let k=a[0]/a[1];if(a[0]<0n&&a[0]%a[1]!==0n)k--;return cmp(sub(a,Q(k)),Q(1n,2n))<=0?k:k+1n;}
  const A=[-2n,-1n,1n,2n];
  function quantize(a){return A.reduce((best,v)=>cmp(mag(sub(a,Q(v))),mag(sub(a,Q(best))))<0?v:best,A[0]);}
  function feasibility(z,p){if(!z.length||z.length!==p.length)throw Error("invalid feasibility vectors");const d=z.map((v,i)=>sub(v,p[i]));let lo=d[0],hi=d[0];for(const v of d){if(cmp(v,lo)>0)lo=v;if(cmp(v,hi)<0)hi=v;}lo=sub(lo,EPS);hi=add(hi,EPS);return {feasible:cmp(lo,hi)<=0,lo,hi,intercept:cmp(lo,hi)<=0?div(add(lo,hi),Q(2n)):null};}
  const axis=Array.from({length:16},(_,j)=>[j-8,0]);
  const prefix=[...axis,[2,-4],[-7,4],[8,5],[-1,2],[-3,4],[4,6],[-3,-6],[2,8],[-1,8],[8,6],[-8,-6],[2,7],[-8,-7],[6,-8],[4,-5],[6,1]];
  const passive=[...prefix,...[-7,-3,3,7].flatMap(x=>[-7,-3,3,7].map(y=>[x,y]))];
  const grid=Array.from({length:17},(_,i)=>i-8).flatMap(x=>Array.from({length:17},(_,j)=>[x,j-8]));
  const dictionary=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j>0)dictionary.push([i,j]);
  function choose(n,k){let r=1n;for(let i=1;i<=k;i++)r=r*BigInt(n-i+1)/BigInt(i);return r;}
  const weights=axis.map(([x],j)=>((15-j)%2?-1n:1n)*choose(15,j)*(1n+BigInt(x)**2n));
  function witness(z){if(z.length!==16)throw Error("need all 16 ordered axis observations");const T=z.reduce((s,v,j)=>add(s,mul(Q(weights[j]),v)),Z);return {T,threshold:Q(16384n),certified:cmp(mag(T),Q(16384n))>0};}
  function exactG0(l,u){const [x,y]=u.map(BigInt),[a,b,c,d,e]=l.base.map(BigInt);const base=Q(a*x+b*y+c*x*x+d*x*y+e*y*y);if(l.family==="Q")return base;const s=({x,y,sum:x+y,difference:x-y})[l.direction];if(s===undefined||!["C","R","H"].includes(l.family))throw Error("unknown library law");const v=s*(s*s-1n),k=BigInt(l.k);return add(base,l.family==="C"?Q(k*v):l.family==="R"?Q(k*v,1n+s*s):Q(k*v*(s*s-4n)));}
  function sparseValue(terms,u){const [x,y]=u.map(BigInt);let value=0n,prev=-1;for(const [index,c] of terms){if(!Number.isInteger(index)||index<=prev||index<0||index>=dictionary.length||!A.includes(c))throw Error("invalid canonical sparse support");prev=index;const [i,j]=dictionary[index];value+=c*x**BigInt(i)*y**BigInt(j);}if(terms.length>6)throw Error("support cap");return Q(value);}
  function aliasPerturbation(u){let v=1n;for(let j=-8;j<=8;j++)v*=BigInt(u[0])-BigInt(j);return Q(v);}
  function interpolate(xs,ys){if(xs.length!==ys.length||!xs.length)throw Error("invalid interpolation");const m=xs.map((x,i)=>[...Array.from({length:xs.length},(_,j)=>Q(BigInt(x)**BigInt(j))),ys[i]]);const n=xs.length;for(let j=0;j<n;j++){let pivot=j;while(pivot<n&&m[pivot][j][0]===0n)pivot++;if(pivot===n)throw Error("dependent interpolation");[m[j],m[pivot]]=[m[pivot],m[j]];const d=m[j][j];m[j]=m[j].map(v=>div(v,d));for(let i=0;i<n;i++)if(i!==j){const k=m[i][j];if(k[0]!==0n)m[i]=m[i].map((v,c)=>sub(v,mul(k,m[j][c])));}}return m.map(r=>r[n]);}
  function univariate(coeff,x){return coeff.reduceRight((v,c)=>add(mul(v,Q(BigInt(x))),c),Z);}
  return {Q,Z,ONE,EPS,add,neg,sub,mul,div,cmp,eq,mag,parse,serialize,nearest,quantize,A,feasibility,axis,prefix,passive,grid,dictionary,weights,witness,exactG0,sparseValue,aliasPerturbation,interpolate,univariate};
}
module.exports=exactFoundation();
