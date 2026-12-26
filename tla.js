// Rysowane tła lochów i wygląd bohatera zależny od sprzętu.

const TLO = { szerokosc: 160, wysokosc: 40, sciana: 17 };

// sciana i fuga: kolory muru. ozdoby: rysują szczegóły na ścianie.
const MOTYWY = {
  krypta: { sciana: "#4b4559", fuga: "#383344", ozdoby: (p) => { luki(p, "#2a2534"); pochodnie(p); } },
  jaskinia: { sciana: "#434a3a", fuga: "#383f30", ozdoby: (p) => { stalaktyty(p, "#2c3226"); pajeczyny(p); } },
  swiatynia: { sciana: "#2f5563", fuga: "#264652", ozdoby: (p) => { kolumny(p, "#6c97a3", "#4a7482"); woda(p); } },
  kuznia: { sciana: "#53342c", fuga: "#402720", ozdoby: (p) => { piece(p); lawa(p); } },
  twierdza: { sciana: "#46323d", fuga: "#36262f", ozdoby: (p) => { okna(p); sztandary(p); } },
  arena: { sciana: "#6e5c3a", fuga: "#5c4c2f", ozdoby: (p) => publicznosc(p) },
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
  plotno.width = TLO.szerokosc;
  plotno.height = TLO.wysokosc;
  const p = plotno.getContext("2d"), { sciana, fuga, ozdoby } = MOTYWY[motyw];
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

// ---------- Bohater ----------

const BARWY_JAKOSCI = {
  solidny: ["#8fc48a", "#4f7d4b"], rzadki: ["#7db4f2", "#3c6fae"], epicki: ["#c49af5", "#7a4db8"], legendarny: ["#ffd76b", "#b9832a"],
};
// Które kolory obrazka to zbroja (jasny, ciemny), a które broń.
const CZESCI_STROJU = {
  wojownik: { zbroja: ["g", "G"], bron: ["w"] },
  zabojca: { zbroja: ["N", "n"], bron: ["w"] },
  mag: { zbroja: ["p", "P"], bron: ["c", "u"] },
};

function barwyBohatera() {
  const barwy = {};
  for (const [miejsce, znaki] of Object.entries(CZESCI_STROJU[postac.klasa])) {
    const kolory = BARWY_JAKOSCI[postac.ekwipunek[miejsce]?.jakosc];
    if (kolory) znaki.forEach((znak, i) => { barwy[znak] = kolory[i]; });
  }
  return barwy;
}

const narysujBohatera = () => narysuj(element("bohater").querySelector("canvas"), postac.klasa, false, barwyBohatera());
