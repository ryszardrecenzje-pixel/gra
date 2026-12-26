// Arena: fale coraz silniejszych wrogów. Złoto z puli dostajesz w całości, gdy odejdziesz na czas.

const ARENA = { coIleBoss: 5, zlotoZaFale: 6, leczenie: 0.2, wzrost: 1.04, doswiadczenie: 0.3, podloga: "#9a8358" };

// wzrost: z każdą falą wrogowie rosną coraz szybciej, więc arena zawsze kiedyś się kończy.
// doswiadczenie: na arenie jest go mniej, żeby nie zastępowała lochów.
const rangaFali = (fala) => Math.ceil(fala / 2 * ARENA.wzrost ** fala);
// Po dobrym wyniku nie trzeba zaczynać od najsłabszych fal.
const pierwszaFala = () => Math.max(1, Math.floor(postac.rekordAreny / 2));

function losujFale(fala) {
  const wrogowie = otwarteLochy().flatMap((id) => LOCHY[id].pokoje.filter((p) => p !== "skarb").flat());
  const wybierz = (czyBoss) => losowy(wrogowie.filter((id) => Boolean(PRZECIWNICY[id].boss) === czyBoss));
  if (fala % ARENA.coIleBoss === 0) return [wybierz(true)];
  return Array.from({ length: Math.min(3, Math.ceil((fala % ARENA.coIleBoss) / 1.5)) }, () => wybierz(false));
}

async function wejdzNaArene() {
  const fala = pierwszaFala();
  wyprawa = { loch: wyprawa.loch, pokoj: 0, stopien: 1, ranga: rangaFali(fala), ...zapasyNaWyprawe(),
    licznik: { mikstury: 0, bloki: 0, skrzynie: 0, zycieNaKoniec: 0 }, arena: { fala, zloto: 0, wrogowie: losujFale(fala) } };
  postac.zycie = maksZycie();
  element("dziennik").replaceChildren();
  await rozpocznijFale();
}

async function rozpocznijFale() {
  zapisz(`Fala ${wyprawa.arena.fala}!`);
  rozpocznijWalke(wyprawa.arena.wrogowie);
  await pokazKomnate();
}

function koniecFali() {
  zglos("fala");
  const { arena } = wyprawa;
  arena.zloto += arena.fala * ARENA.zlotoZaFale;
  if (arena.fala > postac.rekordAreny) {
    postac.rekordAreny = arena.fala;
    zapisz(`Nowy rekord areny: fala ${arena.fala}!`, "nagroda");
  }
  if (arena.fala % ARENA.coIleBoss === 0) {
    znajdzPrzedmiot(losowyLup("rzadki"));
    wyprawa.mikstury++;
    zapisz("Publiczność rzuca ci miksturę.", "nagroda");
  }
  ulecz(zyciePrzez(ARENA.leczenie));
  arena.fala++;
  arena.wrogowie = losujFale(arena.fala);
  wyprawa.ranga = rangaFali(arena.fala);
  wyprawa.etap = "arena";
}

function odejdzZAreny() {
  dodajZloto(wyprawa.arena.zloto);
  zapisz("Schodzisz z areny przy oklaskach.");
  return wrocNaMape();
}

function porazkaNaArenie() {
  const { arena } = wyprawa;
  arena.zloto = Math.floor(arena.zloto / 2);
  dodajZloto(arena.zloto);
}
