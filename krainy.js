// Rysowana mapa krainy i budynki w mieście.

// ---------- Mapa ----------

const MAPA = { szerokosc: 240, wysokosc: 104 };

const pieczatka = (bok, rysuj) => { const o = nowyObraz(bok); rysuj(o); return gotowyObraz(o); };
const ELEMENTY_MAPY = {
  drzewo: () => pieczatka(16, (o) => { punkt(o, 7, 10, "#5a3b26", 2, 5); elipsa(o, 8, 7, 5, 5, "#3f7a3c"); elipsa(o, 6, 5, 2.6, 2.4, "#569a48", true); }),
  choinka: () => pieczatka(16, (o) => { punkt(o, 7, 12, "#4a3020", 2, 3); wielokat(o, [[8, 1], [13, 13], [3, 13]], "#2d5e45"); wielokat(o, [[8, 1], [11, 7], [5, 7]], "#3f7a58"); }),
  gora: () => pieczatka(40, (o) => { wielokat(o, [[1, 38], [14, 10], [20, 18], [27, 4], [39, 38]], "#6d6a7a"); wielokat(o, [[27, 4], [32, 14], [28, 13], [25, 16], [22, 13]], "#f0f4fa"); wielokat(o, [[14, 10], [18, 16], [14, 17], [11, 16]], "#f0f4fa"); }),
  jaskinia: () => pieczatka(40, (o) => { wielokat(o, [[2, 38], [8, 16], [20, 8], [33, 15], [38, 38]], "#5c6152"); elipsa(o, 20, 34, 8, 11, "#17141f"); for (const x of [15, 20, 25]) kreska(o, x, 24, x + 1, 30, 0.5, "#cfd6c4", true); }),
  wulkan: () => pieczatka(48, (o) => { for (const [x, y, r] of [[24, 6, 6], [30, 3, 5], [18, 3, 4]]) elipsa(o, x, y, r, r * 0.7, "#6b6070"); wielokat(o, [[1, 46], [17, 13], [31, 13], [47, 46]], "#5a3c38"); wielokat(o, [[17, 13], [31, 13], [27, 18], [21, 18]], "#ffb03b"); kreska(o, 24, 16, 21, 30, 1.6, "#f0731c", true); kreska(o, 27, 16, 33, 34, 1.3, "#f0731c", true); }),
  zamek: () => pieczatka(48, (o) => { wielokat(o, [[4, 46], [10, 32], [38, 32], [44, 46]], "#54434d"); for (const [x, y, s] of [[12, 14, 6], [30, 14, 6], [19, 6, 10]]) { wielokat(o, [[x, y], [x + s, y], [x + s, 38], [x, 38]], "#6a5563"); wielokat(o, [[x - 1, y], [x + s / 2, y - 7], [x + s + 1, y]], "#8d2230"); punkt(o, x + s / 2 - 1, y + 5, "#ffb03b", 2, 3); } elipsa(o, 24, 37, 3, 5, "#241a22"); }),
  krypta: () => pieczatka(40, (o) => { wielokat(o, [[10, 36], [10, 17], [20, 9], [30, 17], [30, 36]], "#7a7488"); punkt(o, 16, 22, "#1d1826", 8, 14); punkt(o, 19, 11, "#d9d4e4", 2, 6); punkt(o, 17, 13, "#d9d4e4", 6, 2); for (const x of [3, 34]) { elipsa(o, x + 1, 32, 2.6, 3, "#9a94a8"); punkt(o, x - 1, 32, "#9a94a8", 5, 5); } }),
  swiatynia: () => pieczatka(40, (o) => { wielokat(o, [[5, 17], [20, 7], [35, 17]], "#8fb5bd"); for (const x of [8, 15, 22, 29]) wielokat(o, [[x, 17], [x + 3, 17], [x + 3, 33], [x, 33]], "#a8ccd2"); punkt(o, 5, 32, "#6cc9ff", 30, 3); }),
  lodowaGora: () => pieczatka(44, (o) => { wielokat(o, [[1, 42], [13, 14], [20, 22], [29, 4], [43, 42]], "#8fb8d4"); wielokat(o, [[29, 4], [37, 23], [31, 20], [27, 25], [23, 16]], "#f4fbff"); wielokat(o, [[13, 14], [18, 22], [12, 22], [9, 24]], "#f4fbff"); }),
  suche: () => pieczatka(20, (o) => { kreska(o, 10, 19, 10, 6, 1.2, "#4a3b30"); for (const [x, y, z] of [[3, 5, 12], [17, 4, 10], [6, 1, 7], [14, 1, 7]]) kreska(o, 10, z, x, y, 0.7, "#4a3b30"); }),
  biblioteka: () => pieczatka(48, (o) => { elipsa(o, 24, 42, 19, 5, "#7d7a88"); wielokat(o, [[8, 40], [8, 18], [40, 18], [40, 40]], "#8a6a48"); wielokat(o, [[4, 19], [24, 5], [44, 19]], "#5a2a3f"); for (const x of [12, 20, 28, 35]) punkt(o, x, 22, "#7de0ff", 3, 8); wielokat(o, [[20, 40], [20, 32], [28, 32], [28, 40]], "#3a2418"); }),
  tron: () => pieczatka(48, (o) => { wielokat(o, [[5, 46], [9, 30], [39, 30], [43, 46]], "#2a2540"); for (const [x, y, s] of [[9, 16, 5], [33, 16, 5], [18, 5, 12]]) { wielokat(o, [[x, y], [x + s / 2, y - 6], [x + s, y], [x + s, 40], [x, 40]], "#443c66"); punkt(o, x + s / 2 - 1, y + 4, "#cfc3f0", 2, 5); } wielokat(o, [[20, 46], [20, 36], [28, 36], [28, 46]], "#0f0c18"); }),
  wydma: () => pieczatka(40, (o) => { wielokat(o, [[1, 38], [16, 20], [39, 38]], "#e0b070"); wielokat(o, [[16, 20], [39, 38], [20, 38]], "#b8814a"); wielokat(o, [[27, 38], [30, 10], [35, 38]], "#fff0d0"); wielokat(o, [[22, 38], [23, 18], [28, 38]], "#f0d8b0"); }),
  wyspa: () => pieczatka(44, (o) => { wielokat(o, [[5, 20], [39, 20], [27, 36], [22, 42], [15, 34]], "#6d5a7a"); elipsa(o, 22, 19, 18, 5, "#5f9a5a"); for (const [x, y, k] of [[12, 12, "#f0a0c8"], [22, 8, "#c9a5ff"], [32, 13, "#fff0a8"]]) { kreska(o, x, 19, x, y, 0.8, "#3a6a2c"); elipsa(o, x, y, 4, 3.4, k); } }),
  wieza: () => pieczatka(48, (o) => { wielokat(o, [[14, 46], [16, 16], [32, 16], [34, 46]], "#8d6a3a"); wielokat(o, [[13, 17], [24, 3], [35, 17]], "#5a3b26"); elipsa(o, 24, 25, 7, 7, "#fff6d8"); elipsa(o, 24, 25, 1.4, 1.4, "#3a2a20"); punkt(o, 21, 38, "#3a2a20", 6, 8); }),
  szczelina: () => pieczatka(48, (o) => { elipsa(o, 24, 25, 13, 20, "#3a2578"); elipsa(o, 24, 25, 9, 16, "#120c24"); elipsa(o, 24, 25, 5, 5, "#f4f0ff"); elipsa(o, 25, 25, 2.4, 3, "#7a4fd8", true); }),
  ksiezyc: () => pieczatka(48, (o) => { elipsa(o, 22, 26, 17, 17, "#cfcde0"); for (const [x, y, r] of [[14, 20, 3], [25, 34, 4], [18, 31, 2], [27, 18, 2.4]]) elipsa(o, x, y, r, r * 0.8, "#9b99b5"); wielokat(o, [[30, 6], [33, 6], [27, 22], [34, 30], [28, 46], [25, 46], [30, 31], [23, 22]], "#141a3c", true); }),
  huta: () => pieczatka(48, (o) => { wielokat(o, [[6, 46], [9, 24], [39, 24], [42, 46]], "#6a3420"); for (const x of [10, 30]) wielokat(o, [[x, 24], [x + 1, 6], [x + 7, 6], [x + 8, 24]], "#8a4a30"); elipsa(o, 24, 38, 9, 9, "#ff9d3b"); elipsa(o, 24, 38, 5.5, 5.5, "#fff0b0"); for (const x of [12, 33]) elipsa(o, x + 1, 4, 4, 3, "#ffb03b"); }),
  kometa: () => pieczatka(44, (o) => { wielokat(o, [[14, 22], [42, 4], [36, 16], [43, 20], [26, 34]], "#4f8fc4"); wielokat(o, [[16, 25], [36, 11], [24, 34]], "#a8dcf5"); elipsa(o, 15, 30, 10, 10, "#e6f8ff"); elipsa(o, 12, 27, 3, 3, "#ffffff", true); }),
  palac: () => pieczatka(48, (o) => { for (const [x, y, s] of [[6, 20, 8], [34, 20, 8], [17, 10, 14]]) { wielokat(o, [[x, y], [x + s, y], [x + s, 46], [x, 46]], "#8d7bd0"); wielokat(o, [[x - 2, y], [x + s / 2, y - 11], [x + s + 2, y]], "#ffe08a"); punkt(o, x + s / 2 - 1, y + 5, "#fff6d8", 2, 5); } wielokat(o, [[20, 46], [20, 36], [24, 31], [28, 36], [28, 46]], "#2b2760"); }),
  ognisko: () => pieczatka(20, (o) => { wielokat(o, [[1, 18], [7, 6], [13, 18]], "#a8703c"); kreska(o, 12, 18, 19, 16, 1, "#5a3b26"); wielokat(o, [[13, 16], [15, 9], [18, 16]], "#f0731c"); }),
  dom: () => pieczatka(20, (o) => { wielokat(o, [[4, 10], [16, 10], [16, 19], [4, 19]], "#d8c39a"); wielokat(o, [[2, 11], [10, 3], [18, 11]], "#a8483a"); punkt(o, 9, 14, "#5a3b26", 3, 5); punkt(o, 5, 13, "#ffd257", 2, 2); }),
};

const KRAINY = { poludnie: "☀️ Południe", polnoc: "❄️ Północ", zaswiaty: "🌌 Zaświaty", gwiazdy: "🌠 Gwiazdy" };
const KLUCZ_KRAINY = { polnoc: "twierdza", zaswiaty: "tron", gwiazdy: "pustka" }; // loch, którego ukończenie otwiera krainę
const MIASTA = { poludnie: "Rozdroże", polnoc: "Ostatni Ogień", zaswiaty: "Przystań Dusz", gwiazdy: "Latarnia" };
const krainaLochu = (id) => LOCHY[id].kraina || "poludnie";
const krainaOtwarta = (kraina) => !KLUCZ_KRAINY[kraina] || Boolean(postac.ukonczone[KLUCZ_KRAINY[kraina]]);
const otwarteLochy = () => Object.keys(LOCHY).filter((id) => krainaOtwarta(krainaLochu(id)));

function narysujMape(plotno, kraina = "poludnie") {
  if (plotno.dataset.gotowe === kraina) return;
  plotno.dataset.gotowe = kraina;
  plotno.width = MAPA.szerokosc * SKALA;
  plotno.height = MAPA.wysokosc * SKALA;
  const p = plotno.getContext("2d");
  p.scale(SKALA, SKALA);
  p.imageSmoothingEnabled = false;
  narysujKraine(p, kraina);
  // Światło z góry i ciemniejsze brzegi.
  const swiatlo = p.createRadialGradient(MAPA.szerokosc / 2, MAPA.wysokosc * 0.4, 30, MAPA.szerokosc / 2, MAPA.wysokosc * 0.4, MAPA.szerokosc * 0.62);
  swiatlo.addColorStop(0, "#fff6d018"); swiatlo.addColorStop(0.55, "#00000000"); swiatlo.addColorStop(1, "#0a061488");
  p.fillStyle = swiatlo;
  p.fillRect(0, 0, MAPA.szerokosc, MAPA.wysokosc);
}

function narysujKraine(p, kraina) {
  const { szerokosc: s, wysokosc: w } = MAPA;
  const X = (x) => x / 100 * s, Y = (y) => y / 100 * w;
  prostokat(p, { polnoc: "#d4e2ec", zaswiaty: "#2a2148", gwiazdy: "#141a3c" }[kraina] || "#5d8a4a", 0, 0, s, w);
  // Okolica każdego lochu ma swoją barwę, a brzegi plam są postrzępione.
  const plama = (cx, cy, rx, ry, kolor) => { p.fillStyle = kolor; const k = 1 / SKALA; for (let y = 0; y < w; y += k) for (let x = 0; x < s; x += k) if (((x - X(cx)) / rx) ** 2 + ((y - Y(cy)) / ry) ** 2 < 0.8 + ziarno(x * 7 + y * 131) * 0.4) p.fillRect(x, y, k, k); };
  const stawiaj = (nazwa, x, y) => { const o = ELEMENTY_MAPY[nazwa](); const b = o.width / SKALA, lewo = Math.round(X(x) - b / 2), gora = Math.round(Y(y) - b); p.fillStyle = "#0000002e"; p.beginPath(); p.ellipse(lewo + b / 2 + 1, gora + b - 1, b * 0.4, b * 0.09, 0, 0, 7); p.fill(); p.drawImage(o, lewo, gora, b, b); };
  const szlak = (punkty, kolor) => { for (let k = 0; k < punkty.length - 1; k++) for (let i = 0; i < 26; i++) {
    const t = i / 26, [a, b] = [punkty[k], punkty[k + 1]];
    if (i % 3) prostokat(p, kolor, X(a[0] + (b[0] - a[0]) * t) + Math.sin(t * 6) * 3, Y(a[1] + (b[1] - a[1]) * t), 2, 2);
  } };
  if (kraina === "zaswiaty") {
    plama(12, 76, 48, 30, "#c9985c"); plama(34, 30, 44, 26, "#3f5a68"); plama(66, 30, 42, 26, "#5a452c"); plama(88, 72, 44, 34, "#120c24");
    for (let i = 0; i < 200; i++) prostokat(p, i % 3 ? "#8d7bd066" : "#ffffffaa", Math.floor(ziarno(i) * s), Math.floor(ziarno(i + 500) * w), 1, 1);
    szlak([[14, 72], [33, 32], [50, 66], [66, 32], [86, 72]], "#c9a5ff");
    for (const [x, y] of [[4, 62], [22, 60], [8, 98]]) stawiaj("wydma", x, y);
    for (const [x, y] of [[23, 46], [45, 44]]) stawiaj("wyspa", x, y);
    stawiaj("wieza", 76, 40); stawiaj("szczelina", 96, 62); stawiaj("ognisko", 47, 56); stawiaj("ognisko", 53, 58);
    for (let i = 0; i < 9; i++) stawiaj("suche", 34 + ziarno(i + 80) * 40, 84 + ziarno(i + 90) * 16);
    return;
  }
  if (kraina === "gwiazdy") {
    plama(12, 76, 46, 30, "#3a3f66"); plama(34, 30, 44, 26, "#5a2a24"); plama(66, 30, 42, 26, "#1f4468"); plama(88, 72, 46, 34, "#3a2f78");
    for (let i = 0; i < 320; i++) prostokat(p, ["#ffffff", "#a8c8ff88", "#ffe08a99", "#c9b3f566"][i % 4], Math.floor(ziarno(i) * s), Math.floor(ziarno(i + 500) * w), 1, 1);
    szlak([[14, 72], [33, 32], [50, 66], [66, 32], [86, 72]], "#ffe08a");
    stawiaj("ksiezyc", 11, 52); stawiaj("huta", 23, 50); stawiaj("huta", 43, 52); stawiaj("kometa", 56, 46); stawiaj("kometa", 78, 48); stawiaj("palac", 90, 58);
    stawiaj("ognisko", 47, 56); stawiaj("ognisko", 53, 58);
    return;
  }
  if (kraina === "polnoc") {
    plama(12, 74, 44, 30, "#b0d4ea"); plama(34, 30, 46, 28, "#8a9a88"); plama(66, 30, 40, 26, "#c9b8a0"); plama(88, 72, 44, 34, "#6c6490");
    for (let i = 0; i < 260; i++) prostokat(p, i % 2 ? "#00000012" : "#ffffff66", Math.floor(ziarno(i) * s), Math.floor(ziarno(i + 500) * w), 2, 1);
    szlak([[14, 72], [33, 32], [50, 66], [66, 32], [86, 72]], "#8d7f9a");
    for (const [x, y] of [[5, 58], [16, 48], [48, 26], [84, 30]]) stawiaj("lodowaGora", x, y);
    stawiaj("biblioteka", 73, 38); stawiaj("tron", 95, 60); stawiaj("ognisko", 47, 56); stawiaj("ognisko", 53, 58);
    for (let i = 0; i < 24; i++) stawiaj(i % 4 ? "suche" : "choinka", 21 + ziarno(i + 3) * 22, 16 + ziarno(i + 40) * 38);
    for (let i = 0; i < 8; i++) stawiaj("choinka", 28 + ziarno(i + 80) * 46, 84 + ziarno(i + 90) * 16);
    return;
  }
  plama(8, 80, 34, 26, "#6a7560"); plama(28, 18, 40, 24, "#6f7a58"); plama(74, 18, 44, 28, "#7a5a48"); plama(92, 82, 36, 30, "#6a5560");
  plama(50, 80, 34, 20, "#c9b87a"); plama(50, 81, 30, 17, "#3f86a8"); plama(50, 82, 24, 12, "#2f6a90");
  for (let i = 0; i < 260; i++) prostokat(p, i % 2 ? "#00000014" : "#ffffff16", Math.floor(ziarno(i) * s), Math.floor(ziarno(i + 500) * w), 2, 1);
  // Rzeka z gór do jeziora i szlak między lochami.
  for (let i = 0; i <= 60; i++) { const t = i / 60; prostokat(p, "#3f86a8", X(36 + t * 10 + Math.sin(t * 8) * 2), Y(24 + t * 44), 4, 2); }
  szlak([[12, 74], [31, 34], [50, 32], [69, 34], [88, 74]], "#e0cc94");
  for (let i = 0; i < 9; i++) prostokat(p, "#e0cc94", X(50), Y(34 + i * 4), 2, 2);
  for (const [x, y] of [[20, 24], [41, 22], [36, 16]]) stawiaj("gora", x, y);
  stawiaj("jaskinia", 27, 40); stawiaj("wulkan", 76, 40);
  for (const [x, y] of [[46, 22], [53, 20], [49, 28], [56, 28]]) stawiaj("dom", x, y);
  stawiaj("krypta", 6, 62); stawiaj("swiatynia", 57, 78); stawiaj("zamek", 95, 58);
  for (let i = 0; i < 26; i++) stawiaj(i % 3 ? "drzewo" : "choinka", 17 + ziarno(i + 3) * 18, 58 + ziarno(i + 40) * 42);
  for (let i = 0; i < 9; i++) stawiaj("choinka", 1 + ziarno(i + 80) * 14, 22 + ziarno(i + 90) * 14);
  for (let i = 0; i < 12; i++) stawiaj("drzewo", 66 + ziarno(i + 60) * 14, 66 + ziarno(i + 70) * 34);
}

// ---------- Miasto ----------

const okno = (o, x, y) => { punkt(o, x, y, "#3a2a20", 7, 8); punkt(o, x + 1, y + 1, "#ffd257", 5, 6); punkt(o, x + 3, y + 1, "#3a2a20", 1, 6); };
const BUDYNKI = {
  kupiec: { osoba: "kupiec", rysuj: (o) => {
    for (const x of [6, 54]) punkt(o, x, 20, "#6b4226", 3, 42);
    for (let i = 0; i < 6; i++) wielokat(o, [[4 + i * 9.4, 14], [13.4 + i * 9.4, 14], [13.4 + i * 9.4, 28], [8.7 + i * 9.4, 31], [4 + i * 9.4, 28]], i % 2 ? "#f1ecdf" : "#c2463c");
    wielokat(o, [[3, 44], [61, 44], [61, 62], [3, 62]], "#9c6a3e"); punkt(o, 3, 50, "#6b4226", 58, 1); punkt(o, 3, 56, "#6b4226", 58, 1);
    elipsa(o, 13, 42, 4, 3, "#cc3f3f"); elipsa(o, 21, 42, 3.4, 3, "#e5b454"); elipsa(o, 50, 40, 4, 5, "#5fc46a"); punkt(o, 48, 34, "#cfe0ee", 4, 3);
  } },
  kowal: { osoba: "kowalMiejski", rysuj: (o) => {
    for (const [x, y, r] of [[50, 5, 4], [54, 1, 3]]) elipsa(o, x, y, r, r * 0.8, "#8d8896");
    wielokat(o, [[44, 8], [54, 8], [54, 26], [44, 26]], "#6a6776"); wielokat(o, [[6, 26], [58, 26], [58, 62], [6, 62]], "#7d7a88");
    for (const [x, y] of [[9, 30], [20, 34], [11, 42], [9, 54], [50, 32], [52, 44], [49, 56]]) punkt(o, x, y, "#64616f", 7, 3);
    wielokat(o, [[1, 28], [12, 12], [52, 12], [63, 28]], "#54434d"); elipsa(o, 40, 52, 9, 13, "#241a1c"); wielokat(o, [[33, 62], [35, 51], [39, 55], [42, 46], [45, 54], [48, 62]], "#f0731c"); wielokat(o, [[37, 62], [41, 54], [45, 62]], "#ffd257", true);
    wielokat(o, [[3, 53], [19, 53], [14, 57], [15, 62], [7, 62], [8, 57]], "#565a68");
  } },
  karczma: { osoba: "karczmarz", rysuj: (o) => {
    wielokat(o, [[8, 24], [56, 24], [56, 62], [8, 62]], "#d8c39a"); for (const x of [8, 30, 53]) punkt(o, x, 24, "#6b4226", 3, 38); punkt(o, 8, 41, "#6b4226", 48, 3);
    wielokat(o, [[3, 26], [16, 6], [48, 6], [61, 26]], "#8f4a34"); for (let y = 11; y < 25; y += 4) punkt(o, 14 - y / 3, y, "#6f3626", 36 + y * 0.66, 1);
    okno(o, 15, 30); okno(o, 41, 30); okno(o, 40, 49); wielokat(o, [[14, 47], [26, 47], [26, 62], [14, 62]], "#5a3b26"); punkt(o, 23, 54, ZLOTO, 1, 2);
    kreska(o, 57, 30, 63, 30, 0.8, "#3a2a20"); wielokat(o, [[56, 33], [63, 33], [63, 41], [56, 41]], ZLOTO); punkt(o, 57, 33, "#ffffff", 5, 2);
  } },
  zlecenia: { osoba: "herold", rysuj: (o) => {
    for (const x of [10, 50]) punkt(o, x, 20, "#5a3b26", 4, 42); wielokat(o, [[4, 18], [60, 18], [60, 48], [4, 48]], "#9c6a3e"); wielokat(o, [[2, 19], [32, 8], [62, 19]], "#6b4226");
    for (const [x, y, k] of [[9, 22, "#f1ecdf"], [24, 24, "#ead9a8"], [40, 22, "#f1ecdf"], [14, 35, "#ead9a8"], [46, 34, "#f1ecdf"]]) { wielokat(o, [[x, y], [x + 11, y], [x + 11, y + 11], [x, y + 11]], k); for (const d of [4, 6, 8]) punkt(o, x + 2, y + d, "#8d7a5a", 7, 1); punkt(o, x + 5, y, "#cc3f3f", 2, 2); }
  } },
};
Object.assign(WYGLADY, {
  kupiec: [czlowiek, { szer: 6, brzuch: "#3f6fa8", wlosy: "#5a3722", broda: "#5a3722", tunika: "#3f6fa8", glowa: "turban", czapka: "#e5b454" }],
  kowalMiejski: [czlowiek, { szer: 6.6, reka: 2.6, wlosy: "#a8482c", broda: "#a8482c", tunika: "#5a4a40", rekaw: "#f0b98a", brzuch: "#6b4226", bron: "mlot" }],
  karczmarz: [czlowiek, { szer: 6.4, wlosy: "#c9a35a", tunika: "#6f8a4a", brzuch: "#f1ecdf" }],
  herold: [czlowiek, { szer: 4.6, wlosy: "#3a2a20", tunika: "#8d2230", plaszcz: "#4f2a6b", druga: "ksiega", glowa: "helm", czapka: "#8d2230" }],
});

function postawBudynki() {
  for (const [id, { osoba, rysuj }] of Object.entries(BUDYNKI)) {
    const scena = element("budynek-" + id);
    if (scena.children.length) continue;
    const czlek = document.createElement("canvas");
    narysuj(czlek, osoba, id === "kowal");
    scena.append(pieczatka(64, rysuj), czlek);
  }
}
