// Zakładanie i zdejmowanie sprzętu, plecak oraz rzemiosło.
// Przedmiot w grze to { typ, stopien, jakosc, premie, efekty }, a jego opis jest w SPRZET.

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

// Podstawowe premie rosną z rangą, a jakość dokłada losowe statystyki i efekty.
function stworzPrzedmiot(typ, stopien, jakosc) {
  const { mnoznik, dodatki, efekty: ileEfektow } = JAKOSCI[jakosc];
  const wzrost = 1 + (stopien - 1) * ZASADY.przyrostPremii;
  const premie = {}, efekty = {};
  for (const [id, ile] of Object.entries(SPRZET[postac.klasa][typ].premie)) {
    premie[id] = ile < 0 ? Math.round(ile * wzrost) : Math.max(1, Math.round(ile * wzrost * mnoznik));
  }
  for (let i = 0; i < dodatki; i++) {
    const id = losowy(Object.keys(OPISY_STATYSTYK));
    premie[id] = (premie[id] || 0) + Math.max(1, Math.round(wzrost * ZASADY.silaDodatku));
  }
  for (let i = 0; i < ileEfektow; i++) {
    const id = losowy(Object.keys(EFEKTY).filter((e) => !(e in efekty)));
    efekty[id] = EFEKTY[id].wartosc;
  }
  for (const id of Object.keys(premie)) if (!premie[id]) delete premie[id];
  return { typ, stopien, jakosc, premie, efekty };
}

const losowy = (lista) => lista[losuj(0, lista.length - 1)];
const losowyTyp = () => losowy(Object.keys(SPRZET[postac.klasa]));

const szczescie = () => 1 + premia("zdobycz") * 2 + statystyka("charyzma") * ZASADY.szczescieZaCharyzme;

// najmniej: najsłabsza możliwa jakość. Zdobycz i charyzma przesuwają losowanie ku lepszym.
function losujJakosc(najmniej = "zwykly") {
  const mozliwe = KOLEJNOSC_JAKOSCI.slice(KOLEJNOSC_JAKOSCI.indexOf(najmniej));
  const wagi = mozliwe.map((j, i) => JAKOSCI[j].waga * (i ? szczescie() : 1));
  let los = Math.random() * wagi.reduce((a, b) => a + b, 0);
  return mozliwe[Math.max(0, wagi.findIndex((w) => (los -= w) < 0))];
}

function losowyLup(najmniej) {
  // Na arenie łupy nie są lepsze niż to, na co pozwalają ukończone lochy.
  // W Otchłani limit rośnie powoli razem z rekordem.
  const ranga = wyprawa.arena || wyprawa.otchlan ? Math.min(wyprawa.ranga, stopienRzemiosla() + (wyprawa.otchlan ? Math.floor(postac.rekordOtchlani / 5) : 0)) : wyprawa.ranga;
  const p = stworzPrzedmiot(losowyTyp(), ranga, losujJakosc(najmniej));
  if (!["zwykly", "solidny"].includes(p.jakosc)) p.zestaw = wyprawa.arena || wyprawa.otchlan ? losowy(Object.keys(ZESTAWY)) : wyprawa.loch;
  return p;
}

// Progi zestawów, które są teraz aktywne.
const aktywneProgi = () => Object.entries(czesciZestawu()).flatMap(([id, ile]) =>
  Object.entries(ZESTAWY[id].progi).filter(([prog]) => ile >= prog).map(([, p]) => p));
const premiaZestawow = (rodzaj) => aktywneProgi().reduce((suma, p) => suma + (p.premie[rodzaj] || 0), 0);
const opisZestawu = (p) => (p.zestaw ? `◈ ${ZESTAWY[p.zestaw].nazwa}` : "");

function rysujZestawy() {
  element("zestawy").replaceChildren(...Object.entries(czesciZestawu()).map(([id, ile]) => {
    const wiersz = napis("li", "");
    wiersz.append(napis("strong", `◈ ${ZESTAWY[id].nazwa}: ${ile} cz.`), ...Object.entries(ZESTAWY[id].progi)
      .map(([prog, { opis }]) => napis("span", `${ile >= prog ? "✔" : "○"} ${prog} części: ${opis}`, ile >= prog ? "aktywny" : "przygaszony")));
    return wiersz;
  }));
}


// Dodaje przedmiot do plecaka, a gdy brakuje miejsca, rozbiera go na materiały.
function znajdzPrzedmiot(przedmiot, zawszeZachowaj = false) {
  zapisz(`${JAKOSCI[przedmiot.jakosc].nazwa} przedmiot: ${wzorPrzedmiotu(przedmiot).nazwa}! ${opisPremii(przedmiot.premie)}.`, "nagroda");
  if (plecakPelny() && !zawszeZachowaj) {
    zapisz("Plecak jest pełny, więc rozbierasz znalezisko.");
    dodajMaterialy(odzysk(przedmiot));
  } else {
    postac.plecak.push(przedmiot);
  }
}

const tytulPrzedmiotu = (p) => (p.jakosc === "legendarny" ? "★ " : "") + wzorPrzedmiotu(p).nazwa;
const opisPremii = (premie) => Object.entries(premie)
  .map(([id, ile]) => `${OPISY_STATYSTYK[id].nazwa} ${ile > 0 ? "+" : "−"}${Math.abs(ile)}`).join(", ");
const opisEfektow = (p) => Object.entries(p.efekty || {})
  .map(([id, ile]) => `✦ ${EFEKTY[id].nazwa}: ${EFEKTY[id].opis} +${procent(ile)}`).join(", ");

// Co się zmieni po założeniu przedmiotu zamiast obecnego.
function porownanie(p) {
  const obecny = postac.ekwipunek[wzorPrzedmiotu(p).miejsce];
  if (!obecny) return "";
  const roznice = {};
  for (const id of Object.keys(OPISY_STATYSTYK)) {
    const ile = (p.premie[id] || 0) - (obecny.premie[id] || 0);
    if (ile) roznice[id] = ile;
  }
  return "Po zamianie: " + (Object.keys(roznice).length ? opisPremii(roznice) : "bez zmian w statystykach");
}

const opisMaterialow = (lista) => Object.entries(lista)
  .map(([id, ile]) => `${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} ${ile}`).join(", ");

function dodajMaterialy(lista) {
  for (const [id, ile] of Object.entries(lista)) postac.materialy[id] = (postac.materialy[id] || 0) + ile;
  if (Object.keys(lista).length) zapisz("Materiały: " + opisMaterialow(lista) + ".", "nagroda");
}

// Zmiana sprzętu nie leczy: po zdjęciu życie najwyżej spada do nowego maksimum.
function poZmianieSprzetu() {
  postac.zycie = Math.min(postac.zycie, maksZycie());
  sprawdzOsiagniecia();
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
  if (wWalce() || postac.plecak[numer].blokada) return;
  const [przedmiot] = postac.plecak.splice(numer, 1);
  zapisz(`Rozbierasz: ${wzorPrzedmiotu(przedmiot).nazwa}.`);
  dodajMaterialy(odzysk(przedmiot));
  poZmianieSprzetu();
}

// Zablokowanego przedmiotu nie da się rozebrać przez pomyłkę.
function przelaczBlokade(numer) {
  const p = postac.plecak[numer];
  p.blokada = !p.blokada;
  rysuj();
  zapiszPostep();
}

const doRozebrania = (p) => !p.blokada && ["zwykly", "solidny"].includes(p.jakosc);

function rozbierzZwykle() {
  if (wWalce()) return;
  const zwykle = postac.plecak.filter(doRozebrania);
  if (!zwykle.length) return;
  postac.plecak = postac.plecak.filter((p) => !zwykle.includes(p));
  const razem = {};
  for (const p of zwykle) for (const [id, ile] of Object.entries(odzysk(p))) razem[id] = (razem[id] || 0) + ile;
  zapisz(`Rozbierasz przedmioty: ${zwykle.length}.`);
  dodajMaterialy(razem);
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

const jakoscRzemiosla = () => (premia("arcydzielo") ? "epicki" : "solidny");

function wytworz(typ) {
  if (blokadaRzemiosla(typ)) return;
  for (const [id, ile] of Object.entries(kosztWytworzenia(typ))) postac.materialy[id] -= ile;
  postac.plecak.push(stworzPrzedmiot(typ, stopienRzemiosla(), jakoscRzemiosla()));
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
  // ikona: znak albo narysowany obrazek
  const ikonka = napis("div", "", "przedmiot-ikona");
  ikonka.append(ikona);
  ikonka.setAttribute("aria-hidden", "true");
  karta.append(ikonka, tekst);
  if (przyciski.length) {
    const rzad = napis("div", "", "przedmiot-akcje");
    rzad.append(...przyciski);
    karta.append(rzad);
  }
  return karta;
}

const SORTOWANIE = {
  nowe: (a, b) => b[1] - a[1],
  jakosc: (a, b) => KOLEJNOSC_JAKOSCI.indexOf(b[0].jakosc) - KOLEJNOSC_JAKOSCI.indexOf(a[0].jakosc) || b[0].stopien - a[0].stopien,
  ranga: (a, b) => b[0].stopien - a[0].stopien,
  miejsce: (a, b) => Object.keys(MIEJSCA).indexOf(wzorPrzedmiotu(a[0]).miejsce) - Object.keys(MIEJSCA).indexOf(wzorPrzedmiotu(b[0]).miejsce),
};

// Pary [przedmiot, numer w plecaku] po filtrze i sortowaniu. Kolejność w samym plecaku się nie zmienia.
function ulozonyPlecak() {
  const miejsce = element("filtr").value;
  return postac.plecak.map((p, i) => [p, i])
    .filter(([p]) => !miejsce || wzorPrzedmiotu(p).miejsce === miejsce)
    .sort(SORTOWANIE[element("sortowanie").value]);
}

const ikonaPrzedmiotu = (p) => ikonaSprzetu(p.typ, wzorPrzedmiotu(p).miejsce, p.jakosc);

function rysujEkwipunek() {
  element("uwaga-sprzet").hidden = wyprawa.etap !== "walka";
  element("zalozone").replaceChildren(...Object.entries(MIEJSCA).map(([miejsce, nazwaMiejsca]) => {
    const p = postac.ekwipunek[miejsce];
    if (!p) return kartaPrzedmiotu("➖", nazwaMiejsca, ["Puste miejsce"], [], "puste");
    const { nazwa } = wzorPrzedmiotu(p);
    return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), [`${nazwaMiejsca}, ${JAKOSCI[p.jakosc].nazwa.toLowerCase()}, ranga ${p.stopien}`, opisPremii(p.premie), opisEfektow(p), opisZestawu(p)], [
      przyciskSprzetu("Zdejmij", "Zdejmij: " + nazwa, "zdejmij-" + miejsce, () => zdejmij(miejsce), wWalce() || plecakPelny()),
    ], "zalozony j-" + p.jakosc);
  }));

  rysujZestawy();
  element("plecak-tytul").textContent = `Plecak (${postac.plecak.length} / ${ZASADY.miejscaWPlecaku})`;
  element("plecak").replaceChildren(...ulozonyPlecak().map(([p, i]) => {
    const { nazwa, miejsce } = wzorPrzedmiotu(p);
    return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), [`${MIEJSCA[miejsce]}, ${JAKOSCI[p.jakosc].nazwa.toLowerCase()}, ranga ${p.stopien}`, opisPremii(p.premie), opisEfektow(p), opisZestawu(p), porownanie(p)], [
      przyciskSprzetu("Załóż", "Załóż: " + nazwa, "zaloz-" + i, () => zaloz(i), wWalce()),
      przyciskSprzetu("Rozbierz", `Rozbierz: ${nazwa}. Odzyskasz: ${opisMaterialow(odzysk(p))}`, "rozbierz-" + i, () => rozbierz(i), wWalce() || p.blokada),
      przyciskSprzetu(p.blokada ? "🔒" : "🔓", (p.blokada ? "Odblokuj: " : "Zablokuj przed rozebraniem: ") + nazwa, "blokada-" + i, () => przelaczBlokade(i), false),
      ...(wyprawa.etap === "miasto" ? [przyciskSprzetu(`Sprzedaj · ${cenaSprzedazy(p)} 🪙`, "Sprzedaj: " + nazwa, "sprzedaj-" + i, () => sprzedaj(i), zajete || p.blokada)] : []),
    ], "j-" + p.jakosc);
  }));
  element("rozbierz-zwykle").disabled = wWalce() || !postac.plecak.some(doRozebrania);
  element("plecak-pusty").hidden = postac.plecak.length > 0;
}

let wybraneMiejsce = "glowa";

function rysujRzemioslo() {
  element("miejsca-przepisow").replaceChildren(...Object.entries(MIEJSCA).map(([id, nazwa]) => {
    const b = przycisk(nazwa, () => { wybraneMiejsce = id; rysuj(); });
    b.setAttribute("aria-pressed", id === wybraneMiejsce);
    b.dataset.klucz = "miejsce-" + id;
    return b;
  }));

  element("materialy").replaceChildren(...Object.entries(MATERIALY).map(([id, m]) => {
    const pole = napis("span", "");
    pole.append(ikonaMaterialu(id), `${m.nazwa}: ${postac.materialy[id] || 0}`);
    return pole;
  }));
  element("przepisy").replaceChildren(...Object.entries(SPRZET[postac.klasa])
    .filter(([, wzor]) => wzor.miejsce === wybraneMiejsce).map(([typ, wzor]) => {
    const blokada = blokadaRzemiosla(typ);
    const wzrost = 1 + (stopienRzemiosla() - 1) * ZASADY.przyrostPremii;
    const { mnoznik, nazwa: jakosc, dodatki, efekty } = JAKOSCI[jakoscRzemiosla()];
    const premie = Object.fromEntries(Object.entries(wzor.premie)
      .map(([id, ile]) => [id, ile < 0 ? Math.round(ile * wzrost) : Math.max(1, Math.round(ile * wzrost * mnoznik))]));
    return kartaPrzedmiotu(ikonaSprzetu(typ, wzor.miejsce, jakoscRzemiosla()), wzor.nazwa, [
      `${MIEJSCA[wzor.miejsce]}, ${jakosc.toLowerCase()}, ranga ${stopienRzemiosla()}`,
      `${opisPremii(premie)} i losowe premie: ${dodatki}${efekty ? `, efekty: ${efekty}` : ""}`,
      "Koszt: " + opisMaterialow(kosztWytworzenia(typ)), blokada,
    ], [przyciskSprzetu("Wytwórz", "Wytwórz: " + wzor.nazwa, "wytworz-" + typ, () => wytworz(typ), Boolean(blokada))],
    blokada ? "" : "zalozony");
  }));
}

function przygotujPlecak() {
  element("filtr").append(...Object.entries(MIEJSCA).map(([id, nazwa]) => new Option(nazwa, id)));
  element("filtr").onchange = element("sortowanie").onchange = rysuj;
  element("rozbierz-zwykle").onclick = rozbierzZwykle;
}

function pokazZakladke(nazwa) {
  document.querySelectorAll("#zakladki button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.zakladka === nazwa));
  document.querySelectorAll(".zakladka").forEach((z) => { z.hidden = z.id !== "zakladka-" + nazwa; });
}
