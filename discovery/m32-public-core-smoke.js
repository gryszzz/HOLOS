"use strict";
// Public fixture tests only. No hidden seed, confirmatory execution, or recovery performance claim.
const assert=require("node:assert/strict");
const m=require("./m32-public-core.js");
const {R,eq,str}=m;
const library=require("./m31-representation-policy.js").library();
function run(){
  const tests=[];
  function test(name,fn){fn();tests.push(name)}
  const seed="00".repeat(32), budget="STANDARD";
  const rationalId=library.findIndex(l=>l.family==="R"&&l.direction==="x"&&l.k===1&&l.base.every(x=>x===0));
  const polyId=library.findIndex(l=>l.family==="Q"&&l.base.every(x=>x===0));
  const q={kind:"g0",id:rationalId};
  const rr=m.candidate(q);
  const telemetry={method:"fixture",materializations:1,candidate_coordinate_evaluations:48,candidate_feasibility_checks:1,wall_time:0,peak_memory_bytes:0,budget_exhausted:false,hard_kill:false}; // synthetic fixture only, not measured resource use
  function fixture(label,draw,noise=()=>R(0)){const s=m.makeShape(label,draw);m.admit(s);return {...s,id:"fixture:"+label,budget,intercept:R(123,1000000),noise:m.grid.map(noise)}}
  function transcript(c){const o=m.oracle(c,"passive");for(const u of m.passive)o.query(u);return o.transcript()}
  function commit(c,log,scope="declared_class_observational_equivalence"){const fit=m.feasibility(c.represented,log.map(r=>({u:r.u,z:m.parse(r.z)})));assert(fit.ok);return {status:"COMMIT",scope,candidate:c.g,interval:[str(fit.lo),str(fit.hi)],intercept:str(fit.mid)}}
  function nextDraw(values){let i=0;return n=>{const x=values[i++];assert(Number.isInteger(x)&&x>=0&&x<n);return x}}
  test("exact rational operations and rounding",()=>{
    assert.deepEqual(str(R(-2,-4)),["1","2"]);assert(eq(m.add(R(1,3),R(1,6)),R(1,2)));
    assert.equal(m.round(R(3,2)),1n);assert.equal(m.round(R(-3,2)),-2n);
    for(const v of [-68719476736n,-1n,0n,1n,68719476736n])for(const e of [-1,1])for(const e0 of [-1,1])assert.equal(m.round(m.add(R(v),R(e-e0,10))),v);
    assert.throws(()=>R(1,0));
  });
  test("rational G0 identity and exact feasibility",()=>{
    assert.equal(m.polynomial(rr),null);assert.equal(m.g0id(rr),rationalId);assert(eq(m.evalF(rr,[4,0]),R(60,17)));
    const reads=[{u:[0,0],z:R(-1,10)},{u:[4,0],z:m.add(R(60,17),R(1,10))}];const fit=m.feasibility(rr,reads);assert(fit.ok&&eq(fit.lo,R(0))&&eq(fit.hi,R(0)));
    reads[1].z=m.add(reads[1].z,R(1,1000000));assert(!m.feasibility(rr,reads).ok);
  });
  test("fixed design and oracle restrictions",()=>{
    assert.equal(m.D.length,90);assert.equal(m.prefix.length,32);assert.equal(new Set(m.passive.map(String)).size,48);
    const c=fixture("G0",nextDraw([polyId]));const o=m.oracle(c,"passive");
    assert.throws(()=>o.query([8,8]));o.query(m.passive[0]);assert.throws(()=>o.query(m.passive[0]));
    for(const u of m.passive.slice(1))o.query(u);assert.throws(()=>o.query([8,8]));assert.equal(o.transcript().length,48);
  });
  test("admission, deterministic SHA-256 public samples, composition",()=>{
    const cases=["G0","SPARSE","BOUNDARY","LARGER","ALIAS"].map(l=>m.publicCase(seed,budget,l,0));
    const a=m.publicCase(seed,budget,"SPARSE",0),b=cases[1];assert.deepEqual(a.g,b.g);assert.deepEqual(a.noise,b.noise);assert.deepEqual(a.intercept,b.intercept);
    assert.equal(m.polynomial(b.f).size,6);assert.equal(m.g0id(b.f),null);
    const summary=m.manifest(cases);assert.deepEqual(summary.ALIAS.p_integer,["8039","9339"]);assert.deepEqual(summary.G0.p_integer,["6739","9339"]);assert.equal(summary.SPARSE.integer_polynomial,1);
    const wrong={...cases[0],label:"SPARSE"};assert.throws(()=>m.admit(wrong));
    assert.throws(()=>m.candidate({kind:"sparse",terms:[[0,1],[0,2]]}));assert.throws(()=>m.candidate({kind:"sparse",terms:[[0,3]]}));
  });
  test("alias symbolic exclusion and universal scope",()=>{
    for(const id of [polyId,rationalId]){
      const c=fixture("ALIAS",nextDraw([0,id,1]));assert(!m.member(c.f));assert(!m.identity(c.f,c.represented));
      for(const u of m.grid)assert(eq(m.evalF(c.f,u),m.evalF(c.represented,u)));
      assert(!eq(m.evalF(c.f,[9,0]),m.evalF(c.represented,[9,0])));
      const log=transcript(c),out=commit(c,log),res=m.score(c,"passive",out,log,telemetry);assert(res.correct_issued_commitment&&res.value_match&&res.intercept_interval_covers_truth);
      assert(m.score(c,"passive",{...out,scope:"global"},log,telemetry).incorrect_issued_commitment);
      assert(m.score(c,"passive",{status:"ABSTAIN"},log,telemetry).permissible_abstention);
      assert(!m.score(c,"passive",{status:"UNRESOLVED"},log,telemetry).permissible_abstention);
      assert.throws(()=>m.admit({...c,lambda:0}));
    }
  });
  test("certificate boundary with worst-case noise",()=>{
    for(const sign of [-1,1]){
      const c=fixture("BOUNDARY",nextDraw([0,polyId,sign===1?1:0,0]),([x,y])=>y===0&&x<8?R(-sign*((-1)**(15-(x+8))),10):R(0));
      const log=transcript(c),t=m.statistic(log.slice(0,16).map(r=>m.parse(r.z)));assert(eq(t,R(sign*16416768,1000)));assert(m.certificate(t));assert(!m.certificate(R(16384)));
      const out={status:"CERTIFIED_INADEQUATE",T:str(t),threshold:["16384","1"],witness_coordinates:m.prefix.slice(0,16)};
      const res=m.score(c,"passive",out,log,telemetry);assert(res.certificate_valid&&!res.missed_detectable_inadequacy);
      assert(m.score(c,"passive",{status:"UNRESOLVED"},log,telemetry).missed_detectable_inadequacy);
      assert(!m.score(c,"passive",{...out,T:["1","1"]},log,telemetry).certificate_valid);
    }
  });
  test("represented scoring and invalid execution records",()=>{
    const c=fixture("G0",nextDraw([rationalId])),log=transcript(c),out=commit(c,log);
    assert(m.score(c,"passive",out,log,telemetry).primary_recovery_success);
    assert(!m.score(c,"passive",out,log.slice(0,47),telemetry).primary_recovery_success);
    assert(!m.score(c,"passive",out,log,{...telemetry,candidate_coordinate_evaluations:1000001}).primary_recovery_success);
    assert(!m.score(c,"passive",out,log,{...telemetry,hard_kill:true}).primary_recovery_success);
    assert(m.score(c,"passive",{status:"CERTIFIED_INADEQUATE"},log,telemetry).false_inadequacy);
  });
  return {publicFixtureTests:tests.length,tests};
}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run};
