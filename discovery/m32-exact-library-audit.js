"use strict";
function libraryAudit(lib,P,M){
 const assert=(v,m)=>{if(!v)throw Error(m)},abs=x=>x<0n?-x:x,cmp=(a,b)=>a<b?-1:a>b?1:0,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;},lcm=(a,b)=>a/gcd(a,b)*b;
 const prefix=[...Array.from({length:16},(_,i)=>[i-8,0]),...P],dirs=["x","y","sum","difference"],dir=(d,[x,y])=>d==="x"?x:d==="y"?y:d==="sum"?x+y:x-y;
 function binom(n,k){let r=1n;for(let j=1;j<=k;j++)r=r*BigInt(n-j+1)/BigInt(j);return r;}
 let max=0n,maxLaw=null,detail=null,rationalCount=0;const rational={};
 for(const l of lib){if(l.family==="R"){rationalCount++;assert(l.k===-1||l.k===1,"nonunit rational coefficient");if(!rational[l.direction]){let gap=0n,den=1n,point=null;for(const u of prefix){const s=BigInt(dir(l.direction,u)),d=1n+s*s,n=s*(s*s-1n),r=((n%d)+d)%d,v=r<d-r?r:d-r;if(v*den>gap*d){gap=v;den=d;point=u;}}assert(5n*gap>2n*den,"rational spread lower bound insufficient");const g=gcd(gap,den);rational[l.direction]={point,lowerBound:[String(gap/g),String(den/g)]};}continue;}
  const map=new Map(),add=(i,j,c)=>{const k=i+","+j;map.set(k,(map.get(k)||0n)+BigInt(c));};const [a,b,c,d,e]=l.base;add(1,0,a);add(0,1,b);add(2,0,c);add(1,1,d);add(0,2,e);
  if(l.family!=="Q"){assert(l.family==="C"||l.family==="H","unexpected family");const [sx,sy]=l.direction==="x"?[1n,0n]:l.direction==="y"?[0n,1n]:l.direction==="sum"?[1n,1n]:[1n,-1n];for(const [n,c] of l.family==="C"?[[3,1],[1,-1]]:[[5,1],[3,-5],[1,4]])for(let j=0;j<=n;j++)add(n-j,j,BigInt(l.k*c)*binom(n,j)*sx**BigInt(n-j)*sy**BigInt(j));}
  const v=M.map(([i,j])=>map.get(i+","+j)||0n),n2=v.reduce((s,x)=>s+x*x,0n),top6=v.map(abs).sort((a,b)=>cmp(b,a)).slice(0,6).reduce((s,x)=>s+x,0n),bound=n2+24n+4n*top6;if(bound>max){max=bound;maxLaw=l;detail={squaredNorm:String(n2),topSixAbsoluteSum:String(top6),nonzero:v.map((x,i)=>x?[...M[i],String(x)]:null).filter(Boolean)};}
 }
 const scales=prefix.map(u=>dirs.reduce((d,k)=>lcm(d,1n+BigInt(dir(k,u))**2n),1n));
 function scaled(l,u,D){const [x,y]=u.map(BigInt),[a,b,c,d,e]=l.base.map(BigInt);let n=(a*x+b*y+c*x*x+d*x*y+e*y*y)*D;if(l.family==="Q")return n;const s=BigInt(dir(l.direction,u)),v=s*(s*s-1n);return n+BigInt(l.k)*(l.family==="C"?v*D:l.family==="R"?v*(D/(1n+s*s)):v*(s*s-4n)*D);}
 const V=lib.map(l=>prefix.map((u,i)=>scaled(l,u,scales[i])));let j=0,count=0;for(let i=0;i<prefix.length;i++){const n=new Set(V.map(v=>v[i])).size;if(n>count){count=n;j=i;}}
 const order=lib.map((_,i)=>i).sort((a,b)=>cmp(V[a][j],V[b][j]));let examined=0,coordSurvivors=0,spreadSurvivors=0;
 for(let a=0;a<order.length;a++)for(let b=a+1;b<order.length;b++){const x=V[order[a]],y=V[order[b]];if(5n*(y[j]-x[j])>2n*scales[j])break;examined++;if(x.some((v,i)=>5n*abs(v-y[i])>2n*scales[i]))continue;coordSurvivors++;let lo=[0n,1n],hi=[0n,1n];for(let i=0;i<x.length;i++){const v=x[i]-y[i],d=scales[i];if(v*lo[1]<lo[0]*d)lo=[v,d];if(v*hi[1]>hi[0]*d)hi=[v,d];}if(5n*(hi[0]*lo[1]-lo[0]*hi[1])<=2n*lo[1]*hi[1])spreadSurvivors++;}
 assert(lib.length===9339&&rationalCount===2600&&max===1034n&&spreadSurvivors===0,"library audit");
 return {librarySize:lib.length,rationalCount,rationalCoefficientAlphabet:[-1,1],rationalOriginAnchoredSpread:rational,maxSquaredBound:String(max),maxLaw:{base:maxLaw.base,family:maxLaw.family,direction:maxLaw.direction,k:maxLaw.k},maxBoundDetail:detail,allG0Pairs:lib.length*(lib.length-1)/2,filterPoint:prefix[j],pairsAfterFirstFilter:examined,pairsAfterCoordinateFilter:coordSurvivors,pairsAfterSpreadFilter:spreadSurvivors,containsHistoricalProbes:[[4,4],[4,-4]].map(u=>prefix.some(v=>String(v)===String(u))),includesOrigin:true};
}
function run(){const w=require("./m32-exact-kernel-witness.json");return libraryAudit(require("./m31-representation-policy.js").library(),w.points,w.monomials);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,libraryAudit};
