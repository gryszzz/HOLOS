"use strict";
function archiveDiff(actual,archived){
 const serialized=JSON.stringify(actual,null,2)+"\n",a=JSON.parse(serialized),b=JSON.parse(archived),differences=[];
 const has=(x,k)=>Object.prototype.hasOwnProperty.call(x,k),esc=k=>k.replace(/~/g,"~0").replace(/\//g,"~1");
 function walk(x,y,p){
  if(x===y)return;
  if(x!==null&&y!==null&&typeof x==="object"&&typeof y==="object"&&Array.isArray(x)===Array.isArray(y)){
   const keys=[...new Set([...Object.keys(x),...Object.keys(y)])].sort();
   for(const k of keys){const path=p+"/"+esc(k);if(!has(x,k)||!has(y,k))differences.push({path,kind:has(x,k)?"extra":"missing",...(has(x,k)?{actual:x[k]}:{expected:y[k]})});else walk(x[k],y[k],path);}
  }else differences.push({path:p,kind:typeof x==="number"&&typeof y==="number"?"numeric_value":"value_or_type",actual:x,expected:y});
 }
 walk(a,b,"");
 return {byteIdentical:serialized===archived,fieldDifferences:differences.length,formattingOnly:differences.length===0&&serialized!==archived,differences};
}
function strictArchiveDiff(label,actual,archived){
 const {differences,...summary}=archiveDiff(actual,archived);
 console.log("archive-diff "+label+" "+JSON.stringify(summary));
 for(const d of differences)console.log("archive-field "+label+" "+JSON.stringify(d));
 return summary.byteIdentical;
}
module.exports={archiveDiff,strictArchiveDiff};
