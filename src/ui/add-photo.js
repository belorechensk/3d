// «Замечание на карте»: по желанию отмечают место, затем открывается Яндекс Форма (фото и место не обязательны).
// Файлы принимает и хранит Яндекс; на карту они попадают только после нашей проверки.
import {cv,hitAt} from './navigation.js';
import {setUiHidden} from './panel.js';
import {choose} from './view-modes.js';

const FORM='https://forms.yandex.ru/u/6b3354332c4f89439fdd8cb6/';
const PLACE_FIELD='answer_short_text_9008997780790140'; // «Где снято?»
const LAT0=44.7607,LON0=39.8728,KX=79202,KY=111132;

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const button=(text,fn,cls)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};

const bar=el('div');bar.id='addPhotoBar';bar.hidden=true;bar.setAttribute('role','status');
bar.append(el('span',null,'Нажмите место на карте (не обязательно)'),button('Без точки',()=>open()),button('Отмена',()=>stop()));
const modal=el('div');modal.id='addPhotoModal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-label','Замечание на карте');
const box=el('div','ap-box'),head=el('div','ap-head'),link=el('a',null,'Открыть в новой вкладке'),frameWrap=el('div','ap-frame');
link.target='_blank';link.rel='noopener noreferrer';
head.append(el('strong',null,'Замечание на карте'),link,button('×',()=>close(),'ap-close'));
box.append(head,frameWrap);
modal.append(box);document.body.append(bar,modal);

let picking=false,down=null;
function start(){choose('navigate');setUiHidden(true);picking=true;bar.hidden=false}
function stop(){picking=false;bar.hidden=true;down=null}
function open(point){
 stop();
 const url=FORM+(point?'?'+PLACE_FIELD+'='+encodeURIComponent(point):'');
 const frame=el('iframe');frame.title='Форма замечаний и фото';frame.referrerPolicy='no-referrer';
 frame.src=url+(point?'&':'?')+'iframe=1';
 link.href=url;frameWrap.replaceChildren(frame);modal.hidden=false;
}
// форма сообщает свою высоту: подгоняем рамку, чтобы не было пустого хвоста
addEventListener('message',e=>{
 const frame=frameWrap.querySelector('iframe');
 if(!frame||e.source!==frame.contentWindow||!/^https:\/\/forms\.yandex\.(ru|com)$/.test(e.origin))return;
 let d=e.data;try{if(typeof d==='string')d=JSON.parse(d)}catch{return}
 const h=Number(d?.['iframe-height']??d?.height);
 if(h>300&&h<5000)frame.style.height=Math.ceil(h)+'px';
});
function close(){modal.hidden=true;frameWrap.replaceChildren()}

cv.addEventListener('pointerdown',e=>{down=picking&&e.isPrimary?{x:e.clientX,y:e.clientY}:null});
cv.addEventListener('pointerup',e=>{
 if(!picking||!down||!e.isPrimary)return;
 const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;
 if(moved>(e.pointerType==='touch'?10:5))return; // это было перетаскивание карты
 const g=hitAt(e.clientX,e.clientY);if(!g)return;
 open((LAT0-g.z/KY).toFixed(6)+', '+(LON0+g.x/KX).toFixed(6));
});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!modal.hidden)close();else if(picking)stop()});

const corner=button('Замечание',start,'ap-add');corner.id='noteBtn';corner.append(el('span','long',' на карте'));
document.body.append(corner);
document.getElementById('photoOverview').before(button('+ Добавить своё фото',start,'ap-add'));
