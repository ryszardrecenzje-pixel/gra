// Walka turowa: jeden lub kilku wrogów naraz.
// wyprawa.wrogowie to lista wrogów, a wyprawa.cel to numer wybranego celu.

const zywi = () => wyprawa.wrogowie.map((w, i) => i).filter((i) => wyprawa.wrogowie[i].zycie > 0);
const polaWrogow = () => element("wrogowie").children;

// Mag zaczyna słabo, ale jego czary rosną z każdym poziomem.
const mocKlasy = () => klasa().moc.start + klasa().moc.naPoziom * (postac.poziom - 1);

function stworzWrogow(lista) {
  const grupa = ZASADY.wrogWGrupie[lista.length - 1];
  const ranga = 1 + (wyprawa.ranga - 1) * ZASADY.wzmocnienieStopnia;
  return lista.map((id, i) => {
    const wzor = PRZECIWNICY[id];
    const powtorzenia = lista.filter((x) => x === id).length;
    const numer = powtorzenia > 1 ? " " + lista.slice(0, i + 1).filter((x) => x === id).length : "";
    const zycie = Math.round(wzor.zycie * ranga * grupa.zycie);
    return {
      id, nazwa: wzor.nazwa + numer, zycie, maksZycie: zycie,
      atak: wzor.atak.map((a) => Math.max(1, Math.round(a * ranga * grupa.atak))),
      doswiadczenie: Math.round(wzor.doswiadczenie * ranga * grupa.zycie),
      dystans: klasa().dystans, tura: 0, zamach: false,
    };
  });
}

function rozpocznijWalke(lista) {
  Object.assign(wyprawa, { etap: "walka", odnowienie: 0, cel: 0, wrogowie: stworzWrogow(lista) });
  zapisz("Na drodze staje: " + wyprawa.wrogowie.map((w) => w.nazwa).join(", ") + ".");
}

function wybierzCel(i) {
  if (zajete || wyprawa.etap !== "walka" || wyprawa.wrogowie[i].zycie <= 0) return;
  wyprawa.cel = i;
  rysuj();
  zapiszPostep();
}

function poprawCel() {
  if (zywi().length && wyprawa.wrogowie[wyprawa.cel].zycie <= 0) wyprawa.cel = zywi()[0];
}

// ---------- Pole ----------

// Im większy dystans, tym dalej w prawo stoi wróg. W trójce środkowy jest trochę z tyłu.
function miejsceWroga(i) {
  const srodkowy = wyprawa.wrogowie.length === 3 && i === 1 ? 10 : 0;
  return (klasa().dystans ? 27 : 50) + wyprawa.wrogowie[i].dystans * 21 + srodkowy;
}

const RZEDY = [[0.375], [0.15, 0.95], [0.08, 0.62, 1.16]];

function postawWrogow() {
  const { wrogowie } = wyprawa;
  element("wrogowie").replaceChildren(...wrogowie.map((w, i) => {
    const pole = napis("div", "", "na-polu wrog");
    const plotno = document.createElement("canvas");
    narysujWroga(plotno, w.id);
    pole.append(document.createElement("progress"), plotno, napis("div", "❗", "zamach"));
    pole.style.setProperty("--rozmiar", PRZECIWNICY[w.id].rozmiar || 1);
    pole.style.setProperty("--rzad", RZEDY[wrogowie.length - 1][i]);
    pole.style.zIndex = wrogowie.length - i;
    pole.style.left = miejsceWroga(i) + "%";
    pole.hidden = w.zycie <= 0;
    pole.onclick = () => wybierzCel(i);
    return pole;
  }));
}

function rysujWrogow() {
  const walka = wyprawa.etap === "walka";
  const grupa = walka && wyprawa.wrogowie.length > 1;
  element("cele").hidden = !grupa;
  if (!walka) return;
  wyprawa.wrogowie.forEach((w, i) => {
    const pole = polaWrogow()[i];
    if (!pole) return;
    ustawPasek(pole.querySelector("progress"), w.zycie, w.maksZycie);
    pole.querySelector(".zamach").hidden = !w.zamach;
    pole.classList.toggle("cel", grupa && i === wyprawa.cel);
  });
  if (!grupa) return;
  element("cele").replaceChildren(...wyprawa.wrogowie.map((w, i) => {
    const b = przycisk(`${w.zamach ? "❗ " : ""}${w.nazwa} ${w.zycie}/${w.maksZycie}`, () => wybierzCel(i), zajete || w.zycie <= 0);
    b.setAttribute("aria-pressed", i === wyprawa.cel);
    b.dataset.klucz = "cel-" + i;
    return b;
  }));
}

// ---------- Tura gracza ----------

async function uderz(specjalny) {
  const cios = specjalny ? ciosSpecjalny() : { mnoznik: 1, uderzenia: 1, odepchniecie: 0, rozprysk: 0 };
  const bohater = element("bohater");
  let trafieni = [];

  for (let n = 0; n < cios.uderzenia && zywi().length; n++) {
    poprawCel();
    const { cel } = wyprawa;
    trafieni = cios.rozprysk ? [cel, ...zywi().filter((i) => i !== cel)] : [cel];
    const traf = (i) => zadajObrazenia(i, cios.mnoznik * (i === cel ? 1 : cios.rozprysk));
    if (klasa().dystans) {
      await Promise.all(trafieni.map((i) => atakZDystansu(bohater, polaWrogow()[i], specjalny ? "lod" : "ogien", () => traf(i))));
    } else {
      await atakWrecz(bohater, polaWrogow()[cel], () => trafieni.forEach(traf));
    }
    await pochowajPokonanych();
  }
  if (!zywi().length) return koniecWalki();

  poprawCel();
  if (cios.odepchniecie) await odepchnij(trafieni.filter((i) => wyprawa.wrogowie[i].zycie > 0), cios.odepchniecie);
  await turaWrogow(specjalny);
}

function zadajObrazenia(i, mnoznik) {
  const wrog = wyprawa.wrogowie[i], pole = polaWrogow()[i];
  const krytyk = Math.random() < szansaKrytyka();
  const obrazenia = Math.max(1, Math.round(
    (statystyka(klasa().glowna) + losuj(0, ZASADY.rozrzutObrazen))
    * mnoznik * mocKlasy() * (1 + premia("obrazenia"))
    * (krytyk ? ZASADY.mnoznikKrytyka + premia("mnoznikKrytyka") : 1)));
  wrog.zycie = Math.max(0, wrog.zycie - obrazenia);
  zapisz(`${krytyk ? "Cios krytyczny! " : ""}${wrog.nazwa} traci ${obrazenia} życia.`);
  otrzymajCios(pole);
  dymek(pole, obrazenia + (krytyk ? "!" : ""), krytyk ? "krytyk" : "");
  rysujZycie();
}

// Odepchnięcie przerywa też szykowany potężny cios.
async function odepchnij(numery, ile) {
  await Promise.all(numery.map((i) => {
    const wrog = wyprawa.wrogowie[i];
    const nowy = Math.min(klasa().dystans, wrog.dystans + ile);
    if (nowy === wrog.dystans) return null;
    wrog.dystans = nowy;
    zapisz(`${wrog.nazwa} zostaje odepchnięty${wrog.zamach ? " i traci zamach" : ""}.`);
    wrog.zamach = false;
    return idz(polaWrogow()[i], miejsceWroga(i));
  }));
  rysujZycie();
}

async function wypijMiksture() {
  wyprawa.mikstury--;
  wyprawa.licznik.mikstury++;
  const przed = postac.zycie;
  postac.zycie = Math.min(maksZycie(), przed + Math.max(ZASADY.leczenieMikstury, Math.round(maksZycie() * ZASADY.leczenieMiksturyProcent)));
  zapisz(`Mikstura przywraca ${postac.zycie - przed} życia.`);
  rysujZycie();
  await dymek(element("bohater"), "+" + (postac.zycie - przed), "leczenie");
  await turaWrogow(false);
}

async function bronSie() {
  zapisz("Przyjmujesz postawę obronną.");
  dymek(element("bohater"), "🛡️", "");
  await turaWrogow(false, true);
}

// ---------- Tura wrogów ----------

async function turaWrogow(poSpecjalnym, obrona = false) {
  wyprawa.odnowienie = poSpecjalnym ? ciosSpecjalny().odnowienie - 1 : Math.max(0, wyprawa.odnowienie - 1);

  // Kto stoi daleko, traci turę na podejście. Podchodzą wszyscy naraz.
  const daleko = zywi().filter((i) => wyprawa.wrogowie[i].dystans > 0);
  const blisko = zywi().filter((i) => !daleko.includes(i));
  if (daleko.length) {
    zapisz(daleko.map((i) => wyprawa.wrogowie[i].nazwa).join(", ") + (daleko.length > 1 ? " podchodzą bliżej." : " podchodzi bliżej."));
    await Promise.all(daleko.map((i) => {
      wyprawa.wrogowie[i].dystans--;
      return idz(polaWrogow()[i], miejsceWroga(i));
    }));
  }
  for (const i of blisko) {
    await atakWroga(i, obrona);
    if (postac.zycie === 0) return porazka();
  }
}

async function atakWroga(i, obrona) {
  const wrog = wyprawa.wrogowie[i], pole = polaWrogow()[i], bohater = element("bohater");

  // Boss co kilka tur szykuje potężny cios i traci na to turę: to czas na Obronę.
  if (PRZECIWNICY[wrog.id].boss && !wrog.zamach && ++wrog.tura % (PRZECIWNICY[wrog.id].coIleZamach || ZASADY.coIleZamach) === 0) {
    wrog.zamach = true;
    zapisz(`${wrog.nazwa} bierze wielki zamach! Użyj Obrony${klasa().cios.odepchniecie ? " albo go odepchnij" : ""}.`, "rana");
    rysujZycie();
    return dymek(pole, "Zamach!", "bol");
  }

  const potezny = wrog.zamach;
  wrog.zamach = false;
  const unik = Math.random() < szansaUniku();
  const obrazenia = Math.max(1, Math.round(
    (losuj(...wrog.atak) * (potezny ? ZASADY.mnoznikZamachu : 1) - premia("redukcja"))
    * (obrona ? 1 - ZASADY.redukcjaObrony : 1)));
  await atakWrecz(pole, bohater, () => {
    rysujZycie();
    if (potezny && obrona) wyprawa.licznik.bloki++;
    if (unik) {
      zapisz(`Unikasz ciosu! (${wrog.nazwa})`);
      uskok(bohater);
      dymek(bohater, "Unik!", "");
      return;
    }
    postac.zycie = Math.max(0, postac.zycie - obrazenia);
    zapisz(`${wrog.nazwa} ${potezny ? "miażdży cię za" : "zadaje ci"} ${obrazenia} obrażeń${obrona ? " (osłabione Obroną)" : ""}.`, "rana");
    otrzymajCios(bohater);
    dymek(bohater, obrazenia, "bol");
    rysujZycie();
  });
}

async function porazka() {
  zapisz("Padasz bez sił. Budzisz się przed lochem, bogatszy o doświadczenie.", "rana");
  await padnij(element("bohater"), false);
  wyprawa.etap = "porażka";
}

// ---------- Po zabójstwie ----------

async function pochowajPokonanych() {
  const polegli = wyprawa.wrogowie.map((w, i) => i)
    .filter((i) => wyprawa.wrogowie[i].zycie === 0 && !wyprawa.wrogowie[i].pochowany);
  if (!polegli.length) return;
  if (!zywi().length) wyprawa.licznik.zycieNaKoniec = postac.zycie / maksZycie();
  await Promise.all(polegli.map((i) => padnij(polaWrogow()[i], true)));
  for (const i of polegli) {
    wyprawa.wrogowie[i].pochowany = true;
    polaWrogow()[i].hidden = true;
    nagrodaZaZabojstwo(wyprawa.wrogowie[i]);
  }
}

function nagrodaZaZabojstwo(wrog) {
  postac.zabojstwa++;
  zapisz(`Pokonano: ${wrog.nazwa}. Doświadczenie +${wrog.doswiadczenie}.`, "nagroda");
  dodajMaterialy(Object.fromEntries(Object.entries(PRZECIWNICY[wrog.id].lupy)
    .map(([id, zakres]) => [id, losuj(...zakres)]).filter(([, ile]) => ile > 0)));
  const leczenie = Math.min(premia("leczenie"), maksZycie() - postac.zycie);
  if (leczenie > 0) {
    postac.zycie += leczenie;
    zapisz(`Odzyskujesz ${leczenie} życia.`);
    dymek(element("bohater"), "+" + leczenie, "leczenie");
  }
  dodajDoswiadczenie(wrog.doswiadczenie);
}

function koniecWalki() {
  if (wyprawa.tajna) {
    postac.tajne[wyprawa.loch] = (postac.tajne[wyprawa.loch] || 0) + 1;
    dajLegende();
    wyprawa.etap = "zwycięstwo";
    return;
  }
  if (wyprawa.pokoj < loch().pokoje.length - 1) {
    wyprawa.etap = "przejście";
    return;
  }
  postac.ukonczone[wyprawa.loch] = wyprawa.stopien;
  const odkryty = WARUNKI[loch().tajny.warunek]();
  if (odkryty) zapisz("Ściana odsuwa się ze zgrzytem. Za nią jest ukryta komnata!", "nagroda");
  wyprawa.etap = odkryty ? "tajemne" : "zwycięstwo";
}

// ---------- Ukryty boss ----------

async function wejdzDoUkrytejKomnaty() {
  await idz(element("bohater"), 105);
  wyprawa.tajna = true;
  wyprawa.mikstury++;
  postac.zycie = maksZycie();
  zapisz("Przy wejściu bije źródło: odzyskujesz całe życie i napełniasz jedną miksturę.", "nagroda");
  rozpocznijWalke([loch().tajny.boss]);
  await pokazKomnate();
}

function zostawUkrytaKomnate() {
  wyprawa.etap = "zwycięstwo";
}

// Legendarny przedmiot trafia do plecaka nawet wtedy, gdy plecak jest pełny.
function dajLegende() {
  const typy = Object.keys(SPRZET[postac.klasa]);
  const przedmiot = stworzPrzedmiot(typy[losuj(0, typy.length - 1)], wyprawa.ranga + 1, ZASADY.premiaLegendarnego);
  przedmiot.legendarny = true;
  postac.plecak.push(przedmiot);
  zapisz(`Legendarny przedmiot: ${wzorPrzedmiotu(przedmiot).nazwa}! ${opisPremii(przedmiot.premie)}. Szukaj w plecaku.`, "nagroda");
}
