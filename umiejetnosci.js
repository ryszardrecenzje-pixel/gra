// Drzewko umiejętności. Każda klasa ma dwie gałęzie walki i jedną rzemiosła, a umiejętności w gałęzi idą po kolei.
// maks: ile razy można rozwinąć. wymaga: potrzebny poziom poprzedniej umiejętności w gałęzi.
// premie: co daje KAŻDY poziom. Dostępne premie:
//   obrazenia (0.1 = +10%), krytyk i unik (0.05 = +5%), mnoznikKrytyka, zycie,
//   redukcja (o tyle słabsze ciosy wroga), leczenie (po zabójstwie),
//   mnoznikCiosu, uderzenia, odepchniecie, odnowienie (dotyczą ciosu specjalnego),
//   rzemioslo (odblokowuje przepisy), tansze (0.2 = koszt -20%), arcydzielo (większe premie).
const UMIEJETNOSCI = {
  wojownik: [
    { galaz: "Oręż", lista: [
      { id: "ostrzenie", ikona: "⚔️", nazwa: "Ostrzenie broni", opis: "+10% obrażeń", maks: 3, premie: { obrazenia: 0.1 } },
      { id: "miazdzenie", ikona: "🔨", nazwa: "Miażdżenie", opis: "Mocny cios silniejszy o połowę ataku", maks: 2, wymaga: 2, premie: { mnoznikCiosu: 0.5 } },
      { id: "furia", ikona: "🔥", nazwa: "Furia", opis: "Mocny cios gotowy turę wcześniej", maks: 1, wymaga: 2, premie: { odnowienie: -1 } },
    ] },
    { galaz: "Obrona", lista: [
      { id: "skora", ikona: "🛡️", nazwa: "Twarda skóra", opis: "Ciosy wroga słabsze o 1", maks: 3, premie: { redukcja: 1 } },
      { id: "wola", ikona: "❤️", nazwa: "Żelazna wola", opis: "+10 życia", maks: 3, wymaga: 2, premie: { zycie: 10 } },
      { id: "oddech", ikona: "💨", nazwa: "Drugi oddech", opis: "+10 życia po zabójstwie", maks: 2, wymaga: 2, premie: { leczenie: 10 } },
    ] },
    { galaz: "Kowalstwo", lista: [
      { id: "rzemioslo", ikona: "🔨", nazwa: "Kowal", opis: "Odblokowuje lepsze przepisy", maks: 3, premie: { rzemioslo: 1 } },
      { id: "oszczednosc", ikona: "⚖️", nazwa: "Oszczędny kowal", opis: "Wytwarzanie tańsze o 20%", maks: 2, wymaga: 1, premie: { tansze: 0.2 } },
      { id: "arcydzielo", ikona: "🌟", nazwa: "Mistrz kuźni", opis: "Wytworzony sprzęt ma premie większe o 1", maks: 1, wymaga: 2, premie: { arcydzielo: 1 } },
    ] },
  ],
  zabojca: [
    { galaz: "Ostrza", lista: [
      { id: "oko", ikona: "🎯", nazwa: "Celne oko", opis: "+5% szansy na krytyk", maks: 3, premie: { krytyk: 0.05 } },
      { id: "arteria", ikona: "🩸", nazwa: "Czuły punkt", opis: "Krytyki silniejsze o ćwierć ataku", maks: 2, wymaga: 2, premie: { mnoznikKrytyka: 0.25 } },
      { id: "taniec", ikona: "🌀", nazwa: "Taniec ostrzy", opis: "Podwójne cięcie uderza jeszcze raz", maks: 1, wymaga: 2, premie: { uderzenia: 1 } },
    ] },
    { galaz: "Cień", lista: [
      { id: "krok", ikona: "👣", nazwa: "Lekki krok", opis: "+4% szansy na unik", maks: 3, premie: { unik: 0.04 } },
      { id: "zniwo", ikona: "🦇", nazwa: "Krwawe żniwo", opis: "+8 życia po zabójstwie", maks: 2, wymaga: 2, premie: { leczenie: 8 } },
      { id: "cien", ikona: "🌑", nazwa: "Mistrz cienia", opis: "Podwójne cięcie gotowe turę wcześniej", maks: 1, wymaga: 2, premie: { odnowienie: -1 } },
    ] },
    { galaz: "Garbarstwo", lista: [
      { id: "rzemioslo", ikona: "🧵", nazwa: "Garbarz", opis: "Odblokowuje lepsze przepisy", maks: 3, premie: { rzemioslo: 1 } },
      { id: "oszczednosc", ikona: "⚖️", nazwa: "Oszczędny garbarz", opis: "Wytwarzanie tańsze o 20%", maks: 2, wymaga: 1, premie: { tansze: 0.2 } },
      { id: "arcydzielo", ikona: "🌟", nazwa: "Mistrz igły", opis: "Wytworzony sprzęt ma premie większe o 1", maks: 1, wymaga: 2, premie: { arcydzielo: 1 } },
    ] },
  ],
  mag: [
    { galaz: "Ogień", lista: [
      { id: "zar", ikona: "🔥", nazwa: "Żar", opis: "+10% obrażeń", maks: 3, premie: { obrazenia: 0.1 } },
      { id: "skupienie", ikona: "🔮", nazwa: "Skupienie", opis: "+6% szansy na krytyk", maks: 2, wymaga: 2, premie: { krytyk: 0.06 } },
      { id: "pozoga", ikona: "☄️", nazwa: "Pożoga", opis: "Krytyki silniejsze o cały atak", maks: 1, wymaga: 2, premie: { mnoznikKrytyka: 1 } },
    ] },
    { galaz: "Lód", lista: [
      { id: "tarcza", ikona: "🧊", nazwa: "Lodowa tarcza", opis: "Ciosy wroga słabsze o 1", maks: 3, premie: { redukcja: 1 } },
      { id: "krew", ikona: "💙", nazwa: "Mroźna krew", opis: "+8 życia", maks: 3, wymaga: 2, premie: { zycie: 8 } },
      { id: "zamiec", ikona: "🌨️", nazwa: "Zamieć", opis: "Lodowa fala odpycha o krok dalej", maks: 1, wymaga: 2, premie: { odepchniecie: 1 } },
    ] },
    { galaz: "Zaklinanie", lista: [
      { id: "rzemioslo", ikona: "📜", nazwa: "Zaklinacz", opis: "Odblokowuje lepsze przepisy", maks: 3, premie: { rzemioslo: 1 } },
      { id: "oszczednosc", ikona: "⚖️", nazwa: "Oszczędny zaklinacz", opis: "Wytwarzanie tańsze o 20%", maks: 2, wymaga: 1, premie: { tansze: 0.2 } },
      { id: "arcydzielo", ikona: "🌟", nazwa: "Arcyzaklinacz", opis: "Wytworzony sprzęt ma premie większe o 1", maks: 1, wymaga: 2, premie: { arcydzielo: 1 } },
    ] },
  ],
};
