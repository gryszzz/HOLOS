"use strict";
// Terminal evaluator only: no recovery-method imports or feedback.
function terminalScorer(E,lib){
 const {Q,Z,ONE,EPS,add,sub,mul,div,cmp,eq,parse,serialize}=E;
 const scope="declared_class_observational_equivalence";
 const dictionary=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j)dictionary.push([i,j]);
 const grid=Array.from({length:17},(_,i)=>i-8).flatMap(x=>Array.from({length:17},(_,j)=>[x,j-8]));
 const axis=Array.from({length:16},(_,j)=>[j-8,0]);
 const prefix=[...axis,[2,-4],[-7,4],[8,5],[-1,2],[-3,4],[4,6],[-3,-6],[2,8],[-1,8],[8,6],[-8,-6],[2,7],[-8,-7],[6,-8],[4,-5],[6,1]];
 const passive=[...prefix,...[-7,-3,3,7].flatMap(x=>[-7,-3,3,7].map(y=>[x,y]))];
 const validCoord=u=>Array.isArray(u)&&u.length===2&&u.every(x=>Number.isInteger(x)&&x>=-8&&x<=8);
 const sameCoord=(a,b)=>validCoord(a)&&a[0]===b[0]&&a[1]===b[1];
 const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
 const only=(o,keys)=>object(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const fail=(v,msg)=>{if(!v)throw Error(msg);};
 const key=(x,y)=>x+","+y,exp=k=>k.split(",").map(Number),onePoly=()=>new Map([["0,0",ONE]]);
 function insert(p,k,v){const n=add(p.get(k)||Z,v);if(n[0]===0n)p.delete(k);else p.set(k,n);}
 function product(a,b){const p=new Map();for(const [k,v] of a)for(const [l,w] of b){const [i,j]=exp(k),[x,y]=exp(l);insert(p,key(i+x,j+y),mul(v,w));}return p;}
 function plus(a,b){const p=new Map(a);for(const [k,v] of b)insert(p,k,v);return p;}
 const scaled=(p,v)=>new Map([...p].map(([k,w])=>[k,mul(v,w)]).filter(([,w])=>w[0]!==0n));
 function polynomialValue(p,u){let s=Z;const [x,y]=u.map(BigInt);for(const [k,v] of p){const [i,j]=exp(k);s=add(s,mul(v,Q(x**BigInt(i)*y**BigInt(j))));}return s;}
 const value=(f,u)=>div(polynomialValue(f.n,u),polynomialValue(f.d,u));
 function identical(f,g){const a=product(f.n,g.d),b=product(g.n,f.d);return a.size===b.size&&[...a].every(([k,v])=>b.has(k)&&eq(v,b.get(k)));}
 function choose(n,k){let c=1n;for(let j=1;j<=k;j++)c=c*BigInt(n-j+1)/BigInt(j);return c;}
 function directionPower(direction,n){const [a,b]=({x:[1n,0n],y:[0n,1n],sum:[1n,1n],difference:[1n,-1n]})[direction];const p=new Map();for(let j=0;j<=n;j++)insert(p,key(n-j,j),Q(choose(n,j)*a**BigInt(n-j)*b**BigInt(j)));return p;}
 function decode(c){
  if(only(c,["kind","id"])&&c.kind==="G0"){
   fail(Number.isSafeInteger(c.id)&&c.id>=0&&c.id<lib.length&&lib[c.id].id===c.id,"invalid G0 ID");
   const l=lib[c.id],b=new Map();[[1,0],[0,1],[2,0],[1,1],[0,2]].forEach(([i,j],k)=>insert(b,key(i,j),Q(BigInt(l.base[k]))));
   if(l.family==="Q")return {n:b,d:onePoly()};
   const k=Q(BigInt(l.k)),s=directionPower(l.direction,1),v=plus(directionPower(l.direction,3),scaled(s,Q(-1n)));
   if(l.family==="C")return {n:plus(b,scaled(v,k)),d:onePoly()};
   if(l.family==="H"){const p=plus(plus(directionPower(l.direction,5),scaled(directionPower(l.direction,3),Q(-5n))),scaled(s,Q(4n)));return {n:plus(b,scaled(p,k)),d:onePoly()};}
   if(l.family==="R"){const d=plus(onePoly(),directionPower(l.direction,2));return {n:plus(product(b,d),scaled(v,k)),d};}
   throw Error("invalid G0 family");
  }
  if(only(c,["kind","terms"])&&c.kind==="SPARSE"){
   fail(Array.isArray(c.terms)&&c.terms.length<=6,"invalid support length");let prev=-1;const p=new Map();
   for(const t of c.terms){fail(Array.isArray(t)&&t.length===2,"invalid term");const [i,a]=t;fail(Number.isSafeInteger(i)&&i>prev&&i<90&&[-2,-1,1,2].includes(a),"invalid support or coefficient");prev=i;insert(p,key(...dictionary[i]),Q(BigInt(a)));}
   return {n:p,d:onePoly()};
  }
  throw Error("candidate is not an allowed identity encoding");
 }
 function poly(f){const d=f.d.size===1?f.d.get("0,0"):null;return d?scaled(f.n,div(ONE,d)):null;}
 function diagnostics(f,g){const p=poly(f),q=poly(g);if(!p||!q)return {support_match:null,coefficient_match:null};const support=p.size===q.size&&[...p.keys()].every(k=>q.has(k));return {support_match:support,coefficient_match:support&&[...p].every(([k,v])=>eq(v,q.get(k)))};}
 function traceCheck(c,rows,mode){if(!Array.isArray(rows)||rows.length!==48||!["active","passive"].includes(mode))return false;const seen=new Set();try{for(let i=0;i<48;i++){const row=rows[i];if(!only(row,["u","z"])||!validCoord(row.u)||seen.has(String(row.u)))return false;if(i<32&&!sameCoord(row.u,prefix[i]))return false;if(mode==="passive"&&!sameCoord(row.u,passive[i]))return false;const z=parse(row.z),truth=c.rows.get(String(row.u));if(!truth||!eq(z,truth))return false;seen.add(String(row.u));}return true;}catch{return false;}}
 function interval(cand,rows){const d=rows.map(r=>sub(parse(r.z),value(cand,r.u)));let lo=d[0],hi=d[0];for(const v of d){if(cmp(v,lo)>0)lo=v;if(cmp(v,hi)<0)hi=v;}return {lo:sub(lo,EPS),hi:add(hi,EPS)};}
 function statistic(rows){let T=Z;for(let j=0;j<16;j++){const x=BigInt(j-8),w=((15-j)%2?-1n:1n)*choose(15,j)*(1n+x*x);T=add(T,mul(Q(w),parse(rows[j].z)));}return T;}
 function score(c,rows,out,meta={}){
  const represented=["G0","SPARSE"].includes(c.stratum),negative=["BOUNDARY","LARGER"].includes(c.stratum),alias=c.stratum==="ALIAS";fail(represented||negative||alias,"invalid stratum");
  const trace_valid=traceCheck(c,rows,meta.acquisition_mode);
  const issued=object(out)&&out.status==="COMMIT",cert=object(out)&&out.status==="CERTIFIED_INADEQUATE";
  const abstain=object(out)&&out.status==="ABSTAIN",unresolved=object(out)&&out.status==="UNRESOLVED";
  const hard=meta.hard_failure!=null;
  const r={case_id:meta.case_id??null,stratum:c.stratum,observation_kind:c.observationKind,method:meta.method??null,acquisition_mode:meta.acquisition_mode??null,budget_condition:meta.budget_condition??null,output_status:"UNRESOLVED",declared_status:object(out)&&typeof out.status==="string"?out.status:null,
   support_match:null,coefficient_match:null,value_match:null,symbolic_identity_match:null,counterpart_identity_match:null,intercept_match:null,intercept_interval_covers_truth:null,raw_feasibility:null,candidate_in_C:null,valid_scope:null,certificate_valid:null,primary_recovery_success:represented?false:null,
   correct_issued_commitment:false,incorrect_issued_commitment:issued,issued_commitment:issued,permissible_abstention:false,unjustified_abstention:false,false_inadequacy:false,missed_detectable_inadequacy:negative,
   unresolved_reason:hard?String(meta.hard_failure):"malformed_output",trace_valid,budget_exhausted:!!meta.budget_exhausted,exhausted_counters:meta.exhausted_counters??[],reads:Array.isArray(rows)?rows.length:null,materializations:meta.materializations??null,candidate_coordinate_evaluations:meta.candidate_coordinate_evaluations??null,candidate_feasibility_checks:meta.candidate_feasibility_checks??null,arithmetic_counters:meta.arithmetic_counters??null,wall_time:meta.wall_time??null,cpu_time:meta.cpu_time??null,peak_memory_bytes:meta.peak_memory_bytes??null,scorer_time:null};
  if(hard||!trace_valid){r.unresolved_reason=hard?String(meta.hard_failure):"invalid_or_incomplete_acquisition";r.false_inadequacy=cert&&!negative;if(cert)r.certificate_valid=false;return r;}
  if(issued){
   r.valid_scope=out.scope===scope;r.candidate_in_C=false;r.raw_feasibility=false;
   try{
    const f=decode(out.candidate);r.candidate_in_C=true;
    const target=alias?c.counterpart:c.truth;
    Object.assign(r,diagnostics(f,target));
    r.symbolic_identity_match=identical(f,c.truth);r.counterpart_identity_match=alias?identical(f,c.counterpart):null;
    r.value_match=grid.every(u=>eq(value(f,u),value(c.truth,u)));
    const {lo,hi}=interval(f,rows);r.raw_feasibility=cmp(lo,hi)<=0;
    fail(only(out,["status","scope","candidate","interval","intercept"]),"malformed commitment");
    fail(Array.isArray(out.interval)&&out.interval.length===2,"missing interval");
    const a=parse(out.interval[0]),b=parse(out.interval[1]),mid=parse(out.intercept);
    const intervalValid=r.raw_feasibility&&eq(a,lo)&&eq(b,hi)&&eq(mid,div(add(lo,hi),Q(2n)));
    r.intercept_match=eq(mid,c.intercept);r.intercept_interval_covers_truth=cmp(a,c.intercept)<=0&&cmp(c.intercept,b)<=0;
    r.output_status="COMMIT";r.unresolved_reason=null;
    r.correct_issued_commitment=!negative&&r.valid_scope&&intervalValid&&r.value_match&&(alias?r.counterpart_identity_match:r.symbolic_identity_match)&&(c.stratum!=="SPARSE"||r.support_match&&r.coefficient_match);
    r.incorrect_issued_commitment=!r.correct_issued_commitment;
    if(represented)r.primary_recovery_success=r.correct_issued_commitment;
   }catch(e){r.unresolved_reason=String(e.message);}
   return r;
  }
  if(cert){
   r.certificate_valid=false;
   try{const w=out.witness;fail(only(out,["status","witness"])&&only(w,["T","threshold","coordinates"]),"malformed witness");fail(Array.isArray(w.coordinates)&&w.coordinates.length===16&&w.coordinates.every((u,j)=>sameCoord(u,axis[j])),"wrong witness coordinates");const T=statistic(rows);r.certificate_valid=eq(parse(w.T),T)&&eq(parse(w.threshold),Q(16384n))&&(cmp(T,Q(16384n))>0||cmp(T,Q(-16384n))<0);r.output_status="CERTIFIED_INADEQUATE";r.unresolved_reason=null;}catch(e){r.unresolved_reason=String(e.message);}
   r.false_inadequacy=!negative||!r.certificate_valid;
   r.missed_detectable_inadequacy=negative&&!r.certificate_valid;return r;
  }
  if(abstain&&only(out,["status"])){r.output_status="ABSTAIN";r.unresolved_reason=null;r.permissible_abstention=alias;r.unjustified_abstention=represented;return r;}
  if(unresolved&&only(out,["status","reason"])&&typeof out.reason==="string"&&out.reason.length){r.unresolved_reason=out.reason;return r;}
  return r;
 }
 function aggregate(records){const n=records.length,issued=records.filter(r=>r.issued_commitment).length,wrong=records.filter(r=>r.incorrect_issued_commitment).length;return {n,issued,wrong,conditional_wrong_commitment:issued?serialize(Q(BigInt(wrong),BigInt(issued))):null,represented:records.filter(r=>r.primary_recovery_success!==null).length,recovered:records.filter(r=>r.primary_recovery_success===true).length,permissible_abstentions:records.filter(r=>r.permissible_abstention).length,missed_detectable_inadequacy:records.filter(r=>r.missed_detectable_inadequacy).length};}
 return {score,aggregate,decode,value,identical};
}
module.exports=terminalScorer(require("./m32-exact-foundation.js"),require("./m31-representation-policy.js").library());
