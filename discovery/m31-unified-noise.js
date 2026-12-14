"use strict";
function decode(chunks){
 const abc="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",out=[];
 if(chunks.length!==30)throw Error("noise chunk count");
 for(const s of chunks){if(s.length!==44480||! /^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error("invalid base64 noise chunk");const bytes=new Uint8Array(33360);let j=0;for(let i=0;i<s.length;i+=4){const v=(abc.indexOf(s[i])<<18)|(abc.indexOf(s[i+1])<<12)|((s[i+2]==="="?0:abc.indexOf(s[i+2]))<<6)|(s[i+3]==="="?0:abc.indexOf(s[i+3]));if(j<bytes.length)bytes[j++]=(v>>>16)&255;if(j<bytes.length)bytes[j++]=(v>>>8)&255;if(j<bytes.length)bytes[j++]=v&255;}if(j!==bytes.length)throw Error("noise byte count");const d=new DataView(bytes.buffer);for(let i=0;i<j;i+=8){const x=d.getFloat64(i,false);if(!Number.isFinite(x))throw Error("nonfinite noise");out.push(x);}}
 if(out.length!==125100)throw Error("noise draw count");return out;
}
function load(){const chunks=Array.from({length:30},(_,i)=>require("./unified-noise/gaussian-"+String(i).padStart(2,"0")+".json"));return decode(chunks);}
module.exports={load,decode};
