// Подгонка по снимку wm-3548067 (10.09.2013): щиты, буквы на витраже, ограждение и наклонные опоры фасада «Кристалла».
// Положения сняты с кадра при калиброванной камере (±0,3 м). Фотографии людей и логотипы не переносим. См. docs/photo-fit/wm-3548067.md.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{const A=[-305.6,-604.6],B=[-287.3,-585.3],L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-u[1],u[0]],ry=Math.atan2(n[0],n[1]);
 const ground=Math.max(...[A,B,[-290.3,-619.1],[-271.9,-599.9]].map(p=>H(...p)));
 const g=new THREE.Group(),W=(x,o)=>[A[0]+u[0]*x+n[0]*o,A[1]+u[1]*x+n[1]*o];
 // пиксели кадра 1024×768 -> метры по фасаду и высоте
 const X=px=>(px-25)/958*L,Y=py=>ground+(655-py)/36;
 const put=(q,x,y,o)=>{const p=W(x,o);q.position.set(p[0],y,p[1]);q.rotation.y=ry;g.add(q);return q};
 const sign=(x0,x1,y0,y1,bg,draw,o=.2)=>{const w=X(x1)-X(x0),h=(y1-y0)/36,cw=Math.min(1024,Math.round(w*96)),ch=Math.max(40,Math.round(h*96));
  const t=canvasTex((c,cw,ch)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,cw,ch)}else c.clearRect(0,0,cw,ch);c.textAlign='center';c.textBaseline='middle';draw(c,cw,ch)},cw,ch,true,false);
  put(new THREE.Mesh(new THREE.PlaneGeometry(w,h),M('#ffffff',{map:t,roughness:.75,transparent:!bg,alphaTest:bg?0:.4})),(X(x0)+X(x1))/2,(Y(y0)+Y(y1))/2,o)};
 const txt=(c,s,x,y,px,col,mw)=>{c.fillStyle=col;c.font=`800 ${px}px "Golos Text",Arial,sans-serif`;c.fillText(s,x,y,mw)};
 const words=(lines,col)=>(c,w,h)=>lines.forEach((s,i)=>txt(c,s,w/2,h*(i+.5)/lines.length,Math.min(h/lines.length*.86,w*.19),col,w*.96));
 // жёлтые буквы прямо на стекле
 sign(438,598,386,410,null,(c,w,h)=>[...'МЕБЕЛЬ'].forEach((s,i)=>txt(c,s,w*(i+.5)/6,h/2,h*.95,'#e6e65a',w/7)));
 for(const[x0,x1,l]of[[98,164,['КРОВАТИ']],[166,228,['СПАЛЬНИ']],[230,292,['КОМОДЫ']],[298,354,['ШКАФЫ','КУПЕ']],[360,418,['КОРПУСНАЯ','МЕБЕЛЬ']],
  [640,698,['МЯГКАЯ','МЕБЕЛЬ']],[702,756,['ТВ','ТУМБЫ']],[758,814,['ДЕТСКИЕ','СПАЛЬНИ']]])sign(x0,x1,433,462,null,words(l,'#e8d25e'));
 // центральный щит за ограждением
 sign(424,626,414,468,'#9fb2c4',(c,w,h)=>{txt(c,'МЕБЕЛЬНЫЙ ЦЕНТР',w/2,h*.2,h*.17,'#eef2f6',w*.6);txt(c,'МИР',w/2,h*.48,h*.34,'#f6f8fa',w*.5);txt(c,'МЕБЕЛИ',w/2,h*.78,h*.3,'#f6f8fa',w*.6)},.14);
 const rail=M('#d7dbdd',{roughness:.5,metalness:.3});
 const bar=(px0,px1,py,h=.05,o=.34)=>put(new THREE.Mesh(new THREE.BoxGeometry(X(px1)-X(px0),h,.05),rail),(X(px0)+X(px1))/2,Y(py),o);
 bar(420,636,461);bar(420,636,490,.08);for(let px=420;px<=636;px+=12)put(new THREE.Mesh(new THREE.BoxGeometry(.03,(490-461)/36,.03),rail),X(px),(Y(461)+Y(490))/2,.34);
 // пояс первого этажа
 sign(25,262,492,523,'#1c3f8e',(c,w,h)=>{txt(c,'БАНК КУБАНЬ КРЕДИТ',w/2,h*.27,h*.34,'#f2f4f8',w*.7);txt(c,'КАССА ПО ПРИЁМУ ПЛАТЕЖЕЙ',w/2,h*.72,h*.42,'#f2f4f8',w*.95)},.27);
 sign(262,798,492,525,'#e9e6dc',(c,w,h)=>{txt(c,'КРИСТАЛЛ',w*.34,h*.54,h*.8,'#6a5434',w*.31);txt(c,'ЮВЕЛИРНЫЙ МАГАЗИН',w*.75,h*.54,h*.58,'#7d8288',w*.37)},.27);
 sign(800,868,496,524,'#f4f4f2',(c,w,h)=>{txt(c,'БАНК КУБАНЬ КРЕДИТ',w/2,h*.25,h*.22,'#1c3f8e',w*.94);txt(c,'БАНКОМАТ',w/2,h*.66,h*.45,'#c22a2a',w*.94)},.29);
 sign(870,962,498,522,'#cfe04a',words(['ВИДЕОНАБЛЮДЕНИЕ','СИСТЕМА БЕЗОПАСНОСТИ'],'#234017'),.29);
 sign(115,215,461,488,'#eef0f2',words(['ЮВЕЛИРНАЯ','МАСТЕРСКАЯ'],'#31446e'),.22);
 // первый этаж: вывески, реклама и наклонные синие опоры
 sign(92,172,528,560,'#d9c36a',words(['ЮВЕЛИРНАЯ','МАСТЕРСКАЯ'],'#3a3020'));
 sign(28,90,530,582,'#b23a34',words(['МИР','МЕБЕЛИ'],'#f4efe6'));
 sign(246,264,528,612,'#efece4',(c,w,h)=>[...'МЕБЕЛЬ'].forEach((s,i)=>txt(c,s,w/2,h*(i+.5)/6,h/6.4,'#b8262a',w)),.22);
 sign(620,738,528,620,'#24262c',(c,w,h)=>{txt(c,'до −35%',w*.72,h*.42,h*.2,'#f1ece6',w*.5);c.fillStyle='#6b4a3c';c.beginPath();c.ellipse(w*.24,h*.6,w*.2,h*.45,0,0,7);c.fill();c.fillStyle='#c9a18a';c.beginPath();c.ellipse(w*.26,h*.42,w*.11,h*.22,0,0,7);c.fill()},.16);
 sign(804,874,553,578,'#2f6fc0',words(['КРОШКА'],'#f4f6f8'),.22);
 sign(806,878,530,551,'#e8e2d0',words(['ИГРУШКИ'],'#a03a3a'),.2);
 const strut=M('#203a72',{roughness:.6});
 for(const[px,lean]of[[255,-1],[412,1],[598,-1],[772,1]]){const h=Y(525)-ground,dx=.75*lean,m=new THREE.Mesh(new THREE.BoxGeometry(.34,Math.hypot(h,dx),.16),strut);
  put(m,X(px),ground+h/2,.2);m.rotation.order='YXZ';m.rotation.z=-Math.atan2(dx,h)}
 const model=bake(g);model.name='photo-fit-wm-3548067';LM.add(model);
}
