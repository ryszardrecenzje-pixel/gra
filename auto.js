// Walka automatyczna: gra sama wybiera ruchy. Bomb nie używa. Poza walką decyduje gracz albo automat z wyprawy.js.

const AUTO = { przerwa: 350 };
let zegarAuto = 0;

// Zwraca najrozsądniejszy ruch w tej turze (myślenie jest w taktyka.js).
function ruchAutomatyczny() {
  const { cios, cel, mikstura } = najlepszyRuch();
  if (mikstura) return wypijMiksture;
  if (!cios) return bronSie;
  wyprawa.cel = cel;
  return () => uderz(cios);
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
