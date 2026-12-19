import { SOLAR_TERMS } from '../constants';
import { SolarTerm } from '../types';

/**
 * 二十四节气天文近似计算。
 *
 * 节气本质是太阳黄经每前进 15° 的时刻（立春 315°，依次 +15°）。
 * 这里用 Meeus 低精度太阳位置算法求视黄经，再二分求交节时刻，
 * 黄经误差约 0.01°，交节时刻误差在 1 小时量级内，日期误差远小于 1 天
 * （仅当交节时刻贴近午夜时，日期才可能差 1 天）。
 * 日期按北京时间（UTC+8）取日，与国内历书口径一致。
 */

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** 太阳视黄经（度，0-360） */
export const sunEclipticLongitude = (date: Date): number => {
  const JD = date.getTime() / 86400000 + 2440587.5;
  const T = (JD - 2451545) / 36525;
  const L0 = 280.46646 + T * (36000.76983 + 0.0003032 * T);
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const C =
    (1.914602 - T * (0.004817 + 0.000014 * T)) * Math.sin(rad(M)) +
    (0.019993 - 0.000101 * T) * Math.sin(rad(2 * M)) +
    0.000289 * Math.sin(rad(3 * M));
  const omega = 125.04 - 1934.136 * T;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(rad(omega));
  return ((lambda % 360) + 360) % 360;
};

/** termId 1=立春(315°) … 24=大寒(300°)，每步 +15° */
export const termLongitude = (termId: number): number => (315 + (termId - 1) * 15) % 360;

const signedDiff = (lon: number, target: number) => ((lon - target + 540) % 360) - 180;

/** 某年某节气的交节时刻（UTC 瞬时）。小寒/大寒取该年 1 月的那次。 */
export const getTermInstant = (year: number, termId: number): Date => {
  const target = termLongitude(termId);
  let prev = new Date(Date.UTC(year, 0, 1));
  let prevDiff = signedDiff(sunEclipticLongitude(prev), target);
  for (let i = 1; i <= 366; i++) {
    const cur = new Date(Date.UTC(year, 0, 1 + i));
    if (cur.getUTCFullYear() > year) break;
    const diff = signedDiff(sunEclipticLongitude(cur), target);
    if (prevDiff < 0 && diff >= 0) {
      let lo = prev.getTime();
      let hi = cur.getTime();
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        if (signedDiff(sunEclipticLongitude(new Date(mid)), target) < 0) lo = mid;
        else hi = mid;
      }
      return new Date((lo + hi) / 2);
    }
    prev = cur;
    prevDiff = diff;
  }
  throw new Error(`term instant not found: ${year} ${termId}`);
};

/** 交节时刻在北京时间下的日历日（以本地午夜 Date 表示该日） */
const cstCalendarDay = (instant: Date): Date => {
  const cst = new Date(instant.getTime() + 8 * 3600 * 1000);
  return new Date(cst.getUTCFullYear(), cst.getUTCMonth(), cst.getUTCDate());
};

/** 某年全部 24 节气的北京时间日期，key 为 term.id */
const dateCache = new Map<number, Map<number, Date>>();
export const getSolarTermDates = (year: number): Map<number, Date> => {
  let m = dateCache.get(year);
  if (!m) {
    m = new Map(SOLAR_TERMS.map((t) => [t.id, cstCalendarDay(getTermInstant(year, t.id))]));
    dateCache.set(year, m);
  }
  return m;
};

export const getTermDate = (year: number, termId: number): Date =>
  getSolarTermDates(year).get(termId)!;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const DAY_MS = 86400000;
export const diffDays = (a: Date, b: Date) =>
  Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / DAY_MS);

interface TimelineEntry {
  term: SolarTerm;
  date: Date;
}

/** refDate 前后三年的节气时间线（按日期升序） */
const timeline = (ref: Date): TimelineEntry[] => {
  const y = ref.getFullYear();
  const entries: TimelineEntry[] = [];
  for (const year of [y - 1, y, y + 1]) {
    const dates = getSolarTermDates(year);
    for (const term of SOLAR_TERMS) entries.push({ term, date: dates.get(term.id)! });
  }
  return entries.sort((a, b) => a.date.getTime() - b.date.getTime());
};

export interface TermOccurrence {
  term: SolarTerm;
  start: Date;
  nextTerm: SolarTerm;
  nextStart: Date;
  totalDays: number;
}

/** refDate 所处的那一次节气（当前节气） */
export const getCurrentOccurrence = (ref: Date = new Date()): TermOccurrence => {
  const today = startOfDay(ref);
  const tl = timeline(ref);
  let idx = 0;
  for (let i = 0; i < tl.length; i++) {
    if (tl[i].date <= today) idx = i;
    else break;
  }
  const cur = tl[idx];
  const next = tl[idx + 1];
  return {
    term: cur.term,
    start: cur.date,
    nextTerm: next.term,
    nextStart: next.date,
    totalDays: diffDays(next.date, cur.date),
  };
};

export const getCurrentSolarTerm = (ref: Date = new Date()): SolarTerm =>
  getCurrentOccurrence(ref).term;

/** 某节气在指定年份的那一次（卡片展示用）；nextStart 可能落入下一年 */
export const getOccurrenceInYear = (term: SolarTerm, year: number): TermOccurrence => {
  const start = getTermDate(year, term.id);
  const tl = timeline(start);
  const idx = tl.findIndex((e) => e.term.id === term.id && diffDays(e.date, start) === 0);
  const next = tl[idx + 1];
  return {
    term,
    start,
    nextTerm: next.term,
    nextStart: next.date,
    totalDays: diffDays(next.date, start),
  };
};

/**
 * 白昼时长（分钟）：太阳赤纬由黄经求得，时角 cosH = -tanφ·tanδ。
 * 默认北纬 35°（华北/华中一带），不计大气折射与太阳视半径，故标注「约」。
 */
export const dayLengthMinutes = (date: Date, latitude = 35): number => {
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const lambda = rad(sunEclipticLongitude(noon));
  const epsilon = rad(23.439);
  const declination = Math.asin(Math.sin(epsilon) * Math.sin(lambda));
  const cosH = -Math.tan(rad(latitude)) * Math.tan(declination);
  const H = Math.acos(Math.max(-1, Math.min(1, cosH)));
  return ((2 * deg(H)) / 15) * 60;
};

export interface TodayInfo {
  occurrence: TermOccurrence;
  dayIndex: number;
  daysToNext: number;
  dayLengthMin: number;
  nightLengthMin: number;
  dayLengthDeltaSec: number;
}

export const getTodayInfo = (ref: Date = new Date()): TodayInfo => {
  const occurrence = getCurrentOccurrence(ref);
  const today = startOfDay(ref);
  const yesterday = new Date(today.getTime() - DAY_MS);
  const dayLengthMin = dayLengthMinutes(today);
  return {
    occurrence,
    dayIndex: diffDays(today, occurrence.start) + 1,
    daysToNext: diffDays(occurrence.nextStart, today),
    dayLengthMin,
    nightLengthMin: 24 * 60 - dayLengthMin,
    dayLengthDeltaSec: Math.round((dayLengthMin - dayLengthMinutes(yesterday)) * 60),
  };
};

export const getTermIndex = (termId: number) => SOLAR_TERMS.findIndex((t) => t.id === termId);
