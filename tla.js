// Rysowane tła lochów.

const TLO = { szerokosc: 160, wysokosc: 40, sciana: 17 };

// sciana i fuga: kolory muru. ozdoby: rysują szczegóły na ścianie.
const MOTYWY = {
  krypta: { sciana: "#4b4559", fuga: "#383344", ozdoby: (p) => { luki(p, "#2a2534"); pochodnie(p); } },
  jaskinia: { sciana: "#434a3a", fuga: "#383f30", ozdoby: (p) => { stalaktyty(p, "#2c3226"); pajeczyny(p); } },
  swiatynia: { sciana: "#2f5563", fuga: "#264652", ozdoby: (p) => { kolumny(p, "#6c97a3", "#4a7482"); woda(p); } },
  kuznia: { sciana: "#53342c", fuga: "#402720", ozdoby: (p) => { piece(p); lawa(p); } },
  twierdza: { sciana: "#46323d", fuga: "#36262f", ozdoby: (p) => { okna(p); sztandary(p); } },
  lodowiec: { sciana: "#6f94b0", fuga: "#5f84a2", ozdoby: (p) => { stalaktyty(p, "#d4ecf8"); woda(p); } },
  las: { sciana: "#26332c", fuga: "#1f2a24", ozdoby: (p) => pnie(p) },
  biblioteka: { sciana: "#4f3626", fuga: "#422c1e", ozdoby: (p) => regaly(p) },
  tron: { sciana: "#2a2540", fuga: "#211d33", ozdoby: (p) => { kolumny(p, "#6c6490", "#4a4468"); luki(p, "#100d1c"); } },
  wydmy: { sciana: "#d8a868", fuga: "#d0a060", ozdoby: (p) => wydmyWTle(p) },
  ogrody: { sciana: "#3f6a78", fuga: "#3a6370", ozdoby: (p) => pnacza(p) },
  zegar: { sciana: "#5a452c", fuga: "#4c3a24", ozdoby: (p) => zebatki(p) },
  pustka: { sciana: "#120c24", fuga: "#0e091c", ozdoby: (p) => { gwiazdy(p); oczyWMroku(p); } },
  ksiezyc: { sciana: "#2c2f4a", fuga: "#272a43", ozdoby: (p) => { gwiazdy(p); kratery(p); } },
  huta: { sciana: "#6a3420", fuga: "#592a1a", ozdoby: (p) => { piece(p); slonca(p); lawa(p); } },
  komety: { sciana: "#16233f", fuga: "#121d36", ozdoby: (p) => { gwiazdy(p); warkocze(p); woda(p); } },
  korona: { sciana: "#2b2760", fuga: "#242052", ozdoby: (p) => { gwiazdy(p); kolumny(p, "#c9b3f5", "#8d7bd0"); zlote(p); } },
  arena: { sciana: "#6e5c3a", fuga: "#5c4c2f", ozdoby: (p) => publicznosc(p) },
  otchlan: { sciana: "#1c1430", fuga: "#140e24", ozdoby: (p) => { gwiazdy(p); portale(p); } },
};

const prostokat = (p, kolor, x, y, s, w) => { p.fillStyle = kolor; p.fillRect(x, y, s, w); };
const co = (odstep, od, dzialanie) => { for (let x = od; x < TLO.szerokosc; x += odstep) dzialanie(x); };
// Stałe „losowe” liczby, żeby tło przy każdym wejściu wyglądało tak samo.
const ziarno = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;

const luki = (p, kolor) => co(40, 14, (x) => { prostokat(p, kolor, x, 5, 12, 12); prostokat(p, kolor, x + 1, 4, 10, 1); prostokat(p, kolor, x + 3, 3, 6, 1); });
const pochodnie = (p) => co(40, 35, (x) => {
  prostokat(p, "#e5b45433", x - 3, 2, 8, 9);
  prostokat(p, "#f0731c", x, 4, 2, 3); prostokat(p, "#ffd257", x, 5, 2, 1); prostokat(p, "#5a3722", x, 7, 2, 4);
});
const stalaktyty = (p, kolor) => co(6, 0, (x) => { for (let i = 0, d = 2 + Math.floor(ziarno(x) * 9); i < d; i++) prostokat(p, kolor, x + Math.floor(i / 4), i, 5 - 2 * Math.floor(i / 4), 1); });
const pajeczyny = (p) => co(52, 20, (x) => { for (let i = 0; i < 10; i++) { prostokat(p, "#cfd6c455", x + i, i + 2, 1, 1); prostokat(p, "#cfd6c455", x + 10 - i, i + 2, 1, 1); prostokat(p, "#cfd6c455", x + 5, i + 2, 1, 1); if (i === 3 || i === 7) prostokat(p, "#cfd6c444", x + 1, i + 2, 9, 1); } });
const kolumny = (p, jasny, ciemny) => co(27, 8, (x) => { prostokat(p, jasny, x, 2, 6, 15); prostokat(p, ciemny, x + 4, 2, 2, 15); prostokat(p, jasny, x - 1, 1, 8, 2); prostokat(p, jasny, x - 1, 15, 8, 2); });
const woda = (p) => { for (let i = 0; i < 40; i++) prostokat(p, "#b5f0ff33", Math.floor(ziarno(i) * 156), 19 + Math.floor(ziarno(i + 50) * 20), 4, 1); };
const piece = (p) => co(46, 16, (x) => { prostokat(p, "#2b1a16", x, 4, 14, 13); prostokat(p, "#c2451f", x + 2, 9, 10, 8); prostokat(p, "#ff9d3b", x + 4, 11, 6, 6); prostokat(p, "#ffd257", x + 5, 14, 4, 3); });
const lawa = (p) => { for (let i = 0; i < 14; i++) { const x = Math.floor(ziarno(i + 9) * 150), y = 20 + Math.floor(ziarno(i + 70) * 18); prostokat(p, "#e8622a", x, y, 7, 1); prostokat(p, "#ffd257", x + 2, y, 3, 1); } };
const okna = (p) => co(40, 12, (x) => { prostokat(p, "#1d1526", x, 3, 8, 11); prostokat(p, "#c2553a", x + 1, 4, 6, 9); prostokat(p, "#e8935a", x + 1, 9, 6, 4); prostokat(p, "#1d1526", x + 4, 4, 1, 9); });
const sztandary = (p) => co(40, 31, (x) => { prostokat(p, "#8d2230", x, 1, 7, 11); prostokat(p, "#8d2230", x, 12, 2, 2); prostokat(p, "#8d2230", x + 5, 12, 2, 2); prostokat(p, "#e5b454", x + 2, 4, 3, 3); });
const gwiazdy = (p) => { for (let i = 0; i < 50; i++) prostokat(p, i % 3 ? "#8d7bd0" : "#ffffff", Math.floor(ziarno(i + 5) * 160), Math.floor(ziarno(i + 300) * 16), 1, 1); };
const portale = (p) => co(54, 24, (x) => { for (const [r, k] of [[7, "#3a2578"], [5, "#7a4fd8"], [3, "#c9a5ff"]]) { p.fillStyle = k; for (let a = 0; a < 40; a++) p.fillRect(Math.round(x + Math.cos(a) * r * 0.8), Math.round(9 + Math.sin(a) * r), 1, 1); } });
const wydmyWTle = (p) => {
  for (let a = 0; a < 8; a++) prostokat(p, "#fff0c0", 128 - Math.round(Math.sqrt(16 - (a - 4) ** 2)), 2 + a, 2 * Math.round(Math.sqrt(16 - (a - 4) ** 2)), 1);
  for (let x = 0; x < TLO.szerokosc; x++) { const h = Math.round(4 + Math.sin(x / 13) * 2.4 + Math.sin(x / 31) * 2); prostokat(p, "#b8814a", x, TLO.sciana - h, 1, h); prostokat(p, "#f0c890", x, TLO.sciana - h, 1, 1); }
  co(38, 18, (x) => { for (let i = 0; i < 9; i++) prostokat(p, i % 2 ? "#fff0d0" : "#e8c8a0", x - Math.floor((9 - i) / 4), TLO.sciana - i, 1 + Math.floor((9 - i) / 2), 1); });
};
const pnacza = (p) => {
  co(7, 2, (x) => { const d = 4 + Math.floor(ziarno(x) * 10); prostokat(p, "#4f8a4a", x, 0, 1, d); prostokat(p, "#6fb45a", x - 1, d - 2, 3, 1); prostokat(p, ["#f0a0c8", "#fff0a8", "#c9a5ff"][Math.floor(ziarno(x + 9) * 3)], x - 1, d, 3, 2); });
  co(48, 28, (x) => { prostokat(p, "#a8ccd2", x, 10, 14, 2); prostokat(p, "#6fb45a", x + 1, 8, 12, 2); });
};
const zebatki = (p) => {
  const kolo = (x, y, r, kolor) => { for (let a = 0; a < 80; a++) { const k = a / 80 * 6.283, d = r + (a % 10 < 5 ? 1 : 0); prostokat(p, kolor, Math.round(x + Math.cos(k) * d), Math.round(y + Math.sin(k) * d), 1, 1); prostokat(p, kolor, Math.round(x + Math.cos(k) * r * 0.3), Math.round(y + Math.sin(k) * r * 0.3), 1, 1); } for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let i = 2; i < r; i++) prostokat(p, kolor, x + a * i, y + b * i, 1, 1); };
  co(40, 14, (x) => { kolo(x, 8, 6, "#c9973a"); kolo(x + 14, 12, 4, "#8d6a3a"); kolo(x + 26, 6, 3, "#e5b454"); });
};
const oczyWMroku = (p) => co(37, 20, (x) => { const y = 5 + Math.floor(ziarno(x) * 7); prostokat(p, "#5a3aa8", x - 3, y, 7, 3); prostokat(p, "#c9a5ff", x - 2, y, 5, 3); prostokat(p, "#120c24", x, y, 1, 3); });
const kratery = (p) => {
  for (const [y, r, k] of [[8, 7, "#e6e4f2"], [7, 5, "#ffffff"]]) for (let a = -r; a <= r; a++) prostokat(p, k, 122 - Math.round(Math.sqrt(r * r - a * a)), y + a, 2 * Math.round(Math.sqrt(r * r - a * a)), 1);
  prostokat(p, "#16182a", 121, 0, 2, 8); prostokat(p, "#16182a", 123, 7, 2, 9); // pęknięcie
  for (let x = 0; x < TLO.szerokosc; x++) { const h = Math.round(3 + Math.sin(x / 9) * 1.5 + Math.sin(x / 23) * 2); prostokat(p, "#8d8ba6", x, TLO.sciana - h, 1, h); }
  for (let i = 0; i < 9; i++) { const x = Math.floor(ziarno(i + 4) * 150), y = 20 + Math.floor(ziarno(i + 60) * 17); prostokat(p, "#7f7d98", x, y, 9, 2); prostokat(p, "#cfcde0", x + 1, y + 2, 7, 1); }
};
const slonca = (p) => co(46, 39, (x) => { prostokat(p, "#ffd25733", x - 4, 2, 12, 11); prostokat(p, "#ffb03b", x - 1, 4, 6, 7); prostokat(p, "#ffb03b", x - 2, 5, 8, 5); prostokat(p, "#fff0b0", x, 5, 4, 5); });
const warkocze = (p) => co(44, 12, (x) => { const y = 3 + Math.floor(ziarno(x) * 6); for (let i = 0; i < 16; i++) prostokat(p, i < 5 ? "#a8dcf5" : i < 10 ? "#6cc9ffaa" : "#6cc9ff55", x + i, y - Math.floor(i / 5), 1, 3 - Math.floor(i / 7)); prostokat(p, "#ffffff", x - 2, y, 3, 3); });
const zlote = (p) => co(27, 24, (x) => { prostokat(p, ZLOTO, x, 4, 1, 7); prostokat(p, ZLOTO, x - 3, 7, 7, 1); prostokat(p, "#fff6d8", x - 1, 6, 3, 3); });
const pnie = (p) => {
  co(17, 3, (x) => { const s = 3 + Math.floor(ziarno(x) * 4); prostokat(p, "#4a3b30", x, 0, s, 18); prostokat(p, "#6a5644", x, 0, 1, 18); prostokat(p, "#4a3b30", x - 4, 5 + s, 5, 1); prostokat(p, "#4a3b30", x + s, 3 + s, 4, 1); });
  for (let i = 0; i < 24; i++) prostokat(p, "#8a5a3a", Math.floor(ziarno(i + 20) * 156), 20 + Math.floor(ziarno(i + 90) * 18), 2, 1);
};
const regaly = (p) => {
  const okladki = ["#8d2230", "#3f6fa8", "#4f8a34", "#c9973a", "#6b49b8", "#d8d0e0"];
  for (const y of [1, 9]) {
    co(3, 1, (x) => { if (x % 40 > 34) return; const h = 4 + Math.floor(ziarno(x + y) * 3); prostokat(p, okladki[Math.floor(ziarno(x * 3 + y) * okladki.length)], x, y + 7 - h, 2, h); });
    prostokat(p, "#8a5a34", 0, y + 7, TLO.szerokosc, 1);
  }
  co(40, 36, (x) => prostokat(p, "#8a5a34", x, 0, 3, 17));
};
const publicznosc = (p) => {
  const ubrania = ["#cc3f3f", "#4f8fe0", "#78b84c", "#7d57cc", "#f0c04a", "#bcc4d2"];
  for (let rzad = 0; rzad < 3; rzad++) co(5, rzad * 2, (x) => {
    prostokat(p, "#e0b08a", x, 1 + rzad * 5, 2, 2);
    prostokat(p, ubrania[Math.floor(ziarno(x + rzad * 31) * ubrania.length)], x - 1, 3 + rzad * 5, 4, 2);
  });
  prostokat(p, "#4a3b22", 0, 15, TLO.szerokosc, 2);
};

function narysujTlo(plotno, motyw, podloga) {
  if (plotno.dataset.motyw === motyw) return;
  plotno.dataset.motyw = motyw;
  const male = document.createElement("canvas");
  male.width = TLO.szerokosc;
  male.height = TLO.wysokosc;
  narysujMotyw(male.getContext("2d"), motyw, podloga);
  dopracujTlo(plotno, wygladz(wygladz(male)));
}

// Cieniowanie, faktura i głębia na wygładzonym tle.
function dopracujTlo(plotno, obraz) {
  const s = plotno.width = obraz.width, w = plotno.height = obraz.height, p = plotno.getContext("2d"), mur = w * TLO.sciana / TLO.wysokosc;
  p.drawImage(obraz, 0, 0);
  const cien = (y, ile, od, doKoloru) => { const g = p.createLinearGradient(0, y, 0, y + ile); g.addColorStop(0, od); g.addColorStop(1, doKoloru); p.fillStyle = g; p.fillRect(0, y, s, ile); };
  cien(0, mur * 0.6, "#0a061470", "#0a061400");
  cien(mur * 0.7, mur * 0.3, "#0a061400", "#0a061450");
  cien(mur, (w - mur) * 0.35, "#0a061466", "#0a061400");
  cien(mur + (w - mur) * 0.4, (w - mur) * 0.6, "#fff3d000", "#fff3d01c");
  // Perspektywa posadzki: im bliżej, tym większe płyty.
  p.fillStyle = "#0a06141f";
  for (let i = 1; i < 6; i++) p.fillRect(0, Math.round(mur + (w - mur) * (i / 6) ** 1.7), s, 1);
  p.strokeStyle = "#0a06141a";
  for (let x = -14; x <= 14; x++) { p.beginPath(); p.moveTo(s / 2 + x * 26, mur); p.lineTo(s / 2 + x * 58, w); p.stroke(); }
  // Drobna faktura kamienia.
  for (let i = 0; i < 4200; i++) { p.fillStyle = i % 2 ? "#0000000f" : "#ffffff0d"; p.fillRect(Math.floor(ziarno(i) * s), Math.floor(ziarno(i + 7000) * w), 2, 1); }
}

function narysujMotyw(p, motyw, podloga) {
  const { sciana, fuga, ozdoby } = MOTYWY[motyw];
  prostokat(p, sciana, 0, 0, TLO.szerokosc, TLO.sciana);
  for (let y = 0; y < TLO.sciana; y += 4) {
    prostokat(p, fuga, 0, y + 3, TLO.szerokosc, 1);
    co(9, (y / 4) % 2 ? 4 : 0, (x) => prostokat(p, fuga, x, y, 1, 3));
  }
  prostokat(p, podloga, 0, TLO.sciana, TLO.szerokosc, TLO.wysokosc - TLO.sciana);
  for (let i = 0; i < 90; i++) prostokat(p, i % 2 ? "#0000001c" : "#ffffff12", Math.floor(ziarno(i) * 158), TLO.sciana + 1 + Math.floor(ziarno(i + 200) * 21), 3, 1);
  ozdoby(p);
  prostokat(p, "#00000055", 0, TLO.sciana, TLO.szerokosc, 1);
}
