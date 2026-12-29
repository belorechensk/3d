// Independent holdout landmarks: share within 2% image width, not a GPS
// probability. The fitted landmarks are excluded from this score. Unknown ≠ 0.
const ALIGNMENTS={
 'wm-3701207':{percent:60,within:6,checks:10,checkRms:20.7,tolerance:20.5,note:'Отложенные центры окон и углы карниза; геометка камеры оценочная, правый карниз не совпадает. EXIF задаёт только фокусное.'},
 'wm-3701208':{percent:89,within:8,checks:9,checkRms:22.3,tolerance:20.5,note:'Отложенные центры окон и углы карниза; геометка камеры оценочная, правый карниз не совпадает. EXIF задаёт только фокусное.'},
 'wm-3701210':{percent:100,within:6,checks:6,checkRms:13.0,tolerance:20.5,note:'Шесть отложенных точек по карнизу, поясам этажей и дуге эркера; EXIF даёт фокусное, не направление/GPS. Исторические вывески отличаются.'},
 '64664547':{percent:100,within:2,checks:2,checkRms:10.7,tolerance:20.5},
 '63488873':{percent:63,within:5,checks:8,checkRms:18.2,tolerance:20.5,note:'Восемь отложенных точек: фрамуга, окна, дуга парапета, ступени и подоконник. Фокус из EXIF, камера оценочная; левое окно и карниз расходятся.'},
 'wm-3548067':{percent:100,within:5,checks:5,checkRms:6.8,tolerance:20.5,note:'Пять отложенных точек после обновления арки; геометрия построена по тому же фото, не доказательство GPS.'},
 'wm-3551335':{percent:100,within:5,checks:5,checkRms:6.7,tolerance:16.6,note:'Исправлена сторона по двум независимым кадрам Mapillary 2021 и виду со стороны площади 2010: камера с востока, прежняя зеркальная привязка отменена. Пять отложенных точек; не GPS.'},
 '53426000':{percent:50,within:2,checks:4,checkRms:19.3,tolerance:20.5},
 '53426083':{percent:60,within:3,checks:5,checkRms:31.7,tolerance:20.5},
 '53425968':{percent:33,within:1,checks:3,checkRms:60.3,tolerance:20.5,note:'Низкая уверенность: ориентиры частично закрыты, точка камеры требует уточнения.'},
 'wm-3701216':{percent:100,within:5,checks:5,checkRms:12.9,tolerance:20.5,note:'Совпадение с моделью после подъёма рядов окон; две точки третьего окна не использовались при выборе высот. Не геодезическая точность.'},
 '53426156':{percent:50,within:2,checks:4,checkRms:46.2,tolerance:20.5,note:'Низкая уверенность: геометрия габаритов соседних зданий оценочная.'}
};
// #38 changed the actual control geometry. Preserve the historical measured
// values, but never display them as current agreement with a different model.
const RECHECK={'64664547':38,'53425968':48};
const photoAlignment=id=>Object.hasOwn(RECHECK,id)?null:(ALIGNMENTS[id]??null);
const photoAlignmentPendingReason=id=>Object.hasOwn(RECHECK,id)?'Геометрия объекта обновлена в PR #'+RECHECK[id]+' после измерения. Требуется повторная численная проверка.':null;
export {photoAlignment,photoAlignmentPendingReason};
