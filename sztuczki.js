// Sztuczki bossów: każdy ma własną i używa jej w pierwszej turze walki wręcz, a potem co kilka tur, zamiast zwykłego ciosu.

// Pola sztuczki:
//   klatwa: { premie, rana, tury }: przez kilka tur zmienia premie bohatera (rodzaje z umiejetnosci.js),
//     a rana odbiera co turę taką część maks. życia (ale nigdy nie zabija).
//   oslona: { ile, tury }: boss dostaje o tyle mniej obrażeń. Ciosy, które osłabiają cel, zdejmują osłonę.
//   energia: zabiera taką część energii. leczenie: boss odzyskuje taką część życia.
//   rozproszenie: znikają twoja tarcza i wzmocnienia. cisza: blokuje najmocniejszy cios na tyle tur.
const SZTUCZKI = {
  ryk: { ikona: "😨", nazwa: "Ryk wodza", opis: "zadajesz mniej obrażeń", klatwa: { premie: { obrazenia: -0.2 }, tury: 3 } },
  siec: { ikona: "🕸️", nazwa: "Lepka sieć", opis: "gorzej trafiasz i nie masz jak unikać", klatwa: { premie: { unik: -0.3, celnosc: -0.12 }, tury: 3 } },
  wodnaOslona: { ikona: "💧", nazwa: "Wodny pancerz", opis: "boss dostaje o połowę mniej obrażeń, dopóki go nie osłabisz", oslona: { ile: -0.5, tury: 2 } },
  podpalenie: { ikona: "🔥", nazwa: "Podpalenie", opis: "płoniesz i co turę tracisz życie", klatwa: { rana: 0.05, tury: 3 } },
  smoczyOgien: { ikona: "🐲", nazwa: "Smoczy ogień", opis: "topi pancerz i pali co turę", klatwa: { premie: { pancerz: -0.15 }, rana: 0.03, tury: 3 } },
  mroz: { ikona: "❄️", nazwa: "Zamrożona energia", opis: "tracisz większość energii", energia: 0.6 },
  korzenie: { ikona: "🌳", nazwa: "Soki ziemi", opis: "boss odzyskuje życie i oplata cię korzeniami", leczenie: 0.08, klatwa: { premie: { unik: -0.2 }, tury: 2 } },
  kradziezGlosu: { ikona: "📖", nazwa: "Kradzież głosu", opis: "znikają twoje wzmocnienia i tarcza, a ciosy słabną", rozproszenie: true, klatwa: { premie: { obrazenia: -0.15 }, tury: 3 } },
  cisza: { ikona: "🤫", nazwa: "Cisza", opis: "twój najmocniejszy cios jest zablokowany", cisza: 4 },
  kosci: { ikona: "🦴", nazwa: "Mur kości", opis: "boss dostaje dużo mniej obrażeń, dopóki go nie osłabisz", oslona: { ile: -0.6, tury: 2 } },
  burzaPiaskowa: { ikona: "🌪️", nazwa: "Burza piaskowa", opis: "gorzej trafiasz, a piasek rani cię co turę", klatwa: { premie: { celnosc: -0.15 }, rana: 0.02, tury: 3 } },
  sennePylki: { ikona: "🌸", nazwa: "Senne pyłki", opis: "boss odzyskuje życie, a twoje ciosy słabną", leczenie: 0.06, klatwa: { premie: { obrazenia: -0.2 }, tury: 2 } },
  cofnietyCzas: { ikona: "⏪", nazwa: "Cofnięty czas", opis: "boss cofa część ran i blokuje twój najmocniejszy cios", leczenie: 0.08, cisza: 3 },
  pierwszeSlowo: { ikona: "🗯️", nazwa: "Pierwsze słowo", opis: "zabiera połowę energii i kruszy pancerz", energia: 0.5, klatwa: { premie: { pancerz: -0.15 }, tury: 3 } },
  przyplyw: { ikona: "🌊", nazwa: "Przypływ", opis: "zmywa twoje wzmocnienia i tarczę, a boss chowa się za falą", rozproszenie: true, oslona: { ile: -0.4, tury: 2 } },
  rozblysk: { ikona: "🌞", nazwa: "Rozbłysk", opis: "oślepia i podpala", klatwa: { premie: { celnosc: -0.2 }, rana: 0.03, tury: 3 } },
  warkocz: { ikona: "☄️", nazwa: "Lodowy warkocz", opis: "zabiera energię i spowalnia twoje uniki", energia: 0.4, klatwa: { premie: { unik: -0.3 }, tury: 3 } },
  supernowa: { ikona: "💥", nazwa: "Supernowa", opis: "boss leczy się światłem, a twoje ciosy i pancerz słabną", leczenie: 0.06, klatwa: { premie: { obrazenia: -0.2, pancerz: -0.1 }, tury: 3 } },
  odbicie: { ikona: "🪞", nazwa: "Odbicie", opis: "zabiera wzmocnienia i blokuje najmocniejszy cios", rozproszenie: true, cisza: 3 },
};
const CO_ILE_SZTUCZKA = 6; // liczone w turach bossa, bez tury potężnego ciosu

const sztuczkaWroga = (id) => SZTUCZKI[PRZECIWNICY[id].sztuczka];
const czasSztuczki = (wzor, tura) => Boolean(wzor.sztuczka) && tura % CO_ILE_SZTUCZKA === 1;
const opisSztuczki = (id) => (sztuczkaWroga(id) ? ` Sztuczka: ${sztuczkaWroga(id).ikona} ${sztuczkaWroga(id).nazwa} (${sztuczkaWroga(id).opis}).` : "");

// Najmocniejszy cios z drzewka, a gdy żadnego nie ma, cios klasy.
const najmocniejszyCios = (ciosy) => ciosy.filter((c) => c.odnowienie).reduce((a, b) => (b.mnoznik * b.uderzenia > a.mnoznik * a.uderzenia ? b : a), ciosy.find((c) => c.id === "klasowy"));
const klatwaSztuczki = (id, { klatwa: { premie = {}, rana = 0, tury } }) => ({ id: "sztuczka-" + id, premie, rana, tury: tury + 1, zla: true });

async function wykonajSztuczke(i) {
  const wrog = wyprawa.wrogowie[i], id = PRZECIWNICY[wrog.id].sztuczka, s = SZTUCZKI[id], bohater = element("bohater");
  let dodatek = "";
  if (s.rozproszenie) {
    wyprawa.tarcza = 0;
    wyprawa.wzmocnienia = (wyprawa.wzmocnienia || []).filter((w) => w.zla);
  }
  if (s.klatwa) wyprawa.wzmocnienia = [...(wyprawa.wzmocnienia || []).filter((w) => w.id !== "sztuczka-" + id), { ...klatwaSztuczki(id, s), nazwa: s.nazwa, ikona: s.ikona }];
  if (s.oslona) wrog.kruchosc = { ile: s.oslona.ile, tury: s.oslona.tury + 1 };
  if (s.energia) wyprawa.energia = Math.round(wyprawa.energia * (1 - s.energia));
  if (s.leczenie) wrog.zycie = Math.min(wrog.maksZycie, wrog.zycie + Math.round(wrog.maksZycie * s.leczenie));
  if (s.cisza) {
    const cios = najmocniejszyCios([ciosSpecjalny(), ...poznaneCiosy()]);
    wyprawa.odnowienia[cios.id] = Math.max(wyprawa.odnowienia[cios.id] || 0, s.cisza);
    dodatek = ` Zablokowany: ${cios.nazwa}.`;
  }
  postac.zycie = Math.min(postac.zycie, maksZycie());
  zapisz(`${wrog.nazwa}: ${s.nazwa}! ${s.opis[0].toUpperCase()}${s.opis.slice(1)}.${dodatek}`, "rana");
  pokazEfekt(s.oslona || s.leczenie ? polaWrogow()[i] : bohater, "mrok");
  zagrajDzwiek("sztuczka");
  rysujZycie();
  await dymek(polaWrogow()[i], `${s.ikona} ${s.nazwa}`, "krytyk");
}

// Klątwy z polem rana bolą na początku tury wrogów. Nigdy nie zabijają.
function bolesneKlatwy() {
  for (const w of wyprawa.wzmocnienia || []) {
    if (!w.rana) continue;
    const ile = Math.min(postac.zycie - 1, Math.round(maksZycie() * w.rana));
    if (ile <= 0) continue;
    postac.zycie -= ile;
    zapisz(`${w.nazwa}: tracisz ${ile} życia.`, "rana");
    dymek(element("bohater"), ile, "bol");
  }
}
