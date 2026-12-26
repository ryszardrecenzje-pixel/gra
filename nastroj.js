// Nastrój pola walki: światło lochu i drobinki, które unoszą się w powietrzu.

// rodzaj drobinek: ruch w dół (vy) i w bok (vx) w pikselach na sekundę, kołysanie, wielkość i świecenie.
const DROBINKI = {
  kurz: { ile: 26, vx: 5, vy: -3, kolysanie: 6, bok: 2, kolory: ["#fff3d0"], alfa: 0.35 },
  zar: { ile: 34, vx: 6, vy: -34, kolysanie: 9, bok: 3, kolory: ["#ff9d3b", "#ffd257", "#f0531c"], alfa: 0.9, blask: true },
  snieg: { ile: 60, vx: -12, vy: 26, kolysanie: 10, bok: 3, kolory: ["#ffffff", "#d4ecf8"], alfa: 0.8 },
  babelki: { ile: 26, vx: 0, vy: -20, kolysanie: 7, bok: 4, kolory: ["#b5f0ff"], alfa: 0.45 },
  liscie: { ile: 22, vx: 14, vy: 18, kolysanie: 18, bok: 4, kolory: ["#a8703c", "#c9973a", "#6f8a4a"], alfa: 0.8 },
  platki: { ile: 26, vx: 12, vy: 14, kolysanie: 20, bok: 4, kolory: ["#f0a0c8", "#fff0a8", "#c9a5ff"], alfa: 0.85 },
  piasek: { ile: 60, vx: 70, vy: 5, kolysanie: 5, bok: 2, kolory: ["#fff0d0", "#e0b070"], alfa: 0.6 },
  iskry: { ile: 30, vx: 0, vy: -8, kolysanie: 12, bok: 3, kolory: ["#ffe08a", "#ffffff", "#c9b3f5"], alfa: 0.9, blask: true },
  dusze: { ile: 24, vx: 3, vy: -12, kolysanie: 16, bok: 3, kolory: ["#c9a5ff", "#7a4fd8"], alfa: 0.75, blask: true },
};
// Dla każdego motywu: drobinki, barwa światła i miejsce, z którego pada (w procentach).
const NASTROJE = {
  krypta: ["kurz", "#ffb35a", 22, 20], jaskinia: ["kurz", "#b8e08a", 60, 10], swiatynia: ["babelki", "#8fe0ff", 50, 0], kuznia: ["zar", "#ff7a2c", 50, 90], twierdza: ["zar", "#ff8b5a", 75, 20],
  lodowiec: ["snieg", "#d4f0ff", 40, 0], las: ["liscie", "#d8e8a0", 30, 0], biblioteka: ["kurz", "#ffd28a", 50, 20], tron: ["dusze", "#b8a8ff", 80, 20],
  wydmy: ["piasek", "#fff0c0", 80, 0], ogrody: ["platki", "#d8ffe8", 40, 0], zegar: ["kurz", "#ffd257", 40, 20], pustka: ["dusze", "#9a6aff", 60, 40],
  ksiezyc: ["iskry", "#dfe6ff", 77, 15], huta: ["zar", "#ffb03b", 40, 60], komety: ["snieg", "#8fd0ff", 30, 0], korona: ["iskry", "#ffe08a", 60, 0],
  arena: ["kurz", "#fff0c0", 50, 0], otchlan: ["dusze", "#9a6aff", 40, 30],
};

let drobinki = [], motywNastroju = "", ostatniNastroj = 0;

function ustawNastroj(motyw) {
  if (motyw === motywNastroju) return;
  motywNastroju = motyw;
  const [rodzaj, barwa, x, y] = NASTROJE[motyw], { ile, kolory } = DROBINKI[rodzaj];
  element("swiatlo").style.background = `radial-gradient(ellipse 75% 95% at ${x}% ${y}%, ${barwa}55, transparent 70%), radial-gradient(ellipse 80% 110% at 50% 45%, transparent 55%, #0a0614aa)`;
  drobinki = Array.from({ length: ile }, () => ({ x: Math.random(), y: Math.random(), faza: Math.random() * 6.3, sila: 0.5 + Math.random() * 0.7, kolor: losowy(kolory) }));
}

function rysujNastroj(teraz) {
  const plotno = element("nastroj");
  if (document.hidden || bezAnimacji || !plotno.offsetWidth || !motywNastroju) return;
  const dt = Math.min(0.1, (teraz - ostatniNastroj) / 1000), s = plotno.offsetWidth, w = plotno.offsetHeight;
  ostatniNastroj = teraz;
  if (plotno.width !== s || plotno.height !== w) { plotno.width = s; plotno.height = w; }
  const p = plotno.getContext("2d"), d = DROBINKI[NASTROJE[motywNastroju][0]];
  p.clearRect(0, 0, s, w);
  for (const c of drobinki) {
    c.faza += dt * 1.4;
    c.x = (c.x + d.vx * c.sila * dt / s + 1) % 1;
    c.y = (c.y + d.vy * c.sila * dt / w + 1) % 1;
    const x = c.x * s + Math.sin(c.faza) * d.kolysanie, y = c.y * w, bok = d.bok * c.sila;
    p.globalAlpha = d.alfa * (0.55 + 0.45 * Math.sin(c.faza * 1.7));
    p.fillStyle = c.kolor;
    if (d.blask) { p.globalAlpha *= 0.3; p.fillRect(x - bok, y - bok, bok * 3, bok * 3); p.globalAlpha /= 0.3; }
    p.fillRect(x, y, bok, bok);
  }
  p.globalAlpha = 1;
}
const uruchomNastroj = () => setInterval(() => rysujNastroj(performance.now()), 40);
