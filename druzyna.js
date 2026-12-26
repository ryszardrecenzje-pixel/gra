// Drużyna: do dwóch towarzyszy naraz, każdy z własnym drzewkiem i biżuterią.
// postac.druzyna to lista id. postac.towarzysze[id] to { poziom, walki, rozwoj: { id: poziom }, sprzet: { pierscien, amulet } }.

const DRUZYNA = {
  maks: 2,
  silaWeDwoje: 0.65,        // gdy idzie dwóch, każdy walczy trochę słabiej
  drugieMiejsce: "swiatynia", // po ukończeniu tego lochu można zabrać drugiego towarzysza
  wzrostSily: 0.08,
  maksPoziom: 10,
  silaSprzetu: { zwykly: 0.03, solidny: 0.05, rzadki: 0.08, epicki: 0.12, legendarny: 0.17, mityczny: 0.25 },
};
const MIEJSCA_TOWARZYSZA = ["pierscien", "amulet"];

// atak: część twojego ataku. leczenie: część twojego życia co turę. ogluszenie: szansa przy ciosie. zatrucie: część obrażeń.
// warunek: reputacja potrzebna, żeby z tobą poszedł.
// rozwoj: cecha dodaje do pól wyżej, a premie działają na ciebie (rodzaje w umiejetnosci.js).
const TOWARZYSZE = {
  wilk: { nazwa: "Wilk", cena: 80, atak: 0.25, opis: "Gryzie wroga co turę.", rozwoj: {
    kly: { ikona: "🦷", nazwa: "Ostre kły", opis: "Atak wilka +4%", cecha: { atak: 0.04 } },
    rany: { ikona: "🩸", nazwa: "Szarpane rany", opis: "Ugryzienie zatruwa ranę: +12% obrażeń co turę", cecha: { zatrucie: 0.12 } },
    wataha: { ikona: "🌕", nazwa: "Instynkt watahy", opis: "Twoja szansa na krytyk +1,5%", premie: { krytyk: 0.015 } },
  } },
  giermek: { nazwa: "Giermek", cena: 120, atak: 0.08, leczenie: 0.03, opis: "Opatruje twoje rany co turę i trochę walczy.", rozwoj: {
    opatrunki: { ikona: "🩹", nazwa: "Czyste opatrunki", opis: "Leczenie co turę +0,6% życia", cecha: { leczenie: 0.006 } },
    szermierka: { ikona: "🗡️", nazwa: "Lekcje szermierki", opis: "Atak giermka +4%", cecha: { atak: 0.04 } },
    zbroja: { ikona: "🛡️", nazwa: "Polerowanie zbroi", opis: "Twój pancerz +1,5%", premie: { pancerz: 0.015 } },
  } },
  duszek: { nazwa: "Duszek", cena: 150, atak: 0.12, ogluszenie: 0.15, opis: "Atakuje słabiej, ale czasem ogłusza.", rozwoj: {
    psikus: { ikona: "💫", nazwa: "Złośliwy psikus", opis: "Szansa na ogłuszenie +3%", cecha: { ogluszenie: 0.03 } },
    blask: { ikona: "✨", nazwa: "Zimny blask", opis: "Atak duszka +4%", cecha: { atak: 0.04 } },
    natchnienie: { ikona: "⚡", nazwa: "Natchnienie", opis: "Twoja energia +4", premie: { energia: 4 } },
  } },
  paladynka: { nazwa: "Paladynka", cena: 400, atak: 0.18, leczenie: 0.015, opis: "Bije światłem i lekko leczy. Idzie tylko z kimś szanowanym.", warunek: 30, rozwoj: {
    miecz: { ikona: "🌟", nazwa: "Miecz światła", opis: "Atak paladynki +4%", cecha: { atak: 0.04 } },
    modlitwa: { ikona: "🙏", nazwa: "Modlitwa", opis: "Leczenie co turę +0,5% życia", cecha: { leczenie: 0.005 } },
    przysiega: { ikona: "❤️", nazwa: "Przysięga", opis: "Twoje życie +3%", premie: { zycieProc: 0.03 } },
  } },
  lotrzyca: { nazwa: "Łotrzyca", cena: 400, atak: 0.24, zatrucie: 0.15, opis: "Szybkie, zatrute noże. Idzie tylko z kimś o złej sławie.", warunek: -30, rozwoj: {
    noze: { ikona: "🔪", nazwa: "Drugi nóż", opis: "Atak łotrzycy +4%", cecha: { atak: 0.04 } },
    trucizna: { ikona: "☠️", nazwa: "Własna mieszanka", opis: "Trucizna: +12% obrażeń co turę", cecha: { zatrucie: 0.12 } },
    kieszenie: { ikona: "🪙", nazwa: "Lepkie palce", opis: "Lepsze znaleziska +5%", premie: { zdobycz: 0.05 } },
  } },
};
const MAKS_ROZWOJU = 4;

const nowyTowarzysz = () => ({ poziom: 1, walki: 0, rozwoj: {}, sprzet: {} });
const miejscaWDruzynie = () => (przeszedl(DRUZYNA.drugieMiejsce) ? DRUZYNA.maks : 1);
const pasujeReputacja = ({ warunek }) => !warunek || (warunek > 0 ? postac.reputacja >= warunek : postac.reputacja <= warunek);
const punktyTowarzysza = (id) => {
  const t = postac.towarzysze[id];
  return t.poziom - 1 - Object.values(t.rozwoj).reduce((a, b) => a + b, 0);
};
const mocSprzetu = (p) => DRUZYNA.silaSprzetu[p.jakosc] * Math.min(1, p.stopien / stopienRzemiosla());
function silaTowarzysza(id) {
  const t = postac.towarzysze[id];
  const zeSprzetu = Object.values(t.sprzet).reduce((suma, p) => suma + mocSprzetu(p), 0);
  return silaZKoszar() * (1 + (t.poziom - 1) * DRUZYNA.wzrostSily) * (1 + zeSprzetu) * (postac.druzyna.length > 1 ? DRUZYNA.silaWeDwoje : 1);
}
// Pole towarzysza (atak, leczenie…) razem z rozwojem.
const cechaTowarzysza = (id, cecha) => Object.entries(TOWARZYSZE[id].rozwoj)
  .reduce((suma, [u, { cecha: c }]) => suma + (c?.[cecha] || 0) * (postac.towarzysze[id].rozwoj[u] || 0), TOWARZYSZE[id][cecha] || 0);
const premiaDruzyny = (rodzaj) => postac.druzyna.reduce((suma, id) => Object.entries(TOWARZYSZE[id].rozwoj)
  .reduce((s, [u, { premie }]) => s + (premie?.[rodzaj] || 0) * (postac.towarzysze[id].rozwoj[u] || 0), suma), 0);

const spokojnyEtap = () => !zajete && ["obóz", "miasto"].includes(wyprawa.etap);

// Zabiera albo odsyła towarzysza. Gdy brakuje miejsca, nowy zastępuje tego, który idzie najdłużej.
function przelaczTowarzysza(id) {
  if (!spokojnyEtap() || !postac.towarzysze[id]) return;
  if (postac.druzyna.includes(id)) {
    postac.druzyna = postac.druzyna.filter((x) => x !== id);
    zapisz(`${TOWARZYSZE[id].nazwa} zostaje w karczmie.`);
  } else {
    if (!pasujeReputacja(TOWARZYSZE[id])) return;
    postac.druzyna = [...postac.druzyna, id].slice(-miejscaWDruzynie());
    zapisz(`${TOWARZYSZE[id].nazwa} idzie z tobą.`, "nagroda");
  }
  poZmianieSprzetu();
}

function najmij(id) {
  if (postac.towarzysze[id] || !pasujeReputacja(TOWARZYSZE[id])) return;
  zaplac(TOWARZYSZE[id].cena, () => {
    postac.towarzysze[id] = nowyTowarzysz();
    postac.druzyna = [...postac.druzyna, id].slice(-miejscaWDruzynie());
    zapisz(`${TOWARZYSZE[id].nazwa} idzie z tobą.`, "nagroda");
  });
}

// Kto nie zgadza się z twoją reputacją, odchodzi do karczmy przed następną wyprawą.
function sprawdzDruzyne() {
  for (const id of postac.druzyna.filter((x) => !pasujeReputacja(TOWARZYSZE[x]))) {
    zapisz(`${TOWARZYSZE[id].nazwa} nie chce iść z kimś o takiej reputacji i zostaje w karczmie.`, "rana");
    postac.druzyna = postac.druzyna.filter((x) => x !== id);
  }
}

function rozwinTowarzysza(id, umiejetnosc) {
  const { rozwoj } = postac.towarzysze[id];
  if (wWalce() || punktyTowarzysza(id) < 1 || (rozwoj[umiejetnosc] || 0) >= MAKS_ROZWOJU) return;
  rozwoj[umiejetnosc] = (rozwoj[umiejetnosc] || 0) + 1;
  poZmianieSprzetu();
}

function cofnijRozwoj(id) {
  if (wWalce()) return;
  postac.towarzysze[id].rozwoj = {};
  poZmianieSprzetu();
}

// Najlepsza biżuteria z plecaka, której nie zablokowano kłódką.
const najlepszaDla = (miejsce) => postac.plecak.filter((p) => !p.blokada && wzorPrzedmiotu(p).miejsce === miejsce)
  .reduce((a, b) => (!a || mocSprzetu(b) > mocSprzetu(a) ? b : a), null);

function dajSprzet(id, miejsce) {
  const { sprzet } = postac.towarzysze[id], nowy = najlepszaDla(miejsce);
  if (wWalce() || !nowy) return;
  postac.plecak.splice(postac.plecak.indexOf(nowy), 1);
  if (sprzet[miejsce]) postac.plecak.push(sprzet[miejsce]);
  sprzet[miejsce] = nowy;
  poZmianieSprzetu();
}

function zabierzSprzet(id, miejsce) {
  const { sprzet } = postac.towarzysze[id];
  if (wWalce() || !sprzet[miejsce] || plecakPelny()) return;
  postac.plecak.push(sprzet[miejsce]);
  delete sprzet[miejsce];
  poZmianieSprzetu();
}

// Towarzysze rosną w siłę po wygranych walkach.
function doswiadczenieTowarzysza() {
  for (const id of postac.druzyna) {
    const t = postac.towarzysze[id];
    if (t.poziom >= DRUZYNA.maksPoziom || ++t.walki < t.poziom * 3) continue;
    t.walki = 0;
    t.poziom++;
    zapisz(`${TOWARZYSZE[id].nazwa} awansuje na poziom ${t.poziom}! Ma punkt do wydania w widoku Drużyna.`, "nagroda");
  }
}

// ---------- Walka ----------

const POLA_TOWARZYSZY = ["towarzysz", "towarzysz-2"];
const poleTowarzysza = (id) => element(POLA_TOWARZYSZY[postac.druzyna.indexOf(id)]);
const MIEJSCE_TOWARZYSZA = [12, 3]; // procent szerokości pola

async function turaTowarzyszy() {
  for (const id of [...postac.druzyna]) if (zywi().length) await turaTowarzysza(id);
}

async function turaTowarzysza(id) {
  const { nazwa } = TOWARZYSZE[id], sila = silaTowarzysza(id), cecha = (c) => cechaTowarzysza(id, c);
  if (cecha("leczenie")) ulecz(Math.round(maksZycie() * cecha("leczenie") * sila));
  poprawCel();
  const { cel } = wyprawa, wrog = wyprawa.wrogowie[cel];
  const obrazenia = Math.max(1, Math.round(silaAtaku() * mocKlasy() * (1 + premia("obrazenia")) * cecha("atak") * sila));
  await atakWrecz(poleTowarzysza(id), polaWrogow()[cel], () => {
    zabierzZycie(cel, obrazenia);
    zapisz(`${nazwa} zadaje ${obrazenia} obrażeń.`);
    if (wrog.zycie <= 0) return;
    const jad = Math.round(obrazenia * cecha("zatrucie"));
    if (jad > 0) wrog.trucizna = { ile: Math.max(jad, wrog.trucizna?.ile || 0), tury: ZASADY.turyTrucizny };
    if (Math.random() < cecha("ogluszenie")) oglusz(cel, 1);
  });
  await pochowajPokonanych();
}

function postawTowarzyszy() {
  POLA_TOWARZYSZY.forEach((pole, i) => {
    const id = postac.druzyna[i];
    element(pole).hidden = !id;
    if (id) narysuj(element(pole).querySelector("canvas"), id);
  });
}

// ---------- Widok Drużyna ----------

function rysujDruzyne() {
  const mam = Object.keys(TOWARZYSZE).filter((id) => postac.towarzysze[id]);
  ustawLicznik("druzyna", mam.reduce((suma, id) => suma + punktyTowarzysza(id), 0));
  element("druzyna-opis").textContent = !mam.length ? "Nikt jeszcze z tobą nie idzie. Towarzyszy najmiesz w mieście, w karczmie."
    : miejscaWDruzynie() > 1 ? `Możesz zabrać dwóch towarzyszy. Gdy idą we dwójkę, każde walczy z siłą ${Math.round(DRUZYNA.silaWeDwoje * 100)}%.`
      : `Drugiego towarzysza zabierzesz po ukończeniu lochu: ${LOCHY[DRUZYNA.drugieMiejsce].nazwa}.`;
  element("druzyna").replaceChildren(...mam.map(kartaTowarzysza));
}

function kartaTowarzysza(id) {
  const wzor = TOWARZYSZE[id], t = postac.towarzysze[id], idzie = postac.druzyna.includes(id), punkty = punktyTowarzysza(id);
  const karta = napis("article", "", "karta-towarzysza" + (idzie ? " idzie" : "")), obraz = document.createElement("canvas");
  narysuj(obraz, id);
  const naglowek = napis("div", "", "towarzysz-naglowek"), opis = napis("div", "");
  opis.append(napis("h3", `${wzor.nazwa}, poziom ${t.poziom}`),
    napis("p", `${wzor.opis} Siła ${Math.round(silaTowarzysza(id) * 100)}%.`, "przygaszony"),
    napis("p", t.poziom < DRUZYNA.maksPoziom ? `Wygrane walki do awansu: ${t.walki} / ${t.poziom * 3}` : "Najwyższy poziom", "przygaszony"));
  naglowek.append(obraz, opis, przyciskSprzetu(idzie ? "Zostaw w karczmie" : pasujeReputacja(wzor) ? "Zabierz ze sobą" : "Nie chce iść", `${wzor.nazwa}: ${idzie ? "zostaw" : "zabierz"}`,
    "druzyna-" + id, () => przelaczTowarzysza(id), !spokojnyEtap() || (!idzie && !pasujeReputacja(wzor))));

  const drzewko = napis("ul", "");
  drzewko.append(...Object.entries(wzor.rozwoj).map(([u, { ikona, nazwa, opis: tekst }]) => {
    const poziom = t.rozwoj[u] || 0;
    return kartaPrzedmiotu(ikona, `${nazwa} ${poziom}/${MAKS_ROZWOJU}`, [tekst],
      [przyciskSprzetu("+", "Rozwiń: " + nazwa, `rozwoj-${id}-${u}`, () => rozwinTowarzysza(id, u), wWalce() || punkty < 1 || poziom >= MAKS_ROZWOJU)], poziom ? "j-solidny" : "");
  }));
  const sprzet = napis("ul", "");
  sprzet.append(...MIEJSCA_TOWARZYSZA.map((m) => {
    const p = t.sprzet[m], nowy = najlepszaDla(m), lepszy = nowy && (!p || mocSprzetu(nowy) > mocSprzetu(p));
    return kartaPrzedmiotu(p ? ikonaPrzedmiotu(p) : "➖", p ? tytulPrzedmiotu(p) : MIEJSCA[m],
      [p ? `Siła towarzysza +${Math.round(mocSprzetu(p) * 100)}%` : "Puste miejsce", lepszy ? `W plecaku: ${wzorPrzedmiotu(nowy).nazwa}, siła +${Math.round(mocSprzetu(nowy) * 100)}%` : ""],
      [...(lepszy ? [przyciskSprzetu("Daj najlepszy", `${wzor.nazwa}: daj ${MIEJSCA[m]}`, `daj-${id}-${m}`, () => dajSprzet(id, m), wWalce())] : []),
        ...(p ? [przyciskSprzetu("Zabierz", `${wzor.nazwa}: zabierz ${MIEJSCA[m]}`, `odbierz-${id}-${m}`, () => zabierzSprzet(id, m), wWalce() || plecakPelny())] : [])], p ? "j-" + p.jakosc : "puste");
  }));
  const dwie = napis("div", "", "dwie-kolumny"), lewa = napis("div", ""), prawa = napis("div", "");
  lewa.append(napis("h4", punkty ? `Drzewko: punkty do wydania ${punkty}` : "Drzewko: punkt za każdy poziom"), drzewko);
  if (Object.keys(t.rozwoj).length) lewa.append(przyciskSprzetu("Rozdaj punkty od nowa", `${wzor.nazwa}: rozdaj punkty od nowa`, "cofnij-" + id, () => cofnijRozwoj(id), wWalce()));
  prawa.append(napis("h4", "Biżuteria z twojego plecaka"), sprzet);
  dwie.append(lewa, prawa);
  karta.append(naglowek, dwie);
  return karta;
}

// ---------- Karczma ----------

const kartyWKarczmie = () => Object.entries(TOWARZYSZE).map(([id, t]) => {
  const mam = postac.towarzysze[id], idzie = postac.druzyna.includes(id), chce = pasujeReputacja(t);
  const obraz = document.createElement("canvas");
  narysuj(obraz, id);
  return kartaPrzedmiotu(obraz, t.nazwa + (mam ? `, poziom ${mam.poziom}` : ""),
    [t.opis, chce ? "" : `Wymaga reputacji ${t.warunek > 0 ? "co najmniej" : "najwyżej"} ${zeZnakiem(t.warunek)}.`, mam ? "" : "Rośnie w siłę po wygranych walkach."],
    [przyciskSprzetu(idzie ? "Idzie z tobą" : mam ? "Zabierz" : `Najmij · ${t.cena} 🪙`, t.nazwa, "towarzysz-" + id, () => (mam ? przelaczTowarzysza(id) : najmij(id)),
      zajete || idzie || !chce || (!mam && postac.zloto < t.cena))], idzie ? "j-legendarny" : "");
});
