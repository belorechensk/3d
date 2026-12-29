// Укладка разметки поверх асфальта
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {geoFrom} from '../core/draping.js';
import '../ui/labels.js'; // сначала дождаться (там await)

/* ---------- layMarkings: вся разметка кладётся на верх асфальта под ней с постоянным зазором ---------- */
{const GAP=.016,CELL=8,grid=new Map(),marks=[];
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const k=o.material.userData&&o.material.userData.lay;if(k==='m')marks.push(o);if(k!=='a')return;
  const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=q.attributes.position,v=new THREE.Vector3(),P=[];for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);P.push([v.x,v.y,v.z])}
  for(let i=0;i<P.length;i+=3){const t=[P[i],P[i+1],P[i+2]],xs=t.map(p=>p[0]),zs=t.map(p=>p[2]);for(let x=Math.floor(Math.min(...xs)/CELL);x<=Math.floor(Math.max(...xs)/CELL);x++)for(let z=Math.floor(Math.min(...zs)/CELL);z<=Math.floor(Math.max(...zs)/CELL);z++){const key=x+'|'+z;(grid.get(key)||grid.set(key,[]).get(key)).push(t)}}});
 const top=(x,z)=>{let h=-1e9;for(const[a,b,c]of grid.get(Math.floor(x/CELL)+'|'+Math.floor(z/CELL))||[]){const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,w=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;if(u>-1e-3&&w>-1e-3&&u+w<1.001)h=Math.max(h,u*a[1]+w*b[1]+(1-u-w)*c[1])}return h};
 const near=(x,z)=>{let h=top(x,z);if(h<-1e8)for(const[dx,dz]of[[.06,0],[-.06,0],[0,.06],[0,-.06]])h=Math.max(h,top(x+dx,z+dz));return h};
 for(const o of marks){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position.array,U=g.attributes.uv&&g.attributes.uv.array,pos=[],uvs=[];
  const stack=[];for(let i=0;i<P.length/3;i+=3)stack.push([0,1,2].map(k=>[P[(i+k)*3],P[(i+k)*3+1],P[(i+k)*3+2],U?U[(i+k)*2]:0,U?U[(i+k)*2+1]:0]));
  while(stack.length){const t=stack.pop();let n=0,m=0;for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],l=Math.hypot(a[0]-b[0],a[2]-b[2]);if(l>m){m=l;n=k}}
   if(m>1){const a=t[n],b=t[(n+1)%3],c=t[(n+2)%3],h=a.map((v,j)=>(v+b[j])/2);stack.push([a,h,c],[h,b,c]);continue}
   const hs=t.map(p=>{const h=near(p[0],p[2]);return h>-1e8&&Math.abs(h-p[1])<.4?h:null}),r=hs.findIndex(h=>h!==null);
   // край, свесившийся за асфальт, идёт на том же уровне над рельефом, что и соседняя вершина
   t.forEach((p,k)=>{const y=hs[k]!==null?hs[k]+GAP:r>=0?H(p[0],p[2])+hs[r]+GAP-H(t[r][0],t[r][2]):p[1];pos.push(p[0],y,p[2]);uvs.push(p[3],p[4])})}
  o.geometry=geoFrom(pos,U?uvs:null);
  // одного зазора издалека мало: у всех дорожных материалов одинаковый polygonOffset
  o.material.polygonOffsetFactor=-4;o.material.polygonOffsetUnits=-16}}
