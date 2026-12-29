// applyAll: свет, небо, сезон по времени
import {THREE} from '../core/loader.js';
import {WH} from '../data/weather.js';
import {lerp,smooth} from '../core/geo.js';
import {RAD,hm,msOf,riseSet,rum,sunPos} from '../core/sun.js';
import {renderer} from '../core/renderer.js';
import {NT,dome,domeMat,hemi,night,ntC,ntDome,ntDomeM,ntLightDir,ntMoonDir,scene,setCurW,setNight,sky,sun,uNight,uSnow,uWet} from '../core/scene.js';
import {winMats} from '../buildings/houses.js';
import {nightHooks,setFlowerOn,setParkOn} from '../landmarks/common.js';
import {placeTrees} from '../vegetation/maples.js';
import {headM,poolM} from '../lights/street-lamps.js';
import {lightM,movers,pfBlob,pfBlobSet,tailM} from '../traffic/traffic.js';
import {jets,pMat,precip} from './precipitation.js';
import {envDome,envSky,ntBloom,pfSh,quality,setEnvDirty} from '../core/post.js';
import {$,CODE,SEAS,WX,fcAt,mskNow,state} from './weather.js';
import {late} from '../core/late.js';
import {drawClock} from '../ui/clock.js';

let rs=[null,null],curSeason=null,curWx=null;
const sunDir=new THREE.Vector3(0,1,0),cA=new THREE.Color(),cB=new THREE.Color(),fogC=new THREE.Color();
function applyAll(dateChanged){
 if(!state.date)state.date=mskNow().date;
 if(dateChanged||(rs[0]===null&&rs[1]===null))rs=riseSet(state.date);
 const fcOk=state.date===WH.date,now=fcOk?fcAt(state.min):null;
 // осадки, туман и тучи в сцене не рисуем: всегда ясно, погода остаётся только текстом
 const W={...WX.clear,fog:0};setCurW(W);
 const sp=sunPos(msOf(state.date,state.min));
 const alt=sp.alt*RAD,az=sp.az*RAD;
 sunDir.set(Math.sin(az)*Math.cos(alt),Math.sin(alt),-Math.cos(az)*Math.cos(alt)).normalize();
 const day=smooth(-7,8,sp.alt);const low=1-smooth(2,22,sp.alt);setNight(1-smooth(-6,4,sp.alt));
 const clear=1-0.88*Math.pow(W.cloud,1.4);
 for(const s of[sky,envSky]){s.sunPosition.value.copy(sunDir);s.turbidity.value=2+W.cloud*8;s.rayleigh.value=Math.max(.3,1.2+low*1.5-W.cloud*.6);s.cloudCoverage.value=W.cloud<.1?0:W.cloud;s.cloudDensity.value=W.dens;s.showSunDisc.value=W.cloud<.8?1:0}
 cA.set('#b4c6da').lerp(cB.set('#8f979e'),W.cloud);if(W.snow)cA.lerp(cB.set('#c2c7cc'),.6);cA.lerp(cB.set('#d8955a'),low*day*(1-W.cloud*.7)*.35);
 fogC.set(W.snow?'#3a4560':W.cloud>.6?'#262f44':'#1c2946').lerp(cA,day);scene.fog.color.copy(fogC);scene.fog.density=W.fog;
 const solid=W.cloud>=.88;sky.visible=!solid;dome.visible=solid;domeMat.color.copy(fogC).multiplyScalar(1.02);scene.background=null;
 envSky.visible=!solid;envDome.visible=solid;envDome.material.color.copy(fogC);
 sun.color.set('#ffb26b').lerp(cB.set('#fff4e2'),smooth(3,25,sp.alt));
 sun.intensity=2.4*clear*smooth(-1,5,sp.alt);sun.castShadow=sun.intensity>.05&&quality!=='low';
 hemi.color.copy(fogC).lerp(cB.set('#cfe2ff'),.3*(1-W.cloud));hemi.groundColor.set('#4a4436').multiplyScalar(.4+.6*day);
 hemi.intensity=0.06+day*(.36+W.cloud*.5);scene.environmentIntensity=0.1+day*(.26+W.cloud*.25);
 const ntDusk=1-smooth(-1,4,sp.alt),ntTw=smooth(-9,-1,sp.alt)*ntDusk;
 renderer.toneMappingExposure=lerp(.84+(1-day)*.34,NT.exposure,ntDusk)+.3*(1-ntDusk)*(1-smooth(3,11,sp.alt));
 /* nt: небо, луна, заполняющий свет; ntDusk включается сразу после заката, ntTw — светлые сумерки */
 hemi.color.lerp(ntC.set(NT.hemiSky),ntDusk);hemi.groundColor.lerp(ntC.set(NT.hemiGround),ntDusk);hemi.intensity+=ntDusk*(NT.hemi+ntTw*NT.twilight)*(W.snow?.6:1);
 hemi.intensity+=(1-ntDusk)*(1-smooth(3,11,sp.alt))*NT.sunset; // заход и восход: тени не проваливаются в черноту
 {const moon=NT.moon*smooth(1,7,-sp.alt)*(.35+.65*clear);ntLightDir.copy(sunDir);if(sun.intensity<.001&&moon>0){ntLightDir.copy(ntMoonDir);sun.color.set(NT.moonColor);sun.intensity=moon;sun.castShadow=false}}
 ntDome.visible=ntDusk>.01;ntDomeM.opacity=ntDusk;ntDomeM.color.set('#ffffff');if(W.cloud>.6||W.fog>.001)ntDomeM.color.setRGB(W.snow?1.7:1.05,W.snow?1.55:.9,W.snow?1.35:.72);ntDomeM.color.multiplyScalar(1+1.2*ntTw);
 if(ntBloom){ntBloom.strength.value=lerp(1.1,.38,night);ntBloom.threshold.value=.75*night;ntBloom.radius.value=lerp(.45,.3,night)}
 winMats.forEach(m=>m.emissiveIntensity=night*NT.win+(W.cloud>.9?.1*day:0));
 headM.emissiveIntensity=night*2.2;poolM.opacity=night;poolM.color.set(NT.pool).multiplyScalar(NT.street*(W.snow?.35:W.fog>.002?.6:1));lightM.emissiveIntensity=night*1.6+.3;tailM.emissiveIntensity=night*1.1+.2;
 uSnow.value=W.snow?1:0;uWet.value=W.wet;uNight.value=night;
 const mo=+state.date.slice(5,7);const S=SEAS(mo);
 setFlowerOn(mo>=5&&mo<=9);setParkOn((mo>=5&&mo<=9&&state.min>=600&&state.min<=1290)||((mo===4||mo===10)&&state.min>=660&&state.min<=1200));if(W.rain>.3||W.snow)setParkOn(false);nightHooks.forEach(f=>f(night));
 if(curSeason!==S.n){curSeason=S.n;placeTrees(S)}jets.visible=!!S.fountain&&!W.snow;
 precip.visible=(W.rain>0||W.snow>0);pMat.color.set(W.snow?'#ffffff':'#b8c4d0');pMat.opacity=(W.snow?.9:.15+.35*W.rain)*(1-.55*night);
 pfSh.dirty=true;{const k=Math.max(0,ntLightDir.y),shift=sun.castShadow?Math.min(1.1,.6/Math.max(.15,Math.tan(Math.asin(Math.min(.99,k))))):0,h=Math.hypot(ntLightDir.x,ntLightDir.z)||1;pfBlob.off.set(-ntLightDir.x/h*shift,-ntLightDir.z/h*shift);
  pfBlob.m.opacity=quality==='low'?.3:.22+.3*Math.min(1,sun.intensity/2.4);movers.forEach((m,j)=>pfBlobSet(j,m));pfBlob.im.instanceMatrix.needsUpdate=true}
 const key=state.w+W.cloud.toFixed(2)+Math.round(sp.alt);if(key!==curWx){curWx=key;setEnvDirty(true)}
 drawClock(state.min,rs);$('date').value=state.date;
 $('tVal').textContent=hm(Math.floor(state.min));$('fAlt').textContent=sp.alt.toFixed(1).replace('.',',')+'°';$('fAz').textContent=Math.round(sp.az)+'° '+rum(sp.az);
 $('fRise').textContent=hm(rs[0]);$('fSet').textContent=hm(rs[1]);$('season').textContent=S.n;
 const temp=now?(now.temp>0?'+':'')+Math.round(now.temp)+' °C, '+(CODE[now.code]||'облачно'):'';
 $('wxNote').textContent=now?`Погода: ${temp}`:'';
 $('hTime').textContent=hm(Math.floor(state.min))+' МСК · солнце '+(sp.alt<0?'за горизонтом':sp.alt.toFixed(0)+'°');
 $('hWx').textContent=temp||'прогноза нет';
}

late.applyAll=applyAll;
export {applyAll};
