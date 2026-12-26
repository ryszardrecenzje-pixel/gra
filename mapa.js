// Mapa z lochami do wyboru.

const loch = () => LOCHY[wyprawa.loch];
const stopienLochu = (id) => (postac.ukonczone[id] || 0) + 1;
const boss = (id) => LOCHY[id].pokoje[LOCHY[id].pokoje.length - 1];

function narysujWroga(plotno, id) {
  const { rysunek, barwy } = PRZECIWNICY[id];
  narysuj(plotno, rysunek || id, true, barwy);
}

function wybierzLoch(id) {
  if (zajete || wyprawa.etap !== "obóz") return;
  wyprawa.loch = id;
  rysuj();
  zapiszPostep();
}

function wrocNaMape() {
  wyprawa = { etap: "obóz", loch: wyprawa.loch };
  return pokazKomnate();
}

function opisLochu() {
  const { opis, poziom } = loch();
  const ostrzezenie = postac.poziom < poziom ? " Masz niższy, będzie trudno!" : "";
  return `${opis} Sugerowany poziom postaci: ${poziom}.${ostrzezenie}`;
}

function rysujMape() {
  const naMapie = wyprawa.etap === "obóz";
  element("mapa").hidden = !naMapie;
  element("pole").hidden = naMapie;
  element("pole").style.setProperty("--podloga", loch().podloga);
  if (!naMapie) return;
  element("miejsca").replaceChildren(...Object.entries(LOCHY).map(([id, l]) => {
    const b = przycisk("", () => wybierzLoch(id));
    const obraz = document.createElement("canvas");
    narysujWroga(obraz, boss(id));
    b.className = "miejsce" + (postac.poziom < l.poziom ? " trudne" : "");
    b.style.setProperty("--x", l.x + "%");
    b.style.setProperty("--y", l.y + "%");
    b.setAttribute("aria-pressed", id === wyprawa.loch);
    b.dataset.klucz = "loch-" + id;
    b.append(obraz, napis("strong", l.nazwa), napis("span", `Sugerowany poziom: ${l.poziom}`),
      napis("small", postac.ukonczone[id] ? `Ukończony ${postac.ukonczone[id]}×` : "Nieukończony"));
    return b;
  }));
}
