// Continuous refinement and fresh artificial-world seed; preserves v1.
function experiment(){
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+.5)/4294967296};
 const g=[1,2,3],G=g.reduce((a,b)=>a+b,0),K=g[0]*g[1]/G;
 const grid=Array.from({length:61},(_,i)=>.125*16**(i/60));
 const train=[.12,.25,.5,.8,1.2,1.8,2.5,3.5,5,7],test=[.05,.18,.37,.65,1,1.5,2.1,3,4,6,8];
 const norm=(times,branches)=>times.map(t=>branches.reduce((s,[w,tau])=>s+w*Math.exp(-t/tau),0));
 // For a unit step at terminal 0, current entering terminal 1 is -K*(1-normalized transient).
 // This observable is independent of the hidden realization for equal relaxation times.
 function fit(times,y){
  const E=grid.map(tau=>times.map(t=>Math.exp(-t/tau)));
  const loss=v=>v.reduce((s,x,i)=>s+(x-y[i])**2,0);
  let best=[{order:0,branches:[],sse:loss(times.map(()=>0))},{order:1,sse:Infinity},{order:2,sse:Infinity}];
  for(let i=0;i<grid.length;i++){let e=loss(E[i]);if(e<best[1].sse)best[1]={order:1,branches:[[1,grid[i]]],sse:e};
   for(let j=i+1;j<grid.length;j++){let a=E[i],b=E[j],num=0,den=0;for(let k=0;k<times.length;k++){num+=(y[k]-b[k])*(a[k]-b[k]);den+=(a[k]-b[k])**2}let w=Math.max(0,Math.min(1,num/den));let e=loss(a.map((v,k)=>w*v+(1-w)*b[k]));if(e<best[2].sse)best[2]={order:2,branches:[[w,grid[i]],[1-w,grid[j]]],sse:e}}
  }
  // Noise SD is known in this benchmark; penalize model order using BIC-style criterion.
  // Continuous refinement removes discretization-induced false extra modes.
  function one(t){let e=times.map(x=>Math.exp(-x/t));return {order:1,branches:[[1,t]],sse:loss(e)}}
  function two(t,u){if(t>u)[t,u]=[u,t];let a=times.map(x=>Math.exp(-x/t)),b=times.map(x=>Math.exp(-x/u)),num=0,den=0;for(let k=0;k<times.length;k++){num+=(y[k]-b[k])*(a[k]-b[k]);den+=(a[k]-b[k])**2}let w=den>1e-30?Math.max(0,Math.min(1,num/den)):1;return {order:2,branches:[[w,t],[1-w,u]],sse:loss(a.map((v,k)=>w*v+(1-w)*b[k]))}}
  for(let step=.08;step>1e-6;step/=2){for(let k=0;k<12;k++){let t=best[1].branches[0][1],c=[one(Math.max(.125,t-step)),one(Math.min(2,t+step))].reduce((a,b)=>a.sse<b.sse?a:b);if(c.sse<best[1].sse)best[1]=c;else break}
   for(let k=0;k<12;k++){let t=best[2].branches[0][1],u=best[2].branches[1][1],c=[two(Math.max(.125,t-step),u),two(Math.min(2,t+step),u),two(t,Math.max(.125,u-step)),two(t,Math.min(2,u+step))].reduce((a,b)=>a.sse<b.sse?a:b);if(c.sse<best[2].sse)best[2]=c;else break}
  }
  return best;
 }
 const records=[],noiseLevels=[.002,.01,.03];
 for(let sd of noiseLevels){let r=rng(1201),counts={},mse=0,examples=[];
  const gaussian=()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());
  for(let k=0;k<240;k++){
   let label=["triangle","single_hidden","split_hidden","two_timescales"][k%4],tau=.25+1.1*r(),w=.25+.5*r(),branches=label==="triangle"?[]:label==="single_hidden"?[[1,tau]]:label==="split_hidden"?[[w,tau],[1-w,tau]]:[[w,.15+.2*r()],[1-w,1.25+.6*r()]];
   let target=label==="triangle"?0:label==="two_timescales"?2:1,obs=norm(train,branches).map(v=>v+sd*gaussian()),fits=fit(train,obs);
   let selected=fits.reduce((a,b)=>a.sse/sd**2+[0,1,3][a.order]*Math.log(train.length)<b.sse/sd**2+[0,1,3][b.order]*Math.log(train.length)?a:b);
   let pred=norm(test,selected.branches),truth=norm(test,branches),err=pred.reduce((s,v,i)=>s+(v-truth[i])**2,0)/test.length;
   mse+=err;counts[label]??={correct:0,total:0};counts[label].total++;counts[label].correct+=+(selected.order===target);
   if(k<4)examples.push({label,branches,selected,pred,truth});
  }
  records.push({sd,counts,heldoutRMSE:Math.sqrt(mse/240),examples});
 }
 // Exact Dirichlet-to-Neumann maps: all networks have the same DC map.
 const dc=g.map((a,i)=>g.map((b,j)=>(i===j?a:0)-a*b/G));
 // Full matrix admittance evaluated on real Laplace s for equal time constants.
 const Y=(s,branches)=>g.map((a,i)=>g.map((b,j)=>(i===j?a:0)-a*b/G*branches.reduce((z,[w,t])=>z+w/(1+s*t),0)));
 let maxDiff=0;for(let s of [0,.01,.1,1,10,100]){let a=Y(s,[[1,.7]]),b=Y(s,[[.37,.7],[.63,.7]]);for(let i=0;i<3;i++)for(let j=0;j<3;j++)maxDiff=Math.max(maxDiff,Math.abs(a[i][j]-b[i][j]))}
 return {g,dc,train,test,noiseLevels,records,maxEqualTimeAdmittanceDifference:maxDiff,hiddenModes:{single:[-1/.7],split:[-1/.7,-1/.7]},staticExplanation:"Triangle edges gi*gj/sum(g); one hidden star and split stars have identical DC response. Equal-time split stars share full zero-initial-state boundary transfer function with one star; antisymmetric weighted hidden mode is unobservable."};
}

console.log(JSON.stringify(experiment(),null,2));
