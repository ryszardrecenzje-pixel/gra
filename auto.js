// Walka automatyczna: gra sama wybiera ruchy. Bomb nie używa. Poza walką decyduje gracz albo automat z wyprawy.js.

const AUTO = { przerwa: 350, malaZdrowia: 0.45 };
let zegarAuto = 0;

const najmocniejszy = (ciosy) => ciosy.reduce((a, b) => (silaCiosu(b) > silaCiosu(a) ? b : a), ciosy[0]);
const silaCiosu = (c) => c.mnoznik * c.uderzenia * skutecznosc(c, wyprawa.wrogowie[wyprawa.cel]) * (1 + (c.rozprysk || 0) * (zywi().length - 1));

// Zwraca najrozsądniejszy ruch w tej turze.
function ruchAutomatyczny() {
  const { wrogowie } = wyprawa, zyja = zywi();
  const blisko = zyja.filter((i) => wrogowie[i].dystans === 0 || PRZECIWNICY[wrogowie[i].id].zDystansu);
  const zamach = blisko.find((i) => wrogowie[i].zamach);
  wyprawa.cel = zamach ?? zyja.reduce((a, b) => (wrogowie[b].zycie < wrogowie[a].zycie ? b : a));
  const gotowe = [ciosSpecjalny(), ...poznaneCiosy()].filter((c) => !wyprawa.odnowienia[c.id] && wyprawa.energia >= c.energia);
  const uzyj = (warunek) => { const c = najmocniejszy(gotowe.filter(warunek)); return c && (() => uderz(c)); };
  const cel = wrogowie[wyprawa.cel], zdrowie = postac.zycie / maksZycie();

  const przywolanie = !wyprawa.sluga && uzyj((c) => c.przywolanie);
  if (przywolanie) return przywolanie;
  if (zamach !== undefined) {
    return uzyj((c) => c.nietykalnosc || (c.ogluszenie && !cel.odporny) || (c.odepchniecie && !PRZECIWNICY[cel.id].ciezki)) || bronSie;
  }
  if (zdrowie < AUTO.malaZdrowia && blisko.length) {
    const leczenie = uzyj((c) => c.leczenie);
    if (leczenie) return leczenie;
    if (wyprawa.mikstury > 0) return wypijMiksture;
  }
  if (blisko.length && !wyprawa.tarcza) {
    const tarcza = uzyj((c) => c.tarcza);
    if (tarcza) return tarcza;
  }
  const mozeZaatakowac = wyprawa.energia >= ZASADY.energiaAtaku;
  return uzyj((c) => !c.przywolanie && !(c.ofiara && zdrowie < 0.5) && silaCiosu(c) > silaCiosu(zwyklyAtak()))
    || (mozeZaatakowac ? () => uderz(zwyklyAtak()) : bronSie);
}

const wGrze = () => Boolean(wyprawa) && element("ekran-wyboru").hidden;
const autoDziala = () => wGrze() && (wyprawa.etap === "walka" ? Boolean(ustawienia.auto || autoWyprawa) : Boolean(autoWyprawa));

// Wywoływane po każdym ruchu. Wyłączenie działa od następnej tury.
function zaplanujAuto() {
  clearTimeout(zegarAuto);
  if (!autoDziala()) return;
  zegarAuto = setTimeout(() => {
    if (!autoDziala() || zajete) return;
    if (wyprawa.wyzwanie) wyprawa.licznik.automat = true;
    if (wyprawa.etap === "walka") wykonaj(() => ruchAutomatyczny()(), -1);
    else wykonajKrokWyprawy();
  }, AUTO.przerwa / tempo());
}

// Ten sam przycisk zatrzymuje walkę automatyczną i automatyczną wyprawę.
function przelaczAuto() {
  if (autoWyprawa) {
    zakonczAutoWyprawe("Zatrzymano na twoje życzenie.");
    zmienUstawienia({ auto: false });
    return rysuj();
  }
  zmienUstawienia({ auto: !ustawienia.auto });
  rysujAuto();
  zaplanujAuto();
}

function rysujAuto() {
  const b = element("auto-walka");
  element("sterowanie").hidden = wyprawa.etap !== "walka" && !autoWyprawa;
  rysujTempo();
  rysujAutoWyprawe();
  b.setAttribute("aria-pressed", Boolean(ustawienia.auto || autoWyprawa));
  b.textContent = autoWyprawa ? `⏹️ Zatrzymaj automat (zostało wypraw: ${autoWyprawa.zostalo})` : ustawienia.auto ? "⏸️ Zatrzymaj walkę automatyczną" : "▶️ Walka automatyczna";
}
