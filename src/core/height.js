// Рельеф: высота H(x,z)
import {EL} from '../data/elevation.js';
import {lerp,smooth,toLL} from './geo.js';

/* ================= terrain ================= */
function cleanGrid(G,blur){const n=G.n,z=G.z.slice(),o=z.slice();
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ii=i+a,jj=j+b;if(ii>=0&&jj>=0&&ii<n&&jj<n)v.push(o[ii*n+jj])}v.sort((p,q)=>p-q);const med=v[v.length>>1];if(Math.abs(o[i*n+j]-med)>4)z[i*n+j]=med}
 for(let k=0;k<blur;k++){const s=z.slice();for(let i=0;i<n;i++)for(let j=0;j<n;j++){let sum=0,c=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ii=i+a,jj=j+b;if(ii>=0&&jj>=0&&ii<n&&jj<n){const w=a===0&&b===0?2:1;sum+=s[ii*n+jj]*w;c+=w}}z[i*n+j]=sum/c}}
 return{...G,z}}
const GW=cleanGrid(EL.wide,1),GF=cleanGrid(EL.fine,1);
function bil(G,lat,lon){const n=G.n;let fi=(lat-G.lat0)/G.dlat,fj=(lon-G.lon0)/G.dlon;fi=Math.max(0,Math.min(n-1.001,fi));fj=Math.max(0,Math.min(n-1.001,fj));const i=Math.floor(fi),j=Math.floor(fj),u=fi-i,v=fj-j;const z=G.z;return lerp(lerp(z[i*n+j],z[i*n+j+1],v),lerp(z[(i+1)*n+j],z[(i+1)*n+j+1],v),u)}
const REF=126.5;
function baseH(x,z){const[la,lo]=toLL(x,z);let h=bil(GW,la,lo);const G=GF;const ei=Math.min((la-G.lat0)/G.dlat,(G.lat0+(G.n-1)*G.dlat-la)/G.dlat),ej=Math.min((lo-G.lon0)/G.dlon,(G.lon0+(G.n-1)*G.dlon-lo)/G.dlon);const w=smooth(0,1.5,Math.min(ei,ej));if(w>0)h=lerp(h,bil(G,la,lo),w);return h-REF}
const hCache=new Map();
function H(x,z){const k=(Math.round(x*2))+'|'+(Math.round(z*2));const c=hCache.get(k);if(c!==undefined)return c;const h=baseH(x,z);if(hCache.size<400000)hCache.set(k,h);return h}

export {H,REF};
