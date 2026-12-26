// Zakładanie i zdejmowanie sprzętu, plecak oraz rzemiosło.
// Przedmiot w grze to { typ, stopien, premie }, a jego opis jest w SPRZET.

const wzorPrzedmiotu = (przedmiot) => SPRZET[postac.klasa][przedmiot.typ];
const plecakPelny = () => postac.plecak.length >= ZASADY.miejscaWPlecaku;
const wWalce = () => zajete || wyprawa.etap === "walka";

function premiaSprzetu(statystyka) {
  return Object.values(postac.ekwipunek).reduce((suma, p) => suma + (p?.premie[statystyka] || 0), 0);
}

// Specjalne efekty sprzętu, na przykład wampiryzm.
function premiaEfektow(rodzaj) {
  return Object.values(postac.ekwipunek).reduce((suma, p) => suma + (p?.efekty?.[rodzaj] || 0), 0);
}

function stworzPrzedmiot(typ, stopien, dodatek) {
  const premie = {};
  for (const [id, ile] of Object.entries(SPRZET[postac.klasa][typ].premie)) {
    premie[id] = ile + dodatek + Math.floor((stopien - 1) * ile * ZASADY.przyrostPremii);
  }
  return { typ, stopien, premie };
}

const tytulPrzedmiotu = (p) => (p.legendarny ? "★ " : "") + wzorPrzedmiotu(p).nazwa;
const opisPremii = (premie) => Object.entries(premie)
  .map(([id, ile]) => `${OPISY_STATYSTYK[id].nazwa} +${ile}`).join(", ");
const opisMaterialow = (lista) => Object.entries(lista)
  .map(([id, ile]) => `${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} ${ile}`).join(", ");

function dodajMaterialy(lista) {
  for (const [id, ile] of Object.entries(lista)) postac.materialy[id] = (postac.materialy[id] || 0) + ile;
  if (Object.keys(lista).length) zapisz("Materiały: " + opisMaterialow(lista) + ".", "nagroda");
}

// Zmiana sprzętu nie leczy: po zdjęciu życie najwyżej spada do nowego maksimum.
function poZmianieSprzetu() {
  postac.zycie = Math.min(postac.zycie, maksZycie());
  rysuj();
  zapiszPostep();
}

function zaloz(numer) {
  if (wWalce()) return;
  const [przedmiot] = postac.plecak.splice(numer, 1);
  const { miejsce, nazwa } = wzorPrzedmiotu(przedmiot);
  const poprzedni = postac.ekwipunek[miejsce];
  if (poprzedni) postac.plecak.splice(numer, 0, poprzedni);
  postac.ekwipunek[miejsce] = przedmiot;
  zapisz(`Zakładasz: ${nazwa}.`);
  poZmianieSprzetu();
}

function zdejmij(miejsce) {
  if (wWalce() || plecakPelny() || !postac.ekwipunek[miejsce]) return;
  const przedmiot = postac.ekwipunek[miejsce];
  delete postac.ekwipunek[miejsce];
  postac.plecak.push(przedmiot);
  zapisz(`Zdejmujesz: ${wzorPrzedmiotu(przedmiot).nazwa}.`);
  poZmianieSprzetu();
}

// Rozebrany przedmiot oddaje połowę podstawowych materiałów.
function odzysk(przedmiot) {
  return Object.fromEntries(Object.entries(wzorPrzedmiotu(przedmiot).koszt)
    .map(([id, ile]) => [id, Math.floor(ile / 2)]).filter(([, ile]) => ile > 0));
}

function rozbierz(numer) {
  if (wWalce()) return;
  const [przedmiot] = postac.plecak.splice(numer, 1);
  zapisz(`Rozbierasz: ${wzorPrzedmiotu(przedmiot).nazwa}.`);
  dodajMaterialy(odzysk(przedmiot));
  poZmianieSprzetu();
}

// ---------- Rzemiosło ----------

// Im trudniejszy loch masz za sobą, tym lepszy sprzęt umiesz wytworzyć.
const stopienRzemiosla = () => Math.max(1, ...Object.entries(postac.ukonczone)
  .map(([id, ile]) => LOCHY[id].ranga + ile));


function kosztWytworzenia(typ) {
  const mnoznik = (1 + (stopienRzemiosla() - 1) * ZASADY.wzrostKosztu) * (1 - premia("tansze"));
  return Object.fromEntries(Object.entries(SPRZET[postac.klasa][typ].koszt)
    .map(([id, ile]) => [id, id === "serce" ? ile : Math.max(1, Math.round(ile * mnoznik))]));
}

function blokadaRzemiosla(typ) {
  const { rzemioslo } = SPRZET[postac.klasa][typ];
  const umiejetnosc = UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista).find((u) => u.premie?.rzemioslo);
  if (premia("rzemioslo") < rzemioslo) return `Wymaga: ${umiejetnosc.nazwa}, poziom ${rzemioslo}`;
  if (Object.entries(kosztWytworzenia(typ)).some(([id, ile]) => (postac.materialy[id] || 0) < ile)) return "Brakuje materiałów";
  if (plecakPelny()) return "Plecak jest pełny";
  return wWalce() ? "Dostępne po walce" : "";
}

function wytworz(typ) {
  if (blokadaRzemiosla(typ)) return;
  for (const [id, ile] of Object.entries(kosztWytworzenia(typ))) postac.materialy[id] -= ile;
  postac.plecak.push(stworzPrzedmiot(typ, stopienRzemiosla(), premia("arcydzielo")));
  zapisz(`Wytwarzasz: ${SPRZET[postac.klasa][typ].nazwa}. Szukaj w plecaku.`, "nagroda");
  poZmianieSprzetu();
}

// ---------- Rysowanie ----------

function przyciskSprzetu(tekst, etykieta, klucz, dzialanie, wylaczony) {
  const b = przycisk(tekst, dzialanie, wylaczony);
  b.dataset.klucz = klucz;
  b.setAttribute("aria-label", etykieta);
  return b;
}

function kartaPrzedmiotu(ikona, tytul, wiersze, przyciski, nazwaKlasy = "") {
  const karta = napis("li", "", "przedmiot " + nazwaKlasy);
  const tekst = napis("div", "", "przedmiot-opis");
  tekst.append(napis("strong", tytul), ...wiersze.filter(Boolean).map((w) => napis("span", w)));
  const ikonka = napis("div", ikona, "przedmiot-ikona");
  ikonka.setAttribute("aria-hidden", "true");
  karta.append(ikonka, tekst);
  if (przyciski.length) {
    const rzad = napis("div", "", "przedmiot-akcje");
    rzad.append(...przyciski);
    karta.append(rzad);
  }
  return karta;
}

function rysujEkwipunek() {
  element("uwaga-sprzet").hidden = wyprawa.etap !== "walka";
  element("zalozone").replaceChildren(...Object.entries(MIEJSCA).map(([miejsce, nazwaMiejsca]) => {
    const p = postac.ekwipunek[miejsce];
    if (!p) return kartaPrzedmiotu("➖", nazwaMiejsca, ["Puste miejsce"], [], "puste");
    const { nazwa, ikona } = wzorPrzedmiotu(p);
    return kartaPrzedmiotu(ikona, tytulPrzedmiotu(p), [`${nazwaMiejsca}, jakość ${p.stopien}`, opisPremii(p.premie)], [
      przyciskSprzetu("Zdejmij", "Zdejmij: " + nazwa, "zdejmij-" + miejsce, () => zdejmij(miejsce), wWalce() || plecakPelny()),
    ], "zalozony" + (p.legendarny ? " legendarny" : ""));
  }));

  element("plecak-tytul").textContent = `Plecak (${postac.plecak.length} / ${ZASADY.miejscaWPlecaku})`;
  element("plecak").replaceChildren(...postac.plecak.map((p, i) => {
    const { nazwa, ikona, miejsce } = wzorPrzedmiotu(p);
    return kartaPrzedmiotu(ikona, tytulPrzedmiotu(p), [`${MIEJSCA[miejsce]}, jakość ${p.stopien}`, opisPremii(p.premie)], [
      przyciskSprzetu("Załóż", "Załóż: " + nazwa, "zaloz-" + i, () => zaloz(i), wWalce()),
      przyciskSprzetu("Rozbierz", `Rozbierz: ${nazwa}. Odzyskasz: ${opisMaterialow(odzysk(p))}`, "rozbierz-" + i, () => rozbierz(i), wWalce()),
    ], p.legendarny ? "legendarny" : "");
  }));
  element("plecak-pusty").hidden = postac.plecak.length > 0;
}

function rysujRzemioslo() {
  element("materialy").textContent = Object.entries(MATERIALY)
    .map(([id, m]) => `${m.ikona} ${m.nazwa}: ${postac.materialy[id] || 0}`).join("   ");
  element("przepisy").replaceChildren(...Object.entries(SPRZET[postac.klasa]).map(([typ, wzor]) => {
    const blokada = blokadaRzemiosla(typ);
    const { premie } = stworzPrzedmiot(typ, stopienRzemiosla(), premia("arcydzielo"));
    return kartaPrzedmiotu(wzor.ikona, wzor.nazwa, [
      `${MIEJSCA[wzor.miejsce]}, jakość ${stopienRzemiosla()}`, opisPremii(premie),
      "Koszt: " + opisMaterialow(kosztWytworzenia(typ)), blokada,
    ], [przyciskSprzetu("Wytwórz", "Wytwórz: " + wzor.nazwa, "wytworz-" + typ, () => wytworz(typ), Boolean(blokada))],
    blokada ? "" : "zalozony");
  }));
}

function pokazZakladke(nazwa) {
  document.querySelectorAll("#zakladki button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.zakladka === nazwa));
  document.querySelectorAll(".zakladka").forEach((z) => { z.hidden = z.id !== "zakladka-" + nazwa; });
}
