"use strict";
function generator(){
 // Ground truth declared by construction, before investigator runs. All positive parameters.
 // Two length scales and one transport coefficient; two rates fix their ratio, not absolute scale.
 const fixtures=[
 {id:"two-rates",exponents:[[-2,0,1],[0,-2,1]],truth:[1,2,5],ledger:[[1,1,2]]},
 {id:"two-rates-plus-length",exponents:[[-2,0,1],[0,-2,1],[1,0,0]],truth:[1,2,5],ledger:[]},
 {id:"coupled-product",exponents:[[1,2,-1],[0,1,1]],truth:[2,1,4],ledger:[[-3,1,-1]]},
 {id:"single-rate",exponents:[[-2,0,1]],truth:[2,3,6],ledger:[[1,0,2],[0,1,0]]}
 ];
 const packets=fixtures.map(f=>({id:f.id,parameters:["a","b","c"],exponents:f.exponents,logObservations:f.exponents.map(r=>r.reduce((s,v,i)=>s+v*f.truth[i],0))}));
 const ledger=fixtures.map(f=>({id:f.id,truthLog2:f.truth,basis:f.ledger,dimension:f.ledger.length,construction:"Positive monomial channel; full connected fiber is an affine space in log coordinates. Generator declares independent kernel directions and full rank by nonzero minor."}));
 return {packets,ledger};
}
module.exports={generator};
