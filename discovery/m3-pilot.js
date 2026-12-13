"use strict";
// Geometry-first M3 pilot; dependency-free Node.js.
function invariant(ok,msg){if(!ok)throw Error(msg)}

function graph(kind){
 const adj=Array.from({length:16},()=>Array(16).fill(0));
 const S=new Set(["1,0","3,0","0,1","0,3","1,1","3,3"]);
 for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(i!==j){
 const x=i>>2,y=i%4,u=j>>2,v=j%4;
 adj[i][j]=+(kind==="rook"?(x===u||y===v):S.has(`${(u-x+4)%4},${(v-y+4)%4}`));
 }
 return adj;
}

function verifyGraph(A){
 const n=A.length; invariant(n===16,"size");
 for(let i=0;i<n;i++){invariant(A[i][i]===0&&A[i].reduce((a,b)=>a+b,0)===6,"degree");
 for(let j=0;j<n;j++){invariant(A[i][j]===A[j][i],"symmetry");let a=0;for(let k=0;k<n;k++)a+=A[i][k]*A[k][j];invariant(a===4*+(i===j)+2,"A^2 identity");}}
 // uniform eigenvalue 6, remaining +/-2; multiplicities from trace zero.
 return [[0,1],[4,6],[8,9]];
}

function distance(A,root){const d=Array(A.length).fill(-1),q=[root];d[root]=0;for(let k=0;k<q.length;k++)for(let j=0;j<A.length;j++)if(A[q[k]][j]&&d[j]<0){d[j]=d[q[k]]+1;q.push(j);}invariant(d.every(x=>x>=0),"connected");return d}

function metricBundle(A,ell,root,full){
 let reads=0; const read=(i,j)=>{reads++;return ell*distance(A,i)[j]};
 const ds=A.map((_,j)=>j===root?0:read(root,j));const min=Math.min(...ds.filter(x=>x>0));const nbr=ds.map((d,i)=>d===min?i:-1).filter(i=>i>=0);
 if(!full)return {value:`ell:${min}`,reads};
 invariant(nbr.length===6,"neighborhood size");
 const edge=Array.from({length:6},()=>Array(6).fill(false));
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)edge[i][j]=edge[j][i]=read(nbr[i],nbr[j])===min;
 let triangles=0;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++)if(edge[i][j]&&edge[j][k]&&edge[i][k])triangles++;
 return {value:`ell:${min};neighborTriangles:${triangles}`,reads};
}

function makeWorlds(){let worlds=[];for(const kind of ["rook","shrikhande"]){const A=graph(kind),spectrum=verifyGraph(A);for(const ell of [1,2])for(const D of [1,4]){
 const root=0,short=metricBundle(A,ell,root,false),long=metricBundle(A,ell,root,true);
 invariant(short.reads===15&&long.reads===30,"cost");
 // represent eigenvalues in quarter units, exact integer; rate = D/ell^2
 const spec=spectrum.map(([lambda,m])=>[lambda*4*D/(ell*ell),m]);
 invariant(spec.every(([x])=>Number.isInteger(x)),"spectral representation");
 worlds.push({id:`${kind}/${ell}/${D}`,kind,ell,D,responses:{spectrum:JSON.stringify(spec),rootDistances:short.value,localMetric:long.value,calibrateD:`D:${D}`}});
 }}return worlds}

function solve(worlds, menu, target){
 const memo=new Map();
 function go(ws,qs){
  if(!ws.length)return {cost:null,reason:"inconsistent_with_declared_model"};
  const targets=[...new Set(ws.map(target))];if(targets.length===1)return {cost:0,target:targets[0]};
  const key=ws.map(w=>w.id).join("|")+"::"+qs.map(q=>q.id).join("|");if(memo.has(key))return memo.get(key);
  let best={cost:null,reason:"unobservable_in_remaining_menu",witness:ws.map(w=>w.id)};
  for(const q of qs){const groups=new Map();for(const w of ws){const v=w.responses[q.id];if(!groups.has(v))groups.set(v,[]);groups.get(v).push(w)}
   if(groups.size<2)continue;
   const branches={};let max=0,possible=true;
   for(const [v,g] of groups){const child=go(g,qs.filter(x=>x.id!==q.id));branches[v]=child;if(child.cost===null)possible=false;else max=Math.max(max,child.cost)}
   const cost=q.cost+max;if(possible&&(best.cost===null||cost<best.cost))best={cost,query:q.id,branches};
  }memo.set(key,best);return best
 }return go(worlds,menu);
}

function update(worlds,query,value){return worlds.filter(w=>w.responses[query]===value)}

function run(){
 const ws=makeWorlds(),menu=[{id:"rootDistances",cost:15},{id:"calibrateD",cost:1},{id:"localMetric",cost:30}];
 const report=[];
 for(const spectrum of [...new Set(ws.map(w=>w.responses.spectrum))]){
 const compatible=update(ws,"spectrum",spectrum);const geometry=w=>`${w.kind}/${w.ell}`,joint=w=>w.id;
 const no=solve(compatible,[],geometry),plan=solve(compatible,menu,joint);
 invariant(no.cost===null,"spectral ambiguity");invariant(plan.cost===30&&plan.query==="localMetric","minimax menu cost");
 for(const w of compatible){let node=plan,spent=0,remaining=compatible;while(node.query){const q=menu.find(x=>x.id===node.query);spent+=q.cost;const y=w.responses[q.id];remaining=update(remaining,q.id,y);node=node.branches[y];}
 invariant(node.target===w.id&&remaining.length===1&&spent===30,"policy identification");}
 report.push({spectrumQuarterUnits:JSON.parse(spectrum),compatible:compatible.map(w=>w.id),spectralOnly:no,geometryPlan:solve(compatible,menu,geometry),jointPlan:plan});
 }
 invariant(update(ws,"spectrum","invalid").length===0,"out-of-family rejection");
 invariant(solve([],menu,w=>w.id).reason==="inconsistent_with_declared_model","empty hypothesis set");
 // Verify the invariant survives all root choices and a nontrivial relabelling.
 for(const kind of ["rook","shrikhande"]){const A=graph(kind),p=Array.from({length:16},(_,i)=>(5*i+3)%16),B=p.map(i=>p.map(j=>A[i][j]));verifyGraph(B);
 for(let i=0;i<16;i++)invariant(metricBundle(B,2,i,true).value===`ell:2;neighborTriangles:${kind==="rook"?2:0}`,"root and relabel invariant");}
 const common=report.find(x=>x.compatible.length===4);invariant(common&&common.compatible.some(x=>x.endsWith("/1/1"))&&common.compatible.some(x=>x.endsWith("/2/4")),"geometry-physics scale degeneracy");
 return {schema:"holos.geometry-first.m3-pilot.v1",scope:"exact finite discrete candidate family; authored benchmark, no independent blind custody",worldCount:ws.length,menu,initialSpectrumCost:"conditioned on supplied exact spectrum; acquisition cost not modeled",report,checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(run(),null,2));
module.exports={graph,verifyGraph,distance,metricBundle,makeWorlds,solve,update,run};
