// Zapis gry w pamięci przeglądarki (localStorage), osobny dla każdej klasy.

// Klucz ma dawną nazwę gry. Nie zmieniaj go, bo gracze stracą zapisy.
const kluczZapisu = (idKlasy) => "zapomniana-krypta-" + idKlasy;

const tekstStanu = (postac, wyprawa) => JSON.stringify({ wersja: 7, postac, wyprawa });

function zapiszStan(postac, wyprawa) {
  try {
    localStorage.setItem(kluczZapisu(postac.klasa), tekstStanu(postac, wyprawa));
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

// Pola dodane razem z miastem, areną i osiągnięciami.
const NOWA_POSTAC_W_MIESCIE = () => ({ sklep: null, zapas: 0, posilek: false, druzyna: [], towarzysze: {}, rekordAreny: 0, osiagniecia: {}, wyczyny: {}, tytul: null, zlecenia: [], punktyNaPoziom: 1, rozmiary: {}, wybranyRozmiar: 0, rekordOtchlani: 0, reputacja: 0, decyzje: {}, oboz: {}, obieg: 0, znamiona: [],
  specjalizacja: [], szlify: {}, koszmar: 0, wybranyKoszmar: 0, koszmary: {}, tytani: {}, relikwie: [], tropy: 0, talenty: {}, mistrzostwo: {}, bieglosci: {},
  warsztat: { poziom: 1, doswiadczenie: 0 }, runy: {}, bomby: {}, eliksiry: [], szkielet: {} });

// W wersji 6 nie było złota ani miasta. Starsze postacie dostają go trochę na początek.
function przeniesZWersji6(stan) {
  Object.assign(stan.postac, NOWA_POSTAC_W_MIESCIE(), { zloto: ZASADY.zlotoNaStart * stan.postac.poziom });
  stan.wersja = 7;
}

// Dawniej towarzysz był jeden (pole towarzysz) i nie miał drzewka ani sprzętu.
function przeniesTowarzysza(postac) {
  if (postac.towarzysz) postac.druzyna = [postac.towarzysz];
  delete postac.towarzysz;
  for (const id of Object.keys(postac.towarzysze)) postac.towarzysze[id] = { ...nowyTowarzysz(), ...postac.towarzysze[id] };
}

// Dawniej poziom dawał jeden punkt umiejętności. Starsze postacie dostają brakujące punkty.
function dolozPunkty(postac) {
  postac.punktyUmiejetnosci += (postac.poziom - 1) * (ZASADY.punktyDrzewka - postac.punktyNaPoziom);
  postac.punktyNaPoziom = ZASADY.punktyDrzewka;
}

// Zwraca poprawny, unowocześniony stan albo null.
function stanZTekstu(tekst) {
  try {
    const stan = JSON.parse(tekst);
    if (!KLASY[stan?.postac?.klasa] || !stan.wyprawa?.etap) return null;
    if (stan.wersja === 1) przeniesZWersji1(stan);
    if (stan.wersja === 2) przeniesZWersji2(stan);
    if (stan.wersja === 3) przeniesZWersji3(stan);
    if (stan.wersja === 4) przeniesZWersji4(stan);
    if (stan.wersja === 5) przeniesZWersji5(stan);
    if (stan.wersja === 6) przeniesZWersji6(stan);
    if (typeof stan.wyprawa.sluga === "number") stan.wyprawa.sluga = null; // dawniej liczba tur
    // Starsze postacie dostają poziom rzemiosła według ukończonych lochów.
    stan.postac.warsztat ||= { poziom: Math.min(8, Math.max(1, ...Object.entries(stan.postac.ukonczone).map(([id, ile]) => LOCHY[id].ranga + ile))), doswiadczenie: 0 };
    stan.postac = { ...NOWA_POSTAC_W_MIESCIE(), ...stan.postac };
    przeniesTowarzysza(stan.postac);
    dolozPunkty(stan.postac);
    return stan.wersja === 7 && poprawnaPostac(stan.postac) && LOCHY[stan.wyprawa.loch] ? stan : null;
  } catch {
    return null;
  }
}

// Kod mógł zostać ucięty albo zmieniony ręcznie, więc sprawdzamy najważniejsze pola.
function poprawnaPostac(postac) {
  const liczby = [postac.poziom, postac.doswiadczenie, postac.punkty, postac.punktyUmiejetnosci, postac.zycie, postac.zloto, postac.warsztat.poziom, postac.warsztat.doswiadczenie, postac.reputacja, postac.obieg, ...Object.values(postac.oboz), ...Object.values(postac.statystyki)];
  const sprzet = [...postac.plecak, ...Object.values(postac.ekwipunek), ...Object.values(postac.towarzysze).flatMap((t) => Object.values(t.sprzet))];
  return liczby.every(Number.isFinite)
    && Object.keys(KLASY[postac.klasa].statystyki).every((id) => id in postac.statystyki)
    && postac.specjalizacja.every((i) => SPECJALIZACJE[postac.klasa].drogi[i]) && Object.keys(postac.mistrzostwo).every((i) => SPECJALIZACJE[postac.klasa].drogi[i])
    && postac.druzyna.length <= DRUZYNA.maks && postac.druzyna.every((id) => postac.towarzysze[id])
    && Object.entries(postac.towarzysze).every(([id, t]) => TOWARZYSZE[id] && Number.isFinite(t.poziom) && Object.keys(t.rozwoj).every((u) => TOWARZYSZE[id].rozwoj[u]))
    && Object.keys(postac.oboz).every((id) => BUDYNKI_OBOZU[id]) && postac.znamiona.every((id) => ZNAMIONA[id])
    && Object.keys(postac.talenty).every((id) => TALENTY[id])
    && Object.values(postac.szlify).every((s) => Number.isFinite(s.poziom) && (!s.odmiana || ODMIANY[s.odmiana]))
    && [postac.wybranyRozmiar, postac.punktyNaPoziom, ...Object.values(postac.rozmiary)].every(Number.isFinite) && Object.keys(postac.rozmiary).every((id) => LOCHY[id])
    && [postac.koszmar, postac.wybranyKoszmar, postac.tropy, ...Object.values(postac.tytani)].every(Number.isFinite) && postac.relikwie.every((id) => TYTANI[id])
    && [postac.talenty, postac.mistrzostwo, postac.bieglosci].every((x) => Object.values(x).every(Number.isFinite))
    && Object.keys(postac.szkielet).every((id) => CZESCI_SZKIELETU[id]) && Object.values(postac.szkielet).every(Number.isFinite)
    && Object.keys(postac.runy).every((id) => RUNY[id]) && postac.eliksiry.every((id) => ELIKSIRY[id])
    && sprzet.every((p) => (p.runy || []).every((id) => RUNY[id]) && SPRZET[postac.klasa][p.typ] && JAKOSCI[p.jakosc] && p.premie);
}

function odczytajStan(idKlasy) {
  try {
    const stan = stanZTekstu(localStorage.getItem(kluczZapisu(idKlasy)));
    return stan?.postac.klasa === idKlasy ? stan : null;
  } catch {
    return null;
  }
}

// ---------- Kod do przeniesienia zapisu ----------

const POCZATEK_KODU = "RPG1:";

function kodZapisu(postac, wyprawa) {
  const bajty = new TextEncoder().encode(tekstStanu(postac, wyprawa));
  return POCZATEK_KODU + btoa(Array.from(bajty, (b) => String.fromCharCode(b)).join(""));
}

function stanZKodu(kod) {
  const czysty = kod.replace(/\s/g, "");
  if (!czysty.startsWith(POCZATEK_KODU)) return null;
  try {
    const znaki = atob(czysty.slice(POCZATEK_KODU.length));
    return stanZTekstu(new TextDecoder().decode(Uint8Array.from(znaki, (z) => z.charCodeAt(0))));
  } catch {
    return null;
  }
}

// ---------- Ustawienia wspólne dla wszystkich postaci ----------

function odczytajUstawienia() {
  try { return JSON.parse(localStorage.getItem("rpg-ustawienia")) || {}; } catch { return {}; }
}

function zapiszUstawienia(ustawienia) {
  try { localStorage.setItem("rpg-ustawienia", JSON.stringify(ustawienia)); } catch { /* zadziałają do zamknięcia strony */ }
}

function usunStan(idKlasy) {
  try { localStorage.removeItem(kluczZapisu(idKlasy)); } catch { /* nie ma czego usuwać */ }
}
