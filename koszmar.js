// Koszmar: poziomy trudności bez końca dla każdego lochu. Otwiera się po ukończeniu Tronu Ciszy.
// Siła wrogów rośnie tu przez mnożenie, a nie dodawanie, więc zawsze w końcu dogoni postać.
// postac.koszmar: najwyższy pokonany. postac.wybranyKoszmar: wybrany na mapie (0 to zwykła gra).
// postac.koszmary: rekord każdego lochu. wyprawa.koszmar: poziom trwającej wyprawy.

const KOSZMAR = {
  poziom: 50, coPoziom: 5,     // Koszmar 1 jest dla postaci na 50. poziomie, a każdy następny o 5 poziomów wyżej
  ranga: 26, coRange: 2,       // ranga łupów i nagród
  sila: 11, wzrost: 1.12,      // tyle razy silniejsi są wrogowie na Koszmarze 1 i z każdym następnym
  zdobycz: 0.03, maksZdobycz: 0.9, // lepsze znaleziska za każdy poziom
  dystans: 1,                  // wrogowie zaczynają najwyżej tak daleko, więc strzelcy mają mniej darmowych tur
  drugaCecha: 10,              // od tego poziomu boss ma dwie cechy
  szansaCechy: 0.5,            // a zwykły wróg ma cechę z taką szansą
  skok: 0.5,                   // kto kończy loch z taką częścią życia, przeskakuje dwa poziomy
  epickie: 8,                  // od tego poziomu boss zostawia sprzęt co najmniej epicki
};

// Cechy wrogów. Działają w walka.js, a taktyka.js liczy je w pamięci.
const CECHY = {
  wsciekly: { ikona: "😡", nazwa: "Wściekły", opis: "co turę bije o 8% mocniej", wzrost: 1.08 },
  krwiopijca: { ikona: "🦇", nazwa: "Krwiopijca", opis: "gdy cię zrani, odzyskuje 6% życia", leczenie: 0.06 },
  kamienny: { ikona: "🪨", nazwa: "Kamienny", opis: "dostaje o 35% mniej od ciosów, które nie trafiają w jego słabość", ochrona: 0.35 },
  msciwy: { ikona: "💣", nazwa: "Mściwy", opis: "ginąc, rani cię za 10% życia", wybuch: 0.1 },
  zywotny: { ikona: "🌱", nazwa: "Żywotny", opis: "co turę odzyskuje 3% życia", regeneracja: 0.03 },
  kolczasty: { ikona: "🌵", nazwa: "Kolczasty", opis: "każde twoje trafienie rani cię za 1,5% życia", kolce: 0.015 },
};

const koszmarOtwarty = () => przeszedl("tron");
const sugerowanyKoszmar = () => Math.max(1, Math.floor((postac.poziom - KOSZMAR.poziom) / KOSZMAR.coPoziom) + 1);
const maksKoszmar = () => (koszmarOtwarty() ? Math.max(postac.koszmar + 1, sugerowanyKoszmar()) : 0);
const poziomKoszmaru = (n) => KOSZMAR.poziom + (n - 1) * KOSZMAR.coPoziom;
const rangaKoszmaru = (n) => KOSZMAR.ranga + n * KOSZMAR.coRange;
const silaKoszmaru = (n) => KOSZMAR.sila * KOSZMAR.wzrost ** (n - 1);
const poziomNaMapie = (id) => (postac.wybranyKoszmar ? poziomKoszmaru(postac.wybranyKoszmar) : poziomLochu(id));

const cecha = (wrog, pole) => (wrog.cechy || []).reduce((suma, id) => suma + (CECHY[id][pole] || 0), 0);
const opisCech = (wrog) => (wrog.cechy || []).map((id) => ` ${CECHY[id].ikona} ${CECHY[id].nazwa}: ${CECHY[id].opis}.`).join("");

function losujCechy({ boss, cechy }) {
  if (!wyprawa.koszmar) return [];
  if (cechy) return cechy;
  if (!boss && Math.random() >= KOSZMAR.szansaCechy) return [];
  const lista = Object.keys(CECHY), pierwsza = losowy(lista);
  return boss && wyprawa.koszmar >= KOSZMAR.drugaCecha ? [pierwsza, losowy(lista.filter((x) => x !== pierwsza))] : [pierwsza];
}

// Na początku tury wrogów rosną siły wściekłych i zdrowie żywotnych.
function dzialanieCech() {
  for (const i of zywi()) {
    const w = wyprawa.wrogowie[i], wzrost = cecha(w, "wzrost");
    if (wzrost) w.atak = w.atak.map((a) => Math.ceil(a * wzrost));
    if (cecha(w, "regeneracja")) w.zycie = Math.min(w.maksZycie, w.zycie + Math.round(w.maksZycie * cecha(w, "regeneracja")));
  }
}

// Rany od cech bolą, ale nigdy nie zabijają.
function ranaOdCechy(czesc, opis) {
  const ile = Math.min(postac.zycie - 1, Math.round(maksZycie() * czesc));
  if (ile <= 0) return;
  postac.zycie -= ile;
  zapisz(`${opis} Tracisz ${ile} życia.`, "rana");
  dymek(element("bohater"), ile, "bol");
  rysujZycie();
}

function ukonczKoszmar() {
  const n = wyprawa.koszmar, id = wyprawa.loch, latwo = wyprawa.licznik.zycieNaKoniec >= KOSZMAR.skok, przed = maksKoszmar();
  postac.koszmary[id] = Math.max(postac.koszmary[id] || 0, n);
  postac.koszmar = Math.max(postac.koszmar, latwo ? n + 1 : n);
  dajTrop();
  if (maksKoszmar() > przed) zapisz(`Otwiera się Koszmar ${maksKoszmar()}!${latwo ? " Poszło ci tak dobrze, że przeskakujesz jeden poziom." : ""}`, "nagroda");
}

function zmienKoszmar(n) {
  if (zajete || wyprawa.etap !== "obóz") return;
  postac.wybranyKoszmar = Math.max(0, Math.min(maksKoszmar(), n));
  rysuj();
  zapiszPostep();
}

function rysujKoszmar() {
  const n = postac.wybranyKoszmar, maks = maksKoszmar();
  element("koszmar").hidden = wyprawa.etap !== "obóz" || !maks;
  if (element("koszmar").hidden) return;
  const b = (tekst, etykieta, klucz, cel, wylaczony) => przyciskSprzetu(tekst, etykieta, "koszmar-" + klucz, () => zmienKoszmar(cel), wylaczony);
  const zalecany = Math.min(maks, sugerowanyKoszmar());
  element("koszmar").replaceChildren(napis("strong", n ? `😈 Koszmar ${n}` : "Zwykła trudność"),
    b("−", "Niższa trudność", "mniej", n - 1, !n), b("+", "Wyższa trudność", "wiecej", n + 1, n >= maks),
    ...(n ? [b("Zwykła", "Zwykła trudność", "zero", 0)] : []),
    ...(n === zalecany ? [] : [b(`Dla ciebie: ${zalecany}`, `Koszmar ${zalecany}, dobrany do twojego poziomu`, "zalecany", zalecany)]),
    ...(maks === n || maks === zalecany ? [] : [b(`Najwyższy: ${maks}`, `Koszmar ${maks}, najwyższy otwarty`, "maks", maks)]),
    napis("small", n ? `Wrogowie mają dodatkowe cechy, a łupy rangę ${rangaKoszmaru(n)}. Twój rekord w tym lochu: ${postac.koszmary[wyprawa.loch] || "brak"}. Za ukończenie dostajesz trop tytana.`
      : "Koszmar daje dużo lepsze łupy i nie ma końca. Każdy loch jest wtedy wyzwaniem, także pierwszy."));
}
