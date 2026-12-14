"use strict";
function scorerTests(E,G,S,lib){
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++;};
 const meta={acquisition_mode:"passive",method:"fixture",budget_condition:"STANDARD"};
 const rows=c=>E.passive.map(u=>({u,z:E.serialize(c.rows.get(String(u)))}));
 function commit(c,candidate){const f=S.decode(candidate),rs=rows(c),fitted=E.feasibility(rs.map(r=>E.parse(r.z)),rs.map(r=>S.value(f,r.u)));return {status:"COMMIT",scope:"declared_class_observational_equivalence",candidate,interval:[E.serialize(fitted.lo),E.serialize(fitted.hi)],intercept:E.serialize(fitted.intercept||E.Z)};}
 for(const l of lib.filter(l=>l.id%97===0)){const f=S.decode({kind:"G0",id:l.id});check(S.identical(f,G.fromG0(l)),"independent symbolic construction");for(const u of [[0,0],[4,0],[8,-8]])check(E.eq(S.value(f,u),E.exactG0(l,u)),"independent numeric evaluation");}
 const rationalId=lib.find(l=>l.family==="R").id;
 const pos=G.makeFromDraw("G0",b=>b===9339?rationalId:Math.floor(b/2));const out=commit(pos,{kind:"G0",id:rationalId});
 let r=S.score(pos,rows(pos),out,meta);check(r.primary_recovery_success===true&&r.support_match===null&&r.intercept_interval_covers_truth,"rational recovery");
 r=S.score(pos,rows(pos),{...out,scope:"global"},meta);check(r.issued_commitment&&r.incorrect_issued_commitment&&!r.valid_scope,"global claim rejected");
 r=S.score(pos,rows(pos),{status:"COMMIT"},meta);check(r.issued_commitment&&r.incorrect_issued_commitment&&r.output_status==="UNRESOLVED","malformed issued commitment retained");
 r=S.score(pos,rows(pos),{...out,intercept:["1","1"]},meta);check(r.incorrect_issued_commitment,"incorrect interval midpoint");
 r=S.score(pos,rows(pos).slice(0,47),out,meta);check(!r.primary_recovery_success&&!r.trace_valid,"incomplete reads rejected");
 r=S.score(pos,rows(pos),out,{...meta,hard_failure:"timeout"});check(!r.primary_recovery_success&&r.unresolved_reason==="timeout","timeout retained");
 r=S.score(pos,rows(pos),{status:"ABSTAIN"},meta);check(r.unjustified_abstention&&!r.primary_recovery_success,"represented abstention");
 const alias=G.makeFromDraw("ALIAS",b=>b===2?0:b===9339?rationalId:Math.floor(b/2));
 r=S.score(alias,rows(alias),commit(alias,{kind:"G0",id:rationalId}),meta);check(r.correct_issued_commitment&&r.counterpart_identity_match&&!r.symbolic_identity_match&&r.primary_recovery_success===null,"rational alias scoped");
 r=S.score(alias,rows(alias),{status:"ABSTAIN"},meta);check(r.permissible_abstention&&!r.correct_issued_commitment,"alias abstention");
 const a=S.aggregate([r]);check(a.issued===0&&a.conditional_wrong_commitment===null,"undefined risk");
 let count=0;const sparse=G.makeFromDraw("SPARSE",b=>(count++*37+11)%b);
 const terms=sparse.nuisance.terms.map(([i,v])=>[i,Number(v)]);
 r=S.score(sparse,rows(sparse),commit(sparse,{kind:"SPARSE",terms}),meta);check(r.primary_recovery_success&&r.support_match&&r.coefficient_match,"six-term recovery");
 const wrong=terms.map(([i,v],j)=>[i,j===0?-v:v]);
 r=S.score(sparse,rows(sparse),commit(sparse,{kind:"SPARSE",terms:wrong}),meta);check(r.support_match&&!r.coefficient_match&&r.incorrect_issued_commitment,"signed coefficient distinction");
 for(const stratum of ["BOUNDARY","LARGER"]){const c=G.makeFromDraw(stratum,b=>b===2?0:Math.floor(b/2)),rs=rows(c),w=E.witness(rs.slice(0,16).map(v=>E.parse(v.z)));const o={status:"CERTIFIED_INADEQUATE",witness:{T:E.serialize(w.T),threshold:["16384","1"],coordinates:E.axis}};r=S.score(c,rs,o,meta);check(r.certificate_valid&&!r.missed_detectable_inadequacy,"valid certificate");r=S.score(c,rs,{...o,witness:{...o.witness,T:["0","1"]}},meta);check(!r.certificate_valid&&r.missed_detectable_inadequacy,"fabricated certificate");r=S.score(pos,rows(pos),o,meta);check(r.false_inadequacy&&!r.certificate_valid,"false positive certificate");}
 return n;
}
console.log("M3.2 scorer assertions passed: "+scorerTests(require("./m32-exact-foundation.js"),require("./m32-public-generator.js"),require("./m32-terminal-scorer.js"),require("./m31-representation-policy.js").library()));
