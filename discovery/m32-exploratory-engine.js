"use strict";
// EXPLORATORY derivative of approved recovery engine at 0b433ce; preserve original file. All five arms share optimized acquisition and library scan. No generator or scorer import.
const {fastShared}=require('./m32-exploratory-fast-shared.js');
const {makeDecoder}=require('./m32-exploratory-lattice-capped.js');
const witness=require('./m32-exact-kernel-witness.json');
const kernel=require('./m32-exact-kernel.js');
function engine(lib,offaxis,B,now=()=>Date.now()){
 const A=[-2,-1,1,2],D=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j)D.push([i,j]);const grid=Array.from({length:17},(_,i)=>i-8).flatMap(x=>Array.from({length:17},(_,i)=>[x,i-8])),prefix=[...Array.from({length:16},(_,i)=>[i-8,0]),...offaxis],passive=[...prefix,...[-7,-3,3,7].flatMap(x=>[-7,-3,3,7].map(y=>[x,y]))];
 const work={integer_add:0,integer_sub:0,integer_mul:0,integer_div:0,integer_mod:0,integer_compare:0,gcd:0,rational_reduce:0,rational_add:0,rational_sub:0,rational_mul:0,rational_div:0,rational_compare:0,pivots:0,row_operations:0,feature_evaluations:0,correlations:0,pruning:0,peak_operand_bits:0};
 // Count exact arithmetic through these primitives. Peak bit-length sampled on every primitive operand/result.
 function bits(v){const s=(v<0n?-v:v).toString(2).length;if(s>work.peak_operand_bits)work.peak_operand_bits=s}
 function ii(k,a,b){work["integer_"+k]++;bits(a);bits(b);let v;switch(k){case"add":v=a+b;break;case"sub":v=a-b;break;case"mul":v=a*b;break;case"div":v=a/b;break;case"mod":v=a%b;break;case"compare":return a<b?-1:a>b?1:0;default:throw Error(k)}bits(v);return v}
 const I=(a,b)=>ii("add",a,b),S=(a,b)=>ii("sub",a,b),M=(a,b)=>ii("mul",a,b),V=(a,b)=>ii("div",a,b),C=(a,b)=>ii("compare",a,b),abs=a=>C(a,0n)<0?S(0n,a):a;
 function gcd(a,b){work.gcd++;a=abs(a);b=abs(b);while(b!==0n){[a,b]=[b,ii("mod",a,b)]}return a}
 function R(n,d=1n){n=BigInt(n);d=BigInt(d);work.rational_reduce++;bits(n);bits(d);if(d===0n)throw Error("division by zero");if(d<0n){n=S(0n,n);d=S(0n,d)}if(d===1n)return [n,d];const g=gcd(n,d);return [V(n,g),V(d,g)]}
 const zero=[0n,1n],one=[1n,1n],eps=[1n,10n],add=(a,b)=>{work.rational_add++;return a[1]===b[1]?R(I(a[0],b[0]),a[1]):R(I(M(a[0],b[1]),M(b[0],a[1])),M(a[1],b[1]))},sub=(a,b)=>{work.rational_sub++;return a[1]===b[1]?R(S(a[0],b[0]),a[1]):R(S(M(a[0],b[1]),M(b[0],a[1])),M(a[1],b[1]))},mul=(a,b)=>{work.rational_mul++;return R(M(a[0],b[0]),M(a[1],b[1]))},div=(a,b)=>{work.rational_div++;return R(M(a[0],b[1]),M(a[1],b[0]))},cmp=(a,b)=>{work.rational_compare++;return a[1]===b[1]?C(a[0],b[0]):C(M(a[0],b[1]),M(b[0],a[1]))};
 const parse=a=>{if(!Array.isArray(a)||a.length!==2||!a.every(v=>typeof v==="string"&&/^-?(0|[1-9]\d*)$/.test(v)))throw Error("invalid observation");return R(...a)},str=a=>a.map(String),sum=a=>a.reduce(add,zero),dot=(a,b)=>sum(a.map((v,i)=>mul(v,b[i]))),mean=a=>div(sum(a),R(a.length)),center=a=>{const u=mean(a);return a.map(v=>sub(v,u))},norm=a=>dot(a,a);
 const idot=(a,b)=>a.reduce((s,v,i)=>I(s,M(v,b[i])),0n);
 function power(x,k){let t=1n;for(let i=0;i<k;i++)t=M(t,x);return t}
 function row(u){return D.map(([i,j])=>{work.feature_evaluations++;return M(power(BigInt(u[0]),i),power(BigInt(u[1]),j))})}
 function round(a){let n=V(a[0],a[1]);if(a[0]<0n&&ii("mod",a[0],a[1])!==0n)n=S(n,1n);return cmp(sub(a,R(n)),R(1,2))>0?I(n,1n):n}
 function quant(a){let best=A[0],dist=null;for(const k of A){let d=sub(a,R(k));d=[abs(d[0]),d[1]];if(dist===null||cmp(d,dist)<0){best=k;dist=d}}return best}
 function solve(matrix, rhs){const n=matrix.length,a=matrix.map((r,i)=>[...r,rhs[i]]);for(let j=0;j<n;j++){B.check();let k=j;while(k<n&&a[k][j][0]===0n)k++;if(k===n)return null;work.pivots++;[a[k],a[j]]=[a[j],a[k]];const p=a[j][j];for(let l=j;l<=n;l++)a[j][l]=div(a[j][l],p);for(let i=0;i<n;i++)if(i!==j&&a[i][j][0]!==0n){work.row_operations++;const q=a[i][j];for(let l=j;l<=n;l++)a[i][l]=sub(a[i][l],mul(q,a[j][l]))}}return a.map(r=>r[n])}
 const gram=cols=>cols.map(a=>cols.map(b=>dot(a,b))),ls=(cols,z)=>solve(gram(cols),cols.map(a=>dot(a,z)));
 function rank(cols,r){return cols.map((col,j)=>{work.correlations++;const d=norm(col),c=dot(col,r);return {j,n:d[0]===0n?null:div(mul(c,c),d)}}).sort((a,b)=>a.n===null?b.n===null?a.j-b.j:1:b.n===null?-1:cmp(b.n,a.n)||a.j-b.j)}
 let reads=[],rows=[],cols=[],zc=[],xc=[],winner=null,trace={omp_prefixes:[],cags_sweeps:0,holos_nodes:0,holos_prunes:0,rounded_diagnostics:[],branch:null};
 function fit(pred){let lo=null,hi=null;const ds=reads.map((r,i)=>sub(r.z,pred[i]));for(const d of ds){const l=sub(d,eps),h=add(d,eps);if(lo===null||cmp(l,lo)>0)lo=l;if(hi===null||cmp(h,hi)<0)hi=h}return {ok:cmp(lo,hi)<=0,lo,hi,mid:div(add(lo,hi),R(2)),residual:ds}}
 function shapeKey(c){return JSON.stringify(c)}
 function remember(c,f){if(!f.ok)return;if(winner&&shapeKey(winner.candidate)!==shapeKey(c))throw Error("distinct feasible candidate invariant");if(!winner)winner={status:"COMMIT",scope:"declared_class_observational_equivalence",candidate:c,interval:[str(f.lo),str(f.hi)],intercept:str(f.mid)}}
 const sparse=terms=>({kind:"sparse",terms:terms.filter(t=>t[1]!==0).sort((a,b)=>a[0]-b[0])});
 function predTerms(terms){return rows.map(r=>R(terms.reduce((s,[j,c])=>I(s,M(r[j],BigInt(c))),0n)))}
 function evalSparse(terms,preReserved=false){if(!preReserved)B.model(reads.length,true);const c=sparse(terms),pred=predTerms(c.terms),f=fit(pred);remember(c,f);const residual=center(f.residual);return {loss:norm(residual),residual}}
 function g0(l,u){work.feature_evaluations++;const [x,y]=u.map(BigInt),[a,b,c,d,e]=l.base.map(BigInt);let q=I(I(I(I(M(a,x),M(b,y)),M(c,M(x,x))),M(d,M(x,y))),M(e,M(y,y)));if(l.family==="Q")return R(q);const s=l.direction==="x"?x:l.direction==="y"?y:l.direction==="sum"?I(x,y):S(x,y),ss=M(s,s),v=M(BigInt(l.k),M(s,S(ss,1n)));return l.family==="R"?add(R(q),R(v,I(1n,ss))):R(I(q,l.family==="C"?v:M(v,S(ss,4n))))}
 const phases={};let fast;const ms=(name,start)=>{phases[name]=(phases[name]||0)+now()-start};
 async function acquire(query,mode){const used=new Set();async function get(u){B.reserve({reads:1});const z=parse(await query(u));reads.push({u:[...u],z});used.add(String(u));rows.push(row(u))}
 for(const u of (mode==="passive"?passive:prefix))await get(u);
 if(mode==="active")while(reads.length<48){B.check();const choice=fast.choose(reads.map(r=>({u:r.u,z:str(r.z)})));await get(choice.u)}
 cols=D.map((_,j)=>rows.map(r=>R(r[j])));xc=cols.map(center);zc=center(reads.map(r=>r.z));
 }
 function shared(){trace.branch="T";let choose=1n,t=zero;for(let j=0;j<16;j++){if(j)choose=V(M(choose,BigInt(16-j)),BigInt(j));const x=BigInt(j-8),w=M(BigInt((-1)**(15-j)),M(choose,I(1n,M(x,x))));t=add(t,mul(R(w),reads[j].z))}if(cmp([abs(t[0]),t[1]],R(16384))>0)return {status:"CERTIFIED_INADEQUATE",T:str(t),threshold:["16384","1"],witness_coordinates:prefix.slice(0,16)};
 trace.branch="G0";const start=now();try{const output=fast.scan(reads.map(r=>({u:r.u,z:str(r.z)})),B);if(output)winner=output;return output}finally{ms("g0_scan",start)}}
 function omp(){let support=[],r=zc;for(let depth=1;depth<=6;depth++){B.check();let j=null,b=null;for(const {j:k,n} of rank(xc,r)){if(n===null||support.includes(k))continue;const trial=ls([...support,k].map(i=>xc[i]),zc);if(trial!==null){j=k;b=trial;break}}if(j===null)break;support.push(j);
 B.model(reads.length,false);r=zc.map((v,i)=>sub(v,dot(support.map(k=>xc[k][i]),b)));
 B.model(reads.length,false);const rounded=b.map(quant),diag=predTerms(support.map((k,i)=>[k,rounded[i]]));trace.rounded_diagnostics.push({support:[...support],coefficients:rounded,intercept:str(mean(reads.map((v,i)=>sub(v.z,diag[i]))))});
 trace.omp_prefixes.push({support:[...support],assignments:0});const ss=[...support].sort((a,b)=>a-b);
 function enumerate(a){if(a.length===ss.length){evalSparse(ss.map((k,i)=>[k,a[i]]));trace.omp_prefixes.at(-1).assignments++;return}for(const v of A)enumerate([...a,v])}enumerate([])
 }}
 function cags(){let a=Array(90).fill(0);B.model(reads.length,false);let r=zc.map(v=>v),loss=norm(r);
 while(true){trace.cags_sweeps++;let best=null;
 function visit(changes){B.model(reads.length,true);const terms=a.flatMap((v,j)=>{const p=changes.find(c=>c[0]===j);const k=p?p[1]:v;return k?[[j,k]]:[]});const q=evalSparse(terms,true),delta=r.map((v,i)=>sub(v,q.residual[i])),updated=sub(add(loss,norm(delta)),mul(R(2),dot(r,delta)));if(cmp(updated,q.loss)!==0)throw Error('SSE delta invariant');if(cmp(updated,loss)<0&&(!best||cmp(updated,best.loss)<0))best={changes,loss:updated,residual:q.residual};trace.cags_best=best?{changes:best.changes,loss:str(best.loss)}:null}
 const size=a.filter(Boolean).length;
 for(let j=0;j<90;j++)for(const k of [-2,-1,0,1,2])if(k!==a[j]&&size+(k!==0?1:0)-(a[j]!==0?1:0)<=6)visit([[j,k]]);
 for(let j=0;j<90;j++)if(a[j])for(let k=0;k<90;k++)if(!a[k])for(const b of A)visit([[j,0],[k,b]]);
 if(!best)break;for(const [j,v] of best.changes)a[j]=v;r=best.residual;loss=best.loss;
 }}
 function holos(){const anchor=reads.find(r=>String(r.u)==="0,0").z,y=reads.map(r=>round(sub(r.z,anchor))),mat=reads.slice(0,13).map(r=>Array.from({length:13},(_,j)=>R(power(BigInt(r.u[0]),j)))),q=solve(mat,y.slice(0,13).map(v=>R(v)));
 if(!q)return "integer_branch_excluded";B.model(reads.length,false);const predictions=reads.map(r=>dot(q,Array.from({length:13},(_,j)=>R(power(BigInt(r.u[0]),j)))));if(q[0][0]!==0n||predictions.slice(0,16).some((v,i)=>cmp(v,R(y[i]))!==0))return "integer_branch_excluded";let terms=[];for(let j=1;j<=12;j++){if(q[j][0]===0n)continue;if(q[j][1]!==1n||!A.some(v=>BigInt(v)===q[j][0]))return "integer_branch_excluded";terms.push([D.findIndex(([i,k])=>i===j&&k===0),Number(q[j][0])])}if(terms.length>6)return "integer_branch_excluded";
 const p=predictions.map(v=>{if(v[1]!==1n)throw Error("noninteger root");return v[0]}),r0=y.map((v,i)=>S(v,p[i]));
 const order=D.flatMap(([,j],i)=>j?[i]:[]).map(j=>{const d=rows.map(r=>r[j]),nn=idot(d,d),c=idot(d,r0);work.correlations++;return {j,d,nn,n:nn===0n?null:R(M(c,c),nn)}}).sort((a,b)=>a.n===null?b.n===null?a.j-b.j:1:b.n===null?-1:cmp(b.n,a.n)||a.j-b.j);
 // Suffix row bounds and gcd cached from public columns, counted algebra and memory.
 const n=order.length,m=reads.length,g=Array.from({length:n+1},()=>Array(m).fill(0n)),bounds=Array.from({length:n+1},()=>Array.from({length:m},()=>Array(7).fill(0n))),top=Array.from({length:m},()=>[]);
 for(let j=n-1;j>=0;j--)for(let i=0;i<m;i++){const v=abs(order[j].d[i]);g[j][i]=gcd(g[j+1][i],v);top[i]=[...top[i],v].sort((a,b)=>C(b,a)).slice(0,6);for(let k=1;k<=6;k++)bounds[j][i][k]=I(bounds[j][i][k-1],top[i][k-1]??0n)}
 let excluded=false;
 function dfs(a,r,next,K){trace.holos_nodes++;B.check();if(r.every(v=>v===0n)){B.reserve({candidate_feasibility_checks:1});const f=fit(y.map(v=>R(v)));remember(sparse(a),f);excluded=!f.ok;return true}
 if(K===0||next===n)return false;
 for(let i=0;i<m;i++){work.pruning++;if(C(abs(r[i]),M(2n,bounds[next][i][K]))>0||(g[next][i]===0n?r[i]!==0n:ii("mod",r[i],g[next][i])!==0n)){trace.holos_prunes++;return false}}
 for(let j=next;j<n;j++){const {d,nn}=order[j],v=idot(d,r),ranked=A.map(b=>({b,s:S(M(BigInt(b*b),nn),M(BigInt(2*b),v))})).sort((a,b)=>C(a.s,b.s)||a.b-b.b);for(const {b} of ranked){B.model(m,false);if(dfs([...a,[order[j].j,b]],r.map((v,i)=>S(v,M(BigInt(b),d[i]))),j+1,K-1))return true}}return false}
 dfs(terms,r0,0,6-terms.length);return excluded?"integer_branch_excluded":"no_fit";
 }
 async function run(query,method,mode){if(!["G0","OMP","CAGS","HOLOS","LATTICE"].includes(method)||!["passive","active"].includes(mode))throw Error("method/mode");let output,reason="no_fit";try{let t=now();fast=fastShared(lib,offaxis);ms("shared_setup",t);t=now();await acquire(query,mode);ms("acquisition",t);t=now();output=shared();ms("shared_total",t);if(!output){trace.branch=method;t=now();if(method==="OMP")omp();if(method==="CAGS")cags();if(method==="HOLOS")reason=holos();if(method==="LATTICE"){const t0=now(),proof=kernel.verify(witness.witness,1034n);if(!proof.unimodular||proof.nonzero!==0||JSON.stringify(proof)!==JSON.stringify(witness.result))throw Error("kernel witness replay mismatch");const d=makeDecoder(witness.witness,witness.points,witness.monomials,B);trace.lattice_setup=d.setup;ms("lattice_cold_setup",t0);const r=d.decode(reads.map(v=>({u:v.u,z:str(v.z)})));trace.lattice_work=r.work;trace.lattice_details=r.details;reason=r.reason;if(r.output.status==="COMMIT")winner=r.output;else if(r.output.status==="CERTIFIED_INADEQUATE")throw Error("shared T inconsistent");}ms("recovery_including_setup",t);output=winner||{status:"UNRESOLVED",reason}}B.check()}catch(e){if(e.budget){output=(reads.length===48&&!B.snapshot().exhausted_counters.includes("wall_seconds")&&winner)||{status:"UNRESOLVED",reason:"budget:"+e.message}}else{output={status:"UNRESOLVED",reason:"invariant:"+e.message};trace.error=e.message}}
 return {output,trace,telemetry:{...B.snapshot(),arithmetic_counters:{...work},arithmetic_coverage:"partial: original recovery primitives counted; optimized shared operations and full lattice primitive counts not instrumented",phase_ms:phases},transcript:reads.map(r=>({u:r.u,z:str(r.z)}))}}
 return {run,solve,rank,round,quant};
}
module.exports={engine};
