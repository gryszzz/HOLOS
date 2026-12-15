"use strict";
// Physics-only floating-point reproducibility diagnostic. The exact mathematical archives are unaffected.
const fs=require("node:fs"),{analyze}=require("./control.js");
const previous=require("./ngc3198-control-result.json"),observed=analyze(require("./ngc3198-control.json"));
const diffs=[];function compare(a,b,path){
 if(typeof a!==typeof b){diffs.push({path,expected:a,actual:b,material:true});return}
 if(typeof a==="number"){if(Object.is(a,b))return;const scale=Math.max(Math.abs(a),Math.abs(b)),delta=Math.abs(a-b);
 // Numerical regression tolerances only; not measurement uncertainties or hypothesis tests.
 const relative=path.includes(".halo_parameters.")?1e-5:1e-6;
 diffs.push({path,expected:a,actual:b,absolute_difference:delta,relative_difference:scale?delta/scale:0,material:!Number.isFinite(a)||!Number.isFinite(b)||delta>relative*scale+1e-24});return}
 if(a===null||b===null||typeof a!=="object"){if(a!==b)diffs.push({path,expected:a,actual:b,material:true});return}
 if(Array.isArray(a)!==Array.isArray(b)||JSON.stringify(Object.keys(a))!==JSON.stringify(Object.keys(b))){diffs.push({path,material:true,reason:"structure"});return}
 for(const k of Object.keys(a))compare(a[k],b[k],path+"."+k)
}
compare(previous,observed,"result");
const report={scope:"Floating-point regression diagnostic only; original archive preserved; exact identity reported separately",node:process.version,byte_identical:JSON.stringify(previous)===JSON.stringify(observed),differences:diffs.length,material_differences:diffs.filter(x=>x.material).length,fields:diffs};
if(process.argv[2]){fs.mkdirSync(process.argv[2],{recursive:true});fs.writeFileSync(process.argv[2]+"/control-recomputed.json",JSON.stringify(observed,null,2)+"\n");fs.writeFileSync(process.argv[2]+"/control-replay-diagnostic.json",JSON.stringify(report,null,2)+"\n")}
console.log(JSON.stringify({byte_identical:report.byte_identical,differences:report.differences,material_differences:report.material_differences,first_differences:diffs.slice(0,8)},null,2));
if(report.material_differences)process.exitCode=1;
