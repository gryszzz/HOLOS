"use strict";
// Exploratory residual prediction, not a discovery or an independently held sample.
const fs=require("node:fs"),crypto=require("node:crypto"),{parse}=require("./full-audit.js");
const K=3.0856775814913673e19,A0=1.2e-10,log=Math.log10,clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const sq=x=>x*Math.abs(x),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const fold=id=>crypto.createHash("sha256").update("HOLOS-GRAVITY-01|"+id).digest().readUInt32BE(0)%5;
const scenarios=[{id:"nominal",ml:1,d:0,i:0},{id:"stellar_low",ml:.75,d:0,i:0},{id:"stellar_high",ml:1.25,d:0,i:0},{id:"distance_low",ml:1,d:-1,i:0},{id:"distance_high",ml:1,d:1,i:0},{id:"inclination_low",ml:1,d:0,i:-1},{id:"inclination_high",ml:1,d:0,i:1}];
const names={acceleration:[0,1,2],geometry_controls:[0,1,2,3,4],gradient:[0,1,2,3,4,5]};
function build(meta,groups,s){
 const rows=[],excluded=[];
 for(const [id,raw] of groups){
  const m=meta.get(id);if(m.quality===3||m.inclination_deg<30||!(m.disk_scale_kpc>0)){excluded.push({id,reason:"quality_or_geometry"});continue}
  const D=1+s.d*m.distance_error_mpc/m.distance_mpc,I=m.inclination_deg+s.i*m.inclination_error_deg;
  if(!(D>0&&I>=15&&I<=90)){excluded.push({id,reason:"nuisance_outside_domain"});continue}
  const scale=(Math.sin(m.inclination_deg*Math.PI/180)/Math.sin(I*Math.PI/180))**2/D;
  const p=raw.map(([r,v,e,g,d,b])=>{const gas=sq(g),stars=s.ml*(.5*sq(d)+.7*sq(b)),bar=(gas+stars)*1e6/(r*K);return {r,v,e,bar,gasFraction:gas/(Math.abs(gas)+Math.abs(stars)),obs:v*v*1e6/(r*K)*scale}});
  const keep=[];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1];if(!(b.v>0&&b.e>0&&b.e/b.v<=.1&&a.bar>0&&b.bar>0&&c.bar>0&&c.r>a.r&&Number.isFinite(b.gasFraction)))continue;
   const x=log(b.bar/A0),gradient=(log(c.bar)-log(a.bar))/(log(c.r)-log(a.r)),rar=b.bar/-Math.expm1(-Math.sqrt(b.bar/A0)),y=log(b.obs/rar);
   const features=[x,x*x,x*x*x,log(b.r/m.disk_scale_kpc),b.gasFraction,clip(gradient,-5,5)];
   if(features.every(Number.isFinite)&&Number.isFinite(y))keep.push({id,r:b.r,fold:fold(id),features,y,gradient_unclipped:gradient});
  }
  if(keep.length<4){excluded.push({id,reason:"fewer_than_4_eligible_interior_radii"});continue}
  rows.push(...keep);
 }return {rows,excluded}
}
function solve(A,b){
 const a=A.map((r,i)=>[...r,b[i]]),n=a.length;
 for(let k=0;k<n;k++){let j=k;for(let i=k+1;i<n;i++)if(Math.abs(a[i][k])>Math.abs(a[j][k]))j=i;[a[k],a[j]]=[a[j],a[k]];if(Math.abs(a[k][k])<1e-14)throw Error("singular ridge system");const d=a[k][k];for(let l=k;l<=n;l++)a[k][l]/=d;for(let i=0;i<n;i++)if(i!==k){const c=a[i][k];for(let l=k;l<=n;l++)a[i][l]-=c*a[k][l]}}
 return a.map(r=>r[n])
}
function train(rows,indices){
 const counts=new Map();for(const r of rows)counts.set(r.id,(counts.get(r.id)||0)+1);
 const w=r=>1/(counts.size*counts.get(r.id)),mean=indices.map(j=>rows.reduce((s,r)=>s+w(r)*r.features[j],0)),sd=indices.map((j,i)=>Math.sqrt(rows.reduce((s,r)=>s+w(r)*(r.features[j]-mean[i])**2,0))||1);
 const vector=r=>[1,...indices.map((j,i)=>(r.features[j]-mean[i])/sd[i])],n=indices.length+1,G=Array.from({length:n},()=>Array(n).fill(0)),rhs=Array(n).fill(0);
 for(const r of rows){const x=vector(r),u=w(r);for(let i=0;i<n;i++){rhs[i]+=u*x[i]*r.y;for(let j=0;j<n;j++)G[i][j]+=u*x[i]*x[j]}}
 for(let i=1;i<n;i++)G[i][i]+=.01;const beta=solve(G,rhs);return {mean,sd,beta,predict:r=>dot(beta,vector(r))}
}
function run(meta,groups){
 // Common eligible sample for every nuisance scenario, to avoid changing denominator.
 const built=scenarios.map(s=>({s,...build(meta,groups,s)})),key=r=>r.id+"|"+r.r,sets=built.map(b=>new Set(b.rows.map(key))),common=new Set([...sets[0]].filter(k=>sets.every(s=>s.has(k))));
 const counts=new Map();for(const r of built[0].rows)if(common.has(key(r)))counts.set(r.id,(counts.get(r.id)||0)+1);
 const results=[];
 for(const b of built){
  const rows=b.rows.filter(r=>common.has(key(r))&&counts.get(r.id)>=4),pred=[],fits=[];
  for(let k=0;k<5;k++){
   const tr=rows.filter(r=>r.fold!==k),te=rows.filter(r=>r.fold===k);if(!tr.length||!te.length)throw Error("empty fold");
   const fit=Object.fromEntries(Object.entries(names).map(([n,indices])=>[n,train(tr,indices)]));
   fits.push({fold:k,train_galaxies:new Set(tr.map(r=>r.id)).size,test_galaxies:new Set(te.map(r=>r.id)).size,models:Object.fromEntries(Object.entries(fit).map(([n,f])=>[n,{mean:f.mean,sd:f.sd,beta:f.beta}]))});
   for(const r of te)pred.push({...r,predictions:{fixed_RAR:0,...Object.fromEntries(Object.entries(fit).map(([n,f])=>[n,f.predict(r)]))}})
  }
  const per=new Map();for(const r of pred){if(!per.has(r.id))per.set(r.id,[]);per.get(r.id).push(r)}
  const models=["fixed_RAR",...Object.keys(names)],galaxies=[...per].map(([id,rs])=>({id,n:rs.length,fold:rs[0].fold,mse:Object.fromEntries(models.map(n=>[n,rs.reduce((s,r)=>s+(r.y-r.predictions[n])**2,0)/rs.length]))}));
  const metrics=Object.fromEntries(models.map(n=>[n,{equal_galaxy_rmse_dex:Math.sqrt(galaxies.reduce((s,g)=>s+g.mse[n],0)/galaxies.length),pooled_rmse_dex:Math.sqrt(pred.reduce((s,r)=>s+(r.y-r.predictions[n])**2,0)/pred.length)}]));
  const changes=galaxies.map(g=>g.mse.geometry_controls-g.mse.gradient);
  results.push({scenario:b.s,n_galaxies:galaxies.length,n_radii:pred.length,metrics,gradient_vs_geometry:{mean_galaxy_mse_gain:changes.reduce((a,b)=>a+b,0)/changes.length,galaxies_improved:changes.filter(x=>x>0).length,galaxies_worsened:changes.filter(x=>x<0).length},fits,galaxies,predictions:pred,excluded:b.excluded})
 }return {schema:"holos.physics.gravity01.v1",scope:"public exploratory galaxy-grouped CV; not blinded, no significance or physical-law claim; RAR fitted historically on SPARC",features:["log10(gbar/a0)","square","cube","log10(r/Rdisk)","signed gas contribution fraction","clipped dlog(gbar)/dlog(r) from neighboring baryon-model points"],ridge:.01,fold_rule:"SHA256(HOLOS-GRAVITY-01|galaxy) first uint32 mod 5",results};
}
if(require.main===module){const {meta,groups}=parse(fs.readFileSync(process.argv[2],"utf8"),fs.readFileSync(process.argv[3],"utf8"));console.log(JSON.stringify(run(meta,groups),null,2))}
module.exports={build,train,run,fold};
