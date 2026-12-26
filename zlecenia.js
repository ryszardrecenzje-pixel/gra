// Tablica zleceń w mieście: trzy zadania naraz, nagrodę odbiera się po powrocie.

const ILE_ZLECEN = 3;

// Pierwszy loch jest dostępny zawsze, także na początku Nowej gry plus.
const dostepneLochy = () => otwarteLochy().filter((id, i) => !i || poziomLochu(id) <= postac.poziom + 1);

// losuj: szczegóły zadania. waga: jak dużą część podstawowej nagrody daje.
const RODZAJE_ZLECEN = {
  wrog: { waga: 1, losuj: () => ({ cel: losowy(LOCHY[losowy(dostepneLochy())].pokoje.slice(0, -1).filter((p) => p !== "skarb").flat()), ile: losuj(3, 5) }), opis: (z) => `Pokonaj: ${PRZECIWNICY[z.cel].nazwa}, ${z.ile}×` },
  elita: { waga: 1.6, losuj: () => ({ ile: 2 }), opis: (z) => `Pokonaj elitarnych wrogów: ${z.ile}` },
  loch: { waga: 1.4, losuj: () => ({ cel: losowy(dostepneLochy()), ile: 1 }), opis: (z) => `Ukończ loch: ${LOCHY[z.cel].nazwa}` },
  bezMikstur: { waga: 2.2, losuj: () => ({ cel: losowy(dostepneLochy()), ile: 1 }), opis: (z) => `Ukończ bez mikstur: ${LOCHY[z.cel].nazwa}` },
  fala: { waga: 1.2, losuj: () => ({ ile: losuj(3, 6) }), opis: (z) => `Wygraj fale na arenie: ${z.ile}` },
  rzemioslo: { waga: 1.4, losuj: () => ({ ile: 2 }), opis: (z) => `Wytwórz sprzęt rzadki lub lepszy: ${z.ile}` },
  wydarzenie: { waga: 1, losuj: () => ({ ile: 3 }), opis: (z) => `Wejdź do nieznanych korytarzy: ${z.ile}` },
  // Zależne od reputacji (kiedy).
  dobro: { waga: 2.2, kiedy: () => postac.reputacja >= REPUTACJA.progZlecen, losuj: () => ({ ile: 2 }), opis: (z) => `Prośba wójta: zrób dobre uczynki, ${z.ile}×` },
  zlo: { waga: 2.6, kiedy: () => postac.reputacja <= -REPUTACJA.progZlecen, losuj: () => ({ ile: 2 }), opis: (z) => `Brudna robota: zrób złe uczynki, ${z.ile}×` },
};

function noweZlecenie() {
  const typ = losowy(Object.keys(RODZAJE_ZLECEN).filter((t) => (RODZAJE_ZLECEN[t].kiedy || (() => true))() && !postac.zlecenia.some((z) => z.typ === t)));
  const { waga, losuj: szczegoly } = RODZAJE_ZLECEN[typ];
  return { typ, postep: 0, ...szczegoly(), zloto: Math.round(35 * waga * (1 + (stopienRzemiosla() - 1) * 0.5)), krysztal: Math.round(2 * waga) };
}

function uzupelnijZlecenia() {
  while (postac.zlecenia.length < ILE_ZLECEN) postac.zlecenia.push(noweZlecenie());
}

// Gra zgłasza tu wszystko, co może się liczyć do zadania.
function zglos(typ, cel) {
  for (const z of postac.zlecenia) {
    if (z.typ !== typ || (z.cel && z.cel !== cel) || z.postep >= z.ile) continue;
    if (++z.postep === z.ile) zapisz(`Zlecenie wykonane: ${RODZAJE_ZLECEN[typ].opis(z)}. Odbierz nagrodę w mieście.`, "nagroda");
  }
}

function zakonczZlecenie(numer) {
  if (zajete || wyprawa.etap !== "miasto") return;
  const z = postac.zlecenia[numer];
  if (z.postep >= z.ile) {
    dodajZloto(z.zloto);
    dodajMaterialy({ krysztal: z.krysztal });
    postac.wyczyny.zlecenia = (postac.wyczyny.zlecenia || 0) + 1;
  }
  const nowe = noweZlecenie(); // stare jest jeszcze na liście, więc nie wylosuje się znowu
  postac.zlecenia[numer] = nowe;
  poZmianieSprzetu();
}

function rysujZlecenia() {
  element("zlecenia").replaceChildren(...postac.zlecenia.map((z, i) => {
    const gotowe = z.postep >= z.ile, opis = RODZAJE_ZLECEN[z.typ].opis(z);
    return kartaPrzedmiotu(gotowe ? "✅" : "📜", opis, [`Postęp: ${z.postep} / ${z.ile}`, `Nagroda: ${z.zloto} 🪙, ${opisMaterialow({ krysztal: z.krysztal })}`],
      [przyciskSprzetu(gotowe ? "Odbierz nagrodę" : "Wymień na inne", (gotowe ? "Odbierz nagrodę: " : "Wymień zlecenie: ") + opis, "zlecenie-" + i, () => zakonczZlecenie(i), zajete)], gotowe ? "j-legendarny" : "");
  }));
}
