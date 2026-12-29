// «Эльна Плаза» по фото 12.09.2013 (wm-3701202/3701203): арочный витраж над крыльцом и фронтон над ним.
// Локальные оси — как в blocks/elna-plaza.js: x вдоль фасада от СЗ угла, наружу = -z.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';
import {cream,graphite,reflection} from '../plaza-materials.js';

{const A=[-69.9,87.8],WU=[.5585,.8295],N=[.8295,-.5585];
 const W=(x,z)=>[A[0]+WU[0]*x-N[0]*z,A[1]+WU[1]*x-N[1]*z];
 const g=new THREE.Group();g.position.set(A[0],Math.max(...[[0,0],[9,0],[19,0],[-2,3],[9,3]].map(q=>H(...W(...q))))+.12,A[1]);g.rotation.y=Math.atan2(-WU[1],WU[0]);
 const X=9,EH=14.6;
 // контур с дугой сверху: от y0 до пяты ys, дуга до вершины yt
 const arch=(hw,y0,ys,yt)=>{const s=new THREE.Shape();s.moveTo(-hw,y0);s.lineTo(hw,y0);s.lineTo(hw,ys);s.quadraticCurveTo(hw*.55,yt,0,yt);s.quadraticCurveTo(-hw*.55,yt,-hw,ys);s.closePath();return s};
 const flat=(shape,mat,z,uvBox)=>{const ge=new THREE.ShapeGeometry(shape,16),p=ge.attributes.position,u=ge.attributes.uv;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);if(uvBox){const[hw,y0,y1]=uvBox;u.setXY(i,(x+hw)/(2*hw),(y-y0)/(y1-y0))}else u.setXY(i,x/2.4,y/2.4)}
   const o=new THREE.Mesh(ge,mat);o.position.set(X,0,z);o.rotation.y=Math.PI;o.receiveShadow=true;g.add(o)};
 const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(arch(2.7,EH+.3,EH+.95,EH+1.75),{depth:.24,bevelEnabled:false}),cream);
 {const u=gable.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2.4,u.getY(i)/2.4)}
 gable.position.set(X,0,-.05);gable.castShadow=true;g.add(gable);
 flat(arch(1.85,5,EH-.45,EH+1.05),graphite,-.06);
 // Верх тёмной облицовки арочный, но сам витраж на снимке прямоугольный.
 const t=canvasTex((c,w,h)=>{reflection(c,w,h,3701202,'sky');
   c.strokeStyle='#b7a57f';c.lineWidth=5;for(const x of[3,w/3,w*2/3,w-3]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=h-3;y>0;y-=(h-6)/8){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.strokeRect(2,2,w-4,h-4)},256,1024,true,false);
 const q=new THREE.Shape();q.moveTo(-1.3,5.2);q.lineTo(1.3,5.2);q.lineTo(1.3,EH-.25);q.lineTo(-1.3,EH-.25);q.closePath();
 flat(q,M('#ffffff',{map:t,roughness:.18,metalness:.18}),-.08,[1.3,5.2,EH-.25]);
 g.name='elna-plaza-arch';LM.add(g);
}
