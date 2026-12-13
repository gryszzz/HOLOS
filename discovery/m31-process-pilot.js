"use strict";
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),cp=require("node:child_process"),crypto=require("node:crypto");
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
function run(){
 const audit=[],dir=fs.mkdtempSync(path.join(os.tmpdir(),"holos-m31-"));
 function child(file,input,options={}){
  const out=cp.execFileSync(process.execPath,[file],{input,encoding:"utf8",maxBuffer:32*1024*1024,timeout:30000,...options});
  return JSON.parse(out);
 }
 try{
  const b=child(path.join(__dirname,"m31-generator.js"));
  const ledger=JSON.stringify(b.truth),pub=JSON.stringify(b.publicCases);
  audit.push({stage:"generator_exited",publicHash:hash(pub),ledgerHash:hash(ledger)});
  // Copy only investigator source to an otherwise empty temporary working directory.
  // This is interface separation, not OS confinement; do not claim independent custody.
  const source=fs.readFileSync(path.join(__dirname,"m31-investigator.js"),"utf8"),entry=path.join(dir,"investigator.js");
  fs.writeFileSync(entry,source);
  audit.push({stage:"investigator_started",sourceHash:hash(source),inputHash:hash(pub),generatorRpcEndpoints:0});
  const outputs=child(entry,pub,{cwd:dir,env:{PATH:process.env.PATH||""}});
  audit.push({stage:"investigator_exited",outputHash:hash(JSON.stringify(outputs))});
  const result=child(path.join(__dirname,"m31-scorer.js"),JSON.stringify({publicCases:b.publicCases,truth:b.truth,outputs}));
  audit.push({stage:"scorer_exited",resultHash:hash(JSON.stringify(result))});
  // Reproducibility archive compares deterministic metrics, not environment-specific process data.
  return {result,audit};
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run};
