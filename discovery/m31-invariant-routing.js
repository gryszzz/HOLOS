"use strict";
function invariantModule(legacy){
 const transforms=[];for(const swap of [false,true])for(const sx of [1,-1])for(const sy of [1,-1])transforms.push({swap,sx,sy,id:`${swap?"swap":"identity"}:${sx}:${sy}`});
 const point=(u,t)=>t.swap?[t.sx*u[1],t.sy*u[0]]:[t.sx*u[0],t.sy*u[1]];
 const inverse=t=>t.swap?{swap:true,sx:t.sy,sy:t.sx}:t;
 const packet=(p,t)=>({...p,history:p.history.map(a=>({...a,u:point(a.u,t)})),menu:p.menu.map(a=>({...a,u:point(a.u,t)}))});
 // Select a stored representative, with a public, orientation-invariant tie key on ordered coordinates.
 function legacyRoute(p,budget){
  const candidates=transforms.map(t=>{const q=packet(p,t),key=legacy.geometryKey(q),policy=legacy.routes[key]?.[budget];return {t,q,key,policy,order:JSON.stringify([q.history.map(a=>a.u),[...q.menu].sort((a,b)=>a.id.localeCompare(b.id)).map(a=>a.u)])};}).filter(x=>x.policy);
  candidates.sort((a,b)=>a.key.localeCompare(b.key)||a.order.localeCompare(b.order));
  if(!candidates.length)return {known:false,policy:"challenge",transform:transforms[0],matches:0,distinctPolicies:0};
  const a=candidates[0];return {known:true,policy:a.policy,transform:a.t,matches:candidates.length,distinctPolicies:new Set(candidates.map(x=>x.policy)).size};
 }
 function coefficients(l,t){
  // g(v)=f(T^-1 v). Transform coefficient vectors by signed permutations.
  const powers=[[1,0],[0,1],[2,0],[1,1],[0,2],[0,3],[3,0],[2,1],[1,2]];
  const out=Array(9).fill(0);
  for(let j=0;j<l.length;j++){const [a,b]=powers[j],i=t.swap?b:a,k=t.swap?a:b,n=powers.findIndex(([x,y])=>x===i&&y===k);out[n]+=l[j]*t.sx**i*t.sy**k;}
  return out;
 }
 function scan(history,bound){
  // Independently enumerate the declared dictionary via full coefficient product, then sparsity restriction.
  // Each row gets an explicit residual-spread certificate; no caller-supplied completeness flag.
  if(!Array.isArray(history)||!history.length||!Number.isFinite(bound)||bound<0||history.some(x=>!Array.isArray(x.u)||x.u.length!==2||!x.u.every(Number.isFinite)||!Number.isFinite(x.y)))throw Error("invalid data");
  const ledger=[],candidates=[];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let c=-3;c<=3;c++)for(let d=-3;d<=3;d++)for(let e=-3;e<=3;e++){
   if([c,d,e].filter(x=>x!==0).length>1)continue;
   const law=[a,b,c,d,e,0],res=history.map(({u:[x,y],y:z})=>z-(a*x+b*y+c*x*x+d*x*y+e*y*y));
   let lo=0,hi=0;for(let i=1;i<res.length;i++){if(res[i]<res[lo])lo=i;if(res[i]>res[hi])hi=i;}
   const radius=(res[hi]-res[lo])/2,compatible=res[hi]-res[lo]<=2*bound+1e-10;
   ledger.push({law,minIndex:lo,maxIndex:hi,minimumBound:radius,compatible});
   if(compatible)candidates.push({law,lo:res[hi]-bound,hi:res[lo]+bound});
  }
  if(ledger.length!==1539)throw Error("domain count");
  return {ledger,candidates,certificate:{domain:"a,b integers [-4,4]; c,d,e integers [-3,3], at most one nonzero; free intercept",expected:81*(1+3*6),visited:ledger.length,compatible:candidates.length,arithmetic:"floating-point residual spread with 1e-10 tolerance; not exact real arithmetic"}};
 }
 function verifyScan(history,bound,z,solver){
  const expected=new Set();for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){expected.add([a,b,0,0,0,0].join(","));for(const j of [2,3,4])for(let c=-3;c<=3;c++)if(c){const l=[a,b,0,0,0,0];l[j]=c;expected.add(l.join(","));}}
  if(z.ledger.length!==expected.size)return false;
  let n=0;for(const row of z.ledger){if(!expected.delete(row.law.join(",")))return false;const res=history.map(x=>x.y-solver.dot(row.law,x.u)),lo=Math.min(...res),hi=Math.max(...res);
   if(Math.abs(res[row.minIndex]-lo)>1e-10||Math.abs(res[row.maxIndex]-hi)>1e-10||Math.abs(row.minimumBound-(hi-lo)/2)>1e-10||row.compatible!==(hi-lo<=2*bound+1e-10))return false;
   n+=+row.compatible;
  }
  const expectedCandidates=z.ledger.filter(x=>x.compatible).map(x=>x.law.join(",")).sort(),actual=z.candidates.map(x=>x.law.join(",")).sort();
  return !expected.size&&n===z.certificate.compatible&&JSON.stringify(expectedCandidates)===JSON.stringify(actual);
 }
 function acceptance(history,menu,bound,solver,kernel,degree,seed){
  const z=scan(history,bound);if(!verifyScan(history,bound,z,solver))throw Error("finite certificate invalid");
  const a=legacy.acceptance({history,menu,bound,dictionary:z.ledger.map(x=>x.law),complete:true},solver,kernel,degree,seed);
  return {...a,finiteSearchCertificate:z.certificate,criticalBound:Math.min(...z.ledger.map(x=>x.minimumBound))};
 }
 const symbolic=require("./m31-exact-frame.js").exactRouter(legacy,transforms);
 function route(p,budget){const {certificate,...result}=symbolic.route(p,budget);return result;}
 return {transforms,point,inverse,packet,route,legacyRoute,certifiedRoute:symbolic.route,verifyRouteCertificate:symbolic.verify,coefficients,scan,verifyScan,acceptance};
}
module.exports=invariantModule(require("./m31-routing-policy.js"));
