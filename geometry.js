// 三條樣張共用的幾何計算。長度單位：曲面以圓片半徑 = 1，其餘為 mm。
const Geo = {
  // z=(a x²+b y²)/2 的高斯曲率
  K: (a, b, x, y) => a * b / (1 + (a * x) ** 2 + (b * y) ** 2) ** 2,
  // 從中心往 N 個方向走測地線，每條取 M 段；回傳 [方向][段] = [x,y,z]
  disc(a, b, N = 72, M = 10, sub = 6) {
    const acc = (x, y, u, v) => { const q = (a * u * u + b * v * v) / (1 + (a * x) ** 2 + (b * y) ** 2); return [-a * x * q, -b * y * q] };
    const f = s => [s[2], s[3], ...acc(...s)], add = (s, d, h) => s.map((v, i) => v + d[i] * h);
    const h = 1 / M / sub;
    return Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N * 2 * Math.PI; let s = [0, 0, Math.cos(t), Math.sin(t)]; const out = [[0, 0, 0]];
      for (let j = 1; j <= M; j++) {
        for (let n = 0; n < sub; n++) {
          const k1 = f(s), k2 = f(add(s, k1, h / 2)), k3 = f(add(s, k2, h / 2)), k4 = f(add(s, k3, h));
          s = s.map((v, q) => v + h / 6 * (k1[q] + 2 * k2[q] + 2 * k3[q] + k4[q]));
        }
        out.push([s[0], s[1], (a * s[0] ** 2 + b * s[1] ** 2) / 2]);
      }
      return out;
    });
  },
  // 每片花瓣在第 j 圈攤平後佔的角度（平面時恰為 2π/P）
  petals(d, P = 12) {
    const N = d.length - 1, M = d[0].length - 1, c = N / P;
    return Array.from({ length: P }, (_, p) => Array.from({ length: M + 1 }, (_, j) => {
      if (!j) return 2 * Math.PI / P;
      let s = 0;
      for (let i = p * c; i < (p + 1) * c; i++) s += 2 * Math.asin(Math.hypot(...d[i][j].map((v, q) => v - d[i + 1][j][q])) / 2 / (j / M));
      return s;
    }));
  },
  // 圓周與平面圓周的比值差：負 = 攤平有縫，正 = 重疊
  excess: pet => pet.reduce((s, p) => s + p.at(-1), 0) / (2 * Math.PI) - 1,
  // 層高 h、表面與水平夾角 deg：階差高度與階寬
  layer(h, deg) { const r = deg * Math.PI / 180; return { cusp: h * Math.cos(r), step: deg >= 90 ? 0 : h / Math.tan(r) } },
  // 每刃進給；球刀直徑 d、步距 e 的殘留高度；半徑 r、弦長 s 的弦高；ISO 13855 簡化式（走路 1600 mm/s，穿越量 850 mm）
  chip: (n, z, f) => f / n / z,
  scallop: (d, e) => e >= d ? d / 2 : d / 2 - Math.sqrt(d * d / 4 - e * e / 4),
  sag2: (r, s) => r - Math.sqrt(Math.max(0, r * r - s * s / 4)),
  safe: t => 1600 * t + 850,
  // 矽膠體積 cm³：方形原型邊長 a、高 h，四周與上方壁厚 w（mm）
  sil: (a, h, w) => ((a + 2 * w) ** 2 * (h + w) - a * a * h) / 1000,
  // 鎖模力 kN（投影面積 cm²、模穴壓力 MPa）；冷卻秒數（ABS：熱擴散 0.08 mm²/s，熔膠 240、模具 50、頂出 90 °C）
  clamp: (cm2, mpa = 40) => cm2 * mpa / 10,
  cool: s => s * s / (Math.PI ** 2 * .08) * Math.log(8 / Math.PI ** 2 * (240 - 50) / (90 - 50)),
  // 斜面階梯高度：層高 h、表面與水平夾角 deg；漆膜 mm：底漆每道 50、面漆每道 25 µm
  cusp: (h, deg) => h * Math.cos(deg * Math.PI / 180),
  film: (p, c) => p * .05 + c * .025,
  // 懸臂板（寬 200 mm、彈性模數 7 GPa）：長 l、厚 t（mm）、末端載重 m（kg）→ 下垂 mm、應力 MPa
  canti(l, t, m, b = 200, E = 7000) { const F = m * 9.81; return { d: 4 * F * l ** 3 / (E * b * t ** 3), s: 6 * F * l / (b * t * t) } },
  // 漸縮桿（寬 50→w、厚 10 mm）以 n 個等寬元素近似：末端元素應力與理論值 MPa
  taper(n, w, kN) { const ex = kN * 100 / w, fem = kN * 100 / (w + (50 - w) / (2 * n)); return { fem, ex, err: 1 - fem / ex } },
  // 傾倒：底座寬 b、重心高 h、偏移 e → 邊緣餘量、傾倒角（度）、水平力與自重的比
  tip(b, h, e) { const m = b / 2 - e; return { m, a: Math.atan2(m, h) * 180 / Math.PI, f: Math.max(0, m / h) } },
  // 正午太陽：緯度 p、月份 m 的 21 日；朝南窗高 1500、窗台 900、出簷 o（mm）
  sun(p, m, o) {
    const N = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + 21, dec = 23.45 * Math.sin(2 * Math.PI * (284 + N) / 365);
    const alt = 90 - Math.abs(p - dec), T = Math.tan(alt * Math.PI / 180), north = dec > p, shade = north ? 1500 : Math.min(1500, o * T);
    return { alt, north, shade, depth: shade >= 1500 ? 0 : (2400 - shade) / T };
  },
  // 皮革壓型：公模頂寬 w、深 h、5° 斜壁；邊緣不滑動時的伸長
  leather(w, h) { const a = 5 * Math.PI / 180, base = w + 2 * h * Math.tan(a), path = w + 2 * h / Math.cos(a); return { base, path, strain: path / base - 1 } },
  // 彎曲外側伸長率：內側半徑 r、厚 t，中性軸在厚度中央
  bend: (r, t) => t / (2 * r + t),
  // 沿線切割：槽寬增加一個切縫寬；gap>0 為間隙，<0 為過盈
  joint(t, k, w) { return { slot: w + k, gap: w + k - t } },
  slotFor: (t, k, gap) => t - k + gap,
  // 半徑 r 的圓用 n 段折線近似：最大弦高差；反求滿足容許偏差 tol 的段數
  sag: (r, n) => r * (1 - Math.cos(Math.PI / n)),
  segs: (r, tol) => Math.max(3, Math.ceil(Math.PI / Math.acos(1 - Math.min(tol, r) / r) - 1e-9)),
  // 懸空角由鉛直量起：每層外移量，與壓在下層上的線寬比例
  overhang(h, deg, w = 0.4) { const s = deg >= 90 ? Infinity : h * Math.tan(deg * Math.PI / 180); return { shift: s, rest: Math.max(0, 1 - s / w) } },
  // 圓台展開（直徑 d1、d2，高 h）：斜高、內外半徑、展開角（度）；d1=d2 時為矩形
  cone(d1, d2, h) {
    const R = Math.max(d1, d2) / 2, r = Math.min(d1, d2) / 2, s = Math.hypot(h, R - r);
    return R === r ? { s, flat: true, w: 2 * Math.PI * R } : { s, flat: false, Ro: R * s / (R - r), Ri: r * s / (R - r), deg: 360 * (R - r) / s };
  },
  // 理想高斯光束（CO2，波長 0.0106 mm）：焦距 f、入射光束直徑 D；z 為離焦距離
  beam(f, z, D = 6) { const d = 4 * 0.0106 * f / (Math.PI * D), zr = Math.PI * d * d / 4 / 0.0106; return d * Math.sqrt(1 + (z / zr) ** 2) },
  // 邊長 S、角落高差 H 的曲面分成 n×n：扭轉面 z=cxy 的第四角翹曲，及平板／三角片與曲面的最大偏差
  panel: (H, n) => ({ warp: 4 * H / n / n, dev: H / n / n }),
  // 拉力與層面夾 deg 度，層間強度為層內的 z 倍；只看層間正向應力
  pull: (z, deg) => Math.min(1, z / Math.max(1e-9, Math.sin(deg * Math.PI / 180) ** 2)),
};
if (typeof module !== 'undefined') module.exports = Geo;
