// Lochy na mapie i ich mieszkańcy.

// Liczby dotyczą rangi 1. Na wyższej randze gra sama je powiększa (wzmocnienieStopnia w dane.js).
// boss: true oznacza, że wróg szykuje potężne ciosy.
// lupy: materiały po zabójstwie, od ilu do ilu sztuk.
// rysunek: obrazek z grafika.js (domyślnie taki jak nazwa wpisu), barwy: podmienione kolory.
const PRZECIWNICY = {
  szczur: { nazwa: "Wielki szczur", zycie: 18, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  goblin: { nazwa: "Goblin", zycie: 30, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [1, 1], ruda: [1, 2] } },
  szkielet: { nazwa: "Szkielet", zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 1], krysztal: [1, 2] } },
  ork: { boss: true, nazwa: "Wódz orków", zycie: 105, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.3, lupy: { ruda: [1, 2], krysztal: [1, 1], serce: [1, 1] } },

  nietoperz: { nazwa: "Nietoperz", zycie: 16, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  pajak: { nazwa: "Pająk", zycie: 32, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [2, 3] } },
  jadowity: { nazwa: "Jadowity pająk", rysunek: "pajak", barwy: { n: "#3f7a2c", N: "#8fd14a" }, zycie: 44, atak: [7, 11], doswiadczenie: 30, lupy: { skora: [1, 2], krysztal: [1, 1] } },
  krolowa: { boss: true, nazwa: "Królowa pająków", rysunek: "pajak", barwy: { n: "#7d2230", N: "#d8566a", e: "#ffe14a" }, zycie: 100, atak: [9, 15], doswiadczenie: 60, rozmiar: 1.45, lupy: { skora: [2, 3], krysztal: [1, 1], serce: [1, 1] } },

  topielec: { nazwa: "Topielec", rysunek: "goblin", barwy: { v: "#5fa8a0", V: "#33706e", b: "#4a5a6e", B: "#2f3a4c", y: "#7d8a5a" }, zycie: 22, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 1], krysztal: [0, 1] } },
  duch: { nazwa: "Duch kapłana", zycie: 28, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 2] } },
  utopiony: { nazwa: "Utopiony rycerz", rysunek: "wojownik", barwy: { s: "#7fb5a8", g: "#6f9a92", G: "#40645f", r: "#2f5a7d", R: "#22405a" }, zycie: 54, atak: [6, 9], doswiadczenie: 30, lupy: { ruda: [2, 3] } },
  straznik: { boss: true, nazwa: "Strażnik głębin", rysunek: "golem", barwy: { G: "#3f7391", g: "#78b5cc", u: "#b5fff0" }, zycie: 120, atak: [8, 13], doswiadczenie: 60, rozmiar: 1.4, lupy: { ruda: [1, 2], krysztal: [2, 2], serce: [1, 1] } },

  zarowy: { nazwa: "Żarowy szczur", rysunek: "szczur", barwy: { G: "#c2451f", g: "#ff9d3b", m: "#ffd257", e: "#ffffff" }, zycie: 17, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  golem: { nazwa: "Kamienny golem", zycie: 38, atak: [4, 6], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  kowal: { nazwa: "Ork kowal", rysunek: "ork", barwy: { v: "#a86a4a", V: "#6e3f2a", R: "#4a3b34" }, zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 2], krysztal: [1, 1] } },
  wladca: { boss: true, nazwa: "Władca żaru", rysunek: "golem", barwy: { G: "#4a2a2a", g: "#e8622a", u: "#ffd257" }, zycie: 110, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.4, lupy: { ruda: [2, 3], krysztal: [1, 1], serce: [1, 1] } },

  piskle: { nazwa: "Smocze pisklę", rysunek: "smok", barwy: { r: "#5fa83f", R: "#376b26" }, zycie: 20, atak: [4, 6], doswiadczenie: 10, rozmiar: 0.8, lupy: { skora: [2, 3] } },
  upadly: { nazwa: "Upadły rycerz", rysunek: "wojownik", barwy: { g: "#4a4258", G: "#2f2a3c", r: "#6b1f2c", R: "#451420", s: "#a89aa8" }, zycie: 34, atak: [5, 7], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  czarnoksieznik: { nazwa: "Czarnoksiężnik", rysunek: "mag", barwy: { p: "#3b3444", P: "#231e2b", u: "#e0423a", c: "#ffb0a0", y: "#cc3f3f" }, zycie: 44, atak: [7, 11], doswiadczenie: 30, lupy: { krysztal: [2, 3] } },
  smok: { boss: true, nazwa: "Czerwony smok", zycie: 125, atak: [10, 15], doswiadczenie: 70, rozmiar: 1.5, lupy: { skora: [2, 3], krysztal: [2, 2], serce: [1, 2] } },
};

// poziom: sugerowany poziom postaci. ranga: siła wrogów i jakość łupów.
// Każde ukończenie lochu podnosi jego stopień, a z nim rangę o 1.
// pokoje: jeden wróg, grupa w nawiasie [ ] (najwyżej 3) albo "skarb". Ostatni jest boss.
// x, y: miejsce na mapie w procentach. podloga: kolor posadzki.
const LOCHY = {
  krypta: {
    nazwa: "Zapomniana krypta", opis: "Stare grobowce zajęte przez orki.",
    poziom: 1, ranga: 1, x: 12, y: 74, podloga: "#6b6478",
    pokoje: ["szczur", ["goblin", "szczur"], "skarb", ["szkielet", "goblin"], "ork"],
  },
  jaskinia: {
    nazwa: "Pajęcza jaskinia", opis: "Lepkie sieci i setki oczu w mroku.",
    poziom: 5, ranga: 2, x: 31, y: 30, podloga: "#5d6350",
    pokoje: [["nietoperz", "nietoperz"], ["pajak", "nietoperz"], "skarb", ["jadowity", "pajak", "pajak"], "krolowa"],
  },
  swiatynia: {
    nazwa: "Zatopiona świątynia", opis: "Jej strażnik wciąż czuwa pod wodą.",
    poziom: 10, ranga: 4, x: 50, y: 74, podloga: "#48707d",
    pokoje: [["topielec", "topielec"], ["duch", "topielec", "topielec"], "skarb", ["utopiony", "duch"], "straznik"],
  },
  kuznia: {
    nazwa: "Ognista kuźnia", opis: "Żar, dym i uderzenia młotów.",
    poziom: 15, ranga: 7, x: 69, y: 30, podloga: "#7a4f42",
    pokoje: [["zarowy", "zarowy", "zarowy"], ["golem", "zarowy"], "skarb", ["kowal", "kowal"], "wladca"],
  },
  twierdza: {
    nazwa: "Smocza twierdza", opis: "Na szczycie śpi czerwony smok.",
    poziom: 20, ranga: 11, x: 88, y: 74, podloga: "#5c4450",
    pokoje: [["piskle", "piskle", "piskle"], ["upadly", "upadly"], "skarb", ["czarnoksieznik", "upadly", "upadly"], "smok"],
  },
};
