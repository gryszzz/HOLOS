"use strict";
function scoreSymmetry(packets,ledger,outputs){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 function orth(vs){const Q=[];for(const v of vs){let a=v.map(Number);for(const q of Q){const d=dot(a,q);a=a.map((x,i)=>x-d*q[i]);}const n=Math.sqrt(dot(a,a));if(n>1e-9)Q.push(a.map(x=>x/n));}return Q;}
 const round=x=>Number(x.toFixed(9)),cases=[];
 for(let i=0;i<packets.length;i++){
  const p=packets[i],l=ledger[i],o=outputs[i];assert(p.id===l.id,"ledger mismatch");
  const T=orth(l.basis),P=orth(o.basis||[]);assert(T.length===l.dimension,"ledger rank");
  const rows=orth(p.exponents);assert(rows.length+T.length===p.parameters.length,"ledger completeness");
  for(const v of l.basis)assert(p.exponents.every(r=>dot(r,v)===0),"ledger witness");
  let overlap=0;for(const a of T)for(const b of P)overlap+=dot(a,b)**2;
  let witnesses=0,invalid=0;
  for(const v of o.basis||[]){const w=v.map(BigInt);for(const k of [-2n,-1n,1n,2n]){
   // Exact check of observation exponents at lambda=2^k, not floating tolerance.
   const shifted=l.truthLog2.map((x,j)=>BigInt(x)+k*w[j]);
   const same=p.exponents.every((r,j)=>r.reduce((s,x,z)=>s+BigInt(x)*shifted[z],0n)===BigInt(p.logObservations[j]));
   if(same)witnesses++;else invalid++;
  }}
  cases.push({id:p.id,trueDimension:T.length,predictedDimension:P.length,reportedDimension:o.orbitDimension,precision:P.length?round(overlap/P.length):null,recall:T.length?round(overlap/T.length):null,dimensionError:Math.abs(P.length-T.length),falseIdentification:o.identified&&T.length>0,falseAmbiguity:P.length>T.length||P.length>0&&overlap<P.length-1e-8,finiteWitnesses:witnesses,invalidWitnesses:invalid,status:o.status});
 }
 return cases;
}
function symmetryRun(generator,investigator,scoreSymmetry){
 const {packets,ledger}=generator();const outputs=packets.map(investigator),cases=scoreSymmetry(packets,ledger,outputs);
 if(cases.some(c=>c.dimensionError||c.falseIdentification||c.falseAmbiguity||c.invalidWitnesses||c.reportedDimension!==c.trueDimension||c.precision!==null&&c.precision!==1||c.recall!==null&&c.recall!==1))throw Error("symmetry regression");
 const miss=outputs.map(o=>({...o}));miss[0]={status:"identified_within_model",basis:[],identified:true,orbitDimension:0};
 const falsePositive=outputs.map(o=>({...o}));falsePositive[1]={status:"ambiguous_within_model",basis:[["1","0","0"]],identified:false,orbitDimension:1};
 const negative=scoreSymmetry(packets,ledger,miss)[0],spurious=scoreSymmetry(packets,ledger,falsePositive)[1];
 if(!negative.falseIdentification||negative.recall!==0||!spurious.falseAmbiguity||spurious.precision!==0||spurious.invalidWitnesses!==4)throw Error("scorer failed to reject corrupted claims");
 const inconsistent=investigator({parameters:["a"],exponents:[[1],[1]],logObservations:[1,2]});if(inconsistent.status!=="inconsistent")throw Error("contradiction accepted");
 return {schema:"holos.undeclared-symmetry-worked.v1",scope:"Authored exact positive monomial systems; investigator given channel equations, not symmetry ledger. Log coordinates make global fibers linear. No noise, unknown forward-law discovery, independently sealed custody or M3.1 completion.",packets,ledger,outputs,cases,scorerControls:{missedDirection:negative,spuriousDirection:spurious,inconsistent},checks:"passed"};
}
const {generator}=require("./symmetry-generator.js"),{investigator}=require("./symmetry-investigator.js");
function run(){const result=symmetryRun(generator,investigator,scoreSymmetry);const cp=require("node:child_process");const isolated=cp.execFileSync(process.execPath,[require.resolve("./symmetry-investigator.js")],{input:JSON.stringify(result.packets),encoding:"utf8",timeout:30000});if(JSON.stringify(JSON.parse(isolated))!==JSON.stringify(result.outputs))throw Error("subprocess mismatch");return result;}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,scoreSymmetry};
