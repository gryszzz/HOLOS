"use strict";
// Public-only exact arithmetic/generator/scoring core. No recovery algorithms or hidden runner.
function core(library, offaxis, digest) {
  const fail=m=>{throw Error(m)}, need=(v,m)=>{if(!v)fail(m)};
  const abs=x=>x<0n?-x:x, gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b]}return a};
  const R=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);need(d!==0n,"zero denominator");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]};
  const add=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), neg=a=>[-a[0],a[1]], sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>R(a[0]*b[0],a[1]*b[1]),div=(a,b)=>R(a[0]*b[1],a[1]*b[0]),cmp=(a,b)=>{const d=a[0]*b[1]-b[0]*a[1];return d<0n?-1:d>0n?1:0},eq=(a,b)=>cmp(a,b)===0, str=a=>a.map(String), parse=a=>{need(Array.isArray(a)&&a.length===2&&a.every(v=>typeof v==="string"&&/^-?(0|[1-9]\d*)$/.test(v)),"rational encoding");return R(...a)}, zero=R(0),one=R(1),eps=R(1,10);
  const floor=a=>a[0]>=0n?a[0]/a[1]:-((-a[0]+a[1]-1n)/a[1]);
  const round=a=>{let n=floor(a);return cmp(sub(a,R(n)),R(1,2))>0?n+1n:n};
  const A=[-2,-1,1,2],D=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j)D.push([i,j]);
  const grid=Array.from({length:17},(_,i)=>i-8).flatMap(x=>Array.from({length:17},(_,j)=>[x,j-8]));
  const prefix=[...Array.from({length:16},(_,i)=>[i-8,0]),...offaxis],passive=[...prefix,...[-7,-3,3,7].flatMap(x=>[-7,-3,3,7].map(y=>[x,y]))];
  const key=(i,j)=>`${i},${j}`, ij=k=>k.split(",").map(Number), pk=(x,y)=>String([x,y]);
  const term=(i,j,c)=>new Map(c[0]===0n?[]:[[key(i,j),c]]);
  const constant=c=>term(0,0,c),P1=constant(one),X=term(1,0,one),Y=term(0,1,one);
  function put(p,k,c){const a=add(p.get(k)||zero,c);if(a[0]===0n)p.delete(k);else p.set(k,a)}
  const plus=(a,b)=>{const p=new Map(a);for(const [k,c] of b)put(p,k,c);return p};
  const scale=(p,c)=>{const q=new Map();for(const [k,v] of p)put(q,k,mul(v,c));return q};
  const times=(a,b)=>{const p=new Map();for(const [ka,c] of a)for(const [kb,d] of b){const [i,j]=ij(ka),[k,l]=ij(kb);put(p,key(i+k,j+l),mul(c,d))}return p};
  const evalP=(p,[x,y])=>{let v=zero;for(const [k,c] of p){const [i,j]=ij(k);v=add(v,mul(c,R(BigInt(x)**BigInt(i)*BigInt(y)**BigInt(j))))}return v};
  const pair=p=>({n:p,d:P1}), evalF=(f,u)=>div(evalP(f.n,u),evalP(f.d,u));
  const plusF=(f,g)=>({n:plus(times(f.n,g.d),times(g.n,f.d)),d:times(f.d,g.d)});
  const identity=(f,g)=>plus(times(f.n,g.d),scale(times(g.n,f.d),R(-1))).size===0;
  const normalized=f=>plusF(f,pair(constant(neg(evalF(f,[0,0])))));
  function fromG0(l){const [a,b,c,d,e]=l.base;let q=new Map();for(const [i,j,k] of [[1,0,a],[0,1,b],[2,0,c],[1,1,d],[0,2,e]])put(q,key(i,j),R(k));if(l.family==="Q")return pair(q);const s={x:X,y:Y,sum:plus(X,Y),difference:plus(X,scale(Y,R(-1)))}[l.direction];need(s,"G0 direction");const s2=times(s,s),p=times(s,plus(s2,constant(R(-1))));if(l.family==="R")return plusF(pair(q),{n:scale(p,R(l.k)),d:plus(P1,s2)});return pair(plus(q,scale(l.family==="C"?p:times(p,plus(s2,constant(R(-4)))),R(l.k))))}
  need(library.length===9339,"G0 count");const laws=library.map(fromG0);
  // Exact equality implies equality at a filter coordinate; only survivors require symbolic cross products.
  const filter=[8,5], idx=new Map();for(let i=0;i<laws.length;i++){const k=str(evalF(laws[i],filter)).join("/");if(!idx.has(k))idx.set(k,[]);idx.get(k).push(i)}
  function g0id(f){for(const i of idx.get(str(evalF(f,filter)).join("/"))||[])if(identity(f,laws[i]))return i;return null}
  const leading=p=>[...p].sort((a,b)=>{const [i,j]=ij(a[0]),[k,l]=ij(b[0]);return k+l-i-j||k-i||l-j})[0];
  // Exact multivariate division with one divisor; if it divides, remainder is zero.
  function polynomial(f){let p=new Map(f.n),out=new Map();const [dk,dc]=leading(f.d),[di,dj]=ij(dk);while(p.size){const [k,c]=leading(p),[i,j]=ij(k);if(i<di||j<dj)return null;const t=term(i-di,j-dj,div(c,dc));out=plus(out,t);p=plus(p,scale(times(t,f.d),R(-1)))}return out}
  function sparse(f){const p=polynomial(f);if(p===null||p.size>6)return false;for(const [k,c] of p){const [i,j]=ij(k);if(i+j<1||i+j>12||c[1]!==1n||!A.includes(Number(c[0])))return false}return true}
  const member=f=>sparse(f)||g0id(f)!==null;
  function fromTerms(terms){need(Array.isArray(terms)&&terms.length<=6,"support cap");let p=new Map(),last=-1;for(const t of terms){need(Array.isArray(t)&&t.length===2&&Number.isInteger(t[0])&&t[0]>last&&t[0]<90&&A.includes(t[1]),"canonical sparse terms");last=t[0];const [i,j]=D[last];put(p,key(i,j),R(t[1]))}return pair(p)}
  function candidate(c){need(c&&typeof c==="object","candidate");if(c.kind==="g0"){need(Number.isInteger(c.id)&&c.id>=0&&c.id<laws.length,"G0 id");return laws[c.id]}need(c.kind==="sparse","candidate kind");return fromTerms(c.terms)}
  let vanish=P1;for(let x=-8;x<=8;x++)vanish=times(vanish,plus(X,constant(R(-x))));
  function interpolate(values){need(values.length===17,"interpolation count");let p=new Map();for(let j=0;j<17;j++){let b=P1,d=one;for(let k=0;k<17;k++)if(k!==j){b=times(b,plus(X,constant(R(8-k))));d=mul(d,R(j-k))}p=plus(p,scale(b,div(values[j],d)))}return p}
  const choose=(n,k)=>{let v=1n;for(let i=1;i<=k;i++)v=v*BigInt(n-i+1)/BigInt(i);return v},weights=Array.from({length:16},(_,j)=>BigInt((-1)**(15-j))*choose(15,j)*(1n+BigInt(j-8)**2n));
  function statistic(values){need(values.length===16,"T axis length");return values.reduce((s,v,i)=>add(s,mul(R(weights[i]),v)),zero)}
  const certificate=t=>cmp(R(abs(t[0]),t[1]),R(16384))>0;
  function feasibility(f,reads){need(reads.length>0,"empty observations");let lo=null,hi=null;for(const {u,z} of reads){const d=sub(z,evalF(f,u)),l=sub(d,eps),h=add(d,eps);if(lo===null||cmp(l,lo)>0)lo=l;if(hi===null||cmp(h,hi)<0)hi=h}return {ok:cmp(lo,hi)<=0,lo,hi,mid:div(add(lo,hi),R(2))}}
  const labels=["G0","SPARSE","BOUNDARY","LARGER","ALIAS"];
  function stream(seed,budget,label,index){need(/^[a-f0-9]{64}$/.test(seed)&&["HALF","STANDARD","DOUBLE"].includes(budget)&&labels.includes(label)&&Number.isSafeInteger(index)&&index>=0,"public RNG parameters");let counter=0;return n=>{need(Number.isSafeInteger(n)&&n>0,"uniform range");const k=BigInt(n),limit=((1n<<256n)/k)*k;for(;;){const h=digest(`HOLOS-M32-public-v1|${seed}|${budget}|${label}|${index}|${counter++}`);need(/^[0-9a-f]{64}$/.test(h),"digest");const v=BigInt("0x"+h);if(v<limit)return Number(v%k)}}}
  function makeShape(label,draw){const chooseG=()=>({kind:"g0",id:draw(laws.length)}),chooseS=()=>{const d=D.map((_,i)=>i);for(let i=0;i<6;i++){const j=i+draw(90-i);[d[i],d[j]]=[d[j],d[i]]}return {kind:"sparse",terms:d.slice(0,6).sort((a,b)=>a-b).map(i=>[i,A[draw(4)]])}};
    const g=label==="G0"?chooseG():label==="SPARSE"?chooseS():draw(2)===0?chooseG():chooseS();
    const represented=candidate(g);let f=represented,lambda=null,margin=null,sign=null;
    if(label==="ALIAS"){lambda=draw(2)?1:-1;f=plusF(f,pair(scale(vanish,R(lambda))))}
    if(label==="BOUNDARY"||label==="LARGER"){sign=draw(2)?1:-1;margin=(label==="BOUNDARY"?1001:1051)+draw(label==="BOUNDARY"?50:150);const a=R(BigInt(sign*margin),5000),p=interpolate(Array.from({length:17},(_,j)=>mul(a,R((-1)**(15-j)))));f=plusF(f,pair(plus(p,constant(neg(evalP(p,[0,0]))))))}
    return {label,g,represented,f,lambda,margin,sign}
  }
  function admit(s){need(labels.includes(s.label)&&eq(evalF(s.f,[0,0]),zero)&&member(s.represented),"shape admission");for(const u of grid){evalF(s.f,u);evalF(s.represented,u)}
    if(s.label==="SPARSE")need(sparse(s.f)&&polynomial(s.f).size===6&&g0id(s.f)===null,"unseen admission");
    if(s.label==="ALIAS"){need(s.lambda===1||s.lambda===-1,"alias lambda");need(identity(s.f,plusF(s.represented,pair(scale(vanish,R(s.lambda))))),"alias construction");need(!member(s.f),"alias outside C");for(const u of grid)need(eq(evalF(s.f,u),evalF(s.represented,u)),"alias equality")}
    if(s.label==="BOUNDARY"||s.label==="LARGER"){need(s.sign===1||s.sign===-1,"negative sign");need(Number.isInteger(s.margin)&&s.margin>=(s.label==="BOUNDARY"?1001:1051)&&s.margin<=(s.label==="BOUNDARY"?1050:1200),"negative margin");const p=interpolate(Array.from({length:17},(_,j)=>R(BigInt(s.sign*s.margin*((-1)**(15-j))),5000)));need(identity(s.f,plusF(s.represented,pair(plus(p,constant(neg(evalP(p,[0,0]))))))),"negative construction");const t=statistic(prefix.slice(0,16).map(u=>evalF(s.f,u)));need(eq(t,R(BigInt(s.sign*s.margin)*163840n,5000))&&cmp(R(abs(t[0]),t[1]),R(32768))>0,"negative T margin")}
    if(s.label==="G0"||s.label==="SPARSE")need(identity(s.f,s.represented),"positive identity");return true
  }
  function publicCase(seed,budget,label,index){const draw=stream(seed,budget,label,index),s=makeShape(label,draw);admit(s);const intercept=R(draw(2000001)-1000000,1000000),noise=grid.map(()=>R(draw(200001)-100000,1000000));return {...s,id:`${budget}:${label}:${index}`,budget,intercept,noise}}
  function kind(c){if(c.label==="BOUNDARY"||c.label==="LARGER")return "other";return polynomial(c.represented)===null?"rational":"integer_polynomial"}
  function manifest(cases){const out={};for(const l of labels){const group=cases.filter(c=>c.label===l),counts={integer_polynomial:0,rational:0,other:0};for(const c of group)counts[kind(c)]++;const p=l==="G0"?R(6739,9339):l==="ALIAS"?R(8039,9339):l==="SPARSE"?one:zero;out[l]={n:group.length,...counts,p_integer:str(p),count_minus_expected:str(sub(R(counts.integer_polynomial),mul(R(group.length),p))),fraction_minus_expected:group.length?str(sub(R(counts.integer_polynomial,group.length),p)):null}}return out}
  function raw(c,u){const i=(u[0]+8)*17+u[1]+8;return add(add(evalF(c.f,u),c.intercept),c.noise[i])}
  function oracle(c,mode){need(["passive","active"].includes(mode),"mode");const seen=new Set(),reads=[];return Object.freeze({query(u){need(Array.isArray(u)&&u.length===2&&u.every(x=>Number.isInteger(x)&&x>=-8&&x<=8),"coordinate");need(reads.length<48&&!seen.has(pk(...u)),"read cap/duplicate");const fixed=mode==="passive"?passive:prefix;if(reads.length<fixed.length)need(String(u)===String(fixed[reads.length]),"schedule");const z=str(raw(c,u));seen.add(pk(...u));reads.push({u:[...u],z});return [...z]},transcript(){return reads.map(r=>({u:[...r.u],z:[...r.z]}))}})}
  function score(c,mode,output,transcript,telemetry){let reads=[],validReads=true,cap=({HALF:500000,STANDARD:1000000,DOUBLE:2000000})[c.budget];try{const o=oracle(c,mode);for(const r of transcript){need(eq(parse(o.query(r.u)),parse(r.z)),"oracle mismatch");reads.push({u:r.u,z:parse(r.z)})}}catch(e){validReads=false}
    const status=output?.status,issued=status==="COMMIT",cert=status==="CERTIFIED_INADEQUATE",negative=c.label==="BOUNDARY"||c.label==="LARGER",positive=c.label==="G0"||c.label==="SPARSE",alias=c.label==="ALIAS";
    // Supervisor telemetry is supplied by the trusted runner, not the investigator. Enforcement is not implemented here.
    const tc=telemetry||{}, counts=["materializations","candidate_coordinate_evaluations","candidate_feasibility_checks"];
    const validTelemetry=counts.every(k=>Number.isSafeInteger(tc[k])&&tc[k]>=0&&tc[k]<=cap)&&typeof tc.wall_time==="number"&&Number.isFinite(tc.wall_time)&&tc.wall_time>=0&&tc.wall_time<=60&&Number.isSafeInteger(tc.peak_memory_bytes)&&tc.peak_memory_bytes>=0&&tc.peak_memory_bytes<=2147483648&&typeof tc.budget_exhausted==="boolean"&&tc.hard_kill===false;
    const complete=validReads&&reads.length===48&&validTelemetry;
    let inC=false,scope=issued&&output.scope==="declared_class_observational_equivalence",fit=null,valueMatch=null,symbolic=null,supportMatch=null,coefficientMatch=null,interceptMatch=null,coverage=null,validInterval=false,certificateValid=false;
    if(issued){try{const h=candidate(output.candidate);inC=member(h);fit=validReads&&reads.length?feasibility(h,reads):null;const ref=alias?c.represented:c.f;valueMatch=grid.every(u=>eq(evalF(h,u),evalF(ref,u)));symbolic=identity(h,ref);const p=polynomial(h),q=polynomial(ref);if(p!==null&&q!==null){supportMatch=p.size===q.size&&[...p.keys()].every(k=>q.has(k));coefficientMatch=supportMatch&&[...p].every(([k,v])=>eq(v,q.get(k)))}if(fit?.ok){const lo=parse(output.interval[0]),hi=parse(output.interval[1]),mid=parse(output.intercept);validInterval=eq(lo,fit.lo)&&eq(hi,fit.hi)&&eq(mid,fit.mid);interceptMatch=eq(mid,c.intercept);coverage=cmp(lo,c.intercept)<=0&&cmp(c.intercept,hi)<=0}}catch(e){validInterval=false}}
    if(cert&&complete){try{const t=statistic(reads.slice(0,16).map(r=>r.z));certificateValid=certificate(t)&&eq(parse(output.T),t)&&eq(parse(output.threshold),R(16384))&&JSON.stringify(output.witness_coordinates)===JSON.stringify(prefix.slice(0,16))}catch(e){certificateValid=false}}
    const correct=issued&&complete&&inC&&scope&&fit?.ok&&validInterval&&valueMatch&&!negative;
    return {case_id:c.id,stratum:c.label,observation_kind:kind(c),method:tc.method??null,acquisition_mode:mode,budget_condition:c.budget,output_status:["COMMIT","ABSTAIN","CERTIFIED_INADEQUATE","UNRESOLVED"].includes(status)?status:"UNRESOLVED",support_match:supportMatch,coefficient_match:coefficientMatch,value_match:valueMatch,symbolic_identity_match:symbolic,intercept_match:interceptMatch,intercept_interval_covers_truth:coverage,raw_feasibility:fit?.ok??null,candidate_in_C:issued?inC:null,valid_scope:issued?scope:null,certificate_valid:cert?certificateValid:null,primary_recovery_success:positive?!!correct:null,correct_issued_commitment:!!correct,incorrect_issued_commitment:issued&&!correct,permissible_abstention:alias&&status==="ABSTAIN"&&complete,false_inadequacy:cert&&!negative,missed_detectable_inadequacy:negative&&!certificateValid,unresolved_reason:complete?output?.reason??null:"invalid_or_incomplete_execution",budget_exhausted:tc.budget_exhausted??null,exhausted_counters:tc.exhausted_counters??[],reads:reads.length,materializations:tc.materializations??null,candidate_coordinate_evaluations:tc.candidate_coordinate_evaluations??null,candidate_feasibility_checks:tc.candidate_feasibility_checks??null,arithmetic_counters:tc.arithmetic_counters??null,wall_time:tc.wall_time??null,cpu_time:tc.cpu_time??null,peak_memory_bytes:tc.peak_memory_bytes??null,scorer_time:null}
  }
  return {R,add,sub,mul,div,cmp,eq,str,parse,round,eps,D,A,grid,prefix,passive,laws,candidate,evalF,identity,polynomial,sparse,g0id,member,statistic,certificate,feasibility,publicCase,manifest,oracle,score,admit,makeShape,kind,raw};
}
module.exports=core(require("./m31-representation-policy.js").library(),require("./m32-exact-kernel-witness.json").points,s=>require("node:crypto").createHash("sha256").update(s,"ascii").digest("hex"));
