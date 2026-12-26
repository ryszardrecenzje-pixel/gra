// Osiągnięcia: jednorazowa nagroda w złocie i tytuł, który można nosić przy nazwie postaci.

const czesciZestawu = () => Object.values(postac.ekwipunek).reduce((ile, p) => (p?.zestaw ? { ...ile, [p.zestaw]: (ile[p.zestaw] || 0) + 1 } : ile), {});
const najlepszyTowarzysz = () => Math.max(0, ...Object.values(postac.towarzysze).map((t) => t.poziom));

const ileW = (lochy, kraina) => Object.keys(lochy).filter((id) => krainaLochu(id) === kraina).length;

const OSIAGNIECIA = {
  poczatek: { ikona: "🩸", tytul: "Nowicjusz", opis: "Pokonaj pierwszego wroga.", nagroda: 10, cel: 1, stan: () => postac.zabojstwa },
  setka: { ikona: "⚔️", tytul: "Weteran", opis: "Pokonaj 100 wrogów.", nagroda: 60, cel: 100, stan: () => postac.zabojstwa },
  tysiac: { ikona: "🗡️", tytul: "Postrach lochów", opis: "Pokonaj 500 wrogów.", nagroda: 250, cel: 500, stan: () => postac.zabojstwa },
  lochy: { ikona: "🗺️", tytul: "Odkrywca", opis: "Ukończ każdy loch Południa.", nagroda: 200, cel: 5, stan: () => ileW(postac.ukonczone, "poludnie") },
  sekrety: { ikona: "🔮", tytul: "Łowca tajemnic", opis: "Pokonaj wszystkich ukrytych bossów Południa.", nagroda: 300, cel: 5, stan: () => ileW(postac.tajne, "poludnie") },
  polnoc: { ikona: "❄️", tytul: "Głos Północy", opis: "Ukończ każdy loch Północy.", nagroda: 500, cel: 4, stan: () => ileW(postac.ukonczone, "polnoc") },
  sekretyPolnocy: { ikona: "👁️", tytul: "Znający imiona", opis: "Pokonaj wszystkich ukrytych bossów Północy.", nagroda: 800, cel: 4, stan: () => ileW(postac.tajne, "polnoc") },
  zaswiaty: { ikona: "🌌", tytul: "Ten, który wrócił", opis: "Ukończ każdy loch Zaświatów.", nagroda: 1500, cel: 4, stan: () => ileW(postac.ukonczone, "zaswiaty") },
  sekretyZaswiatow: { ikona: "🕳️", tytul: "Rozmówca Pustki", opis: "Pokonaj wszystkich ukrytych bossów Zaświatów.", nagroda: 2500, cel: 4, stan: () => ileW(postac.tajne, "zaswiaty") },
  gwiazdy: { ikona: "🌠", tytul: "Obrońca gwiazd", opis: "Ukończ każdy loch świata Gwiazd.", nagroda: 5000, cel: 4, stan: () => ileW(postac.ukonczone, "gwiazdy") },
  sekretyGwiazd: { ikona: "🔭", tytul: "Astrolog", opis: "Pokonaj wszystkich ukrytych bossów Gwiazd.", nagroda: 8000, cel: 4, stan: () => ileW(postac.tajne, "gwiazdy") },
  dlugaDroga: { ikona: "🟠", tytul: "Wytrwały", opis: "Ukończ 5 lochów w wariancie trudnym.", nagroda: 400, cel: 5, stan: () => Object.values(postac.rozmiary).filter((r) => r >= 2).length },
  ekstremalny: { ikona: "🔴", tytul: "Nie do zdarcia", opis: "Ukończ 5 lochów w wariancie ekstremalnym.", nagroda: 1500, cel: 5, stan: () => Object.values(postac.rozmiary).filter((r) => r >= 3).length },
  koszmar: { ikona: "😈", tytul: "Zły sen", opis: "Ukończ loch na Koszmarze 10.", nagroda: 1500, cel: 10, stan: () => Math.max(0, ...Object.values(postac.koszmary)) },
  koszmarnik: { ikona: "🛌", tytul: "Pan koszmarów", opis: "Ukończ loch na Koszmarze 25.", nagroda: 5000, cel: 25, stan: () => Math.max(0, ...Object.values(postac.koszmary)) },
  tytani: { ikona: "🗿", tytul: "Pogromca tytanów", opis: "Pokonaj każdego tytana.", nagroda: 4000, cel: 6, stan: () => Object.keys(postac.tytani).length },
  szczyt: { ikona: "⛰️", tytul: "Na szczycie", opis: "Oszlifuj w pełni 5 ciosów.", nagroda: 1000, cel: 5, stan: () => Object.values(postac.szlify).filter((s) => s.poziom >= SZLIFY.maks).length },
  odNowa: { ikona: "🔁", tytul: "Wieczny wędrowiec", opis: "Zacznij Nową grę plus.", nagroda: 1000, cel: 1, stan: () => postac.obieg },
  gospodarz: { ikona: "⛺", tytul: "Gospodarz", opis: "Zdobądź razem 20 poziomów budynków w obozie.", nagroda: 400, cel: 20, stan: () => Object.values(postac.oboz).reduce((a, b) => a + b, 0) },
  smok: { ikona: "🐉", tytul: "Pogromca smoka", opis: "Ukończ Smoczą twierdzę bez użycia mikstury.", nagroda: 200, cel: 1, stan: () => postac.wyczyny.smokBezMikstur || 0 },
  elity: { ikona: "💀", tytul: "Łowca elit", opis: "Pokonaj 10 elitarnych wrogów.", nagroda: 100, cel: 10, stan: () => postac.wyczyny.elity || 0 },
  ciekawski: { ikona: "❓", tytul: "Ciekawski", opis: "Wejdź do 15 nieznanych korytarzy.", nagroda: 60, cel: 15, stan: () => postac.wyczyny.wydarzenia || 0 },
  swiety: { ikona: "😇", tytul: "Dobre serce", opis: "Zdobądź 70 punktów dobrej reputacji.", nagroda: 200, cel: 70, stan: () => Math.max(0, postac.reputacja) },
  lotr: { ikona: "😈", tytul: "Czarna owca", opis: "Zdobądź 70 punktów złej reputacji.", nagroda: 200, cel: 70, stan: () => Math.max(0, -postac.reputacja) },
  arena: { ikona: "🏟️", tytul: "Gladiator", opis: "Pokonaj 10. falę na arenie.", nagroda: 100, cel: 10, stan: () => postac.rekordAreny },
  mistrz: { ikona: "👑", tytul: "Mistrz areny", opis: "Pokonaj 20. falę na arenie.", nagroda: 300, cel: 20, stan: () => postac.rekordAreny },
  stroj: { ikona: "✨", tytul: "Elegant", opis: "Załóż 8 przedmiotów epickich lub lepszych.", nagroda: 200, cel: 8,
    stan: () => Object.values(postac.ekwipunek).filter((p) => ["epicki", "legendarny", "mityczny"].includes(p?.jakosc)).length },
  zestaw: { ikona: "◈", tytul: "Kolekcjoner", opis: "Załóż 6 części jednego zestawu.", nagroda: 150, cel: 6, stan: () => Math.max(0, ...Object.values(czesciZestawu())) },
  zlecenia: { ikona: "📜", tytul: "Człowiek od wszystkiego", opis: "Wykonaj 10 zleceń.", nagroda: 150, cel: 10, stan: () => postac.wyczyny.zlecenia || 0 },
  otchlan: { ikona: "🌀", tytul: "Zdobywca Otchłani", opis: "Pokonaj 15. piętro Otchłani.", nagroda: 300, cel: 15, stan: () => postac.rekordOtchlani },
  specjalista: { ikona: "🌳", tytul: "Własna droga", opis: "Wybierz oba stopnie specjalizacji.", nagroda: 150, cel: 2, stan: () => postac.specjalizacja.length },
  wprawa: { ikona: "🥋", tytul: "Mistrz fachu", opis: "Rozwiń dowolną biegłość do 10. poziomu.", nagroda: 200, cel: 10, stan: () => Math.max(...Object.keys(BIEGLOSCI).map(poziomBieglosci)) },
  mistrzWarsztatu: { ikona: "🔨", tytul: "Mistrz warsztatu", opis: "Osiągnij 13. poziom rzemiosła.", nagroda: 200, cel: 13, stan: () => postac.warsztat.poziom },
  mityczne: { ikona: "✹", tytul: "Twórca mitów", opis: "Stwórz mityczny przedmiot.", nagroda: 400, cel: 1, stan: () => postac.wyczyny.mityczne || 0 },
  przyjaciel: { ikona: "🐾", tytul: "Przyjaciel zwierząt i duchów", opis: "Rozwiń towarzysza do 10. poziomu.", nagroda: 150, cel: 10, stan: najlepszyTowarzysz },
};

const dodajWyczyn = (id) => { postac.wyczyny[id] = (postac.wyczyny[id] || 0) + 1; };

function sprawdzOsiagniecia() {
  for (const [id, { ikona, tytul, nagroda, cel, stan }] of Object.entries(OSIAGNIECIA)) {
    if (postac.osiagniecia[id] || stan() < cel) continue;
    postac.osiagniecia[id] = true;
    zapisz(`Osiągnięcie: ${ikona} ${tytul}!`, "nagroda");
    dodajZloto(nagroda);
  }
}

const opisTytulu = () => (postac.tytul ? ` · ${OSIAGNIECIA[postac.tytul].tytul}` : "");

function wybierzTytul(id) {
  if (zajete) return;
  postac.tytul = postac.tytul === id ? null : id;
  rysuj();
  zapiszPostep();
}

function rysujOsiagniecia() {
  const zdobyte = Object.keys(postac.osiagniecia).length, wszystkie = Object.keys(OSIAGNIECIA).length;
  element("osiagniecia-tytul").textContent = `Osiągnięcia (${zdobyte} / ${wszystkie})`;
  element("osiagniecia").replaceChildren(...Object.entries(OSIAGNIECIA).map(([id, o]) => {
    const mam = postac.osiagniecia[id];
    return kartaPrzedmiotu(o.ikona, o.tytul, [o.opis, mam ? "Zdobyte" : `Postęp: ${Math.min(o.stan(), o.cel)} / ${o.cel}. Nagroda: ${o.nagroda} 🪙`],
      mam ? [przyciskSprzetu(postac.tytul === id ? "Zdejmij tytuł" : "Noś tytuł", "Tytuł: " + o.tytul, "tytul-" + id, () => wybierzTytul(id), zajete)] : [],
      mam ? "j-legendarny" : "puste");
  }));
}
