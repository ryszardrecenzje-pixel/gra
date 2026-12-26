// Materiały, miejsca na sprzęt i sam sprzęt.

const MATERIALY = {
  skora: { nazwa: "Skóra", ikona: "🐾" },
  ruda: { nazwa: "Ruda", ikona: "🪨" },
  krysztal: { nazwa: "Kryształ", ikona: "🔷" },
  serce: { nazwa: "Serce lochu", ikona: "💎" },
};

const MIEJSCA = { bron: "Broń", glowa: "Głowa", zbroja: "Zbroja", buty: "Buty", pierscien: "Pierścień" };

// premie: na 1. stopniu lochu; na każdym kolejnym rosną (patrz przyrostPremii w dane.js).
// rzemioslo: potrzebny poziom pierwszej umiejętności z gałęzi rzemiosła.
const SPRZET = {
  wojownik: {
    helm: { nazwa: "Żelazny hełm", ikona: "🪖", miejsce: "glowa", premie: { wytrzymalosc: 2 }, rzemioslo: 1, koszt: { ruda: 3, skora: 1 } },
    buciory: { nazwa: "Okute buty", ikona: "🥾", miejsce: "buty", premie: { wytrzymalosc: 1, zrecznosc: 1 }, rzemioslo: 1, koszt: { skora: 3, ruda: 1 } },
    pancerz: { nazwa: "Pancerz płytowy", ikona: "🛡️", miejsce: "zbroja", premie: { wytrzymalosc: 3 }, rzemioslo: 2, koszt: { ruda: 5, skora: 2 } },
    miecz: { nazwa: "Miecz Starego Króla", ikona: "⚔️", miejsce: "bron", premie: { sila: 2 }, rzemioslo: 2, koszt: { ruda: 4, krysztal: 2 } },
    sygnet: { nazwa: "Sygnet siłacza", ikona: "💍", miejsce: "pierscien", premie: { sila: 1, zrecznosc: 1 }, rzemioslo: 3, koszt: { krysztal: 4, serce: 1 } },
  },
  zabojca: {
    kaptur: { nazwa: "Kaptur cienia", ikona: "🥷", miejsce: "glowa", premie: { zrecznosc: 2 }, rzemioslo: 1, koszt: { skora: 3, ruda: 1 } },
    cichobuty: { nazwa: "Ciche buty", ikona: "👢", miejsce: "buty", premie: { zrecznosc: 2 }, rzemioslo: 1, koszt: { skora: 4 } },
    kurta: { nazwa: "Skórzana kurta", ikona: "🧥", miejsce: "zbroja", premie: { wytrzymalosc: 2, zrecznosc: 1 }, rzemioslo: 2, koszt: { skora: 4, ruda: 2 } },
    sztylety: { nazwa: "Bliźniacze sztylety", ikona: "🗡️", miejsce: "bron", premie: { sila: 2 }, rzemioslo: 2, koszt: { ruda: 4, krysztal: 2 } },
    pierscienCienia: { nazwa: "Pierścień cienia", ikona: "💍", miejsce: "pierscien", premie: { sila: 1, zrecznosc: 2 }, rzemioslo: 3, koszt: { krysztal: 4, serce: 1 } },
  },
  mag: {
    kapelusz: { nazwa: "Kapelusz mędrca", ikona: "🎩", miejsce: "glowa", premie: { wytrzymalosc: 2 }, rzemioslo: 1, koszt: { skora: 2, krysztal: 1 } },
    trzewiki: { nazwa: "Trzewiki wędrowca", ikona: "👞", miejsce: "buty", premie: { zrecznosc: 2 }, rzemioslo: 1, koszt: { skora: 3, ruda: 1 } },
    szata: { nazwa: "Tkana szata", ikona: "👘", miejsce: "zbroja", premie: { wytrzymalosc: 2, zrecznosc: 1 }, rzemioslo: 2, koszt: { skora: 4, krysztal: 2 } },
    kostur: { nazwa: "Kostur Arcymaga", ikona: "🪄", miejsce: "bron", premie: { inteligencja: 2 }, rzemioslo: 2, koszt: { ruda: 3, krysztal: 3 } },
    pierscienMocy: { nazwa: "Pierścień mocy", ikona: "💍", miejsce: "pierscien", premie: { inteligencja: 1, wytrzymalosc: 1 }, rzemioslo: 3, koszt: { krysztal: 4, serce: 1 } },
  },
};
