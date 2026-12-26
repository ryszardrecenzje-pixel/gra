// Drzewko umiejętności. Każda klasa ma cztery drogi walki i jedną rzemiosła.
// Punktów nie starczy na wszystko, więc trzeba wybrać, jak budować postać.
// maks: ile razy można rozwinąć. wymaga: potrzebny poziom poprzedniej umiejętności w gałęzi.
//
// premie: co daje KAŻDY poziom (0.1 = 10%):
//   obrazenia, krytyk, mnoznikKrytyka, unik, celnosc, pancerz (mniej obrażeń), zycieProc,
//   energia, wampiryzm (leczy częścią obrażeń), kolce (oddaje część obrażeń), kontra (cios po uniku),
//   zatrucie (trucizna przy każdym trafieniu), mocTrucizny, oslabienie (zatruci biją słabiej),
//   zastraszenie (wróg traci turę), zdobycz (lepsze znaleziska), leczenieProc (po zabójstwie),
//   zMagii i zSily (część tej statystyki dodana do obrażeń), drugaSzansa (raz na wyprawę),
//   mnoznikCiosu, uderzenia, odepchniecie, odnowienie (podstawowy cios klasy),
//   slugaAtak, slugaZycie, slugaPancerz, slugaOslona (szkielet nekromanty: atak i życie to część twoich),
//   rzemioslo (poziomy rzemiosła), tansze (koszt), arcydzielo (szansa na lepszą jakość).
//
// cios: nowy atak do użycia w walce. Pola: mnoznik (0 = bez ataku), uderzenia, rozprysk (pozostali wrogowie),
//   odnowienie (tury), energia, ogluszenie (tury), trucizna, leczenie i tarcza (część maks. życia),
//   efekt (wygląd, STYLE_EFEKTOW w efekty.js), przywolanie (wstaje szkielet albo odzyskuje całe życie),
//   ofiara (część życia, którą kosztuje cios), nietykalnosc (unikasz wszystkiego w tej turze), egzekucja (podwójnie, gdy wróg ma mało życia).
const RZEMIOSLO = (galaz, ikona, uczen, oszczedny, mistrz) => ({ galaz, opis: "Własny, lepszy sprzęt", lista: [
  { id: "rzemioslo", ikona, nazwa: uczen, opis: "Poziom rzemiosła +2", maks: 3, premie: { rzemioslo: 2 } },
  { id: "oszczednosc", ikona: "⚖️", nazwa: oszczedny, opis: "Wytwarzanie tańsze o 20%", maks: 2, wymaga: 1, premie: { tansze: 0.2 } },
  { id: "arcydzielo", ikona: "🌟", nazwa: mistrz, opis: "+20% szansy, że sprzęt wyjdzie o jakość lepszy", maks: 1, wymaga: 1, premie: { arcydzielo: 0.2 } },
] });

const UMIEJETNOSCI = {
  wojownik: [
    { galaz: "Berserker", opis: "Siła i obrażenia", lista: [
      { id: "ostrzenie", ikona: "⚔️", nazwa: "Ostrzenie broni", opis: "+8% obrażeń", maks: 3, premie: { obrazenia: 0.08 } },
      { id: "miazdzenie", ikona: "🔨", nazwa: "Miażdżenie", opis: "Mocny cios silniejszy o 40% ataku", maks: 2, wymaga: 2, premie: { mnoznikCiosu: 0.4 } },
      { id: "wir", ikona: "🌪️", nazwa: "Wir ostrzy", opis: "Rani wszystkich wrogów z pełną siłą", maks: 1, wymaga: 1, cios: { efekt: "wir", mnoznik: 1.2, uderzenia: 1, rozprysk: 1, odnowienie: 4, energia: 22 } },
      { id: "furia", ikona: "🔥", nazwa: "Krwawy szał", opis: "12% zadanych obrażeń cię leczy", maks: 1, wymaga: 1, premie: { wampiryzm: 0.12 } },
    ] },
    { galaz: "Obrońca", opis: "Pancerz i wytrzymałość", lista: [
      { id: "skora", ikona: "🛡️", nazwa: "Twarda skóra", opis: "Otrzymujesz 5% mniej obrażeń", maks: 3, premie: { pancerz: 0.05 } },
      { id: "wola", ikona: "❤️", nazwa: "Żelazna wola", opis: "+10% życia", maks: 2, wymaga: 2, premie: { zycieProc: 0.1 } },
      { id: "tarczownik", ikona: "💫", nazwa: "Uderzenie tarczą", opis: "Ogłusza wroga na turę", maks: 1, wymaga: 1, cios: { efekt: "gwiazdy", mnoznik: 0.9, uderzenia: 1, ogluszenie: 1, odnowienie: 4, energia: 15 } },
      { id: "kolce", ikona: "🌵", nazwa: "Kolczasta zbroja", opis: "Oddajesz wrogom 35% ich ciosów", maks: 1, wymaga: 1, premie: { kolce: 0.35 } },
    ] },
    { galaz: "Paladyn", opis: "Miecz wsparty magią", lista: [
      { id: "swiete", ikona: "✨", nazwa: "Święte ostrze", opis: "Dodaje 30% magii do obrażeń", maks: 3, premie: { zMagii: 0.3 } },
      { id: "modlitwa", ikona: "🙏", nazwa: "Modlitwa", opis: "+6% życia po zabójstwie", maks: 2, wymaga: 1, premie: { leczenieProc: 0.06 } },
      { id: "swiatlo", ikona: "🌞", nazwa: "Święte światło", opis: "Leczy 30% życia i lekko rani wroga", maks: 1, wymaga: 1, cios: { efekt: "swiatlo", mnoznik: 0.6, uderzenia: 1, leczenie: 0.3, odnowienie: 6, energia: 20 } },
      { id: "laska", ikona: "👼", nazwa: "Łaska", opis: "Raz na wyprawę przeżywasz śmiertelny cios", maks: 1, wymaga: 1, premie: { drugaSzansa: 1 } },
    ] },
    { galaz: "Gladiator", opis: "Charyzma i kondycja", lista: [
      { id: "mina", ikona: "😠", nazwa: "Groźna mina", opis: "+4% szansy, że wróg straci turę", maks: 3, premie: { zastraszenie: 0.04 } },
      { id: "weteran", ikona: "🏃", nazwa: "Weteran areny", opis: "+20 energii i +4% celności", maks: 2, wymaga: 1, premie: { energia: 20, celnosc: 0.04 } },
      { id: "okrzyk", ikona: "📣", nazwa: "Okrzyk bojowy", opis: "Rani i ogłusza wszystkich na turę", maks: 1, wymaga: 1, cios: { efekt: "fala", mnoznik: 0.4, uderzenia: 1, rozprysk: 1, ogluszenie: 1, odnowienie: 6, energia: 25 } },
      { id: "slawa", ikona: "🏆", nazwa: "Ulubieniec tłumu", opis: "Dużo lepsze znaleziska i +10% obrażeń", maks: 1, wymaga: 1, premie: { zdobycz: 0.3, obrazenia: 0.1 } },
    ] },
    RZEMIOSLO("Kowalstwo", "🔨", "Kowal", "Oszczędny kowal", "Mistrz kuźni"),
  ],
  zabojca: [
    { galaz: "Skrytobójca", opis: "Krytyki i dobijanie", lista: [
      { id: "oko", ikona: "🎯", nazwa: "Celne oko", opis: "+5% szansy na krytyk", maks: 3, premie: { krytyk: 0.05 } },
      { id: "arteria", ikona: "🩸", nazwa: "Czuły punkt", opis: "Krytyki silniejsze o 25% ataku", maks: 2, wymaga: 2, premie: { mnoznikKrytyka: 0.25 } },
      { id: "egzekucja", ikona: "☠️", nazwa: "Egzekucja", opis: "Mocny cios, podwójny, gdy wróg ma mniej niż 35% życia", maks: 1, wymaga: 1, cios: { efekt: "egzekucja", mnoznik: 1.5, uderzenia: 1, egzekucja: true, odnowienie: 4, energia: 18 } },
      { id: "taniec", ikona: "🌀", nazwa: "Taniec ostrzy", opis: "Podwójne cięcie uderza jeszcze raz", maks: 1, wymaga: 1, premie: { uderzenia: 1 } },
    ] },
    { galaz: "Cień", opis: "Uniki i kontry", lista: [
      { id: "krok", ikona: "👣", nazwa: "Lekki krok", opis: "+5% szansy na unik", maks: 3, premie: { unik: 0.05 } },
      { id: "kontra", ikona: "↩️", nazwa: "Riposta", opis: "+35% szansy na cios po uniku", maks: 2, wymaga: 1, premie: { kontra: 0.35 } },
      { id: "dym", ikona: "💨", nazwa: "Zasłona dymna", opis: "Szybki cios i unik wszystkiego w tej turze", maks: 1, wymaga: 1, cios: { efekt: "dym", mnoznik: 0.7, uderzenia: 1, nietykalnosc: true, odnowienie: 5, energia: 18 } },
      { id: "cien", ikona: "🌑", nazwa: "Mistrz cienia", opis: "Podwójne cięcie gotowe turę wcześniej", maks: 1, wymaga: 1, premie: { odnowienie: -1 } },
    ] },
    { galaz: "Truciciel", opis: "Obrażenia z czasem", lista: [
      { id: "jad", ikona: "🐍", nazwa: "Zatrute ostrza", opis: "Trafienia trują: +8% obrażeń przez 3 tury", maks: 3, premie: { zatrucie: 0.08 } },
      { id: "slabosc", ikona: "🥀", nazwa: "Osłabienie", opis: "Zatruci wrogowie biją o 10% słabiej", maks: 2, wymaga: 1, premie: { oslabienie: 0.1 } },
      { id: "chmura", ikona: "☁️", nazwa: "Trująca chmura", opis: "Mocno zatruwa wszystkich wrogów", maks: 1, wymaga: 1, cios: { efekt: "trucizna", mnoznik: 0.6, uderzenia: 1, rozprysk: 1, trucizna: 0.7, odnowienie: 5, energia: 22 } },
      { id: "zaraza", ikona: "🦠", nazwa: "Zaraza", opis: "Trucizna silniejsza o połowę", maks: 1, wymaga: 1, premie: { mocTrucizny: 0.5 } },
    ] },
    { galaz: "Łotr", opis: "Spryt i łupy", lista: [
      { id: "zlodziej", ikona: "💰", nazwa: "Lepkie palce", opis: "Lepsze znaleziska i +4% obrażeń", maks: 3, premie: { zdobycz: 0.12, obrazenia: 0.04 } },
      { id: "wampir", ikona: "🦇", nazwa: "Krwawe żniwo", opis: "6% zadanych obrażeń cię leczy", maks: 2, wymaga: 1, premie: { wampiryzm: 0.06 } },
      { id: "piasek", ikona: "🏜️", nazwa: "Piach w oczy", opis: "Rani i ogłusza wroga na turę", maks: 1, wymaga: 1, cios: { efekt: "piasek", mnoznik: 0.9, uderzenia: 1, ogluszenie: 1, odnowienie: 4, energia: 14 } },
      { id: "fart", ikona: "🍀", nazwa: "Łut szczęścia", opis: "Raz na wyprawę przeżywasz śmiertelny cios", maks: 1, wymaga: 1, premie: { drugaSzansa: 1 } },
    ] },
    RZEMIOSLO("Garbarstwo", "🧵", "Garbarz", "Oszczędny garbarz", "Mistrz igły"),
  ],
  mag: [
    { galaz: "Ogień", opis: "Największe obrażenia", lista: [
      { id: "zar", ikona: "🔥", nazwa: "Żar", opis: "+8% obrażeń", maks: 3, premie: { obrazenia: 0.08 } },
      { id: "skupienie", ikona: "🔮", nazwa: "Skupienie", opis: "+5% szansy na krytyk", maks: 2, wymaga: 2, premie: { krytyk: 0.05 } },
      { id: "kula", ikona: "☄️", nazwa: "Kula ognia", opis: "Potężny wybuch, rani też pozostałych", maks: 1, wymaga: 1, cios: { efekt: "wybuch", mnoznik: 1.8, uderzenia: 1, rozprysk: 0.6, odnowienie: 4, energia: 25 } },
      { id: "pozoga", ikona: "🌋", nazwa: "Pożoga", opis: "Krytyki silniejsze o 75% ataku", maks: 1, wymaga: 1, premie: { mnoznikKrytyka: 0.75 } },
    ] },
    { galaz: "Lód", opis: "Kontrola i dystans", lista: [
      { id: "tarcza", ikona: "🧊", nazwa: "Lodowa skóra", opis: "Otrzymujesz 5% mniej obrażeń", maks: 3, premie: { pancerz: 0.05 } },
      { id: "krew", ikona: "💙", nazwa: "Mroźna krew", opis: "+10% życia", maks: 2, wymaga: 1, premie: { zycieProc: 0.1 } },
      { id: "zamrozenie", ikona: "❄️", nazwa: "Zamrożenie", opis: "Ogłusza wroga na 2 tury", maks: 1, wymaga: 1, cios: { efekt: "lod", mnoznik: 0.8, uderzenia: 1, ogluszenie: 2, odnowienie: 6, energia: 20 } },
      { id: "zamiec", ikona: "🌨️", nazwa: "Zamieć", opis: "Lodowa fala odpycha o krok dalej", maks: 1, wymaga: 1, premie: { odepchniecie: 1 } },
    ] },
    { galaz: "Mrok", opis: "Wysysanie życia i klątwy", lista: [
      { id: "wyssanie", ikona: "🧛", nazwa: "Wyssanie życia", opis: "5% zadanych obrażeń cię leczy", maks: 3, premie: { wampiryzm: 0.05 } },
      { id: "klatwa", ikona: "🕯️", nazwa: "Klątwa", opis: "Czary trują: +8% obrażeń przez 3 tury", maks: 2, wymaga: 1, premie: { zatrucie: 0.08 } },
      { id: "rytual", ikona: "🌑", nazwa: "Mroczny rytuał", opis: "Rani i zatruwa wszystkich wrogów", maks: 1, wymaga: 1, cios: { efekt: "mrok", mnoznik: 0.8, uderzenia: 1, rozprysk: 1, trucizna: 0.5, odnowienie: 5, energia: 24 } },
      { id: "nieumarly", ikona: "💀", nazwa: "Pakt ze śmiercią", opis: "Raz na wyprawę przeżywasz śmiertelny cios", maks: 1, wymaga: 1, premie: { drugaSzansa: 1 } },
    ] },
    { galaz: "Mag bojowy", opis: "Siła i magiczne tarcze", lista: [
      { id: "runy", ikona: "🗡️", nazwa: "Runiczna broń", opis: "Dodaje 30% siły do obrażeń", maks: 3, premie: { zSily: 0.3 } },
      { id: "aura", ikona: "🌵", nazwa: "Kolczasta aura", opis: "Oddajesz wrogom 20% ich ciosów", maks: 2, wymaga: 1, premie: { kolce: 0.2 } },
      { id: "bariera", ikona: "🔷", nazwa: "Magiczna bariera", opis: "Tarcza pochłania obrażenia równe 35% życia", maks: 1, wymaga: 1, cios: { efekt: "tarcza", mnoznik: 0, tarcza: 0.35, odnowienie: 6, energia: 20 } },
      { id: "kanal", ikona: "🔋", nazwa: "Kanał mocy", opis: "+30 energii i +10% obrażeń", maks: 1, wymaga: 1, premie: { energia: 30, obrazenia: 0.1 } },
    ] },
    RZEMIOSLO("Zaklinanie", "📜", "Zaklinacz", "Oszczędny zaklinacz", "Arcyzaklinacz"),
  ],
  nekromanta: [
    { galaz: "Kości", opis: "Silniejszy szkielet. Pełna droga: wstaje sam na początku walki", lista: [
      { id: "kosci", ikona: "🦴", nazwa: "Twarde kości", opis: "Szkielet zadaje o 10% twojego ataku więcej", maks: 3, premie: { slugaAtak: 0.1 } },
      { id: "sluzba", ikona: "⏳", nazwa: "Wieczna służba", opis: "Szkielet ma więcej życia: +15% twojego", maks: 2, wymaga: 1, premie: { slugaZycie: 0.15 } },
      { id: "eksplozja", ikona: "💥", nazwa: "Wybuch kości", opis: "Odłamki ranią wszystkich wrogów", maks: 1, wymaga: 1, cios: { efekt: "gwiazdy", mnoznik: 1.2, uderzenia: 1, rozprysk: 1, odnowienie: 5, energia: 24 } },
      { id: "straz", ikona: "🛡️", nazwa: "Kościana straż", opis: "Dopóki szkielet stoi, wrogowie atakują tylko jego", maks: 1, wymaga: 1, premie: { slugaOslona: 0.25 } },
    ] },
    { galaz: "Dusze", opis: "Leczenie i strach", lista: [
      { id: "zniwo", ikona: "👻", nazwa: "Żniwo dusz", opis: "+5% życia po zabójstwie", maks: 3, premie: { leczenieProc: 0.05 } },
      { id: "glod", ikona: "🧛", nazwa: "Głód", opis: "6% zadanych obrażeń cię leczy", maks: 2, wymaga: 1, premie: { wampiryzm: 0.06 } },
      { id: "krzyk", ikona: "😱", nazwa: "Krzyk potępionych", opis: "Rani i ogłusza wszystkich na turę", maks: 1, wymaga: 1, cios: { efekt: "mrok", mnoznik: 0.5, uderzenia: 1, rozprysk: 1, ogluszenie: 1, odnowienie: 6, energia: 25 } },
      { id: "filakterium", ikona: "🏺", nazwa: "Filakterium", opis: "Raz na wyprawę przeżywasz śmiertelny cios", maks: 1, wymaga: 1, premie: { drugaSzansa: 1 } },
    ] },
    { galaz: "Zaraza", opis: "Trucizna i osłabienie", lista: [
      { id: "zgnilizna", ikona: "🦠", nazwa: "Zgnilizna", opis: "Trafienia trują: +8% obrażeń przez 3 tury", maks: 3, premie: { zatrucie: 0.08 } },
      { id: "niemoc", ikona: "🥀", nazwa: "Niemoc", opis: "Zatruci wrogowie biją o 10% słabiej", maks: 2, wymaga: 1, premie: { oslabienie: 0.1 } },
      { id: "mor", ikona: "☁️", nazwa: "Morowa mgła", opis: "Mocno zatruwa wszystkich wrogów", maks: 1, wymaga: 1, cios: { efekt: "trucizna", mnoznik: 0.7, uderzenia: 1, rozprysk: 1, trucizna: 0.7, odnowienie: 5, energia: 22 } },
      { id: "epidemia", ikona: "☣️", nazwa: "Epidemia", opis: "Trucizna silniejsza o połowę", maks: 1, wymaga: 1, premie: { mocTrucizny: 0.5 } },
    ] },
    { galaz: "Krew", opis: "Siła za cenę życia", lista: [
      { id: "czarnaKrew", ikona: "🩸", nazwa: "Czarna krew", opis: "+8% obrażeń", maks: 3, premie: { obrazenia: 0.08 } },
      { id: "zylaki", ikona: "🎯", nazwa: "Wyczucie tętna", opis: "+5% szansy na krytyk", maks: 2, wymaga: 1, premie: { krytyk: 0.05 } },
      { id: "krwawaOfiara", ikona: "🗡️", nazwa: "Krwawa ofiara", opis: "Potężny cios za 8% twojego życia", maks: 1, wymaga: 1, cios: { efekt: "egzekucja", mnoznik: 2.3, uderzenia: 1, ofiara: 0.08, odnowienie: 4, energia: 18 } },
      { id: "paktKrwi", ikona: "🔋", nazwa: "Pakt krwi", opis: "+30 energii i +10% obrażeń", maks: 1, wymaga: 1, premie: { energia: 30, obrazenia: 0.1 } },
    ] },
    RZEMIOSLO("Kościotwórstwo", "🦴", "Kościarz", "Oszczędny kościarz", "Mistrz kości"),
  ],
};
