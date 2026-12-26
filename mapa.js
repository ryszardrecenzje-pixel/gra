// Mapa z lochami do wyboru.

const loch = () => LOCHY[wyprawa.loch];
const stopienLochu = (id) => (postac.ukonczone[id] || 0) + 1;
const boss = (id) => LOCHY[id].pokoje[LOCHY[id].pokoje.length - 1];

const narysujWroga = (plotno, id) => narysuj(plotno, id, true);

function wybierzLoch(id) {
  if (zajete || wyprawa.etap !== "obóz") return;
  wyprawa.loch = id;
  rysuj();
  zapiszPostep();
}

function wrocNaMape() {
  wyprawa = { etap: "obóz", loch: wyprawa.loch };
  postac.zycie = Math.min(postac.zycie, maksZycie()); // premia z posiłku właśnie minęła
  return pokazKomnate();
}

// Warunki pojawienia się ukrytych bossów, sprawdzane tuż po pokonaniu głównego bossa.
const WARUNKI = {
  bezMikstur: () => wyprawa.licznik.mikstury === 0,
  zablokowanyZamach: () => wyprawa.licznik.bloki > 0,
  nietknietaSkrzynia: () => wyprawa.licznik.skrzynie === 0,
  pelnyStroj: () => Object.keys(MIEJSCA).every((m) => postac.ekwipunek[m]),
  zdrowyZwyciezca: () => wyprawa.licznik.zycieNaKoniec >= 0.5,
  elita: () => wyprawa.licznik.elity > 0,
  ciekawski: () => (wyprawa.byleWydarzenia || []).length >= 2,
  bezObrony: () => !wyprawa.licznik.obrony,
  samotnik: () => !postac.druzyna.length,
  najedzony: () => Boolean(wyprawa.najedzony),
  bezElit: () => !wyprawa.licznik.elity,
  sniacy: () => postac.koszmar >= 5,
  dlugaDroga: () => wyprawa.rozmiar >= 1,
  ekstremalny: () => wyprawa.rozmiar === 2,
  wyrazisty: () => Math.abs(postac.reputacja) >= 30,
};

function opisLochu() {
  const { opis } = loch(), poziom = poziomNaMapie(wyprawa.loch) + ROZMIARY[rozmiarNaMapie()].poziom;
  const ostrzezenie = postac.poziom < poziom ? " Masz niższy, będzie trudno!" : "";
  return `${opis} Sugerowany poziom postaci: ${poziom}.${ostrzezenie}`;
}

// Opowieść: przed pierwszym ukończeniem lochu i zaraz po nim.
function opowiesc() {
  if (wyprawa.koszmar) return "";
  if (wyprawa.etap === "obóz" && !postac.ukonczone[wyprawa.loch]) return loch().wstep;
  return wyprawa.etap === "zwycięstwo" && (wyprawa.stopien === 1 || loch().zakonczenie) ? (loch().zakonczenie ? zakonczenie() : loch().final) : "";
}

function plotka() {
  const { tajny } = loch();
  return postac.tajne[wyprawa.loch]
    ? `★ Ukryty boss pokonany: ${PRZECIWNICY[tajny.boss].nazwa}. ${tajny.plotka}`
    : `🔮 Plotka: ${tajny.plotka}`;
}

function rysujMape() {
  const naMapie = wyprawa.etap === "obóz";
  element("opowiesc").textContent = opowiesc();
  element("opowiesc").hidden = !opowiesc();
  element("mapa").hidden = !naMapie;
  element("krainy").hidden = !naMapie || !(krainaOtwarta("polnoc") || postac.poziom >= 5);
  rysujKoszmar();
  rysujRozmiar();
  element("pole").hidden = naMapie || wyprawa.etap === "miasto";
  const motyw = wyprawa.arena ? ["arena", ARENA.podloga] : wyprawa.otchlan || wyprawa.tytan ? ["otchlan", OTCHLAN.podloga] : [wyprawa.loch, loch().podloga];
  if (!element("pole").hidden) {
    narysujTlo(element("tlo"), ...motyw);
    ustawNastroj(motyw[0]);
  }
  element("plotka").hidden = !naMapie;
  if (!naMapie) return;
  const kraina = krainaLochu(wyprawa.loch);
  narysujMape(element("teren"), kraina);
  element("krainy").replaceChildren(...Object.entries(KRAINY).map(([id, nazwa]) => {
    const otwarta = krainaOtwarta(id);
    const b = przycisk(otwarta ? nazwa : `🔒 ${nazwa}: ukończ ${LOCHY[KLUCZ_KRAINY[id]].nazwa}`, () => wybierzLoch(Object.keys(LOCHY).find((l) => krainaLochu(l) === id)));
    b.setAttribute("aria-pressed", id === kraina);
    b.disabled = !otwarta;
    b.dataset.klucz = "kraina-" + id;
    return b;
  }));
  element("plotka").textContent = plotka();
  element("miejsca").replaceChildren(...Object.entries(LOCHY).filter(([id]) => krainaLochu(id) === kraina).map(([id, l]) => {
    const b = przycisk("", () => wybierzLoch(id));
    const obraz = document.createElement("canvas");
    narysujWroga(obraz, boss(id));
    b.className = "miejsce" + (postac.poziom < poziomNaMapie(id) ? " trudne" : "");
    b.style.setProperty("--x", l.x + "%");
    b.style.setProperty("--y", l.y + "%");
    b.setAttribute("aria-pressed", id === wyprawa.loch);
    b.dataset.klucz = "loch-" + id;
    const znaki = ROZMIARY.slice(0, ukonczoneRozmiary(id)).map((x) => x.ikona).join("");
    const podpis = napis("div", "", "podpis");
    podpis.append(napis("strong", l.nazwa), napis("span", `Poziom: ${poziomNaMapie(id)}`),
      napis("small", postac.wybranyKoszmar ? `Rekord: ${postac.koszmary[id] ? "Koszmar " + postac.koszmary[id] : "brak"}` : (postac.ukonczone[id] ? `Ukończony ${postac.ukonczone[id]}×` : "Nieukończony") + (postac.tajne[id] ? " ★" : "")), ...(znaki ? [napis("small", znaki)] : []));
    b.append(obraz, podpis);
    return b;
  }), przyciskMiasta(kraina));
}

function przyciskMiasta(kraina) {
  const b = przycisk("", () => wykonaj(wejdzDoMiasta, -1), zajete);
  b.className = "miejsce wioska";
  b.style.setProperty("--x", "50%");
  b.style.setProperty("--y", kraina === "poludnie" ? "34%" : "66%");
  b.dataset.klucz = "loch-miasto";
  const podpis = napis("div", "", "podpis");
  podpis.append(napis("strong", MIASTA[kraina]), napis("span", "Miasto"));
  b.append(podpis);
  return b;
}
