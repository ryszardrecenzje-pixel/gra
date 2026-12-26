// Wszystkie liczby gry są tutaj. Zmieniaj je śmiało, bez ruszania pliku gra.js.

// obrazeniaZ: z jakich statystyk i w jakiej części bierze się siła ataku.
// dystans: ile kroków dzieli postać od wroga na początku walki (0 = walka wręcz).
// moc: mnożnik obrażeń na 1. poziomie, przyrost z każdym następnym i dodatkowy przyrost po przełomie.
// cechy: wrodzone premie klasy (rodzaje opisane w umiejetnosci.js).
// atak: nazwa zwykłego ataku. ukryta: klasa do odblokowania przez pokonanie smoka.
// cios: podstawowy cios specjalny (pola opisane w umiejetnosci.js).
const KLASY = {
  wojownik: {
    nazwa: "Wojownik", opis: "Dużo życia, a Mocny cios rani też pozostałych wrogów.",
    statystyki: { sila: 5, zrecznosc: 3, celnosc: 4, obrona: 5, wytrzymalosc: 7, kondycja: 5, charyzma: 3, inteligencja: 1 },
    obrazeniaZ: { sila: 1 }, dystans: 0, atak: "⚔️ Atak", moc: { start: 0.96, naPoziom: 0, przelom: 10, poPrzelomie: 0.021, poKresie: 0.05 }, cechy: {},
    cios: { nazwa: "Mocny cios", ikona: "💥", mnoznik: 2, uderzenia: 1, rozprysk: 0.5, odepchniecie: 0, odnowienie: 3, energia: 16 },
  },
  zabojca: {
    nazwa: "Zabójca", opis: "Mało życia, ale częste krytyki i uniki.",
    statystyki: { sila: 5, zrecznosc: 9, celnosc: 6, obrona: 2, wytrzymalosc: 4, kondycja: 5, charyzma: 3, inteligencja: 1 },
    obrazeniaZ: { sila: 0.7, zrecznosc: 0.3 }, dystans: 0, atak: "⚔️ Atak", moc: { start: 1, naPoziom: 0, przelom: 5, poPrzelomie: 0.01, poKresie: 0.01 },
    cechy: { krytyk: 0.12, unik: 0.05 },
    cios: { nazwa: "Podwójne cięcie", ikona: "🗡️", mnoznik: 1, uderzenia: 2, rozprysk: 0, odepchniecie: 0, odnowienie: 3, energia: 16 },
  },
  mag: {
    nazwa: "Mag", opis: "Trudny początek: słabe czary i mało życia. Po 15. poziomie jego moc rośnie najszybciej ze wszystkich.",
    statystyki: { sila: 1, zrecznosc: 3, celnosc: 5, obrona: 1, wytrzymalosc: 4, kondycja: 5, charyzma: 3, inteligencja: 5 },
    obrazeniaZ: { inteligencja: 1 }, dystans: 2, atak: "🔮 Magiczny pocisk", moc: { start: 0.58, naPoziom: 0, przelom: 14, poPrzelomie: 0.032 }, cechy: {},
    cios: { nazwa: "Lodowa fala", ikona: "❄️", mnoznik: 1.2, uderzenia: 1, rozprysk: 1, odepchniecie: 1, odnowienie: 5, energia: 18 },
  },
  nekromanta: {
    nazwa: "Nekromanta", opis: "Przywołuje szkielet, który walczy i przyjmuje na siebie ciosy wrogów.", ukryta: true,
    statystyki: { sila: 1, zrecznosc: 3, celnosc: 5, obrona: 2, wytrzymalosc: 5, kondycja: 5, charyzma: 4, inteligencja: 5 },
    obrazeniaZ: { inteligencja: 1 }, dystans: 2, atak: "💀 Pocisk dusz", moc: { start: 0.56, naPoziom: 0, przelom: 14, poPrzelomie: 0.019 }, cechy: {},
    cios: { nazwa: "Przywołanie", ikona: "☠️", mnoznik: 0.8, uderzenia: 1, rozprysk: 0, odepchniecie: 0, przywolanie: true, odnowienie: 5, energia: 18 },
  },
};

const OPISY_STATYSTYK = {
  sila: { nazwa: "Siła", opis: "obrażenia wręcz" },
  zrecznosc: { nazwa: "Zręczność", opis: "uniki" },
  celnosc: { nazwa: "Celność", opis: "trafienia i krytyki" },
  obrona: { nazwa: "Obrona", opis: "mniej otrzymanych obrażeń" },
  wytrzymalosc: { nazwa: "Wytrzymałość", opis: "więcej życia" },
  kondycja: { nazwa: "Kondycja", opis: "więcej energii na ciosy" },
  charyzma: { nazwa: "Charyzma", opis: "zastraszanie, znaleziska, ceny" },
  inteligencja: { nazwa: "Magia", opis: "siła czarów" },
};

const ZASADY = {
  kresMocy: 45,                // od tego poziomu moc klasy już nie rośnie, żeby mag nie uciekł innym w Nowej grze plus
  szczytMocy: 120,             // tylko klasy z polem poKresie (walczące wręcz) rosną jeszcze do tego poziomu
  zycieBazowe: 30,
  zycieZaWytrzymalosc: 4,
  rozrzutObrazen: 3,           // do głównej statystyki dodajemy losowo od 0 do tylu
  bazowaCelnosc: 0.8,          // szansa trafienia bez punktów celności
  krytykZaCelnosc: 0.012,      // 5 celności = około 6% szansy na krytyk
  przeliczniki: {              // przy tylu punktach (polowa) wynik to połowa maksimum
    celnosc: { maks: 0.2, polowa: 10 },
    zrecznosc: { maks: 0.45, polowa: 50 },
    obrona: { maks: 0.6, polowa: 50 },
    charyzma: { maks: 0.25, polowa: 50 },
  },
  energiaBazowa: 50,
  energiaZaKondycje: 4,
  przyrostEnergii: 5,          // tyle energii wraca co turę, do tego część kondycji
  przyrostZaKondycje: 0.25,
  energiaAtaku: 8,             // koszt zwykłego ataku
  energiaObrony: 22,           // tyle dodatkowo oddaje Obrona, a mikstura tak samo
  turyTrucizny: 3,
  progEgzekucji: 0.35,
  turyOdpornosci: 3,           // tyle tur po ogłuszeniu wroga nie da się ogłuszyć znowu
  mnoznikKrytyka: 2,
  miksturyNaWyprawe: 2,
  leczenieMikstury: 25,
  leczenieMiksturyProcent: 0.35, // mikstura leczy tyle życia, jeśli to więcej niż wyżej
  redukcjaObrony: 0.7,         // Obrona zmniejsza obrażenia w tej turze o 70%
  coIleZamach: 3,              // boss co trzecią turę szykuje potężny cios
  mnoznikZamachu: 3,           // tyle razy mocniejszy jest potężny cios
  slugaAtak: 0.3,              // szkielet nekromanty zadaje taką część jego ataku
  slugaZycie: 0.35,            // i ma taką część jego życia
  slugaOslona: 0.65,           // szansa, że wróg zaatakuje szkielet, a nie nekromantę
  premiaSlabosci: 1.3,         // tyle razy mocniej rani żywioł, na który wróg jest słaby
  karaOdpornosci: 0.75,
  silaSzalu: 1.25,             // tyle razy mocniej bije boss w szale (faza w lochy.js)
  regeneracjaBossa: 0.2,
  wrogWGrupie: [               // siła jednego wroga, gdy jest ich 1, 2 lub 3
    { zycie: 1, atak: 1 },
    { zycie: 0.75, atak: 0.75 },
    { zycie: 0.6, atak: 0.6 },
  ],
  doswiadczenieNaPoziom: 20,   // próg = ta liczba razy obecny poziom
  punktyZaPoziom: 3,
  punktyDrzewka: 2,            // punkty umiejętności za poziom
  wagaTrwalosci: 0.8,          // jak ważne przy automatycznym rozdawaniu są życie i obrona (obrażenia = 1)
  wagaEnergii: 0.3,
  doswiadczenieZaSkarb: 15,
  wzmocnienieStopnia: 1.2,     // każdy stopień lochu i każda ranga to wrogowie silniejsi o 120% podstawy
  wzrostNauki: 0.9,            // a doświadczenie i złoto większe o 90% podstawy
  miejscaWPlecaku: 24,
  silaDodatku: 0.8,            // wielkość losowej premii (na randze 1 zawsze co najmniej 1)
  zlotoNaStart: 20,
  szansaElity: 0.4,            // jak często druga droga prowadzi do elity, a nie do wydarzenia
  elita: { zycie: 2.4, atak: 1.5 },
  szansaZnaleziska: 0.18,      // szansa, że zwykły wróg zostawi przedmiot (boss zostawia zawsze)
  szczescieZaCharyzme: 0.03,   // każdy punkt charyzmy zwiększa szansę na lepszą jakość
  przyrostPremii: 0.35,        // z każdą rangą premie rosną o 35% podstawowej
  wzrostKosztu: 0.3,           // z każdą rangą rzemiosło jest droższe o 30%, a wrogowie dają o tyle więcej materiałów
  szansaZiela: 0.45,           // szansa na ziele po zabójstwie
  szansaSurowca: 0.35,         // szansa na surowiec lochu, boss daje zawsze 2
};
