// Wyzwanie dnia: raz dziennie nowy loch, zasady i gotowy bohater, takie same dla wszystkich.
// Wszystko wynika z daty, więc nie potrzeba serwera. Rzuty kością w walce są już losowe.

const WYZWANIE = {
  komnaty: 8, poziom: 20, rangaSprzetu: 8, mikstury: 3,
  ranga: (pokoj) => 5 + pokoj * 0.9,   // siła wrogów w kolejnych komnatach (od 0)
  leczenie: 0.25,                      // tyle życia wraca po każdej komnacie
  punkty: { komnata: 100, zycie: 200, mikstura: 50, tura: 2 },
  nagroda: { zloto: 25, krysztal: 1 }, // za każdą komnatę, tylko raz dziennie
  historia: 60, // tyle ostatnich dni pamięta kalendarz
  seria: { premia: 0.1, maks: 5 }, // każdy kolejny dzień z rzędu daje o 10% więcej złota, najwyżej pięć razy
  adres: "https://ryszardrecenzje-pixel.github.io/gra/",
};
// Ułatwienie dnia: wplyw działa jak błogosławieństwo na całe wyzwanie.
const ULATWIENIA = {
  gniew: { ikona: "🔥", nazwa: "Święty gniew", opis: "Zadajesz o 20% więcej obrażeń", wplyw: { obrazenia: 0.2 } },
  oko: { ikona: "🎯", nazwa: "Sokole oko", opis: "Szansa na krytyk +15%", wplyw: { krytyk: 0.15 } },
  krew: { ikona: "🩸", nazwa: "Głód krwi", opis: "Leczysz się o 6% zadanych obrażeń", wplyw: { wampiryzm: 0.06 } },
  skala: { ikona: "🪨", nazwa: "Skóra jak skała", opis: "Pancerz +10%", wplyw: { pancerz: 0.1 } },
  zapal: { ikona: "⚡", nazwa: "Zapał", opis: "Energia +30", wplyw: { energia: 30 } },
  ciernie: { ikona: "🌵", nazwa: "Ciernie", opis: "Oddajesz 30% otrzymanych obrażeń", wplyw: { kolce: 0.3 } },
};

// Prawdziwa postać czeka tutaj, gdy gracz prowadzi bohatera dnia. null oznacza zwykłą grę.
let odlozonaGra = null;

const dzisiaj = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-");

// Powtarzalne „losowanie”: ta sama data daje te same liczby na każdym urządzeniu.
function zZiarnem(tekst, dzialanie) {
  let a = 2166136261;
  for (const znak of tekst) a = Math.imul(a ^ znak.charCodeAt(0), 16777619);
  const prawdziwe = Math.random;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return dzialanie(); } finally { Math.random = prawdziwe; }
}

// Plan dnia: klasa, loch, grupy wrogów, utrudnienie i ułatwienie.
const planWyzwania = (dzien) => zZiarnem("wyzwanie " + dzien, () => {
  const lochy = Object.keys(LOCHY), id = losowy(lochy);
  const zwykli = lochy.flatMap((l) => LOCHY[l].pokoje.slice(0, -1).filter((p) => p !== "skarb").flat());
  const komnaty = Array.from({ length: WYZWANIE.komnaty }, (_, i) => {
    if (i === WYZWANIE.komnaty - 1) return [boss(id)];
    if (i === 3) return [boss(losowy(lochy))];
    return Array.from({ length: 1 + (i % 3) }, () => losowy(zwykli));
  });
  return { dzien, klasa: losowy(Object.keys(KLASY)), loch: id, komnaty, utrudnienie: losowy(Object.keys(UTRUDNIENIA)), ulatwienie: losowy(Object.keys(ULATWIENIA)), droga: losuj(0, 3) };
});

// Tworzy bohatera dnia. Wymaga, żeby prawdziwa postać była już odłożona.
function bohaterWyzwania(plan) {
  zZiarnem("bohater " + plan.dzien, () => {
    postac = czystaPostac(plan.klasa);
    postac.poziom = WYZWANIE.poziom;
    postac.ukonczone = { krypta: 1 }; // ranga warsztatu nie może być pusta
    wyprawa = { etap: "obóz", loch: plan.loch };
    for (const miejsce of Object.keys(MIEJSCA)) {
      const typ = losowy(Object.keys(SPRZET[plan.klasa]).filter((t) => SPRZET[plan.klasa][t].miejsce === miejsce));
      postac.ekwipunek[miejsce] = stworzPrzedmiot(typ, WYZWANIE.rangaSprzetu, "rzadki");
    }
    // Punkty umiejętności idą najpierw w drogę dnia, a potem w następne.
    let punkty = WYZWANIE.poziom - 1;
    for (let i = 0; i < 4; i++) for (const u of UMIEJETNOSCI[plan.klasa][(plan.droga + i) % 4].lista.slice(0, DLUGOSC_DROGI)) {
      const ile = Math.min(punkty, u.maks);
      if (ile) postac.umiejetnosci[u.id] = ile;
      punkty -= ile;
    }
    postac.punkty = (WYZWANIE.poziom - 1) * ZASADY.punktyZaPoziom;
    rozdzielPunkty();
    postac.zycie = maksZycie();
  });
}

async function zacznijWyzwanie() {
  const plan = planWyzwania(dzisiaj()), { wplyw = {}, zycie = 1, atak = 1 } = UTRUDNIENIA[plan.utrudnienie];
  odlozonaGra ||= { postac, wyprawa: { etap: "obóz", loch: wyprawa.loch } };
  zmienWynik(plan.dzien, (w) => { w.proby++; });
  bohaterWyzwania(plan);
  wyprawa = { loch: plan.loch, pokoj: -1, stopien: 1, ranga: WYZWANIE.ranga(0), mikstury: WYZWANIE.mikstury, wplyw: {},
    licznik: { mikstury: 0, bloki: 0, skrzynie: 0, zycieNaKoniec: 0, tury: 0, automat: false }, wyzwanie: { plan, zycie, atak, komnaty: 0 } };
  for (const zmiany of [wplyw, ULATWIENIA[plan.ulatwienie].wplyw]) for (const [rodzaj, ile] of Object.entries(zmiany)) dodajWplyw(rodzaj, ile);
  postac.zycie = maksZycie();
  element("dziennik").replaceChildren();
  pokazZakladke("gra");
  zapisz(`Wyzwanie dnia ${plan.dzien}. Prowadzisz gotowego bohatera: ${KLASY[plan.klasa].nazwa}.`);
  await nastepnyPokoj();
}

const drogiWyzwania = () => [{ typ: "walka", wrogowie: wyprawa.wyzwanie.plan.komnaty[wyprawa.pokoj + 1] }];

function koniecKomnatyWyzwania() {
  wyprawa.wyzwanie.komnaty++;
  if (wyprawa.wyzwanie.komnaty === WYZWANIE.komnaty) return podsumujWyzwanie();
  ulecz(zyciePrzez(WYZWANIE.leczenie));
  przejdzDalej();
}

function policzPunkty() {
  const { punkty } = WYZWANIE, { komnaty } = wyprawa.wyzwanie, calosc = komnaty === WYZWANIE.komnaty;
  // Premie za życie, mikstury i szybkość liczą się dopiero po przejściu całości.
  const premie = calosc ? Math.round(punkty.zycie * postac.zycie / maksZycie()) + punkty.mikstura * wyprawa.mikstury + Math.max(0, 300 - punkty.tura * wyprawa.licznik.tury) : 0;
  return komnaty * punkty.komnata + premie;
}

const wynikDnia = (dzien) => (ustawienia.wyzwanie?.dzien === dzien ? ustawienia.wyzwanie : { dzien, punkty: 0, komnaty: 0, proby: 0, nagrodzone: 0, automat: false });
function zmienWynik(dzien, zmiana) {
  const wynik = { ...wynikDnia(dzien) };
  zmiana(wynik);
  const historia = { ...ustawienia.historia, [dzien]: { punkty: wynik.punkty, komnaty: wynik.komnaty } };
  for (const stary of Object.keys(historia).sort().slice(0, -WYZWANIE.historia)) delete historia[stary];
  zmienUstawienia({ wyzwanie: wynik, historia });
}

// ---------- Kalendarz ----------

const dzienWczesniej = (dzien, ile) => { const [r, m, d] = dzien.split("-").map(Number); return dzisiaj(new Date(r, m - 1, d - ile)); };

// Ile dni z rzędu gracz próbował. Dzisiejszy brak próby jeszcze nie przerywa serii.
function seriaDni(dzien = dzisiaj()) {
  const historia = ustawienia.historia || {};
  let ile = 0;
  for (let i = historia[dzien] ? 0 : 1; ile < WYZWANIE.historia && historia[dzienWczesniej(dzien, i)]; i++) ile++;
  return ile;
}
const premiaSerii = () => 1 + WYZWANIE.seria.premia * Math.min(WYZWANIE.seria.maks, Math.max(0, seriaDni() - 1));

// Pięć tygodni od poniedziałku, z dzisiejszym dniem w ostatnim rzędzie.
function rysujKalendarz(dzien) {
  const historia = ustawienia.historia || {}, [r, m, d] = dzien.split("-").map(Number), odPoniedzialku = (new Date(r, m - 1, d).getDay() + 6) % 7;
  const wyniki = Object.values(historia).map((h) => h.punkty), seria = seriaDni(dzien);
  element("kalendarz-opis").textContent = `Seria: ${seria} ${seria === 1 ? "dzień" : "dni"} z rzędu${premiaSerii() > 1 ? `, złoto za komnaty +${Math.round((premiaSerii() - 1) * 100)}%` : ""}. Rekord: ${Math.max(0, ...wyniki)} pkt.`;
  element("kalendarz").replaceChildren(...["pn", "wt", "śr", "cz", "pt", "so", "nd"].map((x) => napis("div", x, "przygaszony")), ...Array.from({ length: 35 }, (_, i) => {
    const ten = dzienWczesniej(dzien, 28 + odPoniedzialku - i), h = historia[ten];
    const pole = napis("div", "", "dzien" + (h ? h.komnaty === WYZWANIE.komnaty ? " calosc" : " proba" : "") + (ten === dzien ? " dzisiaj" : "") + (ten > dzien ? " przyszly" : ""));
    pole.append(napis("span", String(Number(ten.slice(8)))), napis("strong", h ? String(h.punkty) : ""));
    pole.title = h ? `${ten}: ${h.punkty} pkt, komnaty ${h.komnaty} z ${WYZWANIE.komnaty}` : ten;
    return pole;
  }));
}

function podsumujWyzwanie() {
  const { plan, komnaty } = wyprawa.wyzwanie, punkty = policzPunkty(), { automat } = wyprawa.licznik;
  const doNagrody = komnaty - wynikDnia(plan.dzien).nagrodzone;
  let rekord = false;
  zmienWynik(plan.dzien, (w) => {
    rekord = punkty > w.punkty;
    if (rekord) Object.assign(w, { punkty, komnaty, automat });
    w.nagrodzone = Math.max(w.nagrodzone, komnaty);
  });
  let nagroda = "";
  if (doNagrody > 0) {
    const { postac: prawdziwa } = odlozonaGra, zloto = Math.round(WYZWANIE.nagroda.zloto * doNagrody * premiaSerii()), krysztal = WYZWANIE.nagroda.krysztal * doNagrody;
    prawdziwa.zloto += zloto;
    prawdziwa.materialy.krysztal = (prawdziwa.materialy.krysztal || 0) + krysztal;
    nagroda = ` Twoja postać dostaje ${zloto} 🪙 i ${opisMaterialow({ krysztal })}.`;
  }
  Object.assign(wyprawa, { etap: "wynik", wynik: `Komnaty: ${komnaty} z ${WYZWANIE.komnaty}. Punkty: ${punkty}.${rekord ? " To twój najlepszy wynik dzisiaj!" : ` Najlepszy dzisiejszy: ${wynikDnia(plan.dzien).punkty}.`}${nagroda}` });
}

function opuscWyzwanie() {
  ({ postac, wyprawa } = odlozonaGra);
  odlozonaGra = null;
  element("dziennik").replaceChildren();
  zapisz("Wracasz do swojej postaci.");
  return pokazKomnate();
}

const tekstWyniku = ({ dzien, punkty, komnaty, proby, automat }) => `RPG Rozwój, wyzwanie ${dzien}\n${"🟩".repeat(komnaty)}${"⬛".repeat(WYZWANIE.komnaty - komnaty)} ${punkty} pkt\n`
  + `${KLASY[planWyzwania(dzien).klasa].nazwa}, prób: ${proby}${automat ? ", z pomocą automatu 🤖" : ""}\nPobijesz mnie? ${WYZWANIE.adres}`;

async function kopiujWynik() {
  const tekst = tekstWyniku(wynikDnia(dzisiaj()));
  element("wyzwanie-tekst").value = tekst;
  try {
    await navigator.clipboard.writeText(tekst);
    element("wyzwanie-stan").textContent = "Skopiowano. Wklej wynik znajomym.";
  } catch {
    element("wyzwanie-tekst").select();
    element("wyzwanie-stan").textContent = "Zaznaczyłem tekst. Skopiuj go ręcznie.";
  }
}

// ---------- Widok ----------

function rysujWyzwanie() {
  const dzien = dzisiaj(), wynik = wynikDnia(dzien), pole = element("wyzwanie-plan");
  if (pole.dataset.dzien !== dzien) {
    pole.dataset.dzien = dzien;
    const plan = planWyzwania(dzien), u = UTRUDNIENIA[plan.utrudnienie], l = ULATWIENIA[plan.ulatwienie], obraz = document.createElement("canvas");
    narysuj(obraz, plan.klasa);
    pole.replaceChildren(
      kartaPrzedmiotu(obraz, `Bohater: ${KLASY[plan.klasa].nazwa}, poziom ${WYZWANIE.poziom}`, ["Gotowy sprzęt i umiejętności. Twoja postać czeka w tym czasie w obozie."], []),
      kartaPrzedmiotu("🗺️", LOCHY[plan.loch].nazwa, [`${WYZWANIE.komnaty} komnat bez skrzyń i skrótów. Mikstury: ${WYZWANIE.mikstury}.`, "Po każdej komnacie odzyskujesz 25% życia."], []),
      kartaPrzedmiotu(u.ikona, "Utrudnienie: " + u.nazwa, [u.opis], []), kartaPrzedmiotu(l.ikona, "Ułatwienie: " + l.nazwa, [l.opis], []),
      ...plan.komnaty.map((grupa, i) => kartaPrzedmiotu(PRZECIWNICY[grupa[0]].boss ? "👑" : "⚔️", `Komnata ${i + 1}`, [grupa.map((id) => PRZECIWNICY[id].nazwa).join(", ")], [])));
  }
  rysujKalendarz(dzien);
  element("wyzwanie-tytul").textContent = `Wyzwanie dnia ${dzien}`;
  element("wyzwanie-wynik").textContent = wynik.proby ? `Twój najlepszy wynik: ${wynik.punkty} pkt, komnaty ${wynik.komnaty} z ${WYZWANIE.komnaty}. Próby: ${wynik.proby}.` : "Dzisiaj jeszcze nie próbowano.";
  const start = element("wyzwanie-start");
  start.textContent = odlozonaGra ? "Wyzwanie trwa" : wynik.proby ? "Spróbuj jeszcze raz" : "Zacznij wyzwanie";
  start.disabled = zajete || Boolean(odlozonaGra) || !["obóz", "miasto"].includes(wyprawa.etap);
  element("wyzwanie-uwaga").hidden = !start.disabled || zajete || Boolean(odlozonaGra);
  element("wyzwanie-kopiuj").disabled = !wynik.proby;
}

function przygotujWyzwanie() {
  element("wyzwanie-start").onclick = () => wykonaj(zacznijWyzwanie, -1);
  element("wyzwanie-kopiuj").onclick = kopiujWynik;
}
