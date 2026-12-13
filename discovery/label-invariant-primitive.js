"use strict";
function labelInvariantAudit(pilot){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const pairs=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)pairs.push([i,j]);
 const permutations=[];function perm(p,r){if(!r.length){permutations.push(p);return;}for(const x of r)perm([...p,x],r.filter(y=>x!==y));}perm([],Array.from({length:6},(_,i)=>i));
 const kinds=["rook","shrikhande"],templates=[new Set(),new Set()];
 // Derive all possible local worlds from actual graphs, not candidate label access.
 for(let k=0;k<2;k++){
  const A=pilot.graph(kinds[k]);pilot.verifyGraph(A);
  for(let root=0;root<16;root++){
   const ns=A[root].map((x,i)=>x?i:-1).filter(i=>i>=0);assert(ns.length===6,"degree");
   const local=new Set();
   for(const p of permutations){let a=0;for(let q=0;q<15;q++){const [i,j]=pairs[q];if(A[ns[p[i]]][ns[p[j]]])a|=1<<q;}local.add(a);}
   assert(local.size===(k===0?10:60),"local graph count");
   if(root===0)for(const a of local)templates[k].add(a);
   else assert([...local].every(a=>templates[k].has(a)),"root invariance");
  }
 }
 assert([...templates[0]].every(a=>!templates[1].has(a)),"local ambiguity with complete access");
 const worlds=templates.flatMap((s,k)=>[...s].sort((a,b)=>a-b).map(a=>({a,k})));
 let type0=0n,all=(1n<<BigInt(worlds.length))-1n;const yes=Array(15).fill(0n);
 worlds.forEach((w,i)=>{const b=1n<<BigInt(i);if(w.k===0)type0|=b;yes.forEach((_,q)=>{if(w.a&(1<<q))yes[q]|=b;})});
 const memo=new Map();let splits=0;
 function solve(s){
  if((s&type0)===0n||(s&type0)===s)return {cost:0,type:(s&type0)===s?0:1};
  if(memo.has(s))return memo.get(s);
  let best={cost:Infinity};
  for(let q=0;q<15;q++){
   const a=s&yes[q],b=s^a;if(!a||!b)continue;
   splits++;const ca=solve(a),cb=solve(b),c=1+Math.max(ca.cost,cb.cost);
   if(c<best.cost)best={cost:c,q};
  }
  assert(Number.isFinite(best.cost),"no separating local policy");
  memo.set(s,best);return best;
 }
 function tree(s){const n=solve(s);if(n.cost===0)return {target:kinds[n.type]};return {pair:pairs[n.q],edge:tree(s&yes[n.q]),nonedge:tree(s&~yes[n.q])}}
 const optimum=solve(all).cost,policy=tree(all),hist={};assert(optimum===5,"unexpected optimum");
 for(const w of worlds){let n=policy,count=0;while(n.pair){const q=pairs.findIndex(p=>p[0]===n.pair[0]&&p[1]===n.pair[1]);n=w.a&(1<<q)?n.edge:n.nonedge;count++;}assert(n.target===kinds[w.k]&&count<=optimum,"policy replay");hist[count]=(hist[count]||0)+1;}
 // Root survey returns metric scale and neighbor handles, never template labels.
 // Count every physical read and replay over all 6! local orderings and all roots.
 let fullReplays=0,worst=0,earlyWorst=0;
 for(let k=0;k<2;k++){
  const A=pilot.graph(kinds[k]),ds=A.map((_,i)=>pilot.distance(A,i));
  for(let root=0;root<16;root++)for(const ell of [1,2]){
   const others=Array.from({length:16},(_,i)=>i).filter(i=>i!==root);
   const rootValues=others.map(i=>ell*ds[root][i]);
   const min=Math.min(...rootValues),neighbors=others.filter((_,i)=>rootValues[i]===min);
   assert(min===ell&&neighbors.length===6,"scale or neighborhood");
   // 14 readings suffice because both shells must occur and their sizes are 6 and 9.
   const partial=rootValues.slice(0,14),small=Math.min(...partial);
   assert(small===ell&&new Set(partial).size===2,"root scale with 14");
   const early=others.slice(0,14).filter((_,i)=>partial[i]===small);
   if(early.length===5)early.push(others[14]);
   assert(early.length===6&&early.every(v=>neighbors.includes(v)),"root final handle inference");
   for(const p of permutations){
    const ns=p.map(i=>neighbors[i]);let n=policy,reads=0;
    while(n.pair){const [i,j]=n.pair;n=ds[ns[i]][ns[j]]*ell===min?n.edge:n.nonedge;reads++;}
    assert(n.target===kinds[k],"arbitrary local ordering");
    // Given supplied exact r, scale fixes D for all finite cases.
    fullReplays++;worst=Math.max(worst,15+reads);earlyWorst=Math.max(earlyWorst,14+reads);
   }
  }
 }
 assert(worst===20&&earlyWorst===19,"protocol costs");
 return {schema:"holos.label-invariant-primitive.v1",scope:"Exact same root-local distance oracle and arbitrary unknown candidate relabeling as original bundle; root and handle order chosen without hidden geometry access. Minimax optimal only for the post-survey 15-pair neighborhood menu. No global all-pairs optimum claim.",localTemplates:{rook:templates[0].size,shrikhande:templates[1].size},localCandidatePairs:15,localMinimax:optimum,nonterminalSubproblems:memo.size,informativeSplits:splits,localDepthHistogram:hist,policy,fullProtocol:{originalBundle:30,rootSurvey:15,adaptiveNeighborhood:optimum,worstCase:worst,readReduction:30-worst,earlyRootSurvey:14,earlyRootWorstCase:earlyWorst,earlyRootReason:"six near and nine far vertices; after 14 readings both shells occur and the last shell is forced"},replaysAcrossRootsScalesAndLocalOrders:fullReplays,checks:"passed"};
}
if(require.main===module) console.log(JSON.stringify(labelInvariantAudit(require("./m3-pilot.js")),null,2));
module.exports={labelInvariantAudit};
