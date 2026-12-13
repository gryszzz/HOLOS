// HOLOS instrument interface and simulated RC backend. No live instrument access.
function build(){
const LIMITS=Object.freeze({maxV:.5,maxHz:2000,minHz:10,maxSeconds:.05,maxPorts:8,maxSamples:2000});
const EPS=1e-8;
function assert(x,msg){if(!x)throw Error(msg)}
const finite=Number.isFinite;
const clone=x=>JSON.parse(JSON.stringify(x));
function uniquePorts(ports,known){assert(Array.isArray(ports)&&ports.length>0&&new Set(ports).size===ports.length&&Array.from(ports).every(p=>typeof p==='string'&&known.includes(p)),"invalid ports")}
function validate(q,known){
 assert(q&&["pulse","ac","reference"].includes(q.kind),"unknown experiment");
 uniquePorts(q.read,known);
 if(q.kind==="reference"){assert(["dc","i","q"].includes(q.channel)&&[-.5,0,.5].includes(q.value),"invalid reference");return q.read.length}
 assert(Array.isArray(q.drives)&&q.drives.length>0&&Array.from(q.drives).every(d=>d&&typeof d==="object"),"missing drives");
 uniquePorts(q.drives.map(d=>d.port),known);
 assert(q.drives.every(d=>finite(d.v)&&Math.abs(d.v)<=LIMITS.maxV),"drive amplitude limit");
 if(q.kind==="ac"){assert(finite(q.hz)&&q.hz>=LIMITS.minHz&&q.hz<=LIMITS.maxHz,"frequency limit");return 2*q.read.length}
 assert(Array.isArray(q.times)&&q.times.length>0&&q.times.length<=LIMITS.maxSamples&&Array.from(q.times).every((t,i)=>finite(t)&&t>=0&&t<=LIMITS.maxSeconds&&(!i||t>q.times[i-1])),"invalid sample times");
 assert(q.drives.every(d=>finite(d.start)&&finite(d.stop)&&d.start>=0&&d.stop>d.start&&d.stop<=LIMITS.maxSeconds),"invalid pulse");
 return q.times.length*q.read.length;
}
function solve(A,b){let M=A.map((r,i)=>[...r,b[i]]),n=b.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;assert(Math.abs(M[p][i])>1e-14,"singular matrix");[M[i],M[p]]=[M[p],M[i]];let z=M[i][i];for(let k=i;k<=n;k++)M[i][k]/=z;for(let j=0;j<n;j++)if(j!==i){let f=M[j][i];for(let k=i;k<=n;k++)M[j][k]-=f*M[i][k]}}return M.map(r=>r[n])}
function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296}}
function fixture(seed,n=12,ports=Array.from({length:Math.min(4,n)},(_,i)=>Math.floor(i*n/Math.min(4,n)))){
 assert(Number.isSafeInteger(n)&&n>=1&&n<=128&&Array.isArray(ports)&&ports.length>0&&ports.length<=LIMITS.maxPorts&&new Set(ports).size===ports.length&&Array.from(ports).every(p=>Number.isInteger(p)&&p>=0&&p<n),"invalid fixture");
 const r=rng(seed),G=Array.from({length:n},()=>Array(n).fill(0)),C=Array.from({length:n},()=>100e-9*(.8+.4*r())),g=1/10000;
 const edge=(i,j,k)=>{G[i][i]+=k;G[j][j]+=k;G[i][j]-=k;G[j][i]-=k};
 for(let i=0;i<n;i++){G[i][i]+=1/100000;if(n>1)edge(i,(i+1)%n,(.6+.8*r())/10000)}
 if(n>4)for(let i=0;i<Math.floor(n/2);i++)edge(i,i+Math.floor(n/2),(.2+.2*r())/10000);
 for(let i of ports)G[i][i]+=g;
 return{G,C,g,ports,ids:ports.map((_,i)=>"P"+i)};
}
function ideal(w,q,dt=2e-6){
 let {G,C,g,ports,ids}=w,n=C.length,idx=p=>ports[ids.indexOf(p)];
 if(q.kind==="reference")return q.read.map(port=>({port,channel:q.channel,value:q.value}));
 if(q.kind==="ac"){
 let b=Array(2*n).fill(0);for(let d of q.drives)b[idx(d.port)]+=g*d.v;
 let A=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>{
 if(i<n&&j<n)return G[i][j];if(i>=n&&j>=n)return G[i-n][j-n];
 return i<n&&j===i+n?-2*Math.PI*q.hz*C[i]:i>=n&&j===i-n?2*Math.PI*q.hz*C[j]:0;}));
 let x=solve(A,b);return q.read.flatMap(port=>[{port,channel:"i",value:x[idx(port)]},{port,channel:"q",value:x[n+idx(port)]}]);
 }
 let x=Array(n).fill(0),t=0,out=[];
 // Integrate to every drive transition and sample; no step straddles a discontinuity.
 const boundaries=[...new Set([...q.times,...q.drives.flatMap(d=>[d.start,d.stop])])].sort((a,b)=>a-b);
 function advance(end){const steps=Math.ceil((end-t)/dt);if(!steps)return;let h=(end-t)/steps,mid=(t+end)/2,b=Array(n).fill(0);
 for(let d of q.drives)if(mid>=d.start&&mid<d.stop)b[idx(d.port)]+=g*d.v;
 const f=y=>y.map((v,i)=>(b[i]-G[i].reduce((s,z,j)=>s+z*y[j],0))/C[i]),add=(u,k,s)=>u.map((v,i)=>v+s*k[i]);
 for(let k=0;k<steps;k++){let a=f(x),b1=f(add(x,a,h/2)),c=f(add(x,b1,h/2)),d=f(add(x,c,h));x=x.map((v,i)=>v+h*(a[i]+2*b1[i]+2*c[i]+d[i])/6)}t=end;
 }
 for(let end of boundaries){if(end>q.times[q.times.length-1])break;advance(end);if(q.times.includes(end))for(let port of q.read)out.push({port,channel:"dc",time:end,value:x[idx(port)]})}
 return out;
}
function simulator(w,seed,{noise=2e-6}={}){
 let r=rng(seed),params={};for(let p of w.ids)for(let c of ["dc","i","q"])params[p+":"+c]={gain:.96+.08*r(),offset:.002*(2*r()-1)};
 return Object.freeze({kind:"simulation",ports:Object.freeze(w.ids.slice()),error:noise+EPS,acquire(q){validate(q,w.ids);return ideal(w,q).map(v=>{let p=params[v.port+":"+v.channel];return {...v,value:p.gain*v.value+p.offset+noise*(2*r()-1)}})}});
}
function session(backend,budget){
 assert(backend&&Array.isArray(backend.ports)&&backend.ports.length>0&&backend.ports.length<=LIMITS.maxPorts&&new Set(backend.ports).size===backend.ports.length&&Array.from(backend.ports).every(p=>typeof p==="string"&&p.length>0)&&finite(backend.error)&&backend.error>=0&&typeof backend.acquire==="function","invalid backend");
 assert(Number.isSafeInteger(budget)&&budget>0,"invalid budget");
 let used=0,ledger=[],cal=new Map(),closed=false;
 const ports=Object.freeze(backend.ports.slice()),error=backend.error,kind=backend.kind;
 function acquire(q){
 assert(!closed,"session closed");let cost=validate(q,ports);q=clone(q);assert(used+cost<=budget,"budget exceeded");used+=cost;
 let raw;try{raw=backend.acquire(clone(q));
 let expected=q.kind==="reference"?q.read.map(port=>({port,channel:q.channel})):q.kind==="ac"?q.read.flatMap(port=>[{port,channel:"i"},{port,channel:"q"}]):q.times.flatMap(time=>q.read.map(port=>({port,channel:"dc",time})));
 assert(Array.isArray(raw)&&raw.length===cost&&Array.from(raw).every((v,i)=>v&&finite(v.value)&&v.port===expected[i].port&&v.channel===expected[i].channel&&v.time===expected[i].time),"invalid instrument response");
 }catch(e){closed=true;ledger.push({request:q,cost,status:"failed",reason:String(e)});throw e}
 raw=clone(raw);ledger.push({request:q,cost,status:"ok",raw:clone(raw)});return raw;
 }
 function calibrate(){
 assert(!closed,"session closed");assert(budget-used>=6*ports.length,"insufficient calibration budget");cal.clear();try{
 for(let channel of ["dc","i","q"]){let a=acquire({kind:"reference",read:ports.slice(),channel,value:-.5}),b=acquire({kind:"reference",read:ports.slice(),channel,value:.5});for(let i=0;i<a.length;i++){let gain=b[i].value-a[i].value,offset=(a[i].value+b[i].value)/2,ge=2*error,oe=error;assert(gain-ge>0,"unresolved calibration gain");cal.set(a[i].port+":"+channel,{gain,offset,ge,oe})}}
 return [...cal.entries()].map(([channel,v])=>({channel,...v}));
 }catch(e){cal.clear();closed=true;throw e}
 }
 function corrected(q){
 assert(q.kind!=="reference","use calibrate");assert(q.read.every(p=>(q.kind==="ac"?["i","q"]:["dc"]).every(c=>cal.has(p+":"+c))),"calibration required");
 let raw=acquire(q),out=raw.map(v=>{let c=cal.get(v.port+":"+v.channel),z=v.value-c.offset,e=error+c.oe,vals=[(z-e)/(c.gain-c.ge),(z-e)/(c.gain+c.ge),(z+e)/(c.gain-c.ge),(z+e)/(c.gain+c.ge)];return {...v,raw:v.value,value:z/c.gain,lower:Math.min(...vals),upper:Math.max(...vals)}});ledger[ledger.length-1].corrected=clone(out);return out;
 }
 function verifyCalibration(){assert(!closed&&cal.size===3*ports.length,"calibration required");assert(budget-used>=9*ports.length,"insufficient verification budget");let checks=[];for(let channel of ["dc","i","q"])for(let value of [-.5,0,.5]){let raw=acquire({kind:"reference",read:ports.slice(),channel,value});for(let v of raw){let c=cal.get(v.port+":"+channel),pred=c.gain*value+c.offset,allowance=error+c.oe+Math.abs(value)*c.ge;checks.push({port:v.port,channel,value,residual:v.value-pred,allowance,passed:Math.abs(v.value-pred)<=allowance+1e-12})}}let passed=checks.every(x=>x.passed);if(!passed){cal.clear();closed=true}return {passed,checks}}
 return Object.freeze({ports,kind,calibrate,verifyCalibration,measure:corrected,remaining:()=>budget-used,record:()=>clone({schema:"holos.instrument.v1",backend:kind,budget,used,closed,calibration:[...cal],ledger}),close:()=>{closed=true}});
}
function sweep(s,frequencies,voltage=.25){assert(finite(voltage)&&voltage>0&&voltage<=LIMITS.maxV,"sweep voltage must be positive");let out=[];for(let hz of frequencies)for(let port of s.ports){let q={kind:"ac",hz,drives:[{port,v:voltage}],read:s.ports.slice()};let v=s.measure(q);out.push({q,transfer:v.map(z=>({...z,value:z.value/voltage,lower:z.lower/voltage,upper:z.upper/voltage}))})}return out}
function addIntervals(a,b){return [a.lower+b.lower,a.upper+b.upper]}
function overlap(a,b){return a[0]<=b[1]&&b[0]<=a[1]}
function run(){
 let results=[],coverage=0,total=0,checks=0,failed=0,solver=0;
 for(let seed=1;seed<=8;seed++){
 let w=fixture(48000+seed),s=session(simulator(w,58000+seed),1000),cal=s.calibrate(),frequencies=[10,30,100,300,1000,2000],sw=sweep(s,frequencies);
 function compare(q,rows){let truth=ideal(w,q);for(let i=0;i<truth.length;i++){total++;coverage+=+(truth[i].value>=rows[i].lower&&truth[i].value<=rows[i].upper)}}
 for(let row of sw)compare(row.q,row.transfer.map(z=>({...z,lower:z.lower*.25,upper:z.upper*.25})));
 let reciprocity=0,reciprocityTotal=0;for(let hz of frequencies){let a=sw.filter(x=>x.q.hz===hz);for(let i=0;i<s.ports.length;i++)for(let j=i+1;j<s.ports.length;j++)for(let k=0;k<2;k++){let x=a[i].transfer[2*j+k],y=a[j].transfer[2*i+k];reciprocityTotal++;reciprocity+=+overlap([x.lower,x.upper],[y.lower,y.upper])}}
 const times=[0,.0005,.001,.002,.003,.004,.006,.01],d1={port:"P0",v:.25,start:.0005,stop:.003},d2={port:"P2",v:-.2,start:.001,stop:.004},q1={kind:"pulse",drives:[d1],times,read:s.ports.slice()},q2={...q1,drives:[d2]},q3={...q1,drives:[d1,d2]};
 let a=s.measure(q1),b=s.measure(q2),frozen=a.map((v,i)=>addIntervals(v,b[i])),actual=s.measure(q3);
 for(let [q,v] of [[q1,a],[q2,b],[q3,actual]])compare(q,v);
 let superposition=actual.filter((v,i)=>overlap(frozen[i],[v.lower,v.upper])).length;
 let truth=ideal(w,q3),ref=ideal(w,q3,1e-6);for(let i=0;i<truth.length;i++)solver=Math.max(solver,Math.abs(truth[i].value-ref[i].value));
 results.push({seed,calibrationChannels:cal.length,reciprocity,reciprocityTotal,superposition,superpositionTotal:actual.length,used:s.record().used,example:seed===1?{sweep:sw,prediction:frozen,observed:actual,ledger:s.record()}:undefined});
 for(let f of [()=>s.measure({...q1,drives:[{...d1,v:1}]}),()=>s.measure({...q1,read:["unknown"]}),()=>s.measure({...q1,times:[.01,.001]}),()=>s.measure({...q1,times:[NaN]})]){checks++;try{f();failed++}catch(e){}}
 s.close();checks++;try{s.measure(q1);failed++}catch(e){}
 }
 // Independent analytic one-pole benchmark (the fixture generator has no edges when n=1).
 let w={G:[[.00011]],C:[1e-7],g:.0001,ports:[0],ids:["P0"]},q={kind:"ac",hz:100,drives:[{port:"P0",v:.25}],read:["P0"]},z=ideal(w,q),a=.00011,b=2*Math.PI*100*1e-7,v=.25*.0001,acError=Math.max(Math.abs(z[0].value-v*a/(a*a+b*b)),Math.abs(z[1].value+v*b/(a*a+b*b)));
 let p={kind:"pulse",drives:[{port:"P0",v:.25,start:0,stop:.005}],times:[.001,.003,.005,.007],read:["P0"]};
 let exact=p.times.map(t=>v/a*(1-Math.exp(-a*Math.min(t,.005)/1e-7))*Math.exp(-a*Math.max(0,t-.005)/1e-7)),pulseError=Math.max(...ideal(w,p).map((z,i)=>Math.abs(z.value-exact[i])));
 // budget and malformed transport tests.
 let bkd=simulator(fixture(999),1),low=session(bkd,1);checks++;try{low.calibrate();failed++}catch(e){}
 let broken=session({...bkd,acquire:()=>[]},100);checks++;try{broken.calibrate();failed++}catch(e){}assert(broken.record().closed,"failed backend not closed");
 assert(coverage===total&&failed===0&&acError<1e-12&&pulseError<1e-9&&solver<1e-8,"verification gate failed");
 assert(results.every(r=>r.reciprocity===r.reciprocityTotal&&r.superposition===r.superpositionTotal),"physical invariant check");
 return{worlds:results.length,coverage,total,checks,failed,solver,acError,pulseError,results};
}
return {LIMITS,validate,fixture,ideal,simulator,session,sweep,run};
}
const api=build();
module.exports=api;
if(require.main===module) console.log(JSON.stringify(api.run(),null,2));
