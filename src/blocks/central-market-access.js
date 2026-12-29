// Пешеходные соединения торгового комплекса с соседними проездами.
// Местоположение входов OSM, форма покрытий оценочная; текущие ворота не реконструированы по Яндекс.
import {marketEntrances} from '../data/central-market-access.js';
import {path} from '../landmarks/common.js';
for(const {P,w} of marketEntrances)path(P,w);
