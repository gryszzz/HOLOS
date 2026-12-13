"use strict";
function primitiveAudit(pilot){
 const check=(ok,m)=>{if(!ok)throw Error(m)};
 const ws=pilot.makeWorlds(),pairs=[];
 for(let i=0;i<16;i++)for(let j=i+1;j<16;j++)pairs.push([i,j]);
 const maps=Object.fromEntries(["rook","shrikhande"].map(k=>[k,pilot.graph(k).map((_,i)=>pilot.distance(pilot.graph(k),i))]));
 const reports=[];
 for(const s of new Set(ws.map(w=>w.responses.spectrum))){
  const c=pilot.update(ws,"spectrum",s),all=(1<<c.length)-1,memo=new Map();
  const responses=pairs.map(([i,j])=>c.map(w=>w.ell*maps[w.kind][i][j]));
  function solve(mask){
   if((mask&(mask-1))===0)return {cost:0,target:c[Math.log2(mask)].id};
   if(memo.has(mask))return memo.get(mask);
   let best={cost:null};
   for(let q=0;q<pairs.length;q++){
    const groups=new Map();for(let i=0;i<c.length;i++)if(mask&(1<<i)){const y=responses[q][i];groups.set(y,(groups.get(y)||0)|(1<<i))}
    if(groups.size===1)continue;
    let worst=0,ok=true,branches={};
    for(const [y,g] of groups){const child=solve(g);if(child.cost===null){ok=false;break;}worst=Math.max(worst,child.cost);branches[y]=child;}
    if(ok&&(best.cost===null||1+worst<best.cost))best={cost:1+worst,pair:pairs[q],branches};
   }
   memo.set(mask,best);return best;
  }
  const plan=solve(all);
  for(const w of c){let n=plan,cost=0;while(n.pair){let [i,j]=n.pair;n=n.branches[w.ell*maps[w.kind][i][j]];cost++}check(n.target===w.id&&cost<=plan.cost,"primitive policy replay")}
  const oneQuerySeparators=responses.filter(x=>new Set(x).size===c.length).length;
  check(plan.cost===(c.length===4?2:1),"unexpected optimum");
  reports.push({spectrum:JSON.parse(s),worlds:c.map(w=>w.id),primitiveMinimax:plan.cost,bundleMinimax:30,oneQuerySeparators,subproblems:memo.size,plan});
 }
 return {schema:"holos.primitive-cost.v1",scope:"Exact distance-only subcase with known candidate vertex labellings and supplied spectrum, all 120 pairs unit cost. Not arbitrary relabelings, not noisy, not an optimum for the original unrestricted membership problem.",candidateQueries:pairs.length,reports,checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(primitiveAudit(require("./m3-pilot.js")),null,2));
module.exports={primitiveAudit};
