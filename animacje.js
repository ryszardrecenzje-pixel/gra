// Ruch na polu walki. Każda funkcja kończy się dopiero wtedy, gdy skończy się animacja.

let bezAnimacji = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tempo gry: 1, 2 albo 4. Dawne ustawienie "szybko" oznaczało dwa razy szybciej.
const TEMPA = [1, 2, 4];
const tempo = () => (TEMPA.includes(ustawienia.tempo) ? ustawienia.tempo : ustawienia.szybko ? 2 : 1);

function rysujTempo() {
  element("tempo").replaceChildren(...TEMPA.map((ile) => {
    const b = przycisk("×" + ile, () => { zmienUstawienia({ tempo: ile }); rysujTempo(); document.querySelector(`[data-klucz="tempo-${ile}"]`).focus({ preventScroll: true }); });
    b.setAttribute("aria-pressed", ile === tempo());
    b.setAttribute("aria-label", `Tempo gry razy ${ile}`);
    b.dataset.klucz = "tempo-" + ile;
    return b;
  }));
}

async function animuj(cel, klatki, czas, przebieg = "ease-in-out") {
  if (bezAnimacji) return;
  await cel.animate(klatki, { duration: czas / tempo(), easing: przebieg }).finished;
}

// Przejście postaci do pozycji podanej w procentach szerokości pola.
async function idz(kto, dokad, skad = parseFloat(kto.style.left)) {
  kto.style.left = dokad + "%";
  if (skad === dokad) return;
  const plotno = kto.querySelector("canvas");
  ustawRuch(plotno, "idzie");
  await animuj(kto, [{ left: skad + "%" }, { left: dokad + "%" }], 250 + Math.abs(dokad - skad) * 9, "linear");
  ustawRuch(plotno, "stoi");
}

// Doskok do celu, cios i powrót. Funkcja trafienie uruchamia się w chwili ciosu.
async function atakWrecz(kto, cel, trafienie, styl = "ciecie") {
  const kierunek = Math.sign(cel.offsetLeft - kto.offsetLeft);
  const wDol = cel.offsetTop + cel.offsetHeight - kto.offsetTop - kto.offsetHeight;
  const droga = `translate(${cel.offsetLeft - kto.offsetLeft - kierunek * kto.offsetWidth * 0.6}px, ${wDol}px)`;
  ustawRuch(kto.querySelector("canvas"), "cios");
  await animuj(kto, [
    { transform: "none" },
    { transform: `translate(${-kierunek * 10}px, 0)`, offset: 0.35 },
    { transform: droga },
  ], 260, "ease-in");
  trafienie();
  pokazEfekt(cel, styl);
  await animuj(kto, [{ transform: droga }, { transform: droga, offset: 0.3 }, { transform: "none" }], 320);
}

async function atakZDystansu(kto, cel, rodzaj, trafienie, styl = rodzaj) {
  ustawRuch(kto.querySelector("canvas"), "czar");
  await animuj(kto, [{ transform: "none" }, { transform: "none" }], 260);
  if (!bezAnimacji) {
    const pocisk = document.createElement("div");
    pocisk.className = "pocisk " + rodzaj;
    pocisk.style.left = kto.offsetLeft + kto.offsetWidth * (cel.offsetLeft > kto.offsetLeft ? 0.85 : 0.05) + "px";
    pocisk.style.top = kto.offsetTop + kto.offsetHeight * 0.4 + "px";
    element("pole").append(pocisk);
    const droga = cel.offsetLeft + cel.offsetWidth * 0.4 - pocisk.offsetLeft;
    const wDol = cel.offsetTop + cel.offsetHeight * 0.4 - pocisk.offsetTop;
    await animuj(pocisk, [{ transform: "none" }, { transform: `translate(${droga}px, ${wDol}px)` }], 180 + Math.abs(droga) * 0.7, "linear");
    pocisk.remove();
  }
  trafienie();
  pokazEfekt(cel, styl);
  await animuj(cel, [{ opacity: 1 }, { opacity: 1 }], 200);
}

function otrzymajCios(cel) {
  ustawRuch(cel.querySelector("canvas"), "bol");
  return animuj(cel.querySelector("canvas"), [
    { transform: "translateX(-5px)", filter: "brightness(3)" },
    { transform: "translateX(5px)", filter: "brightness(1)" },
    { transform: "translateX(-3px)" },
    { transform: "none" },
  ], 260);
}

const uskok = (cel) => animuj(cel.querySelector("canvas"), [
  { transform: "none" }, { transform: "translate(-22px, -10px)", opacity: 0.5 }, { transform: "none" },
], 320);

async function dymek(cel, tekst, klasa) {
  if (bezAnimacji) return;
  const napis = document.createElement("div");
  napis.className = "dymek " + klasa;
  napis.textContent = tekst;
  cel.append(napis);
  await animuj(napis, [
    { transform: "translate(-50%, 0)", opacity: 1 },
    { transform: "translate(-50%, -26px)", opacity: 1, offset: 0.7 },
    { transform: "translate(-50%, -34px)", opacity: 0 },
  ], 900, "ease-out");
  napis.remove();
}

async function padnij(kto, znika) {
  const rysunek = kto.querySelector("canvas");
  ustawRuch(rysunek, "pada");
  await animuj(rysunek, [{ opacity: 1 }, { opacity: 1 }], 480);
  if (!znika) return;
  pokazEfekt(kto, "smierc");
  rysunek.style.opacity = 0;
}
