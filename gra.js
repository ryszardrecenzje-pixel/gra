// Logika gry i rysowanie ekranu. Liczby są w pliku dane.js.

const element = (id) => document.getElementById(id);
const losuj = (od, doIlu) => od + Math.floor(Math.random() * (doIlu - od + 1));

let postac, wyprawa;

function nowaPostac(idKlasy) {
  const klasa = KLASY[idKlasy];
  postac = {
    nazwa: klasa.nazwa, ikona: klasa.ikona,
    statystyki: { ...klasa.statystyki },
    poziom: 1, doswiadczenie: 0, punkty: 0, zabojstwa: 0, przedmioty: [],
  };
  postac.zycie = maksZycie();
  wyprawa = { etap: "obóz" };
  element("dziennik").replaceChildren();
  zapisz("Stoisz przed wejściem do lochu: " + LOCH.nazwa + ".");
  rysuj();
}

function maksZycie() {
  return ZASADY.zycieBazowe + postac.statystyki.wytrzymalosc * ZASADY.zycieZaWytrzymalosc;
}

const szansaKrytyka = () => Math.min(1, postac.statystyki.zrecznosc * ZASADY.krytykZaZrecznosc);
const progPoziomu = () => postac.poziom * ZASADY.doswiadczenieNaPoziom;

function zapisz(tekst, rodzaj = "") {
  const wpis = document.createElement("li");
  wpis.textContent = tekst;
  wpis.className = rodzaj;
  element("dziennik").prepend(wpis);
}

function wejdzDoLochu() {
  postac.zycie = maksZycie();
  wyprawa = { pokoj: -1, mikstury: ZASADY.miksturyNaWyprawe };
  element("dziennik").replaceChildren();
  nastepnyPokoj();
}

function nastepnyPokoj() {
  wyprawa.pokoj++;
  const zawartosc = LOCH.pokoje[wyprawa.pokoj];
  if (zawartosc === "skarb") {
    wyprawa.etap = "skarb";
    zapisz("Znajdujesz zakurzoną skrzynię.");
  } else {
    const wzor = PRZECIWNICY[zawartosc];
    wyprawa.etap = "walka";
    wyprawa.odnowienie = 0;
    wyprawa.wrog = { ...wzor, maksZycie: wzor.zycie };
    zapisz("Na drodze staje: " + wzor.nazwa + ".");
  }
  rysuj();
}

function otworzSkrzynie() {
  const przedmiot = RZADKIE_PRZEDMIOTY[losuj(0, RZADKIE_PRZEDMIOTY.length - 1)];
  postac.przedmioty.push(przedmiot);
  zapisz(`Rzadki przedmiot: ${przedmiot.nazwa}! ${OPISY_STATYSTYK[przedmiot.statystyka].nazwa} +${przedmiot.premia}.`, "nagroda");
  zwiekszStatystyke(przedmiot.statystyka, przedmiot.premia);
  dodajDoswiadczenie(ZASADY.doswiadczenieZaSkarb);
  wyprawa.etap = "przejście";
  rysuj();
}

function zwiekszStatystyke(statystyka, ile) {
  const przed = maksZycie();
  postac.statystyki[statystyka] += ile;
  postac.zycie += maksZycie() - przed;
}

function wydajPunkt(statystyka) {
  if (postac.punkty < 1) return;
  postac.punkty--;
  zwiekszStatystyke(statystyka, 1);
  rysuj();
}

function dodajDoswiadczenie(ile) {
  postac.doswiadczenie += ile;
  while (postac.doswiadczenie >= progPoziomu()) {
    postac.doswiadczenie -= progPoziomu();
    postac.poziom++;
    postac.punkty += ZASADY.punktyZaPoziom;
    postac.zycie = Math.min(maksZycie(), postac.zycie + Math.round(maksZycie() / 2));
    zapisz(`Awans na poziom ${postac.poziom}! Odzyskujesz część życia i masz punkty do rozdania.`, "nagroda");
  }
}

function uderz(mocny) {
  const { wrog } = wyprawa;
  const krytyk = Math.random() < szansaKrytyka();
  let obrazenia = postac.statystyki.sila + losuj(0, ZASADY.rozrzutObrazen);
  if (mocny) obrazenia *= ZASADY.mnoznikMocnegoCiosu;
  if (krytyk) obrazenia *= ZASADY.mnoznikKrytyka;
  wrog.zycie = Math.max(0, wrog.zycie - obrazenia);
  zapisz(`${krytyk ? "Cios krytyczny! " : ""}Zadajesz ${obrazenia} obrażeń.`);
  if (wrog.zycie === 0) return wygranaWalka();
  turaWroga(mocny);
}

function wypijMiksture() {
  wyprawa.mikstury--;
  const przed = postac.zycie;
  postac.zycie = Math.min(maksZycie(), przed + ZASADY.leczenieMikstury);
  zapisz(`Mikstura przywraca ${postac.zycie - przed} życia.`);
  turaWroga(false);
}

function turaWroga(poMocnymCiosie) {
  const obrazenia = losuj(...wyprawa.wrog.atak);
  postac.zycie = Math.max(0, postac.zycie - obrazenia);
  zapisz(`${wyprawa.wrog.nazwa} zadaje ci ${obrazenia} obrażeń.`, "rana");
  wyprawa.odnowienie = poMocnymCiosie
    ? ZASADY.odnowienieMocnegoCiosu - 1
    : Math.max(0, wyprawa.odnowienie - 1);
  if (postac.zycie === 0) {
    wyprawa.etap = "porażka";
    zapisz("Padasz bez sił. Budzisz się przed lochem, bogatszy o doświadczenie.", "rana");
  }
  rysuj();
}

function wygranaWalka() {
  const { wrog } = wyprawa;
  postac.zabojstwa++;
  zapisz(`Pokonano: ${wrog.nazwa}. Doświadczenie +${wrog.doswiadczenie}.`, "nagroda");
  dodajDoswiadczenie(wrog.doswiadczenie);
  wyprawa.etap = wyprawa.pokoj === LOCH.pokoje.length - 1 ? "zwycięstwo" : "przejście";
  rysuj();
}

// ---------- Rysowanie ----------

const SCENY = {
  "obóz": () => ["🏰", LOCH.nazwa, "Pięć komnat, a na końcu wódz orków."],
  "walka": () => [wyprawa.wrog.ikona, wyprawa.wrog.nazwa, `Atak: ${wyprawa.wrog.atak.join("–")}`],
  "skarb": () => ["🧰", "Skrzynia", "Ciekawe, co jest w środku."],
  "przejście": () => ["🚪", "Komnata oczyszczona", "Rozdaj punkty, jeśli je masz, i idź dalej."],
  "zwycięstwo": () => ["🏆", "Loch ukończony!", "Możesz wejść ponownie i dalej rozwijać postać."],
  "porażka": () => ["🪦", "Porażka", "Zachowujesz poziom, statystyki i przedmioty."],
};

function akcje() {
  switch (wyprawa.etap) {
    case "walka": return [
      ["⚔️ Atak", () => uderz(false)],
      [wyprawa.odnowienie ? `💥 Mocny cios (za ${wyprawa.odnowienie})` : "💥 Mocny cios", () => uderz(true), wyprawa.odnowienie > 0],
      [`🧪 Mikstura (${wyprawa.mikstury})`, wypijMiksture, wyprawa.mikstury === 0 || postac.zycie === maksZycie()],
    ];
    case "skarb": return [["Otwórz skrzynię", otworzSkrzynie]];
    case "przejście": return [["Idź dalej", nastepnyPokoj]];
    case "obóz": return [["Wejdź do lochu", wejdzDoLochu]];
    default: return [["Wejdź ponownie", wejdzDoLochu]];
  }
}

function przycisk(tekst, dzialanie, wylaczony = false) {
  const b = document.createElement("button");
  b.textContent = tekst;
  b.disabled = wylaczony;
  b.onclick = dzialanie;
  return b;
}

function ustawPasek(id, wartosc, maksimum) {
  element(id).max = maksimum;
  element(id).value = wartosc;
  element(id + "-opis").textContent = `${wartosc} / ${maksimum}`;
}

function rysuj() {
  element("postac-nazwa").textContent = `${postac.ikona} ${postac.nazwa}, poziom ${postac.poziom}`;
  ustawPasek("zycie", postac.zycie, maksZycie());
  ustawPasek("doswiadczenie", postac.doswiadczenie, progPoziomu());
  element("punkty").textContent = postac.punkty ? `Punkty do rozdania: ${postac.punkty}` : `Zabójstwa: ${postac.zabojstwa}`;

  element("statystyki").replaceChildren(...Object.entries(OPISY_STATYSTYK).map(([id, { nazwa, opis }]) => {
    const wiersz = document.createElement("li");
    const tekst = document.createElement("span");
    tekst.textContent = `${nazwa}: ${postac.statystyki[id]} (${opis})`;
    wiersz.append(tekst);
    if (postac.punkty) {
      const plus = przycisk("+", () => wydajPunkt(id));
      plus.setAttribute("aria-label", "Zwiększ: " + nazwa);
      wiersz.append(plus);
    }
    return wiersz;
  }));
  element("przedmioty").textContent = postac.przedmioty.length
    ? postac.przedmioty.map((p) => `${p.ikona} ${p.nazwa}`).join(", ")
    : "Brak przedmiotów";

  const [ikona, tytul, opis] = SCENY[wyprawa.etap]();
  element("scena-ikona").textContent = ikona;
  element("scena-tytul").textContent = tytul;
  element("scena-opis").textContent = opis;
  element("komnata").textContent = wyprawa.etap === "obóz" ? "Przed lochem" : `Komnata ${wyprawa.pokoj + 1} z ${LOCH.pokoje.length}`;
  element("wrog-zycie-ramka").hidden = wyprawa.etap !== "walka";
  if (wyprawa.etap === "walka") ustawPasek("wrog-zycie", wyprawa.wrog.zycie, wyprawa.wrog.maksZycie);
  element("akcje").replaceChildren(...akcje().map((a) => przycisk(...a)));
}

nowaPostac("wojownik");
