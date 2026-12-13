// REALITY 017: local versus global spectral dimension under restricted readout.
function run(){
 const N=64,T=4,hs=[.25,.5,1,2],times=[T,...hs.map(h=>T-h),...hs.map(h=>T+h)],families=["cycle","torus","weighted-path","weighted-grid","mixed"],sizes=[1,4,16,64];
 function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296}}
 function graph(f,r){let a=Array.from({length:N},()=>new Map());function e(i,j,w=1){if(i!==j){a[i].set(j,w);a[j].set(i,w)}}if(f==="cycle"){for(let i=0;i<N;i++)e(i,(i+1)%N)}
 if(f==="torus"){for(let i=0;i<N;i++){e(i,Math.floor(i/8)*8+(i+1)%8);e(i,(i+8)%N)}}
 if(f==="weighted-path")for(let i=0;i<N-1;i++)e(i,i+1,.2+1.1*r());
 if(f==="weighted-grid")for(let i=0;i<N;i++){if(i%8<7)e(i,i+1,.2+1.1*r());if(i+8<N)e(i,i+8,.2+1.1*r())}
 if(f==="mixed"){for(let i=0;i<31;i++)e(i,i+1,.8+.4*r());for(let i=32;i<N;i++){if(i%8<7)e(i,i+1,.8+.4*r());if(i+8<N)e(i,i+8,.8+.4*r())}e(31,32,.2)}
 return a.map(x=>[...x])}
 function calculate(a){let q=Math.max(...a.map(ns=>ns.reduce((s,[j,w])=>s+w,0))),weights=times.map(t=>Math.exp(-q*t)),returns=[],derivatives=[],massError=0;for(let p=0;p<N;p++){let x=Array(N).fill(0);x[p]=1;let h=times.map((_,k)=>x.map(v=>weights[k]*v)),w=weights.slice();for(let k=1;k<=160;k++){x=x.map((v,i)=>v+a[i].reduce((s,[j,z])=>s+z*(x[j]-v),0)/q);for(let t=0;t<times.length;t++){w[t]*=q*times[t]/k;for(let i=0;i<N;i++)h[t][i]+=w[t]*x[i]}if(k>q*Math.max(...times)+15&&Math.max(...w)<1e-18)break}for(let y of h)massError=Math.max(massError,Math.abs(y.reduce((s,v)=>s+v,0)-1));returns.push(h.map(y=>y[p]));derivatives.push(a[p].reduce((s,[j,w])=>s+w*(h[0][p]-h[0][j]),0))}return{returns,derivatives,massError}}
 function bounds(y){let lo=0,hi=Infinity;for(let k=0;k<hs.length;k++){lo=Math.max(lo,2*T*Math.log(y[0]/y[1+hs.length+k])/hs[k]);hi=Math.min(hi,2*T*Math.log(y[1+k]/y[0])/hs[k])}return[lo,hi]}
 function avgRows(a,ids){return times.map((_,k)=>ids.reduce((s,i)=>s+a[i][k],0)/ids.length)}
 let records=[],maxMassError=0,localExcluded=0,localTotal=0;
 for(let f of families)for(let seed=0;seed<(f==="cycle"||f==="torus"?1:6);seed++){let r=rng(17000+seed+100*families.indexOf(f)),a=graph(f,r),{returns,derivatives,massError}=calculate(a);maxMassError=Math.max(maxMassError,massError);let ids=Array.from({length:N},(_,i)=>i),global=avgRows(returns,ids),truth=2*T*derivatives.reduce((s,v)=>s+v,0)/(N*global[0]),local=ids.map(i=>2*T*derivatives[i]/returns[i][0]),globalBand=bounds(global);if(truth<globalBand[0]-1e-10||truth>globalBand[1]+1e-10)throw Error("global bound");let exclusions=0;for(let i of ids){let b=bounds(returns[i]);if(local[i]<b[0]-1e-10||local[i]>b[1]+1e-10)throw Error("local bound");exclusions+=+(truth<b[0]-1e-10||truth>b[1]+1e-10)}localExcluded+=exclusions;localTotal+=N;
 let samples=sizes.map(k=>{let sum=0,sumSq=0,excluded=0,cover=0,conservativeWidth=0,n=200;for(let z=0;z<n;z++){let p=ids.slice();for(let i=0;i<k;i++){let j=i+Math.floor(r()*(N-i));[p[i],p[j]]=[p[j],p[i]]}let y=avgRows(returns,p.slice(0,k)),est= T*Math.log(y[1]/y[1+hs.length])/hs[0],b=bounds(y);sum+=Math.abs(est-truth);sumSq+=(est-truth)**2;excluded+=+(truth<b[0]-1e-10||truth>b[1]+1e-10);
 // Simultaneous 95% Hoeffding intervals for uniform sampling without replacement; range [1/N,1]. Conservative, no instrument noise.
 let e=k===N?0:(1-1/N)*Math.sqrt(Math.log(2*times.length/.05)/(2*k)),l=y.map(v=>Math.max(1/N,v-e)),u=y.map(v=>Math.min(1,v+e)),lo=0,hi=Infinity;for(let j=0;j<hs.length;j++){lo=Math.max(lo,2*T*Math.log(l[0]/u[1+hs.length+j])/hs[j]);hi=Math.min(hi,2*T*Math.log(u[1+j]/l[0])/hs[j])}cover+=+(truth>=lo-1e-10&&truth<=hi+1e-10);conservativeWidth+=hi-lo;
 }return{k,trials:n,mae:sum/n,rmse:Math.sqrt(sumSq/n),naiveExcluded:excluded,conservativeCovered:cover,meanConservativeWidth:conservativeWidth/n}});
 records.push({family:f,seed,truth,globalBand,localMin:Math.min(...local),localMax:Math.max(...local),localExcluded:exclusions,samples})}
 if(maxMassError>1e-12)throw Error("mass error");
 const heterogeneous=records.filter(r=>!["cycle","torus"].includes(r.family)),summary=sizes.map(k=>{let a=heterogeneous.map(r=>r.samples.find(s=>s.k===k));return{k,meanMAE:a.reduce((s,v)=>s+v.mae,0)/a.length,naiveExcluded:a.reduce((s,v)=>s+v.naiveExcluded,0),conservativeCovered:a.reduce((s,v)=>s+v.conservativeCovered,0),meanConservativeWidth:a.reduce((s,v)=>s+v.meanConservativeWidth,0)/a.length,trials:a.reduce((s,v)=>s+v.trials,0)}});
 return{N,T,hs,worlds:records.length,records,summary,localExcluded,localTotal,maxMassError};
}
console.log(JSON.stringify(run(),null,2));
