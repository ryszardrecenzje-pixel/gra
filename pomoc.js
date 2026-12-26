// Porady dla początkujących, ustawienia, skróty klawiszowe i przenoszenie zapisu.

// ---------- Porady ----------

// Pokazujemy pierwszą pasującą poradę, której gracz jeszcze nie potwierdził.
const PORADY = [
  { id: "cechy", kiedy: () => wWalceTeraz() && wyprawa.wrogowie.some((w) => w.zycie > 0 && w.cechy?.length),
    tekst: "W Koszmarze wrogowie mają cechy, opisane pod ich nazwą. Kamiennego bij w jego słabość, żywotnego i wściekłego pokonaj szybko, a przy mściwym zostaw sobie zapas życia." },
  { id: "koszmar", kiedy: () => wyprawa.etap === "obóz" && koszmarOtwarty(),
    tekst: "Otworzyły się Zaświaty i Koszmar. Koszmar włączysz przyciskami nad mapą: nie ma końca, działa w każdym lochu i daje tropy, za które zapolujesz na tytanów." },
  { id: "faza", kiedy: () => wWalceTeraz() && wyprawa.wrogowie.some((w) => w.zycie > 0 && w.poFazie),
    tekst: "Boss stracił połowę życia i walczy teraz inaczej: wpada w szał, leczy się albo wzywa pomoc. Zostaw sobie energię na tę chwilę." },
  { id: "sztuczka", kiedy: () => wWalceTeraz() && wyprawa.wrogowie.some((w) => w.zycie > 0 && sztuczkaWroga(w.id)),
    tekst: "Każdy boss ma własną sztuczkę, opisaną pod jego nazwą. Osłonę bossa zdejmiesz ciosem, który osłabia cel, a klątwy mijają same po kilku turach." },
  { id: "zamach", kiedy: () => wWalceTeraz() && wyprawa.wrogowie.some((w) => w.zycie > 0 && w.zamach),
    tekst: "Wróg z ❗ bierze zamach. Jego następny cios będzie 3 razy mocniejszy. Użyj teraz Obrony!" },
  { id: "energia", kiedy: () => wWalceTeraz() && wyprawa.energia < ZASADY.energiaAtaku * 2,
    tekst: "Kończy ci się energia ⚡. Obrona ją odnawia i jednocześnie osłabia ciosy wrogów." },
  { id: "auto", kiedy: () => wWalceTeraz() && postac.zabojstwa >= 8,
    tekst: "Znasz już walkę. Przycisk „Walka automatyczna” sprawi, że postać będzie walczyć sama. W trudnych walkach własne decyzje dają więcej." },
  { id: "zycie", kiedy: () => wWalceTeraz() && postac.zycie < maksZycie() * 0.45 && wyprawa.mikstury > 0,
    tekst: "Masz mało życia. Wypij miksturę, zanim będzie za późno. Zapas odnawia się przy każdej wyprawie." },
  { id: "slabosc", kiedy: () => wWalceTeraz() && [zwyklyAtak(), ciosSpecjalny()].some((c) => skutecznosc(c, wyprawa.wrogowie[wyprawa.cel]) !== 1),
    tekst: "Znak ▲ przy ciosie oznacza słabość wroga (obrażenia +30%), a ▼ odporność (−25%). Żywioł zwykłego ataku zależy od broni." },
  { id: "grupa", kiedy: () => wWalceTeraz() && wyprawa.wrogowie.length > 1,
    tekst: "Przeciwko grupie wybierz cel: kliknij wroga na polu albo jego nazwę. Najlepiej najpierw dobić najsłabszego." },
  { id: "dystans", kiedy: () => wWalceTeraz() && postac.klasa === "mag",
    tekst: "Jako mag strzelasz z daleka. Wróg traci tury na podejście, a Lodowa fala go odpycha." },
  { id: "sluga", kiedy: () => wWalceTeraz() && postac.klasa === "nekromanta",
    tekst: "Zacznij od Przywołania. Szkielet walczy, dopóki ma życie, i ściąga na siebie większość ciosów. Ponowne Przywołanie go leczy, a w Rzemiośle (Ulepszanie) wzmocnisz go na stałe." },
  { id: "walka", kiedy: () => wWalceTeraz(),
    tekst: "Walczycie na zmianę. Zwykły atak kosztuje mało energii ⚡, a cios specjalny jest mocniejszy, ale trzeba na niego poczekać." },
  { id: "rozwidlenie", kiedy: () => wyprawa.etap === "przejście" && wyprawa.drogi?.length > 1,
    tekst: "Wybierz drzwi. Walka daje doświadczenie, a nieznany korytarz pozwala odpocząć albo zaryzykować." },
  { id: "reputacja", kiedy: () => wyprawa.etap === "wydarzenie" && WYDARZENIA[wyprawa.wydarzenie].wybory().some((w) => w[3]),
    tekst: "Ten wybór zmieni twoją reputację. Zależą od niej ceny, zlecenia, towarzysze i zakończenie gry. Ludzie pamiętają, co im robisz." },
  { id: "punkty", kiedy: () => postac.punkty > 0,
    tekst: "Masz punkty statystyk. Rozdaj je w widoku Postać. Przy każdej statystyce widać, co da następny punkt." },
  { id: "umiejetnosci", kiedy: () => postac.punktyUmiejetnosci > 0,
    tekst: "Masz punkty umiejętności. Otwórz widok Umiejętności i wybierz drogę rozwoju. Zmienisz ją za darmo, kiedy zechcesz." },
  { id: "talent", kiedy: () => !wWalceTeraz() && wolneTalenty() > 0 && Object.keys(TALENTY).some(talentDostepny),
    tekst: "Możesz wybrać talent w widoku Rozwój. Dostępne talenty zależą od tego, w które statystyki inwestujesz." },
  { id: "specjalizacja", kiedy: () => !wWalceTeraz() && wyborSpecjalizacji(),
    tekst: "Czas na specjalizację! W widoku Rozwój wybierz drogę, w którą włożono dość punktów umiejętności. Na 20. poziomie możesz ją pogłębić albo połączyć z inną." },
  { id: "plecak", kiedy: () => postac.plecak.length > 0,
    tekst: "W plecaku jest nowy sprzęt. Działa dopiero po założeniu w widoku Ekwipunek." },
  { id: "rzemioslo", kiedy: () => !wWalceTeraz() && Object.keys(SPRZET[postac.klasa]).some((typ) => !blokadaRzemiosla(typ, "zwykly")),
    tekst: "Masz materiały na własny sprzęt. W widoku Rzemiosło wybierz jakość: im lepsza, tym więcej wymaga. Każda praca podnosi poziom rzemiosła." },
  { id: "miasto", kiedy: () => wyprawa.etap === "obóz" && postac.zloto >= 80,
    tekst: "Masz już trochę złota. Zajrzyj do miasta: kowal ulepszy sprzęt, a w karczmie znajdziesz towarzysza." },
  { id: "autoWyprawa", kiedy: () => wyprawa.etap === "obóz" && Object.values(postac.ukonczone).some((ile) => ile > 1),
    tekst: "Potrzebujesz materiałów? Pod mapą rozwiń „Automatyczna wyprawa”, ustal zasady i wyślij automat do lochu, który już znasz." },
  { id: "mapa", kiedy: () => wyprawa.etap === "obóz",
    tekst: "Wybierz loch na mapie. Zielony poziom oznacza, że dasz sobie radę, czerwony, że będzie trudno." },
];

const wWalceTeraz = () => wyprawa.etap === "walka";

function rysujPorade() {
  const { poznane = [], bezPorad } = ustawienia;
  const porada = !bezPorad && !zajete && PORADY.find((p) => !poznane.includes(p.id) && p.kiedy());
  // W czasie animacji zostawiamy poprzednią poradę, żeby ekran nie skakał.
  if (zajete) return;
  element("porada").hidden = !porada;
  if (!porada) return;
  element("porada-tekst").textContent = "💡 " + porada.tekst;
  element("porada-ok").onclick = () => {
    zmienUstawienia({ poznane: [...poznane, porada.id] });
    rysuj();
  };
}

// ---------- Ustawienia ----------

let ustawienia = odczytajUstawienia();

function zmienUstawienia(zmiany) {
  ustawienia = { ...ustawienia, ...zmiany };
  zapiszUstawienia(ustawienia);
  rysujUstawienia();
}

function rysujUstawienia() {
  element("porady-wlaczone").checked = !ustawienia.bezPorad;
  element("cale-menu").checked = Boolean(ustawienia.caleMenu);
  rysujDzwiek();
}

// ---------- Podgląd następnego punktu ----------

function miary() {
  return {
    "atak": silaAtaku() * mocKlasy() * (1 + premia("obrazenia")), "życie": maksZycie(),
    "energia": maksEnergia(), "energia co turę": przyrostEnergii(),
    "trafienie %": szansaTrafienia() * 100, "krytyk %": szansaKrytyka() * 100, "unik %": szansaUniku() * 100,
    "pancerz %": pancerz() * 100, "zastraszenie %": zastraszenie() * 100, "szczęście do łupów %": szczescie() * 100,
  };
}

const liczba = (x) => String(Math.round(x * 10) / 10).replace(".", ",");

// Na chwilę zwiększa wartość, porównuje miary i przywraca stan.
function podglad(obiekt, id) {
  const przed = miary(), bylo = obiekt[id];
  obiekt[id] = (bylo || 0) + 1;
  const po = miary();
  if (bylo === undefined) delete obiekt[id]; else obiekt[id] = bylo;
  return Object.keys(przed).filter((m) => Math.abs(po[m] - przed[m]) >= 0.05)
    .map((m) => `${m.replace(" %", "")} ${liczba(przed[m])} → ${liczba(po[m])}${m.endsWith("%") ? "%" : ""}`).join(", ");
}

function opisCiosu({ mnoznik, energia, odnowienie, rozprysk }) {
  return (mnoznik ? `${Math.round(mnoznik * 100)}% ataku${rozprysk ? " (grupa)" : ""}, ` : "") + `${energia}⚡, co ${odnowienie} tur`;
}

// ---------- Klawiatura ----------

// 1–9: przyciski akcji. Q i E: poprzedni i następny cel.
function obsluzKlawisz(zdarzenie) {
  if (element("ekran-gry").hidden || zdarzenie.ctrlKey || zdarzenie.altKey || zdarzenie.metaKey) return;
  if (["TEXTAREA", "SELECT", "INPUT"].includes(document.activeElement?.tagName)) return;
  const klawisz = zdarzenie.key.toLowerCase();
  if (/^[1-9]$/.test(klawisz)) {
    const b = element("akcje").children[klawisz - 1];
    if (b && !b.disabled) b.click();
  } else if ((klawisz === "q" || klawisz === "e") && wWalceTeraz() && zywi().length > 1) {
    const lista = zywi(), krok = klawisz === "e" ? 1 : lista.length - 1;
    wybierzCel(lista[(lista.indexOf(wyprawa.cel) + krok) % lista.length]);
  }
}

// ---------- Przenoszenie zapisu ----------

async function skopiujKod() {
  const gra = prawdziwaGra(), kod = kodZapisu(gra.postac, gra.wyprawa);
  element("kod-wyjscie").value = kod;
  element("kod-wyjscie").select();
  try {
    await navigator.clipboard.writeText(kod);
    element("kod-stan").textContent = "Skopiowano. Wklej kod na drugim urządzeniu, na ekranie wyboru postaci.";
  } catch {
    element("kod-stan").textContent = "Zaznaczyłem kod. Skopiuj go ręcznie i wklej na drugim urządzeniu.";
  }
}

function wczytajKod() {
  const b = element("kod-wczytaj"), informacja = element("kod-blad");
  const stan = stanZKodu(element("kod-wejscie").value);
  if (!stan) {
    informacja.textContent = "To nie jest poprawny kod zapisu. Sprawdź, czy wkleiłeś go w całości.";
    return;
  }
  const { klasa: id, poziom } = stan.postac;
  const obecny = odczytajStan(id);
  if (obecny && b.dataset.pewny !== element("kod-wejscie").value) {
    b.dataset.pewny = element("kod-wejscie").value;
    informacja.textContent = `Masz już postać: ${KLASY[id].nazwa}, poziom ${obecny.postac.poziom}. Zastąpi ją ${KLASY[id].nazwa}, poziom ${poziom}. Kliknij jeszcze raz, żeby potwierdzić.`;
    return;
  }
  zapiszStan(stan.postac, stan.wyprawa);
  element("kod-wejscie").value = "";
  delete b.dataset.pewny;
  informacja.textContent = `Wczytano: ${KLASY[id].nazwa}, poziom ${poziom}.`;
  rysujWybor();
}

function przygotujPomoc() {
  element("lista-porad").replaceChildren(...PORADY.map((p) => napis("li", p.tekst)));
  element("porady-wlaczone").onchange = (z) => {
    zmienUstawienia(z.target.checked ? { bezPorad: false, poznane: [] } : { bezPorad: true });
    rysuj();
  };
  element("cale-menu").onchange = (z) => { zmienUstawienia({ caleMenu: z.target.checked }); rysuj(); };
  element("kod-kopiuj").onclick = skopiujKod;
  element("kod-wczytaj").onclick = wczytajKod;
  document.addEventListener("keydown", obsluzKlawisz);
  rysujUstawienia();
}
