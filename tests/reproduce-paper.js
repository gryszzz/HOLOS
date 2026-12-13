// Standalone CLI replay for the frozen manuscript scope; no model changes.
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const cases=[
 ['observability','observability-001'],['refinement','observability-refinement-001'],
 ['membership','membership-001'],['membership_contrast','membership-contrast-001'],
 ['membership_crossing','membership-crossing-001'],['membership_crossport','membership-crossport-001'],
 ['membership_crossport_audit','membership-crossport-audit-001'],['type_composition','type-composition-001'],
 ['membership_mixed','membership-mixed-001'],['membership_mixed_audit','membership-mixed-audit-001'],
 ['limits_of_knowledge','limits-001'],['multiscale_limits','limits-multiscale-001'],['multiscale_extended','limits-multiscale-extended-001']
];
function read(name){return JSON.parse(fs.readFileSync(path.join(root,'research/results',name+'.json'),'utf8'))}
function blob(name){const b=fs.readFileSync(path.join(root,'research/results',name+'.json'));return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}
function compare(a,b,p,stats){
 if(typeof b==='number'){assert(Number.isFinite(a),p+' finite');if(Number.isInteger(b))assert.equal(a,b,p);else{const d=Math.abs(a-b);assert(d<=1e-12,p+' numeric delta '+d);stats.maxDelta=Math.max(stats.maxDelta,d)}stats.numeric++;return}
 if(b===null||typeof b!=='object'){assert.equal(a,b,p);stats.exact++;return}
 if(Array.isArray(b)){assert(Array.isArray(a)&&a.length===b.length,p+' array shape');for(let i=0;i<b.length;i++)compare(a[i],b[i],p+'['+i+']',stats);return}
 assert(a&&typeof a==='object'&&!Array.isArray(a),p+' object');assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort(),p+' keys');
 for(const k of Object.keys(b))compare(a[k],b[k],p+'.'+k,stats);
}
const results=[];
for(const [module,archive] of cases){
 const run=spawnSync(process.execPath,[path.join(root,'geometry',module+'.js')],{cwd:root,encoding:'utf8',timeout:180000,maxBuffer:64*1024*1024});
 assert.ifError(run.error);assert.equal(run.status,0,module+' '+run.stderr);
 const actual=JSON.parse(run.stdout),expected=read(archive);
 // Explicit historical archive projections, not blanket ignoring fields.
 if(module==='observability'){
  const decay=read('observability-decay-001');
  const latest=actual.certificates;
  assert(latest.every(c=>c.signCheck.finiteSumExceedsTail&&c.hubCoupling.denominator==='8192'));
  const stats={numeric:0,exact:0,maxDelta:0};
  compare(latest.map(({hubCoupling,signCheck,...c})=>c),decay.certificates,'decay',stats);
  actual.certificates=latest.map(({decay,signCheck,hubCoupling,...c})=>c);
  delete actual.assumptions.observationLocality;
 }
 if(module==='membership_mixed_audit'){
  assert.equal(expected.sourceBlob,blob('membership-mixed-001'));
  for(const k of ['schema','source','sourceBlob','scope','optimalCoarsenedDepth','lowerBound','fullRationalAdaptiveOptimality'])delete expected[k];
 }
 if(module==='multiscale_limits'){assert.equal(expected.sourceBlob,blob('membership-contrast-001'));delete expected.sourceBlob}
 const stats={numeric:0,exact:0,maxDelta:0};
 compare(actual,expected,module,stats);
 results.push({module,archive,archiveBlob:blob(archive),...stats});
 console.log('PASS '+module+' '+JSON.stringify(stats));
}
console.log(JSON.stringify({runtime:process.version,cases:results,scope:'Standalone CLI replay; integer counts and rational strings exact, display floats tolerance 1e-12; two historical archive projections and source provenance handled explicitly.'},null,2));
