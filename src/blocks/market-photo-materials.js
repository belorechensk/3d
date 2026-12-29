// Авторские процедурные материалы по внешним признакам открытых фото рынка 2013.
// Пиксели снимков не используются. Размеры повторения — в метрах.
import {THREE} from '../core/loader.js';
import {canvasTex} from '../core/textures.js';

const grain=(q,w,h,n,seed=17)=>{
 let s=seed;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<n;i++){q.fillStyle=r()<.5?'rgba(16,12,10,.055)':'rgba(255,255,255,.075)';q.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
};
const sheet=(base,roofTile=false)=>canvasTex((q,w,h)=>{
 const gr=q.createLinearGradient(0,0,w/4,0);
 gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.22,'rgba(255,255,255,.15)');
 gr.addColorStop(.53,'rgba(255,255,255,.035)');gr.addColorStop(.76,'rgba(0,0,0,.06)');gr.addColorStop(1,'rgba(0,0,0,.25)');
 q.fillStyle=base;q.fillRect(0,0,w,h);
 for(let i=0;i<4;i++){q.save();q.translate(i*w/4,0);q.fillStyle=gr;q.fillRect(0,0,w/4,h);q.restore()}
 if(roofTile)for(let y=0;y<h;y+=h/4){q.fillStyle='rgba(0,0,0,.22)';q.fillRect(0,y,w,2);q.fillStyle='rgba(255,255,255,.16)';q.fillRect(0,y+2,w,2)}
 grain(q,w,h,1400);
},128,128,true,true);
const siding=canvasTex((q,w,h)=>{
 q.fillStyle='#e5deca';q.fillRect(0,0,w,h);grain(q,w,h,2000);
 for(let y=0;y<h;y+=h/4){q.fillStyle='#a69c8b';q.fillRect(0,y,w,4);q.fillStyle='#f7f2e7';q.fillRect(0,y+4,w,4)}
},128,128,true,true);
const plaster=canvasTex((q,w,h)=>{q.fillStyle='#e6dcc0';q.fillRect(0,0,w,h);grain(q,w,h,2200)},128,128,true,true);
const stone=canvasTex((q,w,h)=>{
 q.fillStyle='#555557';q.fillRect(0,0,w,h);
 for(let j=-1;j<=8;j++)for(let i=-1;i<6;i++){
  const x=(i+(j%2)*.5)*w/5,y=j*h/8;
  q.fillStyle=['#626269','#4e5053','#747475','#5b5c5f'][((j+1)*7+i+10)%4];
  q.beginPath();q.moveTo(x+2,y+1);q.lineTo(x+w/5-2,y+3);q.lineTo(x+w/5-1,y+h/8-2);q.lineTo(x+4,y+h/8-1);q.closePath();q.fill()
 }grain(q,w,h,1700);
},128,128,true,true);
const pavers=canvasTex((q,w,h)=>{
 q.fillStyle='#a8a397';q.fillRect(0,0,w,h);
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  q.fillStyle=['#b5ad95','#b49c83','#ac7772','#aca895','#beac83','#b88076','#9d9b91','#b5a48d'][(i*3+j*5)%8];q.fillRect(i*w/8+1,j*h/8+1,w/8-2,h/8-2)
 }grain(q,w,h,1700);
},128,128,true,true);
const panes=Array.from({length:3},(_,i)=>canvasTex((q,w,h)=>{
 const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,['#879cad','#6b8499','#778b99'][i]);g.addColorStop(.38,'#536d7c');g.addColorStop(.52,'#4e5b63');g.addColorStop(1,'#29363d');q.fillStyle=g;q.fillRect(0,0,w,h);
 for(let k=0;k<11;k++){q.fillStyle=k%2?'rgba(220,219,202,.09)':'rgba(255,255,255,.06)';q.fillRect(k*w/11,0,w/26,h)}
 q.fillStyle='rgba(207,222,232,.13)';q.fillRect(0,h*.14,w,h*.08);q.fillRect(0,h*.61,w,h*.022);
},64,128,true,false));
const profile=sheet('#dddddd'),brownSheet=sheet('#76534c'),brownTile=sheet('#713b36',true),silverSheet=sheet('#9c9b94');
const greenFront=canvasTex((q,w,h)=>{
 q.fillStyle='#e0dcd0';q.fillRect(0,0,w,h);
 // Верхний пояс из тёмно-зелёного профлиста; витрины и их рамы видны выше маски в архивных кадрах.
 q.fillStyle='#31584a';q.fillRect(0,0,w,h*.31);
 for(let i=0;i<16;i++){q.fillStyle='rgba(0,0,0,.20)';q.fillRect(i*w/16,0,2,h*.31);q.fillStyle='rgba(255,255,255,.10)';q.fillRect(i*w/16+2,0,2,h*.31)}
 q.fillStyle='#657067';q.fillRect(0,h*.31,w,h*.037);
 const g=q.createLinearGradient(0,h*.35,0,h*.87);g.addColorStop(0,'#637271');g.addColorStop(.34,'#2e4143');g.addColorStop(1,'#29312f');
 q.fillStyle=g;q.fillRect(w*.035,h*.35,w*.93,h*.52);q.fillStyle='#c2c2b8';q.fillRect(w*.48,h*.35,w*.045,h*.52);q.fillRect(w*.035,h*.51,w*.93,h*.023);q.fillStyle='#929187';q.fillRect(0,h*.87,w,h*.13);
 grain(q,w,h,800);
},128,128,true,true);

// UV от реальной длины граней. Коробки используют вертикальную ось y для стен,
// для горизонтальных поверхностей — x/z. Стекло оставляет целую карту на каждом окне.
function boxMetric(g,su,sv){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){let u,v;if(Math.abs(n.getY(i))>.8){u=p.getX(i);v=p.getZ(i)}else if(Math.abs(n.getX(i))>.8){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}uv.setXY(i,u/su,v/sv)}
 return g;
}
function quadMetric(a,b,c,d,su,sv){const A=new THREE.Vector3(...a),u=new THREE.Vector3(...b).sub(A).normalize(),v=new THREE.Vector3(...d).sub(A);v.addScaledVector(u,-v.dot(u)).normalize();
 return [a,b,c,a,c,d].flatMap(p=>{const q=new THREE.Vector3(...p).sub(A);return[q.dot(u)/su,q.dot(v)/sv]});
}
export {siding,plaster,stone,pavers,panes,profile,brownSheet,brownTile,silverSheet,greenFront,boxMetric,quadMetric};
