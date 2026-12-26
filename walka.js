// Walka turowa: jeden lub kilku wrogów naraz.
// wyprawa.wrogowie to lista wrogów, a wyprawa.cel to numer wybranego celu.

const zywi = () => wyprawa.wrogowie.map((w, i) => i).filter((i) => wyprawa.wrogowie[i].zycie > 0);
const polaWrogow = () => element("wrogowie").children;

function stworzWrogow(lista, wIlu = lista.length) {
  const grupa = ZASADY.wrogWGrupie[wIlu - 1];
  const ranga = 1 + (wyprawa.ranga - 1) * ZASADY.wzmocnienieStopnia;
  const trudnosc = wyprawa.arena || wyprawa.otchlan ? 1 : wyprawa.koszmar ? silaKoszmaru(wyprawa.koszmar) : trudnoscLochu(wyprawa.loch);
  const dluga = wyprawa.rozmiar ? silaKomnaty() : 1, nagrody = rozmiar().nagrody;
  const { zycie: twardosc = trudnosc, atak: sila = trudnosc } = wyprawa.otchlan || wyprawa.wyzwanie || {};
  // Na arenie i w Otchłani doświadczenie i złoto nie rosną bez końca razem z siłą wrogów.
  const bezKonca = wyprawa.arena || wyprawa.otchlan;
  const rangaNauki = 1 + ((bezKonca ? Math.min(wyprawa.ranga, stopienRzemiosla() + 2) : wyprawa.ranga) - 1) * ZASADY.wzrostNauki;
  const nauka = wyprawa.arena ? ARENA.doswiadczenie : wyprawa.otchlan ? OTCHLAN.doswiadczenie : 1;
  return lista.map((id, i) => {
    const wzor = PRZECIWNICY[id];
    const powtorzenia = lista.filter((x) => x === id).length;
    const numer = powtorzenia > 1 ? " " + lista.slice(0, i + 1).filter((x) => x === id).length : "";
    const zycie = Math.round(wzor.zycie * ranga * grupa.zycie * twardosc * dluga);
    return {
      id, nazwa: wzor.nazwa + numer, zycie, maksZycie: zycie,
      atak: wzor.atak.map((a) => Math.max(1, Math.round(a * ranga * grupa.atak * sila * dluga))),
      doswiadczenie: Math.max(1, Math.round(wzor.doswiadczenie * rangaNauki * grupa.zycie * nauka * nagrody)),
      dystans: wyprawa.koszmar ? Math.min(KOSZMAR.dystans, klasa().dystans) : klasa().dystans, tura: 0, zamach: false, cechy: losujCechy(wzor),
    };
  });
}

// Elita: jeden, ale dużo silniejszy wróg.
function wzmocnijElite(wrog) {
  const { zycie, atak } = ZASADY.elita;
  wrog.elita = true;
  wrog.nazwa += " (elita)";
  wrog.zycie = wrog.maksZycie = Math.round(wrog.zycie * zycie);
  wrog.atak = wrog.atak.map((a) => Math.round(a * atak));
  wrog.doswiadczenie = Math.round(wrog.doswiadczenie * zycie);
}

function rozpocznijWalke(lista, elita = false) {
  Object.assign(wyprawa, { etap: "walka", odnowienia: {}, energia: maksEnergia(), tarcza: 0, sluga: null, wzmocnienia: [], cel: 0, wrogowie: stworzWrogow(lista) });
  if (elita) wyprawa.wrogowie.forEach(wzmocnijElite);
  zapisz("Na drodze staje: " + wyprawa.wrogowie.map((w) => w.nazwa).join(", ") + ".");
  if (slugaOdRazu()) {
    wyprawa.sluga = nowySluga();
    zapisz("Szkielet wstaje z ziemi razem z tobą.");
  }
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

// Grupa stoi po skosie: pierwszy najbliżej, następni dalej i wyżej, żeby się nie zasłaniali.
function miejsceWroga(i) {
  const { wrogowie } = wyprawa, odstep = [0, klasa().dystans ? 12 : 17, klasa().dystans ? 9 : 15][wrogowie.length - 1];
  const szerokosc = (element("wrogowie").children[i]?.offsetWidth || 96) / (element("pole").offsetWidth || 900) * 100;
  return Math.min(98 - szerokosc, (klasa().dystans ? 27 : 47) + wrogowie[i].dystans * 21 + i * odstep
    + (i ? ((PRZECIWNICY[wrogowie[0].id].rozmiar || 1) - 1) * 16 : 0)); // za dużym bossem trzeba stanąć dalej
}

const RZEDY = [[0.3], [0.08, 0.75], [0.05, 0.5, 0.95]];

function postawWrogow() {
  const { wrogowie } = wyprawa;
  element("wrogowie").replaceChildren(...wrogowie.map((w, i) => {
    const pole = napis("div", "", "na-polu wrog");
    const plotno = document.createElement("canvas");
    narysujWroga(plotno, w.id);
    pole.append(document.createElement("progress"), plotno, napis("div", "❗", "zamach"));
    pole.style.setProperty("--rozmiar", (PRZECIWNICY[w.id].rozmiar || 1) * (w.elita ? 1.25 : 1));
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
    const b = przycisk(`${w.zamach ? "❗ " : ""}${w.ogluszenie ? "💫 " : ""}${w.trucizna ? "☠️ " : ""}${w.nazwa} ${w.zycie}/${w.maksZycie}`, () => wybierzCel(i), zajete || w.zycie <= 0);
    b.setAttribute("aria-pressed", i === wyprawa.cel);
    b.dataset.klucz = "cel-" + i;
    return b;
  }));
}

// ---------- Tura gracza ----------

const zwyklyAtak = () => ({ id: "zwykly", mnoznik: 1, uderzenia: 1, energia: ZASADY.energiaAtaku });

// Ciosy odblokowane w drzewku umiejętności.
const poznaneCiosy = () => UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista)
  .filter((u) => u.cios && postac.umiejetnosci[u.id])
  .map((u) => oszlifuj({ id: u.id, nazwa: u.nazwa, ikona: u.ikona, ...u.cios }));

function przyciskCiosu(cios) {
  const tury = wyprawa.odnowienia[cios.id] || 0;
  return [`${cios.ikona} ${cios.nazwa} · ${tury ? `za ${tury}` : `${cios.energia}⚡`}${znakSkutecznosci(cios)}`,
    () => uderz(cios), tury > 0 || wyprawa.energia < cios.energia];
}

async function uderz(cios) {
  const bohater = element("bohater");
  let trafieni = [];
  wyprawa.energia -= cios.energia;
  if (cios.bomba) postac.bomby[cios.bomba]--;
  if (cios.odnowienie) wyprawa.odnowienia[cios.id] = cios.odnowienie;
  if (cios.ofiara) zran(cios.ofiara);
  if (cios.przywolanie) przywolajSluge();
  if (cios.leczenie) ulecz(Math.round(maksZycie() * cios.leczenie));
  if (cios.wzmocnienie) return wzmocnij(cios);
  if (cios.tarcza) {
    wyprawa.tarcza = Math.round(maksZycie() * cios.tarcza);
    zapisz(`Tarcza pochłonie ${wyprawa.tarcza} obrażeń.`);
    pokazEfekt(bohater, "tarcza");
    await dymek(bohater, "🔷 " + wyprawa.tarcza, "leczenie");
  }

  for (let n = 0; cios.mnoznik && n < cios.uderzenia && zywi().length; n++) {
    poprawCel();
    const { cel } = wyprawa;
    trafieni = cios.rozprysk ? [cel, ...zywi().filter((i) => i !== cel)] : [cel];
    const traf = (i) => zadajObrazenia(i, cios, i === cel ? 1 : cios.rozprysk);
    if (klasa().dystans || cios.bomba) {
      const pocisk = ({ lod: "lod", ogien: "ogien" })[zywiolCiosu(cios)] || "mrok";
      await Promise.all(trafieni.map((i) => atakZDystansu(bohater, polaWrogow()[i], pocisk, () => traf(i), stylCiosu(cios))));
    } else {
      await atakWrecz(bohater, polaWrogow()[cel], () => trafieni.forEach(traf), stylCiosu(cios));
    }
    await pochowajPokonanych();
  }
  if (!zywi().length) return koniecWalki();

  poprawCel();
  if (cios.odepchniecie) await odepchnij(trafieni.filter((i) => wyprawa.wrogowie[i].zycie > 0), cios.odepchniecie);
  await turaWrogow({ nietykalny: cios.nietykalnosc });
}

// Wzmocnienie nie zabiera tury: zaraz po nim wykonujesz następny ruch.
function wzmocnij({ id, nazwa, ikona, efekt, wzmocnienie: { premie, tury } }) {
  wyprawa.wzmocnienia = [...(wyprawa.wzmocnienia || []).filter((w) => w.id !== id), { id, nazwa, ikona, premie, tury }];
  zapisz(`${nazwa}: ${opisRodzajow(premie)} (tury: ${tury}).`, "nagroda");
  pokazEfekt(element("bohater"), efekt);
}

function odliczWzmocnienia() {
  bolesneKlatwy();
  wyprawa.wzmocnienia = (wyprawa.wzmocnienia || []).filter((w) => --w.tury > 0);
  wyprawa.energia = Math.min(wyprawa.energia, maksEnergia());
  for (const w of wyprawa.wrogowie) if (w.kruchosc && --w.kruchosc.tury <= 0) delete w.kruchosc;
}

function ulecz(ile) {
  const naprawde = Math.min(ile, maksZycie() - postac.zycie);
  if (naprawde <= 0) return;
  postac.zycie += naprawde;
  zapisz(`Odzyskujesz ${naprawde} życia.`);
  dymek(element("bohater"), "+" + naprawde, "leczenie");
  pokazEfekt(element("bohater"), "leczenie");
  rysujZycie();
}

function zadajObrazenia(i, cios, czesc) {
  const wrog = wyprawa.wrogowie[i], pole = polaWrogow()[i];
  if (Math.random() >= szansaTrafienia()) {
    zapisz(`Pudło! (${wrog.nazwa})`);
    dymek(pole, "Pudło", "");
    return;
  }
  const krytyk = Math.random() < szansaKrytyka();
  const dobicie = cios.egzekucja && wrog.zycie < wrog.maksZycie * ZASADY.progEgzekucji ? 2 : 1;
  const skutek = skutecznosc(cios, wrog);
  const ochrona = skutek > 1 ? 1 : 1 - cecha(wrog, "ochrona");
  const obrazenia = Math.max(1, Math.round(
    (silaAtaku() + losuj(0, ZASADY.rozrzutObrazen)) * ochrona
    * cios.mnoznik * czesc * dobicie * skutek * (1 + (wrog.kruchosc?.ile || 0)) * premiaBieglosci(zywiolCiosu(cios)) * mocKlasy() * (1 + premia("obrazenia"))
    * (krytyk ? ZASADY.mnoznikKrytyka + premia("mnoznikKrytyka") : 1)));
  cwicz(zywiolCiosu(cios));
  zabierzZycie(i, obrazenia, krytyk);
  if (krytyk) {
    wstrzas(3);
    zagrajDzwiek("krytyk");
  }
  zapisz(`${krytyk ? "Cios krytyczny! " : ""}${wrog.nazwa} traci ${obrazenia} życia.${skutek > 1 ? " To jego słabość!" : skutek < 1 ? " Jest na to odporny." : ""}`);

  if (cecha(wrog, "kolce")) ranaOdCechy(cecha(wrog, "kolce"), "Kolce wroga cię ranią.");
  if (premia("wampiryzm")) ulecz(Math.round(obrazenia * premia("wampiryzm")));
  const jad = Math.round(obrazenia * (premia("zatrucie") + (cios.trucizna || 0)) * (1 + premia("mocTrucizny")));
  if (jad > 0) wrog.trucizna = { ile: Math.max(jad, wrog.trucizna?.ile || 0), tury: ZASADY.turyTrucizny };
  if (cios.kruchosc && czesc === 1) wrog.kruchosc = { ile: cios.kruchosc.ile, tury: cios.kruchosc.tury + 1 };
  if (cios.ogluszenie && wrog.zycie > 0) oglusz(i, cios.ogluszenie);
}

function zabierzZycie(i, ile, krytyk = false) {
  const wrog = wyprawa.wrogowie[i], pole = polaWrogow()[i];
  wrog.zycie = Math.max(0, wrog.zycie - ile);
  otrzymajCios(pole);
  dymek(pole, ile + (krytyk ? "!" : ""), krytyk ? "krytyk" : "");
  rysujZycie();
}

// Ogłuszony wróg traci turę i zamach. Potem przez kilka tur jest odporny, żeby nie dało się go zablokować na stałe.
function oglusz(i, tury) {
  const wrog = wyprawa.wrogowie[i];
  if (wrog.odporny > 0) {
    zapisz(`${wrog.nazwa} jest chwilowo odporny na ogłuszenie.`);
    return;
  }
  wrog.ogluszenie = PRZECIWNICY[wrog.id].boss ? 1 : tury;
  wrog.odporny = ZASADY.turyOdpornosci;
  wrog.zamach = false;
  zapisz(`${wrog.nazwa} jest ogłuszony.`);
}

// Odepchnięcie przerywa też szykowany potężny cios.
async function odepchnij(numery, ile) {
  await Promise.all(numery.map((i) => {
    const wrog = wyprawa.wrogowie[i];
    const nowy = Math.min(klasa().dystans, wrog.dystans + ile);
    if (PRZECIWNICY[wrog.id].ciezki) {
      zapisz(`${wrog.nazwa} jest za ciężki, żeby go odepchnąć.`);
      return null;
    }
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
  odzyskajEnergie(ZASADY.energiaObrony);
  await turaWrogow();
}

const odzyskajEnergie = (ile) => { wyprawa.energia = Math.min(maksEnergia(), wyprawa.energia + ile); };

async function bronSie() {
  zapisz("Przyjmujesz postawę obronną.");
  wyprawa.licznik.obrony = (wyprawa.licznik.obrony || 0) + 1;
  cwicz("garda");
  dymek(element("bohater"), "🛡️", "");
  odzyskajEnergie(ZASADY.energiaObrony);
  await turaWrogow({ obrona: true });
}

// ---------- Szkielet nekromanty ----------

// wyprawa.sluga to { zycie, maksZycie } albo null. Szkielet walczy, dopóki ma życie.
const nowySluga = () => {
  const zycie = Math.max(1, Math.round(maksZycie() * (ZASADY.slugaZycie + premia("slugaZycie"))));
  return { zycie, maksZycie: zycie };
};
// Po rozwinięciu podstawy drogi Kości nie trzeba tracić tury na przywołanie.
const slugaOdRazu = () => Boolean(klasa().cios.przywolanie) && drogaPelna(0, DLUGOSC_PODSTAWY);
const pancerzSlugi = () => Math.min(0.75, pancerz() + premia("slugaPancerz"));

function przywolajSluge() {
  zapisz(wyprawa.sluga ? "Szkielet odzyskuje całe życie." : "Z ziemi wstaje szkielet i ściąga na siebie uwagę wrogów.");
  wyprawa.sluga = nowySluga();
  postawSluge();
  pokazEfekt(element("sluga"), "dusze");
}

function postawSluge() {
  const pole = element("sluga"), widoczny = wyprawa.etap === "walka" && Boolean(wyprawa.sluga);
  if (widoczny && pole.hidden) {
    pole.hidden = false;
    narysuj(pole.querySelector("canvas"), "sluga");
    ustawRuch(pole.querySelector("canvas"), "stoi");
  }
  pole.hidden = !widoczny;
  if (widoczny) ustawPasek(pole.querySelector("progress"), wyprawa.sluga.zycie, wyprawa.sluga.maksZycie);
}

async function turaSlugi() {
  if (!wyprawa.sluga) return;
  poprawCel();
  const { cel } = wyprawa;
  const obrazenia = Math.max(1, Math.round(silaAtaku() * mocKlasy() * (1 + premia("obrazenia")) * (ZASADY.slugaAtak + premia("slugaAtak"))));
  await atakWrecz(element("sluga"), polaWrogow()[cel], () => {
    zabierzZycie(cel, obrazenia);
    zapisz(`Szkielet zadaje ${obrazenia} obrażeń.`);
  });
  await pochowajPokonanych();
}

const slugaZaslania = () => wyprawa.sluga && Math.random() < ZASADY.slugaOslona + premia("slugaOslona");

async function ciosWSluge(pole, wrog, potezny) {
  const { sluga } = wyprawa, cel = element("sluga");
  const obrazenia = Math.max(1, Math.round(losuj(...wrog.atak) * (potezny ? ZASADY.mnoznikZamachu : 1) * (1 - pancerzSlugi())
    * (wrog.trucizna ? 1 - premia("oslabienie") : 1)));
  const trafienie = () => {
    sluga.zycie = Math.max(0, sluga.zycie - obrazenia);
    zapisz(`${wrog.nazwa} ${potezny ? "miażdży" : "trafia"} szkielet za ${obrazenia}.`);
    otrzymajCios(cel);
    dymek(cel, obrazenia, "bol");
    rysujZycie();
  };
  await (wrog.dystans > 0 ? atakZDystansu(pole, cel, "mrok", trafienie) : atakWrecz(pole, cel, trafienie, potezny ? "uderzenie" : "ciecie"));
  if (sluga.zycie > 0) return;
  zapisz("Szkielet rozsypuje się w proch. Możesz przywołać następny.", "rana");
  pokazEfekt(cel, "smierc");
  wyprawa.sluga = null;
  postawSluge();
}

// ---------- Tura wrogów ----------

async function turaWrogow({ obrona = false, nietykalny = false } = {}) {
  for (const id of Object.keys(wyprawa.odnowienia)) wyprawa.odnowienia[id] = Math.max(0, wyprawa.odnowienia[id] - 1);
  odliczWzmocnienia();
  odzyskajEnergie(przyrostEnergii());
  if (wyprawa.wyzwanie) wyprawa.licznik.tury++;

  await turaTowarzyszy();
  if (!zywi().length) return koniecWalki();
  await turaSlugi();
  if (!zywi().length) return koniecWalki();
  await dzialanieTrucizny();
  if (!zywi().length) return koniecWalki();

  dzialanieCech();
  // Ogłuszeni tracą turę. Kto stoi daleko, traci ją na podejście. Podchodzą wszyscy naraz.
  const gotowi = zywi().filter((i) => {
    const w = wyprawa.wrogowie[i];
    if (w.ogluszenie > 0) {
      w.ogluszenie--;
      return false;
    }
    w.odporny = Math.max(0, (w.odporny || 0) - 1);
    return true;
  });
  const daleko = gotowi.filter((i) => wyprawa.wrogowie[i].dystans > 0 && !PRZECIWNICY[wyprawa.wrogowie[i].id].zDystansu);
  const blisko = gotowi.filter((i) => !daleko.includes(i));
  if (daleko.length) {
    zapisz(daleko.map((i) => wyprawa.wrogowie[i].nazwa).join(", ") + (daleko.length > 1 ? " podchodzą bliżej." : " podchodzi bliżej."));
    await Promise.all(daleko.map((i) => {
      wyprawa.wrogowie[i].dystans--;
      return idz(polaWrogow()[i], miejsceWroga(i));
    }));
  }
  for (const i of blisko) {
    if (wyprawa.wrogowie[i].zycie > 0) await atakWroga(i, obrona, nietykalny);
    if (postac.zycie === 0) return porazka();
    await pochowajPokonanych();
  }
  if (!zywi().length) return koniecWalki();
  poprawCel();
  await sprawdzFazy();
}

// Boss, który stracił połowę życia, raz zmienia sposób walki.
async function sprawdzFazy() {
  for (const i of zywi()) {
    const w = wyprawa.wrogowie[i], { faza } = PRZECIWNICY[w.id];
    if (!faza || w.poFazie || w.zycie > w.maksZycie / 2) continue;
    w.poFazie = true;
    if (faza === "szal") {
      w.atak = w.atak.map((a) => Math.round(a * ZASADY.silaSzalu));
      zapisz(`${w.nazwa} wpada w szał! Jego ciosy są mocniejsze.`, "rana");
    } else if (faza === "regeneracja") {
      w.zycie += Math.round(w.maksZycie * ZASADY.regeneracjaBossa);
      zapisz(`${w.nazwa} odzyskuje część życia!`, "rana");
    } else {
      if (wyprawa.wrogowie.length + faza.length > 3) continue;
      wyprawa.wrogowie.push(...stworzWrogow(faza, 3));
      zapisz(`${w.nazwa} wzywa pomoc!`, "rana");
      postawWrogow();
    }
    rysujZycie();
    await dymek(polaWrogow()[i], { szal: "Szał!", regeneracja: "Regeneracja!" }[faza] || "Do mnie!", "krytyk");
  }
}

async function dzialanieTrucizny() {
  const zatruci = zywi().filter((i) => wyprawa.wrogowie[i].trucizna);
  if (!zatruci.length) return;
  for (const i of zatruci) {
    const w = wyprawa.wrogowie[i];
    zapisz(`Trucizna: ${w.nazwa} traci ${w.trucizna.ile} życia.`);
    zabierzZycie(i, w.trucizna.ile);
    pokazEfekt(polaWrogow()[i], "trucizna");
    if (--w.trucizna.tury === 0) delete w.trucizna;
  }
  await pochowajPokonanych();
}

async function atakWroga(i, obrona, nietykalny) {
  const wrog = wyprawa.wrogowie[i], pole = polaWrogow()[i], bohater = element("bohater");
  const wzor = PRZECIWNICY[wrog.id];

  // Boss co kilka tur szykuje potężny cios i traci na to turę: to czas na Obronę.
  const zamachu = wzor.boss && !wrog.zamach && ++wrog.tura % (wzor.coIleZamach || ZASADY.coIleZamach) === 0;
  if (!zamachu && !wrog.zamach && czasSztuczki(wzor, wrog.tura)) return wykonajSztuczke(i);
  if (zamachu) {
    wrog.zamach = true;
    zapisz(`${wrog.nazwa} bierze wielki zamach! Użyj Obrony${klasa().cios.odepchniecie && !wzor.ciezki ? " albo go odepchnij" : ""}.`, "rana");
    rysujZycie();
    return dymek(pole, "Zamach!", "bol");
  }
  if (!wrog.zamach && Math.random() < zastraszenie() * (wzor.boss ? 0.5 : 1)) {
    zapisz(`${wrog.nazwa} waha się i traci turę.`);
    return dymek(pole, "😨", "");
  }

  const potezny = wrog.zamach;
  wrog.zamach = false;
  if (potezny && obrona) wyprawa.licznik.bloki++;
  if (slugaZaslania()) return ciosWSluge(pole, wrog, potezny);
  const unik = nietykalny || Math.random() < szansaUniku();
  const obrazenia = Math.max(1, Math.round(
    losuj(...wrog.atak) * (potezny ? ZASADY.mnoznikZamachu : 1) * (1 - pancerz())
    * (wrog.trucizna ? 1 - premia("oslabienie") : 1) * (obrona ? 1 - ZASADY.redukcjaObrony : 1)));
  const cios = wrog.dystans > 0 ? (trafienie) => atakZDystansu(pole, bohater, "mrok", trafienie) : (trafienie) => atakWrecz(pole, bohater, trafienie, potezny ? "uderzenie" : "ciecie");
  await cios(() => {
    if (unik) {
      zapisz(`Unikasz ciosu! (${wrog.nazwa})`);
      cwicz("zwinnosc");
      uskok(bohater);
      dymek(bohater, "Unik!", "");
    } else {
      przyjmijCios(i, obrazenia, `${wrog.nazwa} ${potezny ? "miażdży cię za" : "zadaje ci"} ${obrazenia} obrażeń${obrona ? " (osłabione Obroną)" : ""}.`);
    }
    rysujZycie();
  });
  if (unik && Math.random() < premia("kontra")) {
    zapisz("Riposta!");
    await atakWrecz(bohater, pole, () => zadajObrazenia(i, zwyklyAtak(), 1));
  }
}

function przyjmijCios(i, obrazenia, opis) {
  const bohater = element("bohater");
  cwicz("hart");
  const pochloniete = Math.min(wyprawa.tarcza, obrazenia);
  wyprawa.tarcza -= pochloniete;
  postac.zycie = Math.max(0, postac.zycie - obrazenia + pochloniete);
  const wrog = wyprawa.wrogowie[i];
  if (obrazenia > pochloniete && cecha(wrog, "leczenie")) wrog.zycie = Math.min(wrog.maksZycie, wrog.zycie + Math.round(wrog.maksZycie * cecha(wrog, "leczenie")));
  zapisz(opis + (pochloniete ? ` Tarcza pochłania ${pochloniete}.` : ""), "rana");
  otrzymajCios(bohater);
  zagrajDzwiek("bol");
  dymek(bohater, obrazenia, "bol");
  if (premia("kolce")) {
    const oddane = Math.max(1, Math.round(obrazenia * premia("kolce")));
    zapisz(`Kolce ranią wroga za ${oddane}.`);
    zabierzZycie(i, oddane);
  }
  if (postac.zycie === 0 && premia("drugaSzansa") && !wyprawa.licznik.drugaSzansa) {
    wyprawa.licznik.drugaSzansa = 1;
    postac.zycie = Math.round(maksZycie() * 0.3);
    zapisz("Śmierć była o włos! Wstajesz z częścią życia.", "nagroda");
    dymek(bohater, "Druga szansa!", "krytyk");
  }
}

async function porazka() {
  zapisz("Padasz bez sił. Budzisz się na zewnątrz z nowym doświadczeniem.", "rana");
  zagrajDzwiek("porazka");
  await padnij(element("bohater"), false);
  if (wyprawa.wyzwanie) return podsumujWyzwanie();
  if (wyprawa.arena) porazkaNaArenie();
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
    if (cecha(wyprawa.wrogowie[i], "wybuch")) ranaOdCechy(cecha(wyprawa.wrogowie[i], "wybuch"), `${wyprawa.wrogowie[i].nazwa} wybucha, ginąc!`);
    nagrodaZaZabojstwo(wyprawa.wrogowie[i]);
  }
}

// Serca i surowce lochu nie rosną z rangą, bo ich ilość w przepisach też jest stała.
function materialyZWroga(wrog, boss) {
  const bezKonca = wyprawa.arena || wyprawa.otchlan;
  const ranga = bezKonca ? Math.min(wyprawa.ranga, stopienRzemiosla()) : wyprawa.ranga;
  const wiecej = (ile) => Math.floor(ile * (1 + (ranga - 1) * ZASADY.wzrostKosztu) + Math.random());
  const wynik = Object.fromEntries(Object.entries(PRZECIWNICY[wrog.id].lupy)
    .map(([id, zakres]) => [id, id === "serce" ? losuj(...zakres) : wiecej(losuj(...zakres))]));
  wynik.ziele = Math.random() < ZASADY.szansaZiela ? wiecej(1) : 0;
  wynik.esencja = boss || wrog.elita ? 1 : 0;
  if (!bezKonca && !wyprawa.tytan) wynik[SUROWCE_LOCHOW[wyprawa.loch]] = boss ? 2 : Math.random() < ZASADY.szansaSurowca ? 1 : 0;
  wynik.pyl = wyprawa.tytan && boss ? 5 : wyprawa.tajna ? 2 : wyprawa.otchlan && boss ? 1 : 0;
  return Object.fromEntries(Object.entries(wynik).filter(([, ile]) => ile >= 1));
}

function nagrodaZaZabojstwo(wrog) {
  if (wyprawa.wyzwanie) { // bohater dnia nie zbiera łupów, liczą się punkty
    zapisz(`Pokonano: ${wrog.nazwa}.`, "nagroda");
    if (premia("leczenieProc")) ulecz(Math.round(maksZycie() * premia("leczenieProc")));
    return;
  }
  postac.zabojstwa++;
  zglos("wrog", wrog.id);
  if (wrog.elita) {
    dodajWyczyn("elity");
    if (!wrog.straznik) wyprawa.licznik.elity = (wyprawa.licznik.elity || 0) + 1; // strażnika nie da się ominąć
    zglos("elita");
  }
  zapisz(`Pokonano: ${wrog.nazwa}. Doświadczenie +${wrog.doswiadczenie}.`, "nagroda");
  const { boss } = PRZECIWNICY[wrog.id];
  dodajMaterialy(materialyZWroga(wrog, boss));
  dodajZloto(Math.max(1, Math.round(wrog.doswiadczenie * losuj(25, 40) / 100 * zlotoZObozu())));
  if (boss || wrog.elita || Math.random() < ZASADY.szansaZnaleziska + premia("zdobycz") * 0.3) {
    znajdzPrzedmiot(losowyLup(boss && wyprawa.koszmar >= KOSZMAR.epickie ? "epicki" : wrog.elita || (boss && wyprawa.koszmar) ? "rzadki" : boss ? "solidny" : "zwykly"));
  }
  if (premia("leczenieProc")) ulecz(Math.round(maksZycie() * premia("leczenieProc")));
  dodajDoswiadczenie(Math.round(wrog.doswiadczenie * naukaZObozu()));
}

function koniecWalki() {
  if (wyprawa.wyzwanie) return koniecKomnatyWyzwania();
  doswiadczenieTowarzysza();
  if (wyprawa.arena) return koniecFali();
  if (wyprawa.otchlan) return koniecPietra();
  if (wyprawa.tytan) return pokonanyTytan();
  if (wyprawa.tajna) {
    postac.tajne[wyprawa.loch] = (postac.tajne[wyprawa.loch] || 0) + 1;
    dajLegende();
    zagrajDzwiek("zwyciestwo");
    wyprawa.etap = "zwycięstwo";
    return;
  }
  if (wyprawa.pokoj < komnaty().length - 1) {
    if (komnataStraznika(wyprawa.pokoj)) odpocznij();
    przejdzDalej();
    return;
  }
  if (wyprawa.koszmar) ukonczKoszmar();
  else {
    postac.ukonczone[wyprawa.loch] = wyprawa.stopien;
    if (["zaswiaty", "gwiazdy"].includes(loch().kraina)) dajTrop();
  }
  ukonczRozmiar();
  zglos("loch", wyprawa.loch);
  plonyObozu();
  if (WARUNKI.bezMikstur()) zglos("bezMikstur", wyprawa.loch);
  if (wyprawa.loch === "twierdza" && !nekromantaOdblokowany()) {
    zmienUstawienia({ nekromanta: true });
    zapisz("Nowa klasa odblokowana: Nekromanta! Znajdziesz go na ekranie wyboru postaci.", "nagroda");
  }
  if (wyprawa.loch === "twierdza" && WARUNKI.bezMikstur()) dodajWyczyn("smokBezMikstur");
  const odkryty = WARUNKI[loch().tajny.warunek]();
  if (odkryty) zapisz("Ściana odsuwa się ze zgrzytem. Za nią jest ukryta komnata!", "nagroda");
  zagrajDzwiek("zwyciestwo");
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
  znajdzPrzedmiot({ ...stworzPrzedmiot(losowyTyp(), wyprawa.ranga + 1, "legendarny"), zestaw: wyprawa.loch }, true);
}
