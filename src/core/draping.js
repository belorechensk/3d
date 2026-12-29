// Укладка многоугольников на рельеф
import {THREE} from './loader.js';
import {H} from './height.js';
import {mobile} from './geo.js';
import './renderer.js'; // сначала дождаться (там await)

/* ================= draping helpers ================= */
function subTri(a,b,c,out,maxE,depth=0){const ab=Math.hypot(a[0]-b[0],a[1]-b[1]),bc=Math.hypot(b[0]-c[0],b[1]-c[1]),ca=Math.hypot(c[0]-a[0],c[1]-a[1]);const m=Math.max(ab,bc,ca);if(m<=maxE||depth>7){out.push(a,b,c);return}
 if(m===ab){const p=[(a[0]+b[0])/2,(a[1]+b[1])/2];subTri(a,p,c,out,maxE,depth+1);subTri(p,b,c,out,maxE,depth+1)}else if(m===bc){const p=[(b[0]+c[0])/2,(b[1]+c[1])/2];subTri(a,b,p,out,maxE,depth+1);subTri(a,p,c,out,maxE,depth+1)}else{const p=[(c[0]+a[0])/2,(c[1]+a[1])/2];subTri(a,b,p,out,maxE,depth+1);subTri(p,b,c,out,maxE,depth+1)}}
/* на телефоне площади и газоны укладываются на рельеф сеткой в 1,6 раза крупнее: рельеф там и так грубее (TSEG 150) */
function polyTris(P,maxE){if(mobile)maxE*=1.6;const tr=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);const out=[];for(const t of tr){let a=P[t[0]],b=P[t[1]],c=P[t[2]];const ny=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);if(ny<0){const k=b;b=c;c=k}subTri(a,b,c,out,maxE)}return out}
function geoFrom(pos,uvs,cols){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uvs)g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));if(cols)g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();return g}
function drapedPoly(P,off,maxE,uvScale,out,rot=0){const T=polyTris(P,maxE);const c=Math.cos(rot),sn=Math.sin(rot);for(const p of T){out.p.push(p[0],H(p[0],p[1])+off,p[1]);out.u.push((p[0]*c+p[1]*sn)/uvScale,(-p[0]*sn+p[1]*c)/uvScale)}}
const mkB=()=>({p:[],u:[],c:[]});
function offsetLine(P,d){const o=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];const tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1;o.push([P[i][0]-tz/l*d,P[i][1]+tx/l*d])}return o}

export {geoFrom,offsetLine,drapedPoly,mkB,polyTris,subTri};
