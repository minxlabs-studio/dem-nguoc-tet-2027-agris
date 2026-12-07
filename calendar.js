/*! Data: Nhat Nguyet (nhatnguyet.org)
MIT License

Copyright (c) 2026 Nhat Nguyet (nhatnguyet.org)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
  // am-lich/package/dist/lich.js
  var TIME_ZONE_VN = 7;
  var floor = Math.floor;
  var DR = Math.PI / 180;
  var SOC_MOC = 2415021076998695e-9;
  var THANG_SOC = 29.530588853;
  function jdFromDate(dd, mm, yy) {
    const a = floor((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + floor((153 * m + 2) / 5) + 365 * y + floor(y / 4) - floor(y / 100) + floor(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + floor((153 * m + 2) / 5) + 365 * y + floor(y / 4) - 32083;
    }
    return Math.trunc(jd);
  }
  function newMoon(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = DR;
    let jd1 = 241502075933e-5 + 29.53058868 * k + 1178e-7 * T2 - 155e-9 * T3;
    jd1 += 33e-5 * Math.sin((166.56 + 132.87 * T - 9173e-6 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 333e-7 * T2 - 347e-8 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 1236e-8 * T3;
    const F = 21.2964 + 390.67050646 * k - 16528e-7 * T2 - 239e-8 * T3;
    const C1 = (0.1734 - 393e-6 * T) * Math.sin(M * dr) + 21e-4 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 4e-4 * Math.sin(dr * 3 * Mpr) + 0.0104 * Math.sin(dr * 2 * F) - 51e-4 * Math.sin(dr * (M + Mpr)) - 74e-4 * Math.sin(dr * (M - Mpr)) + 4e-4 * Math.sin(dr * (2 * F + M)) - 4e-4 * Math.sin(dr * (2 * F - M)) - 6e-4 * Math.sin(dr * (2 * F + Mpr)) + 1e-3 * Math.sin(dr * (2 * F - Mpr)) + 5e-4 * Math.sin(dr * (2 * Mpr + M));
    let deltaT;
    if (T < -11) {
      deltaT = 1e-3 + 839e-6 * T + 2261e-7 * T2 - 845e-8 * T3 - 81e-9 * T * T3;
    } else {
      deltaT = -278e-6 + 265e-6 * T + 262e-6 * T2;
    }
    return jd1 + C1 - deltaT;
  }
  function sunLongitude(jdn) {
    const T = (jdn - 2451545) / 36525;
    const T2 = T * T;
    const dr = DR;
    const M = 357.5291 + 35999.0503 * T - 1559e-7 * T2 - 48e-8 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 3032e-7 * T2;
    const DL = (1.9146 - 4817e-6 * T - 14e-6 * T2) * Math.sin(dr * M) + (0.019993 - 101e-6 * T) * Math.sin(dr * 2 * M) + 29e-5 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L = L - Math.PI * 2 * floor(L / (Math.PI * 2));
    return L;
  }
  function getSunLongitude(dayNumber, timeZone) {
    return floor(sunLongitude(dayNumber - 0.5 - timeZone / 24) / Math.PI * 6);
  }
  function getNewMoonDay(k, timeZone) {
    return floor(newMoon(k) + 0.5 + timeZone / 24);
  }
  function getLunarMonth11(yy, timeZone) {
    const off = jdFromDate(31, 12, yy) - SOC_MOC;
    const k = floor(off / THANG_SOC);
    let nm = getNewMoonDay(k, timeZone);
    const sl = getSunLongitude(nm, timeZone);
    if (sl >= 9) {
      nm = getNewMoonDay(k - 1, timeZone);
    }
    return nm;
  }
  function getLeapMonthOffset(a11, timeZone) {
    const k = floor((a11 - SOC_MOC) / THANG_SOC + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }
  function doiAmLichChiTiet(dd, mm, yy, timeZone = TIME_ZONE_VN) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = floor((dayNumber - SOC_MOC) / THANG_SOC);
    let kSoc = k + 1;
    let monthStart = getNewMoonDay(k + 1, timeZone);
    while (monthStart > dayNumber) {
      kSoc--;
      monthStart = getNewMoonDay(kSoc, timeZone);
    }
    let a11 = getLunarMonth11(yy, timeZone);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, timeZone);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, timeZone);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = floor((monthStart - a11) / 29);
    let lunarLeap = false;
    let lunarMonth = diff + 11;
    let viTriNhuan = 0;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      viTriNhuan = leapMonthDiff;
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff)
          lunarLeap = true;
      }
    }
    if (lunarMonth > 12)
      lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4)
      lunarYear--;
    return {
      jdn: dayNumber,
      kSoc,
      ngaySoc: Math.trunc(monthStart),
      thang11: Math.trunc(a11),
      thang11Sau: Math.trunc(b11),
      soThangTuThang11: Math.trunc(diff),
      viTriNhuan: Math.trunc(viTriNhuan),
      ketQua: { day: Math.trunc(lunarDay), month: Math.trunc(lunarMonth), year: lunarYear, leap: lunarLeap }
    };
  }
  function solarToLunar(dd, mm, yy, timeZone = TIME_ZONE_VN) {
    return doiAmLichChiTiet(dd, mm, yy, timeZone).ketQua;
  }

  // calendar-entry.mjs
  window.lunarDate = solarToLunar;
})();

