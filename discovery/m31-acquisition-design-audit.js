"use strict";
function designAudit(z,pr,p){
 const alpha=1/120,round=x=>Number(x.toFixed(12));
 function cdf(n,k,p){let sum=0;for(let j=0;j<=k;j++){let log=0;for(let i=1;i<=j;i++)log+=Math.log(n-i+1)-Math.log(i);sum+=Math.exp(log+j*Math.log(p)+(n-j)*Math.log1p(-p));}return sum;}
 const calc=n=>{let k=-1;while(k+1<=n&&cdf(n,k+1,.05)<=alpha)k++;return {n,k,nullTail:round(cdf(n,k,.05)),nextTail:round(cdf(n,k+1,.05)),power:round(cdf(n,k,.014))};};
 const first=t=>{for(let n=1;n<=1000;n++){const a=calc(n);if(a.power>=t)return a;}throw Error("power search");};
 function fisher(a,b,c,d){const n=a+b+c+d,K=a+c,N=a+b;function choose(n,k){if(k<0||k>n)return 0;let z=1;for(let j=1;j<=k;j++)z*=(n-j+1)/j;return z;}const mass=x=>choose(N,x)*choose(n-N,K-x)/choose(n,K);let p=0,one=0;for(let x=0;x<=K;x++){if(mass(x)<=mass(a)+1e-14)p+=mass(x);if(x>=a)one+=mass(x);}return {twoSided:round(p),oneSided:round(one)};}
 const group=flag=>{const total={cases:0,represented:0,wrong:0,issued:0,weak:0,sinusoid:0,weakWrong:0,regimes:{}};for(const c of pr.cohorts.filter(x=>x.retrospective===flag)){const s=c.totals.base;total.cases+=c.N;total.represented+=s.represented;total.wrong+=s.wrong;total.issued+=s.issued;for(const [r,v] of Object.entries(c.byRegime)){total.regimes[r]=(total.regimes[r]||0)+v.base.cases;if(r==="weak"){total.weak+=v.base.cases;total.weakWrong+=v.base.wrong;}if(r==="sinusoid")total.sinusoid+=v.base.cases;}}return total;};
 const original=group(true),fresh=group(false),power={definition:"one-sided exact binomial lower tail at p0=.05, largest k with tail <=1/120; pass probability under p=.014; recompute k at each n; no approximation or continuity correction",alpha,points:[142,146,169,170,173,174,264,322,378].map(calc),first:[.8,.9,.95].map(first)};
 // Replay the original data for the fresh factorial false-rejection case only, using its frozen generator.
 const last=z.cohorts.find(x=>!x.old),bad=last.records.filter(x=>x.results["sixth_weak/2"].status==="rejection"&&!["sinusoid"].includes(x.regime));
 const falseRejectCases=[];
 let s=last.seed;const rng=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)+.5)/4294967296;},pick=a=>a[Math.floor(rng()*a.length)],err=()=>.22*(2*rng()-1);
 for(let i=0;i<last.N;i++){
  const regime=pick(["Q","C","R","H","weak","sinusoid","capped","S"]),base=[pick([-2,-1,0,1,2]),pick([-2,-1,0,1,2]),0,0,0];if(rng()<.5)base[pick([2,3,4])]=pick([-2,-1,1,2]);const dir=regime==="capped"?"y":pick(p.protocol.directions),kk=pick([-1,1]),q=2*rng()-1;
  const ref=Array.from({length:399},err),B=Math.max(...ref.map(Math.abs)),errors=Array.from({length:11},err);
  if(bad.some(x=>x.i===i)){const spread=Math.max(...errors)-Math.min(...errors);falseRejectCases.push({i,regime,bound:round(B),residualSpread:round(spread),twiceBound:round(2*B),exceedances:errors.filter(x=>Math.abs(x)>B).length,law:{base,dir,kk},intercept:round(q)});}
 }
 if(falseRejectCases.length!==1||falseRejectCases[0].residualSpread<=falseRejectCases[0].twiceBound)throw Error("false reject accounting");
 return {schema:"holos.m31.acquisition-design-audit.v1",power,cohorts:{original,fresh,conditionalErrorFisher:fisher(original.wrong,original.issued-original.wrong,fresh.wrong,fresh.issued-fresh.wrong),weakErrorFisher:fisher(original.weakWrong,original.weak-original.weakWrong,fresh.weakWrong,fresh.weak-fresh.weakWrong),freshTailAtFixed014:round(cdf(fresh.issued,fresh.wrong,.014)),scope:"Exploratory comparison; same generator distribution, reference noise, observation protocol, pseudorandom algorithm; independent seeds do not prove statistical independence or physical exchangeability. Observed error .014 used as fixed sensitivity point, not independently known population rate. No new inferential gate."},falseRejectCases};
}
function run(){return designAudit(require("./m31-acquisition-grammar-factorial-result.json"),require("./m31-representation-probe-result.json"),require("./m31-representation-policy.js"));}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,designAudit};
