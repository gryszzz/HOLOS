"use strict";
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const cp=require("node:child_process");
const manifest=require("./paper1-deposit.json");
function validateManifest(m){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(m.sourceCommit=== "d005006cd285ff57ccba069501bc4ea25d0dd029","Unexpected pinned source");
 assert(m.paths.length===42&&new Set(m.paths).size===m.paths.length,"Invalid allowlist");
 assert(m.paths.every(p=>p==="LICENSE"||p==="CITATION.cff"||/^(?:geometry|tests)\/[a-zA-Z0-9_.-]+\.js$/.test(p)||/^research\/results\/[a-zA-Z0-9_.-]+\.json$/.test(p)||/^research\/0(?:2[4-9]|30)-[a-zA-Z0-9_.-]+\.md$/.test(p)||/^paper\/figures\/[a-zA-Z0-9_.-]+\.svg$/.test(p)),"Invalid archive path");
 assert(m.metadata.upload_type==="dataset"&&m.metadata.creators.length===1&&m.metadata.creators[0].orcid==="0009-0000-5010-0219","Invalid metadata");
}
async function createDraft({metadata,files,request,onDraft}){
 const root="https://zenodo.org/api/deposit/depositions";
 const d=await request("POST",root,JSON.stringify({metadata}),"application/json");
 if(!Number.isSafeInteger(d.id)||d.id<=0||d.submitted!==false)throw Error("Invalid or non-draft deposition response");
 onDraft(d.id);
 const bucket=d.links?.bucket;
 if(typeof bucket!=="string"||!/^https:\/\/zenodo\.org\/api\/files\/[a-fA-F0-9-]{36}\/?$/.test(bucket))throw Error("Unexpected Zenodo bucket URL; draft retained");
 const prefix=bucket.replace(/\/$/,"");
 for(const f of files){
  if(!/^[a-zA-Z0-9._-]+$/.test(f.name))throw Error("Invalid file name");
  await request("PUT",prefix+"/"+f.name,f.bytes,"application/octet-stream");
 }
 const remote=await request("GET",root+"/"+d.id+"/files");
 if(!Array.isArray(remote)||remote.length!==files.length)throw Error("Remote file count mismatch; draft retained");
 for(const f of files){
  const item=remote.find(r=>r.filename===f.name);
  if(!item||item.filesize!==f.size||String(item.checksum).replace(/^md5:/,"")!==f.md5)throw Error("Remote file integrity mismatch; draft retained");
 }
 const final=await request("GET",root+"/"+d.id);
 if(final.submitted!==false||final.id!==d.id||final.metadata?.title!==metadata.title)throw Error("Draft verification failed");
 return {id:d.id,status:"unpublished",url:"https://zenodo.org/uploads/"+d.id,files:files.map(f=>({name:f.name,size:f.size,sha256:f.sha256}))};
}
function fileInfo(p){
 const bytes=fs.readFileSync(p);
 return {name:path.basename(p),bytes,size:bytes.length,md5:crypto.createHash("md5").update(bytes).digest("hex"),sha256:crypto.createHash("sha256").update(bytes).digest("hex")};
}
function prepare(evidenceDir,out){
 validateManifest(manifest);
 const sha=cp.execFileSync("git",["-C",evidenceDir,"rev-parse","HEAD"],{encoding:"utf8"}).trim();
 if(sha!==manifest.sourceCommit)throw Error("Evidence checkout mismatch");
 // Reproduce the exact extracted deposit content before providing credentials.
 fs.mkdirSync(out,{recursive:true});
 const zip=path.resolve(out,"holos-paper1-evidence.zip");
 cp.execFileSync("git",["-C",evidenceDir,"archive","--format=zip","--output="+zip,sha,"--",...manifest.paths]);
 const temp=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"holos-paper1-"));
 try{
  cp.execFileSync("unzip",["-q",zip,"-d",temp]);
  let log="Pinned source: "+sha+"\nNode.js: "+process.version+"\n";
  for(const args of [["tests/reproduce-paper.js"],["--test","tests/observability.test.js"]]){
   const run=cp.spawnSync(process.execPath,args,{cwd:temp,encoding:"utf8",timeout:720000,maxBuffer:32*1024*1024});
   if(run.error||run.status!==0)throw Error("Archive reproduction failed: "+args.join(" ")+"\n"+String(run.stderr||"").slice(-3000));
   log+="\n$ node "+args.join(" ")+"\n"+run.stdout;
   console.log("Passed: node "+args.join(" "));
  }
  fs.writeFileSync(path.join(out,"verification.txt"),log);
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
 fs.copyFileSync(path.join(__dirname,"paper1-archive-README.txt"),path.join(out,"README.txt"));
 fs.writeFileSync(path.join(out,"metadata.json"),JSON.stringify(manifest.metadata,null,2)+"\n");
 const names=["holos-paper1-evidence.zip","verification.txt","README.txt","metadata.json"];
 fs.writeFileSync(path.join(out,"SHA256SUMS"),names.map(n=>{const f=fileInfo(path.join(out,n));return f.sha256+"  "+f.name+"\n"}).join(""));
 console.log("Verified extracted archive and wrote SHA256SUMS.");
}
async function upload(out){
 const token=process.env.ZENODO_ACCESS_TOKEN;
 if(!token)throw Error("ZENODO_ACCESS_TOKEN not configured");
 validateManifest(manifest);
 const files=["holos-paper1-evidence.zip","verification.txt","README.txt","metadata.json","SHA256SUMS"].map(n=>fileInfo(path.join(out,n)));
 if(files.at(-1).bytes.toString()!==files.slice(0,-1).map(f=>f.sha256+"  "+f.name+"\n").join(""))throw Error("Local checksum mismatch");
 if(JSON.stringify(JSON.parse(files.find(f=>f.name==="metadata.json").bytes.toString()))!==JSON.stringify(manifest.metadata))throw Error("Metadata mismatch");
 const request=async(method,url,body,type)=>{
  const u=new URL(url);
  if(u.origin!=="https://zenodo.org"||u.search||u.hash||u.username||u.password||!/^(\/api\/deposit\/depositions(?:\/\d+(?:\/files)?)?|\/api\/files\/[a-fA-F0-9-]{36}\/[a-zA-Z0-9._-]+)$/.test(u.pathname))throw Error("Unexpected API URL");
  let response;
  try{response=await fetch(url,{method,headers:{Authorization:"Bearer "+token,"User-Agent":"HOLOS/0.1 (+https://github.com/gryszzz/HOLOS)",...(type?{"Content-Type":type}:{})},...(body!==undefined?{body}:{}),redirect:"error",signal:AbortSignal.timeout(60000)});}catch{throw Error("Zenodo request failed; inspect existing drafts before retry");}
  if(!response.ok)throw Error("Zenodo "+method+" HTTP "+response.status+"; inspect drafts before retry");
  try{return await response.json()}catch{throw Error("Unexpected Zenodo response; inspect drafts before retry")}
 };
 const result=await createDraft({metadata:manifest.metadata,files,request,onDraft:id=>console.log("Unpublished deposition ID: "+id+"; inspect https://zenodo.org/uploads/"+id+" before retrying")});
 console.log(JSON.stringify(result,null,2));
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,"## Zenodo draft created (not published)\n\n[Review draft "+result.id+"]("+result.url+")\n\nAll uploaded files matched Zenodo MD5 checksums. Review metadata, rights, authorship and scope before publishing in Zenodo.\n");
}
async function main(){
 const [mode,evidenceDir,out]=process.argv.slice(2);
 if(mode==="prepare"&&evidenceDir&&out)return prepare(evidenceDir,out);
 if(mode==="upload"&&evidenceDir&&!out)return upload(evidenceDir);
 throw Error("Usage: node publication/zenodo-draft.js prepare EVIDENCE OUT | upload OUT");
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={validateManifest,createDraft};
