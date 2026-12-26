// Rozwój postaci poza drzewkiem: specjalizacje, talenty, mistrzostwo i biegłości.
// O tym, co jest dostępne, decyduje sposób prowadzenia postaci. Mistrzostwo, talenty i biegłości nie mają końca.

const ROZWOJ = {
  poziomSpecjalizacji: [10, 20], // na tych poziomach wybiera się pierwszy i drugi stopień
  punktyGalezi: [4, 6],          // tyle punktów w drodze: do specjalizacji (i połączenia) oraz do arcymistrza
  coIleTalent: 5,                // co tyle poziomów jeden talent, bez końca
  wzrostWymagan: 8,              // o tyle więcej statystyki wymaga każdy następny stopień talentu
  uzyciaBieglosci: 10,           // poziom n wymaga razem 10 × n² użyć
};

// Nazwy premii używane w opisach. Premie z listy LICZBOWE to zwykłe liczby, reszta to procenty.
const RODZAJE_PREMII = {
  obrazenia: "obrażenia", krytyk: "szansa na krytyk", mnoznikKrytyka: "siła krytyków", unik: "unik", celnosc: "celność",
  pancerz: "pancerz", zycieProc: "życie", energia: "energia", wampiryzm: "leczenie z obrażeń", kolce: "oddawane obrażenia",
  kontra: "szansa na ripostę", zatrucie: "trucizna przy trafieniu", mocTrucizny: "siła trucizny", oslabienie: "osłabienie zatrutych",
  zastraszenie: "zastraszenie", zdobycz: "lepsze znaleziska", leczenieProc: "leczenie po zabójstwie", zMagii: "magia dodana do ataku",
  zSily: "siła dodana do ataku", mnoznikCiosu: "siła ciosu klasy", slugaAtak: "atak szkieletu", slugaZycie: "życie szkieletu (część twojego)", slugaPancerz: "pancerz szkieletu", slugaOslona: "ściąganie ciosów na szkielet",
};
const LICZBOWE = ["energia"];
const opisRodzajow = (premie, razy = 1) => Object.entries(premie).map(([id, ile]) =>
  `${RODZAJE_PREMII[id]} ${ile > 0 ? "+" : "−"}${LICZBOWE.includes(id) ? Math.abs(ile * razy) : (Math.abs(ile * razy) * 100).toFixed(1).replace(".0", "").replace(".", ",") + "%"}`).join(", ");

// Kolejność jak drogi w umiejetnosci.js. premie: specjalizacja. mistrz: drugi stopień tej samej drogi.
// dalej: jeden poziom mistrzostwa. polaczenia "0-1": nazwa postaci, która łączy drogi 0 i 1.
const SPECJALIZACJE = {
  wojownik: { drogi: [
    { nazwa: "Rzeźnik", premie: { obrazenia: 0.12, pancerz: -0.03 }, arcy: "Pan wojny", mistrz: { obrazenia: 0.12, mnoznikKrytyka: 0.4 }, dalej: { obrazenia: 0.02 } },
    { nazwa: "Strażnik", premie: { pancerz: 0.06, zycieProc: 0.08 }, arcy: "Żywy bastion", mistrz: { zycieProc: 0.15, kolce: 0.3 }, dalej: { zycieProc: 0.02, kolce: 0.02 } },
    { nazwa: "Krzyżowiec", premie: { zMagii: 0.25, leczenieProc: 0.03 }, arcy: "Święty mściciel", mistrz: { zMagii: 0.4, wampiryzm: 0.05 }, dalej: { zMagii: 0.05, zycieProc: 0.01 } },
    { nazwa: "Czempion", premie: { zastraszenie: 0.06, energia: 15 }, arcy: "Legenda areny", mistrz: { zastraszenie: 0.05, obrazenia: 0.12, zdobycz: 0.2 }, dalej: { obrazenia: 0.01, energia: 4 } },
  ], polaczenia: { "0-1": "Stalowy barbarzyńca", "0-2": "Inkwizytor", "0-3": "Krwawy gladiator", "1-2": "Templariusz", "1-3": "Dowódca gwardii", "2-3": "Święty czempion" } },
  zabojca: { drogi: [
    { nazwa: "Egzekutor", premie: { krytyk: 0.07, zycieProc: -0.04 }, arcy: "Dłoń śmierci", mistrz: { krytyk: 0.06, mnoznikKrytyka: 0.5 }, dalej: { mnoznikKrytyka: 0.04 } },
    { nazwa: "Widmo", premie: { unik: 0.06, kontra: 0.15 }, arcy: "Nieuchwytny", mistrz: { unik: 0.06, kontra: 0.3, obrazenia: 0.06 }, dalej: { obrazenia: 0.01, zycieProc: 0.01 } },
    { nazwa: "Alchemik jadów", premie: { zatrucie: 0.1, oslabienie: 0.05 }, arcy: "Władca trucizn", mistrz: { zatrucie: 0.1, mocTrucizny: 0.5 }, dalej: { mocTrucizny: 0.06 } },
    { nazwa: "Szczęściarz", premie: { zdobycz: 0.2, wampiryzm: 0.04 }, arcy: "Król złodziei", mistrz: { zdobycz: 0.3, wampiryzm: 0.05, obrazenia: 0.08 }, dalej: { obrazenia: 0.01, zdobycz: 0.02 } },
  ], polaczenia: { "0-1": "Nocny łowca", "0-2": "Żądło", "0-3": "Najemnik", "1-2": "Mglisty wąż", "1-3": "Iluzjonista", "2-3": "Truciciel z dworu" } },
  mag: { drogi: [
    { nazwa: "Piromanta", premie: { obrazenia: 0.12, zycieProc: -0.04 }, arcy: "Pan płomieni", mistrz: { obrazenia: 0.12, mnoznikKrytyka: 0.4 }, dalej: { obrazenia: 0.02 } },
    { nazwa: "Kriomanta", premie: { pancerz: 0.05, mnoznikCiosu: 0.2 }, arcy: "Serce zimy", mistrz: { zycieProc: 0.12, mnoznikCiosu: 0.4 }, dalej: { mnoznikCiosu: 0.05, zycieProc: 0.01 } },
    { nazwa: "Czarnoksiężnik", premie: { wampiryzm: 0.04, zatrucie: 0.05 }, arcy: "Pożeracz dusz", mistrz: { wampiryzm: 0.05, mocTrucizny: 0.5, obrazenia: 0.05 }, dalej: { mocTrucizny: 0.04, obrazenia: 0.01 } },
    { nazwa: "Runiczny rycerz", premie: { zSily: 0.25, kolce: 0.1 }, arcy: "Arcymag wojny", mistrz: { zSily: 0.4, pancerz: 0.05 }, dalej: { zSily: 0.05, zycieProc: 0.01 } },
  ], polaczenia: { "0-1": "Mistrz żywiołów", "0-2": "Demonolog", "0-3": "Ognisty rycerz", "1-2": "Mroźny lisz", "1-3": "Lodowy strażnik", "2-3": "Mroczny templariusz" } },
  nekromanta: { drogi: [
    { nazwa: "Kościany pan", premie: { slugaAtak: 0.15, slugaZycie: 0.2 }, arcy: "Król umarłych", mistrz: { slugaAtak: 0.25, slugaZycie: 0.3 }, dalej: { slugaAtak: 0.03, slugaZycie: 0.03 } },
    { nazwa: "Żniwiarz", premie: { leczenieProc: 0.04, zastraszenie: 0.04 }, arcy: "Pasterz dusz", mistrz: { wampiryzm: 0.05, zycieProc: 0.15 }, dalej: { zycieProc: 0.02 } },
    { nazwa: "Siewca zarazy", premie: { zatrucie: 0.08, oslabienie: 0.05 }, arcy: "Czwarty jeździec", mistrz: { zatrucie: 0.08, mocTrucizny: 0.5 }, dalej: { mocTrucizny: 0.06 } },
    { nazwa: "Krwawy mag", premie: { obrazenia: 0.13, zycieProc: -0.05 }, arcy: "Pan krwi", mistrz: { obrazenia: 0.12, krytyk: 0.06 }, dalej: { obrazenia: 0.02 } },
  ], polaczenia: { "0-1": "Strażnik krypty", "0-2": "Dżumowy grabarz", "0-3": "Rzeźbiarz ciał", "1-2": "Szeptacz śmierci", "1-3": "Wampir", "2-3": "Skażona krew" } },
};

// wymaga: tyle własnych punktów statystyki (bez sprzętu). Talent można brać wiele razy, za każdym razem wymaga więcej.
const TALENTY = {
  krzepa: { ikona: "🐻", nazwa: "Niedźwiedzia krzepa", wymaga: { sila: 12 }, premie: { obrazenia: 0.06 } },
  lamacz: { ikona: "🦴", nazwa: "Łamacz kości", wymaga: { sila: 25 }, premie: { mnoznikKrytyka: 0.3 } },
  refleks: { ikona: "🐈", nazwa: "Koci refleks", wymaga: { zrecznosc: 12 }, premie: { unik: 0.04 } },
  odwet: { ikona: "🪶", nazwa: "Błyskawiczny odwet", wymaga: { zrecznosc: 25 }, premie: { kontra: 0.2, unik: 0.02 } },
  sokol: { ikona: "🦅", nazwa: "Sokole oko", wymaga: { celnosc: 12 }, premie: { krytyk: 0.05 } },
  punktZyciowy: { ikona: "🎯", nazwa: "Punkt życiowy", wymaga: { celnosc: 25 }, premie: { krytyk: 0.03, mnoznikKrytyka: 0.2 } },
  mur: { ikona: "🧱", nazwa: "Żywy mur", wymaga: { obrona: 12 }, premie: { pancerz: 0.04 } },
  zwierciadlo: { ikona: "🪞", nazwa: "Zwierciadło bólu", wymaga: { obrona: 25 }, premie: { kolce: 0.25 } },
  zdrowie: { ikona: "🐎", nazwa: "Końskie zdrowie", wymaga: { wytrzymalosc: 12 }, premie: { zycieProc: 0.08 } },
  oddech: { ikona: "🌬️", nazwa: "Drugi oddech", wymaga: { wytrzymalosc: 25 }, premie: { leczenieProc: 0.04, zycieProc: 0.04 } },
  biegacz: { ikona: "🏃", nazwa: "Długodystansowiec", wymaga: { kondycja: 12 }, premie: { energia: 25 } },
  niezmordowany: { ikona: "⚙️", nazwa: "Niezmordowany", wymaga: { kondycja: 25 }, premie: { energia: 15, obrazenia: 0.05 } },
  postrach: { ikona: "👹", nazwa: "Postrach", wymaga: { charyzma: 12 }, premie: { zastraszenie: 0.05 } },
  fart: { ikona: "🍀", nazwa: "Dziecko szczęścia", wymaga: { charyzma: 25 }, premie: { zdobycz: 0.25, obrazenia: 0.03 } },
  umysl: { ikona: "🧠", nazwa: "Bystry umysł", wymaga: { inteligencja: 12 }, premie: { mnoznikCiosu: 0.25 } },
  tajemna: { ikona: "📖", nazwa: "Wiedza tajemna", wymaga: { inteligencja: 25 }, premie: { obrazenia: 0.08 } },

  runicznaPiesc: { ikona: "👊", nazwa: "Runiczna pięść", wymaga: { sila: 14, inteligencja: 14 }, premie: { zMagii: 0.1, zSily: 0.1 } },
  taniecStali: { ikona: "💃", nazwa: "Taniec stali", wymaga: { sila: 14, zrecznosc: 14 }, premie: { obrazenia: 0.05, unik: 0.03 } },
  zywaTwierdza: { ikona: "🏰", nazwa: "Żywa twierdza", wymaga: { sila: 14, obrona: 14 }, premie: { pancerz: 0.03, obrazenia: 0.05 } },
  tytan: { ikona: "🗿", nazwa: "Tytan", wymaga: { sila: 14, wytrzymalosc: 14 }, premie: { zycieProc: 0.07, kolce: 0.1 } },
  fechmistrz: { ikona: "🤺", nazwa: "Fechmistrz", wymaga: { zrecznosc: 14, celnosc: 14 }, premie: { krytyk: 0.04, kontra: 0.15 } },
  lotr: { ikona: "🎭", nazwa: "Łotr o złotym sercu", wymaga: { zrecznosc: 14, charyzma: 14 }, premie: { zdobycz: 0.15, unik: 0.03 } },
  kalkulacja: { ikona: "♟️", nazwa: "Zimna kalkulacja", wymaga: { celnosc: 14, inteligencja: 14 }, premie: { krytyk: 0.04, celnosc: 0.04 } },
  krwawaMagia: { ikona: "🩸", nazwa: "Krwawa magia", wymaga: { inteligencja: 14, wytrzymalosc: 14 }, premie: { wampiryzm: 0.05 } },
  zrodlo: { ikona: "⛲", nazwa: "Źródło mocy", wymaga: { inteligencja: 14, kondycja: 14 }, premie: { energia: 15, mnoznikCiosu: 0.2 } },
  niezlomny: { ikona: "⛰️", nazwa: "Niezłomny", wymaga: { obrona: 14, wytrzymalosc: 14 }, premie: { zycieProc: 0.06, pancerz: 0.03 } },
  wodz: { ikona: "🚩", nazwa: "Wódz", wymaga: { charyzma: 14, kondycja: 14 }, premie: { zastraszenie: 0.04, energia: 15 } },
  klatwy: { ikona: "🕯️", nazwa: "Tkacz klątw", wymaga: { charyzma: 14, inteligencja: 14 }, premie: { zatrucie: 0.08, oslabienie: 0.06 } },
};

// Rosną same, zależnie od tego, jak walczysz. zywiol: premia działa tylko dla ciosów tym żywiołem.
const BIEGLOSCI = {
  ...Object.fromEntries(Object.keys(ZYWIOLY).map((id) => [id, { nazwa: ZYWIOLY[id], jak: "trafiaj tym żywiołem", zywiol: 0.015 }])),
  garda: { nazwa: "🛡️ garda", jak: "używaj Obrony", premie: { pancerz: 0.004 } },
  hart: { nazwa: "❤️ hart ciała", jak: "przyjmuj ciosy", premie: { zycieProc: 0.01 } },
  zwinnosc: { nazwa: "🍃 zwinność", jak: "unikaj ciosów", premie: { unik: 0.004 } },
};

// ---------- Zasady ----------

const drogaRozwoju = (i) => SPECJALIZACJE[postac.klasa].drogi[i];
const punktyWDrodze = (i) => UMIEJETNOSCI[postac.klasa][i].lista.reduce((suma, u) => suma + (postac.umiejetnosci[u.id] || 0), 0);
// Mistrzostwo nie wymaga szczytów, bo są na wybór.
const drogaPelna = (i, ile = DLUGOSC_DROGI) => UMIEJETNOSCI[postac.klasa][i].lista.slice(0, ile).every((u) => postac.umiejetnosci[u.id] === u.maks);
const poziomBieglosci = (id) => Math.floor(Math.sqrt((postac.bieglosci[id] || 0) / ROZWOJ.uzyciaBieglosci));
const wolneTalenty = () => Math.floor(postac.poziom / ROZWOJ.coIleTalent) - Object.values(postac.talenty).reduce((a, b) => a + b, 0);
const wymaganiaTalentu = (id) => Object.entries(TALENTY[id].wymaga).map(([s, ile]) => [s, ile + (postac.talenty[id] || 0) * ROZWOJ.wzrostWymagan]);
const talentDostepny = (id) => wymaganiaTalentu(id).every(([s, ile]) => postac.statystyki[s] >= ile);

// postac.specjalizacja to numery dróg: [0] po pierwszym wyborze, [0, 0] arcymistrz, [0, 1] połączenie dróg.
const stopienSpecjalizacji = () => postac.specjalizacja.length;
const wyborSpecjalizacji = () => stopienSpecjalizacji() < 2 && postac.poziom >= ROZWOJ.poziomSpecjalizacji[stopienSpecjalizacji()];
const punktyNaDroge = (i) => ROZWOJ.punktyGalezi[stopienSpecjalizacji() && postac.specjalizacja[0] === i ? 1 : 0];

function nazwaSpecjalizacji([a, b] = postac.specjalizacja) {
  if (a === undefined) return klasa().nazwa;
  if (b === undefined) return drogaRozwoju(a).nazwa;
  return a === b ? drogaRozwoju(a).arcy : SPECJALIZACJE[postac.klasa].polaczenia[[a, b].sort().join("-")];
}

const premieSpecjalizacji = () => postac.specjalizacja.map((i, stopien) =>
  drogaRozwoju(i)[stopien && i === postac.specjalizacja[0] ? "mistrz" : "premie"]);

function premiaRozwoju(rodzaj) {
  let suma = 0;
  for (const p of premieSpecjalizacji()) suma += p[rodzaj] || 0;
  for (const [id, ile] of Object.entries(postac.talenty)) suma += (TALENTY[id].premie[rodzaj] || 0) * ile;
  for (const [i, ile] of Object.entries(postac.mistrzostwo)) suma += (drogaRozwoju(i).dalej[rodzaj] || 0) * ile;
  for (const id of ["garda", "hart", "zwinnosc"]) suma += (BIEGLOSCI[id].premie[rodzaj] || 0) * poziomBieglosci(id);
  for (const [id, ile] of Object.entries(postac.szkielet)) suma += (CZESCI_SZKIELETU[id].premie[rodzaj] || 0) * ile;
  return suma;
}

const premiaBieglosci = (zywiol) => 1 + BIEGLOSCI[zywiol].zywiol * poziomBieglosci(zywiol);

function cwicz(id) {
  const przed = poziomBieglosci(id);
  postac.bieglosci[id] = (postac.bieglosci[id] || 0) + 1;
  if (poziomBieglosci(id) > przed) zapisz(`Biegłość rośnie: ${BIEGLOSCI[id].nazwa}, poziom ${przed + 1}.`, "nagroda");
}

// Każdy wybór działa tak samo: nowe maksimum życia od razu daje różnicę.
function rozwin(dozwolone, zmiana) {
  if (zajete || !dozwolone) return;
  const przed = maksZycie();
  zmiana();
  postac.zycie = Math.max(1, Math.min(maksZycie(), postac.zycie + Math.max(0, maksZycie() - przed)));
  sprawdzOsiagniecia();
  rysuj();
  zapiszPostep();
}

const wybierzSpecjalizacje = (i) => rozwin(wyborSpecjalizacji() && punktyWDrodze(i) >= punktyNaDroge(i), () => {
  postac.specjalizacja.push(i);
  zapisz(`Od teraz to ${nazwaSpecjalizacji()}!`, "nagroda");
});
const wybierzTalent = (id) => rozwin(wolneTalenty() > 0 && talentDostepny(id), () => { postac.talenty[id] = (postac.talenty[id] || 0) + 1; });
const rozwinMistrzostwo = (i) => rozwin(postac.punktyUmiejetnosci > 0 && drogaPelna(i), () => {
  const ile = ileNaraz(postac.punktyUmiejetnosci);
  postac.punktyUmiejetnosci -= ile;
  postac.mistrzostwo[i] = (postac.mistrzostwo[i] || 0) + ile;
});

// ---------- Rysowanie ----------

function rysujRozwoj() {
  const doWyboru = Math.max(0, wolneTalenty()) + (wyborSpecjalizacji() && [0, 1, 2, 3].some((i) => punktyWDrodze(i) >= punktyNaDroge(i)) ? 1 : 0);
  ustawLicznik("rozwoj", doWyboru);
  const drogi = UMIEJETNOSCI[postac.klasa].slice(0, 4), stopien = stopienSpecjalizacji();

  element("specjalizacja-opis").textContent = stopien === 2
    ? `${nazwaSpecjalizacji()}: ${premieSpecjalizacji().map((p) => opisRodzajow(p)).join(", ")}.`
    : (stopien ? `${nazwaSpecjalizacji()}: ${opisRodzajow(premieSpecjalizacji()[0])}. Drugi wybór: ta sama droga prowadzi do mistrza, a inna łączy się z nią w nową postać.`
      : "Dostępna jest ta droga, w którą inwestujesz punkty umiejętności.")
      + (postac.poziom < ROZWOJ.poziomSpecjalizacji[stopien] ? ` Wybór na poziomie ${ROZWOJ.poziomSpecjalizacji[stopien]}.` : "");
  element("specjalizacje").replaceChildren(...(stopien === 2 ? [] : drogi.map(({ galaz }, i) => {
    const ta = stopien && postac.specjalizacja[0] === i, d = drogaRozwoju(i), trzeba = punktyNaDroge(i), mam = punktyWDrodze(i);
    return kartaPrzedmiotu(ta ? "👑" : stopien ? "🔗" : "⭐", nazwaSpecjalizacji([...postac.specjalizacja, i]),
      [opisRodzajow(ta ? d.mistrz : d.premie), `${mam >= trzeba ? "✔" : "✘"} Punkty w drodze ${galaz}: ${mam} / ${trzeba}`],
      [przyciskSprzetu("Wybierz", "Wybierz: " + nazwaSpecjalizacji([...postac.specjalizacja, i]), "specjalizacja-" + i, () => wybierzSpecjalizacje(i), zajete || !wyborSpecjalizacji() || mam < trzeba)]);
  })));

  const wolne = wolneTalenty();
  element("talenty-opis").textContent = `Talenty do wybrania: ${Math.max(0, wolne)}. Następny na poziomie ${(Math.floor(postac.poziom / ROZWOJ.coIleTalent) + 1) * ROZWOJ.coIleTalent}. Liczą się twoje własne punkty statystyk, bez sprzętu.`;
  // Najpierw dostępne, potem te, do których najmniej brakuje.
  const brak = (id) => wymaganiaTalentu(id).reduce((suma, [s, ile]) => suma + Math.max(0, ile - postac.statystyki[s]), 0);
  element("talenty").replaceChildren(...Object.keys(TALENTY).sort((a, b) => brak(a) - brak(b)).map((id) => {
    const t = TALENTY[id], mam = postac.talenty[id] || 0;
    return kartaPrzedmiotu(t.ikona, t.nazwa + (mam ? `, stopień ${mam}` : ""), [opisRodzajow(t.premie),
      wymaganiaTalentu(id).map(([s, ile]) => `${postac.statystyki[s] >= ile ? "✔" : "✘"} ${OPISY_STATYSTYK[s].nazwa} ${postac.statystyki[s]} / ${ile}`).join(", ")],
    [przyciskSprzetu("Wybierz", "Talent: " + t.nazwa, "talent-" + id, () => wybierzTalent(id), zajete || wolne < 1 || !talentDostepny(id))], mam ? "zalozony" : talentDostepny(id) ? "" : "puste");
  }));

  const naraz = Math.max(1, ileNaraz(postac.punktyUmiejetnosci));
  element("mistrzostwo-punkty").textContent = `Punkty umiejętności do wydania: ${postac.punktyUmiejetnosci}`;
  element("mistrzostwo").replaceChildren(...drogi.map(({ galaz }, i) => {
    const mam = postac.mistrzostwo[i] || 0, { dalej } = drogaRozwoju(i);
    return kartaPrzedmiotu("♾️", `${galaz}, mistrzostwo ${mam}`, [`Każdy poziom: ${opisRodzajow(dalej)}`, naraz > 1 ? `To kliknięcie: ${opisRodzajow(dalej, naraz)}` : "", mam ? `Razem: ${opisRodzajow(dalej, mam)}` : "",
      drogaPelna(i) ? "" : "✘ Najpierw rozwiń w pełni 8 pierwszych umiejętności tej drogi"],
    [przyciskSprzetu("+" + naraz, "Mistrzostwo: " + galaz, "mistrzostwo-" + i, () => rozwinMistrzostwo(i), zajete || !postac.punktyUmiejetnosci || !drogaPelna(i))], mam ? "zalozony" : "");
  }));

  element("bieglosci").replaceChildren(...Object.entries(BIEGLOSCI).map(([id, b]) => {
    const poziom = poziomBieglosci(id), wiersz = napis("li", "");
    const pasek = document.createElement("progress"), prog = (n) => ROZWOJ.uzyciaBieglosci * n * n, ile = postac.bieglosci[id] || 0;
    ustawPasek(pasek, ile - prog(poziom), prog(poziom + 1) - prog(poziom));
    pasek.setAttribute("aria-label", b.nazwa);
    wiersz.append(napis("strong", `${b.nazwa}, poziom ${poziom}`),
      napis("span", `${b.zywiol ? opisRodzajow({ obrazenia: b.zywiol }, poziom) : opisRodzajow(b.premie, poziom)} · ${b.jak} (${ile} / ${prog(poziom + 1)})`, "przygaszony"), pasek);
    return wiersz;
  }));
}
