// Особые здания: администрации, «Эльна», «Кристалл», автовокзал
import {ll} from '../core/geo.js';
import {specials} from '../buildings/common.js';
import {townhall} from './admin-buildings.js';
import './bus-station.js';
import './hotel-belorechensk.js';
import './asteri-hotel.js';
import {elnaMarket} from './elna-market.js';
import {kristall} from './kristall.js';

/* ---------- особые здания: администрации, «Эльна», «Кристалл», автовокзал ---------- */
const STELA=ll(44.7660372,39.8684294);
specials.forEach(sp=>{const{t,P,top,gx,gz}=sp;
 if(t==='townhall')townhall(sp);
 if(t==='elna')elnaMarket(sp);
 if(t==='kristall')kristall(sp);
 // p3: плавающую подпись «БЕЛОРЕЧЕНСК» у автовокзала убрали — путалась с буквами у стелы
});

export {STELA};
