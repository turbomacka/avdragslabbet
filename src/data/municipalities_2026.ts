import type { VerificationStatus } from "./ruleTypes";

export type Municipality2026 = {
  id: string;
  name: string;
  nameKey: string;
  kommunalskattRate: string;
  regionskattRate: string;
  begravningsavgiftRate: string;
  effectiveFrom: string;
  source: {
    name: string;
    url: string;
    retrievedAt: string;
  };
  burialFeeSource: {
    name: string;
    url: string;
    retrievedAt: string;
  };
  regionalTaxReductionSource: {
    name: string;
    url: string;
    retrievedAt: string;
  };
  verificationStatus: VerificationStatus;
  publicDropdown: boolean;
  regionalTaxReductionEligible: boolean;
};

const scbSource = {
  name: "SCB: Totala kommunala skattesatser 2026, kommunvis",
  retrievedAt: "2026-05-28",
  url: "https://www.scb.se/hitta-statistik/statistik-efter-amne/offentlig-ekonomi/finanser-for-den-kommunala-sektorn/kommunalskatterna/pong/tabell-och-diagram/totala-kommunala-skattesatser-2026-kommunvis/"
};

const burialFeeSource = {
  name: "Skatteverket: Begravningsavgift",
  retrievedAt: "2026-05-28",
  url: "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/begravningsavgift.4.1ee2ea81054cf37b1c800030.html"
};

const regionalTaxReductionSource = {
  name: "Skatteverket: Skattereduktioner",
  retrievedAt: "2026-05-28",
  url: "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattereduktioner.4.3810a01c150939e893f1a17e.html"
};

const defaultBurialFeeRate = "0.00292";
const stockholmBurialFeeRate = "0.00070";
const tranasBurialFeeRate = "0.00285";

function municipality(
  id: string,
  name: string,
  kommunalskattPercent: string,
  regionskattPercent: string,
  burialFeeRate = defaultBurialFeeRate,
  regionalTaxReductionEligible = false
): Municipality2026 {
  return {
    begravningsavgiftRate: burialFeeRate,
    burialFeeSource,
    effectiveFrom: "2026-01-01",
    id,
    kommunalskattRate: percentToRate(kommunalskattPercent),
    name,
    nameKey: `municipality.${id}`,
    publicDropdown: true,
    regionalTaxReductionEligible,
    regionalTaxReductionSource,
    regionskattRate: percentToRate(regionskattPercent),
    source: scbSource,
    verificationStatus: "verified"
  };
}

function percentToRate(value: string) {
  const [wholePart, fractionPart = ""] = value.split(",");
  const basisPointDigits = `${wholePart}${fractionPart.padEnd(2, "0").slice(0, 2)}`;
  const normalizedBasisPoints = basisPointDigits.replace(/^0+/, "") || "0";
  const wholeRate =
    normalizedBasisPoints.length > 4 ? normalizedBasisPoints.slice(0, -4) : "0";
  const fractionalRate = normalizedBasisPoints.padStart(4, "0").slice(-4);
  return `${wholeRate}.${fractionalRate}`;
}

export const municipalities2026 = [
  municipality("ale", "Ale", "21,32", "11,48"),
  municipality("alingsas", "Alingsås", "21,36", "11,48"),
  municipality("alvesta", "Alvesta", "21,42", "12,00"),
  municipality("aneby", "Aneby", "22,09", "11,76"),
  municipality("arboga", "Arboga", "22,41", "10,88"),
  municipality("arjeplog", "Arjeplog", "23,50", "11,34", defaultBurialFeeRate, true),
  municipality("arvidsjaur", "Arvidsjaur", "22,80", "11,34", defaultBurialFeeRate, true),
  municipality("arvika", "Arvika", "21,75", "12,28", defaultBurialFeeRate, true),
  municipality("askersund", "Askersund", "21,85", "12,30"),
  municipality("avesta", "Avesta", "21,96", "11,99", defaultBurialFeeRate, true),
  municipality("bengtsfors", "Bengtsfors", "22,92", "11,48", defaultBurialFeeRate, true),
  municipality("berg", "Berg", "22,52", "11,70", defaultBurialFeeRate, true),
  municipality("bjurholm", "Bjurholm", "23,15", "11,85", defaultBurialFeeRate, true),
  municipality("bjuv", "Bjuv", "20,99", "11,18"),
  municipality("boden", "Boden", "22,60", "11,34", defaultBurialFeeRate, true),
  municipality("bollebygd", "Bollebygd", "21,59", "11,48"),
  municipality("bollnas", "Bollnäs", "21,86", "11,51", defaultBurialFeeRate, true),
  municipality("borgholm", "Borgholm", "21,58", "11,86"),
  municipality("borlange", "Borlänge", "22,41", "11,99"),
  municipality("boras", "Borås", "21,31", "11,48"),
  municipality("botkyrka", "Botkyrka", "19,90", "12,33"),
  municipality("boxholm", "Boxholm", "21,82", "11,55"),
  municipality("bromolla", "Bromölla", "22,56", "11,18"),
  municipality("bracke", "Bräcke", "23,39", "11,70", defaultBurialFeeRate, true),
  municipality("burlov", "Burlöv", "20,09", "11,18"),
  municipality("bastad", "Båstad", "20,23", "11,18"),
  municipality("dals-ed", "Dals-Ed", "23,21", "11,48", defaultBurialFeeRate, true),
  municipality("danderyd", "Danderyd", "18,25", "12,33"),
  municipality("degerfors", "Degerfors", "23,00", "12,30"),
  municipality("dorotea", "Dorotea", "23,80", "11,85", defaultBurialFeeRate, true),
  municipality("eda", "Eda", "22,27", "12,28", defaultBurialFeeRate, true),
  municipality("ekero", "Ekerö", "19,12", "12,33"),
  municipality("eksjo", "Eksjö", "22,26", "11,76"),
  municipality("emmaboda", "Emmaboda", "21,96", "11,86"),
  municipality("enkoping", "Enköping", "21,34", "11,71"),
  municipality("eskilstuna", "Eskilstuna", "22,02", "10,83"),
  municipality("eslov", "Eslöv", "20,54", "11,18"),
  municipality("essunga", "Essunga", "21,57", "11,48"),
  municipality("fagersta", "Fagersta", "22,11", "10,88"),
  municipality("falkenberg", "Falkenberg", "21,10", "11,40"),
  municipality("falkoping", "Falköping", "21,95", "11,48"),
  municipality("falun", "Falun", "22,06", "11,99"),
  municipality("filipstad", "Filipstad", "22,27", "12,28", defaultBurialFeeRate, true),
  municipality("finspang", "Finspång", "22,15", "11,55"),
  municipality("flen", "Flen", "22,27", "10,83"),
  municipality("forshaga", "Forshaga", "22,35", "12,28"),
  municipality("fargelanda", "Färgelanda", "22,91", "11,48", defaultBurialFeeRate, true),
  municipality("gagnef", "Gagnef", "22,28", "11,99", defaultBurialFeeRate, true),
  municipality("gislaved", "Gislaved", "21,99", "11,76"),
  municipality("gnesta", "Gnesta", "22,12", "10,83"),
  municipality("gnosjo", "Gnosjö", "22,24", "11,76"),
  municipality("gotland", "Gotland", "33,60", "0,00"),
  municipality("grums", "Grums", "22,50", "12,28"),
  municipality("grastorp", "Grästorp", "21,99", "11,48"),
  municipality("gullspang", "Gullspång", "22,49", "11,48"),
  municipality("gallivare", "Gällivare", "22,55", "11,34", defaultBurialFeeRate, true),
  municipality("gavle", "Gävle", "22,26", "11,51"),
  municipality("goteborg", "Göteborg", "21,12", "11,48"),
  municipality("gotene", "Götene", "22,12", "11,48"),
  municipality("habo", "Habo", "22,17", "11,76"),
  municipality("hagfors", "Hagfors", "22,02", "12,28", defaultBurialFeeRate, true),
  municipality("hallsberg", "Hallsberg", "21,55", "12,30"),
  municipality("hallstahammar", "Hallstahammar", "21,81", "10,88"),
  municipality("halmstad", "Halmstad", "20,98", "11,40"),
  municipality("hammaro", "Hammarö", "22,77", "12,28"),
  municipality("haninge", "Haninge", "18,95", "12,33"),
  municipality("haparanda", "Haparanda", "22,50", "11,34", defaultBurialFeeRate, true),
  municipality("heby", "Heby", "22,50", "11,71"),
  municipality("hedemora", "Hedemora", "22,16", "11,99", defaultBurialFeeRate, true),
  municipality("helsingborg", "Helsingborg", "20,21", "11,18"),
  municipality("herrljunga", "Herrljunga", "22,14", "11,48"),
  municipality("hjo", "Hjo", "22,00", "11,48"),
  municipality("hofors", "Hofors", "22,86", "11,51"),
  municipality("huddinge", "Huddinge", "19,38", "12,33"),
  municipality("hudiksvall", "Hudiksvall", "21,61", "11,51", defaultBurialFeeRate, true),
  municipality("hultsfred", "Hultsfred", "21,91", "11,86"),
  municipality("hylte", "Hylte", "22,45", "11,40"),
  municipality("habo-uppsala", "Håbo", "21,59", "11,71"),
  municipality("hallefors", "Hällefors", "22,05", "12,30"),
  municipality("harjedalen", "Härjedalen", "22,47", "11,70", defaultBurialFeeRate, true),
  municipality("harnosand", "Härnösand", "23,34", "11,29", defaultBurialFeeRate, true),
  municipality("harryda", "Härryda", "20,50", "11,48"),
  municipality("hassleholm", "Hässleholm", "21,20", "11,18"),
  municipality("hoganas", "Höganäs", "19,73", "11,18"),
  municipality("hogsby", "Högsby", "22,21", "11,86"),
  municipality("horby", "Hörby", "21,08", "11,18"),
  municipality("hoor", "Höör", "21,45", "11,18"),
  municipality("jokkmokk", "Jokkmokk", "22,95", "11,34", defaultBurialFeeRate, true),
  municipality("jarfalla", "Järfälla", "19,19", "12,33"),
  municipality("jonkoping", "Jönköping", "21,64", "11,76"),
  municipality("kalix", "Kalix", "22,55", "11,34", defaultBurialFeeRate, true),
  municipality("kalmar", "Kalmar", "21,81", "11,86"),
  municipality("karlsborg", "Karlsborg", "21,32", "11,48"),
  municipality("karlshamn", "Karlshamn", "21,76", "12,04"),
  municipality("karlskoga", "Karlskoga", "22,00", "12,30"),
  municipality("karlskrona", "Karlskrona", "21,65", "12,04"),
  municipality("karlstad", "Karlstad", "21,27", "12,28"),
  municipality("katrineholm", "Katrineholm", "22,12", "10,83"),
  municipality("kil", "Kil", "22,35", "12,28"),
  municipality("kinda", "Kinda", "21,45", "11,55"),
  municipality("kiruna", "Kiruna", "23,05", "11,34", defaultBurialFeeRate, true),
  municipality("klippan", "Klippan", "20,75", "11,18"),
  municipality("knivsta", "Knivsta", "20,91", "11,71"),
  municipality("kramfors", "Kramfors", "23,14", "11,29", defaultBurialFeeRate, true),
  municipality("kristianstad", "Kristianstad", "21,46", "11,18"),
  municipality("kristinehamn", "Kristinehamn", "21,97", "12,28"),
  municipality("krokom", "Krokom", "22,17", "11,70", defaultBurialFeeRate, true),
  municipality("kumla", "Kumla", "21,54", "12,30"),
  municipality("kungsbacka", "Kungsbacka", "21,18", "11,40"),
  municipality("kungsor", "Kungsör", "22,03", "10,88"),
  municipality("kungalv", "Kungälv", "21,44", "11,48"),
  municipality("kavlinge", "Kävlinge", "18,41", "11,18"),
  municipality("koping", "Köping", "22,16", "10,88"),
  municipality("laholm", "Laholm", "21,40", "11,40"),
  municipality("landskrona", "Landskrona", "20,24", "11,18"),
  municipality("laxa", "Laxå", "22,70", "12,30"),
  municipality("lekeberg", "Lekeberg", "21,43", "12,30"),
  municipality("leksand", "Leksand", "21,81", "11,99", defaultBurialFeeRate, true),
  municipality("lerum", "Lerum", "20,55", "11,48"),
  municipality("lessebo", "Lessebo", "21,81", "12,00"),
  municipality("lidingo", "Lidingö", "17,34", "12,33"),
  municipality("lidkoping", "Lidköping", "21,26", "11,48"),
  municipality("lilla-edet", "Lilla Edet", "22,37", "11,48"),
  municipality("lindesberg", "Lindesberg", "22,30", "12,30"),
  municipality("linkoping", "Linköping", "20,20", "11,55"),
  municipality("ljungby", "Ljungby", "21,07", "12,00"),
  municipality("ljusdal", "Ljusdal", "22,36", "11,51", defaultBurialFeeRate, true),
  municipality("ljusnarsberg", "Ljusnarsberg", "21,50", "12,30"),
  municipality("lomma", "Lomma", "19,54", "11,18"),
  municipality("ludvika", "Ludvika", "22,06", "11,99", defaultBurialFeeRate, true),
  municipality("lulea", "Luleå", "22,50", "11,34"),
  municipality("lund", "Lund", "21,24", "11,18"),
  municipality("lycksele", "Lycksele", "23,05", "11,85", defaultBurialFeeRate, true),
  municipality("lysekil", "Lysekil", "22,46", "11,48"),
  municipality("malmo", "Malmö", "21,24", "11,18"),
  municipality("malung-salen", "Malung-Sälen", "22,46", "11,99", defaultBurialFeeRate, true),
  municipality("mala", "Malå", "23,35", "11,85", defaultBurialFeeRate, true),
  municipality("mariestad", "Mariestad", "21,26", "11,48"),
  municipality("mark", "Mark", "21,51", "11,48"),
  municipality("markaryd", "Markaryd", "21,31", "12,00"),
  municipality("mellerud", "Mellerud", "22,60", "11,48", defaultBurialFeeRate, true),
  municipality("mjolby", "Mjölby", "21,90", "11,55"),
  municipality("mora", "Mora", "22,33", "11,99", defaultBurialFeeRate, true),
  municipality("motala", "Motala", "21,70", "11,55"),
  municipality("mullsjo", "Mullsjö", "22,34", "11,76"),
  municipality("munkedal", "Munkedal", "23,38", "11,48"),
  municipality("munkfors", "Munkfors", "22,02", "12,28", defaultBurialFeeRate, true),
  municipality("molndal", "Mölndal", "20,51", "11,48"),
  municipality("monsteras", "Mönsterås", "22,21", "11,86"),
  municipality("morbylanga", "Mörbylånga", "22,21", "11,86"),
  municipality("nacka", "Nacka", "17,78", "12,33"),
  municipality("nora", "Nora", "22,25", "12,30"),
  municipality("norberg", "Norberg", "22,66", "10,88"),
  municipality("nordanstig", "Nordanstig", "22,51", "11,51", defaultBurialFeeRate, true),
  municipality("nordmaling", "Nordmaling", "23,25", "11,85", defaultBurialFeeRate, true),
  municipality("norrkoping", "Norrköping", "21,75", "11,55"),
  municipality("norrtalje", "Norrtälje", "19,72", "12,33"),
  municipality("norsjo", "Norsjö", "23,35", "11,85", defaultBurialFeeRate, true),
  municipality("nybro", "Nybro", "22,33", "11,86"),
  municipality("nykvarn", "Nykvarn", "19,97", "12,33"),
  municipality("nykoping", "Nyköping", "21,42", "10,83"),
  municipality("nynashamn", "Nynäshamn", "19,85", "12,33"),
  municipality("nassjo", "Nässjö", "22,54", "11,76"),
  municipality("ockelbo", "Ockelbo", "22,76", "11,51", defaultBurialFeeRate, true),
  municipality("olofstrom", "Olofström", "21,71", "12,04"),
  municipality("orsa", "Orsa", "22,31", "11,99", defaultBurialFeeRate, true),
  municipality("orust", "Orust", "22,21", "11,48"),
  municipality("osby", "Osby", "22,81", "11,18"),
  municipality("oskarshamn", "Oskarshamn", "22,35", "11,86"),
  municipality("ovanaker", "Ovanåker", "21,86", "11,51", defaultBurialFeeRate, true),
  municipality("oxelosund", "Oxelösund", "22,22", "10,83"),
  municipality("pajala", "Pajala", "23,40", "11,34", defaultBurialFeeRate, true),
  municipality("partille", "Partille", "19,88", "11,48"),
  municipality("perstorp", "Perstorp", "20,81", "11,18"),
  municipality("pitea", "Piteå", "22,25", "11,34", defaultBurialFeeRate, true),
  municipality("ragunda", "Ragunda", "23,22", "11,70", defaultBurialFeeRate, true),
  municipality("robertsfors", "Robertsfors", "23,15", "11,85", defaultBurialFeeRate, true),
  municipality("ronneby", "Ronneby", "21,64", "12,04"),
  municipality("rattvik", "Rättvik", "21,81", "11,99", defaultBurialFeeRate, true),
  municipality("sala", "Sala", "22,31", "10,88"),
  municipality("salem", "Salem", "19,67", "12,33"),
  municipality("sandviken", "Sandviken", "21,61", "11,51"),
  municipality("sigtuna", "Sigtuna", "19,50", "12,33"),
  municipality("simrishamn", "Simrishamn", "20,51", "11,18"),
  municipality("sjobo", "Sjöbo", "20,92", "11,18"),
  municipality("skara", "Skara", "21,90", "11,48"),
  municipality("skelleftea", "Skellefteå", "22,60", "11,85", defaultBurialFeeRate, true),
  municipality("skinnskatteberg", "Skinnskatteberg", "22,46", "10,88"),
  municipality("skurup", "Skurup", "20,42", "11,18"),
  municipality("skovde", "Skövde", "21,61", "11,48"),
  municipality("smedjebacken", "Smedjebacken", "22,45", "11,99", defaultBurialFeeRate, true),
  municipality("solleftea", "Sollefteå", "23,39", "11,29", defaultBurialFeeRate, true),
  municipality("sollentuna", "Sollentuna", "18,12", "12,33"),
  municipality("solna", "Solna", "17,37", "12,33"),
  municipality("sorsele", "Sorsele", "23,60", "11,85", defaultBurialFeeRate, true),
  municipality("sotenas", "Sotenäs", "21,99", "11,48"),
  municipality("staffanstorp", "Staffanstorp", "18,94", "11,18"),
  municipality("stenungsund", "Stenungsund", "21,64", "11,48"),
  municipality("stockholm", "Stockholm", "18,22", "12,33", stockholmBurialFeeRate),
  municipality("storfors", "Storfors", "22,70", "12,28", defaultBurialFeeRate, true),
  municipality("storuman", "Storuman", "23,10", "11,85", defaultBurialFeeRate, true),
  municipality("strangnas", "Strängnäs", "21,67", "10,83"),
  municipality("stromstad", "Strömstad", "21,91", "11,48"),
  municipality("stromsund", "Strömsund", "23,22", "11,70", defaultBurialFeeRate, true),
  municipality("sundbyberg", "Sundbyberg", "19,25", "12,33"),
  municipality("sundsvall", "Sundsvall", "22,59", "11,29"),
  municipality("sunne", "Sunne", "21,47", "12,28", defaultBurialFeeRate, true),
  municipality("surahammar", "Surahammar", "22,31", "10,88"),
  municipality("svalov", "Svalöv", "20,74", "11,18"),
  municipality("svedala", "Svedala", "20,24", "11,18"),
  municipality("svenljunga", "Svenljunga", "22,05", "11,48"),
  municipality("saffle", "Säffle", "21,52", "12,28", defaultBurialFeeRate, true),
  municipality("sater", "Säter", "22,31", "11,99", defaultBurialFeeRate, true),
  municipality("savsjo", "Sävsjö", "21,92", "11,76"),
  municipality("soderhamn", "Söderhamn", "21,66", "11,51", defaultBurialFeeRate, true),
  municipality("soderkoping", "Söderköping", "21,98", "11,55"),
  municipality("sodertalje", "Södertälje", "20,05", "12,33"),
  municipality("solvesborg", "Sölvesborg", "21,82", "12,04"),
  municipality("tanum", "Tanum", "21,56", "11,48"),
  municipality("tibro", "Tibro", "21,71", "11,48"),
  municipality("tidaholm", "Tidaholm", "22,07", "11,48"),
  municipality("tierp", "Tierp", "21,29", "11,71"),
  municipality("timra", "Timrå", "23,09", "11,29", defaultBurialFeeRate, true),
  municipality("tingsryd", "Tingsryd", "22,00", "12,00"),
  municipality("tjorn", "Tjörn", "21,71", "11,48"),
  municipality("tomelilla", "Tomelilla", "20,61", "11,18"),
  municipality("torsby", "Torsby", "22,02", "12,28", defaultBurialFeeRate, true),
  municipality("torsas", "Torsås", "21,93", "11,86"),
  municipality("tranemo", "Tranemo", "21,50", "11,48"),
  municipality("tranas", "Tranås", "22,01", "11,76", tranasBurialFeeRate),
  municipality("trelleborg", "Trelleborg", "20,40", "11,18"),
  municipality("trollhattan", "Trollhättan", "22,36", "11,48"),
  municipality("trosa", "Trosa", "21,20", "10,83"),
  municipality("tyreso", "Tyresö", "19,50", "12,33"),
  municipality("taby", "Täby", "17,55", "12,33"),
  municipality("toreboda", "Töreboda", "21,72", "11,48"),
  municipality("uddevalla", "Uddevalla", "22,16", "11,48"),
  municipality("ulricehamn", "Ulricehamn", "21,05", "11,48"),
  municipality("umea", "Umeå", "22,80", "11,85"),
  municipality("upplands-vasby", "Upplands Väsby", "19,42", "12,33"),
  municipality("upplands-bro", "Upplands-Bro", "19,40", "12,33"),
  municipality("uppsala", "Uppsala", "21,14", "11,71"),
  municipality("uppvidinge", "Uppvidinge", "21,80", "12,00"),
  municipality("vadstena", "Vadstena", "22,80", "11,55"),
  municipality("vaggeryd", "Vaggeryd", "21,49", "11,76"),
  municipality("valdemarsvik", "Valdemarsvik", "22,48", "11,55"),
  municipality("vallentuna", "Vallentuna", "18,90", "12,33"),
  municipality("vansbro", "Vansbro", "22,29", "11,99", defaultBurialFeeRate, true),
  municipality("vara", "Vara", "21,77", "11,48"),
  municipality("varberg", "Varberg", "20,33", "11,40"),
  municipality("vaxholm", "Vaxholm", "19,30", "12,33"),
  municipality("vellinge", "Vellinge", "18,50", "11,18"),
  municipality("vetlanda", "Vetlanda", "22,01", "11,76"),
  municipality("vilhelmina", "Vilhelmina", "23,65", "11,85", defaultBurialFeeRate, true),
  municipality("vimmerby", "Vimmerby", "22,36", "11,86"),
  municipality("vindeln", "Vindeln", "23,35", "11,85", defaultBurialFeeRate, true),
  municipality("vingaker", "Vingåker", "22,67", "10,83"),
  municipality("vargarda", "Vårgårda", "21,61", "11,48"),
  municipality("vanersborg", "Vänersborg", "22,21", "11,48"),
  municipality("vannas", "Vännäs", "23,35", "11,85", defaultBurialFeeRate, true),
  municipality("varmdo", "Värmdö", "18,98", "12,33"),
  municipality("varnamo", "Värnamo", "21,52", "11,76"),
  municipality("vastervik", "Västervik", "21,16", "11,86"),
  municipality("vasteras", "Västerås", "20,36", "10,88"),
  municipality("vaxjo", "Växjö", "20,19", "12,00"),
  municipality("ydre", "Ydre", "22,55", "11,55"),
  municipality("ystad", "Ystad", "20,11", "11,18"),
  municipality("amal", "Åmål", "22,46", "11,48", defaultBurialFeeRate, true),
  municipality("ange", "Ånge", "23,33", "11,29", defaultBurialFeeRate, true),
  municipality("are", "Åre", "22,22", "11,70", defaultBurialFeeRate, true),
  municipality("arjang", "Årjäng", "21,97", "12,28", defaultBurialFeeRate, true),
  municipality("asele", "Åsele", "23,60", "11,85", defaultBurialFeeRate, true),
  municipality("astorp", "Åstorp", "20,29", "11,18"),
  municipality("atvidaberg", "Åtvidaberg", "22,39", "11,55"),
  municipality("almhult", "Älmhult", "21,86", "12,00"),
  municipality("alvdalen", "Älvdalen", "22,78", "11,99", defaultBurialFeeRate, true),
  municipality("alvkarleby", "Älvkarleby", "22,69", "11,71"),
  municipality("alvsbyn", "Älvsbyn", "22,45", "11,34", defaultBurialFeeRate, true),
  municipality("angelholm", "Ängelholm", "20,17", "11,18"),
  municipality("ockero", "Öckerö", "21,56", "11,48"),
  municipality("odeshog", "Ödeshög", "22,40", "11,55"),
  municipality("orebro", "Örebro", "21,35", "12,30"),
  municipality("orkelljunga", "Örkelljunga", "19,06", "11,18"),
  municipality("ornskoldsvik", "Örnsköldsvik", "22,56", "11,29", defaultBurialFeeRate, true),
  municipality("ostersund", "Östersund", "22,02", "11,70", defaultBurialFeeRate, true),
  municipality("osteraker", "Österåker", "16,60", "12,33"),
  municipality("osthammar", "Östhammar", "21,59", "11,71"),
  municipality("ostra-goinge", "Östra Göinge", "20,99", "11,18"),
  municipality("overkalix", "Överkalix", "22,80", "11,34", defaultBurialFeeRate, true),
  municipality("overtornea", "Övertorneå", "22,50", "11,34", defaultBurialFeeRate, true),
] as const satisfies readonly Municipality2026[];

export function getPublicMunicipalities2026() {
  return municipalities2026.filter(
    (municipalityEntry) =>
      municipalityEntry.publicDropdown &&
      municipalityEntry.verificationStatus === "verified"
  );
}

export function getMunicipality2026(id: string) {
  return municipalities2026.find((municipalityEntry) => municipalityEntry.id === id);
}
