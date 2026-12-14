"use strict";
function probeModule(m){
 const protocol={seeds:[18391273,82713951],casesPerCohort:640,probePoints:[[4,4],[4,-4]],repeatPoints:[[0,1],[0,-1]],alpha:.05/6,riskTarget:.05,originalSeeds:[82130719,97513321],primary:["base","repeat_two","expanded_two"],scope:"Same-author authored population. Expanded coordinates are new access, not available on the capped channel. All earlier outputs frozen. Two new independent errors per case, reused across probe policies for paired comparison. No external validation."};
 const key=m.lawKey;
 function fit(l,data,B){const r=data.map(x=>x.y-m.value(l,x.u)),lo=Math.max(...r)-B,hi=Math.min(...r)+B;return lo<=hi+1e-10?{law:l,lo,hi}:null;}
 function outcome(c){return c.length===0?{status:"rejection"}:c.length===1?{status:"provisional",law:c[0].law}:{status:"ambiguity",count:c.length};}
 function confirm(c,data,B,obs){
  let fit0=c.map(l=>fit(l,data,B)).filter(Boolean),fixed=fit0.map(x=>({law:x.law,intercept:(x.lo+x.hi)/2})),trace=[];
  for(const a of obs){
   const predictions=fixed.map(x=>({id:x.law.id,error:a.y-m.value(x.law,a.u)-x.intercept}));
   fit0=fit0.map(x=>fit(x.law,[...data,...obs.slice(0,trace.length+1)],B)).filter(Boolean);
   trace.push({remaining:fit0.length,outcome:outcome(fit0),predictions});
  }return trace;
 }
 function power(){
  const a=protocol.alpha,p=.014;
  function cdf(k,n,p){if(k<0)return 0;let v=(1-p)**n,s=v;for(let i=1;i<=k;i++){v*=((n-i+1)/i)*(p/(1-p));s+=v;}return s;}
  const cut=n=>{let k=-1,v=.95**n,s=v;while(s<=a&&k<n-1){k++;v*=((n-k)/(k+1))*.05/.95;s+=v;}return k;};
  const first=f=>{for(let n=1;n<10000;n++)if(f(n))return n;throw Error("search bound");};
  const get=n=>({n,criticalErrors:cut(n),power:Number(cdf(cut(n),n,p).toFixed(9))});
  return {assumedError:p,alpha:a,minZero:first(n=>cut(n)>=0),minTwo:first(n=>cut(n)>=2),achieved:[142,146].map(get),required:[.8,.9,.95].map(t=>({target:t,...get(first(n=>cdf(cut(n),n,p)>=t))})),planned640At60PercentIssued:get(384)};
 }
 return {protocol,fit,confirm,power,key};
}
module.exports=probeModule(require("./m31-representation-policy.js"));
