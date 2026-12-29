// Погода и состояние сцены
import {WH} from '../data/weather.js';
import {lerp} from '../core/geo.js';
import {MSK} from '../core/sun.js';
import {buildPipe} from '../core/post.js';

buildPipe();

/* ================= weather ================= */
const WX={
 fc:{t:'По прогнозу'},
 clear:{t:'Ясно',cloud:.04,dens:.3,fog:.00012,rain:0,snow:0,wet:0},
 cloudy:{t:'Облачно',cloud:.55,dens:.6,fog:.00028,rain:0,snow:0,wet:0},
 rain:{t:'Дождь',cloud:1,dens:1,fog:.0011,rain:1,snow:0,wet:1},
 fog:{t:'Туман',cloud:1,dens:1,fog:.0045,rain:0,snow:0,wet:.5},
 snow:{t:'Снег',cloud:1,dens:.9,fog:.0017,rain:0,snow:1,wet:.2}};
const CODE={0:'ясно',1:'преимущественно ясно',2:'переменная облачность',3:'пасмурно',45:'туман',48:'изморозь',51:'морось',53:'морось',61:'слабый дождь',63:'дождь',65:'сильный дождь',55:'морось',56:'ледяная морось',57:'ледяная морось',66:'ледяной дождь',67:'ледяной дождь',71:'слабый снег',73:'снег',75:'сильный снег',77:'снежная крупа',80:'ливень',81:'ливень',82:'сильный ливень',85:'снегопад',86:'сильный снегопад',95:'гроза',96:'гроза с градом',99:'гроза с градом'};
const SNOW=[71,73,75,77,85,86];
function fcAt(min){const h=min/60;const i=Math.min(22,Math.floor(h)),t=h-i;const g=k=>lerp(WH[k][i],WH[k][Math.min(23,i+1)],t);const near=WH.code[Math.min(23,Math.round(h))];
 const cc=g('cc')/100,vis=g('vis'),pr=g('pr');return{cloud:Math.min(1,cc),dens:.5+.5*cc,fog:Math.max(.00011,3.2/vis)*(near===45?2.2:1),rain:Math.min(1,pr*3),snow:SNOW.includes(near)?1:0,wet:Math.min(1,pr*5+(near>=51?.5:.1)),temp:g('t'),code:near,vis}}
const state={min:720,date:'',w:'fc'};

/* ================= UI ================= */
const $=id=>document.getElementById(id);
function mskNow(){const d=new Date(Date.now()+MSK);return{date:d.toISOString().slice(0,10),min:d.getUTCHours()*60+d.getUTCMinutes()}}
const SEAS=m=>m===12||m<=2?{n:'Зима: деревья без листвы',c:'#a89888',k:.85,leaf:false}:m<=4?{n:'Весна',c:'#a6c46a',k:.92,leaf:true}:m<=9?{n:'Лето, фонтаны работают',c:'#6f9a48',k:1,leaf:true,fountain:true}:{n:'Осень',c:'#c99a45',k:.95,leaf:true};

export {state,$,mskNow,WX,CODE,fcAt,SEAS};
