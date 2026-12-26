// Lochy na mapie i ich mieszkańcy.

// Liczby dotyczą rangi 1. Na wyższej randze gra sama je powiększa (wzmocnienieStopnia w dane.js).
// boss: true oznacza, że wróg szykuje potężne ciosy.
// zDystansu: strzela, zamiast podchodzić. ciezki: nie da się go odepchnąć.
// faza: co boss robi raz, gdy straci połowę życia. "szal" (mocniejsze ciosy), "regeneracja" albo lista pomocników.
// lupy: materiały po zabójstwie, od ilu do ilu sztuk.
// rysunek: obrazek z grafika.js (domyślnie taki jak nazwa wpisu), barwy: podmienione kolory.
const PRZECIWNICY = {
  szczur: { nazwa: "Wielki szczur", zycie: 18, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  goblin: { nazwa: "Goblin", zycie: 30, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [1, 1], ruda: [1, 2] } },
  szkielet: { nazwa: "Szkielet", zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 1], krysztal: [1, 2] } },
  ork: { boss: true, faza: ["szczur"], nazwa: "Wódz orków", zycie: 105, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.3, lupy: { ruda: [1, 2], krysztal: [1, 1], serce: [1, 1] } },

  nietoperz: { nazwa: "Nietoperz", zycie: 16, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  pajak: { nazwa: "Pająk", zycie: 32, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [2, 3] } },
  jadowity: { nazwa: "Jadowity pająk", rysunek: "pajak", barwy: { n: "#3f7a2c", N: "#8fd14a" }, zycie: 44, atak: [7, 11], doswiadczenie: 30, lupy: { skora: [1, 2], krysztal: [1, 1] } },
  krolowa: { boss: true, faza: ["pajak", "nietoperz"], nazwa: "Królowa pająków", rysunek: "pajak", barwy: { n: "#7d2230", N: "#d8566a", e: "#ffe14a" }, zycie: 100, atak: [9, 15], doswiadczenie: 60, rozmiar: 1.45, lupy: { skora: [2, 3], krysztal: [1, 1], serce: [1, 1] } },

  topielec: { nazwa: "Topielec", rysunek: "goblin", barwy: { v: "#5fa8a0", V: "#33706e", b: "#4a5a6e", B: "#2f3a4c", y: "#7d8a5a" }, zycie: 22, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 1], krysztal: [0, 1] } },
  duch: { zDystansu: true, nazwa: "Duch kapłana", zycie: 28, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 2] } },
  utopiony: { nazwa: "Utopiony rycerz", rysunek: "wojownik", barwy: { s: "#7fb5a8", g: "#6f9a92", G: "#40645f", r: "#2f5a7d", R: "#22405a" }, zycie: 54, atak: [6, 9], doswiadczenie: 30, lupy: { ruda: [2, 3] } },
  straznik: { ciezki: true, boss: true, faza: "regeneracja", nazwa: "Strażnik głębin", rysunek: "golem", barwy: { G: "#3f7391", g: "#78b5cc", u: "#b5fff0" }, zycie: 120, atak: [8, 13], doswiadczenie: 60, rozmiar: 1.4, lupy: { ruda: [1, 2], krysztal: [2, 2], serce: [1, 1] } },

  zarowy: { nazwa: "Żarowy szczur", rysunek: "szczur", barwy: { G: "#c2451f", g: "#ff9d3b", m: "#ffd257", e: "#ffffff" }, zycie: 17, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  golem: { ciezki: true, nazwa: "Kamienny golem", zycie: 38, atak: [4, 6], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  kowal: { nazwa: "Ork kowal", rysunek: "ork", barwy: { v: "#a86a4a", V: "#6e3f2a", R: "#4a3b34" }, zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 2], krysztal: [1, 1] } },
  wladca: { ciezki: true, boss: true, faza: "szal", nazwa: "Władca żaru", rysunek: "golem", barwy: { G: "#4a2a2a", g: "#e8622a", u: "#ffd257" }, zycie: 110, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.4, lupy: { ruda: [2, 3], krysztal: [1, 1], serce: [1, 1] } },

  piskle: { nazwa: "Smocze pisklę", rysunek: "smok", barwy: { r: "#5fa83f", R: "#376b26" }, zycie: 20, atak: [4, 6], doswiadczenie: 10, rozmiar: 0.8, lupy: { skora: [2, 3] } },
  upadly: { nazwa: "Upadły rycerz", rysunek: "wojownik", barwy: { g: "#4a4258", G: "#2f2a3c", r: "#6b1f2c", R: "#451420", s: "#a89aa8" }, zycie: 34, atak: [5, 7], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  czarnoksieznik: { zDystansu: true, nazwa: "Czarnoksiężnik", rysunek: "mag", barwy: { p: "#3b3444", P: "#231e2b", u: "#e0423a", c: "#ffb0a0", y: "#cc3f3f" }, zycie: 44, atak: [7, 11], doswiadczenie: 30, lupy: { krysztal: [2, 3] } },
  smok: { boss: true, faza: "szal", nazwa: "Czerwony smok", zycie: 125, atak: [10, 15], doswiadczenie: 70, rozmiar: 1.5, lupy: { skora: [2, 3], krysztal: [2, 2], serce: [1, 2] } },

  // Ukryci bossowie: czekają za głównym bossem, gdy spełnisz warunek lochu (tajny niżej).
  krolKosci: { boss: true, faza: ["szkielet"], coIleZamach: 2, nazwa: "Król kości", rysunek: "szkielet", barwy: { w: "#f0c04a", g: "#b5f0ff", e: "#7dff6a" }, zycie: 161, atak: [12, 18], doswiadczenie: 100, rozmiar: 1.5, lupy: { krysztal: [3, 4], serce: [2, 2] } },
  tkaczka: { boss: true, faza: "szal", coIleZamach: 2, nazwa: "Tkaczka mroku", rysunek: "pajak", barwy: { n: "#4a3188", N: "#a884f0", e: "#7dfff0" }, zycie: 168, atak: [12, 19], doswiadczenie: 100, rozmiar: 1.55, lupy: { skora: [4, 5], krysztal: [2, 3], serce: [2, 2] } },
  kaplan: { zDystansu: true, boss: true, faza: "regeneracja", coIleZamach: 2, nazwa: "Kapłan otchłani", rysunek: "duch", barwy: { c: "#3a2f63", w: "#8a6fe0", k: "#ff5a8a" }, zycie: 173, atak: [12, 18], doswiadczenie: 100, rozmiar: 1.5, lupy: { krysztal: [4, 5], serce: [2, 2] } },
  praKowal: { ciezki: true, boss: true, faza: "szal", coIleZamach: 2, nazwa: "Pradawny kowal", rysunek: "ork", barwy: { v: "#d9a441", V: "#8f6420", R: "#2f2a3c", g: "#ff9d3b", G: "#4a3b34" }, zycie: 185, atak: [12, 18], doswiadczenie: 100, rozmiar: 1.5, lupy: { ruda: [5, 6], krysztal: [2, 2], serce: [2, 2] } },
  prasmok: { boss: true, faza: ["piskle", "piskle"], coIleZamach: 2, nazwa: "Prastary smok", rysunek: "smok", barwy: { r: "#4a3c70", R: "#2b2145", y: "#9be8ff", e: "#ffe14a" }, zycie: 192, atak: [13, 19], doswiadczenie: 120, rozmiar: 1.55, lupy: { skora: [4, 5], krysztal: [3, 4], serce: [3, 3] } },
};

// poziom: sugerowany poziom postaci. ranga: siła wrogów i jakość łupów.
// Każde ukończenie lochu podnosi jego stopień, a z nim rangę o 1.
// pokoje: jeden wróg, grupa w nawiasie [ ] (najwyżej 3) albo "skarb". Ostatni jest boss.
// tajny: ukryty boss, warunek jego pojawienia się (WARUNKI w mapa.js) i podpowiedź na mapie.
// wstep i final: opowieść przed pierwszym wejściem i po pierwszym ukończeniu.
// x, y: miejsce na mapie w procentach. podloga: kolor posadzki.
const LOCHY = {
  krypta: {
    nazwa: "Zapomniana krypta", opis: "Stare grobowce zajęte przez orki.",
    wstep: "W wiosce Rozdroże giną ludzie. Nocą z krypty wychodzą orki i szepczą jedno słowo: „smok”.",
    final: "Przy wodzu znajdujesz list utkany z pajęczyny: „Więcej jeńców do jaskini”. Ktoś tym wszystkim kieruje.",
    poziom: 1, ranga: 1, x: 12, y: 74, podloga: "#6b6478",
    pokoje: ["szczur", ["goblin", "szczur"], "skarb", ["szkielet", "goblin"], "ork"],
    tajny: { boss: "krolKosci", warunek: "bezMikstur", plotka: "Król kości gardzi każdym, kto w krypcie ratuje się miksturą." },
  },
  jaskinia: {
    nazwa: "Pajęcza jaskinia", opis: "Lepkie sieci i setki oczu w mroku.",
    wstep: "Porwani mieszkańcy wiszą w kokonach, wciąż żywi. Królowa strzeże ich dla kogoś potężniejszego.",
    final: "Uwolnieni mówią o zatopionej świątyni. Jej kapłani wiedzieli, jak zranić smoka.",
    poziom: 5, ranga: 2, x: 31, y: 30, podloga: "#5d6350",
    pokoje: [["nietoperz", "nietoperz"], ["pajak", "nietoperz"], "skarb", ["jadowity", "pajak", "pajak"], "krolowa"],
    tajny: { boss: "tkaczka", warunek: "zablokowanyZamach", plotka: "Tkaczka mroku ceni tych, którzy przyjmą potężny cios królowej na tarczę." },
  },
  swiatynia: {
    nazwa: "Zatopiona świątynia", opis: "Jej strażnik wciąż czuwa pod wodą.",
    wstep: "Spod wody wciąż słychać modły. Strażnik pilnuje ostatniej tajemnicy kapłanów.",
    final: "Na ołtarzu czytasz: „Łuskę przebije tylko stal z Ognistej kuźni”.",
    poziom: 10, ranga: 4, x: 50, y: 74, podloga: "#48707d",
    pokoje: [["topielec", "topielec"], ["duch", "topielec", "topielec"], "skarb", ["utopiony", "duch"], "straznik"],
    tajny: { boss: "kaplan", warunek: "nietknietaSkrzynia", plotka: "Kapłan otchłani śpi, dopóki ktoś nie wzgardzi jego złotem." },
  },
  kuznia: {
    nazwa: "Ognista kuźnia", opis: "Żar, dym i uderzenia młotów.",
    wstep: "Ogień znów płonie, ale młoty kują teraz zbroje dla armii smoka.",
    final: "Zabierasz ostatnią sztabę żarowej stali. Droga do twierdzy stoi otworem.",
    poziom: 15, ranga: 6, x: 69, y: 30, podloga: "#7a4f42",
    pokoje: [["zarowy", "zarowy", "zarowy"], ["golem", "zarowy"], "skarb", ["kowal", "kowal"], "wladca"],
    tajny: { boss: "praKowal", warunek: "pelnyStroj", plotka: "Pradawny kowal staje tylko przeciw komuś uzbrojonemu od stóp do głów." },
  },
  twierdza: {
    nazwa: "Smocza twierdza", opis: "Na szczycie śpi czerwony smok.",
    wstep: "Na szczycie śpi ten, którego imię szeptały orki. Rozdroże liczy na ciebie.",
    final: "Smok pada, a w Rozdrożu biją dzwony. Lecz w głębi lochów coś silniejszego już się budzi…",
    poziom: 20, ranga: 10, x: 88, y: 74, podloga: "#5c4450",
    pokoje: [["piskle", "piskle", "piskle"], ["upadly", "upadly"], "skarb", ["czarnoksieznik", "upadly", "upadly"], "smok"],
    tajny: { boss: "prasmok", warunek: "zdrowyZwyciezca", plotka: "Prastary smok wyjdzie do tego, kto pokona czerwonego i prawie nie krwawi." },
  },
};
