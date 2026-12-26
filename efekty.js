// Cząstki i wstrząsy na polu walki. Każdy cios ma swój styl.

// kolory, ile cząstek, predkosc, ciezar (dodatni: spadają, ujemny: unoszą się), zycie w sekundach.
// luki: cięcia, pierscien: rozchodząca się fala, wstrzas: siła drżenia ekranu.
const STYLE_EFEKTOW = {
  ciecie: { kolory: ["#ffffff", "#ffe9a8"], ile: 8, predkosc: 50, ciezar: 90, zycie: 0.35, luki: [-40] },
  podwojne: { kolory: ["#ffffff", "#ff9aa8"], ile: 10, predkosc: 55, ciezar: 90, zycie: 0.35, luki: [-45, 45] },
  uderzenie: { kolory: ["#ffd257", "#ffffff", "#b5afbd"], ile: 20, predkosc: 80, ciezar: 160, zycie: 0.5, luki: [-20], pierscien: "#ffe9a8", wstrzas: 4 },
  wir: { kolory: ["#ffffff", "#cfe6ff"], ile: 26, predkosc: 90, ciezar: 0, zycie: 0.5, luki: [0, 90, 180, 270], wstrzas: 3 },
  gwiazdy: { kolory: ["#ffd257", "#fff6c9"], ile: 14, predkosc: 45, ciezar: -20, zycie: 0.7, pierscien: "#ffd257", wstrzas: 3 },
  swiatlo: { kolory: ["#fff6c9", "#ffd257", "#ffffff"], ile: 26, predkosc: 25, ciezar: -70, zycie: 0.8, pierscien: "#fff6c9" },
  fala: { kolory: ["#ffd257", "#f0731c"], ile: 10, predkosc: 70, ciezar: 0, zycie: 0.4, pierscien: "#ffb35a", wstrzas: 5 },
  egzekucja: { kolory: ["#d8323c", "#8d2230", "#ff7a7a"], ile: 26, predkosc: 75, ciezar: 190, zycie: 0.55, luki: [90], wstrzas: 4 },
  dym: { kolory: ["#8d839c", "#b5afbd", "#5c5468"], ile: 26, predkosc: 28, ciezar: -25, zycie: 0.8, duze: true },
  piasek: { kolory: ["#d9b878", "#b8935a", "#f0dca8"], ile: 28, predkosc: 70, ciezar: 60, zycie: 0.55 },
  trucizna: { kolory: ["#7ddf64", "#4a9a3a", "#c9f58a"], ile: 20, predkosc: 25, ciezar: -45, zycie: 0.8, duze: true },
  ogien: { kolory: ["#ffd257", "#f0731c", "#c2331f"], ile: 20, predkosc: 45, ciezar: -70, zycie: 0.55 },
  wybuch: { kolory: ["#ffffff", "#ffd257", "#f0731c", "#c2331f", "#4a3b34"], ile: 48, predkosc: 105, ciezar: -30, zycie: 0.7, duze: true, pierscien: "#ffd257", wstrzas: 7 },
  lod: { kolory: ["#ffffff", "#a5ecff", "#4f9ae0"], ile: 24, predkosc: 65, ciezar: 120, zycie: 0.6, pierscien: "#a5ecff" },
  mrok: { kolory: ["#c78bff", "#7a3fd0", "#2f1a5a"], ile: 26, predkosc: 40, ciezar: -35, zycie: 0.8, duze: true, pierscien: "#7a3fd0" },
  dusze: { kolory: ["#5dff8f", "#c9ffd8", "#2f8a5a"], ile: 24, predkosc: 35, ciezar: -60, zycie: 0.8, pierscien: "#5dff8f" },
  tarcza: { kolory: ["#6cc9ff", "#ffffff"], ile: 18, predkosc: 40, ciezar: -30, zycie: 0.7, pierscien: "#6cc9ff" },
  leczenie: { kolory: ["#9df08a", "#ffffff"], ile: 10, predkosc: 18, ciezar: -50, zycie: 0.8 },
  smierc: { kolory: ["#5c5468", "#8d839c", "#2f2a3c"], ile: 18, predkosc: 35, ciezar: -30, zycie: 0.7, duze: true },
};

// Styl podstawowych ciosów. Umiejętności mają swój w polu efekt (umiejetnosci.js).
const EFEKTY_KLAS = {
  wojownik: { zwykly: "ciecie", klasowy: "uderzenie" }, zabojca: { zwykly: "ciecie", klasowy: "podwojne" },
  mag: { zwykly: "ogien", klasowy: "lod" }, nekromanta: { zwykly: "dusze", klasowy: "dusze" },
};
const stylCiosu = (cios) => cios.efekt || EFEKTY_KLAS[postac.klasa][cios.id] || "ciecie";

const PIKSEL = 3; // jedna cząstka to kwadrat 3 na 3 piksele ekranu
let czastki = [], ksztalty = [], ostatniCzas = 0;

function pokazEfekt(cel, styl) {
  zagrajDzwiek(DZWIEK_STYLU[styl] || "cios");
  if (bezAnimacji) return;
  const s = STYLE_EFEKTOW[styl], x = (cel.offsetLeft + cel.offsetWidth / 2) / PIKSEL, y = (cel.offsetTop + cel.offsetHeight * 0.55) / PIKSEL;
  const promien = cel.offsetWidth / PIKSEL / 2;
  if (!czastki.length && !ksztalty.length) {
    const plotno = element("efekty");
    plotno.width = Math.ceil(plotno.offsetWidth / PIKSEL);
    plotno.height = Math.ceil(plotno.offsetHeight / PIKSEL);
    ostatniCzas = performance.now();
    requestAnimationFrame(rysujEfekty);
  }
  for (let i = 0; i < s.ile; i++) {
    const kat = Math.random() * Math.PI * 2, v = s.predkosc * (0.3 + Math.random() * 0.7);
    czastki.push({ x: x + (Math.random() - 0.5) * promien, y: y + (Math.random() - 0.5) * promien, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v * 0.8,
      ciezar: s.ciezar, zycie: s.zycie * (0.5 + Math.random() * 0.5), kolor: losowy(s.kolory), bok: s.duze && Math.random() < 0.5 ? 2 : 1 });
  }
  for (const kat of s.luki || []) ksztalty.push({ rodzaj: "luk", x, y, kat: kat * Math.PI / 180, promien: promien * 1.05, wiek: 0, trwa: 0.22, kolor: s.kolory[0] });
  if (s.pierscien) ksztalty.push({ rodzaj: "pierscien", x, y, promien: promien * 1.6, wiek: 0, trwa: 0.35, kolor: s.pierscien });
  if (s.wstrzas) wstrzas(s.wstrzas);
}

function rysujEfekty(teraz) {
  const plotno = element("efekty"), p = plotno.getContext("2d"), dt = Math.min(0.05, Math.max(0, teraz - ostatniCzas) / 1000) * tempo();
  ostatniCzas = teraz;
  p.clearRect(0, 0, plotno.width, plotno.height);
  for (const c of czastki) {
    c.zycie -= dt;
    c.vy += c.ciezar * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    p.fillStyle = c.kolor;
    p.fillRect(Math.round(c.x), Math.round(c.y), c.bok, c.bok);
  }
  for (const k of ksztalty) {
    k.wiek += dt;
    const t = Math.min(1, k.wiek / k.trwa);
    p.fillStyle = k.kolor;
    for (let i = 0; i < 40; i++) {
      if (k.rodzaj === "pierscien") {
        const a = i / 40 * Math.PI * 2;
        if (t < 0.6 || i % 2) p.fillRect(Math.round(k.x + Math.cos(a) * k.promien * t), Math.round(k.y + Math.sin(a) * k.promien * t * 0.6), 1, 1);
      } else if (i / 40 < t * 1.6 && i / 40 > t * 1.6 - 0.7) {
        const a = k.kat - 1.2 + i / 40 * 2.4, g = Math.sin(i / 40 * Math.PI) * 2.2;
        p.fillRect(Math.round(k.x + Math.cos(a) * k.promien), Math.round(k.y + Math.sin(a) * k.promien), 1 + g, 1 + g);
      }
    }
  }
  czastki = czastki.filter((c) => c.zycie > 0);
  ksztalty = ksztalty.filter((k) => k.wiek < k.trwa);
  if (czastki.length || ksztalty.length) requestAnimationFrame(rysujEfekty);
  else p.clearRect(0, 0, plotno.width, plotno.height);
}

function wstrzas(sila) {
  if (bezAnimacji) return;
  const ruch = [[0, 0], [-1, 0.5], [1, -0.6], [-0.7, -0.4], [0.5, 0.4], [0, 0]];
  element("pole").animate(ruch.map(([x, y]) => ({ transform: `translate(${x * sila}px, ${y * sila}px)` })), { duration: 260 / tempo() });
}
