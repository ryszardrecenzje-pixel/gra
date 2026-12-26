// Zasady gry i rysowanie ekranu. Liczby są w dane.js i umiejetnosci.js, zapis w zapis.js, obrazki w grafika.js, ruch w animacje.js.

// Ta sama liczba musi być w index.html (data-wersja i ?v=). Gdy przeglądarka poda z pamięci
// starą stronę do nowych skryptów, pobieramy świeżą stronę zamiast pokazywać zepsutą grę.
const WERSJA = "4";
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

function nowaPostac(idKlasy) {
  postac = {
    klasa: idKlasy, statystyki: { ...KLASY[idKlasy].statystyki },
    poziom: 1, doswiadczenie: 0, punkty: 0, punktyUmiejetnosci: 0, umiejetnosci: {},
    zabojstwa: 0, ukonczone: {}, ekwipunek: {}, plecak: [], materialy: {},
  };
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
  narysuj(element("bohater").querySelector("canvas"), postac.klasa);
  pokazEkran(true);
  return wykonaj(pokazKomnate, -1);
}

// Suma premii danego rodzaju ze wszystkich poznanych umiejętności.
function premia(rodzaj) {
  return UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista)
    .reduce((suma, u) => suma + (postac.umiejetnosci[u.id] || 0) * (u.premie[rodzaj] || 0), 0);
}

// Cios specjalny klasy po doliczeniu umiejętności.
function ciosSpecjalny() {
  const { cios } = klasa();
  return {
    ...cios,
    mnoznik: cios.mnoznik + premia("mnoznikCiosu"),
    uderzenia: cios.uderzenia + premia("uderzenia"),
    odepchniecie: cios.odepchniecie + premia("odepchniecie"),
    odnowienie: cios.odnowienie + premia("odnowienie"),
  };
}

// Statystyka postaci razem z premiami założonego sprzętu.
const statystyka = (id) => postac.statystyki[id] + premiaSprzetu(id);

function maksZycie() {
  return ZASADY.zycieBazowe + statystyka("wytrzymalosc") * ZASADY.zycieZaWytrzymalosc + premia("zycie");
}

const szansaKrytyka = () => Math.min(1, statystyka("zrecznosc") * ZASADY.krytykZaZrecznosc + premia("krytyk"));
const szansaUniku = () => Math.min(0.5, statystyka("zrecznosc") * ZASADY.unikZaZrecznosc + premia("unik"));
const progPoziomu = () => postac.poziom * ZASADY.doswiadczenieNaPoziom;

function wydajPunkt(id) {
  if (zajete || postac.punkty < 1) return;
  postac.punkty--;
  const przed = maksZycie();
  postac.statystyki[id]++;
  postac.zycie += maksZycie() - przed;
  rysuj();
  zapiszPostep();
}

// Zwraca pusty tekst, gdy umiejętność można rozwinąć, a w przeciwnym razie powód.
function blokadaUmiejetnosci(lista, numer) {
  const umiejetnosc = lista[numer], poprzednia = lista[numer - 1];
  if ((postac.umiejetnosci[umiejetnosc.id] || 0) >= umiejetnosc.maks) return "Rozwinięta w pełni";
  if (poprzednia && (postac.umiejetnosci[poprzednia.id] || 0) < umiejetnosc.wymaga) {
    return `Wymaga: ${poprzednia.nazwa}, poziom ${umiejetnosc.wymaga}`;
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

function zapiszPostep() {
  element("stan-zapisu").textContent = zapiszStan(postac, wyprawa)
    ? "Gra zapisuje się sama w tej przeglądarce."
    : "Uwaga: przeglądarka blokuje zapis gry.";
}

function dodajDoswiadczenie(ile) {
  postac.doswiadczenie += ile;
  while (postac.doswiadczenie >= progPoziomu()) {
    postac.doswiadczenie -= progPoziomu();
    postac.poziom++;
    postac.punkty += ZASADY.punktyZaPoziom;
    postac.punktyUmiejetnosci++;
    postac.zycie = Math.min(maksZycie(), postac.zycie + Math.round(maksZycie() / 2));
    zapisz(`Awans na poziom ${postac.poziom}! Odzyskujesz część życia i masz punkty do rozdania.`, "nagroda");
    dymek(element("bohater"), "Awans!", "krytyk");
  }
}

// ---------- Wyprawa ----------

async function wejdzDoLochu() {
  postac.zycie = maksZycie();
  const id = wyprawa.loch, stopien = stopienLochu(id);
  wyprawa = { loch: id, pokoj: -1, stopien, ranga: LOCHY[id].ranga + stopien - 1, mikstury: ZASADY.miksturyNaWyprawe };
  element("dziennik").replaceChildren();
  await nastepnyPokoj();
}

async function nastepnyPokoj() {
  if (wyprawa.pokoj >= 0) await idz(element("bohater"), 105);
  wyprawa.pokoj++;
  const zawartosc = loch().pokoje[wyprawa.pokoj];
  if (zawartosc === "skarb") {
    wyprawa.etap = "skarb";
    zapisz("Znajdujesz zakurzoną skrzynię.");
  } else {
    wyprawa.etap = "walka";
    wyprawa.odnowienie = 0;
    wyprawa.dystans = klasa().dystans;
    wyprawa.wrog = stworzWroga(PRZECIWNICY[zawartosc]);
    zapisz("Na drodze staje: " + wyprawa.wrog.nazwa + ".");
  }
  await pokazKomnate();
}

// Na wyższych rangach wrogowie są silniejsi, ale dają więcej doświadczenia.
function stworzWroga(wzor) {
  const razy = (liczba) => Math.round(liczba * (1 + (wyprawa.ranga - 1) * ZASADY.wzmocnienieStopnia));
  return {
    ...wzor, zycie: razy(wzor.zycie), maksZycie: razy(wzor.zycie),
    atak: wzor.atak.map(razy), doswiadczenie: razy(wzor.doswiadczenie),
  };
}

// Ustawia pole walki według stanu wyprawy: przy wejściu do komnaty i po wczytaniu gry.
async function pokazKomnate() {
  const bohater = element("bohater"), wrog = element("wrog");
  const zawartosc = loch().pokoje[wyprawa.pokoj];
  const walka = wyprawa.etap === "walka";
  przygotujPole();
  rysuj();
  if (!walka && wyprawa.etap !== "skarb") {
    bohater.style.left = "38%";
    return;
  }
  wrog.hidden = false;
  if (!walka) {
    narysuj(wrog.querySelector("canvas"), "skrzynia");
    wrog.style.left = "58%";
    return idz(bohater, 34, -25);
  }
  narysujWroga(wrog.querySelector("canvas"), zawartosc);
  wrog.style.setProperty("--rozmiar", wyprawa.wrog.rozmiar || 1);
  await Promise.all([idz(bohater, klasa().dystans ? 5 : 26, -25), idz(wrog, miejsceWroga(), 105)]);
}

// Im większy dystans, tym dalej w prawo stoi wróg.
const miejsceWroga = () => (klasa().dystans ? 27 : 50) + wyprawa.dystans * 21;

function przygotujPole() {
  element("wrog").hidden = true;
  element("wrog").style.setProperty("--rozmiar", 1);
  document.querySelectorAll("#pole canvas").forEach((c) => c.removeAttribute("style"));
}

async function otworzSkrzynie() {
  const typy = Object.keys(SPRZET[postac.klasa]);
  const przedmiot = stworzPrzedmiot(typy[losuj(0, typy.length - 1)], wyprawa.ranga, ZASADY.premiaRzadkiego);
  const { nazwa, ikona } = wzorPrzedmiotu(przedmiot);
  await otrzymajCios(element("wrog"));
  zapisz(`Rzadki przedmiot: ${nazwa}! ${opisPremii(przedmiot.premie)}.`, "nagroda");
  if (plecakPelny()) {
    zapisz("Plecak jest pełny, więc rozbierasz znalezisko.");
    dodajMaterialy(odzysk(przedmiot));
  } else {
    postac.plecak.push(przedmiot);
    zapisz("Przedmiot trafia do plecaka.");
  }
  dodajDoswiadczenie(ZASADY.doswiadczenieZaSkarb);
  wyprawa.etap = "przejście";
  await dymek(element("wrog"), ikona, "krytyk");
}

// ---------- Walka ----------

async function uderz(specjalny) {
  const { wrog } = wyprawa;
  const cios = specjalny ? ciosSpecjalny() : { mnoznik: 1, uderzenia: 1, odepchniecie: 0 };
  const bohater = element("bohater"), cel = element("wrog");

  for (let i = 0; i < cios.uderzenia && wrog.zycie > 0; i++) {
    const krytyk = Math.random() < szansaKrytyka();
    const obrazenia = Math.round(
      (statystyka(klasa().glowna) + losuj(0, ZASADY.rozrzutObrazen))
      * cios.mnoznik * (1 + premia("obrazenia")) * (krytyk ? ZASADY.mnoznikKrytyka + premia("mnoznikKrytyka") : 1));
    const trafienie = () => {
      wrog.zycie = Math.max(0, wrog.zycie - obrazenia);
      zapisz(`${krytyk ? "Cios krytyczny! " : ""}Zadajesz ${obrazenia} obrażeń.`);
      otrzymajCios(cel);
      dymek(cel, obrazenia + (krytyk ? "!" : ""), krytyk ? "krytyk" : "");
      rysujZycie();
    };
    if (klasa().dystans) await atakZDystansu(bohater, cel, specjalny ? "lod" : "ogien", trafienie);
    else await atakWrecz(bohater, cel, trafienie);
  }

  if (wrog.zycie === 0) return wygranaWalka();

  const nowyDystans = Math.min(klasa().dystans, wyprawa.dystans + cios.odepchniecie);
  if (nowyDystans > wyprawa.dystans) {
    wyprawa.dystans = nowyDystans;
    zapisz(`${wrog.nazwa} zostaje odepchnięty.`);
    await idz(cel, miejsceWroga());
  }
  await turaWroga(specjalny);
}

async function wypijMiksture() {
  wyprawa.mikstury--;
  const przed = postac.zycie;
  postac.zycie = Math.min(maksZycie(), przed + ZASADY.leczenieMikstury);
  zapisz(`Mikstura przywraca ${postac.zycie - przed} życia.`);
  rysujZycie();
  await dymek(element("bohater"), "+" + (postac.zycie - przed), "leczenie");
  await turaWroga(false);
}

async function turaWroga(poSpecjalnym) {
  const { wrog } = wyprawa;
  const bohater = element("bohater"), napastnik = element("wrog");
  wyprawa.odnowienie = poSpecjalnym ? ciosSpecjalny().odnowienie - 1 : Math.max(0, wyprawa.odnowienie - 1);

  // Wróg walczy tylko wręcz, więc z daleka najpierw traci turę na podejście.
  if (wyprawa.dystans > 0) {
    wyprawa.dystans--;
    zapisz(`${wrog.nazwa} podchodzi bliżej.`);
    return idz(napastnik, miejsceWroga());
  }

  const unik = Math.random() < szansaUniku();
  const obrazenia = Math.max(1, losuj(...wrog.atak) - premia("redukcja"));
  await atakWrecz(napastnik, bohater, () => {
    if (unik) {
      zapisz("Unikasz ciosu!");
      uskok(bohater);
      dymek(bohater, "Unik!", "");
      return;
    }
    postac.zycie = Math.max(0, postac.zycie - obrazenia);
    zapisz(`${wrog.nazwa} zadaje ci ${obrazenia} obrażeń.`, "rana");
    otrzymajCios(bohater);
    dymek(bohater, obrazenia, "bol");
    rysujZycie();
  });

  if (postac.zycie === 0) {
    zapisz("Padasz bez sił. Budzisz się przed lochem, bogatszy o doświadczenie.", "rana");
    await padnij(bohater, false);
    wyprawa.etap = "porażka";
  }
}

async function wygranaWalka() {
  const { wrog } = wyprawa;
  await padnij(element("wrog"), true);
  element("wrog").hidden = true;
  postac.zabojstwa++;
  zapisz(`Pokonano: ${wrog.nazwa}. Doświadczenie +${wrog.doswiadczenie}.`, "nagroda");
  const { lupy } = PRZECIWNICY[loch().pokoje[wyprawa.pokoj]];
  dodajMaterialy(Object.fromEntries(Object.entries(lupy)
    .map(([id, zakres]) => [id, losuj(...zakres)]).filter(([, ile]) => ile > 0)));
  const leczenie = Math.min(premia("leczenie"), maksZycie() - postac.zycie);
  if (leczenie > 0) {
    postac.zycie += leczenie;
    zapisz(`Odzyskujesz ${leczenie} życia.`);
    dymek(element("bohater"), "+" + leczenie, "leczenie");
  }
  dodajDoswiadczenie(wrog.doswiadczenie);
  const koniec = wyprawa.pokoj === loch().pokoje.length - 1;
  if (koniec) postac.ukonczone[wyprawa.loch] = wyprawa.stopien;
  wyprawa.etap = koniec ? "zwycięstwo" : "przejście";
}

// ---------- Ekran ----------

const OPISY_DYSTANSU = ["tuż przy tobie", "1 krok od ciebie", "2 kroki od ciebie"];

const SCENY = {
  "obóz": () => [loch().nazwa + (stopienLochu(wyprawa.loch) > 1 ? `, stopień ${stopienLochu(wyprawa.loch)}` : ""), opisLochu()],
  "walka": () => [
    `${wyprawa.wrog.nazwa}: ${wyprawa.wrog.zycie} / ${wyprawa.wrog.maksZycie} życia`,
    `Atak: ${wyprawa.wrog.atak.join("–")}` + (klasa().dystans ? `, ${OPISY_DYSTANSU[wyprawa.dystans]}` : ""),
  ],
  "skarb": () => ["Skrzynia", "Ciekawe, co jest w środku."],
  "przejście": () => ["Komnata oczyszczona", "Rozdaj punkty, zmień sprzęt i idź dalej."],
  "zwycięstwo": () => ["🏆 Loch ukończony!", `Na mapie czekają inne lochy, a tutaj stopień ${stopienLochu(wyprawa.loch)} z silniejszymi wrogami.`],
  "porażka": () => ["Porażka", "Zachowujesz poziom, sprzęt i materiały."],
};

function akcje() {
  const { cios } = klasa();
  const mapa = ["🗺️ Mapa", wrocNaMape];
  const nowa = ["Zmień postać", () => pokazEkran(false)];
  switch (wyprawa.etap) {
    case "walka": return [
      [klasa().dystans ? "🔥 Ognisty pocisk" : "⚔️ Atak", () => uderz(false)],
      [`${cios.ikona} ${cios.nazwa}` + (wyprawa.odnowienie ? ` (za ${wyprawa.odnowienie})` : ""), () => uderz(true), wyprawa.odnowienie > 0],
      [`🧪 Mikstura (${wyprawa.mikstury})`, wypijMiksture, wyprawa.mikstury === 0 || postac.zycie === maksZycie()],
    ];
    case "skarb": return [["Otwórz skrzynię", otworzSkrzynie]];
    case "przejście": return [["Idź dalej", nastepnyPokoj], ["🗺️ Wróć na mapę", wrocNaMape]];
    case "obóz": return [["Wejdź do lochu", wejdzDoLochu], nowa];
    default: return [["Wejdź ponownie", wejdzDoLochu], mapa, nowa];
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
    rysuj();
    zapiszPostep();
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
  element("zycie-opis").textContent = `${postac.zycie} / ${maksZycie()}`;
  const pasekWroga = element("wrog").querySelector("progress");
  pasekWroga.hidden = wyprawa.etap !== "walka";
  if (wyprawa.etap === "walka") ustawPasek(pasekWroga, wyprawa.wrog.zycie, wyprawa.wrog.maksZycie);
  const [tytul, opis] = SCENY[wyprawa.etap]();
  element("scena-tytul").textContent = tytul;
  element("scena-opis").textContent = opis;
}

function rysuj() {
  // Między wejściem do lochu a pierwszą komnatą nie ma jeszcze czego rysować.
  if (!wyprawa.etap) return;
  const wybrany = document.activeElement?.dataset.klucz;
  rysujZycie();
  element("postac-nazwa").textContent = `${klasa().nazwa}, poziom ${postac.poziom}`;
  ustawPasek(element("doswiadczenie"), postac.doswiadczenie, progPoziomu());
  element("doswiadczenie-opis").textContent = `${postac.doswiadczenie} / ${progPoziomu()}`;
  element("punkty").textContent = postac.punkty ? `Punkty do rozdania: ${postac.punkty}` : `Zabójstwa: ${postac.zabojstwa}`;
  element("komnata").textContent = wyprawa.etap === "obóz" ? "Mapa: wybierz loch" : `${loch().nazwa}, stopień ${wyprawa.stopien}, komnata ${wyprawa.pokoj + 1} z ${loch().pokoje.length}`;

  element("statystyki").replaceChildren(...Object.keys(postac.statystyki).map((id) => {
    const { nazwa, opis } = OPISY_STATYSTYK[id];
    const wiersz = document.createElement("li");
    const tekst = document.createElement("span");
    tekst.textContent = `${nazwa}: ${statystyka(id)}` + (premiaSprzetu(id) ? ` (w tym sprzęt +${premiaSprzetu(id)})` : ` (${opis})`);
    wiersz.append(tekst);
    if (postac.punkty) {
      const plus = przycisk("+", () => wydajPunkt(id), zajete);
      plus.dataset.klucz = id;
      plus.setAttribute("aria-label", "Zwiększ: " + nazwa);
      wiersz.append(plus);
    }
    return wiersz;
  }));
  rysujMape();
  rysujDrzewko();
  rysujEkwipunek();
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

function rysujDrzewko() {
  element("zakladka-przycisk-umiejetnosci").textContent = "Umiejętności" + (postac.punktyUmiejetnosci ? ` (${postac.punktyUmiejetnosci})` : "");
  element("punkty-umiejetnosci").textContent = postac.punktyUmiejetnosci
    ? `Punkty umiejętności: ${postac.punktyUmiejetnosci}`
    : "Każdy nowy poziom daje 1 punkt umiejętności.";
  element("drzewko").replaceChildren(...UMIEJETNOSCI[postac.klasa].map(({ galaz, lista }) => {
    const kolumna = napis("div", "", "galaz");
    kolumna.append(napis("h3", galaz), ...lista.map((u, i) => {
      const poziom = postac.umiejetnosci[u.id] || 0;
      const blokada = blokadaUmiejetnosci(lista, i);
      // aria-disabled zamiast disabled: zablokowaną umiejętność nadal da się przeczytać z klawiatury.
      const b = przycisk("", () => rozwinUmiejetnosc(lista, i));
      b.className = "umiejetnosc" + (poziom ? " poznana" : "") + (blokada ? "" : " dostepna");
      b.setAttribute("aria-disabled", Boolean(blokada) || zajete);
      b.dataset.klucz = u.id;
      b.append(
        napis("strong", `${u.ikona} ${u.nazwa} ${poziom}/${u.maks}`),
        napis("span", u.opis),
        napis("small", blokada || "Kliknij, aby rozwinąć"));
      return b;
    }));
    return kolumna;
  }));
}

function pokazEkran(gra) {
  element("ekran-wyboru").hidden = gra;
  for (const id of ["ekran-gry", "panel-postaci", "panel-dziennika", "panel-zakladek"]) element(id).hidden = !gra;
  if (!gra) rysujWybor();
}

function rysujWybor() {
  element("wybor").replaceChildren(...Object.entries(KLASY).map(([id, { nazwa, opis }]) => {
    const stan = odczytajStan(id);
    const karta = document.createElement("div");
    const wybierz = przycisk("", () => (stan ? wczytajPostac(stan) : nowaPostac(id)));
    const obraz = document.createElement("canvas");
    narysuj(obraz, id);
    wybierz.className = "wybierz";
    wybierz.append(obraz, napis("strong", nazwa), napis("span", opis),
      napis("small", stan ? `Kontynuuj: poziom ${stan.postac.poziom}` : "Nowa gra"));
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

document.querySelectorAll("#zakladki button").forEach((b) => { b.onclick = () => pokazZakladke(b.dataset.zakladka); });
pokazZakladke("ekwipunek");
pokazEkran(false);
