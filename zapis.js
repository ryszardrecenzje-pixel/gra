// Zapis gry w pamięci przeglądarki (localStorage), osobny dla każdej klasy.

const kluczZapisu = (idKlasy) => "zapomniana-krypta-" + idKlasy;

function zapiszStan(postac, wyprawa) {
  try {
    localStorage.setItem(kluczZapisu(postac.klasa), JSON.stringify({ wersja: 3, postac, wyprawa }));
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

function odczytajStan(idKlasy) {
  try {
    const stan = JSON.parse(localStorage.getItem(kluczZapisu(idKlasy)));
    if (stan?.wersja === 1) przeniesZWersji1(stan);
    if (stan?.wersja === 2) przeniesZWersji2(stan);
    return stan?.wersja === 3 && stan.postac?.klasa === idKlasy && stan.wyprawa?.etap ? stan : null;
  } catch {
    return null;
  }
}

function usunStan(idKlasy) {
  try { localStorage.removeItem(kluczZapisu(idKlasy)); } catch { /* nie ma czego usuwać */ }
}
