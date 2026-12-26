// Układ strony: pasek boczny, widoki i podzakładki.

// id widoku to "zakladka-<nazwa>". Widać zawsze tylko jeden.
let widok = "gra";

function pokazZakladke(nazwa) {
  widok = nazwa;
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
  element("menu-kropka").hidden = ![...document.querySelectorAll(".licznik")].some((x) => !x.hidden);
}

// Na wąskim ekranie pasek boczny wysuwa się po kliknięciu.
function przelaczMenu(otwarte) {
  document.body.classList.toggle("menu-otwarte", otwarte);
  element("menu-przycisk").setAttribute("aria-expanded", otwarte);
}

function rysujPasek() {
  element("postac-nazwa").textContent = nazwaSpecjalizacji();
  element("postac-poziom").textContent = `Poziom ${postac.poziom}` + opisTytulu();
  ustawPasek(element("doswiadczenie"), postac.doswiadczenie, progPoziomu());
  element("doswiadczenie-opis").textContent = `${postac.doswiadczenie} / ${progPoziomu()}`;
  element("zloto").textContent = `🪙 ${postac.zloto}`;
  element("wplywy").textContent = opisWplywu();
  element("belka-stan").textContent = `${nazwaSpecjalizacji()}, poz. ${postac.poziom} · 🪙 ${postac.zloto}`;
  ustawLicznik("postac", postac.punkty);
  ustawLicznik("umiejetnosci", postac.punktyUmiejetnosci);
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
  document.querySelectorAll("#zakladki button").forEach((b) => { b.onclick = () => pokazZakladke(b.dataset.zakladka); });
  element("menu-przycisk").onclick = () => przelaczMenu(!document.body.classList.contains("menu-otwarte"));
  element("menu-tlo").onclick = () => przelaczMenu(false);
  document.addEventListener("keydown", (z) => { if (z.key === "Escape") przelaczMenu(false); });
  przygotujPodzakladki();
}
