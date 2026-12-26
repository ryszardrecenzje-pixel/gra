// Wszystkie liczby gry są tutaj. Zmieniaj je śmiało, bez ruszania pliku gra.js.

// glowna: statystyka, od której zależą obrażenia.
// dystans: ile kroków dzieli postać od wroga na początku walki (0 = walka wręcz).
// cios: specjalny atak; odnowienie liczymy w turach, odepchniecie w krokach.
const KLASY = {
  wojownik: {
    nazwa: "Wojownik", opis: "Dużo życia i jeden potężny cios.",
    statystyki: { sila: 5, wytrzymalosc: 5, zrecznosc: 5 },
    glowna: "sila", dystans: 0,
    cios: { nazwa: "Mocny cios", ikona: "💥", mnoznik: 2, uderzenia: 1, odepchniecie: 0, odnowienie: 3 },
  },
  zabojca: {
    nazwa: "Zabójca", opis: "Mało życia, ale częste krytyki i uniki.",
    statystyki: { sila: 5, wytrzymalosc: 3, zrecznosc: 14 },
    glowna: "sila", dystans: 0,
    cios: { nazwa: "Podwójne cięcie", ikona: "🗡️", mnoznik: 1, uderzenia: 2, odepchniecie: 0, odnowienie: 3 },
  },
  mag: {
    nazwa: "Mag", opis: "Słaby z bliska, ale razi z daleka, zanim wróg podejdzie.",
    statystyki: { inteligencja: 5, wytrzymalosc: 2, zrecznosc: 4 },
    glowna: "inteligencja", dystans: 2,
    cios: { nazwa: "Lodowa fala", ikona: "❄️", mnoznik: 1.5, uderzenia: 1, odepchniecie: 1, odnowienie: 4 },
  },
};

const OPISY_STATYSTYK = {
  sila: { nazwa: "Siła", opis: "większe obrażenia" },
  inteligencja: { nazwa: "Inteligencja", opis: "silniejsze czary" },
  wytrzymalosc: { nazwa: "Wytrzymałość", opis: "więcej życia" },
  zrecznosc: { nazwa: "Zręczność", opis: "krytyki i uniki" },
};

// lupy: materiały po zabójstwie, od ilu do ilu sztuk.
const PRZECIWNICY = {
  szczur: { nazwa: "Wielki szczur", zycie: 18, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  goblin: { nazwa: "Goblin", zycie: 30, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [1, 1], ruda: [1, 2] } },
  szkielet: { nazwa: "Szkielet", zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 1], krysztal: [1, 2] } },
  ork: { nazwa: "Wódz orków", zycie: 105, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.3, lupy: { ruda: [1, 2], krysztal: [1, 1], serce: [1, 1] } },
};

const LOCH = {
  nazwa: "Zapomniana krypta",
  pokoje: ["szczur", "goblin", "skarb", "szkielet", "ork"],
};

const ZASADY = {
  zycieBazowe: 30,
  zycieZaWytrzymalosc: 4,
  rozrzutObrazen: 3,           // do głównej statystyki dodajemy losowo od 0 do tylu
  krytykZaZrecznosc: 0.02,     // 5 zręczności = 10% szansy
  unikZaZrecznosc: 0.01,       // 5 zręczności = 5% szansy, najwyżej 50%
  mnoznikKrytyka: 2,
  miksturyNaWyprawe: 2,
  leczenieMikstury: 25,
  doswiadczenieNaPoziom: 20,   // próg = ta liczba razy obecny poziom
  punktyZaPoziom: 2,
  doswiadczenieZaSkarb: 15,
  wzmocnienieStopnia: 0.6,     // każdy kolejny stopień lochu to wrogowie silniejsi o 60%
  miejscaWPlecaku: 12,
  premiaRzadkiego: 1,          // sprzęt ze skrzyni ma każdą premię większą o tyle
  przyrostPremii: 0.5,         // na każdym stopniu premie rosną o połowę podstawowej
  wzrostKosztu: 0.3,           // na każdym stopniu rzemiosło jest droższe o 30%
};
