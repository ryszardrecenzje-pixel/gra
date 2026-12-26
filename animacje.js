// Ruch na polu walki. Każda funkcja kończy się dopiero wtedy, gdy skończy się animacja.

let bezAnimacji = matchMedia("(prefers-reduced-motion: reduce)").matches;

async function animuj(cel, klatki, czas, przebieg = "ease-in-out") {
  if (bezAnimacji) return;
  await cel.animate(klatki, { duration: ustawienia.szybko ? czas / 2 : czas, easing: przebieg }).finished;
}

// Przejście postaci do pozycji podanej w procentach szerokości pola.
async function idz(kto, dokad, skad = parseFloat(kto.style.left)) {
  kto.style.left = dokad + "%";
  if (skad === dokad) return;
  kto.classList.add("idzie");
  await animuj(kto, [{ left: skad + "%" }, { left: dokad + "%" }], 250 + Math.abs(dokad - skad) * 9, "linear");
  kto.classList.remove("idzie");
}

// Doskok do celu, cios i powrót. Funkcja trafienie uruchamia się w chwili ciosu.
async function atakWrecz(kto, cel, trafienie) {
  const kierunek = Math.sign(cel.offsetLeft - kto.offsetLeft);
  const wDol = cel.offsetTop + cel.offsetHeight - kto.offsetTop - kto.offsetHeight;
  const droga = `translate(${cel.offsetLeft - kto.offsetLeft - kierunek * kto.offsetWidth * 0.6}px, ${wDol}px)`;
  // Postać odchyla się do zamachu i pochyla przy ciosie.
  animuj(kto.querySelector("canvas"), [
    { rotate: "0deg" }, { rotate: `${-kierunek * 14}deg`, offset: 0.25 }, { rotate: `${kierunek * 20}deg`, offset: 0.5 }, { rotate: "0deg" },
  ], 560);
  await animuj(kto, [
    { transform: "none" },
    { transform: `translate(${-kierunek * 10}px, 0)`, offset: 0.35 },
    { transform: droga },
  ], 260, "ease-in");
  trafienie();
  efekt(cel, "ciecie", 220);
  await animuj(kto, [{ transform: droga }, { transform: droga, offset: 0.3 }, { transform: "none" }], 320);
}

async function atakZDystansu(kto, cel, rodzaj, trafienie) {
  await animuj(kto, [{ transform: "none" }, { transform: "translateY(-8px)" }, { transform: "none" }], 260);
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
  await efekt(cel, "wybuch " + rodzaj, 280);
}

async function efekt(cel, klasa, czas) {
  if (bezAnimacji) return;
  const znak = document.createElement("div");
  znak.className = "efekt " + klasa;
  cel.append(znak);
  await animuj(znak, [
    { opacity: 1, transform: "rotate(-35deg) scale(.3)" },
    { opacity: 1, transform: "rotate(-35deg) scale(1.1)", offset: 0.6 },
    { opacity: 0, transform: "rotate(-35deg) scale(1.2)" },
  ], czas, "ease-out");
  znak.remove();
}

function otrzymajCios(cel) {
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
  const lezy = { transform: "rotate(-90deg)", opacity: znika ? 0 : 0.6 };
  Object.assign(rysunek.style, lezy);
  await animuj(rysunek, [{ transform: "none", opacity: 1 }, lezy], 500, "ease-in");
}
