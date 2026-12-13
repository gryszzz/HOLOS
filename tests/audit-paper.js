// Check relative repository links and render paper/README in headless Chromium.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=process.env.AUDIT_OUT||path.join(root,'audit-output');
const deps=process.env.AUDIT_DEPS;assert(deps,'Set AUDIT_DEPS to directory containing node_modules');
const md=require(path.join(deps,'node_modules','markdown-it'))({html:true});
const {chromium}=require(path.join(deps,'node_modules','playwright'));
const documents=['README.md','paper/manuscript.md','paper/literature-audit.md','paper/REPRODUCIBILITY.md','research/027-membership-contrast-crossport.md','research/028-type-composition.md','research/029-membership-mixed.md','research/030-limits-of-knowledge.md','docs/visuals/README.md'];
let links=0;const missing=[],external=new Set();
for(const doc of documents){
 const src=fs.readFileSync(path.join(root,doc),'utf8');
 for(const m of src.matchAll(/\]\(([^)\s]+)\)|(?:href|src)="([^"]+)"/g)){
  const href=m[1]||m[2];if(/^https?:/.test(href)){external.add(href);continue}
  if(href.startsWith('#')||href.startsWith('mailto:'))continue;
  links++;const local=path.resolve(root,path.dirname(doc),decodeURIComponent(href.split('#')[0]));if(!fs.existsSync(local))missing.push({doc,href});
 }
}
assert.deepEqual(missing,[],'missing local links');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const css='body{max-width:960px;margin:32px auto;padding:0 24px;font:17px/1.65 system-ui;color:#182332}img{max-width:100%;height:auto}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px}pre{overflow:auto}a{color:#165a92}';
 const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error('path');if(file.endsWith('.md')){res.setHeader('Content-Type','text/html;charset=utf-8');const rendered=md.render(fs.readFileSync(file,'utf8'));res.end('<!doctype html><meta charset="utf-8"><style>'+css+'</style>'+rendered)}else{if(file.endsWith('.svg'))res.setHeader('Content-Type','image/svg+xml');res.end(fs.readFileSync(file))}}catch{res.statusCode=404;res.end('not found')}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({headless:true});
 const checks=[];
 for(const doc of ['README.md','paper/manuscript.md']){
  const page=await browser.newPage({viewport:{width:1100,height:900}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+doc,{waitUntil:'load'});
  const images=await page.locator('img').evaluateAll(async imgs=>Promise.all(imgs.filter(i=>i.getAttribute('src')&&!/^https?:/.test(i.getAttribute('src'))).map(async i=>{try{await i.decode()}catch{}return{src:i.getAttribute('src'),loaded:i.naturalWidth>0,width:i.naturalWidth,height:i.naturalHeight}})));
  assert(images.length>0&&images.every(i=>i.loaded),JSON.stringify(images));
  await page.screenshot({path:path.join(out,doc.replaceAll('/','-')+'.png'),fullPage:true});await page.close();checks.push({doc,images});
 }
 fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify({localLinkCount:links,missing,externalLinksNotChecked:[...external],checks,scope:'Local Markdown render and image decoding; not live GitHub rendering or human visual review. External URLs and fragment anchors are not tested.'},null,2));
 console.log('PASS '+links+' relative links; local browser images decoded');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
