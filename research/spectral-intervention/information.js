"use strict";
const fs=require("node:fs");
function experiment(base){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const graphs=base.families[1].records.slice(2);assert(graphs.map(g=>g.id).join(",")==="chang_C8,chang_C3_C5","wrong graphs");
 const n=28,k=12,lambda=6,mu=4;
 function* subsets(n,r,s=0,a=[]){if(!r){yield a;return}for(let i=s;i<=n-r;i++)yield* subsets(n,r-1,i+1,[...a,i])}
 const pairs=n=>[...subsets(n,2)],binom=(n,r)=>{let v=1;for(let i=1;i<=r;i++)v=v*(n-i+1)/i;return v};
 function det(M){const a=M.map(r=>r.slice());let p=1n,sign=1n;for(let i=0;i<a.length-1;i++){let j=i;while(j<a.length&&!a[j][i])j++;if(j===a.length)return 0n;if(j!==i){[a[i],a[j]]=[a[j],a[i]];sign=-sign}const v=a[i][i];for(let j=i+1;j<a.length;j++){for(let l=i+1;l<a.length;l++){const t=a[j][l]*v-a[j][i]*a[i][l];assert(t%p===0n,"nonexact determinant");a[j][l]=t/p}a[j][i]=0n}p=v}return sign*a.at(-1).at(-1)}
 const cache=new Map(),P=pairs(6),inc=(h,key,c=1)=>h.set(key,(h.get(key)||0)+c),ordered=h=>[...h].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 function full(mask){if(cache.has(mask))return cache.get(mask);const A=Array.from({length:6},()=>Array(6).fill(0));P.forEach(([i,j],b)=>A[i][j]=A[j][i]=(mask>>b)&1);
 // Degree bound 12: exact evaluation signature at 13 distinct x>k.
 const key=Array.from({length:13},(_,i)=>i+13).map(x=>det(A.map((row,i)=>row.map((v,j)=>BigInt((i===j?(x-k)*(x-(lambda-mu)):0)+(x-k)*v+mu)))).toString()).join(",");
 cache.set(mask,key);return key}
 const records=graphs.map(g=>{const A=Array.from({length:n},()=>Array(n).fill(0));for(const [i,j] of g.edges)A[i][j]=A[j][i]=1;const hist={};const parentTriangles=n*k*lambda/6;
 for(const r of [6,7,8]){const E=new Map(),ET=new Map(),masks=new Map(),F=new Map(),P=pairs(r),T=[...subsets(r,3)];let count=0;
 for(const S of subsets(n,r)){let e=0,t=0,mask=0;for(let b=0;b<P.length;b++){const [i,j]=P[b],v=A[S[i]][S[j]];e+=v;if(r===6)mask|=v<<b}for(const [i,j,l] of T)t+=A[S[i]][S[j]]*A[S[i]][S[l]]*A[S[j]][S[l]];
 const edges=n*k/2-r*k+e,tri=parentTriangles-r*k*lambda/2+lambda*e-t;inc(E,String(edges));inc(ET,edges+"|"+tri);if(r===6)inc(masks,mask);count++}
 assert(count===binom(n,r),"subset count");
 if(r===6){assert(JSON.stringify(ordered(E))===JSON.stringify(g.decks[5].remaining_edge_histogram),"old edge histogram mismatch");for(const [mask,c] of masks)inc(F,full(mask),c)}
 hist[r]={count,edges:ordered(E),edge_triangle:ordered(ET),full_spectrum:r===6?ordered(F):null,distinct_label_masks:r===6?masks.size:null}
 }return {id:g.id,histograms:hist}});
 function metrics(a,b,total){
 const A=new Map(a),B=new Map(b),keys=[...new Set([...A.keys(),...B.keys()])].sort();let l1=0,bc=0,exclusiveA=0,exclusiveB=0;
 for(const key of keys){const p=A.get(key)||0,q=B.get(key)||0;l1+=Math.abs(p-q);bc+=Math.sqrt(p*q)/total;if(!q)exclusiveA+=p;if(!p)exclusiveB+=q}
 const tv=l1/(2*total),d=-Math.log(bc),target=.05;
 // Pe >= (1-sqrt(1-bc^(2N)))/2 and Pe <= bc^N/2.
 const lower=tv===0?null:Math.ceil(-Math.log(4*target*(1-target))/(2*d)),upper=tv===0?null:Math.ceil(-Math.log(2*target)/d);
 return {categories:keys.length,l1_count:l1,total_variation:tv,one_sample_bayes_error:(1-tv)/2,bhattacharyya:bc,bhattacharyya_distance:d,exclusive_counts:[exclusiveA,exclusiveB],target_error:target,necessary_samples_bound:lower,sufficient_samples_bound:upper,scope:"floating evaluation of standard analytic bounds from exact counts, not exact optimal sample count"}
 }
 const comparisons=[];
 for(const r of [6,7,8])for(const observable of ["edges","edge_triangle",...(r===6?["full_spectrum"]:[])]){const a=records[0].histograms[r],b=records[1].histograms[r];assert(a.count===b.count,"counts");for(const h of [a[observable],b[observable]])assert(h.reduce((s,x)=>s+x[1],0)===a.count,"histogram");comparisons.push({removed:r,observable,...metrics(a[observable],b[observable],a.count)})}
 // A common action cost is one reset and r removed vertices; count the additional readout separately.
 return {schema:"holos.spectral-information.v1",scope:"two known Chang graphs; independent uniform subsets on fresh copies, identities of removed vertices discarded; equal prior, exact noiseless readout; no adaptive or labelled-query claims",records,comparisons,full_mask_cache:cache.size}
}
if(require.main===module)console.log(JSON.stringify(experiment(JSON.parse(fs.readFileSync(__dirname+"/result.json","utf8"))),null,2));
module.exports={experiment};
