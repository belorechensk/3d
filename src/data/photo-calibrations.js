// Приближённая калибровка кадров после ручного просмотра 29.12.2026.
// Сырые геометки/EXIF остаются в photo-refs.js. marker меняет только точку на
// карте, camera — расчётную позицию для совмещения. Азимут и наклон не GPS/EXIF.
// Камера из снимка 2010/2017 восстановлена по ориентации известных контуров,
// перспективе фасадов и ручной сверке; это не фотограмметрический обмер.
const PHOTO_CALIBRATIONS={
 '64664547':{camera:[44.76654597,39.86631466],heading:147.89,pitch:4.78,eye:1.7,fov:50.09},
 '63488873':{camera:[44.76503417,39.8679014],heading:230.82,pitch:14.15,eye:1.7,fov:46.58},
 '53426000':{camera:[44.76500902,39.86807312],heading:320.29,pitch:-4.64,eye:1.7,fov:65.29},
 '53425968':{marker:[44.76496055,39.86805399],heading:15.46,pitch:-3.83,eye:1.7,fov:54.22},
 '53426156':{marker:[44.76605399,39.86838092],camera:[44.76610798,39.86845668],heading:303.87,pitch:-1.93,eye:2.3,fov:34.94},
 '53426083':{marker:[44.7661729,39.86847355],heading:196.34,pitch:-3.29,eye:2.3,fov:59.92},
 // EXIF focal length 15.2 mm and focal-plane Y resolution -> vertical FOV 16.07°.
 'wm-3548067':{marker:[44.76561591,39.8683338],heading:49.81,pitch:4.4,eye:1.7,fov:16.09},
 // Portrait crop, EXIF focal length 17.3 mm, focal-plane resolution; approximate FOV.
 'wm-3551335':{marker:[44.76551605,39.86744522],heading:86.19,pitch:2.62,eye:1.7,fov:17.28},
 // 2013, EXIF 6 mm; approximate camera on the raised plaza (0.6 m + eye 1.7 m).
 'wm-3701216':{marker:[44.76476593,39.86828683],heading:105.44,pitch:9.22,eye:2.3,fov:39.35},
 // Ракурсы из документированных сверок #48/#51; независимые точки ещё не измерены.
 'wm-3547907':{marker:[44.76748652,39.86767387],heading:113.7,pitch:6.4,eye:1.7,fov:39.35},
 'wm-3548070':{marker:[44.76518116,39.86829254],heading:9,pitch:3.5,eye:1.7,fov:39.35},
 'wm-3701215':{marker:[44.763949,39.869082],heading:356.31,pitch:10.56,eye:2.52,fov:38.7},
 'wm-3701210':{marker:[44.762811,39.869840],heading:72.71,pitch:13.78,eye:1.87,fov:38.7},
 'wm-159649':{marker:[44.761050,39.872760],heading:347.43,pitch:-6.93,eye:26.735,fov:37.74}
};
export {PHOTO_CALIBRATIONS};
