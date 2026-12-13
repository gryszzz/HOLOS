"use strict";
function surveyAudit(){
 const check=(x,m)=>{if(!x)throw Error(m)};
 const memo=new Map();
 function solve(n,f){if(n===6||f===9)return 0;const key=n+","+f;if(memo.has(key))return memo.get(key);const v=1+Math.max(solve(n+1,f),solve(n,f+1));memo.set(key,v);return v;}
 const optimum=solve(0,0),hist={};let patterns=0,mean=0,worst=0;
 function enumerate(seq,n,f){if(seq.length===15){patterns++;let a=0,b=0,reads=0;while(a<6&&b<9){if(seq[reads++])a++;else b++;}check(seq.slice(reads).every(x=>x===(a===6?0:1)),"unresolved last shell");hist[reads]=(hist[reads]||0)+1;mean+=reads;worst=Math.max(worst,reads);return;}if(n<6)enumerate([...seq,1],n+1,f);if(f<9)enumerate([...seq,0],n,f+1);}
 enumerate([],0,0);check(optimum===14&&worst===14&&patterns===5005,"survey optimum");
 return {schema:"holos.root-survey.v1",scope:"Root-only sequential distance reads, arbitrary unknown label permutation, known shell sizes six and nine; exact observations. No interleaving non-root measurements or scalar D calibration.",minimax:optimum,states:memo.size,assignments:patterns,depthHistogram:hist,meanUniformAssignment:Number((mean/patterns).toFixed(9)),lowerBound:"After 13 reads, an adversary can leave five near and eight far observed, so either of two unread handles can be the sixth near. All unread handles are exchangeable conditional on a root-only transcript. No deterministic policy can guarantee fewer than 14; both shells are necessarily observed by then, so scale also follows.",combinedUpperBound:optimum+5,checks:"passed"};
}
if(require.main===module)console.log(JSON.stringify(surveyAudit(),null,2));
module.exports={surveyAudit};
