// Miasto: kupiec, kowal i karczma. Tu wydaje się złoto.

const CENY = {
  sprzedaz: { zwykly: 5, solidny: 8, rzadki: 15, epicki: 35, legendarny: 80, mityczny: 200 },
  narzutKupca: 4,   // tyle razy drożej kupiec sprzedaje, niż skupuje
  mikstura: 12, posilek: 25, ulepszenie: 25,
};
const MAKS_ZAPAS = 3;       // dodatkowe mikstury na następną wyprawę
const PREMIA_POSILKU = 0.15;

// atak: część twojego ataku. leczenie: część twojego życia co turę. ogluszenie: szansa przy ciosie.
const TOWARZYSZE = {
  wilk: { nazwa: "Wilk", cena: 80, atak: 0.25, opis: "Gryzie wroga co turę." },
  giermek: { nazwa: "Giermek", cena: 120, atak: 0.08, leczenie: 0.03, opis: "Opatruje twoje rany co turę i trochę walczy." },
  duszek: { nazwa: "Duszek", cena: 150, atak: 0.12, ogluszenie: 0.15, opis: "Atakuje słabiej, ale czasem ogłusza." },
};
const MAKS_POZIOM_TOWARZYSZA = 10;

// Ceny rosną z postępem w grze, a charyzma i dobra reputacja je obniżają.
const cenaWMiescie = (podstawa) => Math.max(1, Math.round(podstawa * (1 + (stopienRzemiosla() - 1) * 0.5) * (1 - rabat()) * mnoznikCen()));
const wartosc = (p) => CENY.sprzedaz[p.jakosc] * (1 + (p.stopien - 1) * 0.5);
const cenaSprzedazy = (p) => Math.round(wartosc(p) * mnoznikPasera());
const cenaKupna = (p) => Math.round(wartosc(p) * CENY.narzutKupca * (1 - rabat()) * mnoznikCen());

function wejdzDoMiasta() {
  if (!postac.sklep) postac.sklep = Array.from({ length: 4 }, () => stworzPrzedmiot(losowyTyp(), stopienRzemiosla(), losujJakosc("solidny")));
  uzupelnijZlecenia();
  wyprawa = { etap: "miasto", loch: wyprawa.loch };
  return pokazKomnate();
}

// Każdy zakup działa tak samo: sprawdza złoto, pobiera je i zapisuje grę.
function zaplac(cena, dzialanie) {
  if (zajete || wyprawa.etap !== "miasto" || postac.zloto < cena) return;
  postac.zloto -= cena;
  dzialanie();
  poZmianieSprzetu();
}

function kup(numer) {
  const p = postac.sklep[numer];
  if (plecakPelny()) return;
  zaplac(cenaKupna(p), () => {
    postac.sklep.splice(numer, 1);
    postac.plecak.push(p);
    zapisz(`Kupujesz: ${wzorPrzedmiotu(p).nazwa}. Szukaj w plecaku.`, "nagroda");
  });
}

function sprzedaj(numer) {
  const p = postac.plecak[numer];
  if (zajete || wyprawa.etap !== "miasto" || p.blokada) return;
  postac.plecak.splice(numer, 1);
  wyjmijRuny(p);
  zapisz(`Sprzedajesz: ${wzorPrzedmiotu(p).nazwa}.`);
  dodajZloto(cenaSprzedazy(p));
  poZmianieSprzetu();
}

// ---------- Kowal ----------

const kosztUlepszenia = (p) => ({ zloto: Math.round(CENY.ulepszenie * p.stopien * (1 - rabat()) * mnoznikCen()), ruda: 1 + p.stopien });

function blokadaUlepszenia(p) {
  const { zloto, ruda } = kosztUlepszenia(p);
  if (p.stopien > stopienRzemiosla()) return "Kowal lepiej nie potrafi. Ukończ trudniejszy loch.";
  if (postac.zloto < zloto) return "Za mało złota";
  return (postac.materialy.ruda || 0) < ruda ? "Za mało rudy" : "";
}

function premiePoUlepszeniu(p) {
  const wzrost = (s) => 1 + (s - 1) * ZASADY.przyrostPremii;
  const [glowna] = Object.keys(wzorPrzedmiotu(p).premie);
  return Object.fromEntries(Object.entries(p.premie).map(([id, ile]) =>
    [id, ile < 0 ? ile : Math.max(ile + (id === glowna ? 1 : 0), Math.round(ile * wzrost(p.stopien + 1) / wzrost(p.stopien)))]));
}

function ulepsz(miejsce) {
  const p = postac.ekwipunek[miejsce];
  if (!p || blokadaUlepszenia(p)) return;
  const { zloto, ruda } = kosztUlepszenia(p);
  zaplac(zloto, () => {
    postac.materialy.ruda -= ruda;
    p.premie = premiePoUlepszeniu(p);
    p.stopien++;
    zapisz(`Kowal ulepsza: ${wzorPrzedmiotu(p).nazwa}, ranga ${p.stopien}.`, "nagroda");
  });
}

// ---------- Karczma i towarzysze ----------

const towarzysz = () => postac.towarzysz && TOWARZYSZE[postac.towarzysz];
const silaTowarzysza = (id) => 1 + ((postac.towarzysze[id]?.poziom || 1) - 1) * 0.08;

function wybierzTowarzysza(id) {
  const zmien = () => {
    postac.towarzysze[id] ||= { poziom: 1, walki: 0 };
    postac.towarzysz = id;
    zapisz(`${TOWARZYSZE[id].nazwa} idzie z tobą.`, "nagroda");
  };
  zaplac(postac.towarzysze[id] ? 0 : TOWARZYSZE[id].cena, zmien);
}

// Towarzysz rośnie w siłę po wygranych walkach.
function doswiadczenieTowarzysza() {
  if (!towarzysz()) return;
  const t = postac.towarzysze[postac.towarzysz];
  if (t.poziom >= MAKS_POZIOM_TOWARZYSZA || ++t.walki < t.poziom * 3) return;
  t.walki = 0;
  t.poziom++;
  zapisz(`${towarzysz().nazwa} awansuje na poziom ${t.poziom}!`, "nagroda");
}

async function turaTowarzysza() {
  if (!towarzysz()) return;
  const { nazwa, atak, leczenie, ogluszenie } = towarzysz(), sila = silaTowarzysza(postac.towarzysz);
  if (leczenie) ulecz(Math.round(maksZycie() * leczenie * sila));
  poprawCel();
  const { cel } = wyprawa;
  const obrazenia = Math.max(1, Math.round(silaAtaku() * mocKlasy() * (1 + premia("obrazenia")) * atak * sila));
  await atakWrecz(element("towarzysz"), polaWrogow()[cel], () => {
    zabierzZycie(cel, obrazenia);
    zapisz(`${nazwa} zadaje ${obrazenia} obrażeń.`);
    if (ogluszenie && wyprawa.wrogowie[cel].zycie > 0 && Math.random() < ogluszenie) oglusz(cel, 1);
  });
  await pochowajPokonanych();
}

// Rzeczy kupione w mieście działają przez jedną wyprawę.
function zapasyNaWyprawe() {
  const eliksiry = postac.eliksiry.map((id) => ELIKSIRY[id].premie);
  const zapasy = { mikstury: ZASADY.miksturyNaWyprawe + postac.zapas, wplyw: postac.posilek ? { zycieProc: PREMIA_POSILKU } : {} };
  for (const premie of eliksiry) for (const [id, ile] of Object.entries(premie)) zapasy.wplyw[id] = (zapasy.wplyw[id] || 0) + ile;
  zapasy.wypite = postac.eliksiry;
  Object.assign(postac, { eliksiry: [], zapas: 0, posilek: false, sklep: null });
  return zapasy;
}

// ---------- Rysowanie ----------

function rysujMiasto() {
  const wMiescie = wyprawa.etap === "miasto";
  element("miasto").hidden = !wMiescie;
  if (!wMiescie) return;
  postawBudynki();
  rysujZlecenia();
  const zakup = (tekst, klucz, cena, dzialanie, blokada) =>
    przyciskSprzetu(cena ? `${tekst} · ${cena} 🪙` : tekst, tekst, klucz, dzialanie, zajete || postac.zloto < cena || Boolean(blokada));

  const cenaMikstury = cenaWMiescie(CENY.mikstura), cenaPosilku = cenaWMiescie(CENY.posilek);
  element("kupiec").replaceChildren(
    kartaPrzedmiotu(ikonaMaterialu("mikstura"), "Mikstura na drogę", [`Zapas na następną wyprawę: ${postac.zapas} / ${MAKS_ZAPAS}`],
      [zakup("Kup", "kup-miksture", cenaMikstury, () => zaplac(cenaMikstury, () => postac.zapas++), postac.zapas >= MAKS_ZAPAS)]),
    ...(postac.sklep || []).map((p, i) => {
      const { miejsce } = wzorPrzedmiotu(p);
      return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), [`${MIEJSCA[miejsce]}, ${JAKOSCI[p.jakosc].nazwa.toLowerCase()}, ranga ${p.stopien}`, opisPremii(premieRazem(p)), opisEfektow(p), opisGniazd(p), opisZestawu(p), porownanie(p), plecakPelny() ? "Plecak jest pełny" : ""],
        [zakup("Kup", "kup-" + i, cenaKupna(p), () => kup(i), plecakPelny())], "j-" + p.jakosc);
    }));

  const zalozone = Object.entries(postac.ekwipunek).filter(([, p]) => p);
  element("kowal").replaceChildren(...(zalozone.length ? zalozone.map(([miejsce, p]) => {
    const { zloto, ruda } = kosztUlepszenia(p), blokada = blokadaUlepszenia(p);
    return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), [`Ranga ${p.stopien} → ${p.stopien + 1}`, opisPremii(premieRazem({ ...p, stopien: p.stopien + 1, premie: premiePoUlepszeniu(p) })), `Koszt: ${zloto} 🪙, ${MATERIALY.ruda.ikona} ${ruda}`, blokada],
      [przyciskSprzetu("Ulepsz", "Ulepsz: " + wzorPrzedmiotu(p).nazwa, "ulepsz-" + miejsce, () => ulepsz(miejsce), zajete || Boolean(blokada))], "j-" + p.jakosc);
  }) : [napis("li", "Załóż sprzęt, który chcesz ulepszyć.", "przygaszony")]));

  element("karczma").replaceChildren(
    kartaPrzedmiotu(ikonaMaterialu("posilek"), "Ciepły posiłek", [postac.posilek ? "Zjedzony. Działa w następnej wyprawie." : `Życie +${procent(PREMIA_POSILKU)} przez całą następną wyprawę.`],
      [zakup("Zjedz", "posilek", cenaPosilku, () => zaplac(cenaPosilku, () => { postac.posilek = true; }), postac.posilek)]),
    ...Object.entries(TOWARZYSZE).map(([id, t]) => {
      const mam = postac.towarzysze[id], idzie = postac.towarzysz === id;
      const obraz = document.createElement("canvas");
      narysuj(obraz, id);
      return kartaPrzedmiotu(obraz, t.nazwa + (mam ? `, poziom ${mam.poziom}` : ""), [t.opis, mam ? "" : "Rośnie w siłę po wygranych walkach. Tylko jeden towarzysz naraz."],
        [zakup(idzie ? "Idzie z tobą" : mam ? "Zabierz" : "Najmij", "towarzysz-" + id, mam ? 0 : t.cena, () => wybierzTowarzysza(id), idzie)], idzie ? "j-legendarny" : "");
    }));
}

function postawTowarzysza() {
  const pole = element("towarzysz");
  pole.hidden = !towarzysz();
  if (towarzysz()) narysuj(pole.querySelector("canvas"), postac.towarzysz);
}
