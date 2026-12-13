"use strict";
function score(record){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 // Independent graph construction: rows/columns as cliques; toroidal horizontal,
 // vertical and northeast edges. No import of the inference engine.
 const kinds=["rook","shrikhande"],model={};
 for(const kind of kinds){
  const N=16,adj=Array.from({length:N},()=>new Set());
  const link=(i,j)=>{adj[i].add(j);adj[j].add(i)};
  if(kind==="rook"){
   for(let r=0;r<4;r++)for(let x=0;x<4;x++)for(let y=x+1;y<4;y++){link(4*r+x,4*r+y);link(4*x+r,4*y+r)}
  }else{
   for(let r=0;r<4;r++)for(let c=0;c<4;c++){const v=4*r+c;link(v,4*((r+1)%4)+c);link(v,4*r+(c+1)%4);link(v,4*((r+1)%4)+(c+1)%4)}
  }
  const triangles=[];
  for(let i=0;i<N;i++){
   assert(adj[i].size===6&&!adj[i].has(i),"degree");
   for(let j=0;j<N;j++)if(i!==j)assert([...adj[i]].filter(k=>adj[j].has(k)).length===2,"common neighbor count");
   const ns=[...adj[i]];let count=0;
   for(let a=0;a<ns.length;a++)for(let b=a+1;b<ns.length;b++)for(let c=b+1;c<ns.length;c++)if(adj[ns[a]].has(ns[b])&&adj[ns[a]].has(ns[c])&&adj[ns[b]].has(ns[c]))count++;
   triangles.push(count);
  }
  assert(triangles.every(x=>x===(kind==="rook"?2:0)),"triangle count");
  // A²=4I+2J by common-neighbor counts; connected since all pairs have
  // common neighbors; uniform eigenvalue 6; trace 0 => 6 + 2p - 2(15-p)=0.
  const plus=(30-6)/4,minus=15-plus;
  const spectrum=[[0,1],[6-2,plus],[6+2,minus]];
  // Derive root metric and local bundle costs from the actual graph;
  // diameter 2 follows from common-neighbor count.
  const root=0,ns=[...adj[root]];
  const d=Array.from({length:N},(_,j)=>j===root?0:adj[root].has(j)?1:2);
  const rootCost=d.filter(x=>x>0).length,localCost=rootCost+ns.length*(ns.length-1)/2;
  model[kind]={spectrum,triangles,rootCost,localCost};
 }
 const worlds=[];
 for(const kind of kinds)for(const ell of [1,2])for(const D of [1,4]){
  const m=model[kind];
  worlds.push({id:`${kind}/${ell}/${D}`,spec:m.spectrum.map(([x,n])=>[4*x*D/(ell*ell),n]),values:{rootDistances:`ell:${ell}`,localMetric:`ell:${ell};neighborTriangles:${m.triangles[0]}`,calibrateD:`D:${D}`}});
 }
 const menu=[{id:"rootDistances",cost:model.rook.rootCost},{id:"calibrateD",cost:1},{id:"localMetric",cost:model.rook.localCost}];
 assert(JSON.stringify(record.menu)===JSON.stringify(menu),"archive menu");
 const keys=[...new Set(worlds.map(w=>JSON.stringify(w.spec)))];
 assert(record.worldCount===8&&record.report.length===keys.length,"archive size");
 const classes=[];
 for(const key of keys){
  const ws=worlds.filter(w=>JSON.stringify(w.spec)===key);
  const a=record.report.find(x=>JSON.stringify(x.spectrumQuarterUnits)===key);
  assert(a&&JSON.stringify(a.compatible)===JSON.stringify(ws.map(w=>w.id)),"compatibility");
  const subsets=[];
  for(let mask=0;mask<1<<menu.length;mask++){
   const qs=menu.filter((_,i)=>mask&(1<<i));
   const signatures=ws.map(w=>JSON.stringify(qs.map(q=>w.values[q.id])));
   subsets.push({queries:qs.map(q=>q.id),cost:qs.reduce((s,q)=>s+q.cost,0),identifies:new Set(signatures).size===ws.length});
  }
  const fixed=Math.min(...subsets.filter(s=>s.identifies).map(s=>s.cost));
  // Independent adaptive lower bound: every world has a different-geometry
  // twin with identical response to every cheap bundle, so every successful
  // leaf must include the expensive bundle. Check this for all worlds.
  const cheap=menu.filter(q=>q.id!=="localMetric");
  for(const w of ws)assert(ws.some(v=>v.id.split("/")[0]!==w.id.split("/")[0]&&cheap.every(q=>v.values[q.id]===w.values[q.id])),"missing adversarial twin");
  const adaptiveLower=menu.find(q=>q.id==="localMetric").cost;
  assert(fixed===30&&adaptiveLower===30&&a.jointPlan.cost===30&&a.geometryPlan.cost===30&&a.jointPlan.query==="localMetric"&&a.geometryPlan.query==="localMetric"&&a.spectralOnly.cost===null,"cost evidence");
  for(const w of ws){
   const y=w.values.localMetric;
   assert(a.jointPlan.branches[y].target===w.id&&a.jointPlan.branches[y].cost===0,"joint leaf");
   assert(a.geometryPlan.branches[y].target===w.id.split("/").slice(0,2).join("/")&&a.geometryPlan.branches[y].cost===0,"geometry leaf");
  }
  classes.push({spectrumQuarterUnits:JSON.parse(key),worlds:ws.length,fixedSubsets:subsets,minimumFixedCost:fixed,adaptiveLowerBound:adaptiveLower,adaptiveAchievableCost:30});
 }
 return {schema:"holos.m3.independent-scorer.v1",scope:"separately implemented scorer; not external replication; verifies archived evidence against reconstructed mathematical model",graphs:model,classes,subsetChecks:classes.length*8,worldTwinChecks:8,checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(score(require("./m3-pilot-result.json")),null,2));
module.exports={score};
