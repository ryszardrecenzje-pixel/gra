// Rysowanie pikselowych obrazków z prostych kształtów. Każda część sama dostaje światło, cień i obrys.

const kolory = new Map();
function rgb(kolor) {
  if (typeof kolor !== "string") return kolor;
  if (!kolory.has(kolor)) kolory.set(kolor, [1, 3, 5].map((i) => parseInt(kolor.slice(i, i + 2), 16)));
  return kolory.get(kolor);
}
const zmieszaj = (a, b, ile) => rgb(a).map((v, i) => v + (rgb(b)[i] - v) * ile);
const OBRYS = "#17111d";

// os i obrot (w stopniach) obracają cały obrazek, a dx i dy go przesuwają.
function nowyObraz(bok = 48) {
  return { bok, piksele: new Array(bok * bok).fill(null), obrot: 0, os: [22, 45], dx: 0, dy: 0 };
}

// maska(x, y) mówi, czy punkt należy do części. plaska: bez światła i cienia.
function czesc(o, maska, kolor, plaska = false) {
  const { bok, piksele } = o, kat = -o.obrot * Math.PI / 180, cos = Math.cos(kat), sin = Math.sin(kat);
  const pole = new Uint8Array(bok * bok);
  for (let y = 0; y < bok; y++) for (let x = 0; x < bok; x++) {
    const px = x + 0.5 - o.dx - o.os[0], py = y + 0.5 - o.dy - o.os[1];
    if (maska(px * cos - py * sin + o.os[0], px * sin + py * cos + o.os[1])) pole[y * bok + x] = 1;
  }
  const jest = (x, y) => x >= 0 && y >= 0 && x < bok && y < bok && pole[y * bok + x];
  const baza = rgb(kolor), jasny = zmieszaj(baza, "#fff3d0", 0.28), ciemny = zmieszaj(baza, "#1a1030", 0.36);
  for (let y = 0; y < bok; y++) for (let x = 0; x < bok; x++) {
    const i = y * bok + x;
    if (pole[i]) {
      if (plaska) piksele[i] = baza;
      else if (!jest(x, y - 1) || !jest(x - 1, y - 1)) piksele[i] = jasny;
      else piksele[i] = !jest(x, y + 1) || !jest(x + 1, y) ? ciemny : baza;
    } else if (!plaska && piksele[i] && (jest(x - 1, y) || jest(x + 1, y) || jest(x, y - 1) || jest(x, y + 1))) {
      piksele[i] = zmieszaj(piksele[i], OBRYS, 0.6); // cienka granica między częściami
    }
  }
}

const elipsa = (o, cx, cy, rx, ry, kolor, plaska) => czesc(o, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, kolor, plaska);

function kreska(o, x1, y1, x2, y2, r, kolor, plaska) {
  const dx = x2 - x1, dy = y2 - y1, dlugosc = dx * dx + dy * dy || 1;
  czesc(o, (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / dlugosc));
    return (x - x1 - t * dx) ** 2 + (y - y1 - t * dy) ** 2 <= r * r;
  }, kolor, plaska);
}

function wielokat(o, punkty, kolor, plaska) {
  czesc(o, (x, y) => {
    let w = false;
    for (let i = 0, j = punkty.length - 1; i < punkty.length; j = i++) {
      const [xi, yi] = punkty[i], [xj, yj] = punkty[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) w = !w;
    }
    return w;
  }, kolor, plaska);
}

const punkt = (o, x, y, kolor, s = 1, w = 1) => czesc(o, (px, py) => px >= x && px < x + s && py >= y && py < y + w, kolor, true);

// Ciemny obrys dookoła całości, a potem przeniesienie na płótno.
function gotowyObraz(o, odwrocony = false) {
  const { bok, piksele } = o, plotno = document.createElement("canvas");
  plotno.width = plotno.height = bok;
  const p = plotno.getContext("2d"), dane = p.createImageData(bok, bok);
  const jest = (x, y) => x >= 0 && y >= 0 && x < bok && y < bok && piksele[y * bok + x];
  for (let y = 0; y < bok; y++) for (let x = 0; x < bok; x++) {
    const kolor = jest(x, y) || ((jest(x - 1, y) || jest(x + 1, y) || jest(x, y - 1) || jest(x, y + 1)) && rgb(OBRYS));
    if (kolor) dane.data.set([...kolor, 255], (y * bok + (odwrocony ? bok - 1 - x : x)) * 4);
  }
  p.putImageData(dane, 0, 0);
  return plotno;
}
