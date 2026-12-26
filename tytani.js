// Łowy na tytanów: pojedyncze walki z olbrzymami. Każdy strzeże relikwii, która rośnie z każdą wygraną.
// postac.tropy: zebrane tropy. postac.tytani: ile razy pokonano każdego. postac.relikwie: relikwie, które działają.

const LOWY = {
  tropy: 3,          // tyle tropów kosztuje wygrane polowanie (przegrane nic nie kosztuje)
  maksRelikwii: 2,   // tyle relikwii działa naraz
  wzrost: 0.25,      // o tyle silniejsza jest relikwia z każdą następną wygraną
  coWygrana: 4,      // o tyle poziomów koszmaru silniejszy wraca pokonany tytan
};
// koszmar: siła za pierwszym razem, według poziomów z koszmar.js. Sam tytan jest w lochy.js pod tym samym id.
// premie: relikwia (rodzaje z umiejetnosci.js).
const TYTANI = {
  tytanGor: { koszmar: 2, relikwia: { ikona: "🪨", nazwa: "Serce góry", premie: { zycieProc: 0.15, pancerz: 0.03 } }, opis: "Śpi pod pasmem gór, które uważa za kołdrę." },
  matkaRojow: { koszmar: 5, relikwia: { ikona: "🦂", nazwa: "Żądło matki", premie: { zatrucie: 0.08, mocTrucizny: 0.3, obrazenia: 0.05 } }, opis: "Jej dzieci zjadły już trzy królestwa." },
  lewiatan: { koszmar: 8, relikwia: { ikona: "🌊", nazwa: "Łza lewiatana", premie: { energia: 30, obrazenia: 0.1 } }, opis: "Morze to tylko miejsce, w którym się chowa." },
  olbrzymPopiolow: { koszmar: 11, relikwia: { ikona: "🌋", nazwa: "Węgiel świata", premie: { obrazenia: 0.2, kolce: 0.15 } }, opis: "Tam, gdzie usiądzie, powstaje wulkan." },
  wszechwidzacy: { koszmar: 14, relikwia: { ikona: "👁️", nazwa: "Trzecia powieka", premie: { krytyk: 0.1, mnoznikKrytyka: 0.3 } }, opis: "Widzi twój następny ruch. Ten po nim też." },
  jezdziecKonca: { koszmar: 18, relikwia: { ikona: "⌛", nazwa: "Klepsydra końca", premie: { wampiryzm: 0.05, obrazenia: 0.12, zycieProc: 0.08 } }, opis: "Przyjeżdża ostatni. Zawsze punktualnie." },
};

const koszmarTytana = (id) => TYTANI[id].koszmar + (postac.tytani[id] || 0) * LOWY.coWygrana;
const silaRelikwii = (id) => (postac.tytani[id] ? 1 + (postac.tytani[id] - 1) * LOWY.wzrost : 0);
const premiaRelikwii = (rodzaj) => postac.relikwie.reduce((suma, id) => suma + (TYTANI[id].relikwia.premie[rodzaj] || 0) * silaRelikwii(id), 0);

function dajTrop() {
  postac.tropy++;
  zapisz(`Znajdujesz trop tytana. Masz: ${postac.tropy}.`, "nagroda");
}

async function wejdzDoTytana(id) {
  const n = koszmarTytana(id);
  wyprawa = { loch: wyprawa.loch, pokoj: 0, stopien: 1, ranga: rangaKoszmaru(n), koszmar: n, tytan: id, ...zapasyNaWyprawe(),
    licznik: { mikstury: 0, bloki: 0, skrzynie: 0, zycieNaKoniec: 0 } };
  postac.zycie = maksZycie();
  element("dziennik").replaceChildren();
  zapisz(TYTANI[id].opis);
  rozpocznijWalke([id]);
  await pokazKomnate();
}

function zacznijLowy(id) {
  if (postac.tropy < LOWY.tropy || wyprawa.etap !== "obóz" || wWalce()) return;
  pokazZakladke("gra");
  wykonaj(() => wejdzDoTytana(id), -1);
}

function pokonanyTytan() {
  const id = wyprawa.tytan, { relikwia } = TYTANI[id];
  postac.tropy -= LOWY.tropy;
  postac.tytani[id] = (postac.tytani[id] || 0) + 1;
  if (postac.tytani[id] === 1 && postac.relikwie.length < LOWY.maksRelikwii) postac.relikwie.push(id);
  zapisz(postac.tytani[id] > 1 ? `Relikwia ${relikwia.nazwa} rośnie w siłę: stopień ${postac.tytani[id]}.` : `Zdobywasz relikwię: ${relikwia.ikona} ${relikwia.nazwa}!`, "nagroda");
  dajLegende();
  zagrajDzwiek("zwyciestwo");
  wyprawa.etap = "zwycięstwo";
}

// Nowa relikwia zastępuje najdawniej włączoną, gdy brakuje miejsca.
const przelaczRelikwie = (id) => rozwin(!wWalce(), () => {
  postac.relikwie = postac.relikwie.includes(id) ? postac.relikwie.filter((x) => x !== id) : [...postac.relikwie, id].slice(-LOWY.maksRelikwii);
});

function rysujTytanow() {
  const mozna = postac.tropy >= LOWY.tropy && wyprawa.etap === "obóz";
  element("tropy").textContent = `👣 Tropy tytanów: ${postac.tropy}. Jedna wygrana kosztuje ${LOWY.tropy}, a przegrana nic.`;
  element("lowy-uwaga").hidden = wyprawa.etap === "obóz";
  element("tytani").replaceChildren(...Object.entries(TYTANI).map(([id, { relikwia, opis }]) => {
    const ile = postac.tytani[id] || 0, n = koszmarTytana(id), wzor = PRZECIWNICY[id], obraz = document.createElement("canvas");
    narysujWroga(obraz, id);
    const dziala = postac.relikwie.includes(id);
    return kartaPrzedmiotu(obraz, wzor.nazwa + (ile ? `, pokonany ${ile}×` : ""),
      [opis, `${postac.poziom >= poziomKoszmaru(n) ? "✔" : "⚠️"} Sugerowany poziom: ${poziomKoszmaru(n)}`, opisSlabosci(id).trim(), opisCech({ cechy: wzor.cechy }).trim(),
        `${relikwia.ikona} ${relikwia.nazwa}${ile ? `, stopień ${ile}` : ""}: ${opisRodzajow(relikwia.premie, silaRelikwii(id) || 1)}`],
      [przyciskSprzetu("Zapoluj", "Zapoluj: " + wzor.nazwa, "tytan-" + id, () => zacznijLowy(id), !mozna || wWalce()),
        ...(ile ? [przyciskSprzetu(dziala ? "Zdejmij relikwię" : "Włącz relikwię", (dziala ? "Zdejmij: " : "Włącz: ") + relikwia.nazwa, "relikwia-" + id, () => przelaczRelikwie(id), wWalce())] : [])],
      dziala ? "zalozony" : mozna ? "" : "puste");
  }));
}
