"use strict";
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const cp=require("node:child_process");
const manifest=require("./m3-deposit.json");
function validateManifest(m){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(/^[a-f0-9]{40}$/.test(m.sourceCommit),"Invalid source commit");
 assert(m.paths.length===9&&new Set(m.paths).size===9,"Invalid path allowlist");
 assert(m.paths.every(p=>p==="LICENSE"||/^discovery\/[a-zA-Z0-9.-]+$/.test(p)),"Invalid archive path");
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
 // Reproduce the pinned archives before packaging; no token in this step.
 cp.execFileSync(process.execPath,[path.join(evidenceDir,"discovery","verify-m3.js")],{stdio:"inherit"});
 fs.mkdirSync(out,{recursive:true});
 const zip=path.resolve(out,"holos-m3-evidence.zip");
 cp.execFileSync("git",["-C",evidenceDir,"archive","--format=zip","--output="+zip,sha,"--",...manifest.paths]);
 const item=fileInfo(zip);
 fs.writeFileSync(path.join(out,"SHA256SUMS"),item.sha256+"  "+item.name+"\n");
 fs.writeFileSync(path.join(out,"metadata.json"),JSON.stringify(manifest.metadata,null,2)+"\n");
 console.log("Verified pinned evidence; archive SHA-256: "+item.sha256);
}
async function upload(out){
 const token=process.env.ZENODO_ACCESS_TOKEN;
 if(!token)throw Error("ZENODO_ACCESS_TOKEN not configured");
 validateManifest(manifest);
 const files=["holos-m3-evidence.zip","SHA256SUMS","metadata.json"].map(n=>fileInfo(path.join(out,n)));
 if(files[1].bytes.toString()!==files[0].sha256+"  "+files[0].name+"\n")throw Error("Local checksum mismatch");
 if(JSON.stringify(JSON.parse(files[2].bytes.toString()))!==JSON.stringify(manifest.metadata))throw Error("Metadata mismatch");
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
