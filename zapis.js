// Zapis gry w pamięci przeglądarki (localStorage), osobny dla każdej klasy.

const kluczZapisu = (idKlasy) => "zapomniana-krypta-" + idKlasy;

function zapiszStan(postac, wyprawa) {
  try {
    localStorage.setItem(kluczZapisu(postac.klasa), JSON.stringify({ wersja: 6, postac, wyprawa }));
    return true;
  } catch {
    return false; // np. przeglądarka blokuje zapisywanie danych
  }
}

// W wersji 1 premie znalezisk były od razu wliczone w statystyki, więc zostają tam na stałe.
function przeniesZWersji1(stan) {
  Object.assign(stan.postac, { ekwipunek: {}, plecak: [], materialy: {} });
  delete stan.postac.przedmioty;
  stan.wersja = 2;
}

// W wersji 2 był tylko jeden loch.
function przeniesZWersji2(stan) {
  const { postac, wyprawa } = stan;
  postac.ukonczone = postac.ukonczone ? { krypta: postac.ukonczone } : {};
  wyprawa.loch = "krypta";
  wyprawa.ranga = wyprawa.stopien;
  stan.wersja = 3;
}

// W wersji 3 wróg był zawsze jeden i nie było potężnych ciosów.
function przeniesZWersji3(stan) {
  const { postac, wyprawa } = stan;
  postac.tajne = {};
  wyprawa.licznik = { mikstury: 0, bloki: 0, skrzynie: 0, zycieNaKoniec: 0 };
  if (wyprawa.etap === "walka") {
    const { nazwa, zycie, maksZycie, atak, doswiadczenie } = wyprawa.wrog;
    const id = Object.keys(PRZECIWNICY).find((x) => PRZECIWNICY[x].nazwa === nazwa);
    wyprawa.wrogowie = [{ id, nazwa, zycie, maksZycie, atak, doswiadczenie, dystans: wyprawa.dystans, tura: 0, zamach: false }];
    wyprawa.cel = 0;
  }
  delete wyprawa.wrog;
  stan.wersja = 4;
}

// W wersji 4 były tylko trzy statystyki i inne drzewko: oddajemy wszystkie punkty do ponownego rozdania.
function przeniesZWersji4(stan) {
  const { postac, wyprawa } = stan;
  postac.statystyki = { ...KLASY[postac.klasa].statystyki };
  postac.umiejetnosci = {};
  postac.punkty = (postac.poziom - 1) * ZASADY.punktyZaPoziom;
  postac.punktyUmiejetnosci = postac.poziom - 1;
  if (wyprawa.etap === "walka") Object.assign(wyprawa, { odnowienia: {}, energia: ZASADY.energiaBazowa, tarcza: 0 });
  delete wyprawa.odnowienie;
  stan.wersja = 5;
}

// W wersji 5 sprzęt nie miał jakości, tylko znacznik legendarnego.
function przeniesZWersji5(stan) {
  const { ekwipunek, plecak } = stan.postac;
  for (const p of [...Object.values(ekwipunek), ...plecak]) {
    p.jakosc = p.legendarny ? "legendarny" : "rzadki";
    p.efekty = {};
    delete p.legendarny;
  }
  stan.wersja = 6;
}

function odczytajStan(idKlasy) {
  try {
    const stan = JSON.parse(localStorage.getItem(kluczZapisu(idKlasy)));
    if (stan?.wersja === 1) przeniesZWersji1(stan);
    if (stan?.wersja === 2) przeniesZWersji2(stan);
    if (stan?.wersja === 3) przeniesZWersji3(stan);
    if (stan?.wersja === 4) przeniesZWersji4(stan);
    if (stan?.wersja === 5) przeniesZWersji5(stan);
    return stan?.wersja === 6 && stan.postac?.klasa === idKlasy && stan.wyprawa?.etap ? stan : null;
  } catch {
    return null;
  }
}

function usunStan(idKlasy) {
  try { localStorage.removeItem(kluczZapisu(idKlasy)); } catch { /* nie ma czego usuwać */ }
}
