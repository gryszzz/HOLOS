"use strict";
function representationModule(){
 const protocol={families:["Q","C","R","H"],directions:["x","y","sum","difference"],trainingReads:5,validationReads:6,calibrationCount:399,alpha:.05,riskTarget:.05,policies:["quadratic_only","selected_family","union_guard"],selection:"smallest held-out RMSE among jointly compatible laws; ties Q,C,R,H then ID; training intercept frozen at training midpoint",noiseRisk:11/410};
 const dirs={x:([x,y])=>x,y:([x,y])=>y,sum:([x,y])=>x+y,difference:([x,y])=>x-y};
 function feature(f,u){if(f.family==="Q")return 0;const s=dirs[f.direction](u),v=s*(s*s-1);return f.family==="C"?v:f.family==="R"?v/(1+s*s):v*(s*s-4);}
 function value(l,[x,y]){const [a,b,c,d,e]=l.base;return a*x+b*y+c*x*x+d*x*y+e*y*y+l.k*feature(l,[x,y]);}
 function library(){const out=[],add=(base,family,direction,k)=>out.push({id:out.length,base,family,direction,k});
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const bases=[[a,b,0,0,0]];for(let j=2;j<=4;j++)for(let c=-3;c<=3;c++)if(c){const l=[a,b,0,0,0];l[j]=c;bases.push(l);}
 for(const l of bases){add(l,"Q",null,0);if(Math.abs(a)<=2&&Math.abs(b)<=2&&l.slice(2).every(x=>Math.abs(x)<=2))for(const f of ["C","R","H"])for(const d of protocol.directions)for(const k of [-1,1])add(l,f,d,k);}}
 return out;}
 function lawKey(l){return JSON.stringify([l.base,l.family,l.direction,l.k]);}
 function decide(train,validation,reference,lib=library()){
  if(train.length!==5||validation.length!==6||reference.length!==399)throw Error("frozen design size");
  const B=Math.max(...reference.map(Math.abs)),groups=Object.fromEntries(protocol.families.map(f=>[f,{train:0,compatible:[],best:null}]));
  for(const l of lib){const res=train.map(a=>a.y-value(l,a.u)),lo=Math.max(...res)-B,hi=Math.min(...res)+B;if(lo>hi+1e-10)continue;
   const g=groups[l.family];g.train++;
   const intercept=(lo+hi)/2,rv=validation.map(a=>a.y-value(l,a.u)),vlo=Math.max(lo,Math.max(...rv)-B),vhi=Math.min(hi,Math.min(...rv)+B);
   if(vlo>vhi+1e-10)continue;
   const loss=rv.reduce((s,x)=>s+(x-intercept)**2,0)/rv.length;g.compatible.push(l);if(!g.best||loss<g.best.loss-1e-10)g.best={law:l,loss};
  }
  const eligible=protocol.families.filter(f=>groups[f].compatible.length),ranked=eligible.sort((a,b)=>groups[a].best.loss-groups[b].best.loss||protocol.families.indexOf(a)-protocol.families.indexOf(b)),selected=ranked[0]||null,all=protocol.families.flatMap(f=>groups[f].compatible);
  function outcome(set){return set.length===0?{status:"rejection"}:set.length===1?{status:"provisional",law:set[0]}:{status:"ambiguity",count:set.length,witness:set.slice(0,2)};}
  return {B,selected,trainCounts:Object.fromEntries(protocol.families.map(f=>[f,groups[f].train])),counts:Object.fromEntries(protocol.families.map(f=>[f,groups[f].compatible.length])),decisions:{quadratic_only:outcome(groups.Q.compatible),selected_family:outcome(selected?groups[selected].compatible:[]),union_guard:outcome(all)},compatible:all};
 }
 // Exact binomial one-sided upper confidence bound (inversion of binomial lower tail).
 function upper(k,n,alpha){if(!n||k===n)return 1;const cdf=p=>{let s=0,v=(1-p)**n;for(let i=0;i<=k;i++){if(i)v*=((n-i+1)/i)*(p/(1-p));s+=v;}return s;};let l=0,h=1;for(let i=0;i<70;i++){const m=(l+h)/2;if(cdf(m)>alpha)l=m;else h=m;}return (l+h)/2;}
 return {protocol,library,value,lawKey,decide,upper};
}
module.exports=representationModule();
