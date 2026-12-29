// «Эльна Плаза» по фото 12.09.2013 (wm-3701202/3701203): арочный витраж над крыльцом и фронтон над ним.
// Локальные оси — как в blocks/elna-plaza.js: x вдоль фасада от СЗ угла, наружу = -z.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';

{const A=[-69.9,87.8],WU=[.5585,.8295],N=[.8295,-.5585];
 const W=(x,z)=>[A[0]+WU[0]*x-N[0]*z,A[1]+WU[1]*x-N[1]*z];
 const g=new THREE.Group();g.position.set(A[0],Math.max(...[[0,0],[9,0],[19,0],[-2,3],[9,3]].map(q=>H(...W(...q))))+.12,A[1]);g.rotation.y=Math.atan2(-WU[1],WU[0]);
 const X=9,EH=14.6;
 // контур с дугой сверху: от y0 до пяты ys, дуга до вершины yt
 const arch=(hw,y0,ys,yt)=>{const s=new THREE.Shape();s.moveTo(-hw,y0);s.lineTo(hw,y0);s.lineTo(hw,ys);s.quadraticCurveTo(hw*.55,yt,0,yt);s.quadraticCurveTo(-hw*.55,yt,-hw,ys);s.closePath();return s};
 const flat=(shape,mat,z,uvBox)=>{const ge=new THREE.ShapeGeometry(shape,16);if(uvBox){const[hw,y0,y1]=uvBox,p=ge.attributes.position,u=ge.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+hw)/(2*hw),(p.getY(i)-y0)/(y1-y0))}
   const o=new THREE.Mesh(ge,mat);o.position.set(X,0,z);o.rotation.y=Math.PI;o.receiveShadow=true;g.add(o)};
 const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(arch(2.7,EH+.3,EH+.95,EH+1.75),{depth:.24,bevelEnabled:false}),M('#d6cbb0',{roughness:.85}));gable.position.set(X,0,-.05);gable.castShadow=true;g.add(gable);
 flat(arch(1.85,5,EH-.45,EH+1.05),M('#4f5a58',{roughness:.55}),-.06);
 const t=canvasTex((c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a9c6e0');gr.addColorStop(.55,'#7f9fb8');gr.addColorStop(1,'#3c4c44');c.fillStyle=gr;c.fillRect(0,0,w,h);
   c.fillStyle='rgba(70,100,50,.55)';for(const[x,y,r]of[[60,800,70],[130,850,90],[200,790,60],[95,900,80]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
   c.strokeStyle='#c2a96a';c.lineWidth=7;for(const x of[4,w/3,w*2/3,w-4]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=h-4;y>0;y-=h/8){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}},256,1024);
 flat(arch(1.3,5.2,EH-.9,EH+.35),M('#ffffff',{map:t,roughness:.15,metalness:.35}),-.08,[1.3,5.2,EH+.35]);
 LM.add(g);
}
