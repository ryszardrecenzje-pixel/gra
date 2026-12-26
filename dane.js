// Wszystkie liczby gry są tutaj. Zmieniaj je śmiało, bez ruszania pliku gra.js.

const KLASY = {
  wojownik: {
    nazwa: "Wojownik", ikona: "🛡️",
    statystyki: { sila: 5, wytrzymalosc: 5, zrecznosc: 5 },
  },
};

const OPISY_STATYSTYK = {
  sila: { nazwa: "Siła", opis: "większe obrażenia" },
  wytrzymalosc: { nazwa: "Wytrzymałość", opis: "więcej życia" },
  zrecznosc: { nazwa: "Zręczność", opis: "częstszy cios krytyczny" },
};

const PRZECIWNICY = {
  szczur: { nazwa: "Wielki szczur", ikona: "🐀", zycie: 18, atak: [3, 5], doswiadczenie: 10 },
  goblin: { nazwa: "Goblin", ikona: "👺", zycie: 30, atak: [4, 7], doswiadczenie: 20 },
  szkielet: { nazwa: "Szkielet", ikona: "💀", zycie: 50, atak: [6, 10], doswiadczenie: 30 },
  ork: { nazwa: "Wódz orków", ikona: "👹", zycie: 105, atak: [9, 14], doswiadczenie: 60 },
};

// Skrzynia losuje jeden z tych przedmiotów. Premie sumują się.
const RZADKIE_PRZEDMIOTY = [
  { nazwa: "Miecz Starego Króla", ikona: "🗡️", statystyka: "sila", premia: 2 },
  { nazwa: "Pancerz Olbrzyma", ikona: "🥋", statystyka: "wytrzymalosc", premia: 3 },
  { nazwa: "Pierścień Cienia", ikona: "💍", statystyka: "zrecznosc", premia: 4 },
];

const LOCH = {
  nazwa: "Zapomniana krypta",
  pokoje: ["szczur", "goblin", "skarb", "szkielet", "ork"],
};

const ZASADY = {
  zycieBazowe: 30,
  zycieZaWytrzymalosc: 4,
  rozrzutObrazen: 3,           // do siły dodajemy losowo od 0 do tylu
  krytykZaZrecznosc: 0.02,     // 5 zręczności = 10% szansy
  mnoznikKrytyka: 2,
  mnoznikMocnegoCiosu: 2,
  odnowienieMocnegoCiosu: 3,   // mocny cios co tyle tur
  miksturyNaWyprawe: 2,
  leczenieMikstury: 25,
  doswiadczenieNaPoziom: 20,   // próg = ta liczba razy obecny poziom
  punktyZaPoziom: 2,
  doswiadczenieZaSkarb: 15,
};
