// Długość wyprawy: ten sam loch w trzech rozmiarach. Im dłuższy, tym silniejsi wrogowie i lepsze łupy.
// postac.wybranyRozmiar: wybrany na mapie. postac.rozmiary: ile rozmiarów lochu już ukończono (0 do 3).
// wyprawa.rozmiar: rozmiar trwającej wyprawy. Arena, Otchłań, tytani i wyzwanie dnia go nie mają.

const PIETRO = 5; // co tyle komnat czeka strażnik piętra, a po nim odpoczynek
const ROZMIARY = [
  { nazwa: "Łatwy", ikona: "🟢", komnaty: 5, sila: [1, 1], nagrody: 1, ranga: 0, poziom: 0, punkty: 0 },
  // sila: mnożnik w pierwszej i ostatniej komnacie. nagrody: doświadczenie i złoto. ranga: o tyle lepszy sprzęt.
  // lupyBossa: dodatkowe przedmioty co najmniej tej jakości. punkty: punkty umiejętności za pierwsze ukończenie.
  { nazwa: "Trudny", ikona: "🟠", komnaty: 10, sila: [1.1, 1.5], nagrody: 1.25, ranga: 1, poziom: 4, punkty: 1, lupyBossa: ["rzadki", "epicki"], pyl: 1 },
  { nazwa: "Ekstremalny", ikona: "🔴", komnaty: 20, sila: [1.4, 2.5], nagrody: 1.6, ranga: 3, poziom: 10, punkty: 2, lupyBossa: ["epicki", "epicki", "legendarny"], pyl: 4 },
];

const rozmiar = () => ROZMIARY[wyprawa.rozmiar || 0];
// Starsze zapisy nie znają rozmiarów, więc ukończony loch liczy się jako łatwy.
const ukonczoneRozmiary = (id) => Math.max(postac.rozmiary[id] || 0, postac.ukonczone[id] || postac.koszmary[id] ? 1 : 0);
const rozmiarOtwarty = (id, r) => r <= ukonczoneRozmiary(id);
const rozmiarNaMapie = (id = wyprawa.loch) => Math.min(postac.wybranyRozmiar, ukonczoneRozmiary(id), ROZMIARY.length - 1);
const punktyZaRozmiary = () => Object.values(postac.rozmiary).reduce((suma, ile) => suma + ROZMIARY.slice(0, ile).reduce((a, r) => a + r.punkty, 0), 0);

// Lista komnat: grupy i skrzynia jak w lochy.js, na końcu każdego piętra strażnik, a w ostatniej komnacie boss.
function komnaty(id = wyprawa.loch, r = wyprawa.rozmiar || 0) {
  const { pokoje } = LOCHY[id], ile = ROZMIARY[r].komnaty;
  if (!r) return pokoje;
  const grupy = pokoje.slice(0, -1).filter((p) => p !== "skarb").map((p) => [p].flat());
  const sila = (x) => PRZECIWNICY[x].doswiadczenie;
  const wrogowie = [...new Set(grupy.flat())].sort((a, b) => sila(a) - sila(b));
  return Array.from({ length: ile }, (_, i) => {
    const pietro = Math.floor(i / PIETRO), miejsce = i % PIETRO;
    if (i === ile - 1) return boss(id);
    if (miejsce === PIETRO - 1) return [wrogowie[wrogowie.length - 1 - pietro % 2]];
    if (miejsce === 2) return "skarb";
    const grupa = grupy[(Math.min(miejsce, 2) + pietro) % grupy.length];
    return pietro && grupa.length < 3 ? [...grupa, wrogowie[(pietro + miejsce) % wrogowie.length]] : grupa;
  });
}

const komnataStraznika = (i) => Boolean(wyprawa.rozmiar) && i % PIETRO === PIETRO - 1 && i < komnaty().length - 1;

function silaKomnaty() {
  const { sila: [od, doIlu], komnaty: ile } = rozmiar();
  return od + (doIlu - od) * Math.max(0, wyprawa.pokoj) / (ile - 1);
}

function odpocznij() {
  ulecz(Math.round(maksZycie() * 0.5));
  wyprawa.mikstury++;
  zapisz(`Strażnik piętra pokonany! Rozpalasz ognisko: odzyskujesz połowę życia i dostajesz miksturę.`, "nagroda");
}

// Po pokonaniu głównego bossa.
function ukonczRozmiar() {
  const r = wyprawa.rozmiar || 0, id = wyprawa.loch, { lupyBossa = [], pyl, punkty, nazwa } = ROZMIARY[r];
  if (r) {
    for (const jakosc of lupyBossa) znajdzPrzedmiot(losowyLup(jakosc));
    dodajMaterialy({ pyl });
  }
  if ((postac.rozmiary[id] || 0) > r) return;
  postac.rozmiary[id] = r + 1;
  if (punkty) {
    postac.punktyUmiejetnosci += punkty;
    zapisz(`Pierwszy raz na poziomie ${nazwa.toLowerCase()}: punkty umiejętności +${punkty}.`, "nagroda");
  }
  if (ROZMIARY[r + 1]) zapisz(`Otwiera się ${ROZMIARY[r + 1].ikona} ${ROZMIARY[r + 1].nazwa.toLowerCase()} wariant tego lochu: ${ROZMIARY[r + 1].komnaty} komnat.`, "nagroda");
}

function wybierzRozmiar(r) {
  if (zajete || wyprawa.etap !== "obóz" || !rozmiarOtwarty(wyprawa.loch, r)) return;
  postac.wybranyRozmiar = r;
  rysuj();
  zapiszPostep();
}

function rysujRozmiar() {
  element("rozmiar").hidden = wyprawa.etap !== "obóz";
  if (element("rozmiar").hidden) return;
  const wybrany = rozmiarNaMapie(), r = ROZMIARY[wybrany];
  element("rozmiar").replaceChildren(...ROZMIARY.map(({ ikona, nazwa, komnaty: ile }, i) => {
    const otwarty = rozmiarOtwarty(wyprawa.loch, i);
    const b = przyciskSprzetu(`${otwarty ? ikona : "🔒"} ${nazwa}: ${ile} komnat${ukonczoneRozmiary(wyprawa.loch) > i ? " ✔" : ""}`, `${nazwa}, ${ile} komnat`, "rozmiar-" + i, () => wybierzRozmiar(i), !otwarty);
    b.setAttribute("aria-pressed", i === wybrany);
    return b;
  }), napis("small", wybrany
    ? `Wrogowie są coraz silniejsi: od ×${String(r.sila[0]).replace(".", ",")} do ×${String(r.sila[1]).replace(".", ",")}. Co ${PIETRO} komnat czeka strażnik, a po nim odpoczynek. Sprzęt ma rangę wyższą o ${r.ranga}, doświadczenie i złoto są większe o ${procent(r.nagrody - 1)}, a boss zostawia dodatkowo ${r.lupyBossa.length} przedmioty (najlepszy co najmniej: ${JAKOSCI[r.lupyBossa.at(-1)].nazwa.toLowerCase()}).`
    : "Ukończ loch, żeby otworzyć jego dłuższy i trudniejszy wariant z lepszymi łupami."));
}
