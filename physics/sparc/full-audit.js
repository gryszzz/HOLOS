"use strict";
// Full public SPARC descriptive audit; no novel-law fit, independent holdout or discovery claim.
const fs=require("node:fs"),crypto=require("node:crypto"),{analyze}=require("./control.js");
const check=(x,m)=>{if(!x)throw Error(m)};
const digest=s=>crypto.createHash("sha256").update(s).digest("hex");
function parse(massText,metaText){
 const meta=new Map(),groups=new Map();
 const start=(text)=>{const lines=text.split(/\r?\n/);const i=lines.map(l=>/^-{20,}\s*$/.test(l)).lastIndexOf(true);check(i>=0,"missing table separator");return lines.slice(i+1).filter(l=>l.trim())};
 for(const l of start(metaText)){const v=l.trim().split(/\s+/),id=v[0],n=v.slice(1,18).map(Number);check(v.length===19&&n.length===17&&n.every(Number.isFinite),"metadata columns "+id);const [type,d,de,method,inc,ie,L,eL,reff,sbeff,rd,sbd,mhi,rhi,vflat,evflat,q]=n;check(id&&!meta.has(id)&&[1,2,3].includes(q)&&d>0&&inc>0&&inc<=90&&de>=0&&ie>=0,"metadata row "+id);meta.set(id,{galaxy:id,distance_mpc:d,distance_error_mpc:de,inclination_deg:inc,inclination_error_deg:ie,quality:q,type,distance_method:method,luminosity_1e9_solar:L,luminosity_error:eL,effective_radius_kpc:reff,effective_surface_brightness:sbeff,disk_scale_kpc:rd,disk_surface_brightness:sbd,hi_mass_1e9_solar:mhi,hi_radius_kpc:rhi,vflat_kms:vflat,vflat_error_kms:evflat,references:v[18]})}
 for(const l of start(massText)){const [id,...v]=l.trim().split(/\s+/);check(v.length===9&&v.every(x=>Number.isFinite(Number(x)))&&meta.has(id),"mass row "+id);const [d,r,obs,e,g,disk,b]=v.map(Number);check(r>0&&e>=0,"invalid radius/error "+id);if(!groups.has(id))groups.set(id,[]);groups.get(id).push([r,obs,e,g,disk,b])}
 check(meta.size===175&&groups.size===175,"expected 175 galaxies");for(const [id,rs] of groups){rs.sort((a,b)=>a[0]-b[0]);check(rs.every((r,i)=>!i||r[0]>rs[i-1][0]),"duplicate radius "+id)}
 return {meta,groups};
}
function run(mass,metaText){
 const {meta,groups}=parse(mass,metaText),control=require("./ngc3198-control.json");
 check(JSON.stringify(groups.get(control.galaxy))===JSON.stringify(control.rows),"NGC3198 source rows disagree with archived control");
 const galaxies=[],excluded=[];
 for(const [id,rows] of [...groups].sort((a,b)=>a[0].localeCompare(b[0]))){
  const md=meta.get(id);if(md.quality===3||md.inclination_deg<30){excluded.push({id,n:rows.length,reason:md.quality===3?"quality_3":"inclination_below_30"});continue}
  const valid=rows.filter(([r,v,e,g,d,b])=>r>0&&v>0&&e>0&&e/v<=.1&&g*Math.abs(g)+.5*d*Math.abs(d)+.7*b*Math.abs(b)>0);
  if(valid.length<6){excluded.push({id,n:rows.length,eligible:valid.length,reason:"fewer_than_6_eligible_radii_for_split"});continue}
  const a=analyze({...md,rows});
  // Sensitivity of fixed RAR residuals to plausible stellar mass-to-light normalization changes.
  const sensitivity=[.75,1,1.25].map(f=>{const rs=valid.map(([r,v,e,g,d,b])=>{const k=3.0856775814913673e19,b2=g*Math.abs(g)+f*(.5*d*Math.abs(d)+.7*b*Math.abs(b));if(b2<=0)return null;const ab=b2*1e6/(r*k),pred=ab/-Math.expm1(-Math.sqrt(ab/1.2e-10));return Math.log10(v*v*1e6/(r*k)/pred)}).filter(x=>x!==null);return {stellar_ml_factor:f,n:rs.length,mean_log10_acceleration_residual:rs.length?rs.reduce((s,x)=>s+x,0)/rs.length:null,rms_log10_acceleration_residual:rs.length?Math.sqrt(rs.reduce((s,x)=>s+x*x,0)/rs.length):null}});
  galaxies.push({id,metadata:md,counts:a.counts,metrics:a.metrics,halo_parameters:a.halo_parameters,sensitivity,points:a.points});
 }
 const summary={};for(const k of ["baryons","RAR","NFW","Burkert"]){const m=galaxies.map(g=>g.metrics[k].test),n=m.reduce((s,x)=>s+x.n,0);summary[k]={n_galaxies:m.length,n_radii:n,pooled_test_rmse_kms:Math.sqrt(m.reduce((s,x)=>s+x.n*x.rmse_kms*x.rmse_kms,0)/n),mean_galaxy_test_rmse_kms:m.reduce((s,x)=>s+x.rmse_kms,0)/m.length}}
 return {schema:"holos.physics.sparc.full-public-descriptive.v1",scope:"known published models; alternating radial holdout within each galaxy, not independent galaxies; random velocity errors only; exploratory residual screening, not a new physics detection",inputs:{mass_sha256:digest(mass),metadata_sha256:digest(metaText)},counts:{source_galaxies:groups.size,source_rows:[...groups.values()].reduce((s,x)=>s+x.length,0),analyzed_galaxies:galaxies.length,excluded_galaxies:excluded.length},summary,excluded,galaxies};
}
if(require.main===module){check(process.argv.length===4,"node full-audit.js MassModels_Lelli2016c.mrt SPARC_Lelli2016c.mrt");console.log(JSON.stringify(run(fs.readFileSync(process.argv[2],"utf8"),fs.readFileSync(process.argv[3],"utf8")),null,2))}
module.exports={parse,run};
