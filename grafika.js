// Pikselowe postacie: jeden znak to jeden piksel, kropka to przezroczystość.
// Wszyscy patrzą w prawo, a gra odwraca przeciwników w lewo.

const PALETA = {
  k: "#17111d", s: "#f0b98a", w: "#f4f0e4", g: "#bcc4d2", G: "#727b90",
  r: "#cc3f3f", R: "#842536", y: "#f0c04a", b: "#94603a", B: "#5a3722",
  p: "#7d57cc", P: "#4a3188", u: "#4f8fe0", c: "#b5f0ff",
  v: "#78b84c", V: "#477a33", n: "#332c42", N: "#574c6e", e: "#ff3d30", m: "#e09a9a",
};

const RYSUNKI = {
  wojownik: [
    "......rr........", "....krrkkk......", "...kggggggk...k.", "...kgwggggk..kwk",
    "...kgkkkkkk..kwk", "...kgssksk...kwk", "...kGssssk...kwk", "..kkkGsskkk..kwk",
    ".kggkrrrrkgk.kwk", ".kggkrrrrkgkkyyy", "kbbbkrrrrksssbk.", "kbybkyyyykkk.yk.",
    "kbbbkGGGGk......", ".kbkkGGkGGk.....", "..k.kGGkGGk.....", "....kBBkBBk.....",
  ],
  zabojca: [
    "................", ".....kkkkk......", "....knnnnnk.....", "...knNNNNNnk....",
    "...knNkkkkkk....", "...knkssksk.....", "...knkssssk.....", "...knRRRRRk.....",
    "..knnnRRRnnk..k.", ".knNnnnnnnNkkwk.", ".kNknnnnnkNnwk..", "kskkByyBBkkskk..",
    "wk.knnnnnk.k....", "wk.knnknnk......", "k..knnknnk......", "...kBBkBBk......",
  ],
  mag: [
    ".......kk.......", "......kppk...kk.", ".....kpppk..kcuk", "....kppppk..kuuk",
    "...kpyypppk..kk.", ".kkppppppppkkbk.", "..kkkkkkkkkk.bk.", "...kssksksk..bk.",
    "...kssssssk..bk.", "...kwwwwwwk.kbk.", "..kpkwwwwkpkkbk.", ".kppPkwwkPppssk.",
    ".kpkpPwwPpkk.bk.", "..k.kpPPppk..bk.", "...kpPppPppk.bk.", "...kPPPPPPPk.bk.",
  ],
  szczur: [
    "................", "................", "................", "................", "................",
    "..........kk.kk.", ".........kmGkmGk", "....kkkkkkGGGGGk", "..kkGGGGGGGGGeGk",
    ".kGGGGGGGGGGGGGm", ".kGGGGGGGGGGGkwk", "mkGGGGGGGGGGkk..", "mkgGGGgggGGk....",
    "mkkGGkkkkGGk....", ".mmkmk..kmk.....", "................",
  ],
  goblin: [
    "................", "................", "................", "....kkkkkk......",
    "kk.kvvvvvvk.kk..", "kvkvvvvvvvvkvk..", ".kvveevveevvk...", "..kvvvvVvvvk....",
    "..kVvkwkwkVk..k.", "...kkVVVVkk..kgk", "..kbbbbbbbbk.kgk", ".kvkbBbbBbkvkkgk",
    ".kvkbbbbbbkvvbk.", "..kkyyyyyykk.kk.", "...kBBkkBBk.....", "...kvvkkvvk.....",
  ],
  szkielet: [
    "....kkkkkk......", "...kwwwwwwk.....", "...kwwwwwwk...k.", "...kwkkwkkk..kgk",
    "...kwkewkek..kgk", "...kwwwkwwk..kgk", "....kwkwkk...kgk", "....kkwwkk...kgk",
    "..kkwwwwwwkk.kgk", ".kwkkkwwkkkwkkgk", ".kwkwwwwwwkwkbbb", ".kwkkkwwkkkkwwk.",
    "..kkwwwwwwk.kbk.", "....kwkkwk......", "....kwkkwk......", "...kwwkkwwk.....",
  ],
  ork: [
    ".k..........k...", "kwkkkkkkkkkkwk..", "kwwkGGGGGGkwwk..", ".kkGGGGGGGGkk...",
    "..kvvvvvvvvk.kkk", "..kvevvvvevkkggk", "..kvvvVVvvvkkggg", "..kVwkkkkwVkkggg",
    ".kkkVVVVVVkkkggk", "kvvkRRRRRRkvvkbk", "kvvvRRyyRRvvvkbk", "kvVkRRRRRRkVvvbk",
    ".kvkByyyyBkkkkbk", "..kkRRRRRRk..kbk", "...kBBkkBBk..kk.", "..kBBBkkBBBk....",
  ],
  nietoperz: [
    "................", "................", ".k..........k...", "knk..k..k..knk..",
    "knnk.knnk.knnk..", "knNnkknnkknNnk..", "knNNnnnnnnNNnk..", "knNNnennenNNnk..",
    "knNnnnnnnnnNnk..", ".knk.nwnwn.knk..", "..k..knnk...k...", "......kk........",
    "................", "................", "................", "................",
  ],
  pajak: [
    "................", "................", "................", "..kk........kk..",
    ".k..k.kkkk.k..k.", "k...kknnnnkk...k", "k.kkknNNnnnkkk.k", ".k..knNnnnnk..k.",
    "k.kkknnnnnnkkk.k", "k.k.knennenk.k.k", "k.k.knneennk.k.k", "k.k..knwwnk..k.k",
    "..k...kkkk...k..", ".k............k.", "................", "................",
  ],
  duch: [
    "................", ".....kkkkk......", "....kcccccck....", "...kcwwcccck....",
    "...kcwkcckcck...", "...kcckcckcck...", "...kccccccck....", "..kccckkkcccck..",
    ".kcccckkkccccck.", ".kckcccccccckck.", "..k.kcccccck.k..", "....kccccccck...",
    "....kcccccccck..", ".....kccckcccck.", "......kck.kcck..", ".......k...kk...",
  ],
  golem: [
    "....kkkkkkk.....", "...kGGGGGGGk....", "...kGuuGuuGk....", "...kGGGGGGGk....",
    ".kkkkGGGGGkkkk..", "kgGGkkkkkkkGGgk.", "kGGGGgGGGgGGGGGk", "kGGkGGGuGGGkGGGk",
    "kGGkGGuuuGGkGGGk", "kGGkGGGuGGGkGGGk", "kGGkkGGGGGkkGGGk", "kGGGkGGGGGkGGGGk",
    ".kkkkGGkGGkkkkk.", "...kGGGkGGGk....", "...kGGGkGGGk....", "...kkkkkkkkk....",
  ],
  smok: [
    "..........kk.k..", ".........krrkrk.", "..kk....krrrrrk.", ".krRk...krrerrrk",
    ".krRRk..krrrrrrk", "krRRRRk.krrkwkwk", "krRRRRRkrrrkkkk.", "kRRkRRRkrrrk....",
    "kRk.kRRrrrrk....", "kk..krrrrryyk...", ".k.krrrrryyyk...", "k.krrrrrryyyk...",
    "kkkrrrrrryyyk...", "krrrrRrrryyk....", ".kkkkRRkrrkk....", "....krrkkrrk....",
  ],
  wilk: [
    "................", "................", "................", "................",
    "...........k.k..", "..........kGkGk.", "kk........kGGGk.", "kGk......kGGeGkk",
    "kGGk.kkkkkGGGGGk", ".kGGkGGGGGGGgwk.", ".kkGGGGGGGGGgkk.", "...kGGGGGGGgk...",
    "...kGGgggGGGk...", "...kGkkkkkGGk...", "...kGk...kGkGk..", "...kkk...kkkkk..",
  ],
  skrzynia: [
    "................", "................", "................", "................", "................",
    "..kkkkkkkkkkkk..", ".kbbbbbbbbbbbbk.", "kbbBBBBBBBBBBbbk", "kyyyyyyyyyyyyyyk",
    "kkkkkkkyykkkkkkk", "kbbbbbkyykbbbbbk", "kbBBBBbkkbBBBBbk", "kbBBBBBBBBBBBBbk",
    "kbbbbbbbbbbbbbbk", "kyykkkkkkkkkkyyk", "kkkkkkkkkkkkkkkk",
  ],
};

function narysuj(plotno, nazwa, odwrocony = false, barwy = {}) {
  plotno.width = plotno.height = 16;
  const pedzel = plotno.getContext("2d");
  RYSUNKI[nazwa].forEach((wiersz, y) => [...wiersz].forEach((znak, x) => {
    if (znak === ".") return;
    pedzel.fillStyle = barwy[znak] || PALETA[znak];
    pedzel.fillRect(odwrocony ? 15 - x : x, y, 1, 1);
  }));
}
