// Exact off-diagonal resolvent observability over all two-block memberships.
function crossPort(calculator){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const n=9,N=18,all=(1<<N)-1;
 function gcd(a,b){a=a<0n?-a:a;while(b){[a,b]=[b,a%b]}return a}
 function f(a,b=1n){if(b<0n){a=-a;b=-b}let d=gcd(a,b);return [a/d,b/d]}
 const add=(a,b)=>f(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const sub=(a,b)=>add(a,[-b[0],b[1]]);
 const mul=(a,b)=>f(a[0]*b[0],a[1]*b[1]);
 const div=(a,b)=>f(a[0]*b[1],a[1]*b[0]);
 const key=a=>a[0]+"/"+a[1],num=a=>Number(a[0])/Number(a[1]);
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const s=f(3n,10n),g=f(1n,18n);
 const common=div(mul(g,g),mul(add(s,g),add(add(s,f(1n)),g)));
 function neighbors(type,i){return type?[Math.floor(i/3)*3+(i+1)%3,Math.floor(i/3)*3+(i+2)%3,(i+3)%9,(i+6)%9]:[(i+1)%9,(i+8)%9,(i+2)%9,(i+7)%9]}
 // Solve (196 I -45 H) v = 45 e_0, exactly. Then add common hub term to s v.
 function column(type){
  const A=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>f(j===n?(i===0?45n:0n):i===j?196n:neighbors(type,i).includes(j)?-45n:0n)));
  for(let i=0;i<n;i++){let p=i;while(p<n&&A[p][i][0]===0n)p++;assert(p<n,"singular");[A[p],A[i]]=[A[i],A[p]];let d=A[i][i];A[i]=A[i].map(v=>div(v,d));for(let j=0;j<n;j++)if(j!==i){let z=A[j][i];A[j]=A[j].map((v,k)=>sub(v,mul(z,A[i][k])));}}
  const v=A.map(r=>r[n]);
  for(let i=0;i<n;i++){let lhs=mul(f(196n),v[i]);for(const j of neighbors(type,i))lhs=sub(lhs,mul(f(45n),v[j]));assert(key(lhs)===key(f(i===0?45n:0n)),"exact residual");}
  return v.map(x=>add(common,mul(s,x)));
 }
 const columns=[column(0),column(1)];
 const ring=new Set(columns[0].slice(1).map(key)),torus=new Set(columns[1].slice(1).map(key)),cross=key(common);
 assert(!ring.has(cross)&&!torus.has(cross)&&[...ring].every(k=>!torus.has(k)),"response classes collide");
 function relative(type,a,b){return type?((Math.floor(b/3)-Math.floor(a/3)+3)%3)*3+(b%3-a%3+3)%3:(b-a+9)%9}
 const codebook=[...new Set([cross,...ring,...torus])];
 const codes=columns.map(c=>c.map(v=>codebook.indexOf(key(v))));
 let worlds=[];
 for(let mask=1;mask<=all;mask+=2)if(pop(mask)===n){
   let ranks=[],count=[0,0];
   for(let i=0;i<N;i++){let b=(mask>>i)&1?0:1;ranks.push(count[b]++);}
   for(let k=0;k<4;k++)worlds.push({id:worlds.length,mask,ranks,types:[k&1,k>>1],q:(k&1)+(k>>1)});
 }
 function code(w,p){
  const [a,b]=p,ba=(w.mask>>a)&1?0:1,bb=(w.mask>>b)&1?0:1;
  if(ba!==bb)return 0;
  return codes[w.types[ba]][relative(w.types[ba],w.ranks[a],w.ranks[b])];
 }
 const pairs=[];
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)pairs.push([i,j]);
 const singles=pairs.map(pair=>{
  const counts=Array.from({length:codebook.length},()=>[0,0,0]);
  for(const w of worlds)counts[code(w,pair)][w.q]++;
  const cells=counts.flatMap((a,i)=>a.some(Boolean)?[{rationalResponse:codebook[i],countByTarget:a,targets:a.flatMap((v,k)=>v?[k]:[]),size:a.reduce((s,v)=>s+v,0)}]:[]);
  const maxDiameter=Math.max(...cells.map(c=>c.targets.at(-1)-c.targets[0]));
  return {pair,cellCount:cells.length,maxDiameter,uniqueTargetWorlds:cells.filter(c=>c.targets.length===1).reduce((s,c)=>s+c.size,0),cells};
 });
 assert(singles.every(x=>x.maxDiameter===2&&x.uniqueTargetWorlds===0),"single-port conclusion failed");
 // Two triangles and six disjoint pairs: independence number is eight, so
 // every nine-site block contains an edge. Any fixed graph with <=11 edges
 // has independent set >= ceil(18^2/(18+2*11))=9 by random-order bound.
 const schedule=[[0,1],[0,2],[1,2],[3,4],[3,5],[4,5],[6,7],[8,9],[10,11],[12,13],[14,15],[16,17]];
 const byId=worlds;
 const stages=[];
 for(let k=0;k<=schedule.length;k++){
  const cells=calculator.partition(worlds,schedule.slice(0,k),(w,p)=>String(code(w,p)));
  let maxDiameter=0,unique=0,patterns={};
  for(const c of cells){let q=[...new Set(c.members.map(id=>byId[id].q))].sort((a,b)=>a-b);maxDiameter=Math.max(maxDiameter,q.at(-1)-q[0]);if(q.length===1)unique+=c.size;patterns[q.join(",")]=(patterns[q.join(",")]||0)+1;}
  stages.push({queries:k,...calculator.summarize(cells),maxCountDiameter:maxDiameter,worldsWithIdentifiedCount:unique,targetPatterns:patterns});
 }
 assert(stages[11].maxCountDiameter>0&&stages[12].maxCountDiameter===0,"fixed threshold");
 // Direct full-system residual for a handful of representative worlds: rational
 // full response entries satisfy (sI+L)G=sI, including hub row.
 let residualChecks=0;
 for(const w of [worlds[0],worlds[1],worlds[2],worlds[3],worlds[worlds.length-2]]){
  for(const j of [0,8,17]){
   const b=(w.mask>>j)&1?0:1;
   const z=Array.from({length:N},(_,i)=>{let a=(w.mask>>i)&1?0:1;return a===b?columns[w.types[b]][relative(w.types[b],w.ranks[j],w.ranks[i])]:common});
   const hub=div(mul(s,g),mul(s,add(add(s,f(1n)),g))); // sG_hub,j = g/(s+1+g)
   for(let i=0;i<N;i++){
    let a=(w.mask>>i)&1?0:1,local=neighbors(w.types[a],w.ranks[i]);
    let lhs=sub(mul(add(add(s,g),f(4n)),z[i]),mul(g,hub));
    for(let k=0;k<N;k++)if(((w.mask>>k)&1?0:1)===a&&local.includes(w.ranks[k]))lhs=sub(lhs,z[k]);
    assert(key(lhs)===key(i===j?s:f(0n)),"full hidden residual");
    residualChecks++;
   }
   let lhs=mul(add(s,f(1n)),hub);for(const v of z)lhs=sub(lhs,mul(g,v));assert(lhs[0]===0n,"full hub residual");residualChecks++;
  }
 }
 return {schema:"holos.membership.crossport.v1",scope:"Exact one-scalar normalized off-diagonal real resolvent, distinct sites, s=3/10, same 9/9 physical membership family, no simultaneous inputs or diagonal queries. Equal scalar counts do not imply equal physical cost.",worlds:worlds.length,s:0.3,hubCoupling:1/18,common:{rational:cross,value:num(common)},columns:columns.map(c=>c.map(v=>({rational:key(v),value:num(v)}))),classCounts:{ring:ring.size,torus:torus.size,cross:1},residualChecks,singles,schedule,stages,minimumFixedQueries:12,proof:"A fixed query graph must contain an edge in every possible nine-site block, equivalently independence number <=8. Otherwise flip the unprobed block type while preserving every measured response. For <=11 edges the random-order independent-set bound gives alpha >= sum 1/(1+degree) >= 324/(18+22)>8. Two disjoint triangles and six disjoint pairs achieve alpha=8. Adaptive optimum not determined."};
}
const calculator=require('./observability.js');
module.exports=()=>crossPort(calculator);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
