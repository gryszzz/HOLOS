"use strict";
function analyze(data){
 const K=3.0856775814913673e19,a0=1.2e-10,mlD=.5,mlB=.7;
 const square=v=>v*Math.abs(v);
 const pts=data.rows.map(([r,v,e,g,d,b])=>{const b2=square(g)+mlD*square(d)+mlB*square(b),ab=b2*1e6/(r*K),ao=v*v*1e6/(r*K),ar=ab>0?ab/-Math.expm1(-Math.sqrt(ab/a0)):null;return {r,v,e,b2,ab,ao,rar:ar===null?null:Math.sqrt(ar*r*K/1e6),bar:b2>0?Math.sqrt(b2):null}});
 const good=pts.filter(p=>p.r>0&&p.v>0&&p.e>0&&p.e/p.v<=.1&&p.b2>0),train=good.filter((_,i)=>i%2===0),test=good.filter((_,i)=>i%2===1);
 const nfw=x=>(Math.log1p(x)-x/(1+x))/x,burkert=x=>(Math.log1p(x*x)+2*Math.log1p(x)-2*Math.atan(x))/x;
 function fit(shape){let best=null;for(let j=0;j<=240;j++){const rs=10**(-1+4*j/240);const pred=(p,A)=>Math.sqrt(p.b2+A*shape(p.r/rs));const loss=A=>train.reduce((s,p)=>s+((p.v-pred(p,A))/p.e)**2,0);
 // deterministic bounded 1D search over log amplitude, include zero explicitly.
 let lo=-3,hi=8;for(let i=0;i<65;i++){const l=(2*lo+hi)/3,h=(lo+2*hi)/3;if(loss(10**l)<loss(10**h))hi=h;else lo=l}let A=10**((lo+hi)/2),chi=loss(A);if(loss(0)<chi){A=0;chi=loss(0)}if(!best||chi<best.chi)best={rs,A,chi}}return best}
 const n=fit(nfw),b=fit(burkert),models={baryons:p=>p.bar,RAR:p=>p.rar,NFW:p=>Math.sqrt(p.b2+n.A*nfw(p.r/n.rs)),Burkert:p=>Math.sqrt(p.b2+b.A*burkert(p.r/b.rs))};
 const metric=(ps,predict)=>({n:ps.length,rmse_kms:Math.sqrt(ps.reduce((s,p)=>s+(p.v-predict(p))**2,0)/ps.length),mean_residual_kms:ps.reduce((s,p)=>s+p.v-predict(p),0)/ps.length,chi2_random_error_only:ps.reduce((s,p)=>s+((p.v-predict(p))/p.e)**2,0)});
 return {schema:"holos.physics.sparc.control.v1",scope:"single galaxy descriptive pilot; alternating radial holdout, not independent galaxies; random velocity errors only; no claim of new physics",assumptions:{disk_mass_to_light:mlD,bulge_mass_to_light:mlB,a0_m_s2:a0,quality_cut:"e/V <= 0.1; positive radius, speed, error and baryonic acceleration",halo_fit:"train only; scale radius 0.1..1000 kpc log grid 241 points; amplitude 0 or 1e-3..1e8 (km/s)^2; approximate bounded search"},counts:{total:pts.length,eligible:good.length,train:train.length,test:test.length},halo_parameters:{NFW:n,Burkert:b},metrics:Object.fromEntries(Object.entries(models).map(([k,p])=>[k,{train:metric(train,p),test:metric(test,p)}])),points:pts.map(p=>({radius_kpc:p.r,observed_kms:p.v,random_error_kms:p.e,baryons_kms:p.bar,RAR_kms:p.rar,NFW_kms:models.NFW(p),Burkert_kms:models.Burkert(p),gobs_m_s2:p.ao,gbar_m_s2:p.ab,eligible:good.includes(p),split:train.includes(p)?"train":test.includes(p)?"test":"excluded"}))};
}
if(require.main===module)console.log(JSON.stringify(analyze(require("./ngc3198-control.json")),null,2));
module.exports={analyze};
