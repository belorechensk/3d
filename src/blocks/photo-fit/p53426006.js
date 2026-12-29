// Подгонка по снимку Commons 53426006 (09.09.2010), виден и на 3548070 (10.09.2013):
// дом DB 431 за площадью — арочный первый этаж, низкое крыло слева и двухэтажная часть справа
// под красными вальмовыми крышами. Размеры оценены по кадру. См. docs/photo-fit/53426006.md.
import {THREE} from '../../core/loader.js';
import {DB} from '../../data/db.js';
import {parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {geoFrom} from '../../core/draping.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{const P=parse(DB.trim().split('\n')[431].split('|')[1]);
 const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
 // фасад — длинная грань со стороны площади; x растёт слева направо для зрителя
 const E=P.map((a,i)=>{const b=P[(i+1)%P.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];return{a,b,m,L:Math.hypot(b[0]-a[0],b[1]-a[1])}});
 const F=E.filter(e=>e.L>18).sort((p,q)=>q.m[1]-p.m[1])[0],L=F.L;
 let n=[-(F.b[1]-F.a[1])/L,(F.b[0]-F.a[0])/L];if(n[0]*(F.m[0]-c[0])+n[1]*(F.m[1]-c[1])<0)n=[-n[0],-n[1]];
 const ry=Math.atan2(n[0],n[1]),u=[Math.cos(ry),-Math.sin(ry)],D=2*Math.abs((F.m[0]-c[0])*n[0]+(F.m[1]-c[1])*n[1]);
 const A=[F.m[0]-u[0]*L/2,F.m[1]-u[1]*L/2],W=(x,o)=>[A[0]+u[0]*x+n[0]*o,A[1]+u[1]*x+n[1]*o];
 const ys=P.map(p=>H(...p)),y0=Math.max(...ys),low=Math.min(...ys)-.4;
 const g=new THREE.Group(),wall=M('#e9e4d8',{roughness:.88}),white=M('#f3f1ea',{roughness:.75}),salmon=M('#c98770',{roughness:.85}),
   dark=M('#4a3a36',{roughness:.6,side:THREE.DoubleSide}),pane=M('#43525f',{roughness:.25,metalness:.3}),roof=M('#9c3f42',{roughness:.55,metalness:.25,side:THREE.DoubleSide});
 const box=(w,h,d,m,x,y,o)=>{const p=W(x,o),q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(p[0],y0+y,p[1]);q.rotation.y=ry;g.add(q);return q};
 const flat=(shape,m,x,o)=>{const p=W(x,o),q=new THREE.Mesh(new THREE.ShapeGeometry(shape,10),m);q.position.set(p[0],y0,p[1]);q.rotation.y=ry;g.add(q)};
 const arch=(x,w,h)=>{const s=(hw,top)=>{const q=new THREE.Shape();q.moveTo(-hw,0);q.lineTo(hw,0);q.lineTo(hw,top-hw);q.absarc(0,top-hw,hw,0,Math.PI,false);q.closePath();return q};
   flat(s(w/2+.28,h+.28),salmon,x,.03);flat(s(w/2,h),dark,x,.05);box(w,.08,.05,white,x,h-w/2,.07);box(.07,h-.1,.05,white,x,(h-.1)/2,.07)};
 const part=(x0,x1,h)=>{const w=x1-x0,x=(x0+x1)/2;box(w,h+y0-low,D,wall,x,(h-y0+low)/2,-D/2);
   box(w+.3,.22,D+.3,white,x,h-.11,-D/2);
   const v=(xx,o,y)=>{const p=W(xx,o);return[p[0],y0+y,p[1]]},e=.45,rise=1.9,t=Math.min(w/2+e,D/2+e);
   const a=v(x0-e,e,h),b=v(x1+e,e,h),d=v(x1+e,-D-e,h),f=v(x0-e,-D-e,h),r=v(x0-e+t,-D/2,h+rise),s=v(x1+e-t,-D/2,h+rise);
   for(const q of[[a,b,s],[a,s,r],[d,f,r],[d,r,s],[b,d,s],[f,a,r]])g.add(new THREE.Mesh(geoFrom(q.flat(),[0,0,1,0,.5,1]),roof))};
 const X=10.2;// стык крыльев
 part(0,X,4.6);part(X,L,7.7);
 for(const x of[1.9,5.1,8.3])arch(x,2.3,3.5);
 for(const x of[12.1,15.4])arch(x,2.3,3.3);
 // второй этаж: тройные окна над арками и розоватые вставки под ними
 for(const x of[12.1,15.4]){box(2.5,.85,.06,salmon,x,4.4,.03);box(2.5,1.75,.08,white,x,5.75,.04);for(const s of[-.78,0,.78])box(.66,1.55,.06,pane,x+s,5.75,.08)}
 box(L-X,.18,.14,white,(X+L)/2,3.85,.06);
 // правее кадр закрыт деревом: обычные окна без арок
 for(let x=18.8;x<L-1;x+=2.9)for(const y of[1.8,5.6]){box(1.25,1.65,.07,white,x,y,.035);box(1.07,1.47,.06,pane,x,y,.075)}
 const model=bake(g);model.name='dom-arki-po-snimku';
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(model)}

// Ленина, 135 (DB 463), кадр 53426000: две белые водосточные трубы на фасаде, воронки под карнизом.
{const P=parse(DB.trim().split('\n')[463].split('|')[1]);
 const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
 const E=P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])<0)n=[-n[0],-n[1]];return{L,m,n}});
 const F=E.filter(e=>e.L>20).sort((a,b)=>b.n[0]-a.n[0])[0],ry=Math.atan2(F.n[0],F.n[1]),u=[Math.cos(ry),-Math.sin(ry)];
 const y0=Math.max(...P.map(p=>H(...p))),g=new THREE.Group(),pipe=M('#e4e5de',{roughness:.5,metalness:.25});
 const k=Math.floor((F.L-1.2)/3.3);
 for(const s of[-F.L/2+.55,(2.5-(k-1)/2)*3.3]){const x=F.m[0]+u[0]*s+F.n[0]*.3,z=F.m[1]+u[1]*s+F.n[1]*.3;
   const t=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,6.4,8),pipe);t.position.set(x,y0+3.4,z);g.add(t);
   const f=new THREE.Mesh(new THREE.CylinderGeometry(.16,.07,.3,8),pipe);f.position.set(x,y0+6.7,z);g.add(f)}
 const model=bake(g);model.name='vodostoki-lenina-135';LM.add(model)}
