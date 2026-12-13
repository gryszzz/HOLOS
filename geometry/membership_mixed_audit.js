// Audit the archived mixed decision tree, and report the coarsened-query lower bound.
function analyze(tree){
 const leaves=[];function visit(n,trace){if(n.count!==undefined){leaves.push({depth:trace.length,worlds:n.worlds,count:n.count,trace});return;}for(const [response,child] of Object.entries(n.responses))visit(child,[...trace,{query:n.query,response}]);}visit(tree,[]);
 const groups={};for(const l of leaves.filter(x=>x.depth===6)){const reason=l.trace[3].response==="C"?"fourthPairCrossBlock":"fourSameTypePairsAndFifthSameType";if(!groups[reason])groups[reason]={worlds:0,leaves:0,byTarget:[0,0,0]};const g=groups[reason];g.worlds+=l.worlds;g.leaves++;g.byTarget[l.count]+=l.worlds;}
 return {groups,depthSixWorlds:Object.values(groups).reduce((s,g)=>s+g.worlds,0),leaves:leaves.filter(x=>x.depth===6)};
}
const archive=require('../research/results/membership-mixed-001.json');
module.exports=()=>analyze(archive.tree);
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
