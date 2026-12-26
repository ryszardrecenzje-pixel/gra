// Układ strony: pasek boczny, widoki i podzakładki.

// id widoku to "zakladka-<nazwa>". Widać zawsze tylko jeden.
let widok = "gra";

// Duże widoki rysujemy tylko wtedy, gdy je widać. Resztę rysuje rysuj() w gra.js.
const rysujWidok = () => ({
  umiejetnosci: () => { rysujDrzewko(); rysujSzlify(); },
  tytani: () => rysujTytanow(),
  ekwipunek: () => rysujEkwipunek(),
  osiagniecia: () => rysujOsiagniecia(),
}[widok]?.());

function pokazZakladke(nazwa) {
  widok = nazwa;
  if (postac && wyprawa?.etap) rysujWidok();
  if (postac?.odkryte?.[nazwa] === "nowe") {
    postac.odkryte[nazwa] = "znane";
    document.querySelector(`[data-zakladka="${nazwa}"]`).classList.remove("nowe");
  }
  document.querySelectorAll("#zakladki button").forEach((b) => {
    if (b.dataset.zakladka === nazwa) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  document.querySelectorAll(".zakladka").forEach((z) => { z.hidden = z.id !== "zakladka-" + nazwa; });
  element("ekran-gry").hidden = nazwa !== "gra";
  przelaczMenu(false);
  window.scrollTo(0, 0);
}

function pokazEkran(gra) {
  document.body.classList.toggle("bez-postaci", !gra);
  element("ekran-wyboru").hidden = gra;
  pokazZakladke(gra ? "gra" : "");
  if (gra) return;
  document.body.classList.remove("w-walce");
  rysujWybor();
}

// Licznik przy pozycji menu pokazuje, że czeka tam coś do rozdania.
function ustawLicznik(nazwa, ile) {
  const pole = element("licznik-" + nazwa);
  pole.textContent = ile > 0 ? ile : "";
  pole.hidden = !(ile > 0);
  element("menu-kropka").hidden = ![...document.querySelectorAll(".licznik")].some((x) => !x.hidden && !x.parentElement.hidden);
}

// Na wąskim ekranie pasek boczny wysuwa się po kliknięciu.
function przelaczMenu(otwarte) {
  document.body.classList.toggle("menu-otwarte", otwarte);
  element("menu-przycisk").setAttribute("aria-expanded", otwarte);
}

function rysujPasek() {
  element("postac-nazwa").textContent = nazwaSpecjalizacji();
  element("postac-poziom").textContent = `Poziom ${postac.poziom}` + (postac.obieg ? `, gra +${postac.obieg}` : "") + opisTytulu();
  ustawPasek(element("doswiadczenie"), postac.doswiadczenie, progPoziomu());
  element("doswiadczenie-opis").textContent = `${postac.doswiadczenie} / ${progPoziomu()}`;
  element("zloto").textContent = `🪙 ${postac.zloto}`;
  element("wplywy").textContent = opisWplywu();
  element("belka-stan").textContent = `${nazwaSpecjalizacji()}, poz. ${postac.poziom} · 🪙 ${postac.zloto}`;
  ustawLicznik("postac", postac.punkty);
  ustawLicznik("tytani", koszmarOtwarty() && !odlozonaGra ? Math.floor(postac.tropy / LOWY.tropy) : 0);
  ustawLicznik("umiejetnosci", postac.punktyUmiejetnosci);
  rysujMenu();
}

// ---------- Menu odkrywane po kolei ----------

// Pozycja menu pojawia się, gdy warunek jest spełniony, i już nie znika. Czego tu nie ma, jest widoczne od początku.
const ODKRYWANE = {
  postac: () => postac.poziom > 1,
  umiejetnosci: () => postac.poziom > 1,
  ekwipunek: () => postac.plecak.length > 0 || Object.values(postac.ekwipunek).some(Boolean),
  rzemioslo: () => Object.values(postac.materialy).some((ile) => ile > 0),
  osiagniecia: () => Object.keys(postac.osiagniecia).length > 0,
  oboz: () => Object.keys(postac.ukonczone).length > 0 || postac.obieg > 0,
  rozwoj: () => postac.poziom >= 5,
  wyzwanie: () => postac.poziom >= 5,
  tytani: () => koszmarOtwarty(),
  druzyna: () => Object.keys(postac.towarzysze).length > 0,
};

function rysujMenu() {
  // Bohater dnia jest gotowy, więc w czasie wyzwania menu zostaje takie, jakie było.
  if (odlozonaGra) return;
  const pierwszyRaz = !postac.odkryte, cicho = pierwszyRaz && postac.poziom > 1;
  postac.odkryte ||= {};
  for (const [id, warunek] of Object.entries(ODKRYWANE)) {
    const b = document.querySelector(`[data-zakladka="${id}"]`);
    if (!postac.odkryte[id] && warunek()) {
      postac.odkryte[id] = cicho ? "znane" : "nowe";
      if (!cicho) zapisz(`Nowe w menu: ${b.dataset.nazwa}.`, "nagroda");
    }
    b.hidden = !postac.odkryte[id] && !ustawienia.caleMenu;
    b.classList.toggle("nowe", postac.odkryte[id] === "nowe" && !ustawienia.caleMenu);
  }
}

// Każde dziecko pudełka z data-tytul staje się osobną podzakładką.
function przygotujPodzakladki() {
  document.querySelectorAll(".podzakladki").forEach((pudelko) => {
    const czesci = [...pudelko.children], rzad = napis("div", "", "rzad");
    const pokaz = (numer) => czesci.forEach((c, i) => {
      c.hidden = i !== numer;
      rzad.children[i].setAttribute("aria-pressed", i === numer);
    });
    rzad.append(...czesci.map((c, i) => przycisk(c.dataset.tytul, () => pokaz(i))));
    pudelko.prepend(rzad);
    pokaz(0);
  });
}

function przygotujInterfejs() {
  document.querySelectorAll("#zakladki button").forEach((b) => {
    b.dataset.nazwa = b.childNodes[1].textContent;
    b.onclick = () => pokazZakladke(b.dataset.zakladka);
  });
  element("menu-przycisk").onclick = () => przelaczMenu(!document.body.classList.contains("menu-otwarte"));
  element("menu-tlo").onclick = () => przelaczMenu(false);
  document.addEventListener("keydown", (z) => { if (z.key === "Escape") przelaczMenu(false); });
  przygotujPodzakladki();
}
