// Automatyczne wyprawy: automat przechodzi cały loch według zasad gracza. Same ciosy wybiera auto.js.

// Zasady są w ustawieniach (autoZasady). Pierwsza możliwość jest domyślna.
const ZASADY_WYPRAWY = {
  ile: { nazwa: "Ile wypraw", opcje: { 1: "1", 3: "3", 10: "10", 50: "50" } },
  elity: { nazwa: "Elity", opcje: { omijaj: "Omijaj", walcz: "Walcz z nimi" } },
  korytarze: { nazwa: "Nieznane korytarze", opcje: { wchodz: "Wchodź", omijaj: "Omijaj" } },
  decyzje: { nazwa: "Decyzje", opcje: { bezpieczne: "Bezpieczne", dobre: "Dobre uczynki", zle: "Złe uczynki" } },
  powrot: { nazwa: "Wróć z lochu, gdy", opcje: { nigdy: "Nigdy", mikstury: "Skończą się mikstury", zycie: "Zostanie mało życia", oba: "Jedno albo drugie" } },
  tajne: { nazwa: "Ukryte komnaty", opcje: { omijaj: "Omijaj", wchodz: "Wchodź" } },
  koszmar: { nazwa: "Koszmar po wygranej", opcje: { zostan: "Ten sam poziom", podnos: "Podnoś o jeden" } },
  punkty: { nazwa: "Punkty statystyk", opcje: { czekaj: "Zostaw mi", rozdaj: "Rozdawaj same" } },
};
const MALO_ZYCIA = 0.4;
const RYZYKO = /szansa|ryzyko|elita|walk|życie −|tracisz|obrażenia −|okradnij/i; // słowa w opisie wyboru, które ostrzegają

const zasadaWyprawy = (id) => {
  const { opcje } = ZASADY_WYPRAWY[id], wybrana = ustawienia.autoZasady?.[id];
  return wybrana in opcje ? wybrana : id === "ile" ? "1" : Object.keys(opcje)[0];
};

// Trwa tylko do zamknięcia strony: po powrocie gracz sam uruchamia automat. null oznacza, że nie trwa.
let autoWyprawa = null;
let raportWyprawy = "";

const zdjecieStanu = () => ({ poziom: postac.poziom, zloto: postac.zloto, zabojstwa: postac.zabojstwa, materialy: { ...postac.materialy } });

function zacznijAutoWyprawe() {
  if (zajete || wyprawa.etap !== "obóz") return;
  autoWyprawa = { zostalo: Number(zasadaWyprawy("ile")), ukonczone: 0, zawrocone: 0, przed: zdjecieStanu() };
  raportWyprawy = "";
  rysuj();
  zaplanujAuto();
}

function zakonczAutoWyprawe(powod) {
  if (!autoWyprawa) return;
  const { przed, ukonczone, zawrocone } = autoWyprawa, po = zdjecieStanu();
  const materialy = Object.fromEntries(Object.entries(po.materialy).map(([id, ile]) => [id, ile - (przed.materialy[id] || 0)]).filter(([, ile]) => ile > 0));
  raportWyprawy = [`${powod} Ukończone lochy: ${ukonczone}` + (zawrocone ? `, zawrócone: ${zawrocone}` : ""),
    `Pokonani wrogowie: ${po.zabojstwa - przed.zabojstwa}`, `złoto ${zeZnakiem(po.zloto - przed.zloto)}`,
    po.poziom > przed.poziom ? `nowe poziomy: ${po.poziom - przed.poziom}` : "",
    Object.keys(materialy).length ? `materiały: ${opisMaterialow(materialy)}` : ""].filter(Boolean).join(" · ");
  autoWyprawa = null;
}

// Wybiera drzwi: zwykła droga jest pierwsza na liście, inna druga.
function autoDroga() {
  const [zwykla, inna] = wyprawa.drogi || [losujDrogi()[0]];
  if (inna?.typ === "elita" && zasadaWyprawy("elity") === "walcz") return inna;
  if (inna?.typ === "wydarzenie" && zasadaWyprawy("korytarze") === "wchodz") return inna;
  return zwykla;
}

function autoDecyzja() {
  const mozliwe = WYDARZENIA[wyprawa.wydarzenie].wybory().filter(([, , wylaczony]) => !wylaczony);
  const rep = ([, , , reputacja = 0]) => reputacja, zasada = zasadaWyprawy("decyzje");
  const [, skutek, , reputacja] = zasada === "dobre" ? mozliwe.reduce((a, b) => (rep(b) > rep(a) ? b : a))
    : zasada === "zle" ? mozliwe.reduce((a, b) => (rep(b) < rep(a) ? b : a))
      : mozliwe.find((w) => !RYZYKO.test(w[0]) && rep(w) >= 0) || mozliwe.find((w) => rep(w) >= 0) || mozliwe[mozliwe.length - 1];
  return () => wybierzWydarzenie(skutek, reputacja);
}

function czasWracac() {
  const zasada = zasadaWyprawy("powrot");
  return (["mikstury", "oba"].includes(zasada) && wyprawa.mikstury === 0) || (["zycie", "oba"].includes(zasada) && postac.zycie < maksZycie() * MALO_ZYCIA);
}

// Zwraca następny krok poza walką albo null, gdy automat skończył.
function krokWyprawy() {
  switch (wyprawa.etap) {
    case "obóz": return wejdzDoLochu;
    case "skarb": return otworzSkrzynie;
    case "wydarzenie": return autoDecyzja();
    case "tajemne": return zasadaWyprawy("tajne") === "wchodz" ? wejdzDoUkrytejKomnaty : zostawUkrytaKomnate;
    case "przejście":
      if (!czasWracac()) { const droga = autoDroga(); return () => nastepnyPokoj(droga); }
      autoWyprawa.zawrocone++;
      autoWyprawa.zostalo--;
      if (!autoWyprawa.zostalo) zakonczAutoWyprawe("Automat wrócił na mapę.");
      return wrocNaMape;
    case "zwycięstwo":
      autoWyprawa.ukonczone++;
      if (wyprawa.koszmar && zasadaWyprawy("koszmar") === "podnos") postac.wybranyKoszmar = Math.min(maksKoszmar(), wyprawa.koszmar + 1);
      if (--autoWyprawa.zostalo) return wejdzDoLochu;
      zakonczAutoWyprawe("Gotowe!");
      return null;
    case "porażka":
      zakonczAutoWyprawe("Porażka, automat się zatrzymał.");
      return null;
    default:
      zakonczAutoWyprawe("Automat się zatrzymał.");
      return null;
  }
}

function wykonajKrokWyprawy() {
  if (zasadaWyprawy("punkty") === "rozdaj" && postac.punkty) rozdajAutomatycznie();
  const krok = krokWyprawy();
  if (krok) return wykonaj(krok, -1);
  rysuj();
  return null;
}

// ---------- Ekran ----------

function rysujAutoWyprawe() {
  element("auto-wyprawa").hidden = wyprawa.etap !== "obóz" && !raportWyprawy;
  element("auto-zasady").hidden = wyprawa.etap !== "obóz" || Boolean(autoWyprawa);
  element("auto-raport").textContent = raportWyprawy && "🤖 " + raportWyprawy + ".";
  element("auto-raport").hidden = !raportWyprawy;
  element("auto-start").textContent = `🤖 Wyślij automat: ${loch().nazwa}`;
  element("auto-start").disabled = zajete;
}

function przygotujAutoWyprawe() {
  element("auto-pola").replaceChildren(...Object.entries(ZASADY_WYPRAWY).map(([id, { nazwa, opcje }]) => {
    const pole = napis("label", nazwa), lista = document.createElement("select");
    lista.append(...Object.entries(opcje).map(([wartosc, tekst]) => new Option(tekst, wartosc)));
    lista.value = zasadaWyprawy(id);
    lista.dataset.klucz = "zasada-" + id;
    lista.onchange = () => zmienUstawienia({ autoZasady: { ...ustawienia.autoZasady, [id]: lista.value } });
    pole.append(lista);
    return pole;
  }));
  element("auto-start").onclick = zacznijAutoWyprawe;
}
