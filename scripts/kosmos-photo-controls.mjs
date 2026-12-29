// Контрольные точки wm-3701210, снимок CC BY-SA 3.0 osadvol, пиксели 1024×768.
// Координаты модели повторяют фасадные параметры src/blocks/kosmos.js, не выводятся из фото.
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {ll}=await import('../src/core/geo.js');
const {H}=await import('../src/core/height.js');
const O=[-205.2,-242.45],RY=Math.atan2(-.881,.474),c=Math.cos(RY),s=Math.sin(RY);
const at=(x,z)=>[O[0]+x*c+z*s,O[1]-x*s+z*c];
const BX=1.2,SAG=2.4,HC=4,R=(HC*HC+SAG*SAG)/(2*SAG),CZ=SAG-R,TH=Math.asin(HC/R);
const bay=Array.from({length:17},(_,i)=>{const a=-TH+2*TH*i/16;return[BX+R*Math.sin(a),CZ+R*Math.cos(a)]});
const front=[[-10.95,0],...bay,[11,0]],side=[[11,0],[11,-5.4],[12.3,-5.4]];
for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;side.push([12.3+1.8*Math.sin(a),-7.2+1.8*Math.cos(a)])}
side.push([13.5,-11.9]);const back=[[13.5,-11.9],[9.2,-11.65],[-9.2,-10.5],[-11.9,-10.7],[-10.95,0]];
const all=[...front,...side.slice(1),...back.slice(1,-1)];
const base=Math.max(...all.map(p=>H(...at(...p))))+.05;
const point=(x,y,z)=>{const p=at(x,z);return[p[0],base+y,p[1]]};
const G=4.2,FH=3.4,TOP=G+4*FH,UB=G+FH+.35;
const controls=[
 ['левый верх карниза',point(-12.38,TOP+.7,1.13),[132,22],'fit'],
 ['правый верх карниза',point(11,TOP+.7,.12),[894,125],'fit'],
 ['левый край нижней витрины, цоколь',point(-10.95,.8,.2),[122,710],'fit'],
 ['правый край нижней витрины, цоколь',point(11,.8,.2),[943,692],'fit'],
 ['стык левого крыла с эркером, верх',point(-2.75,TOP+.7,1.13),[475,60],'fit'],
 ['правый край эркера, верх',point(5.2,TOP+.7,.12),[722,106],'fit'],
 ['пояс 4-го этажа, левый верх',point(-12.38,G+3*FH+.6,1.13),[123,145],'check'],
 ['пояс 3-го этажа, левый верх',point(-12.38,G+2*FH+.6,1.13),[110,264],'check'],
 ['пояс 4-го этажа, правый верх',point(11,G+3*FH+.6,.12),[905,232],'check'],
 ['пояс 3-го этажа, правый верх',point(11,G+2*FH+.6,.12),[914,335],'check'],
 ['нижний левый выступ остекления',point(-12.38,UB,1.13),[94,419],'check'],
 ['центр верхней дуги эркера',point(BX,TOP+.7,SAG+.12),[625,33],'check'],
];
const [x,z]=ll(44.762811,39.869840),radius=22,grid=[];
for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++)grid.push(H(x+dx,z+dz));
// Canon S5 IS, original 2448px; focal-plane Y resolution 14485.2071 px/in, 6mm.
const fov=2*Math.atan((2448/14485.207100591717*25.4)/(2*6))*180/Math.PI;
console.log(JSON.stringify([{id:'wm-3701210',width:1024,height:768,initial:{x,z,heading:72.71,pitch:13.78,eye:1.87,fov,fixedFov:true,maxShift:20},heightGrid:grid,gridRadius:radius,controls:controls.map(([label,world,pixel,role])=>({label,world,pixel,role}))}]));
