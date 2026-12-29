// Открытые фото-референсы: все геометки с миниатюрами на карте, один активный кадр в 3D.
import {THREE} from '../core/loader.js';
import {ll} from '../core/geo.js';
import {H} from '../core/height.js';
import {camera,scene} from '../core/scene.js';
import {flyTo,mode,setWalk,userAct} from './navigation.js';
import {closeSplit,openSplit} from './photo-split.js';
import {hooks} from '../landmarks/common.js';
import {photoProgress} from '../data/photo-progress.js';
import {PHOTO_CALIBRATIONS} from '../data/photo-calibrations.js';
import {photoAlignment,photoAlignmentPendingReason} from '../data/photo-alignments.js';
import {PHOTO_REFS,ATLAS_COLS,ATLAS_ROWS,ATLAS_URL} from '../data/photo-refs.js';

const el=id=>document.getElementById(id);
const panel=el('photoPanel'), select=el('photoSelect'),
 opacity=el('photoOpacity'), opacityVal=el('photoOpacityVal'), preview=el('photoPreview'),
 credit=el('photoCredit'), source=el('photoSource'), author=el('photoAuthor'),
 license=el('photoLicense'), goto=el('photoGoto'), markers=el('photoMarkers'),
 links=el('photoCreditLinks'), overview=el('photoOverview'),progressWrap=el('photoProgressWrap'),
 progress=el('photoProgress'),progressText=el('photoProgressText'),progressNote=el('photoProgressNote'),
 alignmentText=el('photoAlignmentText'),alignmentNote=el('photoAlignmentNote'),providerHome=el('photoProviderHome');
const EYE=1.7,DIST=8,svgNS='http://www.w3.org/2000/svg';
let layer=null,items=[],plane=null,ring=null,arrow=null,current=-1,enabled=false,loadedTexture=null,photoRequest=0;
let lastW=0,lastH=0,dirty=true;
const defaultFov=camera.fov;
const lastPos=new THREE.Vector3(),lastQ=new THREE.Quaternion(),projected=new THREE.Vector3();
const loader=new THREE.TextureLoader();

// Mapillary: recorded compass clockwise from North (-z). Commons: unresolved
// images remain geotagged reference cards; explicitly reviewed images use a
// separate, approximate calibration. Never overwrite provider metadata.
export function photoPose(p){
 const cal=PHOTO_CALIBRATIONS[p.id],mark=cal?.marker??[p.lat,p.lon],
  [x,z]=ll(...mark),origin=new THREE.Vector3(x,H(x,z)+EYE,z),
  [cx,cz]=ll(...(cal?.camera??mark)),viewOrigin=new THREE.Vector3(cx,H(cx,cz)+(cal?.eye??EYE),cz);
 const heading=cal?.heading??p.heading;
 if(heading===null)return{origin,viewOrigin,dir:null,center:origin.clone().add(new THREE.Vector3(0,2,0)),angle:null,calibrated:false,fov:defaultFov};
 const a=heading*Math.PI/180,pitch=(cal?.pitch??0)*Math.PI/180;
 const dir=new THREE.Vector3(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),-Math.cos(a)*Math.cos(pitch));
 return{origin,viewOrigin,dir,center:viewOrigin.clone().addScaledVector(dir,DIST),angle:-a,calibrated:!!cal,fov:cal?.fov??defaultFov};
}
function setPhotoFov(value){if(camera.fov!==value){camera.fov=value;camera.updateProjectionMatrix();dirty=true}}
function makeLayer(){
 layer=new THREE.Group();layer.name='reference-photo-layer';scene.add(layer);layer.visible=false;
 ring=new THREE.Mesh(new THREE.RingGeometry(1.15,1.65,40),new THREE.MeshBasicMaterial({color:0xffb020,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));
 ring.rotation.x=-Math.PI/2;ring.visible=false;layer.add(ring);
 arrow=new THREE.ArrowHelper(new THREE.Vector3(0,0,-1),new THREE.Vector3(),5,0xffb020,1.5,.7);
 arrow.line.material.transparent=true;arrow.cone.material.transparent=true;arrow.visible=false;layer.add(arrow);
 const mat=new THREE.MeshBasicMaterial({transparent:true,opacity:+opacity.value/100,depthWrite:false,depthTest:false,side:THREE.FrontSide,toneMapped:false,fog:false});
 plane=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat);plane.name='active-reference-photo';plane.renderOrder=900;plane.visible=false;layer.add(plane);
 const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('aria-hidden','true');markers.append(svg);
 items=PHOTO_REFS.map((p,i)=>{
  const pose=photoPose(p);
  const line=document.createElementNS(svgNS,'line');line.setAttribute('stroke','#ffb020');line.setAttribute('stroke-width','1.2');line.setAttribute('stroke-opacity','.6');svg.append(line);
  const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('r','2.3');dot.setAttribute('fill','#ffb020');svg.append(dot);
  const b=document.createElement('button');b.type='button';b.className='photo-map-marker';b.hidden=true;
  const status=photoProgress(p.id),alignment=photoAlignment(p.id);b.dataset.progress=status.percent+'%';
  b.dataset.alignment='↔ '+(alignment?alignment.percent+'%':'—');
  b.title=p.title+' · Модель: '+status.percent+'% · Совмещение: '+(alignment?alignment.percent+'% ('+alignment.within+'/'+alignment.checks+')':'не проверено')+' · '+p.date+' · '+p.author+' / '+p.license+(p.blurred?' · '+(p.redactionNote||'лица и номера размыты'):'');
  b.setAttribute('aria-label',b.title);b.style.backgroundImage='url("'+ATLAS_URL+'")';
  b.style.backgroundSize=ATLAS_COLS*100+'% '+ATLAS_ROWS*100+'%';
  b.style.backgroundPosition=(p.atlasIndex%ATLAS_COLS)/(ATLAS_COLS-1)*100+'% '+Math.floor(p.atlasIndex/ATLAS_COLS)/(ATLAS_ROWS-1)*100+'%';
  b.addEventListener('click',e=>{e.stopPropagation();showPhoto(i,true)});
  markers.append(b);return{p,pose,button:b,line,dot};
 });
}
function screenLabels(){
 if(!enabled||!layer)return;
 const w=innerWidth,h=innerHeight;
 if(current>=0&&arrow){const pose=items[current].pose;arrow.visible=!!pose.dir&&+opacity.value>0&&camera.position.distanceTo(pose.viewOrigin)>12}
 if(!dirty&&lastW===w&&lastH===h&&lastPos.distanceToSquared(camera.position)<1e-6&&Math.abs(lastQ.dot(camera.quaternion))>1-1e-9)return;
 dirty=false;lastW=w;lastH=h;lastPos.copy(camera.position);lastQ.copy(camera.quaternion);camera.updateMatrixWorld();
 const cw=w<=760?54:68,ch=w<=760?35:44,used=[];
 const visible=[];
 for(const item of items){
  projected.copy(item.pose.origin).project(camera);
  const show=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<=1&&Math.abs(projected.y)<=1;
  item.button.hidden=!show;item.line.style.display=show?'':'none';item.dot.style.display=show?'':'none';
  if(!show)continue;
  visible.push({item,x:(projected.x*.5+.5)*w,y:(.5-projected.y*.5)*h});
 }
 // Keep all in-view cards present, offset close points to avoid exact overlap.
 // The line always connects the card to the actual projected geotag.
 visible.sort((a,b)=>(a.item===items[current]?-1:b.item===items[current]?1:a.y-b.y));
 for(const {item,x,y} of visible){
  let px=x,py=y,found=false;
  for(let k=0;k<=4&&!found;k++)for(let j=-k;j<=k&&!found;j++)for(let i=-k;i<=k&&!found;i++){
   if(k&&Math.max(Math.abs(i),Math.abs(j))!==k)continue;
   const a=Math.max(cw/2,Math.min(w-cw/2,x+i*(cw+4))),b=Math.max(ch/2,Math.min(h-ch/2,y+j*(ch+4)));
   if(!used.some(q=>Math.abs(q[0]-a)<cw+3&&Math.abs(q[1]-b)<ch+3)){px=a;py=b;found=true}
  }
  used.push([px,py]);item.button.style.left=px.toFixed(1)+'px';item.button.style.top=py.toFixed(1)+'px';
  item.line.setAttribute('x1',x);item.line.setAttribute('y1',y);item.line.setAttribute('x2',px);item.line.setAttribute('y2',py);
  item.dot.setAttribute('cx',x);item.dot.setAttribute('cy',y);
 }
}
hooks.push(screenLabels);
function clearImage(){
 ++photoRequest;if(loadedTexture){loadedTexture.dispose();loadedTexture=null}
 if(plane){plane.visible=false;plane.material.map=null;plane.material.needsUpdate=true}
}
function ensureImage(item){
 clearImage();const req=photoRequest;
 const texture=loader.load(item.p.photo,undefined,undefined,()=>{
  if(req===photoRequest){plane.visible=false;credit.textContent='Не удалось загрузить фото. Откройте оригинал по ссылке.'}
 });
 texture.colorSpace=THREE.SRGBColorSpace;loadedTexture=texture;
 plane.material.map=texture;plane.material.needsUpdate=true;plane.visible=true;
}
function showOverview(){
 if(!enabled)return;
 if(mode==='walk')setWalk(false);userAct();
 const xs=items.map(x=>x.pose.origin.x),zs=items.map(x=>x.pose.origin.z);
 const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
 const extent=Math.max(Math.max(...zs)-Math.min(...zs),(Math.max(...xs)-Math.min(...xs))/Math.max(.45,camera.aspect));
 const height=Math.max(300,extent/(2*Math.tan(camera.fov*Math.PI/360)) *1.22),y=H(x,z);
 flyTo(new THREE.Vector3(x+.05,y+height,z+.05),new THREE.Vector3(x,y,z),1.45);
}
function goToPhoto(){
 if(!enabled||current<0)return;
 if(mode==='walk')setWalk(false);userAct();
 const item=items[current],{viewOrigin,dir,center,fov}=item.pose;
 setPhotoFov(fov);
 if(dir)flyTo(viewOrigin.clone(),center.clone(),1.45);
 else if(item.p.objectOnly)flyTo(center.clone().add(new THREE.Vector3(-30,30,34)),center.clone(),1.45);
 else flyTo(center.clone().add(new THREE.Vector3(-12,3,14)),center.clone(),1.45);
}
function showPhoto(i,move=false){
 if(!items[i])return;
 layer.visible=true;
 current=i;const item=items[i],p=item.p,{origin,viewOrigin,dir,center,angle,calibrated,fov}=item.pose;
 items.forEach((q,j)=>q.button.classList.toggle('selected',j===i));
 ring.position.set(origin.x,H(origin.x,origin.z)+.32,origin.z);ring.visible=true;
 arrow.position.copy(viewOrigin);arrow.visible=!!dir;if(dir)arrow.setDirection(dir);
 setPhotoFov(fov);
 const h=dir?2*DIST*Math.tan((camera.fov||46)*Math.PI/360):6;
 plane.geometry.dispose();plane.geometry=new THREE.PlaneGeometry(h*p.width/p.height,h);
 plane.position.copy(center);
 if(dir)plane.lookAt(viewOrigin);else plane.rotation.set(0,Math.atan2(-12,14),0);
 plane.material.opacity=+opacity.value/100;
 // New object-only images have no known camera. Avoid a misleading photo plane:
 // the preview is still visible, and the scene flies to an object overview.
 if(p.objectOnly&&!dir)clearImage();else ensureImage(item);
 preview.src=p.photo;preview.alt=p.title+', '+p.date;preview.hidden=false;links.hidden=false;
 credit.textContent=p.title+' · '+p.date+' · '+(calibrated?'Ракурс приближённо сверён по кадру (не EXIF)':p.headingQuality)+(p.blurred?' · Изменено: '+(p.redactionNote||'лица и номера размыты'):'');
 source.href=p.source;source.textContent=p.provider==='Wikimapia'?'Оригинал':p.provider;author.href=p.authorURL;author.textContent=p.author;providerHome.hidden=p.provider!=='Wikimapia';
 license.href=p.licenseURL;license.textContent=p.license;
 const status=photoProgress(p.id);progressWrap.hidden=false;progress.value=status.stage;progressText.textContent='Модель: '+status.percent+'% · '+status.label;progressNote.textContent=(p.objectOnly&&status.stage===1?'Фото отобрано; известен объект, а не камера. Сверка модели впереди.':status.detail)+(status.pr?' PR #'+status.pr:'');
 const alignment=photoAlignment(p.id);
 alignmentText.textContent='Совмещение: '+(alignment?alignment.percent+'% ('+alignment.within+'/'+alignment.checks+')':'—');
 alignmentNote.textContent=alignment?'Контрольные точки: среднеквадратичная ошибка '+alignment.checkRms+' px, допуск '+alignment.tolerance+' px. Совпадение с моделью, не точность GPS.'+(alignment.note?' '+alignment.note:'') : (photoAlignmentPendingReason(p.id)??(p.provider==='Mapillary'?'GPS и азимут из источника; попиксельная проверка впереди.':'Камера приближённая; контрольные точки ещё не проверены.'));
 select.value=String(i);goto.textContent=p.objectOnly&&!dir?'↗ К объекту (камера неизвестна)':'↗ К точке съёмки';goto.disabled=false;opacity.disabled=!!p.objectOnly&&!dir;dirty=true;
 if(move){closeSplit();setPhotoFov(fov);goToPhoto();split(i)}
}
function split(i){
 const {p,pose}=items[i];
 if(!openSplit({src:p.photo,title:p.title+' · '+p.date,aspect:p.width/p.height,fov:pose.fov},{step:d=>showPhoto((i+d+items.length)%items.length,true),close:()=>{closeSplit();setPhotoFov(pose.fov);layer.visible=true;showPhoto(i)}}))return;
 // без перелёта: сравнивать нужно сразу
 if(pose.dir)flyTo(pose.viewOrigin.clone(),pose.center.clone(),.01);
 // в сравнении накладной снимок и метки в сцене не нужны
 plane.visible=false;ring.visible=false;arrow.visible=false;layer.visible=false;
}
function clearSelection(){
 closeSplit();
 current=-1;setPhotoFov(defaultFov);clearImage();items.forEach(q=>q.button.classList.remove('selected'));
 ring.visible=false;arrow.visible=false;preview.hidden=true;links.hidden=true;progressWrap.hidden=true;select.value='';
 preview.removeAttribute('src');opacity.disabled=false;providerHome.hidden=true;goto.textContent='↗ К точке съёмки';credit.textContent='Выберите любой из '+PHOTO_REFS.length+' открытых кадров на карте.';goto.disabled=true;dirty=true;
}
export function setPhotoEnabled(on){
 if(on===enabled)return;
 if(on&&!layer)makeLayer();
 enabled=on;layer.visible=on;panel.hidden=!on;markers.hidden=!on;
 if(on){clearSelection();showOverview()}else clearSelection();
 dirty=true;
}
const groups=new Map();
for(const [i,p] of PHOTO_REFS.entries()){
 if(!groups.has(p.group)){const g=document.createElement('optgroup');g.label=p.group;select.append(g);groups.set(p.group,g)}
 const opt=document.createElement('option');opt.value=String(i);opt.textContent=p.title+' · '+p.date;groups.get(p.group).append(opt);
}
el('photoCount').textContent=String(PHOTO_REFS.length);goto.disabled=true;
select.addEventListener('change',()=>{if(select.value!=='')showPhoto(+select.value,true);else clearSelection()});
overview.addEventListener('click',()=>{clearSelection();showOverview()});
goto.addEventListener('click',goToPhoto);
opacity.addEventListener('input',()=>{const value=+opacity.value;opacityVal.textContent=value+'%';if(plane)plane.material.opacity=value/100;if(arrow&&value===0)arrow.visible=false;dirty=true});
