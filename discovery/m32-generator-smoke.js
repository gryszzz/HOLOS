"use strict";
function generatorTests(E,G,lib){
 let checks=0;const check=(v,m)=>{if(!v)throw Error(m);checks++;};
 const {eq,Q,grid,axis,witness,exactG0,passive}=E;
 const ix=G.libraryIndex();check(ix.polynomials.size===6739&&ix.rationals.length===2600,"identity index");
 for(const law of lib.filter(l=>l.id%101===0)){const f=G.fromG0(law);for(const u of [[0,0],[4,0],[-3,2],[8,-8]])check(eq(G.value(f,u),exactG0(law,u)),"symbolic evaluator");}
 // Controlled draws, not a sampled pilot or a SHA-256 implementation test.
 for(const stratum of ["G0","SPARSE","BOUNDARY","LARGER","ALIAS"]){
  let n=0;const c=G.makeFromDraw(stratum,b=>((n++*37+11)%b));check(c.rows.size===289,"private grid");
  const oracle=G.makeOracle(c);check(Object.keys(oracle).join(",")==="query","query-only API");
  for(const u of passive)check(eq(E.parse(oracle.query(u)),c.rows.get(String(u))),"oracle agreement");
  let failed=false;try{oracle.query(grid.find(u=>!passive.some(v=>String(v)===String(u))));}catch{failed=true;}check(failed,"49th read rejected");
  if(stratum==="SPARSE")check(G.validSparse(c.truth)&&!G.isG0Polynomial(c.truth),"sparse admitted");
  if(stratum==="ALIAS"){check(!G.identity(c.truth,c.counterpart),"symbolic alias distinct");for(const u of grid)check(eq(G.value(c.truth,u),G.value(c.counterpart,u)),"alias grid equality");check(!eq(G.value(c.truth,[9,0]),G.value(c.counterpart,[9,0])),"off-grid alias");}
  if(stratum==="BOUNDARY"||stratum==="LARGER")check(witness(axis.map(u=>c.rows.get(String(u)))).certified,"certificate negative");
 }
 return checks;
}
const E=require("./m32-exact-foundation.js"),G=require("./m32-public-generator.js"),lib=require("./m31-representation-policy.js").library();
console.log("M3.2 generator fixture checks passed: "+generatorTests(E,G,lib));
// Verify deterministic public stream independently against node:crypto.
const assert=require("node:assert/strict"),{createHash}=require("node:crypto");
const seed="0".repeat(64),draw=G.stream(seed,"STANDARD","G0",0);
const expected=BigInt("0x"+createHash("sha256").update("HOLOS-M32-public-v1|"+seed+"|STANDARD|G0|0|0","ascii").digest("hex"))%256n;
assert.equal(draw(256),Number(expected));
console.log("SHA-256 public stream fixture passed");
