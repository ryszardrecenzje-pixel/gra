// Obóz: budynki ulepszane za złoto i surowce. Tu też zaczyna się Nowa gra plus i wybiera znamiona.
// postac.oboz: poziomy budynków. postac.obieg: ile razy zaczęto od nowa. postac.znamiona: lista wybranych znamion.

const OBOZ = {
  maks: 8,
  zloto: 40,                 // następny poziom kosztuje tyle złota razy kwadrat poziomu
  surowiec: 4,               // i tyle surowca razy poziom
  odPoludnia: 3, odPolnocy: 6, // od tych poziomów potrzeba też surowców z lochów Południa i Północy
};
// premie: jak w umiejetnosci.js, za każdy poziom. daje: surowiec przynoszony po każdym ukończonym lochu (tyle sztuk, ile poziom).
// Pozostałe skutki (mikstury, drużyna, nauka, zlotoZWrogow, plecak) liczą funkcje niżej.
const BUDYNKI_OBOZU = {
  ognisko: { ikona: "🔥", nazwa: "Ognisko", opis: "życie +2%", premie: { zycieProc: 0.02 }, koszt: "skora", poludnie: "kosc", polnoc: "zywica" },
  kuznia: { ikona: "⚒️", nazwa: "Kuźnia", opis: "wytwarzanie tańsze o 2%, szansa na arcydzieło +1,5%", premie: { tansze: 0.02, arcydzielo: 0.015 }, daje: "ruda", koszt: "ruda", poludnie: "zar", polnoc: "lod" },
  zielarnia: { ikona: "🌿", nazwa: "Zielarnia", opis: "co 3 poziomy jedna mikstura więcej na każdej wyprawie", daje: "ziele", koszt: "ziele", poludnie: "perla", polnoc: "zywica" },
  koszary: { ikona: "🛡️", nazwa: "Koszary", opis: "towarzysze silniejsi o 5%", daje: "skora", koszt: "skora", poludnie: "jedwab", polnoc: "lod" },
  biblioteka: { ikona: "📚", nazwa: "Czytelnia", opis: "doświadczenie +3%", daje: "krysztal", koszt: "krysztal", poludnie: "perla", polnoc: "atrament" },
  skarbiec: { ikona: "💰", nazwa: "Skarbiec", opis: "złoto z wrogów +5%, plecak większy o 2 miejsca", koszt: "ruda", poludnie: "luska", polnoc: "szept" },
};

const poziomBudynku = (id) => postac.oboz[id] || 0;
const premiaObozu = (rodzaj) => Object.entries(BUDYNKI_OBOZU).reduce((suma, [id, b]) => suma + (b.premie?.[rodzaj] || 0) * poziomBudynku(id), 0)
  + postac.znamiona.reduce((suma, id) => suma + (ZNAMIONA[id].premie[rodzaj] || 0), 0);
const miksturyZObozu = () => Math.floor(poziomBudynku("zielarnia") / 3);
const silaZKoszar = () => 1 + 0.05 * poziomBudynku("koszary");
const naukaZObozu = () => 1 + 0.03 * poziomBudynku("biblioteka");
const zlotoZObozu = () => 1 + 0.05 * poziomBudynku("skarbiec");
const miejscaWPlecaku = () => ZASADY.miejscaWPlecaku + 2 * poziomBudynku("skarbiec");

function kosztBudynku(id) {
  const nowy = poziomBudynku(id) + 1, { koszt, poludnie, polnoc } = BUDYNKI_OBOZU[id];
  return { zloto: OBOZ.zloto * nowy ** 2, materialy: { [koszt]: OBOZ.surowiec * nowy,
    ...(nowy >= OBOZ.odPoludnia ? { [poludnie]: nowy } : {}), ...(nowy >= OBOZ.odPolnocy ? { [polnoc]: nowy - 2 } : {}) } };
}

function wymaganiaBudynku(id) {
  if (poziomBudynku(id) >= OBOZ.maks) return [[false, "Rozbudowany w pełni"]];
  const { zloto, materialy } = kosztBudynku(id);
  return [[postac.zloto >= zloto, `Złoto ${postac.zloto}/${zloto}`], wymagaMaterialow(materialy)];
}

function rozbuduj(id) {
  if (pierwszyBrak(wymaganiaBudynku(id))) return;
  const { zloto, materialy } = kosztBudynku(id), przed = maksZycie();
  postac.zloto -= zloto;
  zaplacMaterialami(materialy);
  postac.oboz[id] = poziomBudynku(id) + 1;
  postac.zycie += maksZycie() - przed;
  zapisz(`${BUDYNKI_OBOZU[id].nazwa} w obozie ma teraz poziom ${poziomBudynku(id)}.`, "nagroda");
  poZmianieSprzetu();
}

// Po każdym ukończonym lochu obóz przynosi surowce.
function plonyObozu() {
  const plony = {};
  for (const [id, { daje }] of Object.entries(BUDYNKI_OBOZU)) if (daje && poziomBudynku(id)) plony[daje] = (plony[daje] || 0) + poziomBudynku(id);
  if (!Object.keys(plony).length) return;
  zapisz("W obozie czekają na ciebie zapasy.");
  dodajMaterialy(plony);
}

// ---------- Nowa gra plus ----------

// ranga i poziom: o tyle wyższe są lochy w każdym obiegu. trudnosc: najmniejsza trudność lochu,
// pierwszy: mnożnik siły wrogów w Nowej grze +1, nastepny: w każdej kolejnej jeszcze tyle razy.
const OBIEG = { ranga: 24, poziom: 45, trudnosc: 3.5, pierwszy: 2.9, nastepny: 1.4, zostaje: 0.5 };
const ZNAMIONA = {
  ostrze: { ikona: "⚔️", nazwa: "Znamię ostrza", premie: { obrazenia: 0.12 } },
  serce: { ikona: "❤️", nazwa: "Znamię serca", premie: { zycieProc: 0.12 } },
  skala: { ikona: "🪨", nazwa: "Znamię skały", premie: { pancerz: 0.05 } },
  oko: { ikona: "🎯", nazwa: "Znamię oka", premie: { krytyk: 0.08 } },
  krew: { ikona: "🩸", nazwa: "Znamię krwi", premie: { wampiryzm: 0.04 } },
  iskra: { ikona: "⚡", nazwa: "Znamię iskry", premie: { energia: 20 } },
  los: { ikona: "🍀", nazwa: "Znamię losu", premie: { zdobycz: 0.25 } },
};

// W kolejnych obiegach te same lochy mają wyższe rangi i poziomy.
const rangaLochu = (id, stopien = 1) => LOCHY[id].ranga + stopien - 1 + postac.obieg * OBIEG.ranga;
const poziomLochu = (id) => LOCHY[id].poziom + postac.obieg * OBIEG.poziom;
const trudnoscLochu = (id) => (postac.obieg ? Math.max(LOCHY[id].trudnosc || 1, OBIEG.trudnosc) * OBIEG.pierwszy * OBIEG.nastepny ** (postac.obieg - 1) : LOCHY[id].trudnosc || 1);
// Co raz otwarte, zostaje otwarte po rozpoczęciu od nowa.
const przeszedl = (id) => Boolean(postac.ukonczone[id] || postac.obieg);
const nowaGraOtwarta = () => Boolean(postac.ukonczone.tron) && wyprawa.etap === "obóz" && !wWalce();
const wolneZnamiona = () => postac.obieg - postac.znamiona.length;

function zacznijNowyObieg() {
  if (!nowaGraOtwarta()) return;
  const b = element("nowy-obieg");
  if (!b.dataset.pewny) {
    b.dataset.pewny = "tak";
    b.textContent = "Na pewno? Lochy trzeba będzie przejść od nowa. Kliknij jeszcze raz";
    return;
  }
  postac.obieg++;
  Object.assign(postac, { ukonczone: {}, tajne: {}, decyzje: {}, reputacja: 0, zlecenia: [], sklep: null, zloto: Math.floor(postac.zloto * OBIEG.zostaje) });
  for (const id of Object.keys(postac.materialy)) postac.materialy[id] = Math.floor(postac.materialy[id] * OBIEG.zostaje);
  wyprawa = { etap: "obóz", loch: "krypta" };
  zapisz(`Świat zaczyna się od nowa, ale ty pamiętasz wszystko. Nowa gra +${postac.obieg}. Wybierz znamię w obozie.`, "nagroda");
  poZmianieSprzetu();
}

const wybierzZnamie = (id) => rozwin(wolneZnamiona() > 0 && !wWalce(), () => {
  postac.znamiona.push(id);
  zapisz(`Na skórze pojawia się ${ZNAMIONA[id].nazwa.toLowerCase()}.`, "nagroda");
});

// ---------- Widok ----------

function rysujOboz() {
  const gotowe = Object.keys(BUDYNKI_OBOZU).filter((id) => !pierwszyBrak(wymaganiaBudynku(id))).length;
  ustawLicznik("oboz", odlozonaGra ? 0 : gotowe + wolneZnamiona());
  element("budynki-obozu").replaceChildren(...Object.entries(BUDYNKI_OBOZU).map(([id, b]) => {
    const poziom = poziomBudynku(id), wymagania = wymaganiaBudynku(id), blokada = Boolean(pierwszyBrak(wymagania));
    return kartaPrzedmiotu(b.ikona, `${b.nazwa}, poziom ${poziom} z ${OBOZ.maks}`, [`Każdy poziom: ${b.opis}`, b.daje ? `Po ukończonym lochu: ${MATERIALY[b.daje].nazwa} ×${Math.max(1, poziom)}` : "",
      ...(poziom < OBOZ.maks ? opisWymagan(wymagania) : ["✔ Rozbudowany w pełni"])],
    poziom < OBOZ.maks ? [przyciskSprzetu(poziom ? "Rozbuduj" : "Zbuduj", "Rozbuduj: " + b.nazwa, "budynek-" + id, () => rozbuduj(id), blokada)] : [], poziom ? "zalozony" : blokada ? "puste" : "");
  }));

  const b = element("nowy-obieg");
  delete b.dataset.pewny;
  b.textContent = `Zacznij Nową grę +${postac.obieg + 1}`;
  b.disabled = !nowaGraOtwarta();
  element("obieg-opis").textContent = (postac.obieg ? `Trwa Nowa gra +${postac.obieg}. ` : "")
    + `${postac.ukonczone.tron ? "Droga jest otwarta." : "Otworzy się po ukończeniu Tronu Ciszy."} Lochy zaczniesz od początku, z dużo silniejszymi wrogami i lepszymi łupami. Zostają poziom, umiejętności, sprzęt, rzemiosło, drużyna i obóz oraz połowa złota i materiałów. Za każdy raz wybierasz jedno znamię.`;
  const wolne = wolneZnamiona(), ile = (id) => postac.znamiona.filter((x) => x === id).length;
  element("znamiona").replaceChildren(...(postac.obieg ? Object.entries(ZNAMIONA).map(([id, z]) =>
    kartaPrzedmiotu(z.ikona, z.nazwa + (ile(id) > 1 ? ` ×${ile(id)}` : ""), [opisRodzajow(z.premie)],
      wolne > 0 ? [przyciskSprzetu("Wybierz", z.nazwa, "znamie-" + id, () => wybierzZnamie(id), wWalce())] : [], ile(id) ? "zalozony" : wolne > 0 ? "" : "puste")) : []));
}

function przygotujOboz() {
  element("nowy-obieg").onclick = zacznijNowyObieg;
}
