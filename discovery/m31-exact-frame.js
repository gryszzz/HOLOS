"use strict";
function exactRouter(legacy,transforms){
 const cmp=(a,b)=>a<b?-1:a>b?1:0,integer=u=>{if(!Array.isArray(u)||u.length!==2||!u.every(x=>typeof x==="number"&&Number.isSafeInteger(2*x)))return null;return u.map(x=>BigInt(2*x));};
 const transform=(u,t)=>t.swap?[BigInt(t.sx)*u[1],BigInt(t.sy)*u[0]]:[BigInt(t.sx)*u[0],BigInt(t.sy)*u[1]];
 const decimal=n=>n%2n===0n?String(n/2n):(n<0n?"-":"")+String((n<0n?-n:n)/2n)+".5";
 const name=u=>u.map(decimal).join(","),setKey=xs=>[...new Set(xs.map(name))].sort(cmp);
 const fallback=()=>({known:false,policy:"challenge",transform:transforms[0],matches:0,distinctPolicies:0});
 function route(p,budget){
  const hist=p.history.map(a=>integer(a.u)),menu=[...p.menu].sort((a,b)=>cmp(a.id,b.id)).map(a=>integer(a.u));
  if([...hist,...menu].some(x=>x===null))return fallback();
  const candidates=transforms.flatMap((t,i)=>{
   const H=hist.map(u=>transform(u,t)),M=menu.map(u=>transform(u,t)),key=JSON.stringify([setKey(H),setKey(M)]),policy=legacy.routes[key]?.[budget];
   if(!policy)return [];
   const ordered=JSON.stringify([H.map(u=>u.map(decimal)),M.map(u=>u.map(decimal))]);
   return [{t,i,key,policy,ordered,H,M}];
  });
  candidates.sort((a,b)=>cmp(a.key,b.key)||cmp(a.ordered,b.ordered)||a.i-b.i);
  if(!candidates.length)return fallback();const a=candidates[0];
  return {known:true,policy:a.policy,transform:a.t,matches:candidates.length,distinctPolicies:new Set(candidates.map(x=>x.policy)).size,certificate:{scale:2,preimage:{history:hist.map(u=>u.map(String)),menu:menu.map(u=>u.map(String))},image:{history:a.H.map(u=>u.map(String)),menu:a.M.map(u=>u.map(String))},representative:a.key,transform:a.t.id}};
 }
 function verify(p,budget,result){
  if(!result.known||!result.certificate)return false;
  // Recompute preimage from public input, check image via exact integer transform and check selection.
  const c=result.certificate,t=transforms.find(x=>x.id===c.transform);if(!t||c.scale!==2||t.id!==result.transform.id)return false;
  const H=p.history.map(a=>integer(a.u)),M=[...p.menu].sort((a,b)=>cmp(a.id,b.id)).map(a=>integer(a.u));if([...H,...M].some(x=>x===null))return false;
  const str=xs=>xs.map(x=>x.map(String)),pre={history:str(H),menu:str(M)},image={history:str(H.map(u=>transform(u,t))),menu:str(M.map(u=>transform(u,t)))};
  if(JSON.stringify(c.preimage)!==JSON.stringify(pre)||JSON.stringify(c.image)!==JSON.stringify(image))return false;
  const key=JSON.stringify([setKey(H.map(u=>transform(u,t))),setKey(M.map(u=>transform(u,t)))]);
  const selected=route(p,budget);return key===c.representative&&legacy.routes[key]?.[budget]===result.policy&&JSON.stringify(selected)===JSON.stringify(result);
 }
 return {route,verify};
}
module.exports={exactRouter};
