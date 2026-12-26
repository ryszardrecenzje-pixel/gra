// Otchłań: loch bez końca, otwarty po pokonaniu smoka. Co 5 pięter boss, a po nim utrudnienie do wyboru.

const OTCHLAN = { coIleBoss: 5, start: 9, wzrost: 1.06, doswiadczenie: 0.4, skrot: 0.6, podloga: "#3a2f56" };
const rangaOtchlani = (pietro) => Math.round(OTCHLAN.start * OTCHLAN.wzrost ** pietro);
const otchlanOtwarta = () => przeszedl("twierdza");

// wplyw: premie i kary postaci (rodzaje z umiejetnosci.js). zycie i atak: mnożniki wrogów.
// Każde utrudnienie daje też lepsze znaleziska.
const UTRUDNIENIA = {
  twardzi: { ikona: "🪨", nazwa: "Kamienne ciała", opis: "Wrogowie mają 20% więcej życia", zycie: 1.2 },
  silni: { ikona: "💢", nazwa: "Żądza krwi", opis: "Wrogowie biją o 15% mocniej", atak: 1.15 },
  mgla: { ikona: "🌫️", nazwa: "Gęsta mgła", opis: "Trafiasz o 7% rzadziej", wplyw: { celnosc: -0.07 } },
  zmeczenie: { ikona: "🥱", nazwa: "Zmęczenie", opis: "Masz o 15 mniej energii", wplyw: { energia: -15 } },
  kruchosc: { ikona: "💔", nazwa: "Kruchość", opis: "Masz o 10% mniej życia", wplyw: { zycieProc: -0.1 } },
  rdza: { ikona: "🟤", nazwa: "Rdza", opis: "Otrzymujesz o 7% więcej obrażeń", wplyw: { pancerz: -0.07 } },
};
const ZDOBYCZ_ZA_UTRUDNIENIE = 0.15;

// Po dobrym wyniku można ominąć najłatwiejsze piętra, ale z tyloma utrudnieniami, ilu bossów się minęło.
const pierwszePietro = () => Math.floor(postac.rekordOtchlani * OTCHLAN.skrot / OTCHLAN.coIleBoss) * OTCHLAN.coIleBoss + 1;

async function wejdzDoOtchlani(od = 1) {
  wyprawa = { loch: wyprawa.loch, pokoj: od - 2, stopien: 1, ranga: rangaOtchlani(od), ...zapasyNaWyprawe(),
    licznik: { mikstury: 0, bloki: 0, skrzynie: 0, zycieNaKoniec: 0 }, otchlan: { utrudnienia: [], zycie: 1, atak: 1 } };
  postac.zycie = maksZycie();
  element("dziennik").replaceChildren();
  zapisz("Schody prowadzą w dół i nie widać ich końca.");
  for (let i = 1; i < od; i += OTCHLAN.coIleBoss) nalozUtrudnienie(losowy(Object.keys(UTRUDNIENIA)));
  await nastepnyPokoj();
}

function drogiOtchlani(pietro) {
  const zwykla = { typ: "walka", wrogowie: losujFale(pietro) };
  if (pietro % OTCHLAN.coIleBoss === 0) return [zwykla];
  const los = Math.random();
  if (los < 0.15) return [zwykla, { typ: "skarb" }];
  if (los < 0.5) return [zwykla, { typ: "elita", wrogowie: [losujFale(1)[0]] }];
  return [zwykla, { typ: "wydarzenie", id: losujWydarzenie() }];
}

function koniecPietra() {
  const pietro = wyprawa.pokoj + 1;
  if (pietro > postac.rekordOtchlani) {
    postac.rekordOtchlani = pietro;
    zapisz(`Nowy rekord Otchłani: piętro ${pietro}!`, "nagroda");
  }
  if (pietro % OTCHLAN.coIleBoss) return przejdzDalej();
  ulecz(zyciePrzez(0.5));
  wyprawa.mikstury++;
  zapisz("Znajdujesz miksturę i chwilę spokoju.", "nagroda");
  const lista = Object.keys(UTRUDNIENIA), pierwsze = losowy(lista);
  Object.assign(wyprawa, { etap: "utrudnienie", doWyboru: [pierwsze, losowy(lista.filter((x) => x !== pierwsze))] });
}

function nalozUtrudnienie(id) {
  const { wplyw = {}, zycie = 1, atak = 1 } = UTRUDNIENIA[id], { otchlan } = wyprawa;
  otchlan.utrudnienia.push(id);
  otchlan.zycie *= zycie;
  otchlan.atak *= atak;
  dodajWplyw("zdobycz", ZDOBYCZ_ZA_UTRUDNIENIE);
  for (const [rodzaj, ile] of Object.entries(wplyw)) dodajWplyw(rodzaj, ile);
  postac.zycie = Math.min(postac.zycie, maksZycie());
}

function wybierzUtrudnienie(id) {
  nalozUtrudnienie(id);
  przejdzDalej(`Otchłań nakłada na ciebie: ${UTRUDNIENIA[id].nazwa}.`);
}

const opisUtrudnien = () => (wyprawa.otchlan?.utrudnienia.length ? " · " + wyprawa.otchlan.utrudnienia.map((id) => UTRUDNIENIA[id].ikona).join("") : "");
