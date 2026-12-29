// Атлас надписей: вывески и знаки с отдельными canvas-текстурами переносятся на 1–3 общих листа и общие материалы,
// после чего склейка в pf.js сама объединяет их в наборы. Вызывается перед pfOptimize. ?atlas=0 — выключить.
// Блокам ничего делать не нужно: берётся любой Mesh с обычным MeshStandardMaterial, картой-холстом и uv в пределах 0…1.
// Свой материал блока остаётся «пультом»: ночной свет, цвет и т. п. с него переносятся на общий.
import {THREE} from '../core/loader.js';
import {mobile} from '../core/geo.js';
import {scene} from '../core/scene.js';
import {hooks,nightHooks} from '../landmarks/common.js';
import {state} from '../weather/weather.js';
import {applyAll} from '../weather/daylight.js';

// на телефоне экран всё равно мельче: плитки берутся в 0,7 размера, и атлас занимает вдвое меньше памяти
const SIZE=4096,PAD=8,MAXSIDE=2048,LIT=.5,SC=mobile?.7:1;
// матовость, металл и порог прозрачности сводятся к немногим значениям: на глаз то же, а материалов меньше
const rough=v=>v<.4?.3:.65,metal=v=>v<.2?.05:Math.round(v*4)/4,cut=v=>v>0?.45:0;

// uv с учётом repeat/offset текстуры; null — картинка повторяется или повёрнута, в атлас не годится
function fit(g,t){const a=g.attributes.uv;if(!a||t.rotation||!t.flipY)return null;const o=new Float32Array(a.count*2);
 for(let i=0;i<a.count;i++){const u=a.getX(i)*t.repeat.x+t.offset.x,v=a.getY(i)*t.repeat.y+t.offset.y;if(u<-.001||u>1.001||v<-.001||v>1.001)return null;o[i*2]=Math.min(1,Math.max(0,u));o[i*2+1]=Math.min(1,Math.max(0,v))}
 return o}
const canvasOf=t=>t&&t.isCanvasTexture&&t.image instanceof HTMLCanvasElement&&t.image.width<=MAXSIDE&&t.image.height<=MAXSIDE&&t.image.width>0&&t.image.height>0?t.image:null;
const plain=m=>m&&!Array.isArray(m)&&m.type==='MeshStandardMaterial'&&!m.transparent&&m.blending===THREE.NormalBlending&&canvasOf(m.map)&&m.map.colorSpace===THREE.SRGBColorSpace&&
 !(m.alphaMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.aoMap||m.bumpMap||m.lightMap||m.envMap||m.displacementMap||m.colorNode||m.opacityNode)&&
 (!m.emissiveMap||canvasOf(m.emissiveMap))&&(!m.emissiveNode||m.userData.pfNt2);

/* ночной свет: сила каждого материала (userData.k) запекается в яркость его плитки на листе свечения, поэтому
   вывески с разной силой делят один материал, а несветящиеся ложатся рядом на чёрные плитки */
const K=1.6,glows=m=>!!m.emissiveMap&&m.userData.k>0&&m.userData.k<=K,dark=m=>!m.emissiveMap&&!m.emissiveNode&&!m.emissive.getHex();

/* как материал меняется со временем суток и года: у склеиваемых вместе это должно совпадать */
function probe(mats){const keep={date:state.date,min:state.min,w:state.w},y=keep.date.slice(0,4),sig=new Map(mats.map(m=>[m,{base:'',glow:''}]));
 for(const[date,min,w]of[[y+'-07-15',780,'clear'],[y+'-07-15',1200,'clear'],[y+'-07-15',1350,'clear'],[y+'-10-10',600,'rain'],[y+'-01-15',780,'snow'],[y+'-01-15',1380,'snow']]){
  Object.assign(state,{date,min,w});applyAll(true);for(let k=0;k<6;k++)hooks.forEach(f=>f(.5));
  for(const m of mats){const s=sig.get(m);s.base+=[m.color.getHexString(),m.opacity,+m.visible].join()+';';
   if(glows(m))s.glow+=(m.emissiveIntensity/m.userData.k).toFixed(3)+';';else if(!dark(m))s.base+=m.emissive.getHexString()+m.emissiveIntensity.toFixed(3)+';'}}
 Object.assign(state,keep);applyAll(true);return sig}

function put(g,img,x,y,w,h,p){const W=img.width,H=img.height;g.drawImage(img,x,y,w,h);
 // поля из крайних пикселей: на мелких mip-уровнях соседние надписи не протекают друг в друга
 for(const[sx,sw,dx,dw]of[[0,1,x-p,p],[0,W,x,w],[W-1,1,x+w,p]])for(const[sy,sh,dy,dh]of[[0,1,y-p,p],[0,H,y,h],[H-1,1,y+h,p]])if(dx!==x||dy!==y)g.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh)}

function atlasSigns(){if(/[?&]atlas=0/.test(location.search))return;const t0=performance.now();
 const use=[];scene.traverse(o=>{// листва и кора (наборы с цветом на экземпляр или вершину) остаются на своих материалах: по ним pf.js узнаёт деревья
  if(!o.isMesh||o.isSkinnedMesh||o.userData.noAtlas||o.isInstancedMesh&&(o.instanceColor||o.material.vertexColors)||!plain(o.material)||!o.geometry.attributes.uv)return;const uv=fit(o.geometry,o.material.map);if(uv)use.push({o,uv,m:o.material})});
 if(!use.length)return;
 const mats=[...new Set(use.map(q=>q.m))],sig=probe(mats);
 // плитка — дневной холст и, если есть, холст свечения с его силой и оттенком
 const ids=new Map(),id=x=>{let n=ids.get(x);if(n===undefined)ids.set(x,n=ids.size);return n},tiles=new Map();
 for(const q of use){const m=q.m,a=canvasOf(m.map),b=m.emissiveMap?canvasOf(m.emissiveMap):null,dim=b&&glows(m)?Math.pow(m.userData.k/K,1/2.2):1,tint=b&&glows(m)?m.emissive.getHexString():'ffffff';
  const k=id(a)+':'+(b?id(b)+':'+dim.toFixed(3)+':'+tint:'');let t=tiles.get(k);if(!t){const z=SC*(Math.max(a.width,a.height)>768?.8:1);t={a,b,dim,tint,w:Math.max(8,Math.round(a.width*z)),h:Math.max(8,Math.round(a.height*z))};tiles.set(k,t)}q.t=t}
 // раскладка полками, высокие вперёд
 const pages=[],list=[...tiles.values()].sort((p,q)=>q.h-p.h||q.w-p.w);
 for(const t of list){const w=t.w+PAD*2,h=t.h+PAD*2;let spot=null;
  for(const P of pages){for(const s of P.shelves)if(h<=s.h&&s.x+w<=SIZE&&(!spot||s.h<spot.s.h))spot={P,s};if(spot)break;if(P.used+h<=SIZE){const s={x:0,y:P.used,h};P.shelves.push(s);P.used+=h;spot={P,s};break}}
  if(!spot){const P={shelves:[{x:0,y:0,h}],used:h,tiles:[],lit:false};pages.push(P);spot={P,s:P.shelves[0]}}
  t.P=spot.P;t.x=spot.s.x+PAD;t.y=spot.s.y+PAD;spot.s.x+=w;spot.P.tiles.push(t);if(t.b)spot.P.lit=true}
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 for(const P of pages){P.w=SIZE;P.h=Math.min(SIZE,Math.ceil(P.used/4)*4);
  P.map=tex(P.w,P.h,g=>{for(const t of P.tiles)put(g,t.a,t.x,t.y,t.w,t.h,PAD)});P.map.name='atlas';
  if(P.lit){P.glow=tex(P.w*LIT,P.h*LIT,g=>{g.fillStyle='#000';g.fillRect(0,0,P.w*LIT,P.h*LIT);for(const t of P.tiles){if(!t.b)continue;const x=t.x*LIT,y=t.y*LIT,w=t.w*LIT,h=t.h*LIT,p=PAD*LIT;put(g,t.b,x,y,w,h,p);
     if(t.tint!=='ffffff'){g.globalCompositeOperation='multiply';g.fillStyle='#'+t.tint;g.fillRect(x-p,y-p,w+p*2,h+p*2)}
     if(t.dim<1){g.globalCompositeOperation='source-over';g.fillStyle=`rgba(0,0,0,${1-t.dim})`;g.fillRect(x-p,y-p,w+p*2,h+p*2)}
     g.globalCompositeOperation='source-over'}});P.glow.name='atlas-glow'}}
 // общие материалы: сначала светящиеся, потом несветящиеся пристраиваются к ним
 const shared=new Map(),host=new Map(),geos=new Map();
 use.sort((p,q)=>glows(q.m)-glows(p.m));
 for(const q of use){const m=q.m,t=q.t,P=t.P,G=glows(m);
  const base=[pages.indexOf(P),rough(m.roughness),metal(m.metalness),m.side,cut(m.alphaTest),+m.flatShading,+m.vertexColors,+m.toneMapped,+m.fog,+m.depthWrite,+m.depthTest,
   m.polygonOffset?m.polygonOffsetFactor+'/'+m.polygonOffsetUnits:'',m.envMapIntensity,m.userData.pfNt2||'',sig.get(m).base].join('|');
  const key=G?base+'|glow|'+sig.get(m).glow:dark(m)?host.get(base)||base:base+'|own|'+(t.b?1:0);
  if(G&&!host.has(base))host.set(base,key);
  let s=shared.get(key);if(!s){const c=m.clone();c.map=P.map;c.emissiveMap=t.b?P.glow:null;c.roughness=rough(m.roughness);c.metalness=metal(m.metalness);c.alphaTest=cut(m.alphaTest);c.userData=Object.assign({},m.userData);c.name='atlas';
    if(G){c.emissive.set(0xffffff);c.userData.k=K}
    if(m.userData.pfNt2)c.emissiveNode=m.emissiveNode;shared.set(key,s={c,rep:m,k:G?K/m.userData.k:0})}
  let by=geos.get(q.o.geometry);if(!by)geos.set(q.o.geometry,by=new Map());const gk=id(t)+':'+m.map.repeat.toArray()+':'+m.map.offset.toArray();let g=by.get(gk);
  if(!g){g=q.o.geometry.clone();const uv=new Float32Array(q.uv.length);for(let i=0;i<uv.length;i+=2){uv[i]=(t.x+q.uv[i]*t.w)/P.w;uv[i+1]=1-(t.y+(1-q.uv[i+1])*t.h)/P.h}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));by.set(gk,g)}
  q.o.geometry=g;q.o.material=s.c}
 // исходные холсты, которых больше никто не показывает, освобождаются: в сумме память холстов не растёт (на iOS она ограничена)
 {const live=new Set();scene.traverse(o=>{for(const m of[o.material].flat())if(m)for(const k of['map','emissiveMap','alphaMap'])if(m[k]?.image)live.add(m[k].image)});
  for(const t of list)for(const c of[t.a,t.b])if(c&&!live.has(c))c.width=c.height=1}
 const all=[...shared.values()];
 const sync=()=>{for(const{c,rep,k}of all){c.color.copy(rep.color);if(!k)c.emissive.copy(rep.emissive);c.emissiveIntensity=rep.emissiveIntensity*(k||1);c.opacity=rep.opacity;c.visible=rep.visible}};
 nightHooks.push(sync);hooks.push(sync);sync();
 globalThis.atlasInfo={ms:Math.round(performance.now()-t0),meshes:use.length,tiles:list.length,pages:pages.map(P=>P.w+'x'+P.h+(P.lit?'+glow':'')),materials:all.length,was:mats.length}}

export {atlasSigns};
