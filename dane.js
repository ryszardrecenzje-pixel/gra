// Wszystkie liczby gry są tutaj. Zmieniaj je śmiało, bez ruszania pliku gra.js.

// glowna: statystyka, od której zależą obrażenia.
// dystans: ile kroków dzieli postać od wroga na początku walki (0 = walka wręcz).
// moc: mnożnik obrażeń na 1. poziomie i przyrost z każdym następnym.
// rozprysk: jaką część ciosu specjalnego dostają pozostali wrogowie.
// cios: specjalny atak; odnowienie liczymy w turach, odepchniecie w krokach.
const KLASY = {
  wojownik: {
    nazwa: "Wojownik", opis: "Dużo życia, a Mocny cios rani też pozostałych wrogów.",
    statystyki: { sila: 5, wytrzymalosc: 7, zrecznosc: 5 },
    glowna: "sila", dystans: 0, moc: { start: 1, naPoziom: 0 },
    cios: { nazwa: "Mocny cios", ikona: "💥", mnoznik: 2, uderzenia: 1, rozprysk: 0.5, odepchniecie: 0, odnowienie: 3 },
  },
  zabojca: {
    nazwa: "Zabójca", opis: "Mało życia, ale częste krytyki i uniki.",
    statystyki: { sila: 5, wytrzymalosc: 3, zrecznosc: 14 },
    glowna: "sila", dystans: 0, moc: { start: 1, naPoziom: 0 },
    cios: { nazwa: "Podwójne cięcie", ikona: "🗡️", mnoznik: 1, uderzenia: 2, rozprysk: 0, odepchniecie: 0, odnowienie: 3 },
  },
  mag: {
    nazwa: "Mag", opis: "Trudny początek: słabe czary i mało życia. Z poziomem jego moc szybko rośnie.",
    statystyki: { inteligencja: 5, wytrzymalosc: 3, zrecznosc: 4 },
    glowna: "inteligencja", dystans: 2, moc: { start: 0.6, naPoziom: 0.04 },
    cios: { nazwa: "Lodowa fala", ikona: "❄️", mnoznik: 1.2, uderzenia: 1, rozprysk: 1, odepchniecie: 1, odnowienie: 5 },
  },
};

const OPISY_STATYSTYK = {
  sila: { nazwa: "Siła", opis: "większe obrażenia" },
  inteligencja: { nazwa: "Inteligencja", opis: "silniejsze czary" },
  wytrzymalosc: { nazwa: "Wytrzymałość", opis: "więcej życia" },
  zrecznosc: { nazwa: "Zręczność", opis: "krytyki i uniki" },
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
  leczenieMiksturyProcent: 0.35, // mikstura leczy tyle życia, jeśli to więcej niż wyżej
  redukcjaObrony: 0.7,         // Obrona zmniejsza obrażenia w tej turze o 70%
  coIleZamach: 3,              // boss co trzecią turę szykuje potężny cios
  mnoznikZamachu: 3,           // tyle razy mocniejszy jest potężny cios
  wrogWGrupie: [               // siła jednego wroga, gdy jest ich 1, 2 lub 3
    { zycie: 1, atak: 1 },
    { zycie: 0.75, atak: 0.75 },
    { zycie: 0.6, atak: 0.6 },
  ],
  doswiadczenieNaPoziom: 20,   // próg = ta liczba razy obecny poziom
  punktyZaPoziom: 2,
  doswiadczenieZaSkarb: 15,
  wzmocnienieStopnia: 0.6,     // każdy kolejny stopień lochu to wrogowie silniejsi o 60%, to samo z rangą
  miejscaWPlecaku: 12,
  premiaRzadkiego: 1,          // sprzęt ze skrzyni ma każdą premię większą o tyle
  premiaLegendarnego: 2,       // tak samo dla sprzętu z ukrytych bossów
  przyrostPremii: 0.5,         // na każdym stopniu premie rosną o połowę podstawowej
  wzrostKosztu: 0.3,           // na każdym stopniu rzemiosło jest droższe o 30%
};
