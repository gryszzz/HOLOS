"use strict";
// Independent, post-run acquisition audit. No investigator feedback or extra terminal scoring.
// Orthogonalize full-grid feature functions using observed rows only, rather than adjugate/inverse.
const fs=require("node:fs"),path=require("node:path"),m=require("./m32-public-core.js");
const grid=m.grid,keys=new Map(grid.map((u,i)=>[String(u),i])),features=m.D.map(([a,b])=>grid.map(([x,y])=>BigInt(x)**BigInt(a)*BigInt(y)**BigInt(b)));
const abs=a=>a<0n?-a:a,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a};
const dot=(a,b,I)=>I.reduce((s,i)=>s+a[i]*b[i],0n),sum=(a,I)=>I.reduce((s,i)=>s+a[i],0n),lcm=(a,b)=>a/gcd(a,b)*b;
function reference(reads){
 const I=reads.map(r=>keys.get(String(r.u))),used=new Set(I);if(I.some(i=>i===undefined)||used.size!==I.length)throw Error("invalid acquired coordinates");
 const obs=reads.map(r=>m.parse(r.z)),D=obs.reduce((s,z)=>lcm(s,z[1]),1n),z=obs.map(r=>r[0]*(D/r[1])),n=BigInt(I.length),sz=z.reduce((s,v)=>s+v,0n);
 const ranking=features.map((v,j)=>{const sx=sum(v,I),d=n*dot(v,v,I)-sx*sx,c=n*I.reduce((s,k,i)=>s+v[k]*z[i],0n)-sx*sz;return {j,d,c2:c*c}}).filter(r=>r.d>0n).sort((a,b)=>{const d=b.c2*a.d-a.c2*b.d;return d>0n?1:d<0n?-1:a.j-b.j});
 const basis=[{values:grid.map(()=>1n),norm:n}],selected=[];
 for(const {j} of ranking){let values=features[j].slice();for(const q of basis){const a=dot(values,q.values,I);values=values.map((v,i)=>q.norm*v-a*q.values[i]);const divisor=values.reduce(gcd,0n);if(divisor>1n)values=values.map(v=>v/divisor)}
  const norm=dot(values,values,I);if(norm===0n)continue;for(const q of basis)if(dot(values,q.values,I)!==0n)throw Error("orthogonality");basis.push({values,norm});selected.push(j);if(selected.length===6)break
 }
 const den=basis.reduce((s,q)=>lcm(s,q.norm),1n);let best=null,score=null;
 for(let i=0;i<grid.length;i++)if(!used.has(i)){const v=basis.reduce((s,q)=>s+q.values[i]**2n*(den/q.norm),0n);if(score===null||v>score){score=v;best=i}}
 return {u:grid[best],selected,leverage:m.str(m.R(score,den))};
}
function audit(root){
 const rows=[],seen=new Map(),errors=[];
 for(const method of ["G0","OMP","CAGS","HOLOS","LATTICE"])for(const mode of ["passive","active"]){
  const dir=path.join(root,"new","p0-"+method+"-"+mode);const records=fs.readFileSync(path.join(dir,"records.jsonl"),"utf8").trim().split("\n").map(JSON.parse);
  for(const r of records){const id=r.record.case_id,key=mode+"|"+id;
   if(r.transcript.length!==48){errors.push({method,mode,id,reason:"incomplete transcript"});continue}
   const prior=seen.get(key),str=JSON.stringify(r.transcript);if(prior){if(str!==prior)errors.push({method,mode,id,reason:"cross-arm transcript mismatch"});continue}seen.set(key,str);
   const [budget,label,index]=id.split(":"),c=m.publicCase("00".repeat(32),budget,label,Number(index)),oracle=m.oracle(c,mode),steps=[];
   for(let i=0;i<48;i++){const read=r.transcript[i],expected=i<32?m.prefix[i]:mode==="passive"?m.passive[i]:reference(r.transcript.slice(0,i));
    const u=Array.isArray(expected)?expected:expected.u;if(String(read.u)!==String(u)){errors.push({method,mode,id,read:i,expected:u,actual:read.u});break}
    if(JSON.stringify(oracle.query(u))!==JSON.stringify(read.z)){errors.push({method,mode,id,read:i,reason:"oracle response mismatch"});break}
    if(i>=32&&mode==="active")steps.push({read:i,...expected})
   }rows.push({mode,id,steps})
  }
 }
 if(seen.size!==20)errors.push({reason:"expected 20 distinct case-mode schedules",actual:seen.size});
 return {scope:"post-run public acquisition audit; no investigator or terminal scorer calls; independently evaluates active leverage by exact integer orthogonalization, not adjugate",unique_case_modes:seen.size,reference_active_steps:rows.reduce((n,r)=>n+r.steps.length,0),errors,rows};
}
if(require.main===module){const r=audit(process.argv[2]);console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1}
module.exports={reference,audit};
