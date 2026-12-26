// Rozwidlenia dróg i wydarzenia w lochach.

// ---------- Rozwidlenia ----------

// Do wyboru jest zwykła komnata i coś innego. Przed bossem droga jest tylko jedna.
function losujDrogi() {
  if (wyprawa.wyzwanie) return drogiWyzwania();
  if (wyprawa.otchlan) return drogiOtchlani(wyprawa.pokoj + 2);
  const pokoje = komnaty(), nastepny = wyprawa.pokoj + 1;
  const zwykla = pokoje[nastepny] === "skarb" ? { typ: "skarb" } : { typ: "walka", wrogowie: [pokoje[nastepny]].flat() };
  if (nastepny >= pokoje.length - 1) return [zwykla];
  if (komnataStraznika(nastepny)) return [{ typ: "straznik", wrogowie: zwykla.wrogowie }];
  const inna = zwykla.typ === "walka" && Math.random() < ZASADY.szansaElity
    ? { typ: "elita", wrogowie: [losowy(pokoje.slice(0, -1).filter((p) => p !== "skarb").flat())] }
    : { typ: "wydarzenie", id: losujWydarzenie() };
  return [zwykla, inna];
}

function losujWydarzenie() {
  const byly = wyprawa.byleWydarzenia || [];
  const mozliwe = Object.keys(WYDARZENIA).filter((id) => !byly.slice(-7).includes(id) && (WYDARZENIA[id].kiedy || (() => true))());
  // Skutki dawnych decyzji mają pierwszeństwo w co drugim korytarzu.
  const skutki = mozliwe.filter((id) => WYDARZENIA[id].kiedy);
  return losowy(skutki.length && Math.random() < 0.5 ? skutki : mozliwe);
}

function opisDrogi({ typ, wrogowie = [] }) {
  const nazwy = wrogowie.map((id) => PRZECIWNICY[id].nazwa).join(", ");
  return {
    skarb: "📦 Komnata ze skrzynią", wydarzenie: "❓ Nieznany korytarz",
    elita: `💀 Elita: ${nazwy}`, straznik: `🛡️ Strażnik piętra: ${nazwy}`, walka: `${wrogowie.some((id) => PRZECIWNICY[id].boss) ? "👑" : "⚔️"} ${nazwy}`,
  }[typ];
}

const opisRozwidlenia = () => (wyprawa.drogi?.length > 1 ? {
  elita: "Droga się rozwidla. Elita jest dużo silniejsza, ale na pewno zostawi dobry sprzęt.",
  wydarzenie: "Droga się rozwidla. W nieznanym korytarzu może czekać pomoc albo kłopoty.",
  skarb: "Droga się rozwidla. Za jednymi drzwiami stoi skrzynia.",
}[wyprawa.drogi[1].typ] : wyprawa.wyzwanie ? "Następna komnata wyzwania czeka." : wyprawa.otchlan ? "Na tym piętrze czeka strażnik schodów. Rozdaj punkty i zmień sprzęt." : wyprawa.drogi?.[0].typ === "straznik" ? "Schodów pilnuje strażnik piętra. Za nim odpoczniesz." : "Przed tobą ostatnia komnata. Rozdaj punkty i zmień sprzęt.");

// ---------- Wydarzenia ----------

// Wybór to [tekst, skutek, czy zablokowany, zmiana reputacji]. Więcej wydarzeń jest w reputacja.js.
// Skutki zmieniają postać i zwracają zdanie o tym, co się stało.
const zyciePrzez = (czesc) => Math.max(1, Math.round(maksZycie() * czesc));
// Wydarzenie nigdy nie zabija: zostaje co najmniej 1 życia.
function zran(czesc) {
  const ile = Math.min(zyciePrzez(czesc), postac.zycie - 1);
  postac.zycie -= ile;
  dymek(element("bohater"), ile, "bol");
  return ile;
}
const szansaZe = (id, podstawa) => Math.min(0.9, podstawa + statystyka(id) * 0.015);
const cenaWLochu = (ile) => Math.round(ile * (1 + (wyprawa.ranga - 1) * 0.5) * (1 - rabat()));
const dodajWplyw = (rodzaj, ile) => { wyprawa.wplyw = { ...wyprawa.wplyw, [rodzaj]: (wyprawa.wplyw?.[rodzaj] || 0) + ile }; };

const WYDARZENIA = {
  kapliczka: { nazwa: "Stara kapliczka", ikona: "🕯️", opis: "Świece palą się, choć nikogo tu nie ma.", wybory: () => [
    ["Pomódl się (życie +30%)", () => { ulecz(zyciePrzez(0.3)); return "Czujesz spokój i ulgę."; }, false, 2],
    ["Złóż ofiarę z krwi (życie −20%, obrażenia +15%)", () => { zran(0.2); dodajWplyw("obrazenia", 0.15); return "Do końca wyprawy zadajesz o 15% więcej obrażeń."; }, postac.zycie <= zyciePrzez(0.2)],
  ] },
  pulapka: { nazwa: "Korytarz pełen pułapek", ikona: "🪤", opis: "Pod płytkami coś tyka.", wybory: () => {
    const szansa = szansaZe("zrecznosc", 0.35);
    return [
      [`Rozbrój pułapki (szansa ${procent(szansa)}, zależy od zręczności)`, () => {
        if (Math.random() >= szansa) return `Klik! Tracisz ${zran(0.25)} życia.`;
        dodajMaterialy({ ruda: 2 + wyprawa.ranga, krysztal: 1 + wyprawa.ranga });
        return "Rozbrajasz mechanizm i zabierasz cenne części.";
      }],
      ["Przebiegnij (życie −8%)", () => `Strzałki tylko cię drasnęły. Tracisz ${zran(0.08)} życia.`],
    ];
  } },
  wedrowiec: { nazwa: "Wędrowny handlarz", ikona: "🧳", opis: "Skąd on się tu wziął? Uśmiecha się szeroko.", wybory: () => {
    const cena = cenaWLochu(15), szansa = szansaZe("charyzma", 0.25);
    return [
      [`Kup miksturę (${cena} 🪙)`, () => { postac.zloto -= cena; wyprawa.mikstury++; return "Masz jedną miksturę więcej."; }, postac.zloto < cena],
      [`Poproś o prezent (szansa ${procent(szansa)}, zależy od charyzmy)`, () => {
        if (Math.random() >= szansa) return "Handlarz śmieje się i znika w ciemności.";
        wyprawa.mikstury++;
        return "Handlarz polubił cię i daje ci miksturę za darmo.";
      }],
      [`Okradnij go (szansa ${procent(szansaZe("zrecznosc", 0.4))}, zależy od zręczności)`, () => {
        if (Math.random() >= szansaZe("zrecznosc", 0.4)) return `Handlarz był szybszy. Tracisz ${zran(0.15)} życia.`;
        wyprawa.mikstury++;
        const z = cenaWLochu(15);
        dodajZloto(z);
        return `Zabierasz mu miksturę i ${z} złota.`;
      }, false, -10],
    ];
  } },
  hazardzista: { nazwa: "Kościany hazardzista", ikona: "🎲", opis: "Szkielet stuka kośćmi o stół. „Zagramy?”", wybory: () => {
    const stawka = cenaWLochu(20);
    return [
      [`Zagraj o ${stawka} 🪙 (szansa 50%)`, () => {
        const wygrana = Math.random() < 0.5;
        dodajZloto(wygrana ? stawka : -stawka);
        return wygrana ? `Wygrywasz ${stawka} złota!` : `Przegrywasz ${stawka} złota.`;
      }, postac.zloto < stawka],
      ["Odejdź od stołu", () => "Szkielet wzrusza ramionami. Trochę mu grzechocze."],
    ];
  } },
  zrodlo: { nazwa: "Lśniące źródło", ikona: "⛲", opis: "Woda świeci słabym, błękitnym światłem.", wybory: () => [
    ["Napij się (życie +60%)", () => { ulecz(zyciePrzez(0.6)); return "Woda smakuje jak letni poranek."; }],
    ["Napełnij butelkę (+1 mikstura)", () => { wyprawa.mikstury++; return "Masz jedną miksturę więcej."; }],
  ] },
  wiezien: { nazwa: "Wołanie zza krat", ikona: "⛓️", opis: "Ktoś błaga o pomoc. Brzmi prawie jak człowiek.", wybory: () => [
    ["Otwórz kratę (ryzyko zasadzki)", () => {
      if (Math.random() < 0.35) {
        rozpocznijWalke([loch().pokoje[0]].flat());
        return "To była zasadzka!";
      }
      znajdzPrzedmiot(losowyLup("solidny"));
      return "Uwolniony więzień oddaje ci swój sprzęt.";
    }, false, 6],
    ["Idź dalej", () => "Wołanie cichnie za twoimi plecami.", false, -4],
  ] },
  ksiega: { nazwa: "Zakurzona księga", ikona: "📖", opis: "Litery same układają się w słowa.", wybory: () => {
    const szansa = szansaZe("inteligencja", 0.45), ile = Math.round(25 * (1 + (wyprawa.ranga - 1) * ZASADY.wzmocnienieStopnia));
    return [
      [`Przeczytaj (szansa ${procent(szansa)}, zależy od magii)`, () => {
        if (Math.random() >= szansa) return `Księga cię parzy. Tracisz ${zran(0.12)} życia.`;
        dodajDoswiadczenie(ile);
        return `Poznajesz dawne sekrety. Doświadczenie +${ile}.`;
      }],
      ["Sprzedaj kartki", () => { const z = cenaWLochu(10); dodajZloto(z); return `Wyrywasz ozdobne kartki warte ${z} złota.`; }],
    ];
  } },
  grobowiec: { nazwa: "Przeklęty grobowiec", ikona: "⚰️", opis: "Napis ostrzega: „Kto zabierze, ten osłabnie”.", wybory: () => [
    ["Zabierz sprzęt (dobry przedmiot, obrażenia −10%)", () => {
      dodajWplyw("obrazenia", -0.1);
      znajdzPrzedmiot(losowyLup("rzadki"));
      return "Klątwa minie po tej wyprawie: do tego czasu zadajesz o 10% mniej obrażeń.";
    }, false, -6],
    ["Zostaw grobowiec w spokoju", () => { ulecz(zyciePrzez(0.1)); return "Duch zmarłego dziękuje i leczy część twoich ran."; }, false, 4],
  ] },
};

async function wybierzWydarzenie(skutek, reputacja = 0) {
  const tekst = skutek();
  zapisz(tekst, "nagroda");
  if (reputacja) zmienReputacje(reputacja);
  if (wyprawa.etap === "walka") return pokazKomnate(); // wydarzenie zamieniło się w zasadzkę
  przejdzDalej(tekst);
}

// Komnata skończona: losujemy, co jest za następnymi drzwiami.
function przejdzDalej(wynik = "") {
  Object.assign(wyprawa, { etap: "przejście", wynik, drogi: losujDrogi() });
}
