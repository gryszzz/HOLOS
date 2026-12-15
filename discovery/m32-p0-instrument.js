"use strict";
// P0 investigator-only source-level accounting. Counts JS arithmetic operations,
// not V8 limb instructions. Node 22's bundled parser, fail closed on unsupported syntax.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const acorn=require("internal/deps/acorn/acorn/dist/acorn");
const allowed=new Set(["m32-exploratory-engine.js","m32-exploratory-fast-shared.js","m32-exploratory-lattice-capped.js","m32-exact-kernel.js","m31-representation-policy.js"]);
const ops=new Set(["+","-","*","/","%","**","<<",">>",">>>","&","|","^","<","<=",">",">=","===","!==","==","!="]);
const unary=new Set(["+","-","~"]);
const rational={ "m32-exploratory-engine.js":{R:"reduce",add:"add",sub:"sub",mul:"mul",div:"div",cmp:"compare",gcd:"gcd",solve:"matrix_solve",gram:"gram",dot:"dot",rank:"rank",fit:"feasibility",scaledFit:"feasibility",scaledSetup:"common_denominator_setup",centerScaled:"center_scaled",integerPred:"integer_prediction",deferredLS:"rank_and_fit",row:"feature_row"}, "m32-exploratory-fast-shared.js":{R:"reduce",add:"add",fc:"compare",gcd:"gcd",det:"determinant",adj:"adjugate",gram:"gram",dot:"dot",features:"feature_row",choose:"acquire_choice",scan:"library_scan"}, "m32-exploratory-lattice-capped.js":{R:"reduce",add:"add",sub:"sub",mul:"mul",div:"div",gcd:"gcd",solve:"matrix_solve",dot:"dot",nearest:"nearest_plane_round",exactdiv:"exact_division",decode:"decode",makeDecoder:"lattice_setup"}, "m32-exact-kernel.js":{F:"reduce",add:"add",neg:"negate",mul:"mul",div:"div",fcmp:"compare",gcd:"gcd",det:"determinant",dot:"dot",verify:"certificate_verify",rec:"enumeration_node",isqrt:"integer_sqrt"}};
let currentPhase="initialization";const counters=new Map(),inventory={};
function bucket(file){const key=file+"|"+currentPhase;let b=counters.get(key);if(!b){b={bigint:{},number:{},events:{},maxPositive:0n,minNegative:0n};counters.set(key,b)}return b}
function inc(o,k){o[k]=(o[k]||0)+1}
function sample(b,v){if(typeof v==="bigint"){if(v>b.maxPositive)b.maxPositive=v;if(v<b.minNegative)b.minNegative=v}}
function tally(c,k,a,b,r){if(typeof a==="bigint"||typeof b==="bigint"||typeof r==="bigint"){inc(c.bigint,k);sample(c,a);sample(c,b);sample(c,r)}else if(typeof a==="number"&&(b===undefined||typeof b==="number")||typeof b==="number"&&typeof r==="number"){inc(c.number,k)}return r}
function binary(op,a,b){switch(op){case"+":return a+b;case"-":return a-b;case"*":return a*b;case"/":return a/b;case"%":return a%b;case"**":return a**b;case"<<":return a<<b;case">>":return a>>b;case">>>":return a>>>b;case"&":return a&b;case"|":return a|b;case"^":return a^b;case"<":return a<b;case"<=":return a<=b;case">":return a>b;case">=":return a>=b;case"===":return a===b;case"!==":return a!==b;case"==":return a==b;case"!=":return a!=b;default:throw Error("unknown operator "+op)}}
function api(file){let phase=null,c;const get=()=>{if(phase!==currentPhase){phase=currentPhase;c=bucket(file)}return c};const bin=(op,a,b)=>tally(get(),op,a,b,binary(op,a,b));return {
 bin,un:(op,a)=>tally(get(),"unary"+op,a,undefined,op==="-"?-a:op==="+"?+a:~a),
 update:(op,prefix,value)=>{const one=typeof value==="bigint"?1n:1;const old=prefix?binary(op==="++"?"-":"+",value,one):value;const next=prefix?value:binary(op==="++"?"+":"-",value,one);tally(get(),op,old,one,next);return value},
 assign:(o,k,op,rhs)=>{const a=o[k],b=rhs();return o[k]=bin(op,a,b)},
 big:v=>{const r=BigInt(v);inc(get().events,"BigInt_conversion");sample(get(),r);return r},
 math:(name,...args)=>{const r=Math[name](...args);inc(get().events,"Math."+name);return r},
 event:name=>inc(get().events,name),
 phase:name=>{currentPhase=name}
}}
function transform(source,file){
 const ast=acorn.parse(source,{ecmaVersion:"latest",sourceType:"script",allowHashBang:true});const sites={};
 const count=k=>inc(sites,k);
 function children(n){const a=[];for(const k of Object.keys(n)){const v=n[k];if(v&&typeof v.type==="string")a.push(v);else if(Array.isArray(v))for(const x of v)if(x&&typeof x.type==="string")a.push(x)}return a.sort((a,b)=>a.start-b.start||b.end-a.end).filter((x,i,arr)=>i===0||x.start!==arr[i-1].start||x.end!==arr[i-1].end)}
 function generic(n){let s="",at=n.start;for(const c of children(n)){if(c.start<at)continue;s+=source.slice(at,c.start)+render(c,n);at=c.end}return s+source.slice(at,n.end)}
 function render(n,parent){
  if(n.type==="BinaryExpression"&&ops.has(n.operator)){count("binary:"+n.operator);return "__p0.bin("+JSON.stringify(n.operator)+",("+render(n.left,n)+"),("+render(n.right,n)+"))"}
  if(n.type==="UnaryExpression"&&unary.has(n.operator)){count("unary:"+n.operator);return "__p0.un("+JSON.stringify(n.operator)+",("+render(n.argument,n)+"))"}
  if(n.type==="UpdateExpression"){count("update:"+n.operator);return "__p0.update("+JSON.stringify(n.operator)+","+n.prefix+",("+generic(n)+"))"}
  if(n.type==="AssignmentExpression"&&n.operator!=="="){const op=n.operator.slice(0,-1);if(!ops.has(op))throw Error("unsupported assignment "+n.operator);count("assign:"+op);if(n.left.type==="Identifier"){const l=n.left.name;return "("+l+"=__p0.bin("+JSON.stringify(op)+","+l+",("+render(n.right,n)+")))"}if(n.left.type==="MemberExpression"&&!n.left.optional){const l=n.left,k=l.computed?render(l.property,l):JSON.stringify(l.property.name);return "__p0.assign(("+render(l.object,l)+"),("+k+"),"+JSON.stringify(op)+",()=>("+render(n.right,n)+"))"}throw Error("unsupported assignment target")}
  if(n.type==="Identifier"&&n.name==="BigInt"&&!(parent?.type==="MemberExpression"&&parent.property===n&&!parent.computed)){count("conversion");return "__p0.big"}
  if(n.type==="CallExpression"&&n.callee.type==="MemberExpression"&&n.callee.object.name==="Math"&&!n.callee.computed){count("math:"+n.callee.property.name);return "__p0.math("+JSON.stringify(n.callee.property.name)+(n.arguments.length?","+n.arguments.map(x=>render(x,n)).join(","):"")+")"}
  if(n.type==="FunctionDeclaration"||n.type==="FunctionExpression"||n.type==="ArrowFunctionExpression"){
   const name=n.id?.name||(parent?.type==="VariableDeclarator"?parent.id.name:null),label=rational[file]?.[name];
   if(label){count("event:"+label);const b=n.body,ev="__p0.event("+JSON.stringify(label)+")";let head=source.slice(n.start,b.start); // parameters in these helpers have no mathematical default expressions
    if(b.type==="BlockStatement")return head+"{"+ev+";"+generic(b).slice(1);
    return head+"("+ev+",("+render(b,n)+"))";
   }
  }
  return generic(n)
 }
 let output=render(ast,null);if(!source.startsWith('"use strict";'))throw Error("expected strict module");output=output.replace('"use strict";','"use strict";\nconst __p0=require("./m32-p0-instrument.js").api('+JSON.stringify(file)+');');
 inventory[file]=sites;return output;
}
function install(){const old=Module._extensions[".js"];Module._extensions[".js"]=(mod,file)=>{const base=path.basename(file);if(path.dirname(file)===__dirname&&allowed.has(base)){let src=fs.readFileSync(file,"utf8");
 // Only phase markers and accounting-order changes. No recovery objective changes.
 if(base==="m32-exploratory-engine.js"){
  src=src.replace("fast=fastShared(lib,offaxis);","__p0.phase('shared_setup');fast=fastShared(lib,offaxis);").replace("await acquire(query,mode);","__p0.phase('acquisition');await acquire(query,mode);").replace("output=shared();","__p0.phase('T_and_library');output=shared();").replace("trace.branch=method;t=now();","trace.branch=method;t=now();__p0.phase('recovery_'+method);");
  function edit(a,b){if(!src.includes(a))throw Error("P0 frozen source patch mismatch: "+a);src=src.replace(a,b)}
  // Rank test is algebra, not a fitted model; reserve before constructing a full-rank LS fit.
  edit("const trial=ls([...support,k].map(i=>xc[i]),zc);if(trial!==null){j=k;b=trial;break}","const trialCols=[...support,k].map(i=>xc[i]),trial=deferredLS(trialCols);if(trial!==null){j=k;b=trial;break}");
  edit("B.model(reads.length,false);r=zc.map","r=zc.map");
  edit(" function omp(){","\n // Exact rank test with reusable row operations; the RHS is formed and transformed only after reservation.\n function deferredLS(columns){const a=gram(columns),n=a.length,steps=[];\n  for(let j=0;j<n;j++){B.check();let k=j;while(k<n&&a[k][j][0]===0n)k++;if(k===n)return null;work.pivots++;[a[k],a[j]]=[a[j],a[k]];const p=a[j][j];for(let l=j;l<n;l++)a[j][l]=div(a[j][l],p);const eliminations=[];for(let i=0;i<n;i++)if(i!==j&&a[i][j][0]!==0n){work.row_operations++;const q=a[i][j];for(let l=j;l<n;l++)a[i][l]=sub(a[i][l],mul(q,a[j][l]));eliminations.push([i,q])}steps.push({j,k,p,eliminations})}\n  B.model(reads.length,false);const rhs=columns.map(a=>dot(a,zc));\n  for(const {j,k,p,eliminations} of steps){[rhs[k],rhs[j]]=[rhs[j],rhs[k]];rhs[j]=div(rhs[j],p);for(const [i,q] of eliminations)rhs[i]=sub(rhs[i],mul(q,rhs[j]))}return rhs\n }\n let scale=null,scaledObs=null;\n function scaledSetup(){if(scale!==null)return;scale=10n;for(const {z} of reads)scale=scale/gcd(scale,z[1])*z[1];scaledObs=reads.map(({z})=>z[0]*(scale/z[1]))}\n function centerScaled(ds){const n=BigInt(ds.length),sum=ds.reduce((s,v)=>s+v,0n);return ds.map(v=>n*v-sum)}\n function integerPred(terms){return rows.map(r=>terms.reduce((s,[j,c])=>s+r[j]*BigInt(c),0n))}\n // All candidate predictions are evaluated once at all 48 rows. Only convert feasible interval endpoints to reduced rationals.\n function scaledFit(terms,needLoss){scaledSetup();const c=sparse(terms),pred=integerPred(c.terms),ds=scaledObs.map((v,i)=>v-scale*pred[i]);let lo=ds[0],hi=ds[0];for(const d of ds){if(d>lo)lo=d;if(d<hi)hi=d}lo-=scale/10n;hi+=scale/10n;\n  if(lo<=hi){const l=R(lo,scale),h=R(hi,scale);remember(c,{ok:true,lo:l,hi:h,mid:div(add(l,h),R(2))})}\n  if(!needLoss)return;const residual=centerScaled(ds);return {residual,loss:idot(residual,residual)}\n }\n function omp(){");
  edit("evalSparse(ss.map((k,i)=>[k,a[i]]));","B.model(reads.length,true);scaledFit(ss.map((k,i)=>[k,a[i]]),false);");
  edit("let a=Array(90).fill(0);B.model(reads.length,false);let r=zc.map(v=>v),loss=norm(r);","B.model(reads.length,false);let a=Array(90).fill(0);scaledSetup();let r=centerScaled(scaledObs),loss=idot(r,r);");
  edit("const q=evalSparse(terms,true),delta=r.map((v,i)=>sub(v,q.residual[i])),updated=sub(add(loss,norm(delta)),mul(R(2),dot(r,delta)));if(cmp(updated,q.loss)!==0)throw Error(\'SSE delta invariant\');if(cmp(updated,loss)<0&&(!best||cmp(updated,best.loss)<0))","const q=scaledFit(terms,true),delta=r.map((v,i)=>v-q.residual[i]),updated=loss+idot(delta,delta)-2n*idot(r,delta);if(updated!==q.loss)throw Error(\'SSE delta invariant\');if(updated<loss&&(!best||updated<best.loss))");
  edit("loss:str(best.loss)","loss:str(R(best.loss,(scale*BigInt(reads.length))**2n))");
  edit("trace.cags_sweeps++;let best=null;","trace.cags_sweeps++;let best=null;");
  edit("if(!best)break;for(const [j,v] of best.changes)","if(!best)break;(trace.cags_moves||(trace.cags_moves=[])).push({changes:best.changes,loss:str(R(best.loss,(scale*BigInt(reads.length))**2n))});for(const [j,v] of best.changes)");
  // The AST counter tracks extrema directly; remove duplicate binary-string conversion on each legacy primitive.
  edit("function bits(v){const s=(v<0n?-v:v).toString(2).length;if(s>work.peak_operand_bits)work.peak_operand_bits=s}","function bits(v){}");
  edit("peak_operand_bits:0","peak_operand_bits:null");
  edit("q=solve(mat,y.slice(0,13).map(v=>R(v)));","q=(B.model(reads.length,false),solve(mat,y.slice(0,13).map(v=>R(v))));");
  edit('if(!q)return "integer_branch_excluded";B.model(reads.length,false);','if(!q)return "integer_branch_excluded";');

 }
 mod._compile(transform(src,base),file)}else old(mod,file)};return ()=>{Module._extensions[".js"]=old}}
function snapshot(){const rows={};for(const [k,b] of counters){const max=b.maxPositive>-b.minNegative?b.maxPositive:-b.minNegative;rows[k]={bigint:b.bigint,number:b.number,events:b.events,peak_bigint_bits:max===0n?0:max.toString(2).length}}return {schema:"m32-p0-source-arithmetic-v2",parser_version:acorn.version,coverage:"selected investigator mathematical modules, executed JS numeric operators and tagged rational/matrix calls; no V8 limb counts, native library internals, or scorer operations; Number control operations included; native BigInt conversions counted",site_inventory:inventory,by_module_phase:rows}}
module.exports={install,api,snapshot,transform};
