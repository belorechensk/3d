 
const LAT0=44.7607,LON0=39.8728,KX=79202,KY=111132;
const API='api/';
const STATES=['новое','в работе','сделано'];
// объекты реестра без контура в коде: радиус того, что показывать, м
const RADIUS={'kiosk-rospechat':4,'burger-gun':9,'stadion':95,'stadion-vhod':22,'stadion-postroyki':28,'machta-svyazi':8,'stela':15,'ploshchad-smolevichi':32,'rynok-vorota':12,'proezd-rynok':32,'ostanovka-univermag':14,'ostanovka-lenina-50':12,'skver-afgancev':55,'skorbyashaya-mat':9,'ploshchad-pered-skverom':28,'ploshchad-administracii':55,'suhoy-fontan':14,'koni-topiarii':14,'pamyatnik-tolkunovoy':9,'stoyanka-administracii':30,'parkovka-navigator':22,'ploshchad-olimpik':40,'shkola-9-stoyanki':40,'dorozhka-produkty':35,'gorpark':125,'koleso':15,'koleso-detskoe':7,'romashka':8,'karuseli':12,'pavilion-park':10,'samolet':9,'kioski-fontan':11,'klumba-zvezda':8,'kareta':8,'fontan-park':10,'ultra':26,'skazka':18,'himik':30,'gimnaziya':34};

function init(S){
const{THREE,camera,controls,scene,renderer,H,state,hooks,DB,roadLines}=S;
const cv=renderer.domElement;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(text,fn,cls)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const rowOf=(...kids)=>{const r=el('div','sz-row');r.append(...kids);return r};
const narrow=()=>innerWidth<=760;

const css=el('style');css.textContent=`
.sz-refs p{margin:4px 0;overflow-wrap:anywhere}.sz-refs a{color:#8cc4ff}
#hud button.pill.on,#ui button.pill.on{background:var(--acc)}
.sz-review-tools{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.sz-review-tools button{flex:1 1 110px}
#szMarks{position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden}
#szMarks button{position:absolute;left:0;top:0;pointer-events:auto;width:30px;height:30px;min-height:0;padding:0;justify-content:center;border-radius:50% 50% 50% 2px;border:2px solid #fff;color:#14100a;font:600 13px/1 "Golos Text",system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.55)}
#szMarks button[hidden]{display:none}
.sz-s0,#szMarks .sz-s0:hover{background:#ff8a3d}.sz-s1,#szMarks .sz-s1:hover{background:#5cb3ff}.sz-s2,#szMarks .sz-s2:hover{background:#5fd68a}
#szMarks button.sz-acc{opacity:.55}
.sz-box{position:fixed;z-index:4;right:16px;bottom:16px;width:340px;max-width:calc(100vw - 16px);max-height:calc(100% - 90px);overflow-y:auto;background:var(--panel);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--line);border-radius:16px;padding:12px 14px;color:var(--ink)}
.sz-box[hidden],.sz-box [hidden]{display:none!important}
.sz-box h2{font:600 15px/1.3 "Golos Text",sans-serif;margin:0 0 6px}
.sz-box h3{font:600 14px/1.3 "Golos Text",sans-serif;margin:14px 0 0}
.sz-box textarea,.sz-box select,.sz-box input[type=search]{width:100%;font:inherit;font-size:16px;background:#141d29;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px}
.sz-box textarea{min-height:72px;resize:vertical}
.sz-box select,.sz-box input[type=search]{margin-top:6px;min-height:40px}
.sz-box p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.sz-box .sz-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.sz-meta{color:var(--mute);font-size:12px}
.sz-warn{color:#ffd27a;font-size:13px}
.sz-ans{border-left:3px solid #5cb3ff;padding-left:8px}
.sz-note{border-top:1px solid var(--line);margin-top:10px;padding-top:6px}
.sz-box dl{margin:6px 0;font-size:13px}.sz-box dt{color:var(--mute);margin-top:4px}.sz-box dd{margin:0;overflow-wrap:anywhere}
.sz-box .sz-item{display:flex;width:100%;text-align:left;margin-top:6px;align-items:flex-start}
.sz-item i{flex:none;min-width:22px;height:22px;padding:0 4px;border-radius:11px;display:grid;place-items:center;color:#14100a;font:600 12px/1 system-ui;font-style:normal}
.sz-item span{flex:1;min-width:0;overflow-wrap:anywhere}
.sz-item small{display:block;color:var(--mute)}
#szToast{position:fixed;z-index:4;left:50%;top:64px;transform:translateX(-50%);background:var(--panel);border:1px solid var(--line);border-radius:99px;padding:6px 14px;font-size:13px;width:max-content;max-width:calc(100vw - 16px);text-align:center}
#szToast[hidden]{display:none}
/* режим «Объекты»: от города на экране остаётся только холст */
body.sz-mode>:not(#view,#szMode,#szMarks,#szCard,#szToast,#load){display:none!important}
#szMode{position:fixed;inset:0;z-index:3;pointer-events:none;color:var(--ink);--lw:clamp(250px,23vw,320px);--rw:clamp(290px,27vw,370px)}
#szMode[hidden],#szMode [hidden]{display:none!important}
#szMode header,#szMode aside,#szMode section{position:absolute;pointer-events:auto;background:#111925;border:0 solid var(--line);margin:0;padding:12px 14px;box-sizing:border-box}
#szMode header{left:0;right:0;top:0;height:60px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;border-bottom-width:1px;z-index:2}
#szMode h1{font:600 20px/1.2 Unbounded,sans-serif;margin:0}
#szBack{font-size:16px;font-weight:600;min-height:44px;padding:8px 18px;white-space:nowrap}
#szMode aside{left:0;top:60px;bottom:0;width:var(--lw);border-right-width:1px;display:flex;flex-direction:column;padding-bottom:0}
#szMode section{right:0;top:60px;bottom:0;width:var(--rw);border-left-width:1px;overflow-y:auto}
#szMode .sz-cover{position:absolute;inset:0;pointer-events:auto;background:#3f454c;display:grid;place-content:center;text-align:center;padding:60px var(--rw) 0 var(--lw)}
#szMode h2{font:600 17px/1.3 "Golos Text",sans-serif;margin:8px 0 0;overflow-wrap:anywhere}
#szMode h3{font:600 14px/1.3 "Golos Text",sans-serif;margin:16px 0 0}
#szMode textarea,#szMode select,#szMode input[type=search]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;background:#141d29;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px}
#szMode textarea{min-height:72px;resize:vertical;margin-top:8px}
#szMode select,#szMode input[type=search]{margin-top:6px;min-height:40px;flex:none}
#szMode p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}
#szMode .sz-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
#szMode .sz-chips button{font-size:13px;min-height:32px;padding:3px 10px;border-radius:99px}
#szMode button.on{background:var(--acc)}
#szItems{flex:1;min-height:0;overflow-y:auto;margin:6px -6px 0;padding:0 6px 14px}
#szMode .sz-item{display:flex;width:100%;text-align:left;margin-top:6px;align-items:flex-start}
#szMode .sz-item[aria-current=true]{border-color:var(--acc);box-shadow:inset 3px 0 0 var(--acc)}
#szMode dl{margin:10px 0;font-size:13px}#szMode dt{color:var(--mute);margin-top:4px}#szMode dd{margin:0;overflow-wrap:anywhere}
#szMode .sz-nav{flex-wrap:nowrap;margin:-12px -14px 0;padding:12px 14px 6px;position:sticky;top:-12px;background:#111925;z-index:1}#szMode .sz-nav button{white-space:nowrap;padding:6px 12px;justify-content:center;min-width:42px}
#szMode .sz-nav .sz-meta{flex:1;text-align:center}
#szMode .sz-only-narrow{display:none}
body.sz-mode #szCard{left:calc(clamp(250px,23vw,320px) + 12px);right:auto;bottom:12px;top:auto;max-height:calc(100% - 84px)}
body.sz-mode #szToast{top:68px}
@media(max-width:760px){.sz-box{left:8px;right:8px;top:8px;bottom:auto;width:auto;max-height:60vh}#szToast{top:8px}
 body.sz-mode #szCard{left:8px;right:8px;bottom:8px;top:auto;max-height:56vh}
 #szMode h1{font-size:17px}#szBack{font-size:14px;padding:8px 12px}
 #szMode .sz-only-narrow{display:inline-flex}
 #szMode aside{width:auto;right:0;display:none;border-right-width:0}
 #szMode section{left:0;width:auto;top:auto;height:50%;border-left-width:0;border-top-width:1px;border-radius:16px 16px 0 0}
 #szMode section.min{height:auto}#szMode section.min .sz-body{display:none}
 #szMode .sz-cover{padding:60px 16px 0}
 body.sz-listing #szMode aside{display:flex}body.sz-listing #szMode section,body.sz-listing #szCard{display:none!important}}
`;if(!['127.0.0.1','localhost'].includes(location.hostname))css.textContent+='#szAdd,#szListBtn,#szMarks,.sz-own,.sz-chips{display:none!important}';document.head.appendChild(css);

/* ================= хранение: сервер, а без него localStorage ================= */
const KEY='belo-comments';
const empty=()=>({cache:[],objs:{},ops:[]});
let mem=empty(),storageOk=true;
const readStore=()=>{if(!storageOk)return;try{const d=JSON.parse(localStorage.getItem(KEY));mem=d&&Array.isArray(d.cache)&&Array.isArray(d.ops)?{objs:{},...d}:empty()}catch{storageOk=false}};
const writeStore=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem));storageOk=true}catch{storageOk=false}};
let online=null,apiError='';

/* что видно: последний ответ сервера плюс ещё не отправленные изменения */
function items(){const map=new Map(mem.cache.map(r=>[r.id,{...r}]));
 for(const o of mem.ops){if(o.op==='add')map.set(o.rec.id,{...o.rec,local:true});else if(o.op==='del')map.delete(o.id);else if(o.op==='patch'&&map.has(o.id))Object.assign(map.get(o.id),o.fields,{local:true})}
 let n=Math.max(0,...[...map.values()].map(r=>r['номер']||0));
 return[...map.values()].map(r=>r['номер']?r:{...r,'номер':++n})}
function verdicts(){const v={...mem.objs};for(const o of mem.ops)if(o.op==='obj'){if(o.body['статус'])v[o.id]=o.body;else delete v[o.id]}return v}

function queue(o){readStore();
 const add=(o.op==='patch'||o.op==='del')&&mem.ops.find(q=>q.op==='add'&&q.rec.id===o.id);
 if(add&&o.op==='patch')Object.assign(add.rec,o.fields);
 else if(add&&o.op==='del'&&!busySync)mem.ops=mem.ops.filter(q=>q!==add&&q.id!==o.id);
 else mem.ops.push(o);
 writeStore();refresh();return sync()}

 
const PUB=!['127.0.0.1','localhost'].includes(location.hostname);
async function call(method,path,body){
 if(PUB){if(method==='GET'&&path==='registry'){const f=await fetch('./registry.json');return{status:f.status,data:f.ok?await f.json():null}}return{status:404,data:null}}
 const r=await fetch(API+path,{method,cache:'no-store',headers:method==='GET'?{}:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8000)});
 let data=null;if((r.headers.get('content-type')||'').includes('application/json'))data=await r.json();
 return{status:r.status,data}}

let busySync=null,again=false;
function sync(){if(busySync){again=true;return busySync}
 busySync=(async()=>{do{again=false;await syncOnce()}while(again)})().finally(()=>{busySync=null;refresh()});
 return busySync}
async function syncOnce(){
 try{
  const first=await call('GET','comments');
  if(!first.data||!Array.isArray(first.data['замечания'])){online=false;apiError=first.status===503&&first.data?first.data['ошибка']:'';return}
  online=true;apiError='';readStore();mem.cache=first.data['замечания'];mem.objs=first.data['объекты']||{};writeStore();
  while(true){readStore();const o=mem.ops[0];if(!o)break;const copy=JSON.stringify(o);
   const res=o.op==='add'?await call('POST','comments',o.rec):o.op==='del'?await call('DELETE','comments/'+o.id):o.op==='obj'?await call('POST','objects/'+o.id,o.body):await call('PATCH','comments/'+o.id,o.fields);
   // 404 при изменении: запись уже удалена, повторять незачем; остальные ошибки оставляем в очереди
   const ok=res.status===200,gone=res.status===404&&(o.op==='patch'||o.op==='del');
   if(!ok&&!gone){apiError=(res.data&&res.data['ошибка'])||('сервер ответил '+res.status);break}
   readStore();const head=mem.ops[0];if(!head)break;
   if(ok&&o.op==='add'){mem.cache=mem.cache.filter(r=>r.id!==res.data.id).concat(res.data);
    // пока отправляли, запись могли изменить
    if(JSON.stringify(head)!==copy){const f={};for(const k of['состояние','принято','текст'])if(head.rec[k]!==res.data[k])f[k]=head.rec[k];mem.ops[0]={op:'patch',id:res.data.id,fields:f};writeStore();continue}}
   else if(o.op==='obj'){if(o.body['статус'])mem.objs[o.id]=o.body;else delete mem.objs[o.id]}
   else if(ok&&o.op==='patch')mem.cache=mem.cache.map(r=>r.id===o.id?res.data:r);
   else mem.cache=mem.cache.filter(r=>r.id!==o.id);
   mem.ops.shift();writeStore()}
 }catch(e){online=false}}

const where=()=>online&&!mem.ops.length&&!apiError?'Сохранено в файле на этом компьютере':apiError?'Файл замечаний недоступен: '+apiError+'. Пока сохранено только в этом браузере':storageOk?'Сервер замечаний не отвечает: сохранено только в этом браузере':'Браузер не даёт сохранять: замечания пропадут после закрытия страницы';

/* ================= общий интерфейс ================= */
const hud=document.getElementById('hud');
const bAdd=btn('Замечание',()=>togglePlacing(),'pill');bAdd.id='szAdd';bAdd.title='Поставить замечание на место (C)';bAdd.setAttribute('aria-pressed','false');
const bList=btn('Список',()=>{if(list.hidden){setPlacing(false);closeCard();list.hidden=false;renderList();sync()}else list.hidden=true},'pill');bList.id='szListBtn';
// Локальные инструменты комментариев в боковом меню, не поверх компаса.
const reviewTools=el('div','sz-review-tools');reviewTools.append(bAdd,bList);
document.querySelector('#ui section').before(reviewTools);
const marks=el('div');marks.id='szMarks';
const box=(id,label)=>{const d=el('div','sz-box');d.id=id;d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-label',label);return d};
const card=box('szCard','Замечание'),list=box('szList','Список замечаний');
const toast=el('div');toast.id='szToast';toast.hidden=true;toast.setAttribute('role','status');
document.body.append(marks,list,card,toast);
marks.addEventListener('wheel',e=>{e.preventDefault();cv.dispatchEvent(new WheelEvent('wheel',e))},{passive:false});

let toastT=0;
function say(text,ms=3500){clearTimeout(toastT);toast.textContent=text;toast.hidden=!text;if(text&&ms)toastT=setTimeout(()=>toast.hidden=true,ms)}

let show=true;try{show=localStorage.getItem(KEY+'-show')!=='0'}catch{}
let placing=false,draft=null,openId=null;
const markPlacing=on=>{placing=on;bAdd.classList.toggle('on',on);bAdd.setAttribute('aria-pressed',on);document.body.classList.toggle('sz-placing',on)};
function setPlacing(on){markPlacing(on);
 if(on){list.hidden=true;closeCard(true);say(obj?'Щёлкни по объекту или земле под ним. Esc — отмена':'Щёлкни по земле или дому. Esc — отмена',0)}else{say('');if(draft)closeCard()}}
function togglePlacing(){if(PUB)return;
 if(placing||draft){setPlacing(false);closeCard();return}
 // на прогулке мышь захвачена: метка ставится туда, куда смотришь
 if(S.walking()&&document.pointerLockElement===cv){setPlacing(true);place(innerWidth/2,innerHeight/2);document.exitPointerLock();return}
 setPlacing(true)}
function closeCard(keepPlacing){card.hidden=true;card.replaceChildren();openId=null;if(draft){draft=null;if(!keepPlacing){markPlacing(false);say('')}}refresh()}

/* луч до того, что видно: меши сцены и отдельно земля/коробки домов */
const rc=new THREE.Raycaster(),ndc=new THREE.Vector2();
function pick(x,y){const r=cv.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1);camera.updateMatrixWorld();rc.setFromCamera(ndc,camera);
 const meshes=[];scene.traverseVisible(o=>{const m=o.material;if(o.isMesh&&m&&!(m.transparent&&(m.opacity<.3||!m.depthWrite)))meshes.push(o)});
 const inside=p=>!obj||!obj.iso||inPrism(obj.iso,p.x,p.z);
 let best=null,dist=6000;
 try{const hit=rc.intersectObjects(meshes,false).find(h=>h.distance<dist&&inside(h.point));if(hit){best=hit.point;dist=hit.distance}}catch(e){console.warn('raycast',e)}
 const g=S.hitAt(x,y);if(g&&inside(g)&&g.distanceTo(rc.ray.origin)<dist-.5)best=g;
 return best}

const r2=v=>Math.round(v*100)/100;
const clock=()=>{const m=Math.floor(state.min);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const context=()=>({'камера':{'позиция':camera.position.toArray().map(r2),'цель':controls.target.toArray().map(r2)},'сцена':{'дата':state.date,'время':clock()}});
const newRecord=(text,extra)=>({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),'время':new Date().toISOString(),'текст':text,...extra,'состояние':'новое','принято':false,'ответ':''});

function place(x,y){const p=pick(x,y);if(!p){say('Здесь нет поверхности: щёлкни по земле или дому');return}
 const text=draft?card.querySelector('textarea').value:'';
 draft={'точка':{x:r2(p.x),y:r2(p.y),z:r2(p.z)},lat:+(LAT0-p.z/KY).toFixed(6),lon:+(LON0+p.x/KX).toFixed(6),...context()};
 if(obj)draft.objectId=obj.o.id;
 openId=null;list.hidden=true;say('');
 const ta=el('textarea');ta.maxLength=4000;ta.placeholder='Что здесь не так или что добавить?';ta.value=text;ta.setAttribute('aria-label','Текст замечания');
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();save()}});
 card.replaceChildren(el('h2',null,obj?'Замечание: '+(obj.o['название']||obj.o['адрес']||'объект'):'Новое замечание'),ta,rowOf(btn('Сохранить',save,'on'),btn('Отмена',()=>setPlacing(false))),el('div','sz-meta','⌘+Enter — сохранить, Esc — отменить. Щелчок в другом месте переносит метку.'));
 card.hidden=false;refresh();setTimeout(()=>ta.focus(),0)}
async function save(){const ta=card.querySelector('textarea'),text=ta.value.trim();if(!draft||!text){ta.focus();return}
 const rec=newRecord(text,draft);draft=null;setPlacing(false);closeCard();
 await queue({op:'add',rec});say(where(),5000)}

const stateIndex=r=>Math.max(0,STATES.indexOf(r['состояние']));
const stateText=r=>r['принято']?'принято':r['состояние'];
 
function noteActions(r,onDelete){const out=[];
 if(!r['принято'])out.push(btn('Принято',()=>queue({op:'patch',id:r.id,fields:{'состояние':'сделано','принято':true}})));
 if(r['состояние']!=='новое'||r['принято'])out.push(btn('Вернуть',()=>queue({op:'patch',id:r.id,fields:{'состояние':'новое','принято':false}})));
 // удаление в два щелчка, без системного окна
 let armed=false;const del=btn('Удалить',()=>{if(!armed){armed=true;del.textContent='Точно удалить?';return}onDelete&&onDelete();queue({op:'del',id:r.id})});del.dataset.act='del';out.push(del);return out}
function openCard(id){setPlacing(false);openId=id;list.hidden=true;renderCard();card.hidden=false;sync()}
function renderCard(){const r=items().find(r=>r.id===openId);if(!r){card.hidden=true;openId=null;return}
 const parts=[el('h2',null,'Замечание '+r['номер']+' · '+stateText(r)),el('p',null,r['текст'])];
 if(r['ответ'])parts.push(el('p','sz-ans','Ответ: '+r['ответ']));
 const o=r['объект'];
 parts.push(el('div','sz-meta',[new Date(r['время']).toLocaleString('ru-RU'),o&&((r.objectId?'объект: ':'рядом: ')+o['название']+(o['расстояние_м']!=null&&!r.objectId?' ('+Math.round(o['расстояние_м'])+' м)':'')),r['квартал']].filter(Boolean).join(' · ')));
 const row=rowOf(...noteActions(r,()=>{openId=null;card.hidden=true}));
 if(r['камера']&&!mode)row.append(btn('Показать место',()=>go(r)));
 row.append(btn('Закрыть',()=>closeCard()));parts.push(row);
 if(!online||r.local)parts.push(el('div','sz-warn',where()));
 card.replaceChildren(...parts)}
function go(r){const c=r['камера'];
  
 if(!r['точка']&&r.objectId)return;
 if(!c)return;if(S.walking())S.setWalk(false);
 S.flyTo(new THREE.Vector3(...c['позиция']),new THREE.Vector3(...c['цель']),1.8)}
function renderList(){const all=items().sort((a,b)=>b['номер']-a['номер']);
 const lab=el('label','sz-row'),chk=el('input');chk.type='checkbox';chk.id='szShow';chk.checked=show;
 chk.addEventListener('change',()=>{show=chk.checked;try{localStorage.setItem(KEY+'-show',show?'1':'0')}catch{}refresh()});lab.append(chk,el('span',null,'Показывать метки на сцене'));
 const parts=[el('h2',null,'Замечания ('+all.length+')'),lab,el('div',online&&!mem.ops.length?'sz-meta':'sz-warn',where())];
 if(!all.length)parts.push(el('p','sz-meta','Пока пусто. Нажми «Замечание» и щёлкни по месту.'));
 for(const r of all){const b=btn(null,()=>{if(narrow())list.hidden=true;go(r)},'sz-item');const n=el('i','sz-s'+stateIndex(r),r['номер']),t=el('span',null,r['текст'].length>120?r['текст'].slice(0,120)+'…':r['текст']);
  t.append(el('small',null,stateText(r)+(r.objectId&&r['объект']?' · '+r['объект']['название']:r['квартал']?' · '+r['квартал']:'')+(r['ответ']?' · есть ответ':'')));b.append(n,t);parts.push(b)}
 parts.push(rowOf(btn('Закрыть',()=>list.hidden=true)));
 const top=list.scrollTop;list.replaceChildren(...parts);list.scrollTop=top}

/* ================= режим «Объекты»: отдельный экран со своим адресом #объекты[/id] ================= */
let reg=null,regError='',mode=false,obj=null,saved=null,filtered=[],run=0;
const filter={q:'',quarter:'',state:''};
const num=v=>typeof v==='number'&&isFinite(v);
// у половины домов в реестре нет названия
const title=o=>o['название']||o['адрес']||'Без названия ('+o.id+')';
 
let refs={};
async function loadRefs(){try{const r=await fetch('./refs.json',{cache:'no-store'});if(r.ok)refs=await r.json()}catch{}}
function refBlock(o){const box=el('div','sz-refs');
 const link=(href,text)=>{const a=el('a',null,text);a.href=href;a.target='_blank';a.rel='noreferrer noopener';return a};
 for(const r of refs[o.id]||[]){if(!/^https?:/.test(r.url))continue;const p=el('p');
  p.append(link(r.url,r['название']||r.url),el('span','sz-meta',' · '+[r['источник'],r['год'],r['проверено']?'':'не проверено'].filter(Boolean).join(' · ')));box.append(p)}
 if(!box.childNodes.length)box.append(el('p','sz-meta','Найденных фото пока нет.'));
 const more=el('p');
 const q=[o['название'],o['адрес'],'Белореченск'].filter(Boolean).join(' ');
 if(o['название']||o['адрес'])more.append(more.childNodes.length?' · ':'',link('https://www.google.com/search?tbm=isch&q='+encodeURIComponent(q),'Искать фото'));
 box.append(more);return box}
async function loadRegistry(){
 try{const r=await call('GET','registry');if(r.status===200&&Array.isArray(r.data&&r.data['объекты'])){reg=r.data;regError='';try{localStorage.setItem(KEY+'-registry',JSON.stringify(reg))}catch{}return}}catch{}
 try{reg=reg||JSON.parse(localStorage.getItem(KEY+'-registry'))}catch{}
 regError=reg?'':'Список объектов доступен, когда сцена открыта через server.py и реестр на месте.'}
const notesOf=(o,all)=>all.filter(r=>r.objectId===o.id||(!r.objectId&&r['объект']&&r['объект'].id===o.id&&r['объект']['расстояние_м']<=15));

/* ---------- экран режима ---------- */
const root=el('div');root.id='szMode';root.hidden=true;
const head=el('header'),aside=el('aside'),side=el('section'),cover=el('div','sz-cover');
const back=btn('Назад в город',()=>exitMode());back.id='szBack';
head.append(el('h1',null,'Объекты'),back);
aside.setAttribute('aria-label','Список объектов');side.setAttribute('aria-label','Объект');
root.append(cover,aside,side,head);document.body.appendChild(root);

const HASH='#объекты';
/* null: адрес городской; '' — список; иначе id объекта */
const fromHash=()=>{let h=location.hash;try{h=decodeURIComponent(h)}catch{}return h===HASH?'':h.startsWith(HASH+'/')?h.slice(HASH.length+1):null};
const cityUrl=()=>location.pathname+location.search;
const modeUrl=id=>cityUrl()+HASH+(id?'/'+id:'');
const setUrl=id=>{if(mode)history.replaceState(history.state,'',modeUrl(id))};

/* камера сцены остановилась (перелёт после загрузки, выхода из прогулки, перехода к метке) */
let settling=null;
const settled=()=>new Promise(done=>settling={done,key:'',since:0,n:0});
hooks.push(()=>{const s=settling;if(!s||document.getElementById('load').style.display!=='none')return;
 const key=[...camera.position.toArray(),...camera.quaternion.toArray()].map(v=>v.toFixed(3)).join();
 if(key!==s.key){s.key=key;s.since=performance.now();s.n=0;return}
 if(++s.n>=3&&performance.now()-s.since>150){settling=null;s.done()}});

/* вход: push — добавить шаг в историю, чтобы «назад» браузера выходило из режима */
async function enter(id,push=true){
 if(mode){if(id)select(id);return}
 const mine=++run;mode=true;
 const was={list:!list.hidden,card:openId};
 setPlacing(false);closeCard();list.hidden=true;say('');
 document.activeElement?.blur?.();
 if(push)history.pushState({szMode:true},'',modeUrl(id));
 document.body.classList.add('sz-mode');document.body.classList.toggle('sz-listing',!id);root.hidden=false;
 cover.hidden=false;cover.textContent='Загружаю объекты…';aside.replaceChildren();side.replaceChildren();side.hidden=true;side.classList.remove('min');
 if(S.walking())S.setWalk(false);
 refresh();
 await Promise.all([settled(),loadRegistry(),loadRefs()]);
 if(mine!==run)return;
 const play=document.getElementById('play');
 saved={...was,pos:camera.position.clone(),target:controls.target.clone(),near:camera.near,playing:play.getAttribute('aria-pressed')==='true'};
 if(saved.playing)play.click();
 saved.min=state.min;saved.w=state.w;
 // в осмотре объекта дождь и туман только мешают
 setWeather('clear');
 if(!reg){cover.textContent=regError;aside.replaceChildren(el('p','sz-warn',regError));return}
 buildList();
 let o=find(fromHash());
 if(!o&&!narrow()){let last='';try{last=localStorage.getItem(KEY+'-last')}catch{}o=find(last)||reg['объекты'].find(x=>num(x.x))||reg['объекты'][0]}
 if(o)select(o.id);else showList()}
const find=id=>id&&reg?reg['объекты'].find(o=>o.id===id):null;

/* «Назад в город»: если шаг в историю делали мы, возвращаемся по истории */
function exitMode(){if(!mode)return;if(history.state?.szMode){leave();history.back()}else{history.replaceState(null,'',cityUrl());leave()}}
function leave(){if(!mode)return;run++;mode=false;settling=null;setPlacing(false);closeCard();
 root.hidden=true;document.body.classList.remove('sz-mode','sz-listing');say('');
 const s=saved;saved=null;obj=null;dyn=null;ptr.clear();
 if(s){restore();showSky();scene.background=null;camera.clearViewOffset();
  camera.near=s.near;camera.updateProjectionMatrix();
  camera.position.copy(s.pos);controls.target.copy(s.target);camera.lookAt(controls.target);
  // flyTo заодно гасит начатый сценой перелёт и инерцию
  S.flyTo(s.pos.clone(),s.target.clone(),.01);
  setWeather(s.w);setTime(s.min);if(s.playing)document.getElementById('play').click();
  if(s.list){list.hidden=false;renderList()}else if(s.card)openCard(s.card)}
 refresh()}

function setWeather(w){if(state.w!==w)document.querySelector('#wx button[data-w="'+w+'"]')?.click()}

/* ---------- список ---------- */
let listBox=null,listCount=null,chips=null;
function apply(){const v=verdicts(),all=items(),q=filter.q.trim().toLowerCase().replace(/ё/g,'е');
 filtered=reg['объекты'].filter(o=>(!filter.quarter||o['квартал']===filter.quarter)
  &&(!filter.state||(filter.state==='*notes'?notesOf(o,all).length:filter.state.startsWith('*')?(v[o.id]&&v[o.id]['статус'])===filter.state.slice(1):o['состояние']===filter.state))
  &&(!q||(String(o['название'])+' '+String(o['адрес']||'')).toLowerCase().replace(/ё/g,'е').includes(q)))}
function buildList(){
 const pickBox=(label,value,options,set)=>{const s=el('select');s.setAttribute('aria-label',label);for(const[v,t]of options){const o=el('option',null,t);o.value=v;s.append(o)}s.value=value;s.addEventListener('change',()=>{set(s.value);fillList()});return s};
 const search=el('input');search.type='search';search.placeholder='Поиск по названию или адресу';search.value=filter.q;search.setAttribute('aria-label','Поиск');search.addEventListener('input',()=>{filter.q=search.value;fillList()});
 const uniq=k=>[...new Set(reg['объекты'].map(o=>o[k]).filter(Boolean))];
 const stateBox=pickBox('Состояние',filter.state.startsWith('*')?'':filter.state,[['','Любое состояние'],...uniq('состояние').map(k=>[k,k])],v=>filter.state=v);
 chips=el('div','sz-row sz-chips');chips.sel=stateBox;
 listCount=el('div','sz-row sz-meta');listBox=el('div');listBox.id='szItems';
 aside.replaceChildren(search,pickBox('Квартал',filter.quarter,[['','Все кварталы'],...uniq('квартал').map(k=>[k,k])],v=>filter.quarter=v),stateBox,chips,listCount,listBox);
 fillList()}
function fillList(){if(!listBox||!reg)return;apply();const all=items(),v=verdicts(),objs=reg['объекты'];
 const count=f=>objs.filter(f).length;
 chips.replaceChildren(...[['*notes','С замечаниями',count(o=>notesOf(o,all).length)],['*на доработку','На доработку',count(o=>v[o.id]?.['статус']==='на доработку')],['*принят','Принято',count(o=>v[o.id]?.['статус']==='принят')]].map(([key,label,n])=>{
  const on=filter.state===key,b=btn(label+' · '+n,()=>{filter.state=on?'':key;chips.sel.value='';fillList()},on?'on':'');b.setAttribute('aria-pressed',on);b.dataset.f=key;return b}));
 listCount.textContent='Показано '+filtered.length+' из '+objs.length;
 const top=listBox.scrollTop,focus=listBox.contains(document.activeElement)?document.activeElement.dataset.obj:null;
 listBox.replaceChildren(...filtered.map(o=>{const n=notesOf(o,all).length,mine=v[o.id]&&v[o.id]['статус'];
  const b=btn(null,()=>select(o.id),'sz-item');b.dataset.obj=o.id;if(obj&&obj.o.id===o.id)b.setAttribute('aria-current','true');const t=el('span',null,title(o));
  t.append(el('small',null,[o['адрес'],o['состояние'],mine,!num(o.x)||!num(o.z)?'нет координат':''].filter(Boolean).join(' · ')));b.append(t);
  if(n){const i=el('i','sz-s0',n);i.title='замечаний: '+n;b.append(i)}return b}),...(filtered.length?[]:[el('p','sz-meta','Ничего не найдено.')]));
 listBox.scrollTop=top;if(focus)listBox.querySelector('[data-obj="'+focus+'"]')?.focus()}
const reveal=()=>listBox?.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
function showList(){if(!mode)return;setPlacing(false);closeCard();document.body.classList.add('sz-listing');setUrl('');if(narrow())reveal()}

/* ---------- что именно показать: выпуклая призма из 16 граней вокруг контура ---------- */
const SIDES=16;
// строки_DB в реестре — номера строк в DB (не в массиве foot: часть домов сцена пропускает)
const dbLines=DB.trim().split('\n');
function contour(i){const cs=dbLines[i]?.split('|')[1];if(!cs)return[];const a=cs.split(',').map(Number),P=[];
 for(let k=0;k+1<a.length;k+=2){const lon=39.8+a[k]/1e6,lat=44.7+a[k+1]/1e6;P.push([(lon-LON0)*KX,-(lat-LAT0)*KY])}return P}
function prism(o){
 let pts=[],margin=2.5,street=false;
 if(o['тип']==='улица'){for(const r of roadLines)if(r.n===o['название']&&r.k!=='f')pts.push(...r.P);if(pts.length){street=true;margin=11}}
 if(!pts.length)for(const i of o['строки_DB']||[])pts.push(...contour(i));
 if(!pts.length){if(!num(o.x)||!num(o.z))return null;pts=[[o.x,o.z]];margin=RADIUS[o.id]||(o['тип']==='площадь'?30:12)}
 // одна из граней идёт вдоль самой длинной оси контура, чтобы прямоугольный дом не захватывал соседей
 let angle=0,area=Infinity;
 for(let k=0;k<45;k++){const a=k*Math.PI/90,c=Math.cos(a),s=Math.sin(a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,z]of pts){const u=x*c+z*s,w=z*c-x*s;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,w);v1=Math.max(v1,w)}
  const A=(u1-u0+1)*(v1-v0+1);if(A<area){area=A;angle=a}}
 const sides=[];for(let i=0;i<SIDES;i++){const a=angle+i*2*Math.PI/SIDES,c=Math.cos(a),s=Math.sin(a);sides.push({c,s,h:Math.max(...pts.map(p=>p[0]*c+p[1]*s))+margin})}
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;
 const radius=Math.max(...pts.map(p=>Math.hypot(p[0]-cx,p[1]-cz)))+margin;
 return{sides,cx,cz,radius,street}}
const inPrism=(p,x,z)=>p.sides.every(s=>x*s.c+z*s.s<=s.h+.05);
const isSky=o=>o.isMesh&&o.scale.x>1000;
const isStars=o=>{if(!o.isPoints)return false;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();return o.geometry.boundingSphere.radius>3000};
/* высота того, что стоит внутри призмы */
function topOf(P){const ground=H(P.cx,P.cz);let top=ground+3;const v=new THREE.Vector3(),m=new THREE.Matrix4(),sp=new THREE.Sphere();
 scene.updateMatrixWorld();
 scene.traverseVisible(o=>{if(!o.isMesh||isSky(o))return;const g=o.geometry,a=g.attributes.position;if(!a)return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);if(inPrism(P,v.x,v.z)){if(!g.boundingBox)g.computeBoundingBox();top=Math.max(top,v.y+Math.min(12,g.boundingBox.max.y))}}return}
  if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
  if(Math.hypot(sp.center.x-P.cx,sp.center.z-P.cz)>sp.radius+P.radius)return;
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(v.y>top&&v.y<ground+90&&inPrism(P,v.x,v.z))top=v.y}});
 return top-ground}

/* ---------- отделение объекта ----------
   Плоскости отсечения заставляли бы WebGPU заново собирать все шейдеры (страница вставала на десятки секунд).
   Поэтому шейдеры не трогаем: что целиком внутри призмы — остаётся как есть, что снаружи — выключается слоями,
   а пересекающее границу заменяется временной копией с теми же материалами и тем же набором атрибутов. */
let group=null;
const masks=new Map(),live=[],twins=new Map(),sp=new THREE.Sphere(),vA=new THREE.Vector3(),mA=new THREE.Matrix4();
const chain=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
/* треугольники геометрии, обрезанные гранями призмы: true — всё внутри, null — всё снаружи */
function clip(g,M,P){const e=M.elements,pos=g.attributes.position,nv=pos.count,np=P.sides.length;
 const pl=P.sides.map(s=>[s.c*e[0]+s.s*e[2],s.c*e[4]+s.s*e[6],s.c*e[8]+s.s*e[10],s.h-s.c*e[12]-s.s*e[14]]);
 const f=(p,i)=>p[3]-p[0]*pos.getX(i)-p[1]*pos.getY(i)-p[2]*pos.getZ(i);
 const code=new Uint32Array(nv);let any=0;
 for(let i=0;i<nv;i++){let c=0;for(let k=0;k<np;k++)if(f(pl[k],i)<0)c|=1<<k;code[i]=c;any|=c}
 if(!any)return true;
 const I=g.index,total=I?I.count:nv,from=g.drawRange.start,to=Math.min(total,from+g.drawRange.count);
 const out=[],src=[],remap=new Int32Array(nv).fill(-1);let n=0;
 const keep=i=>{if(remap[i]<0){remap[i]=n++;src.push(i,i,i,1,0,0)}return remap[i]};
 for(let t=from;t+2<to;t+=3){const a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2;
  if(code[a]&code[b]&code[c])continue;const or=code[a]|code[b]|code[c];
  if(!or){out.push(keep(a),keep(b),keep(c));continue}
  // вершины многоугольника — доли трёх углов исходного треугольника
  let poly=[[1,0,0],[0,1,0],[0,0,1]];
  for(let k=0;k<np&&poly.length;k++){if(!(or>>k&1))continue;const fa=f(pl[k],a),fb=f(pl[k],b),fc=f(pl[k],c),next=[];
   for(let j=0;j<poly.length;j++){const p=poly[j],q=poly[(j+1)%poly.length],dp=p[0]*fa+p[1]*fb+p[2]*fc,dq=q[0]*fa+q[1]*fb+q[2]*fc;
    if(dp>=0)next.push(p);if((dp<0)!==(dq<0)){const u=dp/(dp-dq);next.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u])}}
   poly=next}
  if(poly.length<3)continue;
  const ids=poly.map(w=>{src.push(a,b,c,w[0],w[1],w[2]);return n++});
  for(let j=1;j+1<ids.length;j++)out.push(ids[0],ids[j],ids[j+1])}
 if(!out.length)return null;
 const geo=new THREE.BufferGeometry();
 for(const[name,at]of Object.entries(g.attributes)){const s=at.itemSize,data=at.isInterleavedBufferAttribute?at.data.array:at.array,stride=at.isInterleavedBufferAttribute?at.data.stride:s,off=at.offset||0;
  const arr=new data.constructor(n*s),whole=!/^Float/.test(data.constructor.name);
  for(let v=0;v<n;v++){const q=v*6,a=src[q]*stride+off,b=src[q+1]*stride+off,c=src[q+2]*stride+off,wa=src[q+3],wb=src[q+4],wc=src[q+5];
   for(let k=0;k<s;k++){const x=data[a+k]*wa+data[b+k]*wb+data[c+k]*wc;arr[v*s+k]=whole?Math.round(x):x}}
  geo.setAttribute(name,new THREE.BufferAttribute(arr,s,at.normalized))}
 geo.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(out):new Uint16Array(out),1));
 geo.computeBoundingBox();geo.computeBoundingSphere();return geo}
/* копия повторяет положение и видимость оригинала */
function twin(o,copy){copy.castShadow=o.castShadow;copy.receiveShadow=o.receiveShadow;copy.renderOrder=o.renderOrder;copy.frustumCulled=o.frustumCulled;copy.matrixAutoUpdate=copy.matrixWorldAutoUpdate=false;copy.matrixWorld.copy(o.matrixWorld);return copy}
/* true — оставить оригинал, null — убрать, иначе чем заменить */
function meshPart(o,P){const g=o.geometry;if(!g.attributes.position)return null;
 if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
 if(sp.radius>4000)return null;
 let inside=true;for(const s of P.sides){const d=sp.center.x*s.c+sp.center.z*s.s;if(d-sp.radius>s.h)return null;if(d+sp.radius>s.h)inside=false}
 if(inside)return true;
 if(o.isSkinnedMesh||Array.isArray(o.material)||Object.keys(g.morphAttributes).length)return inPrism(P,sp.center.x,sp.center.z)||null;
 const c=clip(g,o.matrixWorld,P);if(c===true||!c)return c;
 return{src:o,copy:twin(o,new THREE.Mesh(c,o.material)),own:true}}
/* наборы одинаковых деталей: в копию той же вместимости (иначе другой шейдер) переносим только то, что внутри */
function instPart(o,P){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
 const inside=i=>{o.getMatrixAt(i,mA);vA.copy(g.boundingSphere.center).applyMatrix4(mA).applyMatrix4(o.matrixWorld);return inPrism(P,vA.x,vA.z)};
 // деревья и машины сцена переписывает на ходу (у них выключено отсечение по кадру)
 if(o.frustumCulled){let n=0;for(let i=0;i<o.count;i++)if(inside(i))n++;if(!n)return null;if(n===o.count)return true}
 let copy=twins.get(o);
 if(!copy){copy=new THREE.InstancedMesh(g,o.material,o.instanceMatrix.count);if(o.instanceColor)copy.instanceColor=new THREE.InstancedBufferAttribute(new o.instanceColor.array.constructor(o.instanceColor.array.length),o.instanceColor.itemSize);twins.set(o,copy)}
 twin(o,copy);let seen='';
 const update=()=>{if(copy.geometry!==o.geometry)copy.geometry=o.geometry;
  const key=o.count+':'+o.instanceMatrix.version+':'+(o.instanceColor?o.instanceColor.version:'');if(key===seen)return;seen=key;
  const a=o.instanceMatrix.array,b=copy.instanceMatrix.array;let n=0;
  for(let i=0;i<o.count;i++){if(!inside(i))continue;b.set(a.subarray(i*16,i*16+16),n*16);
   if(o.instanceColor){const s=o.instanceColor.itemSize;copy.instanceColor.array.set(o.instanceColor.array.subarray(i*s,i*s+s),n*s)}n++}
  copy.count=n;copy.instanceMatrix.needsUpdate=true;if(copy.instanceColor)copy.instanceColor.needsUpdate=true;if(n&&copy.frustumCulled)copy.computeBoundingSphere()};
 update();return{src:o,copy,update}}
/* струи фонтанов: точки снаружи уводим под землю */
function dotsPart(o,P){const at=o.geometry.attributes.position;
 if(o.frustumCulled||!o.isPoints){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);return inPrism(P,sp.center.x,sp.center.z)&&sp.radius<P.radius||null}
 const geo=o.geometry.clone(),to=geo.attributes.position;
 const update=()=>{for(let i=0;i<at.count;i++){const x=at.getX(i),z=at.getZ(i);to.setXYZ(i,x,inPrism(P,x,z)?at.getY(i):-1e5,z)}to.needsUpdate=true};
 update();return{src:o,copy:twin(o,new THREE.Points(geo,o.material)),own:true,update}}
function sync_(){for(const{src,copy,update}of live){update?.();copy.matrixWorld.copy(src.matrixWorld);
 // склеенные наборы сцена прячет только по расстоянию от городской камеры
 copy.visible=(src.name==='pf'||chain(src))&&!(copy.isInstancedMesh&&!copy.count)}}
function isolate(P){restore();scene.updateMatrixWorld();
 const all=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.layers.mask&&!isSky(o)&&!isStars(o))all.push(o)});
 group=new THREE.Group();group.name='sz-only';
 for(const o of all){
  // названия на сцене в осмотре не нужны
  const part=o.isSprite?null:o.isInstancedMesh?instPart(o,P):o.isMesh?meshPart(o,P):dotsPart(o,P);
  if(part===true)continue;
  masks.set(o,o.layers.mask);o.layers.disableAll();
  if(part){group.add(part.copy);live.push(part)}}
 scene.add(group);sync_();shadows()}
function restore(){if(!group)return;scene.remove(group);
 for(const[o,m]of masks)o.layers.mask=m;masks.clear();
 for(const p of live)if(p.own)p.copy.geometry.dispose();live.length=0;group=null;shadows()}
// тени в сцене пересчитываются по требованию
const shadows=()=>scene.traverse(o=>{if(o.isDirectionalLight&&o.shadow)o.shadow.needsUpdate=true});

/* ---------- нейтральный фон: небо и звёзды выключаются слоями, чтобы смена времени их не вернула ---------- */
const hidden=new Map(),BG=new THREE.Color();
function hideSky(){for(const o of scene.children)if((isSky(o)||isStars(o))&&!hidden.has(o)){hidden.set(o,o.layers.mask);o.layers.disableAll()}}
function showSky(){for(const[o,m]of hidden)o.layers.mask=m;hidden.clear()}

const view={az:.6,el:.5,d:100,fit:100,tx:0,ty:0,tz:0,spin:true};
/* свободная от панелей часть окна: по ней центрируем объект */
function freeArea(){const top=head.getBoundingClientRect().bottom;
 if(narrow()){const b=side.hidden?innerHeight:side.getBoundingClientRect().top;return{x:0,y:top,w:innerWidth,h:Math.max(80,b-top)}}
 const l=aside.getBoundingClientRect().right,r=side.hidden?innerWidth:side.getBoundingClientRect().left;return{x:l,y:top,w:Math.max(80,r-l),h:innerHeight-top}}
function frameCamera(){const f=freeArea();camera.setViewOffset(innerWidth,innerHeight,innerWidth/2-(f.x+f.w/2),innerHeight/2-(f.y+f.h/2),innerWidth,innerHeight);
 const t=Math.tan(camera.fov*Math.PI/360),half=Math.atan(t*Math.min(f.h,f.w*.92)/innerHeight),R=Math.hypot(obj.iso.radius*.9,obj.h/2),k=view.d/view.fit;
 view.fit=Math.max(14,R/Math.sin(half));view.d=view.fit*k}
function setCamera(){const c=Math.cos(view.el);controls.target.set(view.tx,view.ty,view.tz);
 camera.position.set(view.tx+view.d*c*Math.sin(view.az),view.ty+view.d*Math.sin(view.el),view.tz+view.d*c*Math.cos(view.az));
 camera.position.y=Math.max(camera.position.y,H(camera.position.x,camera.position.z)+1.5);camera.lookAt(controls.target);camera.updateMatrixWorld()}
// выполняется в каждом кадре сцены после её собственной навигации; вне режима сразу выходит
hooks.push(dt=>{if(!mode||!obj||!obj.iso)return;
 // applyAll сцены (время, погода) сбрасывает фон и туман, поэтому задаём их каждый кадр
 scene.background=BG.set('#4b525a').multiplyScalar(1/renderer.toneMappingExposure);scene.fog.density=0;
 sync_();if(view.spin&&!ptr.size&&!placing&&!draft)view.az+=dt*.22;setCamera()});
function relayout(){if(mode&&obj&&obj.iso){frameCamera();setCamera()}}
new ResizeObserver(relayout).observe(side);

function select(id){const o=find(id);if(!mode||!saved||!o)return;
 setPlacing(false);closeCard();
 const same=obj&&obj.o.id===id;obj=same?obj:{o,iso:prism(o),h:8};const iso=obj.iso;
 document.body.classList.remove('sz-listing');side.hidden=false;
 try{localStorage.setItem(KEY+'-last',id)}catch{}setUrl(id);
 apply();renderObject();side.scrollTop=0;
 cover.hidden=!!iso;
 if(iso){
  if(!same){
   obj.h=iso.street?8:topOf(iso);
   Object.assign(view,{tx:iso.cx,tz:iso.cz,ty:H(iso.cx,iso.cz)+obj.h*.4,el:iso.street?.85:iso.radius>50?.7:.42,spin:!matchMedia('(prefers-reduced-motion: reduce)').matches,d:view.fit});
   isolate(iso)}
  hideSky();renderSpin();frameCamera();setCamera()}
 else{restore();cover.textContent='У этого объекта нет координат: в 3D его не показать';camera.clearViewOffset()}
 fillList();reveal();refresh()}
function setTime(min){const t=document.getElementById('time');t.value=Math.round(min);t.dispatchEvent(new Event('input',{bubbles:true}));
 const s=side.querySelector('#szTime');if(s){s.value=Math.round(min);side.querySelector('#szClock').textContent=clock()}}
function step(n){if(!reg||!obj)return;apply();if(!filtered.length)return;let i=filtered.findIndex(o=>o.id===obj.o.id);i=i<0?0:(i+n+filtered.length)%filtered.length;select(filtered[i].id)}
function renderSpin(){const b=side.querySelector('#szSpin');if(b)b.textContent=view.spin?'Остановить облёт':'Облёт'}

let dyn=null;
function renderObject(){const o=obj.o,i=filtered.findIndex(x=>x.id===o.id);
 const dl=el('dl');const add=(k,v)=>{if(v!=null&&v!=='')dl.append(el('dt',null,k),el('dd',null,v))};
 add('Адрес',o['адрес']);add('Квартал',o['квартал']);add('Этажей (OSM)',o['этажей_OSM']);add('Высота стен, м',o['высота_стен_м']);add('Состояние',o['состояние']);add('Откуда известно',o['откуда_известно']);add('Что доделать',o['доделать']);
 const spin=btn(view.spin?'Остановить облёт':'Облёт',()=>{view.spin=!view.spin;renderSpin()});spin.id='szSpin';
 const time=el('input');time.type='range';time.id='szTime';time.min=0;time.max=1439;time.value=Math.floor(state.min);time.setAttribute('aria-label','Время суток');time.addEventListener('input',()=>setTime(+time.value));
 const clk=el('b',null,clock());clk.id='szClock';
 const ta=el('textarea');ta.id='szObjText';ta.maxLength=4000;ta.placeholder='Замечание об этом объекте';ta.setAttribute('aria-label','Замечание об объекте');
 const addNote=async()=>{const text=ta.value.trim();if(!text){ta.focus();return}ta.value='';await queue({op:'add',rec:newRecord(text,{objectId:o.id,'точка':null,lat:null,lon:null,...context()})});say(where(),4000)};
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();addNote()}});
 dyn={verdict:el('div','sz-row'),notes:el('div'),status:el('div','sz-warn')};
 const note=obj.iso?(obj.iso.street?'Улица показана полосой вдоль неё: в кадр попадает всё, что стоит в этой полосе.':'Всё вне контура объекта скрыто. То, что стоит вплотную, может попасть в кадр краем.'):'У объекта нет координат в реестре: показать его в 3D нельзя, но замечание оставить можно.';
 const toList=btn('Список',showList,'sz-only-narrow');
 const fold=btn(side.classList.contains('min')?'Развернуть':'Свернуть',()=>{const m=side.classList.toggle('min');fold.textContent=m?'Развернуть':'Свернуть';fold.setAttribute('aria-expanded',!m)},'sz-only-narrow');fold.id='szFold';
 const prev=btn('‹',()=>step(-1)),next=btn('›',()=>step(1));prev.setAttribute('aria-label','Предыдущий объект');next.setAttribute('aria-label','Следующий объект');
 const body=el('div','sz-body');
 body.append(dyn.verdict,
  ...(obj.iso?[rowOf(spin,btn('День',()=>setTime(780)),btn('Вечер',()=>setTime(1010)),btn('Ночь',()=>setTime(1380)),clk),time]:[]),
  el('h3',null,'Референсы'),refBlock(o),
  el('h3',null,'Замечания'),dyn.notes,ta,
  rowOf(btn('Добавить',addNote,'on'),...(obj.iso?[btn('С точкой на объекте',()=>togglePlacing())]:[])),dyn.status,
  dl,el('div','sz-meta',note));
 side.replaceChildren(
  Object.assign(rowOf(toList,prev,el('span','sz-meta',i>=0?(i+1)+' из '+filtered.length:''),next,fold),{className:'sz-row sz-nav'}),
  el('h2',null,title(o)),body);
 fillObject()}
function fillObject(){if(!dyn||!dyn.notes.isConnected)return;
 if(PUB){const h=side.querySelectorAll('h3');for(const e of[dyn.verdict,dyn.notes,dyn.status,...side.querySelectorAll('textarea'),side.querySelector('textarea')?.nextElementSibling,h[h.length-1]])e?.classList.add('sz-own')}const o=obj.o,mine=verdicts()[o.id]?.['статус']||'';
 const mk=(label,value)=>{const b=btn(label,()=>queue({op:'obj',id:o.id,body:{'статус':mine===value?'':value,'время':new Date().toISOString()}}),mine===value?'on':'');b.setAttribute('aria-pressed',mine===value);return b};
 dyn.verdict.replaceChildren(mk('Объект принят','принят'),mk('На доработку','на доработку'));
 const notes=notesOf(o,items()).sort((a,b)=>a['номер']-b['номер']);
 dyn.notes.replaceChildren(...(notes.length?notes.map(r=>{const d=el('div','sz-note');d.append(el('div','sz-meta','№'+r['номер']+' · '+stateText(r)+(r['точка']?' · с точкой':'')),el('p',null,r['текст']));if(r['ответ'])d.append(el('p','sz-ans','Ответ: '+r['ответ']));d.append(rowOf(...noteActions(r)));return d}):[el('p','sz-meta','Пока нет.')]));
 dyn.status.textContent=online&&!mem.ops.length?'':where()}

/* управление камерой вокруг объекта: своё, сцена этих касаний не видит */
const ptr=new Map();let pinch=0;
const zoom=k=>view.d=Math.min(view.fit*2.5,Math.max(view.fit*.25,view.d*k));
const stopSpin=()=>{if(view.spin){view.spin=false;renderSpin()}};
function objMove(e){const p=ptr.get(e.pointerId);if(!p)return;
 // отпускание могло потеряться (меню, другое окно): без нажатой кнопки не тащим
 if(e.pointerType==='mouse'&&!e.buttons){ptr.delete(e.pointerId);return}
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptr.size>=2){stopSpin();const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch&&d)zoom(pinch/d);pinch=d}
 else{if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>3)stopSpin();view.az-=dx*.0075;view.el=Math.min(1.45,Math.max(.05,view.el+dy*.006))}setCamera()}
addEventListener('wheel',e=>{if(!mode||e.target!==cv)return;e.preventDefault();e.stopImmediatePropagation();if(!obj||!obj.iso)return;
 const k=e.deltaMode===1?16:1,cl=v=>Math.max(-60,Math.min(60,v*k));
 // два пальца вбок по тачпаду — поворот, вверх-вниз и щипок — ближе/дальше
 if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){stopSpin();view.az+=cl(e.deltaX)*.006}else zoom(Math.exp(cl(e.deltaY)*(e.ctrlKey?.01:.004)));
 setCamera()},{capture:true,passive:false});
/* щипок трекпада в Safari приходит отдельными событиями */
let scale=1;
for(const n of['gesturestart','gesturechange'])addEventListener(n,e=>{if(!mode)return;e.preventDefault();e.stopImmediatePropagation();
 if(n==='gesturechange'&&obj&&obj.iso&&!ptr.size&&e.scale){zoom(scale/e.scale);setCamera()}scale=e.scale||1},{capture:true,passive:false});
addEventListener('lostpointercapture',e=>{if(mode&&!e.buttons)ptr.delete(e.pointerId)},true);
addEventListener('blur',()=>ptr.clear());
addEventListener('resize',()=>{relayout();dirty=true});

/* ================= метки поверх холста: двигаем только когда сдвинулась камера или окно ================= */
const pool=new Map();let shown=[],lastKey='',dirty=true,sig='';
function refresh(){const all=items();
 const open=all.filter(r=>!r['принято']&&r['состояние']!=='сделано').length;bList.textContent=open?'Список ('+open+')':'Список';
 const mine=mode?new Set(obj&&obj.iso?notesOf(obj.o,all).map(r=>r.id):[]):null;
 shown=all.filter(r=>r['точка']&&(mine?mine.has(r.id):show)).map(r=>({r,p:r['точка']}));
 if(draft)shown.push({r:{id:'draft','номер':'+','состояние':'новое'},p:draft['точка']});
 const ids=new Set(shown.map(s=>s.r.id));
 for(const[id,b]of pool)if(!ids.has(id)){b.remove();pool.delete(id)}
 for(const s of shown){let b=pool.get(s.r.id);if(!b){const id=s.r.id;b=btn('',()=>{if(id!=='draft')openCard(id)});b.dataset.id=id;pool.set(id,b);marks.appendChild(b)}
  b.className='sz-s'+stateIndex(s.r)+(s.r['принято']?' sz-acc':'');b.textContent=s.r['состояние']==='сделано'?'✓':s.r['номер'];
  b.title=s.r['текст']?'Замечание '+s.r['номер']+': '+stateText(s.r):'';b.setAttribute('aria-label',b.title||'Новая метка')}
 dirty=true;
 // открытые окна перерисовываем только при изменении данных, чтобы не сбивать «Точно удалить?»
 const next=JSON.stringify([all,verdicts(),online,apiError,mem.ops.length]);
 if(next!==sig){sig=next;if(openId)renderCard();if(!list.hidden)renderList();if(mode){fillList();if(obj)fillObject()}}}
const v=new THREE.Vector3();
function follow(){requestAnimationFrame(follow);if(!shown.length)return;
 camera.updateMatrixWorld();const key=camera.matrixWorld.elements.join()+camera.projectionMatrix.elements.join()+innerWidth+'x'+innerHeight;
 if(!dirty&&key===lastKey)return;dirty=false;lastKey=key;
 const rect=cv.getBoundingClientRect();
 for(const{r,p}of shown){const b=pool.get(r.id);v.set(p.x,p.y,p.z).applyMatrix4(camera.matrixWorldInverse);
  if(v.z>-camera.near){b.hidden=true;continue}
  v.applyMatrix4(camera.projectionMatrix);const x=rect.left+(v.x+1)/2*rect.width,y=rect.top+(1-v.y)/2*rect.height;
  b.hidden=x<-40||y<-10||x>innerWidth+10||y>innerHeight+40;
  if(!b.hidden)b.style.transform=`translate(${x.toFixed(1)}px,${(y-30).toFixed(1)}px)`}}

/* ================= щелчки и клавиши ================= */
// В режиме метки: щелчок без движения ставит метку, перетаскивание по-прежнему двигает камеру.
let press=null;const down=new Set();
addEventListener('pointerdown',e=>{if(e.target!==cv)return;down.add(e.pointerId);
 press=placing&&down.size===1&&e.button===0&&!e.ctrlKey&&!e.shiftKey?{id:e.pointerId,x:e.clientX,y:e.clientY,locked:document.pointerLockElement===cv}:null;
 // на прогулке щелчок мышью в режиме метки не должен захватывать мышь
 if(press&&!press.locked&&e.pointerType==='mouse'&&S.walking()){e.stopImmediatePropagation();e.preventDefault()}
 if(mode){e.stopImmediatePropagation();e.preventDefault();if(!obj||!obj.iso)return;document.activeElement?.blur?.();
  if(e.isPrimary)ptr.clear();try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});pinch=0}},true);
addEventListener('pointermove',e=>{if(press&&e.pointerId===press.id&&!press.locked&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>(e.pointerType==='touch'?10:5))press=null;
 if(mode&&ptr.has(e.pointerId)){e.stopImmediatePropagation();objMove(e)}},true);
const lift=e=>{down.delete(e.pointerId);const own=ptr.delete(e.pointerId);pinch=0;const p=press&&press.id===e.pointerId?press:null;if(p)press=null;
 if(own){e.stopImmediatePropagation();if(p&&e.type==='pointerup')place(e.clientX,e.clientY);return}
 if(!p||e.type!=='pointerup')return;
 // сцене сообщаем отмену: иначе щелчок покажет координаты, а двойной щелчок улетит к точке
 e.stopImmediatePropagation();cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId,pointerType:e.pointerType}));
 if(p.locked){place(innerWidth/2,innerHeight/2);document.exitPointerLock()}else place(e.clientX,e.clientY)};
addEventListener('pointerup',lift,true);addEventListener('pointercancel',lift,true);
addEventListener('keydown',e=>{
 const t=e.target,typing=t&&t.closest&&t.closest('input,textarea,select,[contenteditable]');
 if(e.code==='Escape'){if(placing||draft){setPlacing(false);closeCard()}else if(!card.hidden)closeCard();else if(!list.hidden)list.hidden=true;else if(mode){if(typing)t.blur();else exitMode()}else return;e.stopImmediatePropagation();return}
 if(typing)return;
 // в режиме «Объекты» клавиши города (H, V, WASD…) до сцены не доходят
 if(mode)e.stopImmediatePropagation();
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='KeyC'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(!mode||obj&&obj.iso&&!document.body.classList.contains('sz-listing'))togglePlacing();return}
 if(mode&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){e.preventDefault();step(e.code==='ArrowLeft'?-1:1)}},true);

readStore();refresh();follow();sync();
addEventListener('focus',()=>sync());addEventListener('online',()=>sync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
addEventListener('storage',e=>{if(e.key===KEY){readStore();refresh()}});
// ответы и вернувшийся сервер подхватываются сами
setInterval(()=>{if(!document.hidden)sync()},15000);
window.__szDebug={get obj(){return obj},get mode(){return mode},view,live,masks,freeArea,prism,registry:()=>reg};
// место и ракурс в адресной строке (?at=широта,долгота,высота камеры,широта,долгота,высота точки взгляда):
// обновление страницы возвращает туда же, ссылку можно сохранить
{const ll=v=>[(LAT0-v.z/KY).toFixed(6),(LON0+v.x/KX).toFixed(6),v.y.toFixed(1)];
 const xyz=(la,lo,h)=>new THREE.Vector3((lo-LON0)*KX,h,-(la-LAT0)*KY);
 const others=()=>location.search.slice(1).split('&').filter(q=>q&&!q.startsWith('at='));
 const q=new URLSearchParams(location.search).get('at'),n=q?q.split(',').map(Number):[];
 // восстанавливаем из первого же кадра: раньше нельзя, стартовый перелёт сцены перебил бы камеру
 let last='',restore=n.length===6&&n.every(isFinite);
 const dir=new THREE.Vector3(),look=new THREE.Vector3();
 // адрес пишем по часам, а не по шагу кадра: при загрузке сцена прогоняет кадры пачкой
 let next=performance.now()+3000;
 // ставим сразу, без перелёта: при редких кадрах (фоновая вкладка, слабое устройство) перелёт не успевал,
 // и адрес переписывался промежуточным положением; flyTo на то же место гасит стартовый перелёт
 hooks.push(dt=>{if(restore){restore=false;last=q;const p=xyz(n[0],n[1],n[2]),t=xyz(n[3],n[4],n[5]);
   camera.position.copy(p);controls.target.copy(t);camera.lookAt(t);S.flyTo(p,t.clone(),.01);next=performance.now()+2000;return}
  if(mode||performance.now()<next)return;next=performance.now()+600;
  if(S.walking())look.copy(camera.position).addScaledVector(camera.getWorldDirection(dir),20);else look.copy(controls.target);
  const at=[...ll(camera.position),...ll(look)].join(',');if(at===last)return;last=at;
  history.replaceState(history.state,'',location.pathname+'?'+[...others(),'at='+at].join('&')+location.hash)});
}
}

if(window.__sz)init(window.__sz);else addEventListener('sz-ready',()=>init(window.__sz),{once:true});
