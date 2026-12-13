// REALITY 009: intervention hierarchy for cospectral hidden geometry.
function run(){
 const n=16, svals=[.1,.3,1,3,10], eps=[.001,.01,.1,1,3], names=["rook","shrikhande"];
 const coord=i=>[Math.floor(i/4),i%4];
 function adjacency(kind){return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{if(i===j)return 0;let [a,b]=coord(i),[c,d]=coord(j),x=(a-c+4)%4,y=(b-d+4)%4;return +(kind==="rook"?(a===c||b===d):((x===0&&(y===1||y===3))||(y===0&&(x===1||x===3))||(x===y&&(x===1||x===3))))}))}
 const As=names.map(adjacency);
 for(let A of As)for(let i=0;i<n;i++)for(let j=0;j<n;j++){let v=A[i].reduce((z,a,k)=>z+a*A[k][j],0);if(v!==(i===j?6:2)||A[i].reduce((a,b)=>a+b,0)!==6)throw Error("SRG identity")}
 // Two observable nodes coupled by unit conductance to every hidden vertex and each other.
 function matrix(A){let L=Array.from({length:18},()=>Array(18).fill(0));function edge(i,j){L[i][i]++;L[j][j]++;L[i][j]--;L[j][i]--}edge(0,1);for(let i=0;i<n;i++){edge(0,i+2);edge(1,i+2);for(let j=i+1;j<n;j++)if(A[i][j])edge(i+2,j+2)}return L}
 function inverse(A){let m=A.length,M=A.map((r,i)=>[...r,...Array.from({length:m},(_,j)=>+(i===j))]);for(let k=0;k<m;k++){let p=k;for(let i=k+1;i<m;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;[M[k],M[p]]=[M[p],M[k]];let z=M[k][k];if(Math.abs(z)<1e-14)throw Error("singular");for(let j=k;j<2*m;j++)M[k][j]/=z;for(let i=0;i<m;i++)if(i!==k){let v=M[i][k];for(let j=k;j<2*m;j++)M[i][j]-=v*M[k][j]}}return M.map(r=>r.slice(m))}
 const Ls=As.map(matrix),Gs=Ls.map(L=>svals.map(s=>inverse(L.map((r,i)=>r.map((v,j)=>v+(i===j?s:0))))));
 function subsets(k,start=0,p=[]){if(k===0)return [p];let a=[];for(let i=start;i<=n-k;i++)a.push(...subsets(k-1,i+1,p.concat(i)));return a}
 let directError=0;
 function response(k,T,e,f){let G=Gs[k][f],idx=T.map(i=>i+2),M=idx.map(i=>idx.map(j=>G[i][j])),R=inverse(M.map((r,i)=>r.map((v,j)=>v*e+(i===j?1:0))));let corr=0;for(let i=0;i<idx.length;i++)for(let j=0;j<idx.length;j++)corr+=G[0][idx[i]]*R[i][j]*G[idx[j]][0];return G[0][0]-e*corr}
 let base=0,diag=0,cross=0;for(let f=0;f<svals.length;f++){for(let i=0;i<2;i++)for(let j=0;j<2;j++)base=Math.max(base,Math.abs(Gs[0][f][i][j]-Gs[1][f][i][j]));for(let i=2;i<18;i++){diag=Math.max(diag,Math.abs(Gs[0][f][i][i]-Gs[1][f][i][i]));cross=Math.max(cross,Math.abs(Gs[0][f][0][i]-Gs[1][f][0][i]))}}
 // At fixed s=1 and damping 1, classify unlabeled subset response distributions.
 let distributions=[];
 for(let k=1;k<=4;k++){let Ts=subsets(k),arr=As.map((A,g)=>Ts.map(T=>({T,edges:T.reduce((z,i)=>z+T.filter(j=>j>i&&A[i][j]).length,0),v:response(g,T,1,2)})).sort((a,b)=>a.v-b.v));
 let maxSortedDiff=Math.max(...arr[0].map((a,i)=>Math.abs(a.v-arr[1][i].v)));
 let grouped=arr.map(a=>{let out=[];for(let b of a){let last=out.at(-1);if(last&&Math.abs(last.value-b.v)<1e-12)last.count++;else out.push({value:b.v,count:1,edges:b.edges,example:b.T})}return out});
 distributions.push({size:k,count:Ts.length,maxSortedDiff,groups:grouped});
 }
 // One common coordinate pair is adjacent in both, another differs. Full labelled pair scan at s=1.
 let pairTypes=As.map((A,k)=>{let a=subsets(2).map(T=>({edge:A[T[0]][T[1]],v:response(k,T,1,2)}));let yes=a.filter(x=>x.edge),no=a.filter(x=>!x.edge);return {adjacent:yes[0].v,nonadjacent:no[0].v,maxWithin:Math.max(...yes.map(x=>Math.abs(x.v-yes[0].v)),...no.map(x=>Math.abs(x.v-no[0].v)))}});
 const clique=[0,1,2,3]; // rook row. Shrikhande row is C4, not K4.
 let comparisons=eps.map(e=>({e,oneMax:Math.max(...svals.map((_,f)=>Math.abs(response(0,[0],e,f)-response(1,[0],e,f)))),fourMax:Math.max(...svals.map((_,f)=>Math.abs(response(0,clique,e,f)-response(1,clique,e,f))))}));
 for(let k=0;k<2;k++)for(let T of [[0],[0,1],[0,1,2],clique])for(let f=0;f<svals.length;f++)for(let e of eps){let A=Ls[k].map((r,i)=>r.map((v,j)=>v+(i===j?svals[f]+(T.includes(i-2)?e:0):0)));directError=Math.max(directError,Math.abs(inverse(A)[0][0]-response(k,T,e,f)))}
 // For exact paired templates, classify pair adjacency under unknown damping gain +/-2%, independent noise.
 // Calibration is measured single-node response under same gain; invert scalar rank-one formula.
 const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s+.5)/4294967296};
 let noiseTests=[];for(let reps of [1,4,16])for(let sd of [1e-7,1e-6,1e-5,1e-4]){let r=rng(5401),correct=0,uncal=0,total=0;function normal(){return Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r())}
 for(let k=0;k<2;k++)for(let T of subsets(2)){let truth=As[k][T[0]][T[1]],e=1+.04*(r()-.5),G=Gs[k][2],v=G[0][2],a=G[2][2],single=G[0][0]-response(k,[0],e,2)+sd*normal()/Math.sqrt(reps),est=Math.max(.5,Math.min(1.5,single/(v*v-single*a))),y=response(k,T,e,2)+sd*normal();let edgeT=[0,1],nonT=[0,6];if(!As[k][edgeT[0]][edgeT[1]]||As[k][nonT[0]][nonT[1]])throw Error('template labels');let pred=z=>+(Math.abs(y-response(k,edgeT,z,2))<Math.abs(y-response(k,nonT,z,2)));correct+=+(pred(est)===truth);uncal+=+(pred(1)===truth);total++}
 noiseTests.push({reps,sd,total,correct,uncalibratedCorrect:uncal})}
 if(base>1e-12||diag>1e-12||cross>1e-12||directError>1e-12||distributions.slice(0,3).some(d=>d.maxSortedDiff>1e-12)||distributions[3].maxSortedDiff<1e-7)throw Error("validation");
 return {names,nodes:18,hidden:16,observed:2,svals,eps,base,diag,cross,directError,distributions,pairTypes,comparisons,noiseTests};
}
console.log(JSON.stringify(run(),null,2));
