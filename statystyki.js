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
      (klasa().cechy[rodzaj] || 0) + premiaEfektow(rodzaj) + premiaZestawow(rodzaj) + premiaRozwoju(rodzaj) + (wyprawa?.wplyw?.[rodzaj] || 0));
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
  const { start, naPoziom, przelom, poPrzelomie } = klasa().moc;
  return start + naPoziom * (postac.poziom - 1) + poPrzelomie * Math.max(0, postac.poziom - przelom);
}

function silaAtaku() {
  const podstawa = Object.entries(klasa().obrazeniaZ).reduce((suma, [id, czesc]) => suma + statystyka(id) * czesc, 0);
  return podstawa + statystyka("inteligencja") * premia("zMagii") + statystyka("sila") * premia("zSily");
}

const procent = (x) => Math.round(x * 100) + "%";

function opisPochodnych() {
  return [
    `Atak ${Math.round(silaAtaku() * mocKlasy() * (1 + premia("obrazenia")))}`, `trafienie ${procent(szansaTrafienia())}`,
    `krytyk ${procent(szansaKrytyka())}`, `unik ${procent(szansaUniku())}`,
    `pancerz ${procent(pancerz())}`, `zastraszenie ${procent(zastraszenie())}`,
  ].join(" · ") + (klasa().moc.naPoziom ? ` · moc czarów ${procent(mocKlasy())}` : "");
}

// Oddaje wszystkie punkty, żeby można było zbudować postać inaczej.
function rozdajOdNowa() {
  postac.statystyki = { ...klasa().statystyki };
  Object.assign(postac, { umiejetnosci: {}, specjalizacja: [], talenty: {}, mistrzostwo: {} }); // biegłości zostają
  postac.punkty = (postac.poziom - 1) * ZASADY.punktyZaPoziom;
  postac.punktyUmiejetnosci = postac.poziom - 1;
  postac.zycie = Math.min(postac.zycie, maksZycie());
}
