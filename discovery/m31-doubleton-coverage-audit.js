"use strict";
// Exact menu audit against the repository library; coverage is ideal continuous uniform noise.
function audit(lib){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const menu=[[-1,0],[0,0],[1,0],[0,-1],[0,1],[3,0],[0,1],[-2,1],[1,-1],[2,0],[-1,-1]];
 const dir=(d,[x,y])=>d==="x"?x:d==="y"?y:d==="sum"?x+y:x-y;
 const key=l=>JSON.stringify([l.base,l.family,l.direction,l.k]);
 const base=l=>JSON.stringify(l.base);
 const value=(l,u)=>{const [x,y]=u.map(BigInt),[a,b,c,d,e]=l.base.map(BigInt);let n=a*x+b*y+c*x*x+d*x*y+e*y*y,den=1n;if(l.family!=="Q"){const s=BigInt(dir(l.direction,u)),p=s*(s*s-1n);if(l.family==="R")den=1n+s*s;n=n*den+BigInt(l.k)*(l.family==="H"?p*(s*s-4n):p);}return [n,den];};
 const scales=menu.map(u=>["x","y","sum","difference"].reduce((p,d)=>p*(1n+BigInt(dir(d,u))**2n),1n));
 const sig=l=>menu.map((u,i)=>{const [n,d]=value(l,u);assert(scales[i]%d===0n,"scale");return String(n*(scales[i]/d));}).join(",");
 const groups=new Map();for(const l of lib){const s=sig(l);if(!groups.has(s))groups.set(s,[]);groups.get(s).push(l);}
 const hist={},seven=new Map(),two=new Map(),probes=[[2,1],[3,1],[4,4]],separation=probes.map(point=>({point,pairs:0,minGap:null,maxGap:null}));let signs={"-1":0,"1":0};
 for(const g of groups.values()){hist[g.length]=(hist[g.length]||0)+1;if(g.length===1)continue;assert(g.every(l=>base(l)===base(g[0])),"mixed base");
 if(g.length===7){const q=g.find(l=>l.family==="Q");assert(q,"missing Q");const expected=new Set([key(q),...["C","R","H"].flatMap(f=>[-1,1].map(k=>key({base:q.base,family:f,direction:"y",k})))]);assert(g.every(l=>expected.has(key(l)))&&new Set(g.map(key)).size===7,"seven class");assert(!seven.has(base(q)),"duplicate seven base");seven.set(base(q),1);}
 else if(g.length===2){const [a,b]=g;assert(a.family==="H"&&b.family==="H"&&a.k===b.k&&[-1,1].includes(a.k)&&new Set([a.direction,b.direction]).size===2&&[a.direction,b.direction].every(d=>["x","sum"].includes(d)),"doubleton");const s=two.get(base(a))||new Set();assert(!s.has(a.k),"duplicate sign");s.add(a.k);two.set(base(a),s);signs[a.k]++;
 for(const row of separation){const [an,ad]=value(a,row.point),[bn,bd]=value(b,row.point);assert(ad===1n&&bd===1n,"noninteger gap");const gap=Number(an>bn?an-bn:bn-an);assert(gap>0.88,"not separated");row.pairs++;row.minGap=row.minGap===null?gap:Math.min(row.minGap,gap);row.maxGap=row.maxGap===null?gap:Math.max(row.maxGap,gap);}}
 else throw Error("unknown class size");}
 const eligible=new Set(lib.filter(l=>l.family==="Q"&&Math.abs(l.base[0])<=2&&Math.abs(l.base[1])<=2&&l.base.slice(2).every(x=>Math.abs(x)<=2)).map(base));
 assert(lib.length===9339&&groups.size===6739&&hist[1]===5764&&hist[2]===650&&hist[7]===325,"census");
 assert(eligible.size===325&&seven.size===325&&two.size===325&&[...eligible].every(b=>seven.has(b)&&two.get(b)?.size===2),"base coincidence");
 assert(separation.every((r,i)=>r.pairs===650&&r.minGap===[120,600,29520][i]&&r.maxGap===r.minGap),"separation");
 return {laws:lib.length,classes:groups.size,histogram:hist,eligibleBases:eligible.size,sevenBases:seven.size,doubletonBases:two.size,identicalEligibleBaseSets:true,doubletonSigns:signs,multiClassLaws:325*11,singletons:hist[1],menu,separation};
}
function coverage(trials=1000000){let state=74103917;const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296;};const counts=[5,11,12,13],hits=counts.map(()=>0),m=399;for(let i=0;i<trials;i++){const B=Math.pow(rng(),1/m);let lo=1,hi=0;for(let j=1;j<=13;j++){const x=rng();lo=Math.min(lo,x);hi=Math.max(hi,x);const z=counts.indexOf(j);if(z>=0&&hi-lo>B)hits[z]++;}}return {trials,seed:74103917,referenceCount:m,rows:counts.map((k,i)=>({k,exact:k*(k-1)/((m+k-1)*(m+k)),simulation:hits[i]/trials,exclusions:hits[i],unionBound:k/(m+1)}))};}
function run(){return {schema:"holos.m31.doubleton-coverage-audit.v1",alias:audit(require("./m31-representation-policy.js").library()),coverage:coverage()};}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,audit,coverage};
