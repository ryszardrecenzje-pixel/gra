// Budowa postaci z części i ich ruch. Wszyscy patrzą w prawo, a wrogów gra odwraca.

// ---------- Pozy ----------

// n: krok (-1 do 1), t: ruch w dół, x: wychylenie, r i b: kąt ręki i broni, f: siła wypadu, o: przewrócenie.
const POZY = {
  stoi: [{}, {}, { t: 1 }, { t: 1 }],
  idzie: [{ n: 1 }, { t: -1 }, { n: -1 }, { t: -1 }],
  cios: [{ r: -115, b: -165, x: -1, f: -0.5 }, { r: -70, b: -95, x: -2 }, { r: 5, b: 20, x: -4, f: 1, n: 0.8 }, { r: 40, b: 55, x: -3, f: 0.6, n: 0.8 }],
  czar: [{ r: 30, b: -85 }, { r: -45, b: -92, t: -1, f: 0.5 }, { r: -55, b: -85, t: -1, f: 1 }, { r: 0, b: -75, f: 0.5 }],
  bol: [{ x: -3, boli: true, r: 85, b: -30 }, { x: -2, boli: true, r: 70, b: -50 }],
  pada: [{ o: -20, boli: true }, { o: -55, boli: true }, { o: -90, boli: true }],
};
const CZAS_KLATKI = { stoi: 280, idzie: 105, cios: 95, czar: 100, bol: 130, pada: 130 };

// ---------- Budowa ciała ----------

const oko = (o, x, y, kolor, p) => punkt(o, x, y, p.boli ? OBRYS : kolor, p.boli ? 2 : 1, p.boli ? 1 : 2);

function czlowiek(o, w, p) {
  const { n = 0, t = 0, x = 0, r = 50, b = -78 } = p;
  const s = w.szer || 5, gl = w.glowaR || 5.5, c = 22 + x, wys = w.wzrost || 0;
  const biodra = 36 - wys * 0.4, barki = 27 - wys + t, gy = barki - gl - (w.szyja ?? 1.5), gx = c + 1 + (w.garb || 0);
  const metal = w.metal || STAL, magia = w.magia || "#6cc9ff", skora = w.skora || "#f0b98a", tunika = w.tunika || "#8a4a3a";

  if (w.plaszcz) wielokat(o, [[c - s + 1, barki - 1], [c + 2, barki - 1], [c - 1, 43], [c - s - 6 - n * 2, 44], [c - s - 3, 34]], w.plaszcz);
  if (w.skrzydla) for (const k of [0, 5]) wielokat(o, [[c - 3, barki + k], [c - 15, barki - 7 + k * 2], [c - 13, barki + 6 + k]], w.skrzydla);

  // Nogi albo długa szata.
  if (w.szata) {
    for (const k of [-3, 3]) elipsa(o, c + k + n * 2, 45, 3, 1.8, w.buty || "#4a3426");
    wielokat(o, [[c - s, biodra - 3], [c + s, biodra - 3], [c + s + 3 + n, 45], [c - s - 3 + n, 45]], tunika);
    if (w.obszycie) punkt(o, c - s - 2, 43, w.obszycie, s * 2 + 5, 1);
  } else {
    for (const k of [-1, 1]) {
      const stopa = c + k * (s * 0.55) + k * n * 4, grube = w.noga || 2;
      kreska(o, c + k * s * 0.5, biodra, stopa, 42.5, w.kosci ? 1 : grube, w.kosci ? KOSC : w.spodnie || "#4b4152");
      elipsa(o, stopa + 0.8, 44.5, w.kosci ? 2.2 : grube + 0.9, 1.9, w.buty || "#5a3b26");
    }
  }

  // Tułów.
  if (w.kosci) {
    kreska(o, c, barki, c, biodra, 1, KOSC);
    for (let i = 0; i < 3; i++) kreska(o, c - s + 1, barki + 2 + i * 3, c + s - 1, barki + 2 + i * 3, 0.9, KOSC);
    kreska(o, c - 3, biodra, c + 3, biodra, 1.4, KOSC);
  } else {
    wielokat(o, [[c - s - 0.5, barki], [c + s + 0.5, barki], [c + s, biodra + 1], [c - s, biodra + 1]], tunika);
    if (w.brzuch) elipsa(o, c + 1, biodra - 4, s, 4.5, w.brzuch);
    punkt(o, c - s, biodra - 2, w.pas || "#4a3020", s * 2, 2);
    punkt(o, c, biodra - 2, ZLOTO, 2, 2);
  }
  (ZBROJE[w.zbroja] || (() => {}))(o, c, barki, biodra, s, w.pancerz || metal, magia);
  if (w.symbol) { punkt(o, c, barki + 2, w.symbol, 1, 5); punkt(o, c - 2, barki + 3.5, w.symbol, 5, 1); }

  // Druga ręka z tyłu.
  const dx = c - s - 3, dy = barki + 7;
  kreska(o, c - s, barki + 1.5, dx, dy, w.kosci ? 0.9 : w.reka || 1.8, w.kosci ? KOSC : w.rekaw || tunika);
  elipsa(o, dx, dy, 1.8, 1.8, w.rekawice || skora);

  // Głowa.
  if (w.uszy) for (const k of [-1, 1]) wielokat(o, [[gx + k * (gl - 1), gy - 2], [gx + k * (gl + 6), gy - 4], [gx + k * (gl - 1), gy + 2]], skora);
  elipsa(o, gx, gy, gl + (w.szeroka || 0), gl, w.kosci ? KOSC : skora);
  if (w.kosci) {
    punkt(o, gx - 0.5, gy - 1, OBRYS, 2, 3); punkt(o, gx + 3, gy - 1, OBRYS, 2, 3);
    punkt(o, gx, gy, w.oczy || "#ff5a3c"); punkt(o, gx + 3, gy, w.oczy || "#ff5a3c");
    for (const k of [0, 2, 4]) punkt(o, gx + k - 0.5, gy + 3.5, OBRYS, 1, 2);
  } else {
    oko(o, gx + 0.5, gy - 1, w.oczy || OBRYS, p); oko(o, gx + 3.5, gy - 1, w.oczy || OBRYS, p);
    if (w.nos) elipsa(o, gx + 3, gy + 1.5, 2, 1.4, skora);
    punkt(o, gx + 1, gy + 2.8, zmieszaj(skora, OBRYS, 0.5), 3, 1);
  }
  if (w.kly) for (const k of [0, 4]) punkt(o, gx + k, gy + 1.5, "#ffffff", 1, 2);
  if (w.wlosy && !GLOWY[w.glowa]) wlosy(o, gx, gy, gl, w.wlosy);
  if (w.chusta) wielokat(o, [[gx - gl, gy + 1.5], [gx + gl, gy + 1.5], [gx + gl - 2, gy + gl + 1], [gx - gl + 1, gy + gl + 1]], w.chusta);
  if (w.broda) wielokat(o, [[gx - 1.5, gy + 1.8], [gx + gl, gy + 1.8], [gx + gl - 1, gy + 7], [gx + 2, gy + (w.dlugaBroda ? 14 : 10)], [gx - 1, gy + 6]], w.broda);
  (GLOWY[w.glowa] || (() => {}))(o, gx, gy, gl, w.czapka || metal, magia);

  (DRUGA_REKA[w.druga] || (() => {}))(o, dx, dy, w.metalDrugiej || metal, magia);

  // Ręka z bronią na wierzchu. czteroreki: druga para ramion u Pradawnego kowala.
  const ramie = (kat, katBroni, bron, ox = 0, oy = 0) => {
    const k = kat * Math.PI / 180, rx = c + s - 0.5 + ox, ry = barki + 2 + oy, hx = rx + Math.cos(k) * 7, hy = ry + Math.sin(k) * 7;
    (BRONIE[bron] || (() => {}))(o, odDloni(hx, hy, katBroni), metal, magia);
    kreska(o, rx, ry, hx, hy, w.kosci ? 0.9 : w.reka || 1.9, w.kosci ? KOSC : w.rekaw || tunika);
    elipsa(o, hx, hy, 2, 2, w.rekawice || skora);
  };
  if (w.czteroreki) ramie(r + 45, b + 30, "tasak", 0, 3);
  ramie(r, b, w.bron);
  if (w.naramienniki) for (const k of [-1, 1]) elipsa(o, c + k * (s + 0.5), barki + 1, 3.4, 2.8, w.naramienniki);
}

// Zbroje rysowane na tułowiu.
const ZBROJE = {
  pancerz: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s - 1, d - 2], [c - s + 1, d - 2]], m); punkt(o, c, b + 2, zmieszaj(m, OBRYS, 0.35), 1, d - b - 5); for (const k of [-1, 1]) elipsa(o, c + k * (s + 0.5), b + 1, 3, 2.6, m); },
  kolczuga: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s, d - 2], [c - s, d - 2]], m); for (let y = b + 2; y < d - 3; y += 2) for (let x = c - s + 1 + (y % 4 ? 0 : 1); x < c + s - 1; x += 2) punkt(o, x, y, zmieszaj(m, OBRYS, 0.4)); },
  uswiecona: (o, c, b, d, s, m) => { ZBROJE.pancerz(o, c, b, d, s, m); punkt(o, c, b + 1, ZLOTO, 1, 6); punkt(o, c - 2, b + 3, ZLOTO, 5, 1); },
  kurta: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c - 1, b], [c - 1, d + 2], [c - s - 1, d + 2]], m); wielokat(o, [[c + 2, b], [c + s, b], [c + s + 1, d + 2], [c + 2, d + 2]], m); },
  utwardzana: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s, d - 2], [c - s, d - 2]], m); for (const k of [-3, 0, 3]) for (const y of [2, 5]) punkt(o, c + k, b + y, ZLOTO); },
  wezowa: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s, d - 2], [c - s, d - 2]], m); for (let y = b + 1; y < d - 3; y += 2) kreska(o, c - 3 + (y % 4), y, c - 1 + (y % 4), y + 1, 0.6, zmieszaj(m, "#ffffff", 0.35), true); },
  szata: (o, c, b, d, s, m) => { punkt(o, c, b, m, 2, 17); wielokat(o, [[c - s, b - 1], [c + s, b - 1], [c + 1, b + 5]], m); },
  plaszczGwiazd: (o, c, b, d, s, m) => { wielokat(o, [[c - s - 1, b - 1], [c + s + 1, b - 1], [c + s, b + 5], [c - s, b + 5]], m); for (const [x, y] of [[-4, 9], [3, 8], [-2, 13], [4, 14], [-5, 16], [0, 2]]) punkt(o, c + x, b + y, "#fff6c9"); },
  runiczna: (o, c, b, d, s, m, z) => { ZBROJE.pancerz(o, c, b, d, s, m); punkt(o, c - 3, b + 3, z, 2, 1); punkt(o, c + 2, b + 3, z, 2, 1); punkt(o, c, b + 5, z, 1, 2); },
  calun: (o, c, b, d, s, m) => ZBROJE.szata(o, c, b, d, s, m),
  kosciana: (o, c, b, d, s, m) => { for (let i = 0; i < 3; i++) kreska(o, c - s + 1, b + 2 + i * 2.5, c + s - 1, b + 2 + i * 2.5, 0.8, m); for (const k of [-1, 1]) elipsa(o, c + k * (s + 0.5), b, 2.8, 2.4, KOSC); },
};

function pajak(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 22 + x, y = 34 + t, kolor = w.kolor;
  const noga = (bx, kolano, stopa, faza, gora) => {
    const ruch = faza * n * 2;
    kreska(o, bx, y, kolano, y - 9 - gora, 1, w.nogi); kreska(o, kolano, y - 9 - gora, stopa + ruch, 45 - gora * 1.5, 0.9, w.nogi);
  };
  noga(c - 2, c - 11, c - 17, 1, 0); noga(c, c - 5, c - 9, -1, 2);
  elipsa(o, c - 7, y - 1, w.gruby || 8, (w.gruby || 8) * 0.8, kolor);
  if (w.znak) { wielokat(o, [[c - 10, y - 5], [c - 5, y - 5], [c - 9, y + 2], [c - 4, y + 2]], w.znak, true); }
  else for (const k of [-10, -6]) elipsa(o, c + k, y - 4, 1.5, 1, zmieszaj(kolor, "#ffffff", 0.35), true);
  noga(c + 3, c + 10, c + 11, 1, 1 + Math.max(0, f) * 4); noga(c + 5, c + 15, c + 18, -1, Math.max(0, f) * 6);
  elipsa(o, c + 5, y + 1, 5, 4.4, kolor);
  for (const [a, b] of [[4, -1], [7, -1], [5, -3], [8, -3]]) punkt(o, c + a, y + b + 1, p.boli ? OBRYS : w.oczy, a === 7 ? 2 : 1, a === 7 ? 2 : 1);
  for (const k of [6, 9]) kreska(o, c + k, y + 4, c + k + f, y + 7, 0.8, KOSC);
  if (w.korona) GLOWY.korona(o, c + 5, y, 4, ZLOTO, w.znak);
  if (w.kobieta) { // Tkaczka mroku: ciało kobiety na pajęczym odwłoku
    const g = c + 4, b = y - 12;
    wielokat(o, [[g - 8, b - 9], [g + 2, b - 10], [g - 2, b + 11], [g - 10, b + 12]], "#d9ccff");
    wielokat(o, [[g - 4, b], [g + 4, b], [g + 3, y - 1], [g - 3, y - 1]], "#6a45b0");
    const k = (p.r ?? 40) * Math.PI / 180, hx = g + 4 + Math.cos(k) * 7, hy = b + 2 + Math.sin(k) * 7;
    BRONIE.pastoral(o, odDloni(hx, hy, p.b ?? -80), STAL, w.oczy);
    kreska(o, g + 4, b + 2, hx, hy, 1.4, "#b79ae0"); kreska(o, g - 4, b + 2, g - 7, b + 8, 1.4, "#b79ae0");
    elipsa(o, g + 1, b - 5, 4.6, 4.8, "#b79ae0"); wlosy(o, g + 1, b - 5, 4.6, "#d9ccff");
    oko(o, g + 1, b - 5, w.oczy, p); oko(o, g + 4, b - 5, w.oczy, p);
  }
}

// Szczury i wilk.
function czworonog(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 22 + x, y = (w.wilk ? 32 : 38) + t, d = w.wilk ? 9 : 8, nogi = 44;
  if (w.wilk) wielokat(o, [[c - d, y - 3], [c - d - 9, y - 8 - n], [c - d - 7, y - 1], [c - d, y + 2]], w.kolor);
  else { kreska(o, c - d, y, c - d - 6, y + 3 + n, 0.9, w.ogon); kreska(o, c - d - 6, y + 3 + n, c - d - 9, y - 2, 0.7, w.ogon); }
  for (const [k, z] of [[-d + 2, 1], [-d + 5, -1], [d - 5, 1], [d - 2, -1]]) kreska(o, c + k, y + 2, c + k + z * n * 3, nogi, w.wilk ? 1.5 : 1.1, zmieszaj(w.kolor, OBRYS, 0.2));
  elipsa(o, c, y, d + 1, w.wilk ? 5 : 5.5, w.kolor);
  elipsa(o, c - 1, y + 3, d - 2, 2, w.brzuch, true);
  const gx = c + d + 2 + f * 2, gy = y - (w.wilk ? 6 : 2);
  if (w.wilk) kreska(o, c + d - 3, y - 1, gx, gy, 3.6, w.kolor);
  for (const k of [-2, 2]) w.wilk ? wielokat(o, [[gx + k - 2, gy - 2], [gx + k, gy - 9], [gx + k + 2, gy - 2]], w.kolor) : elipsa(o, gx + k - 1, gy - 5, 2.4, 2.6, w.ogon);
  elipsa(o, gx, gy, 4.6, 4, w.kolor);
  wielokat(o, [[gx + 2, gy - 2], [gx + 9, gy], [gx + 8, gy + 2], [gx + 1, gy + 3]], w.pysk || w.kolor);
  punkt(o, gx + 8, gy - 1, OBRYS, 2, 2);
  if (f > 0) { wielokat(o, [[gx + 2, gy + 3], [gx + 7, gy + 5], [gx + 2, gy + 5]], "#a8323c"); }
  punkt(o, gx + 5, gy + 2, "#ffffff", 1, 2);
  oko(o, gx + 1, gy - 2, w.oczy, p);
  if (w.plomien) for (const k of [-6, -2, 2, 6]) plomien(o, c + k, y - 4, 2, 5 + ((k + n * 2) % 3));
}

const plomien = (o, x, y, s, h) => { wielokat(o, [[x - s, y], [x - s * 0.6, y - h * 0.5], [x + s * 0.3, y - h], [x + s, y - h * 0.3], [x + s, y]], "#f0731c"); wielokat(o, [[x - s * 0.4, y], [x, y - h * 0.5], [x + s * 0.5, y]], "#ffd257", true); };

function nietoperz(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 22 + x, y = 24 + t * 3 + f * 5, m = t > 0 ? 7 : n ? n * 7 : -7;
  for (const k of [-1, 1]) wielokat(o, [[c + k * 3, y - 2], [c + k * 10, y - 5 + m], [c + k * 19, y - 2 + m], [c + k * 15, y + 2 + m * 0.5], [c + k * 12, y + 6 + m * 0.4], [c + k * 8, y + 4], [c + k * 4, y + 5]], w.skrzydla || "#4d3f6b");
  if (w.plamy) for (const k of [-1, 1]) elipsa(o, c + k * 12, y + m * 0.7, 2.4, 2, w.plamy, true);
  elipsa(o, c, y + 1, 4.6, 6, w.kolor2 || "#3d3154");
  for (const k of [-1, 1]) wielokat(o, [[c + k * 1, y - 7], [c + k * 5, y - 13], [c + k * 5, y - 5]], w.kolor2 || "#3d3154");
  elipsa(o, c + 0.5, y - 5, 4.6, 4.2, w.kolor || "#574573");
  oko(o, c, y - 6, w.oczy || "#ff4a3c", p); oko(o, c + 3, y - 6, w.oczy || "#ff4a3c", p);
  if (w.glowa) GLOWY[w.glowa](o, c, y - 5, 4.6, ZLOTO, w.oczy);
  punkt(o, c, y - 2, "#ffffff", 1, 2); punkt(o, c + 3, y - 2, "#ffffff", 1, 2);
}

function duch(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0, r = 30, b = -80 } = p, c = 22 + x, y = 20 + t * 2 - (w.nad || 0), fala = n || (t ? 1 : -1);
  wielokat(o, [[c - 8, y], [c + 8, y], [c + 9, y + 14], [c + 6 + fala, y + 21], [c + 3, y + 16], [c - fala, y + 23], [c - 4, y + 16], [c - 9 - fala, y + 22], [c - 10, y + 12]], w.kolor);
  elipsa(o, c, y, 8, 8.5, w.kolor);
  if (w.obszycie) { punkt(o, c, y + 7, w.obszycie, 2, 12); punkt(o, c - 6, y + 8, w.obszycie, 14, 1); }
  const reka = (k, kat) => { const a = kat * Math.PI / 180, bx = c + k * 7, hx = bx + Math.cos(a) * 7, hy = y + 9 + Math.sin(a) * 6; if (k > 0 && w.bron) BRONIE[w.bron](o, odDloni(hx, hy, b), STAL, w.oczy); kreska(o, bx, y + 9, hx, hy, 2.2, w.kolor); return [hx, hy]; };
  const [lx, ly] = reka(-1, 150 - f * 40); reka(1, r - f * 20);
  if (w.druga) DRUGA_REKA[w.druga](o, lx, ly, STAL, w.oczy);
  elipsa(o, c + 1.5, y, 5.5, 5.5, w.twarz, true);
  punkt(o, c - 0.5, y - 2, w.oczy, 2, p.boli ? 1 : 3); punkt(o, c + 3.5, y - 2, w.oczy, 2, p.boli ? 1 : 3);
  elipsa(o, c + 2.5, y + 4, 1.4 + f, 1 + Math.max(0, f) * 1.4, w.oczy, true);
  if (w.glowa) GLOWY[w.glowa](o, c, y - 1, 7, w.czapka, w.oczy);
}

function zywaKsiega(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 22 + x, y = 22 + t * 2 + f * 4, m = n ? n * 4 : t ? 3 : -3;
  for (const [s, h, kolor] of [[15, 9, w.kolor], [13, 7, "#f1ecdf"]]) for (const k of [-1, 1]) wielokat(o, [[c, y - h + 3], [c + k * s, y - h + m], [c + k * s, y + h + m], [c, y + h + 3]], kolor);
  for (const k of [-1, 1]) for (const d of [-2, 1, 4]) kreska(o, c + k * 4, y + d + m * 0.3, c + k * 10, y + d + m * 0.8, 0.4, "#8d7a5a", true);
  for (const k of [-3, 3]) { elipsa(o, c + k, y - 2, 2.6, 2.6, "#ffffff"); punkt(o, c + k, y - 3, p.boli ? OBRYS : w.oczy, 2, 2); }
  wielokat(o, [[c - 6, y + 5], [c + 6, y + 5], [c, y + 9 + Math.max(0, f) * 4]], "#a8323c");
  for (const k of [-4, 0, 4]) punkt(o, c + k, y + 5, "#ffffff", 1, 2);
}

function golem(o, w, p) {
  const { n = 0, t = 0, x = 0, r = 65, b = -80 } = p, c = 22 + x, y = 22 + t, k1 = w.kolor, k2 = w.kolor2;
  for (const k of [-1, 1]) wielokat(o, [[c + k * 7, 35], [c + k * 1.5, 35], [c + k * 1.5 + k * n * 2, 45], [c + k * 8 + k * n * 3, 45]], k2);
  kreska(o, c - 9, y + 3, c - 13, y + 12, 3.4, k2); elipsa(o, c - 13, y + 15, 4.4, 4, k1);
  wielokat(o, [[c - 11, y - 2], [c + 11, y - 2], [c + 9, y + 8], [c + 6, 37], [c - 6, 37], [c - 9, y + 8]], k1);
  wielokat(o, [[c - 5, y - 9], [c + 6, y - 9], [c + 7, y], [c - 5, y]], k1);
  punkt(o, c, y - 6, w.blask, 2, p.boli ? 1 : 2); punkt(o, c + 4, y - 6, w.blask, 2, p.boli ? 1 : 2);
  for (const [a, d, s, h] of [[-1, 4, 3, 5], [-7, 2, 1, 3], [6, 5, 1, 4], [-4, 10, 2, 1], [4, 1, 3, 1]]) punkt(o, c + a, y + d, w.blask, s, h);
  if (w.koral) { for (const [a, h] of [[-9, 9], [-5, 6], [9, 7]]) { kreska(o, c + a, y - 2, c + a - 1, y - 2 - h, 1.1, w.koral); kreska(o, c + a, y - h * 0.6, c + a + 3, y - h - 1, 0.9, w.koral); } elipsa(o, c + 1, y - 9, 4, 2.4, w.koral); }
  if (w.ogien) { for (const [a, h] of [[-9, 8], [9, 8], [0, 11], [4, 8], [-4, 7]]) plomien(o, c + a, y - (Math.abs(a) > 5 ? 1 : 8), 3, h + (t || n) * 2); }
  if (w.mech) for (const [a, d] of [[-9, -2], [-6, -2], [7, 7]]) elipsa(o, c + a, y + d, 3, 1.3, "#6f9a4a");
  const kat = r * Math.PI / 180, hx = c + 9 + Math.cos(kat) * 9, hy = y + 3 + Math.sin(kat) * 11;
  if (w.bron) BRONIE[w.bron](o, odDloni(hx, hy, b), w.metal || STAL, w.blask);
  kreska(o, c + 9, y + 3, hx, hy, 3.6, k2); elipsa(o, hx, hy + 1, 4.8, 4.4, k1);
}

function smok(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 20 + x * 1.4, y = 32 + t, k1 = w.kolor, k2 = w.kolor2, m = (t ? 3 : 0) + n * 4 + Math.max(0, f) * -5;
  const skrzydlo = (ox, kolor, w2) => wielokat(o, [[c - 2 + ox, y - 4], [c - 7 + ox, y - 21 * w2 + m], [c - 18 + ox, y - 17 * w2 + m], [c - 15 + ox, y - 9], [c - 10 + ox, y - 8], [c - 9 + ox, y - 3]], kolor);
  skrzydlo(5, zmieszaj(k2, OBRYS, 0.25), w.skrzydla);
  for (const [a, b, d, e, g] of [[-6, 2, -13, 8, 3], [-13, 8, -19, 5, 1.8]]) kreska(o, c + a, y + b, c + d, y + e + n, g, k1);
  wielokat(o, [[c - 20, y + 5 + n], [c - 20, y - 1 + n], [c - 15, y + 4 + n]], k2);
  for (const [k, z] of [[-5, 1], [5, -1]]) { kreska(o, c + k, y + 4, c + k + z * n * 2, 43, 2.8, k2); elipsa(o, c + k + 1 + z * n * 2, 44.5, 3.6, 1.7, k1); }
  elipsa(o, c, y + 1, 9.5, 7.5, k1);
  elipsa(o, c + 4, y + 3, 5, 5, w.brzuch); for (const d of [1, 4]) punkt(o, c + 1, y + d, zmieszaj(w.brzuch, OBRYS, 0.3), 7, 1);
  const gx = c + 14 + f * 4, gy = y - (w.szyja || 14) + Math.max(0, f) * 5;
  kreska(o, c + 6, y - 2, c + 10 + f, y - 8, 4.2, k1); kreska(o, c + 10 + f, y - 8, gx - 1, gy, 3.6, k1);
  for (const [a, d] of [[1, -4], [5, -9], [7, -13]]) wielokat(o, [[c + a - 1, y + d], [c + a - 2, y + d - 5], [c + a + 3, y + d - 1]], w.kolce);
  for (const k of [0, 3]) wielokat(o, [[gx - 3 + k, gy - 3], [gx - 9 + k, gy - 8 - (w.rogi || 0)], [gx + k, gy - 4]], w.kolce);
  elipsa(o, gx, gy, w.glowaR || 5, 4.4, k1);
  wielokat(o, [[gx + 2, gy - 3], [gx + 11, gy - 1], [gx + 11, gy + 2], [gx + 1, gy + 3]], k1);
  if (f > 0) { wielokat(o, [[gx + 1, gy + 4], [gx + 9, gy + 7], [gx + 1, gy + 7]], k1); punkt(o, gx + 4, gy + 3, "#ffd257", 6, 2); }
  for (const k of [5, 8]) punkt(o, gx + k, gy + 2, "#ffffff", 1, 2);
  punkt(o, gx + 10, gy - 1, OBRYS); oko(o, gx + 2, gy - 2, w.oczy, p);
  skrzydlo(0, k2, w.skrzydla);
  if (w.runy) for (const [a, d] of [[-5, -2], [-2, 1], [-6, 4], [8, -7]]) punkt(o, c + a, y + d, w.runy, 2, 1);
}

function skorpion(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 21 + x, y = 37 + t, a = Math.max(0, f);
  const ogon = [[c - 9, y - 1], [c - 16, y - 7], [c - 17, y - 16], [c - 11 + a * 6, y - 23 + a * 2], [c - 3 + a * 10, y - 22 + a * 6]];
  for (let i = 0; i < 4; i++) kreska(o, ...ogon[i], ...ogon[i + 1], 2.8 - i * 0.4, i % 2 ? w.kolor2 : w.kolor);
  const [zx, zy] = ogon[4]; wielokat(o, [[zx - 1, zy - 3], [zx + 7, zy + 4], [zx - 1, zy + 3]], w.zadlo);
  for (const [k, z] of [[-7, 1], [-3, -1], [1, 1], [5, -1]]) { kreska(o, c + k, y + 1, c + k - 2 + z * n * 2, y + 7, 0.9, w.kolor2); }
  elipsa(o, c - 2, y, 9.5, 5, w.kolor);
  for (const k of [-7, -3, 1]) kreska(o, c + k, y - 4, c + k - 1, y + 3, 0.5, w.kolor2, true);
  elipsa(o, c + 8, y - 1, 4.6, 4, w.kolor);
  for (const [k, d] of [[-5, 0], [3, 2]]) { kreska(o, c + 8, y + d, c + 14 + f * 3, y + k * 0.6 + d, 1.4, w.kolor2); const hx = c + 17 + f * 4, hy = y + k * 0.8 + d - 1; elipsa(o, hx, hy, 3.4, 2.8, w.kolor); wielokat(o, [[hx + 1, hy - 3], [hx + 7, hy - 3 - a], [hx + 2, hy]], w.kolor); wielokat(o, [[hx + 1, hy + 3], [hx + 7, hy + 2 + a], [hx + 2, hy]], w.kolor2); }
  oko(o, c + 9, y - 3, w.oczy, p); oko(o, c + 11, y - 2, w.oczy, p);
  if (w.korona) GLOWY.korona(o, c + 8, y - 1, 4, ZLOTO, w.oczy);
}

function wielkieOko(o, w, p) {
  const { n = 0, t = 0, x = 0, f = 0 } = p, c = 22 + x + f * 2, y = 24 + t * 2, r = w.r || 9, fala = n || (t ? 1 : -1);
  for (const [k, d] of [[-6, 9], [-2, 13], [2, 12], [6, 8]]) { kreska(o, c + k, y + r - 3, c + k + fala, y + r + d * 0.5, 1.2, w.kolor); kreska(o, c + k + fala, y + r + d * 0.5, c + k - fala, y + r + d, 0.9, w.kolor); }
  if (w.szypulki) for (const [k, h] of [[-9, 8], [-4, 12], [3, 13], [9, 9]]) { kreska(o, c + k * 0.7, y - r + 3, c + k + fala, y - r - h + 5, 1, w.kolor); elipsa(o, c + k + fala, y - r - h + 4, 2.2, 2.2, "#ffffff"); punkt(o, c + k + fala + 0.5, y - r - h + 4, w.oczy, 1, 1); }
  elipsa(o, c, y, r + 2, r + 1.5, w.kolor);
  elipsa(o, c + 2, y, r - 0.5, r - 1, "#f4f0ff");
  if (p.boli) { kreska(o, c - r + 4, y, c + r, y, 1.2, w.kolor); return; }
  elipsa(o, c + 4 + f * 2, y, r * 0.5, r * 0.55, w.oczy, true); elipsa(o, c + 4.5 + f * 2, y, r * 0.2, r * 0.42, OBRYS, true); punkt(o, c + 3 + f * 2, y - 3, "#ffffff", 2, 2);
}

function skrzynia(o, w, p) {

  wielokat(o, [[8, 32], [36, 32], [36, 45], [8, 45]], "#8a5a34");
  if (w.otwarta) { wielokat(o, [[8, 30], [10, 18], [34, 18], [36, 30]], "#6b4226"); elipsa(o, 22, 31, 12, 3.4, ZLOTO); for (const a of [14, 20, 27]) punkt(o, a, 28, "#fff6c9", 2, 2); }
  else wielokat(o, [[8, 33], [8, 27], [12, 23], [32, 23], [36, 27], [36, 33]], "#9c6a3e");
  for (const a of [11, 31]) punkt(o, a, 34, "#c9973a", 2, 11);
  punkt(o, 8, 33, "#c9973a", 28, 2); wielokat(o, [[19, 31], [25, 31], [25, 38], [19, 38]], ZLOTO); punkt(o, 21.5, 34, OBRYS, 1, 2);
}

// ---------- Wygląd poszczególnych postaci ----------

const WYGLADY = {
  wojownik: [czlowiek, { wlosy: "#6b4226", tunika: "#a8323c", spodnie: "#4b4152", bron: "miecz", druga: "puklerz" }],
  zabojca: [czlowiek, { szer: 4.4, wlosy: "#221c2b", tunika: "#3d3550", spodnie: "#2c2638", chusta: "#842536", bron: "sztylety", druga: "sztylety" }],
  mag: [czlowiek, { szer: 4.6, szata: true, wlosy: "#e8e2f0", broda: "#f1ecdf", tunika: "#6b49b8", obszycie: "#e5b454", bron: "kostur" }],
  nekromanta: [czlowiek, { szer: 4.4, szata: true, skora: "#c9c3d6", oczy: "#5dff8f", wlosy: "#d8d4e4", tunika: "#26343a", obszycie: "#3fae6b", plaszcz: "#1b2329", magia: "#5dff8f", bron: "laskaMroku" }],
  giermek: [czlowiek, { szer: 4, glowaR: 5.8, wzrost: -4, wlosy: "#c98a3c", tunika: "#4f8f4a", bron: "krotkiMiecz", druga: "puklerz" }],
  paladynka: [czlowiek, { szer: 4.6, wlosy: "#e5b454", skora: "#f0c8a0", tunika: "#e8eef8", obszycie: ZLOTO, zbroja: "uswiecona", metal: "#d8e4f4", bron: "miecz", druga: "pawez" }],
  lotrzyca: [czlowiek, { szer: 4.2, wlosy: "#8d2230", tunika: "#2f3a33", spodnie: "#1f2622", chusta: "#4f8a34", bron: "sztylety", druga: "sztylety" }],
  sluga: [czlowiek, { kosci: true, szer: 4.6, oczy: "#5dff8f", bron: "miecz" }],

  szczur: [czworonog, { kolor: "#8a8494", brzuch: "#b5afbd", ogon: "#e09a9a", oczy: "#ff3d30" }],
  zarowy: [czworonog, { kolor: "#b3401f", brzuch: "#ff9d3b", ogon: "#ffb35a", oczy: "#fff6c9", plomien: true }],
  wilk: [czworonog, { wilk: true, kolor: "#7d8799", brzuch: "#d5dae3", pysk: "#a9b1bf", ogon: "#7d8799", oczy: "#ffd257" }],
  nietoperz: [nietoperz, {}],

  goblin: [czlowiek, { szer: 4.4, glowaR: 5.8, wzrost: -4, uszy: true, nos: true, skora: "#78b84c", oczy: "#ff3d30", tunika: "#8a5f3a", bron: "maczuga" }],
  topielec: [czlowiek, { szer: 4.8, wzrost: -2, garb: 2, skora: "#6fb0a6", oczy: "#eaffd0", wlosy: "#2f5a48", tunika: "#4a5a6e", spodnie: "#33465a", rekaw: "#6fb0a6", buty: "#6fb0a6" }],
  szkielet: [czlowiek, { kosci: true, szer: 5, bron: "miecz", metal: "#a9a39a", druga: "puklerz", metalDrugiej: "#8a5a34" }],
  utopiony: [czlowiek, { szer: 5.6, skora: "#8fc4b4", oczy: "#d8fff0", tunika: "#2f5a7d", zbroja: "pancerz", glowa: "helm", metal: "#7fa89c", bron: "miecz", druga: "pawez" }],
  upadly: [czlowiek, { szer: 5.6, skora: "#8f8494", oczy: "#ff4a6a", tunika: "#3a2436", plaszcz: "#6b1f2c", zbroja: "pancerz", glowa: "rogaty", metal: "#5a5268", bron: "topor" }],
  kowal: [czlowiek, { szer: 6.8, glowaR: 6, wzrost: 1, reka: 2.6, noga: 2.6, skora: "#b0734f", kly: true, oczy: "#ffd257", tunika: "#6b3b28", rekaw: "#b0734f", brzuch: "#4a3b34", bron: "mlot", metal: "#8d93a3" }],
  czarnoksieznik: [czlowiek, { szer: 4.6, szata: true, skora: "#b7a3b5", oczy: "#ff4a3c", tunika: "#332a40", obszycie: "#a8323c", plaszcz: "#1f1928", glowa: "kaptur", czapka: "#332a40", bron: "kostur", magia: "#ff5a3c" }],
  duch: [duch, { kolor: "#b5e4ef", twarz: "#6fa9bd", oczy: "#1f3444" }],
  duszek: [duch, { kolor: "#c9f5d8", twarz: "#86cfa2", oczy: "#1f4434" }],
  golem: [golem, { kolor: "#8b8896", kolor2: "#6a6776", blask: "#6cc9ff", mech: true }],
  pajak: [pajak, { kolor: "#4a3f66", nogi: "#372e4d", oczy: "#ff3d30" }],
  jadowity: [pajak, { kolor: "#4f8a34", nogi: "#355f24", oczy: "#ffe14a" }],
  piskle: [smok, { kolor: "#6fb84a", kolor2: "#3f7a2c", brzuch: "#dff0a0", kolce: "#f0e6c8", oczy: "#ff9d3b", skrzydla: 0.65, szyja: 10, glowaR: 5.8 }],

  wilkLodowy: [czworonog, { wilk: true, kolor: "#b8d4e8", brzuch: "#f4fbff", pysk: "#dcecf6", ogon: "#b8d4e8", oczy: "#3fb8ff" }],
  skrzat: [czlowiek, { szer: 4.6, glowaR: 5.8, wzrost: -4, uszy: true, nos: true, skora: "#9cc8e0", oczy: "#1f3f8a", broda: "#f4fbff", tunika: "#3f6f8a", bron: "tasak" }],
  zamarzniety: [czlowiek, { szer: 5.8, skora: "#a8c8dc", oczy: "#e8fbff", tunika: "#4a6a86", zbroja: "kolczuga", glowa: "rogaty", metal: "#b5d8ea", bron: "topor", druga: "puklerz" }],
  ciern: [pajak, { kolor: "#5a4a30", nogi: "#3a4f24", oczy: "#ffb03b" }],
  upior: [duch, { kolor: "#5f8a5a", twarz: "#22361f", oczy: "#e8ff7a" }],
  drzewiec: [golem, { kolor: "#6b5238", kolor2: "#4a3826", blask: "#b8e05a", mech: true }],
  ksiazka: [zywaKsiega, { kolor: "#8d2230", oczy: "#a81c1c" }],
  szeptacz: [duch, { kolor: "#4a3f6a", twarz: "#17122a", oczy: "#7de0ff", druga: "ksiega" }],
  straznikWiedzy: [golem, { kolor: "#a88a5a", kolor2: "#7a623e", blask: "#7de0ff" }],
  echo: [duch, { kolor: "#c3bce0", twarz: "#4f4870", oczy: "#ffffff" }],
  bezimienny: [czlowiek, { szer: 5.8, skora: "#17122a", oczy: "#cfc3f0", tunika: "#3a3550", zbroja: "pancerz", glowa: "helm", metal: "#8a84a8", bron: "miecz", druga: "pawez" }],
  kat: [czlowiek, { szer: 6.8, wzrost: 1, reka: 2.6, noga: 2.6, skora: "#8f8494", oczy: "#ffffff", tunika: "#2a2540", rekaw: "#8f8494", glowa: "kaptur", czapka: "#17122a", bron: "dwureczny" }],

  skarabeusz: [pajak, { kolor: "#e0a860", nogi: "#a8703c", oczy: "#7de0ff", gruby: 9 }],
  dzin: [duch, { kolor: "#e8c890", twarz: "#a8703c", oczy: "#7de0ff", obszycie: ZLOTO, glowa: "turban", czapka: "#4f8fe0" }],
  szklany: [golem, { kolor: "#f0d8b0", kolor2: "#c9a070", blask: "#7de0ff" }],
  cma: [nietoperz, { kolor: "#e6e0f5", kolor2: "#a99ad0", skrzydla: "#c9bce8", plamy: "#6b49b8", oczy: "#3a2578" }],
  rusalka: [czlowiek, { szer: 4.4, szata: true, skora: "#b8e0c8", oczy: "#2f5a48", wlosy: "#4f8a4a", tunika: "#f0a0c8", obszycie: "#fff0a8", skrzydla: "#c9f5d8", bron: "rozga" }],
  zywoplot: [golem, { kolor: "#4f8a3c", kolor2: "#3a6a2c", blask: "#ffd0e8", koral: "#f0a0c8", mech: true }],
  sprezynowiec: [czworonog, { wilk: true, kolor: "#c9973a", brzuch: "#8d6a3a", pysk: "#e5b454", ogon: "#c9973a", oczy: "#7dffb0" }],
  zegarmistrz: [czlowiek, { szer: 4.8, wzrost: -1, garb: 2, skora: "#d8b8a0", oczy: "#ffffff", broda: "#d8d4e4", tunika: "#5a3b26", spodnie: "#33465a", glowa: "kapelusz", czapka: "#33283a", bron: "mlot", druga: "lampion", metal: ZLOTO }],
  mosiezny: [golem, { kolor: "#c9973a", kolor2: "#8d6a3a", blask: "#7dffb0" }],
  oczko: [wielkieOko, { kolor: "#6b49b8", oczy: "#ff5a8a", r: 7 }],
  zapomniany: [czlowiek, { szer: 5.2, skora: "#3a3066", oczy: "#c9a5ff", tunika: "#241b40", plaszcz: "#4a3f7a", glowa: "kaptur", czapka: "#241b40", bron: "kosa", metal: "#c9a5ff" }],
  pozeracz: [smok, { kolor: "#33285c", kolor2: "#1f1840", brzuch: "#7a4fd8", kolce: "#c9a5ff", oczy: "#ffe14a", skrzydla: 0.7, runy: "#ffffff" }],

  kraterek: [pajak, { kolor: "#d8d6e6", nogi: "#8d8aa8", oczy: "#5a7dff" }],
  lunatyk: [czlowiek, { szer: 4.8, skora: "#c9cfe8", oczy: "#ffffff", wlosy: "#eef0ff", tunika: "#5a5f8a", plaszcz: "#3a3f66", bron: "sierp", druga: "lampion", metal: "#e6e4f2" }],
  ksiezycowyGolem: [golem, { kolor: "#b8b6cc", kolor2: "#8583a0", blask: "#9db8ff" }],
  iskierka: [czworonog, { kolor: "#ffb03b", brzuch: "#fff0b0", ogon: "#ff7a2c", oczy: "#ffffff", plomien: true }],
  hutnik: [czlowiek, { szer: 6.8, glowaR: 6, wzrost: 1, reka: 2.6, noga: 2.6, skora: "#8a4a30", oczy: "#ffe14a", broda: "#ff9d3b", tunika: "#4a2a20", rekaw: "#8a4a30", brzuch: "#c9743a", bron: "mlot", metal: "#ffb03b" }],
  protuberancja: [golem, { kolor: "#c2451f", kolor2: "#8a2a14", blask: "#ffe14a", ogien: true }],
  odlamek: [nietoperz, { kolor: "#d4ecf8", kolor2: "#8fb8d4", skrzydla: "#6cc9ff", plamy: "#ffffff", oczy: "#1f3f8a" }],
  zalobnik: [duch, { kolor: "#33405f", twarz: "#0f1526", oczy: "#a8dcf5", obszycie: "#a8dcf5", glowa: "kaptur", czapka: "#26314d", druga: "lampion" }],
  kometnik: [smok, { kolor: "#6fa8cc", kolor2: "#3f6f94", brzuch: "#e6f8ff", kolce: "#ffffff", oczy: "#ffe14a", skrzydla: 0.7, szyja: 10, glowaR: 5.8 }],
  gwiezdnik: [czlowiek, { szer: 4.2, glowaR: 5.8, wzrost: -3, skora: "#e8e0ff", oczy: "#5a3aa8", wlosy: "#ffe08a", tunika: "#5a4fb8", obszycie: ZLOTO, skrzydla: "#c9b3f5", bron: "krotkiMiecz", metal: "#ffe08a" }],
  astronom: [czlowiek, { szer: 4.8, szata: true, wzrost: 1, skora: "#d8c8e8", oczy: "#ffffff", broda: "#f4f0ff", dlugaBroda: true, tunika: "#2c2a6a", obszycie: ZLOTO, zbroja: "plaszczGwiazd", glowa: "kapelusz", czapka: "#3d3a8a", bron: "kostur", druga: "ksiega", magia: "#ffe08a" }],
  gwardzista: [czlowiek, { szer: 6.8, wzrost: 2, skora: "#e8e0ff", oczy: "#ffe08a", tunika: "#3d3a72", plaszcz: "#5a4fb8", zbroja: "pancerz", glowa: "helm", metal: "#d8cff5", naramienniki: ZLOTO, bron: "wlocznia", druga: "pawez" }],

  // Bossowie mają własną budowę i ozdoby.
  skorpionica: [skorpion, { kolor: "#c2553a", kolor2: "#7a2a24", zadlo: "#ffe14a", oczy: "#7de0ff", korona: true }],
  ogrodniczka: [czlowiek, { szer: 5, wzrost: 2, szata: true, skora: "#e8d0e0", oczy: "#6b2a5a", wlosy: "#f0a0c8", tunika: "#3a6a4a", obszycie: "#fff0a8", plaszcz: "#5a2a4a", glowa: "diadem", magia: "#f0a0c8", bron: "kosa", metal: "#e8f6ff" }],
  wielkiZegar: [golem, { kolor: "#7a5a34", kolor2: "#4f3a22", blask: "#fff0a8", koral: ZLOTO, bron: "mlot", metal: ZLOTO }],
  pierwszyGlos: [czlowiek, { szer: 7, wzrost: 3, skora: "#fff6e0", oczy: "#7a4fd8", tunika: "#e8e2f0", plaszcz: "#c9a5ff", skrzydla: "#ffffff", zbroja: "uswiecona", glowa: "korona", magia: "#7a4fd8", metal: "#f4efe2", bron: "pastoral", druga: "orb", naramienniki: ZLOTO }],
  faraon: [czlowiek, { kosci: true, szer: 6.2, wzrost: 3, oczy: "#7de0ff", plaszcz: "#2f5a9c", naramienniki: ZLOTO, glowa: "mitra", czapka: "#3f7fc4", magia: "#7de0ff", bron: "pastoral", druga: "egida", metal: ZLOTO }],
  krolCiem: [nietoperz, { kolor: "#f4efe2", kolor2: "#8d7bb8", skrzydla: "#e8d0a0", plamy: "#8d2230", oczy: "#ff5a3c", glowa: "korona" }],
  jutro: [duch, { kolor: "#7a6242", twarz: "#1f1a14", oczy: "#7dffb0", obszycie: ZLOTO, glowa: "kapelusz", czapka: "#33283a", bron: "sierp", druga: "lampion" }],
  nic: [wielkieOko, { kolor: "#0f0c18", oczy: "#ffffff", r: 11, szypulki: true }],
  paniPlywow: [czlowiek, { szer: 5, wzrost: 3, szata: true, skora: "#dfe6ff", oczy: "#2f5a9c", wlosy: "#f4f6ff", tunika: "#4f7fc4", obszycie: "#ffffff", plaszcz: "#2f4a86", skrzydla: "#a8c8f5", glowa: "diadem", magia: "#a8dcff", bron: "pastoral", druga: "orb", metal: "#e6e4f2" }],
  slonecznyMlot: [czlowiek, { szer: 8, glowaR: 6.4, wzrost: 4, szyja: 0, reka: 3, noga: 3, skora: "#ffb03b", oczy: "#ffffff", broda: "#fff0b0", dlugaBroda: true, tunika: "#8a2a14", rekaw: "#ffb03b", brzuch: "#5a1f14", naramienniki: ZLOTO, glowa: "korona", czapka: "#ffe14a", bron: "mlot", metal: "#ffe08a", magia: "#ffe14a" }],
  ogonSwiata: [smok, { kolor: "#2f4f8a", kolor2: "#1c305c", brzuch: "#a8dcf5", kolce: "#e6f8ff", oczy: "#ffffff", skrzydla: 1.1, rogi: 4, runy: "#a8dcf5" }],
  krolowaGwiazd: [czlowiek, { szer: 5.4, wzrost: 4, szata: true, skora: "#fff0e0", oczy: "#5a3aa8", wlosy: "#ffe08a", tunika: "#3d3a8a", obszycie: "#ffe08a", plaszcz: "#6b49b8", skrzydla: "#fff6d8", zbroja: "plaszczGwiazd", glowa: "korona", magia: "#ffe08a", bron: "pastoral", druga: "orb", metal: "#fff0b0", naramienniki: ZLOTO }],
  drugaStrona: [golem, { kolor: "#26263a", kolor2: "#171726", blask: "#9db8ff", koral: "#4a4a6e", bron: "sierp", metal: "#e6e4f2" }],
  zgasle: [golem, { kolor: "#2a1c1c", kolor2: "#1a1012", blask: "#ff5a2c", koral: "#5a2a20", ogien: true, bron: "maczuga" }],
  gwiazdojad: [wielkieOko, { kolor: "#1f3f6a", oczy: "#ffe08a", r: 11, szypulki: true }],
  opowiadacz: [czlowiek, { szer: 5.2, wzrost: 2, garb: 1, szata: true, skora: "#17122a", oczy: "#ffe08a", tunika: "#f1ecdf", obszycie: ZLOTO, plaszcz: "#8d7bd0", glowa: "kaptur", czapka: "#f1ecdf", bron: "kostur", druga: "ksiega", magia: "#ffe08a" }],
  tytanGor: [golem, { kolor: "#7d7a88", kolor2: "#54515f", blask: "#ffb03b", mech: true, koral: "#f0f4fa", bron: "maczuga" }],
  matkaRojow: [skorpion, { kolor: "#4f7a2c", kolor2: "#2f4a1c", zadlo: "#d8ff5a", oczy: "#ff3d30", korona: true }],
  lewiatan: [smok, { kolor: "#2f7a9c", kolor2: "#1f4f6d", brzuch: "#b5f0ff", kolce: "#7de0ff", oczy: "#ffe14a", skrzydla: 0.6, rogi: 3, runy: "#7de0ff" }],
  olbrzymPopiolow: [golem, { kolor: "#3a3438", kolor2: "#252024", blask: "#ff5a2c", ogien: true, bron: "mlot", metal: "#6a5a5a" }],
  wszechwidzacy: [wielkieOko, { kolor: "#a83a5a", oczy: "#ffd257", r: 11, szypulki: true }],
  jezdziecKonca: [czlowiek, { kosci: true, szer: 7, glowaR: 6, wzrost: 4, oczy: "#ff3d30", plaszcz: "#1d1826", naramienniki: "#4a4458", glowa: "rogaty", magia: "#ff3d30", bron: "kosa", metal: "#d8d4e4", druga: "czaszka" }],
  zamiec: [duch, { kolor: "#d4ecf8", twarz: "#5f8aa8", oczy: "#ffffff", obszycie: "#6cc9ff", glowa: "korona", czapka: "#b5f0ff", bron: "pastoral" }],
  pradab: [golem, { kolor: "#5a4430", kolor2: "#3f2f20", blask: "#ffd257", koral: "#5f9a3f", mech: true, bron: "maczuga" }],
  bibliotekarz: [czlowiek, { szer: 5, szata: true, skora: "#d8c8b0", oczy: "#7de0ff", broda: "#f4efe2", dlugaBroda: true, tunika: "#5a2a3f", obszycie: ZLOTO, plaszcz: "#33182a", glowa: "mitra", czapka: "#8d2230", bron: "pastoral", druga: "ksiega" }],
  krolCiszy: [czlowiek, { szer: 7, wzrost: 3, skora: "#cfc3f0", oczy: "#17122a", tunika: "#211d33", plaszcz: "#4a3f6a", zbroja: "runiczna", glowa: "korona", magia: "#cfc3f0", metal: "#6c6490", bron: "kosa", naramienniki: "#8a84a8" }],
  pierwszyMroz: [smok, { kolor: "#a8d4ec", kolor2: "#6fa8cc", brzuch: "#f4fbff", kolce: "#ffffff", oczy: "#1f5fff", skrzydla: 1.1, rogi: 3 }],
  dzikaPani: [czlowiek, { szer: 5, wzrost: 2, skora: "#b8c890", oczy: "#ff7a2c", wlosy: "#4f7a2c", tunika: "#3f5a2c", plaszcz: "#5a4430", glowa: "czaszkaHelm", metal: "#d8e0b0", bron: "wlocznia" }],
  wymazany: [duch, { kolor: "#17141f", twarz: "#f1ecdf", oczy: "#17141f", obszycie: "#3a3a66", bron: "sierp", druga: "ksiega" }],
  cien: [czlowiek, { szer: 6, wzrost: 2, skora: "#0f0c18", oczy: "#ff5a8a", tunika: "#1d1830", plaszcz: "#0f0c18", rekaw: "#1d1830", spodnie: "#0f0c18", metal: "#4a3f6a", bron: "miecz", druga: "egida", magia: "#ff5a8a" }],
  ork: [czlowiek, { szer: 7.4, glowaR: 6.4, wzrost: 3, szyja: 0, reka: 2.8, noga: 2.8, skora: "#6fa544", kly: true, oczy: "#ff3d30", tunika: "#842536", rekaw: "#6fa544", naramienniki: "#6b4a34", glowa: "rogaty", metal: "#9aa3b5", bron: "dwureczny", plaszcz: "#5a2a24" }],
  krolowa: [pajak, { kolor: "#7d2230", nogi: "#4f1520", oczy: "#ffe14a", gruby: 10, znak: "#ff7a5c", korona: true }],
  straznik: [golem, { kolor: "#3f7f9c", kolor2: "#2c5d75", blask: "#b5fff0", koral: "#f0788a", bron: "wlocznia", metal: "#f0c04a" }],
  wladca: [golem, { kolor: "#46282a", kolor2: "#331c20", blask: "#ffb03b", ogien: true }],
  smok: [smok, { kolor: "#cc3f3f", kolor2: "#8f2836", brzuch: "#f0c46a", kolce: "#f4e8c8", oczy: "#ffe14a", skrzydla: 1.05 }],
  krolKosci: [czlowiek, { kosci: true, szer: 6.4, glowaR: 6, wzrost: 3, oczy: "#7dff6a", plaszcz: "#6a2a86", naramienniki: ZLOTO, glowa: "korona", magia: "#7dff6a", bron: "ostrzeRun", metal: "#b5f0ff", druga: "czaszka" }],
  tkaczka: [pajak, { kolor: "#4a3188", nogi: "#33215f", oczy: "#7dfff0", gruby: 9, znak: "#7dfff0", kobieta: true }],
  kaplan: [duch, { kolor: "#3a2f63", twarz: "#1c1633", oczy: "#ff5a8a", obszycie: ZLOTO, glowa: "mitra", czapka: "#5a4896", bron: "pastoral", druga: "ksiega" }],
  praKowal: [czlowiek, { szer: 7.6, glowaR: 6.2, wzrost: 3, szyja: 0, reka: 2.8, noga: 2.8, czteroreki: true, skora: "#d09a55", oczy: "#ff7a2c", broda: "#f4efe2", dlugaBroda: true, tunika: "#3f2f2c", rekaw: "#d09a55", naramienniki: "#8d93a3", bron: "mlot", metal: "#ff9d3b" }],
  prasmok: [smok, { kolor: "#4d3f7a", kolor2: "#2c2350", brzuch: "#8fd8ef", kolce: "#9be8ff", oczy: "#9be8ff", skrzydla: 1.15, rogi: 4, runy: "#9be8ff" }],
  skrzynia: [skrzynia, {}],
  skrzyniaOtwarta: [skrzynia, { otwarta: true }],
};
BRONIE.krotkiMiecz = (o, p, m) => ostrze(o, p, 10, 1.3, m, 2);

// ---------- Bohater w założonym sprzęcie ----------

const BARWY_JAKOSCI = { zwykly: null, solidny: "#8fc48a", rzadki: "#7db4f2", epicki: "#bd8cf5", legendarny: "#ffce52", mityczny: "#ff5f8f" };
const TKANINY = { kurta: "#8a5a34", utwardzana: "#6e4a30", wezowa: "#4f9a58", szata: "#4f6fc4", plaszczGwiazd: "#2c3470", kaptur: "#3d3550", kapelusz: "#6b49b8", turban: "#e8e2d0", kosciana: KOSC, calun: "#26343a" };

function wygladBohatera(postac) {
  const w = {}, sprzet = postac.ekwipunek;
  const kolor = (p) => BARWY_JAKOSCI[p.jakosc] ? zmieszaj(TKANINY[p.typ] || STAL, BARWY_JAKOSCI[p.jakosc], 0.62) : TKANINY[p.typ] || STAL;
  if (sprzet.bron) Object.assign(w, { bron: sprzet.bron.typ, metal: kolor(sprzet.bron) });
  if (sprzet.druga) Object.assign(w, { druga: sprzet.druga.typ, metalDrugiej: kolor(sprzet.druga) });
  else if (postac.klasa === "wojownik") w.druga = null;
  if (sprzet.druga?.typ === "plaszcz") w.plaszcz = kolor({ typ: "kaptur", jakosc: sprzet.druga.jakosc });
  if (sprzet.glowa) Object.assign(w, { glowa: sprzet.glowa.typ, czapka: kolor(sprzet.glowa) });
  if (sprzet.zbroja) Object.assign(w, { zbroja: sprzet.zbroja.typ, pancerz: kolor(sprzet.zbroja) });
  if (sprzet.rekawice) w.rekawice = kolor(sprzet.rekawice);
  if (sprzet.buty) w.buty = zmieszaj("#6e4a30", kolor(sprzet.buty), 0.5);
  if (sprzet.amulet) w.symbol = BARWY_JAKOSCI[sprzet.amulet.jakosc] || ZLOTO;
  return w;
}

const narysujBohatera = () => {
  for (const plotno of [element("bohater").querySelector("canvas"), element("portret")]) narysuj(plotno, postac.klasa, false, wygladBohatera(postac));
};

// ---------- Ruch ----------

const klatki = new Map();      // gotowe obrazki, żeby każdą klatkę liczyć tylko raz
const ruchome = new Set();

function klatka({ nazwa, odwrocony, wyglad, klucz, stan, nr }) {
  const k = `${klucz}|${stan}|${nr}`;
  if (!klatki.has(k)) {
    if (klatki.size > 500) klatki.clear();
    const [buduj, cechy] = WYGLADY[nazwa], poza = POZY[stan][nr], o = nowyObraz();
    if (poza.o) Object.assign(o, { obrot: poza.o, dx: -poza.o / 90 * 17, dy: poza.o < -60 ? -4 : 0 });
    buduj(o, { ...cechy, ...wyglad }, poza);
    klatki.set(k, gotowyObraz(o, odwrocony));
  }
  return klatki.get(k);
}

function pokazKlatke(plotno) {
  const p = plotno.getContext("2d");
  p.clearRect(0, 0, plotno.width, plotno.height);
  p.drawImage(klatka(plotno.postac), 0, 0);
}

function narysuj(plotno, nazwa, odwrocony = false, wyglad = {}) {
  const klucz = nazwa + odwrocony + JSON.stringify(wyglad);
  if (plotno.postac?.klucz === klucz) return;
  plotno.width = plotno.height = 48 * SKALA;
  plotno.postac = { nazwa, odwrocony, wyglad, klucz, stan: plotno.postac?.stan || "stoi", nr: 0, nastepna: 0 };
  ruchome.add(plotno);
  pokazKlatke(plotno);
}

// "stoi" i "idzie" powtarzają się. "cios", "czar" i "bol" wracają potem do poprzedniego stanu, a "pada" zostaje na końcu.
function ustawRuch(plotno, stan) {
  const p = plotno.postac;
  if (!p || (p.stan === "pada" && stan === "bol")) return;
  Object.assign(p, { stan, nr: stan === "pada" && bezAnimacji ? POZY.pada.length - 1 : 0, nastepna: performance.now() + CZAS_KLATKI[stan] });
  if (bezAnimacji && ["cios", "czar", "bol"].includes(stan)) p.stan = "stoi";
  pokazKlatke(plotno);
}

// Uruchamiane na końcu gra.js, gdy wszystkie skrypty są już wczytane.
const uruchomRuch = () => setInterval(() => {
  if (bezAnimacji || document.hidden) return;
  const teraz = performance.now();
  for (const plotno of ruchome) {
    if (!plotno.isConnected) { ruchome.delete(plotno); continue; }
    const p = plotno.postac;
    if (teraz < p.nastepna) continue;
    p.nastepna = teraz + CZAS_KLATKI[p.stan] / (p.stan === "stoi" ? 1 : tempo());
    const ostatnia = p.nr === POZY[p.stan].length - 1;
    if (ostatnia && p.stan === "pada") continue;
    if (ostatnia && !["stoi", "idzie"].includes(p.stan)) p.stan = "stoi";
    p.nr = ostatnia ? 0 : p.nr + 1;
    pokazKlatke(plotno);
  }
}, 20);
