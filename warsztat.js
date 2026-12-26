// Rzemiosło: poziom rzemieślnika, wymagania jakości, półprodukty, alchemia, runy i ulepszanie sprzętu.

const WARSZTAT = {
  doswiadczenieNaPoziom: 8,      // próg = ta liczba razy obecny poziom, bez końca
  szansaArcydziela: 0.05,        // szansa, że sprzęt wyjdzie o jedną jakość lepszy
  szansaZaPoziom: 0.004,
  ileDomieszki: 3,               // tyle surowca z lochu wiąże sprzęt z zestawem tego lochu
  poziomPrzekuwania: 3, poziomHartowania: 4,
  maksEliksirow: 2, maksBomb: 3,
};
const TYTULY_RZEMIOSLA = [[30, "Żywa legenda"], [20, "Arcymistrz"], [13, "Mistrz"], [8, "Rzemieślnik"], [4, "Czeladnik"], [1, "Uczeń"]];

// poziom: potrzebny poziom rzemiosła. postac: poziom postaci. loch: loch, który trzeba ukończyć.
// koszt: mnożnik kosztu z PRZEPISY. przetworzone: zamiast surowców potrzebne są półprodukty.
const WYMAGANIA_JAKOSCI = {
  zwykly: { poziom: 1, koszt: 1, wprawa: 3 },
  solidny: { poziom: 2, koszt: 1.5, wprawa: 5 },
  rzadki: { poziom: 4, koszt: 0.4, przetworzone: true, dodatkowo: { esencja: 2 }, wprawa: 10 },
  epicki: { poziom: 8, postac: 12, loch: "swiatynia", koszt: 0.7, przetworzone: true, dodatkowo: { esencja: 4, serce: 1 }, wprawa: 20 },
  legendarny: { poziom: 13, postac: 20, loch: "kuznia", koszt: 1, przetworzone: true, dodatkowo: { esencja: 8, serce: 3 }, wprawa: 40 },
  mityczny: { poziom: 20, postac: 28, loch: "twierdza", koszt: 1.5, przetworzone: true, dodatkowo: { esencja: 15, serce: 6, pyl: 8 }, wprawa: 80 },
};

const poziomRzemiosla = () => postac.warsztat.poziom + premia("rzemioslo");
const tytulRzemiosla = () => TYTULY_RZEMIOSLA.find(([od]) => poziomRzemiosla() >= od)[1];
const progRzemiosla = () => postac.warsztat.poziom * WARSZTAT.doswiadczenieNaPoziom;

function zdobadzWprawe(ile) {
  const { warsztat } = postac;
  warsztat.doswiadczenie += ile;
  while (warsztat.doswiadczenie >= progRzemiosla()) {
    warsztat.doswiadczenie -= progRzemiosla();
    warsztat.poziom++;
    zapisz(`Rzemiosło rośnie do poziomu ${warsztat.poziom}!`, "nagroda");
  }
}

// Im trudniejszy loch masz za sobą, tym wyższą rangę sprzętu umiesz wytworzyć.
const stopienRzemiosla = () => Math.max(1 + postac.obieg * OBIEG.ranga, postac.koszmar ? rangaKoszmaru(postac.koszmar) : 1, ...Object.entries(postac.ukonczone)
  .map(([id, ile]) => rangaLochu(id, ile + 1)));

// ---------- Wymagania i koszty ----------

const stac = (koszt) => Object.entries(koszt).every(([id, ile]) => (postac.materialy[id] || 0) >= ile);
const zaplacMaterialami = (koszt) => { for (const [id, ile] of Object.entries(koszt)) postac.materialy[id] -= ile; };

// Wymagania to pary [spełnione, opis]. Pierwsze niespełnione blokuje przycisk.
const wymagaPoziomu = (poziom) => [poziomRzemiosla() >= poziom, `Rzemiosło: poziom ${poziom}`];
const wymagaMaterialow = (koszt) => [stac(koszt), "Koszt (masz/trzeba): " + Object.entries(koszt)
  .map(([id, ile]) => `${MATERIALY[id].nazwa} ${postac.materialy[id] || 0}/${ile}`).join(", ")];
const opisWymagan = (lista) => lista.map(([ok, opis]) => `${ok ? "✔" : "✘"} ${opis}`);
const pierwszyBrak = (lista) => (wWalce() ? "Dostępne po walce" : lista.find(([ok]) => !ok)?.[1] || "");

function kosztWytworzenia(typ, jakosc = wybor.jakosc, domieszka = "", ranga = stopienRzemiosla()) {
  const { koszt, przetworzone, dodatkowo = {} } = WYMAGANIA_JAKOSCI[jakosc];
  const mnoznik = koszt * (1 + (ranga - 1) * ZASADY.wzrostKosztu) * (1 - premia("tansze"));
  const wynik = Object.fromEntries(Object.entries(SPRZET[postac.klasa][typ].koszt)
    .map(([id, ile]) => [przetworzone ? PRZETWORZONE[id] : id, Math.max(1, Math.round(ile * mnoznik))]));
  if (domieszka) wynik[SUROWCE_LOCHOW[domieszka]] = WARSZTAT.ileDomieszki;
  return { ...wynik, ...dodatkowo };
}

// Zestaw tworzy tylko sprzęt rzadki lub lepszy.
const domieszkaDla = (jakosc) => (JAKOSCI[jakosc].dodatki >= 2 ? wybor.domieszka : "");

function wymaganiaJakosci(typ, jakosc, koszt) {
  const w = WYMAGANIA_JAKOSCI[jakosc];
  return [
    wymagaPoziomu(Math.max(w.poziom, SPRZET[postac.klasa][typ].poziom)),
    ...(w.postac ? [[postac.poziom >= w.postac, `Postać: poziom ${w.postac}`]] : []),
    ...(w.loch ? [[przeszedl(w.loch), `Ukończony loch: ${LOCHY[w.loch].nazwa}`]] : []),
    wymagaMaterialow(koszt),
  ];
}
const wymaganiaSprzetu = (typ, jakosc) => [
  ...wymaganiaJakosci(typ, jakosc, kosztWytworzenia(typ, jakosc, domieszkaDla(jakosc))), ...(plecakPelny() ? [[false, "Wolne miejsce w plecaku"]] : [])];
const blokadaRzemiosla = (typ, jakosc = wybor.jakosc) => pierwszyBrak(wymaganiaSprzetu(typ, jakosc));

const szansaArcydziela = () => WARSZTAT.szansaArcydziela + WARSZTAT.szansaZaPoziom * poziomRzemiosla() + premia("arcydzielo");

function wytworz(typ, jakosc = wybor.jakosc) {
  if (blokadaRzemiosla(typ, jakosc)) return;
  const domieszka = domieszkaDla(jakosc);
  zaplacMaterialami(kosztWytworzenia(typ, jakosc, domieszka));
  // Mityczna jakość nigdy nie wychodzi przypadkiem.
  const lepsza = KOLEJNOSC_JAKOSCI[KOLEJNOSC_JAKOSCI.indexOf(jakosc) + 1];
  const udane = lepsza && lepsza !== "mityczny" && Math.random() < szansaArcydziela();
  const p = stworzPrzedmiot(typ, stopienRzemiosla(), udane ? lepsza : jakosc, wybor.nacisk);
  if (domieszka) p.zestaw = domieszka;
  postac.plecak.push(p);
  zapisz(`${udane ? "Arcydzieło! " : ""}Wytwarzasz: ${wzorPrzedmiotu(p).nazwa} (${JAKOSCI[p.jakosc].nazwa.toLowerCase()}). Szukaj w plecaku.`, "nagroda");
  zdobadzWprawe(WYMAGANIA_JAKOSCI[jakosc].wprawa);
  if (JAKOSCI[p.jakosc].dodatki >= 2) zglos("rzemioslo");
  if (jakosc === "mityczny") dodajWyczyn("mityczne");
  poZmianieSprzetu();
}

// ---------- Runy ----------

// Runa statystyki rośnie z rangą przedmiotu, runa efektu daje stałą premię.
const RUNY = {
  ...Object.fromEntries(Object.entries({ sila: ["siły", "luska"], zrecznosc: ["zręczności", "jedwab"], celnosc: ["celności", "jedwab"], obrona: ["obrony", "kosc"], wytrzymalosc: ["wytrzymałości", "kosc"], kondycja: ["kondycji", "zar"], charyzma: ["charyzmy", "perla"], inteligencja: ["magii", "perla"] })
    .map(([id, [nazwa, surowiec]]) => [id, { nazwa: "Runa " + nazwa, statystyka: id, surowiec, poziom: 5 }])),
  ...Object.fromEntries(Object.entries({ wampiryzm: "kosc", krytyk: "luska", unik: "jedwab", pancerz: "perla", zycieProc: "perla", obrazenia: "zar", kolce: "zar", zatrucie: "jedwab", zastraszenie: "kosc", zdobycz: "luska" })
    .map(([id, surowiec]) => ["e-" + id, { nazwa: "Runa " + EFEKTY[id].nazwa.toLowerCase(), efekt: id, surowiec, poziom: 9 }])),
};
const KOLORY_SUROWCOW = { kosc: KOSC, jedwab: "#b9a5e8", perla: "#8fd9e8", zar: "#ff8a3c", luska: "#e0483c" };
const wartoscRuny = (r, stopien) => (r.statystyka ? Math.round(2 + (stopien - 1) * 0.5) : EFEKTY[r.efekt].wartosc * 0.75);
const opisRuny = (id, stopien) => (RUNY[id].statystyka ? opisPremii({ [RUNY[id].statystyka]: wartoscRuny(RUNY[id], stopien) }) : `${EFEKTY[RUNY[id].efekt].opis} +${opisUlamka(wartoscRuny(RUNY[id]))}`);
const opisUlamka = (x) => (x * 100).toFixed(1).replace(".0", "").replace(".", ",") + "%";
const wolneGniazda = (p) => JAKOSCI[p.jakosc].gniazda - (p.runy?.length || 0);

// Premie i efekty przedmiotu razem z runami i hartowaniem.
function premieRazem(p) {
  const razem = { ...p.premie };
  if (p.hart) razem[glownaPremia(p)] = (razem[glownaPremia(p)] || 0) + p.hart;
  for (const id of p.runy || []) if (RUNY[id].statystyka) razem[id] = (razem[id] || 0) + wartoscRuny(RUNY[id], p.stopien);
  return razem;
}
function efektRazem(p, rodzaj) {
  let suma = p.efekty?.[rodzaj] || 0;
  for (const id of p.runy || []) if (RUNY[id].efekt === rodzaj) suma += wartoscRuny(RUNY[id]);
  return suma;
}
const glownaPremia = (p) => Object.keys(wzorPrzedmiotu(p).premie)[0];
const opisGniazd = (p) => (JAKOSCI[p.jakosc].gniazda ? `Gniazda: ${[...(p.runy || []).map((id) => `◆ ${RUNY[id].nazwa} (${opisRuny(id, p.stopien)})`), ...Array(Math.max(0, wolneGniazda(p))).fill("◇ puste")].join(", ")}` : "");

function wyjmijRuny(p) {
  for (const id of p.runy || []) postac.runy[id] = (postac.runy[id] || 0) + 1;
  delete p.runy;
}

// ---------- Alchemia ----------

// Eliksir działa przez całą następną wyprawę.
const ELIKSIRY = {
  sily: { nazwa: "Eliksir siły", kolor: "#e0483c", poziom: 2, premie: { obrazenia: 0.1 }, koszt: { ziele: 4, skora: 2 } },
  kamienia: { nazwa: "Eliksir kamiennej skóry", kolor: "#9a95a8", poziom: 2, premie: { pancerz: 0.06 }, koszt: { ziele: 4, ruda: 2 } },
  wigoru: { nazwa: "Eliksir wigoru", kolor: "#f0d048", poziom: 3, premie: { energia: 25 }, koszt: { ziele: 5, krysztal: 1 } },
  sokola: { nazwa: "Eliksir sokoła", kolor: "#4f9ae0", poziom: 4, premie: { krytyk: 0.07, celnosc: 0.04 }, koszt: { ziele: 5, klejnot: 1 } },
  wiatru: { nazwa: "Eliksir wiatru", kolor: "#8fe0c8", poziom: 5, premie: { unik: 0.06 }, koszt: { ziele: 5, jedwab: 1 } },
  krwi: { nazwa: "Eliksir krwi", kolor: "#8a1f3c", poziom: 7, premie: { wampiryzm: 0.05 }, koszt: { ziele: 6, kosc: 2 } },
  fortuny: { nazwa: "Eliksir fortuny", kolor: "#ffce52", poziom: 9, premie: { zdobycz: 0.35 }, koszt: { ziele: 6, perla: 2 } },
};
// Bomba nie kosztuje energii, ale zajmuje turę. Pola ciosu są opisane w umiejetnosci.js.
const BOMBY = {
  ogniowa: { nazwa: "Bomba ogniowa", ikona: "💣", kolor: "#f0731c", poziom: 3, opis: "Rani wszystkich ogniem", koszt: { ziele: 2, ruda: 3 }, cios: { efekt: "wybuch", mnoznik: 1.3, uderzenia: 1, rozprysk: 1 } },
  lodowa: { nazwa: "Lodowy granat", ikona: "🧊", kolor: "#8fd9ff", poziom: 5, opis: "Lekko rani i ogłusza wszystkich na turę", koszt: { ziele: 2, krysztal: 3 }, cios: { efekt: "lod", mnoznik: 0.5, uderzenia: 1, rozprysk: 1, ogluszenie: 1 } },
  kwasowa: { nazwa: "Fiolka kwasu", ikona: "🧫", kolor: "#8fe04f", poziom: 6, opis: "Mocno zatruwa jednego wroga", koszt: { ziele: 5, jedwab: 1 }, cios: { efekt: "trucizna", mnoznik: 0.8, uderzenia: 1, trucizna: 0.9 } },
  swietlna: { nazwa: "Słoneczna flara", ikona: "🌟", kolor: "#ffe9a8", poziom: 8, opis: "Rani światłem i leczy 15% życia", koszt: { ziele: 4, klejnot: 1 }, cios: { efekt: "swiatlo", mnoznik: 1.8, uderzenia: 1, leczenie: 0.15 } },
};
const bombyWPasie = () => Object.entries(BOMBY).filter(([id]) => postac.bomby[id] > 0)
  .map(([id, b]) => ({ ...b.cios, id: "bomba-" + id, bomba: id, nazwa: b.nazwa, ikona: b.ikona, energia: 0 }));
const przyciskBomby = (cios) => [`${cios.ikona} ${cios.nazwa} (${postac.bomby[cios.bomba]})${znakSkutecznosci(cios)}`, () => uderz(cios)];

// ---------- Przepisy inne niż sprzęt ----------

const dolicz = (zbior, id) => { postac[zbior][id] = (postac[zbior][id] || 0) + 1; };
const ikonaFiolki = (id, kolor) => ikona("eliksir-" + id, (o) => { elipsa(o, 12, 15, 6.5, 6.5, kolor); punkt(o, 9, 12, "#ffffff", 2, 2); wielokat(o, [[10, 4], [14, 4], [14, 10], [10, 10]], "#cfe0ee"); punkt(o, 9, 2, "#8a5a34", 6, 3); });
const ikonaBomby = (id, kolor) => ikona("bomba-" + id, (o) => { elipsa(o, 11, 14, 7.5, 7.5, zmieszaj(kolor, "#3a3548", 0.35)); punkt(o, 7, 10, "#ffffff", 2, 2); kreska(o, 16, 8, 20, 4, 1, "#a8703c"); punkt(o, 19, 2, "#ffce52", 3, 3); });
const ikonaRuny = (id) => ikona("runa-" + id, (o) => {
  const kolor = KOLORY_SUROWCOW[RUNY[id].surowiec], n = Object.keys(RUNY).indexOf(id);
  wielokat(o, [[6, 4], [18, 3], [21, 12], [17, 21], [7, 21], [3, 12]], "#6d6880");
  kreska(o, 12, 6, 12, 18, 0.8, kolor); // znak zależy od numeru runy
  kreska(o, 12, 7 + n % 3 * 3, 7 + n % 2 * 10, 10 + n % 4 * 2, 0.8, kolor);
  kreska(o, 12, 16 - n % 4 * 2, 17 - (n >> 1) % 2 * 10, 13 + n % 3, 0.8, kolor);
});

const polprodukt = (id, koszt, poziom, wprawa) => ["p-" + id, { grupa: "polprodukty", nazwa: MATERIALY[id].nazwa, opis: () => `Masz: ${postac.materialy[id] || 0}`, koszt, poziom, wprawa, seria: true,
  ikona: () => ikonaMaterialu(id), wykonaj: () => { postac.materialy[id] = (postac.materialy[id] || 0) + 1; } }];

// zajete: powód, dla którego nie można teraz zrobić więcej (na przykład pełny zapas).
const INNE_PRZEPISY = Object.fromEntries([
  polprodukt("stal", { ruda: 3 }, 1, 1),
  polprodukt("garbowana", { skora: 3 }, 1, 1),
  polprodukt("klejnot", { krysztal: 3 }, 2, 1),
  polprodukt("esencja", { klejnot: 1, ziele: 3 }, 3, 2),
  polprodukt("serce", { esencja: 5, klejnot: 3 }, 10, 6),
  polprodukt("pyl", { esencja: 6, luska: 2 }, 18, 8),
  ["mikstura", { grupa: "alchemia", nazwa: "Mikstura na drogę", opis: () => `Leczy w walce. Zapas na wyprawę: ${postac.zapas} / ${MAKS_ZAPAS}`, koszt: { ziele: 3 }, poziom: 1, wprawa: 2,
    ikona: () => ikonaMaterialu("mikstura"), wykonaj: () => postac.zapas++, zajete: () => (postac.zapas >= MAKS_ZAPAS ? "Miejsce na miksturę" : "") }],
  ...Object.entries(ELIKSIRY).map(([id, e]) => ["eliksir-" + id, { grupa: "alchemia", nazwa: e.nazwa, koszt: e.koszt, poziom: e.poziom, wprawa: 4,
    opis: () => `Na całą następną wyprawę: ${opisRodzajow(e.premie)}${postac.eliksiry.includes(id) ? ". Przygotowany!" : ""}`, ikona: () => ikonaFiolki(id, e.kolor),
    wykonaj: () => postac.eliksiry.push(id), zajete: () => (postac.eliksiry.includes(id) ? "Każdy eliksir najwyżej raz" : postac.eliksiry.length >= WARSZTAT.maksEliksirow ? `Najwyżej ${WARSZTAT.maksEliksirow} eliksiry naraz` : "") }]),
  ...Object.entries(BOMBY).map(([id, b]) => ["bomba-" + id, { grupa: "alchemia", nazwa: b.nazwa, koszt: b.koszt, poziom: b.poziom, wprawa: 3,
    opis: () => `${b.opis}. Masz: ${postac.bomby[id] || 0} / ${WARSZTAT.maksBomb}`, ikona: () => ikonaBomby(id, b.kolor),
    wykonaj: () => dolicz("bomby", id), zajete: () => (postac.bomby[id] >= WARSZTAT.maksBomb ? "Miejsce na bombę" : "") }]),
  ...Object.entries(RUNY).map(([id, r]) => ["runa-" + id, { grupa: "runy", nazwa: r.nazwa, koszt: { klejnot: 2, esencja: r.efekt ? 3 : 1, [r.surowiec]: 2 }, poziom: r.poziom, wprawa: 8,
    opis: () => `${opisRuny(id, stopienRzemiosla())}. Masz: ${postac.runy[id] || 0}`, ikona: () => ikonaRuny(id), wykonaj: () => dolicz("runy", id) }]),
]);

const wymaganiaInnego = (przepis) => [wymagaPoziomu(przepis.poziom), wymagaMaterialow(przepis.koszt), ...(przepis.zajete?.() ? [[false, przepis.zajete()]] : [])];

function wytworzInne(id, razy = 1) {
  const przepis = INNE_PRZEPISY[id];
  let zrobione = 0;
  while (zrobione < razy && !pierwszyBrak(wymaganiaInnego(przepis))) {
    zaplacMaterialami(przepis.koszt);
    przepis.wykonaj();
    zdobadzWprawe(przepis.wprawa);
    zrobione++;
  }
  if (!zrobione) return;
  zapisz(`Wytwarzasz: ${przepis.nazwa}${zrobione > 1 ? ` ×${zrobione}` : ""}.`, "nagroda");
  poZmianieSprzetu();
}

// ---------- Szkielet nekromanty ----------

// Trwałe wzmocnienia bez limitu. Każdy poziom kosztuje więcej i wymaga lepszego rzemiosła.
const CZESCI_SZKIELETU = {
  kosciec: { ikona: "🦴", nazwa: "Mocny kościec", premie: { slugaZycie: 0.06 }, koszt: { kosc: 2, garbowana: 1 } },
  ostrze: { ikona: "🗡️", nazwa: "Lepsze ostrze", premie: { slugaAtak: 0.05 }, koszt: { stal: 2, kosc: 1 } },
  zbroja: { ikona: "🛡️", nazwa: "Rycerska zbroja", premie: { slugaPancerz: 0.03 }, koszt: { stal: 2, garbowana: 1 } },
};
const poziomCzesci = (id) => postac.szkielet[id] || 0;
const kosztCzesci = (id) => Object.fromEntries([...Object.entries(CZESCI_SZKIELETU[id].koszt).map(([m, ile]) => [m, ile * (poziomCzesci(id) + 1)]), ...(poziomCzesci(id) > 1 ? [["esencja", poziomCzesci(id) - 1]] : [])]);
const wymaganiaCzesci = (id) => [wymagaPoziomu(1 + poziomCzesci(id) * 2), wymagaMaterialow(kosztCzesci(id))];

function ulepszSzkielet(id) {
  if (!klasa().cios.przywolanie || pierwszyBrak(wymaganiaCzesci(id))) return;
  zaplacMaterialami(kosztCzesci(id));
  postac.szkielet[id] = poziomCzesci(id) + 1;
  zapisz(`Szkielet: ${CZESCI_SZKIELETU[id].nazwa}, poziom ${poziomCzesci(id)}.`, "nagroda");
  zdobadzWprawe(3 + poziomCzesci(id) * 2);
  poZmianieSprzetu();
}

function kartySzkieletu() {
  if (!klasa().cios.przywolanie) return [];
  const { zycie } = nowySluga(), atak = Math.round(silaAtaku() * mocKlasy() * (1 + premia("obrazenia")) * (ZASADY.slugaAtak + premia("slugaAtak")));
  const obraz = document.createElement("canvas");
  narysuj(obraz, "sluga");
  return [
    kartaPrzedmiotu(obraz, "Twój szkielet", [`Życie ${zycie}, atak ${atak}, pancerz ${procent(pancerzSlugi())}`, slugaOdRazu() ? "Wstaje sam na początku każdej walki." : "Rozwiń w pełni drogę Kości w drzewku, a wstanie sam na początku walki."], [], "zalozony"),
    ...Object.entries(CZESCI_SZKIELETU).map(([id, c]) => {
      const wymagania = wymaganiaCzesci(id), blokada = Boolean(pierwszyBrak(wymagania));
      return kartaPrzedmiotu(c.ikona, `${c.nazwa}, poziom ${poziomCzesci(id)}`, [`Każdy poziom: ${opisRodzajow(c.premie)}`, ...opisWymagan(wymagania)],
        [przyciskSprzetu("Ulepsz", "Ulepsz szkielet: " + c.nazwa, "szkielet-" + id, () => ulepszSzkielet(id), blokada)], blokada ? "puste" : "");
    })];
}

// ---------- Ulepszanie założonego sprzętu ----------

const nastepnaJakosc = (p) => KOLEJNOSC_JAKOSCI[KOLEJNOSC_JAKOSCI.indexOf(p.jakosc) + 1];
const ULEPSZENIA = {
  jakosc: {
    nazwa: (p) => (nastepnaJakosc(p) ? `Podnieś jakość: ${JAKOSCI[nastepnaJakosc(p)].nazwa.toLowerCase()}` : "Najwyższa jakość"),
    wymagania: (p) => (nastepnaJakosc(p) ? wymaganiaJakosci(p.typ, nastepnaJakosc(p), ULEPSZENIA.jakosc.koszt(p)) : [[false, "Lepszej jakości nie ma"]]),
    koszt: (p) => kosztWytworzenia(p.typ, nastepnaJakosc(p), "", p.stopien),
    // Zostają ranga, zestaw, runy i dotychczasowe premie. Dochodzi to, co daje nowa jakość.
    wykonaj: (p) => {
      const stara = JAKOSCI[p.jakosc], nowa = JAKOSCI[nastepnaJakosc(p)];
      for (const id of Object.keys(wzorPrzedmiotu(p).premie)) if (p.premie[id] > 0) p.premie[id] = Math.max(p.premie[id] + 1, Math.round(p.premie[id] * nowa.mnoznik / stara.mnoznik));
      dodajLosowe(p, nowa.dodatki - stara.dodatki, nowa.efekty - stara.efekty, wybor.nacisk);
      p.jakosc = nastepnaJakosc(p);
      if (p.jakosc === "mityczny") dodajWyczyn("mityczne");
      zdobadzWprawe(WYMAGANIA_JAKOSCI[p.jakosc].wprawa);
    },
  },
  hart: {
    nazwa: (p) => `Hartuj do +${(p.hart || 0) + 1}`,
    wymagania: (p) => [wymagaPoziomu(WARSZTAT.poziomHartowania * ((p.hart || 0) + 1)), wymagaMaterialow(ULEPSZENIA.hart.koszt(p))],
    koszt: (p) => ({ stal: 2 * ((p.hart || 0) + 1), esencja: (p.hart || 0) + 1 }),
    wykonaj: (p) => { p.hart = (p.hart || 0) + 1; zdobadzWprawe(4 + p.hart * 2); },
  },
  premie: {
    nazwa: () => "Przekuj premie",
    wymagania: (p) => [wymagaPoziomu(WARSZTAT.poziomPrzekuwania), [JAKOSCI[p.jakosc].dodatki > 0, "Jakość co najmniej solidna"], wymagaMaterialow(ULEPSZENIA.premie.koszt(p))],
    koszt: (p) => ({ esencja: Math.max(1, KOLEJNOSC_JAKOSCI.indexOf(p.jakosc)) }),
    wykonaj: (p) => { const { premie, efekty } = stworzPrzedmiot(p.typ, p.stopien, p.jakosc, wybor.nacisk); Object.assign(p, { premie, efekty }); zdobadzWprawe(2); },
  },
};

function ulepszWWarsztacie(miejsce, rodzaj) {
  const p = postac.ekwipunek[miejsce], u = ULEPSZENIA[rodzaj];
  if (!p || pierwszyBrak(u.wymagania(p))) return;
  zaplacMaterialami(u.koszt(p));
  zapisz(`${u.nazwa(p)}. ${wzorPrzedmiotu(p).nazwa} wraca z warsztatu.`, "nagroda");
  u.wykonaj(p);
  poZmianieSprzetu();
}

function wstawRune(miejsce) {
  const p = postac.ekwipunek[miejsce];
  if (wWalce() || !p || !postac.runy[wybor.runa] || wolneGniazda(p) < 1) return;
  postac.runy[wybor.runa]--;
  p.runy = [...(p.runy || []), wybor.runa];
  zapisz(`Wstawiasz: ${RUNY[wybor.runa].nazwa}.`, "nagroda");
  poZmianieSprzetu();
}

function wyjmijZGniazd(miejsce) {
  if (wWalce() || !postac.ekwipunek[miejsce]?.runy) return;
  wyjmijRuny(postac.ekwipunek[miejsce]);
  poZmianieSprzetu();
}

// ---------- Rysowanie ----------

// Wybór gracza w zakładce. nacisk: statystyka, która na pewno dostanie pierwszą losową premię.
const wybor = { grupa: "glowa", jakosc: "zwykly", domieszka: "", nacisk: "", runa: "" };
const INNE_GRUPY = { polprodukty: "⚒️ Półprodukty", alchemia: "⚗️ Alchemia", runy: "🔮 Runy", ulepszanie: "⬆️ Ulepszanie" };

function rzadPrzyciskow(pole, lista, pole2, klucz) {
  element(pole).replaceChildren(...lista.map(([id, nazwa]) => {
    const b = przycisk(nazwa, () => { wybor[pole2] = id; rysuj(); });
    b.setAttribute("aria-pressed", id === wybor[pole2]);
    b.dataset.klucz = klucz + id;
    return b;
  }));
}

// Materiały, których wymagają przepisy z wybranej grupy.
function materialyGrupy() {
  const koszty = wybor.grupa in MIEJSCA
    ? Object.keys(SPRZET[postac.klasa]).filter((typ) => SPRZET[postac.klasa][typ].miejsce === wybor.grupa).map((typ) => kosztWytworzenia(typ, wybor.jakosc, domieszkaDla(wybor.jakosc)))
    : wybor.grupa === "ulepszanie"
      ? [...Object.values(postac.ekwipunek).filter(Boolean).flatMap((p) => Object.entries(ULEPSZENIA).filter(([id]) => id !== "jakosc" || nastepnaJakosc(p)).map(([, u]) => u.koszt(p))),
        ...(klasa().cios.przywolanie ? Object.keys(CZESCI_SZKIELETU).map(kosztCzesci) : [])]
      : Object.values(INNE_PRZEPISY).filter((p) => p.grupa === wybor.grupa).map((p) => p.koszt);
  return new Set(koszty.flatMap(Object.keys));
}

function rysujRzemioslo() {
  const { poziom, doswiadczenie } = postac.warsztat, zeSzkolenia = premia("rzemioslo");
  element("rzemioslo-poziom").textContent = `${tytulRzemiosla()}, poziom ${poziomRzemiosla()}` + (zeSzkolenia ? ` (w tym ${zeSzkolenia} z drzewka)` : "") + `. Szansa na arcydzieło: ${procent(szansaArcydziela())}.`;
  ustawPasek(element("rzemioslo-pasek"), doswiadczenie, progRzemiosla());
  element("rzemioslo-wprawa").textContent = `${doswiadczenie} / ${poziom * WARSZTAT.doswiadczenieNaPoziom}`;
  // Na wierzchu tylko materiały potrzebne do tego, co widać niżej. Reszta jest zwinięta.
  const potrzebne = materialyGrupy(), pola = Object.fromEntries(Object.entries(MATERIALY).map(([id, m]) => {
    const pole = napis("span", "", postac.materialy[id] ? "" : "przygaszony");
    pole.append(ikonaMaterialu(id), `${m.nazwa}: ${postac.materialy[id] || 0}`);
    pole.title = m.skad;
    return [id, pole];
  }));
  element("materialy").replaceChildren(...Object.keys(pola).filter((id) => potrzebne.has(id)).map((id) => pola[id]));
  element("materialy-reszta").replaceChildren(...Object.keys(pola).filter((id) => !potrzebne.has(id)).map((id) => pola[id]));
  element("materialy-reszta-tytul").textContent = `Pozostałe materiały (${Object.keys(pola).filter((id) => !potrzebne.has(id) && postac.materialy[id]).length} w torbie)`;

  rzadPrzyciskow("miejsca-przepisow", [...Object.entries(MIEJSCA), ...Object.entries(INNE_GRUPY)], "grupa", "miejsce-");
  const sprzet = wybor.grupa in MIEJSCA, ulepszanie = wybor.grupa === "ulepszanie";
  element("jakosci-przepisow").hidden = !sprzet;
  element("wybory-przepisow").hidden = !sprzet && !ulepszanie;
  element("domieszka-ramka").hidden = !sprzet;
  element("runy-w-torbie").hidden = !ulepszanie;
  if (sprzet) {
    rzadPrzyciskow("jakosci-przepisow", KOLEJNOSC_JAKOSCI.map((j) => {
      const w = WYMAGANIA_JAKOSCI[j], otwarta = poziomRzemiosla() >= w.poziom && postac.poziom >= (w.postac || 0) && (!w.loch || przeszedl(w.loch));
      return [j, (otwarta ? "" : "🔒 ") + JAKOSCI[j].nazwa];
    }), "jakosc", "jakosc-");
    [...element("jakosci-przepisow").children].forEach((b, i) => b.classList.add("j-" + KOLEJNOSC_JAKOSCI[i]));
  }
  element("przepisy").replaceChildren(...(ulepszanie ? kartyUlepszania() : sprzet ? kartySprzetu() : kartyInne()));
}

function kartySprzetu() {
  const { jakosc } = wybor, { mnoznik, dodatki, efekty, gniazda } = JAKOSCI[jakosc], ranga = stopienRzemiosla();
  const wzrost = 1 + (ranga - 1) * ZASADY.przyrostPremii, domieszka = domieszkaDla(jakosc);
  return Object.entries(SPRZET[postac.klasa]).filter(([, wzor]) => wzor.miejsce === wybor.grupa).map(([typ, wzor]) => {
    const blokada = blokadaRzemiosla(typ);
    const premie = Object.fromEntries(Object.entries(wzor.premie)
      .map(([id, ile]) => [id, ile < 0 ? Math.round(ile * wzrost) : Math.max(1, Math.round(ile * wzrost * mnoznik))]));
    const dodatkowo = [dodatki && `losowe premie: ${dodatki}`, efekty && `efekty: ${efekty}`, gniazda && `gniazda na runy: ${gniazda}`].filter(Boolean).join(", ");
    return kartaPrzedmiotu(ikonaSprzetu(typ, wzor.miejsce, jakosc), wzor.nazwa, [
      `${JAKOSCI[jakosc].nazwa}, ranga ${ranga}: ${opisPremii(premie)}`, dodatkowo && dodatkowo[0].toUpperCase() + dodatkowo.slice(1),
      domieszka && `◈ ${ZESTAWY[domieszka].nazwa}`, ...opisWymagan(wymaganiaSprzetu(typ, jakosc)),
    ], [przyciskSprzetu("Wytwórz", "Wytwórz: " + wzor.nazwa, "wytworz-" + typ, () => wytworz(typ), Boolean(blokada))],
    "j-" + jakosc + (blokada ? " puste" : ""));
  });
}

function kartyInne() {
  return Object.entries(INNE_PRZEPISY).filter(([, p]) => p.grupa === wybor.grupa).map(([id, p]) => {
    const wymagania = wymaganiaInnego(p), blokada = Boolean(pierwszyBrak(wymagania));
    return kartaPrzedmiotu(p.ikona(), p.nazwa, [p.opis(), ...opisWymagan(wymagania)], [
      przyciskSprzetu("Wytwórz", "Wytwórz: " + p.nazwa, "inne-" + id, () => wytworzInne(id), blokada),
      ...(p.seria ? [przyciskSprzetu("×5", "Wytwórz pięć: " + p.nazwa, "seria-" + id, () => wytworzInne(id, 5), blokada)] : []),
    ], blokada ? "puste" : "zalozony");
  });
}

function kartyUlepszania() {
  const moje = Object.keys(RUNY).filter((id) => postac.runy[id] > 0);
  if (!moje.includes(wybor.runa)) wybor.runa = moje[0] || "";
  rzadPrzyciskow("runy-w-torbie", moje.map((id) => [id, `${RUNY[id].nazwa} ×${postac.runy[id]}`]), "runa", "torba-");
  const zalozone = Object.entries(postac.ekwipunek).filter(([, p]) => p);
  if (!zalozone.length) return [...kartySzkieletu(), napis("li", "Załóż sprzęt, który chcesz ulepszyć.", "przygaszony")];
  return [...kartySzkieletu(), ...zalozone.map(([miejsce, p]) => {
    const { nazwa } = wzorPrzedmiotu(p);
    const opisy = [`${JAKOSCI[p.jakosc].nazwa}, ranga ${p.stopien}: ${opisPremii(premieRazem(p))}`, opisEfektow(p), opisGniazd(p)];
    const przyciski = Object.entries(ULEPSZENIA).map(([id, u]) => {
      const wymagania = u.wymagania(p);
      opisy.push(`${u.nazwa(p)}. ${opisWymagan(wymagania).join(" ")}`);
      return przyciskSprzetu(u.nazwa(p), `${u.nazwa(p)}: ${nazwa}`, `ulepszenie-${id}-${miejsce}`, () => ulepszWWarsztacie(miejsce, id), Boolean(pierwszyBrak(wymagania)));
    });
    if (wolneGniazda(p) > 0 && wybor.runa) przyciski.push(przyciskSprzetu("Wstaw: " + RUNY[wybor.runa].nazwa, `Wstaw runę: ${nazwa}`, "wstaw-" + miejsce, () => wstawRune(miejsce), wWalce()));
    if (p.runy) przyciski.push(przyciskSprzetu("Wyjmij runy", `Wyjmij runy: ${nazwa}`, "wyjmij-" + miejsce, () => wyjmijZGniazd(miejsce), wWalce()));
    return kartaPrzedmiotu(ikonaPrzedmiotu(p), tytulPrzedmiotu(p), opisy, przyciski, "szeroki j-" + p.jakosc);
  })];
}

function przygotujWarsztat() {
  element("domieszka").append(...Object.entries(SUROWCE_LOCHOW).map(([loch, m]) => new Option(`${MATERIALY[m].nazwa}: ${ZESTAWY[loch].nazwa}`, loch)));
  element("nacisk").append(...Object.entries(OPISY_STATYSTYK).map(([id, s]) => new Option(s.nazwa, id)));
  for (const id of ["domieszka", "nacisk"]) element(id).onchange = (e) => { wybor[id] = e.target.value; rysuj(); };
}
