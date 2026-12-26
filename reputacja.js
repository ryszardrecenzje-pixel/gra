// Reputacja: od −100 do 100. Zmieniają ją wybory w wydarzeniach, a zależą od niej ceny, zlecenia, towarzysze i zakończenie.

const REPUTACJA = {
  maks: 100,
  rabat: 0.2,          // przy 100 punktach ceny w mieście są niższe o 20%, przy −100 wyższe
  paser: 0.4,          // przy −100 punktach paser płaci za sprzęt o 40% więcej
  progZlecen: 20,      // od tylu punktów pojawiają się prośby (dobra sława) albo brudna robota (zła)
};
// od: najniższa reputacja dla danej nazwy, od najlepszej.
const NAZWY_REPUTACJI = [
  { od: 70, nazwa: "Bohater ludu", ikona: "😇" }, { od: 20, nazwa: "Szanowana postać", ikona: "🙂" },
  { od: -19, nazwa: "Mało znana postać", ikona: "😐" }, { od: -69, nazwa: "Zła sława", ikona: "😠" }, { od: -100, nazwa: "Postrach krainy", ikona: "😈" },
];
const stopienReputacji = () => NAZWY_REPUTACJI.find((s) => postac.reputacja >= s.od);
const zeZnakiem = (ile) => (ile > 0 ? "+" : ile < 0 ? "−" : "") + Math.abs(ile);
const mnoznikCen = () => 1 - postac.reputacja / REPUTACJA.maks * REPUTACJA.rabat;
const mnoznikPasera = () => 1 + Math.max(0, -postac.reputacja) / REPUTACJA.maks * REPUTACJA.paser;

function zmienReputacje(ile) {
  const przed = stopienReputacji();
  postac.reputacja = Math.max(-REPUTACJA.maks, Math.min(REPUTACJA.maks, postac.reputacja + ile));
  zglos(ile > 0 ? "dobro" : "zlo");
  zapisz(`Reputacja ${zeZnakiem(ile)} (teraz ${zeZnakiem(postac.reputacja)}).`);
  if (stopienReputacji() !== przed) zapisz(`Ludzie mówią o tobie inaczej: ${stopienReputacji().nazwa}.`, "nagroda");
}

// Decyzje, które wracają w późniejszych wyprawach (postac.decyzje).
const pamietaj = (co, jak) => { postac.decyzje[co] = jak; };
const zapomnij = (co) => { delete postac.decyzje[co]; };

// kiedy: wydarzenie pojawia się tylko wtedy, gdy wcześniejsza decyzja na to pozwala.
// Czwarte pole wyboru to zmiana reputacji.
Object.assign(WYDARZENIA, {
  ranny: { nazwa: "Ranny poszukiwacz", ikona: "🩹", opis: "Siedzi pod ścianą i trzyma się za bok. Obok leży pełna sakiewka.", wybory: () => [
    ["Oddaj mu miksturę", () => { wyprawa.mikstury--; pamietaj("ranny", "ocalony"); return "Ranny wstaje o własnych siłach. „Nie zapomnę ci tego”."; }, wyprawa.mikstury < 1, 10],
    ["Zabierz sakiewkę", () => { const z = cenaWLochu(30); dodajZloto(z); pamietaj("ranny", "okradziony"); return `Masz ${z} złota więcej. Ranny patrzy za tobą bez słowa.`; }, false, -12],
    ["Opatrz go i idź dalej", () => "Rana przestaje krwawić. Ranny kiwa głową.", false, 3],
  ] },
  uciekinierzy: { nazwa: "Uciekinierzy", ikona: "👨‍👩‍👧", opis: "Rodzina z tobołkami szuka wyjścia z lochu.", wybory: () => {
    const cena = cenaWLochu(20);
    return [
      [`Daj im ${cena} 🪙 na drogę`, () => { postac.zloto -= cena; pamietaj("uciekinierzy", "pomoc"); return "Płaczą ze szczęścia i zapamiętują twoje imię."; }, postac.zloto < cena, 10],
      ["Zażądaj opłaty za przejście", () => { const z = cenaWLochu(25); dodajZloto(z); pamietaj("uciekinierzy", "myto"); return `Oddają ci wszystko, co mają: ${z} złota.`; }, false, -12],
      [`Odprowadź ich do wyjścia (życie −15%)`, () => `Droga była niebezpieczna. Tracisz ${zran(0.15)} życia, ale wszyscy są cali.`, false, 6],
    ];
  } },
  jeniec: { nazwa: "Ork z białą flagą", ikona: "🏳️", opis: "Rzuca broń na ziemię. „Mam dość wojny. Daj mi odejść”.", wybory: () => [
    ["Daruj mu życie", () => { pamietaj("ork", "darowany"); return "Ork kłania się i znika w korytarzu."; }, false, 8],
    ["Dobij go i zabierz łupy", () => { pamietaj("ork", "zabity"); dodajMaterialy({ ruda: 3 + wyprawa.ranga, esencja: 1 }); return "Zabierasz jego rzeczy. Ktoś kiedyś o niego zapyta."; }, false, -10],
  ] },
  skarbonka: { nazwa: "Skarbonka świątynna", ikona: "⚱️", opis: "Napis mówi: „Dla wdów i sierot z Rozdroża”.", wybory: () => {
    const cena = cenaWLochu(25);
    return [
      [`Wrzuć ${cena} 🪙`, () => { postac.zloto -= cena; ulecz(zyciePrzez(0.4)); return "Robi ci się lekko na sercu, a rany się zamykają."; }, postac.zloto < cena, 9],
      ["Rozbij skarbonkę", () => { const z = cenaWLochu(45); dodajZloto(z); return `W środku było ${z} złota.`; }, false, -14],
      ["Zostaw ją w spokoju", () => "Idziesz dalej."],
    ];
  } },

  dlugWdziecznosci: { nazwa: "Znajoma twarz", ikona: "🤝", opis: "To ranny, którego ocaliła twoja mikstura! Zdrowy i świetnie uzbrojony.", kiedy: () => postac.decyzje.ranny === "ocalony", wybory: () => [
    ["Przyjmij prezent (dobry przedmiot)", () => { zapomnij("ranny"); znajdzPrzedmiot(losowyLup("rzadki")); return "„Teraz jesteśmy kwita” – mówi z uśmiechem."; }],
    ["Poproś o wspólną walkę (obrażenia +20% do końca wyprawy)", () => { zapomnij("ranny"); dodajWplyw("obrazenia", 0.2); return "Idzie krok za tobą i osłania ci plecy."; }],
  ] },
  zemstaRannego: { nazwa: "Oddawaj sakiewkę!", ikona: "😡", opis: "Okradziony poszukiwacz wrócił i nie jest sam.", kiedy: () => postac.decyzje.ranny === "okradziony", wybory: () => {
    const cena = cenaWLochu(45);
    return [
      [`Oddaj z nawiązką ${cena} 🪙`, () => { zapomnij("ranny"); postac.zloto -= cena; return "Liczy monety, spluwa i odchodzi."; }, postac.zloto < cena, 5],
      ["Walcz z jego najemnikiem (elita)", () => { zapomnij("ranny"); rozpocznijWalke([losowy(loch().pokoje.slice(0, -1).filter((p) => p !== "skarb").flat())], true); return "Najemnik rusza do walki!"; }],
    ];
  } },
  obozUciekinierow: { nazwa: "Obóz ocalonych", ikona: "🏕️", opis: "Rodzina, której pomogła twoja dobroć, rozbiła tu obóz.", kiedy: () => postac.decyzje.uciekinierzy === "pomoc", wybory: () => [
    ["Odpocznij przy ognisku (życie +100%)", () => { zapomnij("uciekinierzy"); ulecz(maksZycie()); return "Śpisz spokojnie, bo ktoś czuwa."; }],
    ["Weź zapasy (+2 mikstury)", () => { zapomnij("uciekinierzy"); wyprawa.mikstury += 2; return "Dostajesz dwie mikstury na drogę."; }],
  ] },
  sidla: { nazwa: "Sidła na poborcę", ikona: "🪢", opis: "Ci, od których wzięto myto, zastawili pułapkę. Na ciebie.", kiedy: () => postac.decyzje.uciekinierzy === "myto", wybory: () => {
    const szansa = szansaZe("zrecznosc", 0.3);
    return [
      [`Wyrwij się (szansa ${procent(szansa)}, zależy od zręczności)`, () => { zapomnij("uciekinierzy"); return Math.random() < szansa ? "Przecinasz linę i lądujesz na nogach." : `Lina zaciska się mocno. Tracisz ${zran(0.35)} życia.`; }],
      ["Przeproś i pozwól się rozbroić (tracisz 1 miksturę)", () => { zapomnij("uciekinierzy"); wyprawa.mikstury = Math.max(0, wyprawa.mikstury - 1); return "Wypuszczają cię. Może nie są tacy źli."; }, false, 4],
    ];
  } },
  orkPrzyjaciel: { nazwa: "Ork z herbatą", ikona: "🍵", opis: "Ten sam ork, już bez flagi. Otworzył tu herbaciarnię.", kiedy: () => postac.decyzje.ork === "darowany", wybory: () => [
    ["Wypij herbatę (życie +50% i trochę doświadczenia)", () => {
      const ile = Math.round(20 * (1 + (wyprawa.ranga - 1) * ZASADY.wzrostNauki));
      zapomnij("ork"); ulecz(zyciePrzez(0.5)); dodajDoswiadczenie(ile);
      return `Opowiada ci o słabych punktach bossów. Doświadczenie +${ile}.`;
    }],
    ["Weź cegłę herbaty na drogę (+1 mikstura)", () => { zapomnij("ork"); wyprawa.mikstury++; return "Pachnie dymem i miodem."; }],
  ] },
  bracia: { nazwa: "Bracia zabitego orka", ikona: "🪓", opis: "„To ty. On się poddał” – warczą i podnoszą topory.", kiedy: () => postac.decyzje.ork === "zabity", wybory: () => {
    const cena = cenaWLochu(40);
    return [
      ["Stań do walki z dwoma naraz", () => { zapomnij("ork"); rozpocznijWalke(Array(2).fill(losowy(loch().pokoje.slice(0, -1).filter((p) => p !== "skarb").flat()))); return "Bracia nasyłają na ciebie swoich!"; }],
      [`Zapłać za krew ${cena} 🪙`, () => { zapomnij("ork"); postac.zloto -= cena; return "Biorą złoto, ale nie podają ręki."; }, postac.zloto < cena, 4],
    ];
  } },
});

// ---------- Zakończenie ----------

// Zakończenie opowieści po Tronie Ciszy zależy od tego, jak gracz traktował innych.
function zakonczenie() {
  const { reputacja } = postac;
  if (reputacja >= 20) return "Wypowiadasz imię Króla, a on płacze pierwszy raz od stu lat. Oddaje ci koronę, ale ty oddajesz głosy ludziom. W Rozdrożu śpiewają o tobie do rana.";
  if (reputacja <= -20) return "Wypowiadasz imię Króla i zabierasz mu koronę. Głosy wracają do ludzi, lecz nikt nie śmie odezwać się pierwszy. Na Tronie Ciszy znów ktoś siedzi. Ty.";
  return "Wypowiadasz imię Króla i cisza pęka. Ludzie odzyskują głosy, ale nikt nie wie, komu dziękować. Odchodzisz tą samą drogą, a wiatr znowu szumi.";
}

function rysujReputacje() {
  const { nazwa, ikona } = stopienReputacji(), { reputacja } = postac, ceny = Math.round((mnoznikCen() - 1) * 100);
  element("reputacja").textContent = `${ikona} ${nazwa} (${zeZnakiem(reputacja)})`;
  element("reputacja-pasek").value = reputacja + REPUTACJA.maks;
  element("reputacja-opis").textContent = `${ikona} ${nazwa}: ${zeZnakiem(reputacja)}. Ceny w mieście ${zeZnakiem(ceny)}%.`
    + (reputacja < 0 ? ` Paser płaci za sprzęt o ${Math.round((mnoznikPasera() - 1) * 100)}% więcej.` : "")
    + (Math.abs(reputacja) >= REPUTACJA.progZlecen ? ` Na tablicy zdarza się ${reputacja > 0 ? "prośba o pomoc" : "brudna robota"}.` : "");
}
