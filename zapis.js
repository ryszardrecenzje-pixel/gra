// Zapis gry w pamięci przeglądarki (localStorage), osobny dla każdej klasy.

const kluczZapisu = (idKlasy) => "zapomniana-krypta-" + idKlasy;

function zapiszStan(postac, wyprawa) {
  try {
    localStorage.setItem(kluczZapisu(postac.klasa), JSON.stringify({ wersja: 1, postac, wyprawa }));
    return true;
  } catch {
    return false; // np. przeglądarka blokuje zapisywanie danych
  }
}

function odczytajStan(idKlasy) {
  try {
    const stan = JSON.parse(localStorage.getItem(kluczZapisu(idKlasy)));
    return stan?.wersja === 1 && stan.postac?.klasa === idKlasy && stan.wyprawa?.etap ? stan : null;
  } catch {
    return null;
  }
}

function usunStan(idKlasy) {
  try { localStorage.removeItem(kluczZapisu(idKlasy)); } catch { /* nie ma czego usuwać */ }
}
