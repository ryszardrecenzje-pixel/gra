// Przeliczanie statystyk postaci na szanse i premie.

// Statystyka postaci razem z premiami założonego sprzętu.
const statystyka = (id) => postac.statystyki[id] + premiaSprzetu(id);

// Każdy kolejny punkt daje trochę mniej, a wynik nigdy nie przekroczy maksimum.
const malejaco = (id) => {
  const { maks, polowa } = ZASADY.przeliczniki[id];
  return maks * statystyka(id) / (statystyka(id) + polowa);
};

// Suma premii danego rodzaju z umiejętności, sprzętu i cech klasy.
function premia(rodzaj) {
  return UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista)
    .reduce((suma, u) => suma + (postac.umiejetnosci[u.id] || 0) * (u.premie?.[rodzaj] || 0),
      (klasa().cechy[rodzaj] || 0) + premiaEfektow(rodzaj) + premiaZestawow(rodzaj) + premiaRozwoju(rodzaj) + premiaDruzyny(rodzaj) + premiaObozu(rodzaj) + premiaRelikwii(rodzaj) + (wyprawa?.wplyw?.[rodzaj] || 0)
        + (wyprawa?.wzmocnienia || []).reduce((s, w) => s + (w.premie[rodzaj] || 0), 0));
}

const szansaTrafienia = () => Math.min(1, ZASADY.bazowaCelnosc + malejaco("celnosc") + premia("celnosc"));
const szansaKrytyka = () => Math.min(0.9, statystyka("celnosc") * ZASADY.krytykZaCelnosc / (1 + statystyka("celnosc") / 60) + premia("krytyk"));
const szansaUniku = () => Math.min(0.6, malejaco("zrecznosc") + premia("unik"));
const pancerz = () => Math.min(0.75, malejaco("obrona") + premia("pancerz"));
const zastraszenie = () => Math.min(0.4, malejaco("charyzma") + premia("zastraszenie"));
const rabat = () => malejaco("charyzma"); // charyzma obniża ceny
const maksEnergia = () => ZASADY.energiaBazowa + statystyka("kondycja") * ZASADY.energiaZaKondycje + premia("energia");
const przyrostEnergii = () => Math.round(ZASADY.przyrostEnergii + statystyka("kondycja") * ZASADY.przyrostZaKondycje);

function maksZycie() {
  return Math.round((ZASADY.zycieBazowe + statystyka("wytrzymalosc") * ZASADY.zycieZaWytrzymalosc) * (1 + premia("zycieProc")));
}

// Mag zaczyna słabo, a od pewnego poziomu jego czary rosną dużo szybciej.
function mocKlasy() {
  const { start, naPoziom, przelom, poPrzelomie, poKresie = 0 } = klasa().moc, poziom = Math.min(postac.poziom, ZASADY.kresMocy);
  return start + naPoziom * (poziom - 1) + poPrzelomie * Math.max(0, poziom - przelom)
    + poKresie * Math.max(0, Math.min(postac.poziom, ZASADY.szczytMocy) - ZASADY.kresMocy);
}

function silaAtaku() {
  const podstawa = Object.entries(klasa().obrazeniaZ).reduce((suma, [id, czesc]) => suma + statystyka(id) * czesc, 0);
  return podstawa + statystyka("inteligencja") * premia("zMagii") + statystyka("sila") * premia("zSily");
}

const procent = (x) => Math.round(x * 100) + "%";

// Pary [nazwa, wartość] do widoku Postać.
function opisPochodnych() {
  return [
    ["Atak", Math.round(silaAtaku() * mocKlasy() * (1 + premia("obrazenia")))], ["Życie", maksZycie()], ["Energia", `${maksEnergia()} (+${przyrostEnergii()} co turę)`],
    ["Trafienie", procent(szansaTrafienia())], ["Krytyk", procent(szansaKrytyka())], ["Unik", procent(szansaUniku())],
    ["Pancerz", procent(pancerz())], ["Zastraszenie", procent(zastraszenie())], ["Szczęście do łupów", procent(szczescie())],
    ...(klasa().moc.start === 1 ? [] : [["Moc klasy", procent(mocKlasy())]]),
  ];
}

// ---------- Automatyczne rozdawanie ----------

// Jedna liczba opisująca siłę postaci: obrażenia, trwałość i energia, razem z umiejętnościami i sprzętem.
function ocenaPostaci() {
  const obrazenia = (silaAtaku() + ZASADY.rozrzutObrazen / 2) * szansaTrafienia() * (1 + szansaKrytyka() * (ZASADY.mnoznikKrytyka - 1 + premia("mnoznikKrytyka")));
  const trwalosc = maksZycie() / ((1 - pancerz()) * (1 - szansaUniku()) * (1 - zastraszenie()));
  return obrazenia * trwalosc ** ZASADY.wagaTrwalosci * maksEnergia() ** ZASADY.wagaEnergii;
}

// Każdy punkt trafia tam, gdzie w tej chwili najbardziej wzmacnia postać. Zwraca, co dodano.
function rozdzielPunkty() {
  const { statystyki } = postac, dodane = {};
  while (postac.punkty > 0) {
    let najlepsza = "", wynik = -1;
    for (const id of Object.keys(statystyki)) {
      statystyki[id]++;
      const ocena = ocenaPostaci();
      statystyki[id]--;
      if (ocena > wynik) [najlepsza, wynik] = [id, ocena];
    }
    statystyki[najlepsza]++;
    postac.punkty--;
    dodane[najlepsza] = (dodane[najlepsza] || 0) + 1;
  }
  return dodane;
}

function rozdajAutomatycznie() {
  if (zajete || postac.punkty < 1) return;
  const przed = maksZycie(), dodane = rozdzielPunkty();
  postac.zycie += maksZycie() - przed;
  zapisz(`Rozdano punkty: ${opisPremii(dodane)}.`, "nagroda");
  rysuj();
  zapiszPostep();
}

// Oddaje punkty statystyk. Talenty też wracają do wyboru, bo zależą od statystyk. Umiejętności zostają.
function statystykiOdNowa() {
  postac.statystyki = { ...klasa().statystyki };
  postac.talenty = {};
  postac.punkty = (postac.poziom - 1) * ZASADY.punktyZaPoziom;
  postac.zycie = Math.min(postac.zycie, maksZycie());
}

// Oddaje punkty umiejętności razem z tym, co z nich wynika. Statystyki, talenty i biegłości zostają.
function umiejetnosciOdNowa() {
  Object.assign(postac, { umiejetnosci: {}, szlify: {}, specjalizacja: [], mistrzostwo: {} });
  postac.punktyUmiejetnosci = (postac.poziom - 1) * ZASADY.punktyDrzewka + punktyZaRozmiary();
  postac.zycie = Math.min(postac.zycie, maksZycie());
}
