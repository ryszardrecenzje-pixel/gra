// Zakładanie i zdejmowanie sprzętu oraz plecak. Rzemiosło jest w warsztat.js.
// Przedmiot w grze to { typ, stopien, jakosc, premie, efekty }, a po ulepszeniu także zestaw, runy i hart, a jego opis jest w SPRZET.

const wzorPrzedmiotu = (przedmiot) => SPRZET[postac.klasa][przedmiot.typ];
const plecakPelny = () => postac.plecak.length >= miejscaWPlecaku();
// Bohatera dnia (wyzwanie.js) też nie wolno zmieniać, żeby był taki sam dla wszystkich.
const wWalce = () => zajete || wyprawa.etap === "walka" || Boolean(odlozonaGra);

function premiaSprzetu(statystyka) {
  return Object.values(postac.ekwipunek).reduce((suma, p) => suma + ((p && premieRazem(p)[statystyka]) || 0), 0);
}

// Specjalne efekty sprzętu, na przykład wampiryzm.
function premiaEfektow(rodzaj) {
  return Object.values(postac.ekwipunek).reduce((suma, p) => suma + (p ? efektRazem(p, rodzaj) : 0), 0);
}

// Podstawowe premie rosną z rangą, a jakość dokłada losowe statystyki i efekty.
// nacisk: statystyka, która dostanie pierwszą losową premię.
function stworzPrzedmiot(typ, stopien, jakosc, nacisk = "") {
  const { mnoznik, dodatki, efekty: ileEfektow } = JAKOSCI[jakosc];
  const wzrost = 1 + (stopien - 1) * ZASADY.przyrostPremii;
  const premie = {}, efekty = {};
  for (const [id, ile] of Object.entries(SPRZET[postac.klasa][typ].premie)) {
    premie[id] = ile < 0 ? Math.round(ile * wzrost) : Math.max(1, Math.round(ile * wzrost * mnoznik));
  }
  const p = { typ, stopien, jakosc, premie, efekty };
  dodajLosowe(p, dodatki, ileEfektow, nacisk);
  return p;
}

function dodajLosowe({ stopien, premie, efekty }, dodatki, ileEfektow, nacisk) {
  const wzrost = 1 + (stopien - 1) * ZASADY.przyrostPremii;
  for (let i = 0; i < dodatki; i++) {
    const id = (i === 0 && nacisk) || losowy(Object.keys(OPISY_STATYSTYK));
    premie[id] = (premie[id] || 0) + Math.max(1, Math.round(wzrost * ZASADY.silaDodatku));
  }
  for (let i = 0; i < ileEfektow; i++) {
    const id = losowy(Object.keys(EFEKTY).filter((e) => !(e in efekty)));
    efekty[id] = EFEKTY[id].wartosc;
  }
  for (const id of Object.keys(premie)) if (!premie[id]) delete premie[id];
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
  const ranga = wyprawa.arena || wyprawa.otchlan ? Math.min(wyprawa.ranga, stopienRzemiosla() + (wyprawa.otchlan ? Math.floor(postac.rekordOtchlani / 5) : 0)) : wyprawa.ranga + rozmiar().ranga;
  const p = stworzPrzedmiot(losowyTyp(), ranga, losujJakosc(najmniej));
  if (!["zwykly", "solidny"].includes(p.jakosc)) p.zestaw = wyprawa.arena || wyprawa.otchlan ? losowy(otwarteLochy()) : wyprawa.loch;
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

const tytulPrzedmiotu = (p) => ({ legendarny: "★ ", mityczny: "✹ " }[p.jakosc] || "") + wzorPrzedmiotu(p).nazwa + (p.hart ? ` +${p.hart}` : "");
const opisPremii = (premie) => Object.entries(premie)
  .map(([id, ile]) => `${OPISY_STATYSTYK[id].nazwa} ${ile > 0 ? "+" : "−"}${Math.abs(ile)}`).join(", ");
const opisEfektow = (p) => Object.entries(p.efekty || {})
  .map(([id, ile]) => `✦ ${EFEKTY[id].nazwa}: ${EFEKTY[id].opis} +${procent(ile)}`).join(", ");

// Co się zmieni po założeniu przedmiotu zamiast obecnego.
function porownanie(p) {
  const obecny = postac.ekwipunek[wzorPrzedmiotu(p).miejsce];
  if (!obecny) return "";
  const roznice = {}, nowe = premieRazem(p), stare = premieRazem(obecny);
  for (const id of Object.keys(OPISY_STATYSTYK)) {
    const ile = (nowe[id] || 0) - (stare[id] || 0);
    if (ile) roznice[id] = ile;
  }
  return "Po zamianie: " + (Object.keys(roznice).length ? opisPremii(roznice) : "bez zmian w statystykach");
}

// Ile razy silniejsza będzie postać w tym przedmiocie niż teraz. Liczy też efekty, których nie widać w statystykach.
const ocenaZeSprzetem = () => ocenaPostaci() * (1 + premia("wampiryzm") * 2 + premia("zatrucie") + premia("kolce") * 0.3 + premia("leczenieProc") + premia("kontra") * 0.2);
function ocenaZamiany(p) {
  const { miejsce } = wzorPrzedmiotu(p), obecny = postac.ekwipunek[miejsce], teraz = ocenaZeSprzetem();
  postac.ekwipunek[miejsce] = p;
  const potem = ocenaZeSprzetem();
  if (obecny) postac.ekwipunek[miejsce] = obecny; else delete postac.ekwipunek[miejsce];
  return potem / teraz - 1;
}
const PROG_LEPSZEGO = 0.005; // mniejszej różnicy nie widać w grze

function znakZamiany(p) {
  const zysk = ocenaZamiany(p), ile = `${(Math.abs(zysk) * 100).toFixed(1).replace(".", ",")}%`;
  return zysk > PROG_LEPSZEGO ? napis("span", `▲ Lepszy o ${ile}`, "lepszy") : zysk < -PROG_LEPSZEGO ? napis("span", `▼ Słabszy o ${ile}`, "gorszy") : napis("span", "= Podobny", "przygaszony");
}

// Zakłada wszystko, co wzmacnia postać. Powtarza, bo części zestawów wpływają na siebie nawzajem.
function zalozNajlepsze() {
  if (wWalce()) return;
  let ile = 0;
  for (let proba = 0; proba < 3; proba++) for (const miejsce of Object.keys(MIEJSCA)) {
    const kandydaci = postac.plecak.map((p, i) => [ocenaZamiany(p), i]).filter(([zysk, i]) => zysk > PROG_LEPSZEGO && wzorPrzedmiotu(postac.plecak[i]).miejsce === miejsce);
    if (!kandydaci.length) continue;
    const [, numer] = kandydaci.reduce((a, b) => (b[0] > a[0] ? b : a)), poprzedni = postac.ekwipunek[miejsce];
    postac.ekwipunek[miejsce] = postac.plecak[numer];
    postac.plecak.splice(numer, 1, ...(poprzedni ? [poprzedni] : []));
    ile++;
  }
  zapisz(ile ? `Zakładasz najlepszy sprzęt. Zmiany: ${ile}.` : "Masz już na sobie najlepszy sprzęt.");
  poZmianieSprzetu();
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
  if (!odlozonaGra) sprawdzOsiagniecia();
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

// Rozebrany przedmiot oddaje połowę podstawowych materiałów, a lepszy także esencję.
function odzysk(przedmiot) {
  return Object.fromEntries([...Object.entries(wzorPrzedmiotu(przedmiot).koszt)
    .map(([id, ile]) => [id, Math.floor(ile / 2)]), ["esencja", JAKOSCI[przedmiot.jakosc].esencja]].filter(([, ile]) => ile > 0));
}

function rozbierz(numer) {
  if (wWalce() || postac.plecak[numer].blokada) return;
  const [przedmiot] = postac.plecak.splice(numer, 1);
  zapisz(`Rozbierasz: ${wzorPrzedmiotu(przedmiot).nazwa}.`);
  wyjmijRuny(przedmiot);
  zdobadzWprawe(1 + KOLEJNOSC_JAKOSCI.indexOf(przedmiot.jakosc));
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
  zwykle.forEach(wyjmijRuny);
  zdobadzWprawe(zwykle.length);
  dodajMaterialy(razem);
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
  // wiersz: tekst albo gotowy element
  tekst.append(napis("strong", tytul), ...wiersze.filter(Boolean).map((w) => (typeof w === "string" ? napis("span", w) : w)));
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
  najlepsze: (a, b) => ocenaZamiany(b[0]) - ocenaZamiany(a[0]),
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
    return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), [`${nazwaMiejsca}, ${JAKOSCI[p.jakosc].nazwa.toLowerCase()}, ranga ${p.stopien}`, opisPremii(premieRazem(p)), opisEfektow(p), opisGniazd(p), opisZestawu(p)], [
      przyciskSprzetu("Zdejmij", "Zdejmij: " + nazwa, "zdejmij-" + miejsce, () => zdejmij(miejsce), wWalce() || plecakPelny()),
    ], "zalozony j-" + p.jakosc);
  }));

  rysujZestawy();
  element("plecak-tytul").textContent = `Plecak (${postac.plecak.length} / ${miejscaWPlecaku()})`;
  element("plecak").replaceChildren(...ulozonyPlecak().map(([p, i]) => {
    const { nazwa, miejsce } = wzorPrzedmiotu(p);
    return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), [znakZamiany(p), `${MIEJSCA[miejsce]}, ${JAKOSCI[p.jakosc].nazwa.toLowerCase()}, ranga ${p.stopien}`, opisPremii(premieRazem(p)), opisEfektow(p), opisGniazd(p), opisZestawu(p), porownanie(p)], [
      przyciskSprzetu("Załóż", "Załóż: " + nazwa, "zaloz-" + i, () => zaloz(i), wWalce()),
      przyciskSprzetu("Rozbierz", `Rozbierz: ${nazwa}. Odzyskasz: ${opisMaterialow(odzysk(p))}`, "rozbierz-" + i, () => rozbierz(i), wWalce() || p.blokada),
      przyciskSprzetu(p.blokada ? "🔒" : "🔓", (p.blokada ? "Odblokuj: " : "Zablokuj przed rozebraniem: ") + nazwa, "blokada-" + i, () => przelaczBlokade(i), false),
      ...(wyprawa.etap === "miasto" ? [przyciskSprzetu(`Sprzedaj · ${cenaSprzedazy(p)} 🪙`, "Sprzedaj: " + nazwa, "sprzedaj-" + i, () => sprzedaj(i), zajete || p.blokada)] : []),
    ], "j-" + p.jakosc);
  }));
  const lepsze = wWalce() ? 0 : new Set(postac.plecak.filter((p) => ocenaZamiany(p) > PROG_LEPSZEGO).map((p) => wzorPrzedmiotu(p).miejsce)).size;
  ustawLicznik("ekwipunek", lepsze);
  element("zaloz-najlepsze").disabled = !lepsze;
  element("rozbierz-zwykle").disabled = wWalce() || !postac.plecak.some(doRozebrania);
  element("plecak-pusty").hidden = postac.plecak.length > 0;
}

function przygotujPlecak() {
  element("filtr").append(...Object.entries(MIEJSCA).map(([id, nazwa]) => new Option(nazwa, id)));
  element("filtr").onchange = element("sortowanie").onchange = rysuj;
  element("rozbierz-zwykle").onclick = rozbierzZwykle;
  element("zaloz-najlepsze").onclick = zalozNajlepsze;
}

