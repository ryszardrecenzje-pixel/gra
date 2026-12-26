// Zasady gry i rysowanie ekranu. Liczby są w dane.js i umiejetnosci.js, zapis w zapis.js, obrazki w postacie.js, ruch w animacje.js.

// Ta sama liczba musi być w index.html (data-wersja i ?v=). Gdy przeglądarka poda z pamięci
// starą stronę do nowych skryptów, pobieramy świeżą stronę zamiast pokazywać zepsutą grę.
const WERSJA = "24";
if (document.documentElement.dataset.wersja !== WERSJA && !location.search.includes("swieza")) {
  location.replace("?swieza=" + Date.now());
}

const element = (id) => document.getElementById(id);
const losuj = (od, doIlu) => od + Math.floor(Math.random() * (doIlu - od + 1));

let postac, wyprawa;
let zajete = false;        // true, gdy trwa animacja i przyciski mają czekać
let ostatniPrzycisk = -1;  // żeby po turze klawiatura wróciła na ten sam przycisk

const klasa = () => KLASY[postac.klasa];

// ---------- Postać ----------

const czystaPostac = (idKlasy) => ({
  klasa: idKlasy, statystyki: { ...KLASY[idKlasy].statystyki },
  poziom: 1, doswiadczenie: 0, punkty: 0, punktyUmiejetnosci: 0, umiejetnosci: {},
  zabojstwa: 0, zloto: ZASADY.zlotoNaStart, ...NOWA_POSTAC_W_MIESCIE(), punktyNaPoziom: ZASADY.punktyDrzewka, ukonczone: {}, tajne: {}, ekwipunek: {}, plecak: [], materialy: {},
});

function nowaPostac(idKlasy) {
  postac = czystaPostac(idKlasy);
  postac.zycie = maksZycie();
  wyprawa = { etap: "obóz", loch: "krypta" };
  return rozpocznij("Rozkładasz mapę. Od którego lochu zaczniesz?");
}

function wczytajPostac(stan) {
  ({ postac, wyprawa } = stan);
  return rozpocznij("Wczytano zapisaną grę.");
}

function rozpocznij(powitanie) {
  element("dziennik").replaceChildren();
  zapisz(powitanie);
  element("sluga").hidden = true;
  autoWyprawa = null;
  odlozonaGra = null;
  raportWyprawy = "";
  pokazEkran(true);
  return wykonaj(pokazKomnate, -1);
}

// Cios specjalny klasy po doliczeniu umiejętności.
function ciosSpecjalny() {
  const { cios } = klasa();
  return oszlifuj({
    ...cios, id: "klasowy",
    mnoznik: cios.mnoznik + premia("mnoznikCiosu"),
    uderzenia: cios.uderzenia + premia("uderzenia"),
    odepchniecie: cios.odepchniecie + premia("odepchniecie"),
    odnowienie: cios.odnowienie + premia("odnowienie"),
  });
}

const progPoziomu = () => postac.poziom * ZASADY.doswiadczenieNaPoziom;

// Ile punktów naraz wydaje jedno kliknięcie (statystyki i mistrzostwo).
const KROKI = [1, 5, 10, 50, "maks"];
const ileNaraz = (dostepne) => (ustawienia.krok === "maks" ? dostepne : Math.min(dostepne, KROKI.includes(ustawienia.krok) ? ustawienia.krok : 1));

function rysujKroki() {
  for (const pole of document.querySelectorAll(".kroki")) {
    pole.replaceChildren(napis("span", "Naraz:"), ...KROKI.map((ile) => {
      const b = przyciskSprzetu(ile === "maks" ? "Wszystkie" : "×" + ile, ile === "maks" ? "Wszystkie punkty naraz" : `Po ${ile} naraz`, `${pole.id}-${ile}`, () => { zmienUstawienia({ krok: ile }); rysuj(); });
      b.setAttribute("aria-pressed", ile === (ustawienia.krok || 1));
      return b;
    }));
  }
}

function wydajPunkt(id) {
  if (zajete || postac.punkty < 1) return;
  const przed = maksZycie(), ile = ileNaraz(postac.punkty);
  postac.punkty -= ile;
  postac.statystyki[id] += ile;
  postac.zycie += maksZycie() - przed;
  rysuj();
  zapiszPostep();
}

// Zwraca pusty tekst, gdy umiejętność można rozwinąć, a w przeciwnym razie powód.
function blokadaUmiejetnosci(lista, numer) {
  const umiejetnosc = lista[numer], przed = poprzednie(lista, numer);
  if (mamUmiejetnosc(umiejetnosc) >= umiejetnosc.maks) return "Rozwinięta w pełni";
  if (rywalka(lista, umiejetnosc)) return `Masz już: ${rywalka(lista, umiejetnosc).nazwa}`;
  if (umiejetnosc.poziom > postac.poziom) return `Od ${umiejetnosc.poziom}. poziomu postaci`;
  const prog = progPunktow(lista, umiejetnosc), wydane = lista.reduce((suma, u) => suma + mamUmiejetnosc(u), 0);
  if (wydane < prog) return `Wymaga punktów w tej drodze: ${wydane} / ${prog}`;
  const wymaga = Math.min(umiejetnosc.wymaga || 1, przed[0]?.maks || 1);
  if (przed.length && !przed.some((u) => mamUmiejetnosc(u) >= wymaga)) {
    return `Wymaga: ${przed.map((u) => u.nazwa).join(" albo ")}, poziom ${wymaga}`;
  }
  return postac.punktyUmiejetnosci ? "" : "Brak punktów";
}

function rozwinUmiejetnosc(lista, numer) {
  if (zajete || blokadaUmiejetnosci(lista, numer)) return;
  const przed = maksZycie(), { id } = lista[numer];
  postac.punktyUmiejetnosci--;
  postac.umiejetnosci[id] = (postac.umiejetnosci[id] || 0) + 1;
  postac.zycie += maksZycie() - przed;
  rysuj();
  zapiszPostep();
}

// W czasie wyzwania dnia zapisujemy prawdziwą postać, a nie bohatera dnia.
const prawdziwaGra = () => odlozonaGra || { postac, wyprawa };

function zapiszPostep() {
  const gra = prawdziwaGra();
  element("stan-zapisu").textContent = zapiszStan(gra.postac, gra.wyprawa)
    ? odlozonaGra ? "Wyzwanie dnia nie zapisuje się w trakcie. Twoja postać jest bezpieczna." : "Gra zapisuje się sama w tej przeglądarce."
    : "Uwaga: przeglądarka blokuje zapis gry.";
}

function opisMiejsca() {
  if (wyprawa.etap === "obóz") return "Mapa: wybierz loch";
  if (wyprawa.etap === "miasto") return "Miasto";
  if (wyprawa.wyzwanie) return `Wyzwanie dnia, komnata ${wyprawa.pokoj + 1} z ${WYZWANIE.komnaty}`;
  if (wyprawa.arena) return `Arena, fala ${wyprawa.arena.fala}. Rekord: ${postac.rekordAreny}`;
  if (wyprawa.tytan) return `Łowy: ${PRZECIWNICY[wyprawa.tytan].nazwa}`;
  if (wyprawa.otchlan) return `Otchłań, piętro ${wyprawa.pokoj + 1}. Rekord: ${postac.rekordOtchlani}${opisUtrudnien()}`;
  return `${loch().nazwa}, ${wyprawa.koszmar ? "Koszmar " + wyprawa.koszmar : "stopień " + wyprawa.stopien}, ` + (wyprawa.tajna ? "ukryta komnata" : `${rozmiar().nazwa.toLowerCase()}, komnata ${wyprawa.pokoj + 1} z ${komnaty().length}`);
}

function dodajZloto(ile) {
  postac.zloto += ile;
  if (ile > 0) zapisz(`Złoto +${ile}.`, "nagroda");
}

// Błogosławieństwa i klątwy z wydarzeń trwają do końca wyprawy.
function opisWplywu() {
  const ile = wyprawa.wplyw?.obrazenia || 0;
  return (wyprawa.wplyw?.zycieProc ? "🍲 najedzony " : "") + (wyprawa.wypite || []).map((id) => `🧪 ${ELIKSIRY[id].nazwa} `).join("") + (ile ? `${ile > 0 ? "✨" : "🥀"} obrażenia ${ile > 0 ? "+" : "−"}${procent(Math.abs(ile))}` : "");
}

function dodajDoswiadczenie(ile) {
  postac.doswiadczenie += ile;
  while (postac.doswiadczenie >= progPoziomu()) {
    postac.doswiadczenie -= progPoziomu();
    postac.poziom++;
    postac.punkty += ZASADY.punktyZaPoziom;
    postac.punktyUmiejetnosci += ZASADY.punktyDrzewka;
    postac.zycie = Math.min(maksZycie(), postac.zycie + Math.round(maksZycie() / 2));
    zapisz(`Awans na poziom ${postac.poziom}! Odzyskujesz część życia i masz punkty do rozdania.`, "nagroda");
    zagrajDzwiek("awans");
    dymek(element("bohater"), "Awans!", "krytyk");
    pokazEfekt(element("bohater"), "swiatlo");
  }
}

// ---------- Wyprawa ----------

async function wejdzDoLochu() {
  const id = wyprawa.loch, stopien = stopienLochu(id), koszmar = Math.min(postac.wybranyKoszmar, maksKoszmar());
  wyprawa = { loch: id, pokoj: -1, stopien, koszmar, rozmiar: rozmiarNaMapie(id), ranga: koszmar ? rangaKoszmaru(koszmar) : rangaLochu(id, stopien), ...zapasyNaWyprawe(),
    licznik: { mikstury: 0, bloki: 0, skrzynie: 0, zycieNaKoniec: 0 } };
  if (koszmar) dodajWplyw("zdobycz", Math.min(KOSZMAR.maksZdobycz, koszmar * KOSZMAR.zdobycz));
  postac.zycie = maksZycie();
  element("dziennik").replaceChildren();
  await nastepnyPokoj();
}

// droga: wybrane drzwi z losujDrogi. Bez niej wchodzimy do pierwszej komnaty lochu.
async function nastepnyPokoj(droga = losujDrogi()[0]) {
  if (wyprawa.pokoj >= 0) await druzynaIdzie(105);
  wyprawa.pokoj++;
  if (wyprawa.otchlan) wyprawa.ranga = rangaOtchlani(wyprawa.pokoj + 1);
  if (wyprawa.wyzwanie) wyprawa.ranga = WYZWANIE.ranga(wyprawa.pokoj);
  wyprawa.wynik = "";
  if (droga.typ === "skarb") {
    wyprawa.etap = "skarb";
    zapisz("Znajdujesz zakurzoną skrzynię.");
  } else if (droga.typ === "wydarzenie") {
    Object.assign(wyprawa, { etap: "wydarzenie", wydarzenie: droga.id, byleWydarzenia: [...(wyprawa.byleWydarzenia || []), droga.id] });
    dodajWyczyn("wydarzenia");
    zglos("wydarzenie");
    zapisz(WYDARZENIA[droga.id].nazwa + ". " + WYDARZENIA[droga.id].opis);
  } else {
    rozpocznijWalke(droga.wrogowie, ["elita", "straznik"].includes(droga.typ));
    if (droga.typ === "straznik") wyprawa.wrogowie[0].straznik = true;
  }
  if (element("ekran-gry").getBoundingClientRect().top < 0) element("ekran-gry").scrollIntoView();
  await pokazKomnate();
}

// Bohater idzie na podane miejsce, a towarzysze za nim. Przy wejściu do komnaty skad = -25.
function druzynaIdzie(dokad, skad) {
  const wejscie = skad !== undefined;
  return Promise.all([idz(element("bohater"), dokad, skad),
    ...postac.druzyna.map((id, i) => idz(poleTowarzysza(id), wejscie ? MIEJSCE_TOWARZYSZA[i] : dokad, wejscie ? skad - 12 - i * 9 : undefined))]);
}

// Ustawia pole walki według stanu wyprawy: przy wejściu do komnaty i po wczytaniu gry.
async function pokazKomnate() {
  const bohater = element("bohater");
  narysujBohatera();
  ustawRuch(bohater.querySelector("canvas"), "stoi");
  element("wrogowie").replaceChildren();
  postawTowarzyszy();
  postawSluge();
  if (wyprawa.etap === "walka") postawWrogow();
  if (wyprawa.etap === "skarb") postawSkrzynie();
  if (wyprawa.etap === "wydarzenie") postawZnak(WYDARZENIA[wyprawa.wydarzenie].ikona);
  rysuj();
  if (["skarb", "wydarzenie"].includes(wyprawa.etap)) return druzynaIdzie(34, -25);
  if (wyprawa.etap !== "walka") {
    bohater.style.left = "38%";
    POLA_TOWARZYSZY.forEach((pole, i) => { element(pole).style.left = MIEJSCE_TOWARZYSZA[i] + "%"; });
    return;
  }
  await Promise.all([druzynaIdzie(klasa().dystans ? 5 : 26, -25),
    ...zywi().map((i) => idz(polaWrogow()[i], miejsceWroga(i), 105 + i * 8))]);
}

function postawSkrzynie() {
  const pole = napis("div", "", "na-polu"), plotno = document.createElement("canvas");
  narysuj(plotno, "skrzynia");
  pole.style.left = "58%";
  pole.append(plotno);
  element("wrogowie").replaceChildren(pole);
}

// Duży znak na polu, który przedstawia wydarzenie.
function postawZnak(ikona) {
  const pole = napis("div", ikona, "na-polu znak");
  pole.style.left = "58%";
  element("wrogowie").replaceChildren(pole);
}

async function otworzSkrzynie() {
  const przedmiot = losowyLup("rzadki");
  wyprawa.licznik.skrzynie++;
  narysuj(polaWrogow()[0].querySelector("canvas"), "skrzyniaOtwarta");
  pokazEfekt(polaWrogow()[0], "swiatlo");
  zagrajDzwiek("skrzynia");
  znajdzPrzedmiot(przedmiot);
  dodajDoswiadczenie(ZASADY.doswiadczenieZaSkarb);
  dodajZloto(losuj(8, 14) * wyprawa.ranga);
  przejdzDalej();
  await dymek(polaWrogow()[0], JAKOSCI[przedmiot.jakosc].nazwa + "!", "krytyk");
}

function zostawSkrzynie() {
  zapisz("Zostawiasz skrzynię w spokoju.");
  przejdzDalej();
}

// ---------- Ekran ----------

const OPISY_DYSTANSU = ["tuż przy tobie", "1 krok od ciebie", "2 kroki od ciebie"];

const SCENY = {
  "obóz": () => [loch().nazwa + (postac.wybranyKoszmar ? `, Koszmar ${postac.wybranyKoszmar}` : stopienLochu(wyprawa.loch) > 1 ? `, stopień ${stopienLochu(wyprawa.loch)}` : ""), opisLochu()],
  "walka": () => {
    const w = wyprawa.wrogowie[wyprawa.cel];
    const stany = (w.ogluszenie ? " 💫 Ogłuszony." : "") + (w.trucizna ? ` ☠️ Trucizna: ${w.trucizna.ile} przez ${w.trucizna.tury} t.` : "")
      + (w.kruchosc ? w.kruchosc.ile > 0 ? ` 🎯 Osłabiony: +${procent(w.kruchosc.ile)} obrażeń przez ${w.kruchosc.tury} t.` : ` 🛡️ Osłona: −${procent(-w.kruchosc.ile)} obrażeń przez ${w.kruchosc.tury} t.` : "");
    const cechy = (PRZECIWNICY[w.id].zDystansu ? " Strzela z daleka." : "") + (PRZECIWNICY[w.id].ciezki && klasa().dystans ? " Nie da się go odepchnąć." : "");
    const opis = w.zamach ? "❗ Szykuje potężny cios! Użyj Obrony." : `Atak: ${w.atak.join("–")}.`;
    return [`${wyprawa.wrogowie.length > 1 ? "Cel: " : ""}${w.nazwa}, ${w.zycie} / ${w.maksZycie} życia`,
      opis + (klasa().dystans ? ` Dystans: ${OPISY_DYSTANSU[w.dystans]}.` : "") + (w.poFazie && PRZECIWNICY[w.id].faza === "szal" ? " 🔥 W szale." : "") + opisSlabosci(w.id) + cechy + opisCech(w) + opisSztuczki(w.id) + stany];
  },
  "skarb": () => ["Skrzynia", "Ciekawe, co jest w środku."],
  "wydarzenie": () => [WYDARZENIA[wyprawa.wydarzenie].nazwa, WYDARZENIA[wyprawa.wydarzenie].opis],
  "przejście": () => ["Komnata za tobą", [wyprawa.wynik, opisRozwidlenia()].filter(Boolean).join(" ")],
  "tajemne": () => ["Ukryta komnata!", "Czeka tu ktoś groźniejszy od poprzedniego bossa. Pokonany zostawia legendarny sprzęt. Loch masz już zaliczony."],
  "zwycięstwo": () => wyprawa.tytan ? ["🏆 Tytan pokonany!", "Relikwia i legendarny przedmiot są twoje. Relikwie włączasz w widoku Łowy. Tytan wróci silniejszy."]
    : wyprawa.koszmar && !wyprawa.tajna ? ["🏆 Koszmar ukończony!", `Najwyższy otwarty poziom to Koszmar ${maksKoszmar()}. Trudność zmienisz na mapie.`] : [wyprawa.tajna ? "🏆 Ukryty boss pokonany!" : "🏆 Loch ukończony!", wyprawa.tajna ? "Legendarny przedmiot czeka w plecaku." : `Na mapie czekają inne lochy, a tutaj stopień ${stopienLochu(wyprawa.loch)} z silniejszymi wrogami.`],
  "utrudnienie": () => ["Strażnik pokonany!", "Otchłań żąda zapłaty. Wybierz utrudnienie, które zostanie do końca wyprawy. Każde poprawia też znaleziska."],
  "wynik": () => [wyprawa.wyzwanie.komnaty === WYZWANIE.komnaty ? "🏆 Wyzwanie ukończone!" : "Koniec wyzwania", wyprawa.wynik],
  "miasto": () => ["Miasto", "Tu wydasz złoto. Sprzęt z plecaka sprzedasz w widoku Ekwipunek."],
  "arena": () => [`Fala ${wyprawa.arena.fala - 1} pokonana!`, `W puli masz ${wyprawa.arena.zloto} złota. Możesz odejść z całością albo walczyć dalej. Po porażce dostaniesz tylko połowę.`],
  "porażka": () => ["Porażka", wyprawa.arena ? `Z puli zostaje ci ${wyprawa.arena.zloto} złota.` : "Zachowujesz poziom, sprzęt i materiały."],
};

function akcje() {
  const mapa = ["🗺️ Mapa", wrocNaMape];
  const nowa = ["Zmień postać", () => pokazEkran(false)];
  switch (wyprawa.etap) {
    case "walka": return [
      [`${klasa().atak} · ${ZASADY.energiaAtaku}⚡${znakSkutecznosci(zwyklyAtak())}`, () => uderz(zwyklyAtak()), wyprawa.energia < ZASADY.energiaAtaku],
      przyciskCiosu(ciosSpecjalny()),
      ["🛡️ Obrona i odpoczynek", bronSie],
      [`🧪 Mikstura (${wyprawa.mikstury})`, wypijMiksture, wyprawa.mikstury === 0 || postac.zycie === maksZycie()],
      ...poznaneCiosy().map(przyciskCiosu), ...bombyWPasie().map(przyciskBomby),
    ];
    case "skarb": return [["Otwórz skrzynię", otworzSkrzynie], ["Zostaw ją w spokoju", zostawSkrzynie]];
    case "tajemne": return [["☠️ Wejdź do ukrytej komnaty", wejdzDoUkrytejKomnaty], ["Zostaw ją", zostawUkrytaKomnate]];
    case "przejście": return [
      ...(wyprawa.drogi || [losujDrogi()[0]]).map((d) => [opisDrogi(d), () => nastepnyPokoj(d)]), wyprawa.wyzwanie ? ["Zakończ i policz punkty", podsumujWyzwanie] : ["🗺️ Wróć na mapę", wrocNaMape]];
    case "wynik": return [["📋 Skopiuj wynik", kopiujWynik], ["Spróbuj jeszcze raz", zacznijWyzwanie], ["Wróć do swojej postaci", opuscWyzwanie]];
    case "wydarzenie": return WYDARZENIA[wyprawa.wydarzenie].wybory()
      .map(([tekst, skutek, wylaczony, reputacja]) => [tekst + (reputacja ? ` · reputacja ${zeZnakiem(reputacja)}` : ""), () => wybierzWydarzenie(skutek, reputacja), wylaczony]);
    case "obóz": return [["Wejdź do lochu", wejdzDoLochu], ["🏘️ Miasto", wejdzDoMiasta], [`🏟️ Arena (rekord: ${postac.rekordAreny})`, wejdzNaArene],
      ...(otchlanOtwarta() ? [[`🌀 Otchłań (rekord: ${postac.rekordOtchlani})`, () => wejdzDoOtchlani()]] : []),
      ...(otchlanOtwarta() && pierwszePietro() > 1 ? [[`🌀 Otchłań od piętra ${pierwszePietro()}`, () => wejdzDoOtchlani(pierwszePietro())]] : []), nowa];
    case "utrudnienie": return wyprawa.doWyboru.map((id) => [`${UTRUDNIENIA[id].ikona} ${UTRUDNIENIA[id].nazwa}: ${UTRUDNIENIA[id].opis}`, () => wybierzUtrudnienie(id)]);
    case "miasto": return [mapa, [`🏟️ Arena (rekord: ${postac.rekordAreny})`, wejdzNaArene]];
    case "arena": return [[`⚔️ Fala ${wyprawa.arena.fala}: ${wyprawa.arena.wrogowie.map((id) => PRZECIWNICY[id].nazwa).join(", ")}`, rozpocznijFale], ["🪙 Odejdź z nagrodą", odejdzZAreny]];
    default: return [["Wejdź ponownie", wyprawa.arena ? wejdzNaArene : wyprawa.otchlan ? wejdzDoOtchlani : wyprawa.tytan ? () => wejdzDoTytana(wyprawa.tytan) : wejdzDoLochu, Boolean(wyprawa.tytan) && postac.tropy < LOWY.tropy], mapa, ["🏘️ Miasto", wejdzDoMiasta], nowa];
  }
}

async function wykonaj(dzialanie, numer) {
  if (zajete) return;
  zajete = true;
  ostatniPrzycisk = numer;
  rysuj();
  try {
    await dzialanie();
  } finally {
    zajete = false;
    if (!odlozonaGra) sprawdzOsiagniecia();
    rysuj();
    zapiszPostep();
    zaplanujAuto();
  }
}

function zapisz(tekst, rodzaj = "") {
  const wpis = document.createElement("li");
  wpis.textContent = tekst;
  wpis.className = rodzaj;
  element("dziennik").prepend(wpis);
}

function przycisk(tekst, dzialanie, wylaczony = false) {
  const b = document.createElement("button");
  b.textContent = tekst;
  b.disabled = wylaczony;
  b.onclick = dzialanie;
  return b;
}

function ustawPasek(pasek, wartosc, maksimum) {
  pasek.max = maksimum;
  pasek.value = wartosc;
}

function rysujZycie() {
  ustawPasek(element("zycie"), postac.zycie, maksZycie());
  ustawPasek(element("bohater").querySelector("progress"), postac.zycie, maksZycie());
  element("energia-ramka").hidden = wyprawa.etap !== "walka";
  if (wyprawa.etap === "walka") {
    ustawPasek(element("energia"), wyprawa.energia, maksEnergia());
    element("energia-opis").textContent = `${wyprawa.energia} / ${maksEnergia()}` + (wyprawa.tarcza ? `, tarcza ${wyprawa.tarcza}` : "") + (wyprawa.sluga ? `, szkielet ${wyprawa.sluga.zycie}/${wyprawa.sluga.maksZycie}` : "")
      + (wyprawa.wzmocnienia || []).map((w) => `, ${w.ikona} ${w.tury} t.`).join("");
    postawSluge();
  }
  element("zycie-opis").textContent = `${postac.zycie} / ${maksZycie()}`;
  rysujWrogow();
  const [tytul, opis] = SCENY[wyprawa.etap]();
  element("scena-tytul").textContent = tytul;
  element("scena-opis").textContent = opis;
}

function rysuj() {
  // Między wejściem do lochu a pierwszą komnatą nie ma jeszcze czego rysować.
  if (!wyprawa.etap) return;
  const wybrany = document.activeElement?.dataset.klucz;
  rysujZycie();
  rysujPasek();
  element("punkty").textContent = postac.punkty ? `Punkty do rozdania: ${postac.punkty}` : "Każdy nowy poziom daje 3 punkty do rozdania.";
  element("zabojstwa").textContent = `Pokonani wrogowie: ${postac.zabojstwa}`;
  element("komnata").textContent = opisMiejsca();

  element("statystyki").replaceChildren(...Object.keys(postac.statystyki).map((id) => {
    const { nazwa, opis } = OPISY_STATYSTYK[id];
    const wiersz = document.createElement("li");
    const tekst = document.createElement("span");
    tekst.textContent = `${nazwa}: ${statystyka(id)}` + (premiaSprzetu(id) ? ` (w tym sprzęt +${premiaSprzetu(id)})` : ` (${opis})`);
    wiersz.append(tekst);
    if (postac.punkty) {
      tekst.append(napis("small", podglad(postac.statystyki, id) || "tej klasie prawie nic nie daje"));
      const plus = przycisk("+", () => wydajPunkt(id), zajete);
      plus.dataset.klucz = id;
      plus.setAttribute("aria-label", "Zwiększ: " + nazwa);
      wiersz.append(plus);
    }
    return wiersz;
  }));
  element("rozdaj-automatycznie").hidden = !postac.punkty;
  element("rozdaj-automatycznie").disabled = zajete;
  element("pochodne").replaceChildren(...opisPochodnych().map(([nazwa, ile]) => {
    const pole = napis("li", nazwa);
    pole.append(napis("strong", ile));
    return pole;
  }));
  document.body.classList.toggle("w-walce", wyprawa.etap === "walka");
  rysujReputacje();
  rysujOboz();
  rysujDruzyne();
  rysujWyzwanie();
  rysujMape();
  rysujMiasto();
  rysujPorade();
  rysujAuto();
  rysujRozwoj();
  rysujKroki();
  przygotujOdNowa("statystyki-od-nowa", "Rozdaj statystyki od nowa");
  narysujBohatera();
  if (wyprawa.etap !== "walka") rysujEkwipunek(); // w walce tylko na żądanie, w rysujWidok
  rysujWidok();
  rysujRzemioslo();
  if (wybrany) document.querySelector(`[data-klucz="${wybrany}"]`)?.focus({ preventScroll: true });

  element("akcje").replaceChildren(...akcje().map(([tekst, dzialanie, wylaczony], i) =>
    przycisk(tekst, () => wykonaj(dzialanie, i), zajete || wylaczony)));
  if (!zajete && ostatniPrzycisk >= 0 && document.activeElement === document.body) {
    element("akcje").children[ostatniPrzycisk]?.focus({ preventScroll: true });
  }
}

function napis(znacznik, tekst, nazwaKlasy = "") {
  const e = document.createElement(znacznik);
  e.textContent = tekst;
  e.className = nazwaKlasy;
  return e;
}

// Numer drogi otwartej w drzewku.
let otwartaDroga = 0;

function kartaUmiejetnosci(lista, u, pierwsza) {
  const i = lista.indexOf(u), poziom = mamUmiejetnosc(u), blokada = blokadaUmiejetnosci(lista, i);
  // aria-disabled zamiast disabled: zablokowaną umiejętność nadal da się przeczytać z klawiatury.
  const b = przycisk("", () => rozwinUmiejetnosc(lista, i));
  b.className = "umiejetnosc" + (poziom ? " poznana" : "") + (blokada ? "" : " dostepna") + (!pierwsza && u.wybor && lista[i - 1].wybor === u.wybor ? " albo" : "");
  b.setAttribute("aria-disabled", Boolean(blokada) || zajete);
  b.dataset.klucz = u.id;
  b.append(
    napis("strong", `${u.ikona} ${u.nazwa} ${poziom}/${u.maks}`),
    napis("span", (u.cios ? "Nowy cios: " : "") + (u.opis || opisRodzajow(u.premie))),
    napis("small", blokada || [u.cios ? opisCiosu(u.cios) : podglad(postac.umiejetnosci, u.id), "Kliknij, aby rozwinąć"].filter(Boolean).join(". ")));
  return b;
}

function rysujDrzewko() {
  const drogi = UMIEJETNOSCI[postac.klasa], razem = drogi.reduce((suma, _, i) => suma + punktyWDrodze(i), 0);
  przygotujOdNowa("od-nowa", "Rozdaj umiejętności od nowa");
  element("punkty-umiejetnosci").textContent = `Punkty umiejętności: ${postac.punktyUmiejetnosci}. Wydane w drzewku: ${razem}. Każdy nowy poziom daje ${ZASADY.punktyDrzewka}.`;
  otwartaDroga = Math.min(otwartaDroga, drogi.length - 1);
  element("drogi").replaceChildren(...drogi.map(({ galaz, lista }, i) => {
    const wolne = lista.some((_, n) => !blokadaUmiejetnosci(lista, n));
    const b = przyciskSprzetu(`${galaz} ${punktyWDrodze(i)}`, `${galaz}, wydane punkty: ${punktyWDrodze(i)}`, "droga-" + i, () => { otwartaDroga = i; rysujDrzewko(); document.querySelector(`[data-klucz="droga-${i}"]`).focus({ preventScroll: true }); });
    b.setAttribute("aria-pressed", i === otwartaDroga);
    b.classList.toggle("wolne", wolne);
    return b;
  }));
  const { opis, lista } = drogi[otwartaDroga];
  element("droga-opis").textContent = `${opis}. ${otwartaDroga < 4 ? "Każdy dział rozwijasz osobno. Ciosy otwierają punkty wydane w tej drodze." : "Ta droga jest dla każdego i nie liczy się do specjalizacji."}`;
  const dzialy = [...new Set(lista.map(dzialUmiejetnosci))];
  element("drzewko").replaceChildren(...dzialy.map((dzial) => {
    const kolumna = napis("div", "", "galaz"), w = lista.filter((u) => dzialUmiejetnosci(u) === dzial);
    kolumna.append(napis("h3", `${dzial} ${w.reduce((suma, u) => suma + mamUmiejetnosc(u), 0)}/${w.filter((u) => !u.wybor || u === w.find((x) => x.wybor === u.wybor)).reduce((suma, u) => suma + u.maks, 0)}`),
      ...w.map((u, i) => kartaUmiejetnosci(lista, u, !i)));
    return kolumna;
  }));
}

// Statystyki i umiejętności oddaje się osobno. Dwa kliknięcia, żeby nie skasować rozdania przez przypadek.
function przygotujOdNowa(id, tekst) {
  const b = element(id);
  delete b.dataset.pewny;
  b.textContent = tekst;
  b.disabled = wWalce();
}
function kliknijOdNowa(id, rozdaj) {
  const b = element(id);
  if (wWalce()) return;
  if (!b.dataset.pewny) {
    b.dataset.pewny = "tak";
    b.textContent = "Na pewno? Kliknij jeszcze raz";
    return;
  }
  rozdaj();
  rysuj();
  zapiszPostep();
}

// Nekromantę odblokowuje pokonanie smoka dowolną postacią.
const nekromantaOdblokowany = () => Boolean(ustawienia.nekromanta) || Object.keys(KLASY).some((id) => odczytajStan(id)?.postac.ukonczone.twierdza);

function rysujWybor() {
  element("wybor").replaceChildren(...Object.entries(KLASY).map(([id, { nazwa, opis, ukryta }]) => {
    const stan = odczytajStan(id), zamknieta = ukryta && !stan && !nekromantaOdblokowany();
    const karta = document.createElement("div");
    const wybierz = przycisk("", () => (stan ? wczytajPostac(stan) : nowaPostac(id)), zamknieta);
    const obraz = document.createElement("canvas");
    narysuj(obraz, id);
    wybierz.className = "wybierz";
    wybierz.append(obraz, napis("strong", nazwa), napis("span", opis),
      napis("small", zamknieta ? "🔒 Pokonaj czerwonego smoka" : stan ? `Kontynuuj: poziom ${stan.postac.poziom}` : "Nowa gra"));
    karta.append(wybierz);
    if (stan) {
      const usun = przycisk("Usuń zapis", () => {
        if (usun.dataset.pewny) {
          usunStan(id);
          rysujWybor();
        } else {
          usun.dataset.pewny = "tak";
          usun.textContent = "Na pewno usunąć?";
        }
      });
      usun.className = "usun";
      karta.append(usun);
    }
    return karta;
  }));
}

przygotujInterfejs();
przygotujAutoWyprawe();
przygotujWyzwanie();
przygotujOboz();
przygotujDzwiek();
przygotujPlecak();
przygotujPomoc();
uruchomRuch();
uruchomNastroj();
przygotujWarsztat();
element("rozdaj-automatycznie").onclick = rozdajAutomatycznie;
element("auto-walka").onclick = przelaczAuto;
element("od-nowa").onclick = () => kliknijOdNowa("od-nowa", umiejetnosciOdNowa);
element("statystyki-od-nowa").onclick = () => kliknijOdNowa("statystyki-od-nowa", statystykiOdNowa);
pokazEkran(false);
