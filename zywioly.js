// Żywioły ciosów oraz słabości i odporności wrogów (pola slabosc i odpornosc w lochy.js).

const ZYWIOLY = {
  ostrze: "🗡️ ostrza", obuch: "🔨 obuchy", ogien: "🔥 ogień", lod: "❄️ lód", mrok: "🌑 mrok", trucizna: "☠️ trucizna", swiatlo: "✨ światło",
};
// Zwykły atak bierze żywioł z broni. Czego tu nie ma, bije jak ostrze albo jak żywioł klasy.
const ZYWIOL_BRONI = { mlot: "obuch", ostrzeRun: "ostrze", rozga: "trucizna", laskaMroku: "mrok", kostur: "ogien", pastoral: "swiatlo" };
const ZYWIOL_KLASY = { mag: "ogien", nekromanta: "mrok" };
// Umiejętności biorą żywioł ze swojego efektu.
const ZYWIOL_EFEKTU = { swiatlo: "swiatlo", gwiazdy: "obuch", trucizna: "trucizna", wybuch: "ogien", lod: "lod", mrok: "mrok" };

const zywiolBroni = () => ZYWIOL_BRONI[postac.ekwipunek.bron?.typ] || ZYWIOL_KLASY[postac.klasa] || "ostrze";
const zywiolCiosu = (cios) => ZYWIOL_EFEKTU[cios.efekt] || (postac.klasa === "mag" && cios.id === "klasowy" ? "lod" : zywiolBroni());

function skutecznosc(cios, wrog) {
  const { slabosc = [], odpornosc = [] } = PRZECIWNICY[wrog.id], zywiol = zywiolCiosu(cios);
  return slabosc.includes(zywiol) ? ZASADY.premiaSlabosci : odpornosc.includes(zywiol) ? ZASADY.karaOdpornosci : 1;
}

// Strzałka na przycisku: czy ten cios jest dobry na wybrany cel.
function znakSkutecznosci(cios) {
  const ile = cios.mnoznik ? skutecznosc(cios, wyprawa.wrogowie[wyprawa.cel]) : 1;
  return ile > 1 ? " ▲" : ile < 1 ? " ▼" : "";
}

function opisSlabosci(id) {
  const { slabosc = [], odpornosc = [] } = PRZECIWNICY[id], lista = (z) => z.map((x) => ZYWIOLY[x]).join(", ");
  return (slabosc.length ? ` Słabość: ${lista(slabosc)}.` : "") + (odpornosc.length ? ` Odporność: ${lista(odpornosc)}.` : "");
}
