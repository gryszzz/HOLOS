"use strict";
// Capped exploratory derivative of frozen decoder bcfc8be; no generator/scorer dependency. Candidate charges reserved before evaluation; public setup charged to worker wall and memory.
function makeDecoder(witness, points, monomials, budget) {
 const B=witness.basis.map(r=>r.map(BigInt)), C=witness.complement.map(r=>r.map(BigInt)), A=points.map(([x,y])=>monomials.map(([i,j])=>BigInt(x)**BigInt(i)*BigInt(y)**BigInt(j)));
 const fail=m=>{throw Error(m)},assert=(v,m)=>{if(!v)fail(m)},abs=n=>n<0n?-n:n;
 const stats={integer_divisions:0,integer_dot_products:0,gram_updates:0,projection_updates:0,nearest_plane_steps:0};
 function exactdiv(n,d){if((stats.integer_divisions&1023)===0)budget.check();stats.integer_divisions++;assert(d!==0n&&n%d===0n,"nonexact Bareiss division");return n/d}
 function gcd(a,b){a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a}
 function R(n,d=1n){n=BigInt(n);d=BigInt(d);assert(d!==0n,"denominator");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]}
 const add=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>add(a,[-b[0],b[1]]),mul=(a,b)=>R(a[0]*b[0],a[1]*b[1]),div=(a,b)=>R(a[0]*b[1],a[1]*b[0]);
 const dot=(a,b)=>{stats.integer_dot_products++;return a.reduce((s,x,i)=>s+x*b[i],0n)};
 function nearest([a,b]){let q=a/b,r=a%b;if(r<0n){q--;r+=b}return q+(2n*r>b?1n:0n)}
 function parse(v){assert(Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==="string"&&/^-?(0|[1-9]\d*)$/.test(x)),"rational encoding");return R(...v)}
 assert(B.length===62&&C.length===16&&[...B,...C].every(x=>x.length===78)&&A.length===16&&A.every(x=>x.length===78),"dimensions");
 const D=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j)D.push([i,j]);
 assert(JSON.stringify(monomials)===JSON.stringify(D.filter(([i,j])=>j>0)),"mixed monomial order");
 const prefix=[...Array.from({length:16},(_,j)=>[j-8,0]),...points];
 // Public witness is independently replayed by the existing exact certificate verifier before this function is used.
 // The following checks protect the affine reconstruction against dimension and kernel mismatches.
 for(const b of B)for(const a of A)assert(dot(a,b)===0n,"kernel mismatch");
 const H=A.map(a=>C.map(c=>dot(a,c)));
 const gram=B.map(b=>B.map(c=>dot(b,c))),mu=B.map(()=>B.map(()=>R(0))),steps=[],lengths=[];
 let prev=1n;
 for(let k=0;k<B.length;k++){
  const v=gram[k][k];assert(v>0n&&v>96n*prev,"nearest-plane separation unavailable");
  lengths.push(R(v,prev));const col=gram.map(r=>r[k]);steps.push({v,prev,col});
  for(let i=k+1;i<B.length;i++)mu[i][k]=R(col[i],v);
  for(let i=k+1;i<B.length;i++)for(let j=k+1;j<B.length;j++){stats.gram_updates++;gram[i][j]=exactdiv(gram[i][j]*v-col[i]*gram[k][j],prev)}
  prev=v;
 }
 const min=lengths.reduce((a,b)=>a[0]*b[1]<b[0]*a[1]?a:b);
 // Fraction-free solve with pivoting. A nonsingular square system is required.
 function solve(mat,rhs){const t=mat.map((r,i)=>[...r,rhs[i]]),n=t.length;let d=1n;
  for(let k=0;k<n-1;k++){let r=k;while(r<n&&t[r][k]===0n)r++;assert(r<n,"singular system");if(r!==k)[t[r],t[k]]=[t[k],t[r]];const p=t[k][k];for(let i=k+1;i<n;i++){for(let j=k+1;j<=n;j++)t[i][j]=exactdiv(t[i][j]*p-t[i][k]*t[k][j],d);t[i][k]=0n}d=p}
  assert(t[n-1][n-1]!==0n,"singular system");const z=Array(n);for(let i=n-1;i>=0;i--){let r=R(t[i][n]);for(let j=i+1;j<n;j++)r=sub(r,mul(R(t[i][j]),z[j]));z[i]=div(r,R(t[i][i]))}return z;
 }
 // Verify complement nonsingularity now, rather than relying on a case to expose a bad witness.
 solve(H,Array(16).fill(0n));
 const setupStats={...stats};
 function decode(transcript){
  for(const k of Object.keys(stats))stats[k]=0;
  let materializations=0,candidate_coordinate_evaluations=0,candidate_feasibility_checks=0;
  const result=(output,reason,details={})=>({output,reason,details,work:{materializations,candidate_coordinate_evaluations,candidate_feasibility_checks,...stats}});
  const unresolved=(reason,details)=>result({status:"UNRESOLVED",reason},reason,details);
  assert(Array.isArray(transcript)&&transcript.length===48,"requires 48 acquired readings");
  const seen=new Set();for(let i=0;i<48;i++){const {u}=transcript[i];assert(Array.isArray(u)&&u.length===2&&u.every(x=>Number.isInteger(x)&&x>=-8&&x<=8)&&!seen.has(String(u)),"invalid coordinate");seen.add(String(u));if(i<32)assert(String(u)===String(prefix[i]),"prefix mismatch")}
  const obs=transcript.map(r=>parse(r.z)),origin=obs[8];
  // Public inadequacy certificate evaluated on raw rationals.
  let T=R(0),choose=1n;for(let j=0;j<16;j++){if(j)choose=exactdiv(choose*BigInt(16-j),BigInt(j));const w=BigInt((-1)**(15-j))*choose*(1n+BigInt(j-8)**2n);T=add(T,mul(R(w),obs[j]))}
  if(abs(T[0])>16384n*T[1])return result({status:"CERTIFIED_INADEQUATE",T:T.map(String),threshold:["16384","1"],witness_coordinates:prefix.slice(0,16)},"T");
  const y=obs.map(v=>nearest(sub(v,origin))),powers=transcript.map(({u:[x,y]})=>D.map(([i,j])=>BigInt(x)**BigInt(i)*BigInt(y)**BigInt(j)));
  budget.model(48,false);materializations++;candidate_coordinate_evaluations+=48;
  const pure=solve(prefix.slice(0,13).map(([x])=>Array.from({length:13},(_,j)=>BigInt(x)**BigInt(j))),y.slice(0,13));
  const qv=transcript.map(({u:[x]})=>pure.reduce((s,c,j)=>add(s,mul(c,R(BigInt(x)**BigInt(j)))),R(0)));
  if(pure.some(v=>v[1]!==1n)||pure[0][0]!==0n)return unresolved("integer_axis_excluded");
  const q=pure.map(v=>v[0]),legal=a=>a===0n||a===1n||a===-1n||a===2n||a===-2n;
  if(q.some(v=>!legal(v))||q.filter(v=>v!==0n).length>6)return unresolved("axis_alphabet_or_support_excluded");
  // One materialization and 48 coordinate evaluations for the axis model, even when rejected.
  const qInt=qv.map(v=>v[0]);
  if(qInt.slice(0,16).some((v,i)=>v!==y[i]))return unresolved("axis_check_excluded");
  const rhs=y.slice(16,32).map((v,i)=>v-qInt[i+16]),v=solve(H,rhs);
  if(v.some(a=>a[1]!==1n))return unresolved("no_integer_affine_solution");
  const p=C[0].map((_,j)=>C.reduce((s,c,i)=>s+v[i][0]*c[j],0n));
  // Compute projections of p onto exact orthogonalized basis via the same fraction-free elimination as Gram.
  const h=B.map(b=>dot(b,p)),proj=[];
  for(let k=0;k<B.length;k++){const {v,prev,col}=steps[k];proj[k]=R(h[k],v);for(let i=k+1;i<B.length;i++){stats.projection_updates++;h[i]=exactdiv(h[i]*v-col[i]*h[k],prev)}}
  const z=Array(B.length).fill(0n);
  for(let i=B.length-1;i>=0;i--){let c=proj[i];for(let j=i+1;j<B.length;j++)if(z[j]!==0n)c=add(c,mul(R(z[j]),mu[j][i]));z[i]=nearest([-c[0],c[1]]);stats.nearest_plane_steps++}
  budget.model(48,false);materializations++;candidate_coordinate_evaluations+=48;
  const mixed=p.map((v,i)=>B.reduce((s,b,j)=>s+z[j]*b[i],v));
  const map=new Map(monomials.map((u,i)=>[String(u),mixed[i]]));
  const coeff=D.map(([i,j])=>j===0?q[i]:map.get(String([i,j])));
  // The nearest-plane reconstruction is a complete candidate (charge even if rejected by alphabet/norm).
  const pred=powers.map(r=>dot(r,coeff));
  assert(pred.slice(16,32).every((v,i)=>v-qInt[i+16]===rhs[i]),"affine reconstruction mismatch");
  const norm2=dot(coeff,coeff),support=coeff.filter(a=>a!==0n).length;
  if(norm2>24n||support>6||coeff.some(a=>!legal(a)))return unresolved("decoded_vector_outside_sparse_class",{norm2:String(norm2),support});
  if(pred.some((v,i)=>v!==y[i]))return unresolved("rounded_values_mismatch");
  budget.reserve({candidate_feasibility_checks:1});candidate_feasibility_checks++;
  let lo=null,hi=null;const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
  for(let i=0;i<48;i++){const d=sub(obs[i],R(pred[i])),l=sub(d,R(1,10)),u=add(d,R(1,10));if(lo===null||cmp(l,lo)>0n)lo=l;if(hi===null||cmp(u,hi)<0n)hi=u}
  if(cmp(lo,hi)>0n)return unresolved("raw_rational_infeasibility");
  return result({status:"COMMIT",scope:"declared_class_observational_equivalence",candidate:{kind:"sparse",terms:coeff.flatMap((a,j)=>a===0n?[]:[[j,Number(a)]])},interval:[lo.map(String),hi.map(String)],intercept:div(add(lo,hi),R(2)).map(String)},"decoded",{norm2:String(norm2),support});
 }
 return {decode,setup:{minSquaredGS:min.map(String),...setupStats},solve};
}
module.exports={makeDecoder};
