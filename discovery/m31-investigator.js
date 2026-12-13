"use strict";
function investigate(p){
 const round=x=>Number(x.toFixed(10));
 function fit(samples,prior){
  return p.grammar.flatMap(law=>{
   let lo=-Infinity,hi=Infinity;
   for(const {u,y} of samples){const v=y-law[0]*u[0]-law[1]*u[1];lo=Math.max(lo,v-p.bound);hi=Math.min(hi,v+p.bound);}
   if(prior){lo=Math.max(lo,prior[0]);hi=Math.min(hi,prior[1]);}
   if(lo>hi||prior&&lo===hi)return [];
   const g=(a,b)=>b?g(b,a%b):Math.abs(a),d=g(law[0],law[1]);
   const v=[law[1]/d,-law[0]/d].map(x=>x===0?0:x);
   return [{law,interval:[lo,hi],basis:v,exactWitnessDot:law[0]*v[0]+law[1]*v[1]}];
  });
 }
 function summarize(rows,bayes){
  const weight=rows.reduce((a,r)=>a+r.interval[1]-r.interval[0],0);
  let ci=null;
  if(bayes&&weight>0){
   const lo=Math.min(...rows.map(r=>r.interval[0])),hi=Math.max(...rows.map(r=>r.interval[1]));
   function quantile(q){let a=lo,b=hi;for(let i=0;i<55;i++){const m=(a+b)/2,c=rows.reduce((s,r)=>s+Math.max(0,Math.min(m,r.interval[1])-r.interval[0]),0)/weight;if(c<q)a=m;else b=m;}return round((a+b)/2);}
   ci=[quantile(.05),quantile(.95)];
  }
  return {alarm:rows.length===0,uniqueLaw:rows.length===1,identifiedParameters:false,credible90:ci,candidates:rows.map(r=>({...r,interval:r.interval.map(round),probability:bayes?round((r.interval[1]-r.interval[0])/weight):null}))};
 }
 const trainSet=fit(p.train,null),all=[...p.train,...p.validate];
 return {id:p.id,trainingLawCount:trainSet.length,observationsUsed:all.length,set:summarize(fit(all,null),false),bayes:summarize(fit(all,p.prior),true)};
}
if(require.main===module){const p=JSON.parse(require("node:fs").readFileSync(0,"utf8"));console.log(JSON.stringify(p.map(investigate)));}
module.exports={investigate};
