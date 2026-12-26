// Myślenie walki automatycznej. Przed każdym ruchem automat rozgrywa w pamięci resztę walki po każdym możliwym
// ruchu (wszystkie umiejętności, każdy cel, Obrona, mikstura) i wybiera ten, po którym walka kończy się najlepiej.
// Zamiast losowania używa średnich, a każdą walkę rozgrywa też z silniejszymi wrogami, żeby nie liczyć na szczęście.

const TAKTYKA = {
  silaWrogow: [1, 1.35, 1.8], // tyle razy mocniej biją wrogowie w kolejnych próbach
  maksTur: 30,
  wagaMikstury: 0.12,         // ile (w części życia) warta jest zachowana mikstura
  progMikstury: 0.35,         // przy takim życiu wypija ją dalszy, prosty plan
};

// ---------- Migawka walki ----------

function migawkaWalki() {
  const { energia, tarcza, mikstury, sluga, odnowienia, wzmocnienia = [], wrogowie, licznik } = wyprawa;
  return {
    zycie: postac.zycie, energia, tarcza, mikstury, sluga: sluga ? sluga.zycie : 0, odnowienia: { ...odnowienia },
    wzmocnienia: wzmocnienia.map((w) => ({ ...w })), szansa: Boolean(premia("drugaSzansa")) && !licznik.drugaSzansa, tury: 0, obrona: false, nietykalny: false,
    wrogowie: wrogowie.map(wrogWPamieci),
  };
}

const wrogWPamieci = (w) => ({
  id: w.id, wzor: PRZECIWNICY[w.id], zycie: w.zycie, maks: w.maksZycie, atak: (w.atak[0] + w.atak[1]) / 2, dystans: w.dystans, tura: w.tura, zamach: w.zamach,
  wzrost: cecha(w, "wzrost") || 1, regeneracja: cecha(w, "regeneracja"), ochrona: cecha(w, "ochrona"), leczenie: cecha(w, "leczenie"), wybuch: cecha(w, "wybuch"), kolce: cecha(w, "kolce"),
  ogluszenie: w.ogluszenie || 0, odporny: w.odporny || 0, poFazie: Boolean(w.poFazie),
  jad: w.trucizna?.ile || 0, turyJadu: w.trucizna?.tury || 0, kruchosc: w.kruchosc?.ile || 0, turyKruchosci: w.kruchosc?.tury || 0,
});

const kopiaWalki = (s) => ({ ...s, odnowienia: { ...s.odnowienia }, wzmocnienia: s.wzmocnienia.map((w) => ({ ...w })), wrogowie: s.wrogowie.map((w) => ({ ...w })) });

// Liczby postaci przy danym zestawie wzmocnień. Liczone raz na decyzję.
let pamiecLiczb = new Map(), pamiecPomocnikow = new Map();
function liczbyPostaci(wzmocnienia) {
  const klucz = wzmocnienia.map((w) => w.id).sort().join();
  if (pamiecLiczb.has(klucz)) return pamiecLiczb.get(klucz);
  const prawdziwe = wyprawa.wzmocnienia;
  wyprawa.wzmocnienia = wzmocnienia;
  const sila = silaAtaku() * mocKlasy() * (1 + premia("obrazenia")), moc = 1 + premia("mocTrucizny");
  const liczby = {
    cios: (sila + ZASADY.rozrzutObrazen / 2 * mocKlasy()) * szansaTrafienia() * (1 + szansaKrytyka() * (ZASADY.mnoznikKrytyka - 1 + premia("mnoznikKrytyka"))),
    maks: maksZycie(), maksEnergia: maksEnergia(), przyrost: przyrostEnergii(), wampiryzm: premia("wampiryzm"), zatrucie: premia("zatrucie"), moc,
    oslabienie: premia("oslabienie"), kolce: premia("kolce"), poZabojstwie: premia("leczenieProc"), zastraszenie: zastraszenie(),
    szansaRany: 1 - szansaUniku(), rana: (1 - pancerz()) * (1 - szansaUniku()), ranaSlugi: 1 - pancerzSlugi(), oslona: Math.min(1, ZASADY.slugaOslona + premia("slugaOslona")),
    sluga: sila * (ZASADY.slugaAtak + premia("slugaAtak")), zycieSlugi: maksZycie() * (ZASADY.slugaZycie + premia("slugaZycie")),
    towarzysze: postac.druzyna.map((id) => ({
      atak: sila * cechaTowarzysza(id, "atak") * silaTowarzysza(id), leczenie: maksZycie() * (cechaTowarzysza(id, "leczenie") || 0) * silaTowarzysza(id), jad: cechaTowarzysza(id, "zatrucie") || 0,
    })),
  };
  wyprawa.wzmocnienia = prawdziwe;
  pamiecLiczb.set(klucz, liczby);
  return liczby;
}

// ---------- Rozgrywanie w pamięci ----------

const zyje = (w) => w.zycie > 0;
const najslabszy = (s) => s.wrogowie.reduce((a, w, i) => (zyje(w) && (a < 0 || w.zycie < s.wrogowie[a].zycie) ? i : a), -1);
const grozny = (w) => zyje(w) && !w.ogluszenie && (w.dystans === 0 || w.wzor.zDystansu);

function ranWroga(s, l, w, ile) {
  if (!zyje(w)) return;
  w.zycie -= ile;
  if (w.zycie < 0.5) {
    w.zycie = 0;
    if (w.wybuch) s.zycie = Math.max(1, s.zycie - l.maks * w.wybuch);
    s.zycie = Math.min(l.maks, s.zycie + l.maks * l.poZabojstwie);
  }
}

function ciosWPamieci(s, cios, cel) {
  s.energia -= cios.energia;
  if (cios.odnowienie) s.odnowienia[cios.id] = cios.odnowienie;
  if (cios.wzmocnienie) s.wzmocnienia = [...s.wzmocnienia.filter((w) => w.id !== cios.id), { id: cios.id, premie: cios.wzmocnienie.premie, tury: cios.wzmocnienie.tury }];
  const l = liczbyPostaci(s.wzmocnienia);
  if (cios.ofiara) s.zycie = Math.max(1, s.zycie - l.maks * cios.ofiara);
  if (cios.przywolanie) s.sluga = l.zycieSlugi;
  if (cios.leczenie) s.zycie = Math.min(l.maks, s.zycie + l.maks * cios.leczenie);
  if (cios.tarcza) s.tarcza = l.maks * cios.tarcza;
  s.nietykalny = Boolean(cios.nietykalnosc);
  for (let n = 0; cios.mnoznik && n < cios.uderzenia; n++) {
    if (!s.wrogowie[cel] || !zyje(s.wrogowie[cel])) cel = najslabszy(s);
    if (cel < 0) return;
    s.wrogowie.forEach((w, i) => {
      const czesc = i === cel ? 1 : cios.rozprysk || 0;
      if (!czesc || !zyje(w)) return;
      const ile = l.cios * cios.mnoznik * czesc * cios.skutek[w.id] * (cios.slaby[w.id] ? 1 : 1 - w.ochrona) * (1 + w.kruchosc) * (cios.egzekucja && w.zycie < w.maks * ZASADY.progEgzekucji ? 2 : 1);
      if (w.kolce) s.zycie = Math.max(1, s.zycie - l.maks * w.kolce);
      s.zycie = Math.min(l.maks, s.zycie + Math.min(ile, w.zycie) * l.wampiryzm);
      ranWroga(s, l, w, ile);
      if (!zyje(w)) return;
      const jad = ile * (l.zatrucie + (cios.trucizna || 0)) * l.moc;
      if (jad > 0) { w.jad = Math.max(jad, w.jad); w.turyJadu = ZASADY.turyTrucizny; }
      if (cios.kruchosc && czesc === 1) { w.kruchosc = cios.kruchosc.ile; w.turyKruchosci = cios.kruchosc.tury + 1; }
      if (cios.ogluszenie && !w.odporny) { w.ogluszenie = w.wzor.boss ? 1 : cios.ogluszenie; w.odporny = ZASADY.turyOdpornosci; w.zamach = false; }
      if (cios.odepchniecie && !w.wzor.ciezki && w.dystans < klasa().dystans) { w.dystans = Math.min(klasa().dystans, w.dystans + cios.odepchniecie); w.zamach = false; }
    });
  }
}

function turaWPamieci(s, silaWrogow) {
  s.tury++;
  for (const w of s.wzmocnienia) if (w.rana) s.zycie = Math.max(1, s.zycie - liczbyPostaci(s.wzmocnienia).maks * w.rana);
  for (const id in s.odnowienia) if (s.odnowienia[id]) s.odnowienia[id]--;
  if (s.wzmocnienia.length) s.wzmocnienia = s.wzmocnienia.filter((w) => --w.tury > 0);
  const l = liczbyPostaci(s.wzmocnienia);
  s.energia = Math.min(l.maksEnergia, s.energia + l.przyrost);
  for (const t of l.towarzysze) {
    s.zycie = Math.min(l.maks, s.zycie + t.leczenie);
    const w = s.wrogowie[najslabszy(s)];
    if (!w) return;
    ranWroga(s, l, w, t.atak);
    if (t.jad && zyje(w)) { w.jad = Math.max(w.jad, t.atak * t.jad); w.turyJadu = ZASADY.turyTrucizny; }
  }
  if (s.sluga > 0 && najslabszy(s) >= 0) ranWroga(s, l, s.wrogowie[najslabszy(s)], l.sluga);

  for (const w of s.wrogowie) {
    if (!zyje(w)) continue;
    if (w.turyKruchosci && --w.turyKruchosci === 0) w.kruchosc = 0;
    if (w.turyJadu) {
      ranWroga(s, l, w, w.jad);
      if (--w.turyJadu === 0) w.jad = 0;
      if (!zyje(w)) continue;
    }
    w.atak *= w.wzrost;
    if (w.regeneracja) w.zycie = Math.min(w.maks, w.zycie + w.maks * w.regeneracja);
    if (w.ogluszenie) { w.ogluszenie--; continue; }
    if (w.odporny) w.odporny--;
    if (w.dystans > 0 && !w.wzor.zDystansu) { w.dystans--; continue; }
    if (w.wzor.boss && !w.zamach && ++w.tura % (w.wzor.coIleZamach || ZASADY.coIleZamach) === 0) { w.zamach = true; continue; }
    if (!w.zamach && czasSztuczki(w.wzor, w.tura)) { sztuczkaWPamieci(s, w); continue; }
    const sila = w.atak * silaWrogow * (w.zamach ? ZASADY.mnoznikZamachu : 1) * (w.turyJadu ? 1 - l.oslabienie : 1) * (1 - l.zastraszenie * (w.zamach ? 0 : w.wzor.boss ? 0.5 : 1));
    w.zamach = false;
    const naSluge = s.sluga > 0 ? l.oslona : 0;
    if (naSluge) s.sluga -= sila * naSluge * l.ranaSlugi;
    if (s.nietykalny) continue;
    const rana = sila * (1 - naSluge) * l.rana * (s.obrona ? 1 - ZASADY.redukcjaObrony : 1), wTarcze = Math.min(s.tarcza, rana);
    s.tarcza -= wTarcze;
    s.zycie -= rana - wTarcze;
    if (w.leczenie && rana > wTarcze) w.zycie = Math.min(w.maks, w.zycie + w.maks * w.leczenie * l.szansaRany);
    if (l.kolce) ranWroga(s, l, w, rana * l.kolce);
    if (s.zycie <= 0) {
      if (!s.szansa) return;
      s.szansa = false;
      s.zycie = l.maks * 0.3;
    }
  }
  s.obrona = s.nietykalny = false;
  fazyWPamieci(s);
}

function sztuczkaWPamieci(s, w) {
  const z = SZTUCZKI[w.wzor.sztuczka];
  if (z.rozproszenie) { s.tarcza = 0; s.wzmocnienia = s.wzmocnienia.filter((x) => x.zla); }
  if (z.klatwa) s.wzmocnienia = [...s.wzmocnienia.filter((x) => x.id !== "sztuczka-" + w.wzor.sztuczka), klatwaSztuczki(w.wzor.sztuczka, z)];
  if (z.oslona) { w.kruchosc = z.oslona.ile; w.turyKruchosci = z.oslona.tury + 1; }
  if (z.energia) s.energia *= 1 - z.energia;
  if (z.leczenie) w.zycie = Math.min(w.maks, w.zycie + w.maks * z.leczenie);
  if (z.cisza) s.odnowienia[s.najmocniejszy] = Math.max(s.odnowienia[s.najmocniejszy] || 0, z.cisza);
}

function fazyWPamieci(s) {
  for (const w of [...s.wrogowie]) {
    const { faza } = w.wzor;
    if (!faza || w.poFazie || !zyje(w) || w.zycie > w.maks / 2) continue;
    w.poFazie = true;
    if (faza === "szal") w.atak *= ZASADY.silaSzalu;
    else if (faza === "regeneracja") w.zycie += w.maks * ZASADY.regeneracjaBossa;
    else if (s.wrogowie.length + faza.length <= 3) {
      if (!pamiecPomocnikow.has(w.id)) pamiecPomocnikow.set(w.id, stworzWrogow(faza, 3));
      s.wrogowie.push(...pamiecPomocnikow.get(w.id).map(wrogWPamieci));
    }
  }
}

// ---------- Ruchy ----------

const gotowyCios = (s, cios) => !s.odnowienia[cios.id] && s.energia >= cios.energia;
const leczyMikstura = (l) => Math.max(ZASADY.leczenieMikstury, l.maks * ZASADY.leczenieMiksturyProcent);

function zagraj(s, ruch) {
  if (ruch.cios) return ciosWPamieci(s, ruch.cios, ruch.cel);
  const l = liczbyPostaci(s.wzmocnienia);
  s.energia = Math.min(l.maksEnergia, s.energia + ZASADY.energiaObrony);
  if (ruch.mikstura) {
    s.mikstury--;
    s.zycie = Math.min(l.maks, s.zycie + leczyMikstura(l));
  } else s.obrona = true;
}

// Prosty plan na dalsze tury: chroń się przed wielkim ciosem, lecz się w porę, poza tym bij jak najmocniej.
function dalszyRuch(s, ciosy) {
  const l = liczbyPostaci(s.wzmocnienia), cel = najslabszy(s), osloniety = s.sluga > 0 ? 1 - l.oslona : 1;
  let groza = 0, zamach = false;
  for (const w of s.wrogowie) if (grozny(w)) {
    groza += w.atak * (w.zamach ? ZASADY.mnoznikZamachu : 1) * l.rana * osloniety;
    zamach = zamach || w.zamach;
  }
  if (s.mikstury > 0 && (s.zycie < l.maks * TAKTYKA.progMikstury || groza >= s.zycie + s.tarcza)) return { mikstura: true };
  if (zamach && osloniety > 0.5) return ciosy.filter((c) => c.nietykalnosc && gotowyCios(s, c)).map((cios) => ({ cios, cel }))[0] || { obrona: true };
  let najlepszy = null, wynik = 0;
  for (const cios of ciosy) {
    if (!gotowyCios(s, cios)) continue;
    if (cios.przywolanie && s.sluga <= 0) return { cios, cel };
    if (cios.leczenie && s.zycie < l.maks * 0.5) return { cios, cel };
    if (!cios.mnoznik) continue;
    let ile = 0;
    s.wrogowie.forEach((w, i) => {
      const czesc = i === cel ? 1 : cios.rozprysk || 0;
      if (czesc && zyje(w)) ile += Math.min(w.zycie, l.cios * cios.mnoznik * cios.uderzenia * czesc * cios.skutek[w.id] * (1 + (cios.trucizna || 0)));
    });
    if (ile > wynik) [najlepszy, wynik] = [{ cios, cel }, ile];
  }
  return najlepszy || { obrona: true };
}

// Wynik walki po danym ruchu: wygrana z dużą ilością życia jest najlepsza, a przegrana tym lepsza, im bliżej było.
// Samo przetrwanie nic nie daje, bo inaczej automat w trudnej walce broniłby się bez końca.
function wynikRuchu(start, ruch, ciosy, silaWrogow) {
  const s = kopiaWalki(start);
  for (let r = ruch; ; r = dalszyRuch(s, ciosy)) {
    zagraj(s, r);
    if (najslabszy(s) >= 0 && !r.cios?.wzmocnienie) turaWPamieci(s, silaWrogow);
    const zostalo = s.wrogowie.reduce((suma, w) => suma + w.zycie, 0);
    if (s.zycie > 0 && !zostalo) return 2 + s.zycie / liczbyPostaci(s.wzmocnienia).maks + TAKTYKA.wagaMikstury * s.mikstury - 0.01 * s.tury;
    if (s.zycie <= 0 || s.tury >= TAKTYKA.maksTur) return -zostalo / s.wrogowie.reduce((suma, w) => suma + w.maks, 0);
  }
}

// Zwraca najlepszy ruch: { cios, cel }, { obrona } albo { mikstura }.
function najlepszyRuch() {
  pamiecLiczb = new Map();
  pamiecPomocnikow = new Map();
  const start = migawkaWalki(), ruchy = [];
  const rodzaje = new Set(wyprawa.wrogowie.flatMap((w) => [w.id, ...(Array.isArray(PRZECIWNICY[w.id].faza) ? PRZECIWNICY[w.id].faza : [])]));
  const ciosy = [zwyklyAtak(), ciosSpecjalny(), ...poznaneCiosy()].map((cios) => ({
    ...cios, slaby: Object.fromEntries([...rodzaje].map((id) => [id, skutecznosc(cios, { id }) > 1])),
    skutek: Object.fromEntries([...rodzaje].map((id) => [id, skutecznosc(cios, { id }) * premiaBieglosci(zywiolCiosu(cios))])),
  }));
  for (const cios of ciosy) {
    if (!gotowyCios(start, cios)) continue;
    for (const cel of cios.mnoznik ? zywi() : [zywi()[0]]) ruchy.push({ cios, cel });
  }
  if (wyprawa.mikstury > 0 && postac.zycie < maksZycie()) ruchy.push({ mikstura: true });
  ruchy.push({ obrona: true }); // na końcu, więc przy remisie wygrywa atak
  start.najmocniejszy = najmocniejszyCios(ciosy).id;
  let najlepszy = null, wynik = -Infinity;
  for (const ruch of ruchy) {
    const ile = TAKTYKA.silaWrogow.reduce((suma, sila) => suma + wynikRuchu(start, ruch, ciosy, sila), 0);
    if (ile > wynik) [najlepszy, wynik] = [ruch, ile];
  }
  return najlepszy;
}
