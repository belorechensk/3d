// Процедурные материалы торговых зданий на Мира. Источники Mapillary,
// цвета учитывают фильтр лобового стекла 2018; кадры 2021 приоритетны.
import {canvasTex} from '../core/textures.js';
import {THREE} from '../core/loader.js';
import {M,GM} from '../landmarks/common.js';
import {boxMetric,quadMetric,profile,panes} from './market-photo-materials.js';
import {plasterMap,blockMap,tileMap} from './square-photo-materials.js';

// Нейтральный цвет для металлической облицовки и профилированного фриза.
const panelMap=canvasTex((q,w,h)=>{
 q.fillStyle='#efeee8';q.fillRect(0,0,w,h);
 for(let i=0;i<2;i++){q.fillStyle='#c3c4c0';q.fillRect(i*w/2,0,2,h);q.fillStyle='#fbfbf8';q.fillRect(i*w/2+2,0,2,h)}
 for(let j=0;j<2;j++){q.fillStyle='#d4d4cf';q.fillRect(0,j*h/2,w,1)}
},128,128,true,true);
const horizontalRib=canvasTex((q,w,h)=>{
 for(let j=0;j<4;j++){const y=j*h/4,g=q.createLinearGradient(0,y,0,y+h/4);g.addColorStop(0,'#aeb1b5');g.addColorStop(.12,'#f4f4f2');g.addColorStop(.32,'#dedfdf');g.addColorStop(.74,'#d7d7d7');g.addColorStop(1,'#aeb1b5');q.fillStyle=g;q.fillRect(0,y,w,h/4)}
},64,128,true,true);
// Крупные прямоугольные кассеты с мелкими швами и условными точками крепежа.
const cassetteMap=canvasTex((q,w,h)=>{q.fillStyle='#e3e5e1';q.fillRect(0,0,w,h);
 const gr=q.createLinearGradient(0,0,w,h);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(30,40,40,.07)');q.fillStyle=gr;q.fillRect(0,0,w,h);
 q.fillStyle='#8c9795';q.fillRect(0,0,2,h);q.fillStyle='#f5f6f3';q.fillRect(2,0,2,h);
 for(const x of[9,w-9])for(const y of[12,h-12]){q.fillStyle='rgba(42,51,52,.38)';q.beginPath();q.arc(x,y,1.25,0,Math.PI*2);q.fill()}
},128,128,true,true);
const shopMap=canvasTex((q,w,h)=>{
 // Три условные стеклянные створки. Силуэты неба/ветвей рисуются заново, без изображения улицы.
 for(let i=0;i<3;i++){const x=i*w/3,ww=w/3,g=q.createLinearGradient(0,0,0,h);
  g.addColorStop(0,['#697c83','#6d818b','#566c77'][i]);g.addColorStop(.35,['#475b62','#40545e','#485a61'][i]);g.addColorStop(.72,'#303d42');g.addColorStop(1,'#293439');q.fillStyle=g;q.fillRect(x,0,ww,h);
  q.save();q.beginPath();q.rect(x,0,ww,h);q.clip();q.strokeStyle='rgba(14,25,27,.16)';q.lineWidth=1.2;
  for(let k=0;k<4;k++){let xx=x+ww*((k*11+i*3)%19)/19;q.beginPath();q.moveTo(xx,h*.91);q.lineTo(xx+ww*.16,h*.4);q.lineTo(xx-ww*.06,h*.17);q.moveTo(xx+ww*.12,h*.56);q.lineTo(xx+ww*.46,h*.32);q.stroke()}
  q.fillStyle='rgba(218,229,232,.09)';q.fillRect(x+ww*.22,h*.08,ww*.10,h*.83);q.fillRect(x,h*.19,ww,h*.04);q.restore();
 }
},192,128,true,true);
const shopNight=canvasTex((q,w,h)=>{q.fillStyle='#202020';q.fillRect(0,0,w,h);q.fillStyle='#a0a0a0';q.fillRect(w*.36,h*.08,w*.27,h*.78);q.fillStyle='#5c5c5c';q.fillRect(w*.71,h*.08,w*.25,h*.3)},96,64,true,true);
const brickworkMap=canvasTex((q,w,h)=>{
 q.fillStyle='#a5a29d';q.fillRect(0,0,w,h);const bw=w/8,bh=h/24;
 for(let r=0;r<24;r++)for(let i=-1;i<8;i++){
  const x=(i+(r%2)*.5)*bw,y=r*bh;
  q.fillStyle=['#ddd8d1','#d2cdc5','#e5e0d9','#cac4bc'][((r*3+i+12)%4+4)%4];q.fillRect(x+1,y+.7,bw-2,bh-1.4);
  q.fillStyle='rgba(255,255,255,.12)';q.fillRect(x+1,y+.7,bw-2,.7)
 }
},128,128,true,true);
// Мелкая горизонтальная разрезка мансардного покрытия, без копирования фото.
const mansardMap=canvasTex((q,w,h)=>{
 q.fillStyle='#dedbd5';q.fillRect(0,0,w,h);
 for(let j=0;j<5;j++){const y=j*h/5,gr=q.createLinearGradient(0,y,0,y+h/5);
  gr.addColorStop(0,'#959692');gr.addColorStop(.10,'#e7e5e0');gr.addColorStop(.35,'#e0ded9');gr.addColorStop(1,'#c5c3bf');q.fillStyle=gr;q.fillRect(0,y,w,h/5);
  for(let i=-1;i<5;i++){const x=(i+(j%2)*.5)*w/4;q.fillStyle='rgba(65,64,62,.22)';q.fillRect(x,y+2,1,h/5-3)}
 }
},128,128,true,true);
const metric=(name,color,map,scale,opts={})=>{const m=M(color,{map,roughness:.82,side:THREE.DoubleSide,...opts});m.name=name;m.userData.metric=scale;return m};
const pane=(name,k=0,night=true)=>{const m=night?GM('#fff','#ffd9a0',.22):M('#fff',{roughness:.3});m.name=name;m.map=panes[k%3];if(night)m.emissiveMap=m.map;m.roughness=.28;m.metalness=.16;return m};
const facadePanel=(name,color)=>metric(name,color,panelMap,[2,2],{roughness:.68});
const wallMat=(name,color)=>metric(name,color,plasterMap,[1.4,1.4]);
const brickMat=(name,color)=>metric(name,color,blockMap,[1.5,.9]);
const brickwork=(name,color)=>metric(name,color,brickworkMap,[2,1.8],{roughness:.92,bumpMap:brickworkMap,bumpScale:.006});
const tiled=(name,color)=>metric(name,color,tileMap,[1.6,1.6],{roughness:.92});
const cassette=(name,color,step=1.15,h=1.1)=>{const m=metric(name,color,cassetteMap,[step,h],{roughness:.66,metalness:.12});m.userData.singleHeight=true;return m};
const shopGlass=(name,step=.9,h=4.2)=>{const m=GM('#fff','#ffd9a0',.22);m.name=name;m.map=shopMap;m.emissiveMap=shopNight;m.roughness=.25;m.metalness=.15;m.userData.metric=[step*3,h];m.userData.singleHeight=true;return m};
const mansard=(name,color)=>metric(name,color,mansardMap,[1.25,1.5],{roughness:.63,metalness:.12});
const sheetMat=(name,color,horizontal=false)=>metric(name,color,horizontal?horizontalRib:profile,horizontal?[1,.88]:[.88,1],{roughness:.66,metalness:.12});
const boxGeo=(w,h,d,m)=>{const g=new THREE.BoxGeometry(w,h,d);if(m.userData.metric)boxMetric(g,...m.userData.metric);if(m.userData.singleHeight){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++)if(Math.abs(n.getY(i))<.5)uv.setY(i,p.getY(i)/h+.5)}return g};
const planeGeo=(w,h,m)=>{const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;if(m.userData.metric)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/m.userData.metric[0],uv.getY(i)*h/m.userData.metric[1]);return g};

// UV по реальным размерам плоскости, в том числе скатов и треугольных фронтонов.
// Общие вершины разных граней должны иметь независимые UV.
const metricGeometry=(geometry,m)=>{
 if(!m.userData.metric)return geometry;
 const g=geometry.index?geometry.toNonIndexed():geometry,p=g.attributes.position,uv=[];
 const [su,sv]=m.userData.metric;
 for(let i=0;i<p.count;i+=3){
  const a=new THREE.Vector3().fromBufferAttribute(p,i),b=new THREE.Vector3().fromBufferAttribute(p,i+1),c=new THREE.Vector3().fromBufferAttribute(p,i+2);
  const n=new THREE.Vector3().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();
  const u=new THREE.Vector3(n.z,0,-n.x);
  if(u.lengthSq()<1e-8)u.set(1,0,0);else u.normalize();
  if(u.x<-.0001||(Math.abs(u.x)<.0001&&u.z<0))u.negate();
  const v=new THREE.Vector3().crossVectors(n,u).normalize();
  if(v.lengthSq()<1e-8)v.set(0,0,1);
  if(v.y<-.0001||(Math.abs(v.y)<.0001&&v.z<0))v.negate();
  for(const q of[a,b,c])uv.push(q.dot(u)/su,q.dot(v)/sv);
 }
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g;
};
const polygonGeo=(p,m)=>{
 const v=[],uv=[];for(let i=1;i<p.length-1;i++)for(const q of[p[0],p[i],p[i+1]]){v.push(...q);uv.push(q[0]/3,(q[1]+q[2])/3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return metricGeometry(g,m);
};

// Делит уже существующий треугольный vertex-color batch по отделке. Координаты
// и нормали остаются прежними, новые карты общие; не плодим меш на каждое окно.
const skinBatches=(B,select,materials,name)=>{
 const c=new THREE.Color(),sets=new Map();
 for(const [k,m] of Object.entries(materials)){m.vertexColors=k!=='glass';m.side=THREE.DoubleSide;sets.set(k,{p:[],n:[],c:[]})}
 for(let i=0;i<B.p.length;i+=9){
  c.setRGB(B.c[i],B.c[i+1],B.c[i+2]);
  const k=select('#'+c.getHexString(),B.p.slice(i,i+9))||'plain',S=sets.get(k);
  S.p.push(...B.p.slice(i,i+9));S.n.push(...B.n.slice(i,i+9));S.c.push(...B.c.slice(i,i+9));
 }
 return [...sets].flatMap(([k,S])=>{
  if(!S.p.length)return [];
  let g=new THREE.BufferGeometry();const m=materials[k];g.setAttribute('position',new THREE.Float32BufferAttribute(S.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(S.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(S.c,3));
  if(m.userData.metric)g=metricGeometry(g,m);
  if(k==='glass'){
   const uv=[];
   for(let i=0;i<S.p.length;i+=9){
    let ux=S.n[i+2],uz=-S.n[i],l=Math.hypot(ux,uz);
    if(l<1e-6){ux=1;uz=0;l=1}ux/=l;uz/=l;if(ux<-.0001||(Math.abs(ux)<.0001&&uz<0)){ux=-ux;uz=-uz}
    const u=[0,3,6].map(j=>S.p[i+j]*ux+S.p[i+j+2]*uz),v=[1,4,7].map(j=>S.p[i+j]),a=Math.min(...u),b=Math.min(...v),w=Math.max(...u)-a,h=Math.max(...v)-b;
    for(let j=0;j<3;j++)uv.push((u[j]-a)/(w||1),(v[j]-b)/(h||1));
   }g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  }
  const mesh=new THREE.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=true;mesh.name=name+'-'+k;return [mesh];
 });
};

// Добавляет лишь условное отражение неба на уже нарисованном стекле,
// не копирует содержимое витрин. Координаты уже переведены в пиксели холста.
function glassRect(c,x0,y0,x1,y1,k=0){
 const x=Math.min(x0,x1),y=Math.min(y0,y1),w=Math.abs(x1-x0),h=Math.abs(y1-y0);
 if(w<.4||h<.4)return;
 const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,k%2?'#75828a':'#849199');g.addColorStop(.25,'#52646c');g.addColorStop(.58,k%2?'#3e484c':'#45545b');g.addColorStop(1,'#303b41');c.fillStyle=g;c.fillRect(x,y,w,h);
 if(w>5&&h>7){c.fillStyle='rgba(225,229,231,.10)';c.fillRect(x+w*.10,y+h*.13,w*.10,h*.78);c.fillRect(x,y+h*.20,w,h*.065)}
}
export {metric,facadePanel,wallMat,brickMat,brickwork,tiled,cassette,shopGlass,sheetMat,mansard,pane,boxGeo,planeGeo,glassRect,boxMetric,quadMetric,metricGeometry,polygonGeo,skinBatches};
