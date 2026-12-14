"use strict";
function policyModule(){
 const names=["historical","challenge","doptimal","transverse"];
 const phi=([x,y])=>[x,y,x*x,x*y,y*y,y*y*y,x*x*x,x*x*y,x*y*y];
 const dot=(l,u)=>{const f=phi(u);return l.reduce((s,v,i)=>s+v*f[i],0)};
 const fit=(law,data,B)=>{const r=data.map(x=>x.y-dot(law,x.u)),lo=Math.max(...r)-B,hi=Math.min(...r)+B;return lo<=hi+1e-10?{law,lo,hi}:null};
 function challenges(){const out=[];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let k=5;k<=8;k++)for(let c=-3;c<=3;c++)if(c){const l=[a,b,0,0,0,0,0,0,0];l[k]=c;out.push(l);}return out;}
 const range=(r,u,B)=>[r.lo+dot(r.law,u)-B,r.hi+dot(r.law,u)+B];
 function merge(rs){const out=[];for(const x of rs.sort((a,b)=>a[0]-b[0])){const z=out.at(-1);if(z&&x[0]<=z[1])z[1]=Math.max(z[1],x[1]);else out.push([...x]);}return out;}
 function refute(r,u,rs,B){
  const shift=dot(r.law,u),cdf=(y,q)=>Math.max(0,Math.min(1,(y-q-shift+B)/(2*B)));
  const f=q=>Math.max(0,Math.min(1,1-rs.reduce((s,[l,h])=>s+cdf(h,q)-cdf(l,q),0)));
  if(r.hi-r.lo<1e-10)return f(r.lo);
  const cuts=[r.lo,r.hi,...rs.flatMap(([l,h])=>[l-shift-B,l-shift+B,h-shift-B,h-shift+B]).filter(q=>q>r.lo&&q<r.hi)].sort((a,b)=>a-b);
  let area=0;for(let i=1;i<cuts.length;i++)area+=(cuts[i]-cuts[i-1])*(f(cuts[i])+f(cuts[i-1]))/2;
  return area/(r.hi-r.lo);
 }
 function inverse(A){
  const n=A.length,m=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);
  for(let k=0;k<n;k++){
   let p=k;for(let i=k+1;i<n;i++)if(Math.abs(m[i][k])>Math.abs(m[p][k]))p=i;
   [m[k],m[p]]=[m[p],m[k]];const d=m[k][k];if(Math.abs(d)<1e-12)throw Error("singular regularized information");
   for(let j=0;j<2*n;j++)m[k][j]/=d;
   for(let i=0;i<n;i++)if(i!==k){const f=m[i][k];for(let j=0;j<2*n;j++)m[i][j]-=f*m[k][j];}
  }return m.map(r=>r.slice(n));
 }
 function design(data,domain){
  // Fixed normalization from public history and entire reserved menu; ridge handles rank deficiency.
  const coords=[...data.map(s=>s.u),...domain.map(a=>a.u)],sx=Math.max(1,...coords.map(u=>Math.abs(u[0]))),sy=Math.max(1,...coords.map(u=>Math.abs(u[1])));
  const feature=([x,y])=>[1,...phi([x/sx,y/sy])];
  const n=10,M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
  for(const s of data){const f=feature(s.u);for(let i=0;i<n;i++)for(let j=0;j<n;j++)M[i][j]+=f[i]*f[j];}
  const inv=inverse(M);
  return u=>{const f=feature(u);return f.reduce((s,v,i)=>s+v*inv[i].reduce((t,w,j)=>t+w*f[j],0),0);};
 }
 function rank(policy,current,alts,data,available,domain,B){
  const d=policy==="doptimal"?design(data,domain):null;
  return available.map(a=>{
   const rr=current.map(r=>range(r,a.u,B)),merged=merge(rr.map(x=>[...x]));let sep=0;
   for(let i=0;i<rr.length;i++)for(let j=i+1;j<rr.length;j++)sep+=+(rr[i][1]+1e-10<rr[j][0]||rr[j][1]+1e-10<rr[i][0]);
   const n=current.length*(current.length-1)/2,internal=n?sep/n:0,contrast=alts.length?alts.reduce((s,r)=>s+refute(r,a.u,merged,B),0)/alts.length:0;
   const score=policy==="historical"?internal:policy==="challenge"?contrast:policy==="doptimal"?d(a.u):Math.abs(a.u[1]);
   return {...a,internal,contrast,score};
  }).sort((a,b)=>Math.abs(b.score-a.score)>1e-10?b.score-a.score:(policy==="challenge"?b.internal-a.internal:0)||a.id.localeCompare(b.id));
 }
 // A certificate of a surviving alternative with identical response maps modulo a free intercept.
 function aliasPairs(current,alts,data,menu){
  const points=[...data.map(s=>s.u),...menu.map(a=>a.u)];
  return current.flatMap(c=>alts.filter(a=>{
   const delta=dot(c.law,points[0])-dot(a.law,points[0]);
   return points.every(u=>dot(c.law,u)-dot(a.law,u)===delta)&&Math.max(c.lo,a.lo-delta)<=Math.min(c.hi,a.hi-delta)+1e-10;
  }).map(a=>({candidate:c.law,alternative:a.law})));
 }
 function validate(packet,observe,policy,limit){
  if(!names.includes(policy))throw Error("unknown policy");
  let data=[...packet.history],current=packet.proposals.map(l=>fit(l,data,packet.bound)).filter(Boolean),alts=challenges().map(l=>fit(l,data,packet.bound)).filter(Boolean),available=[...packet.menu],trace=[];
  for(let step=0;step<limit&&current.length&&available.length;step++){
   const a=rank(policy,current,alts,data,available,packet.menu,packet.bound)[0],ob=observe(a.id);
   if(ob.id!==a.id||ob.u.some((v,i)=>v!==a.u[i]))throw Error("invalid observation");
   data.push(ob);available=available.filter(x=>x.id!==a.id);
   const before=current.length;current=current.map(r=>fit(r.law,data,packet.bound)).filter(Boolean);alts=alts.map(r=>fit(r.law,data,packet.bound)).filter(Boolean);
   trace.push({id:a.id,u:a.u,before,after:current.length,score:a.score,contrast:a.contrast,internal:a.internal});
  }
  const aliases=current.length?aliasPairs(current,alts,data,packet.menu):[];
  const outcome=!current.length?"reject":current.length>1?"ambiguous":aliases.length?"alias_abstain":"conditional_unique";
  return {outcome,final:current.map(r=>r.law),trace,aliasCount:aliases.length,challengeRemaining:alts.length};
 }
 return {names,phi,dot,fit,challenges,rank,validate,design,aliasPairs};
}
module.exports=policyModule();
