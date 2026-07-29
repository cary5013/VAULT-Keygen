// Passphrase / Diceware generator - CSPRNG sobre listas de palavras.

export const WORDLISTS = {
  pt: [
    "abelha","abrigo","acaso","aceso","acordo","agua","alegre","alma","amigo","ancora",
    "anel","anjo","arco","areia","arte","astro","atlas","aurora","avesso","azul",
    "baixo","balsa","banco","barco","base","bela","bosque","bravo","brisa","bruma",
    "cacto","calmo","campo","canto","carta","casa","cedro","cerca","certo","chama",
    "chave","chuva","cidade","claro","clima","coisa","corvo","costa","crista","curva",
    "danca","deserto","dia","doce","dourado","duna","eco","elmo","enigma","escudo",
    "espada","estrela","farol","festa","fina","flor","fonte","forca","forte","fumo",
    "furia","gaivota","gelo","gigante","gota","grande","grao","grito","guarda","harpa",
    "horizonte","ideia","ilha","imenso","jade","jardim","jovem","lago","lance","largo",
    "leal","lenda","leve","lince","longe","lua","luz","maca","magia","mapa"
  ],
  en: [
    "amber","anchor","apple","arrow","ashes","atlas","aurora","banjo","basil","beacon",
    "birch","bison","blaze","bloom","bolt","brave","brick","bridge","brook","cabin",
    "candle","canyon","cedar","chalk","charm","cider","cliff","cloud","clover","coast",
    "comet","coral","crane","crest","crown","cyber","delta","dune","eagle","echo",
    "ember","falcon","feast","fern","flame","flint","forge","forest","frost","garnet",
    "glow","grove","harbor","hazel","hollow","honor","hunter","ivory","ivy","jasper",
    "jungle","knight","lagoon","lantern","laurel","ledge","lion","lotus","lunar","maple",
    "marble","meadow","meteor","mint","mirror","mist","moss","nectar","nomad","oasis"
  ]
};

export interface PassphraseOptions {
  wordCount: number;
  language: keyof typeof WORDLISTS;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
  includeSymbol: boolean;
}

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = {
  wordCount: 5,
  language: "pt",
  separator: "-",
  capitalize: true,
  includeNumber: true,
  includeSymbol: false
};

function secureRandomInt(maxExclusive: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  let value: number;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % maxExclusive;
}

const SYMBOLS = "!@#$%&*?";

export function generatePassphrase(opts: PassphraseOptions): string {
  const list = WORDLISTS[opts.language];
  const words = Array.from({ length: Math.max(3, Math.min(12, opts.wordCount)) }, () => {
    let w = list[secureRandomInt(list.length)];
    if (opts.capitalize) w = w[0].toUpperCase() + w.slice(1);
    return w;
  });

  if (opts.includeNumber) {
    const idx = secureRandomInt(words.length);
    words[idx] = words[idx] + secureRandomInt(100);
  }
  if (opts.includeSymbol) {
    const idx = secureRandomInt(words.length);
    words[idx] = words[idx] + SYMBOLS[secureRandomInt(SYMBOLS.length)];
  }

  return words.join(opts.separator);
}

// Diceware puro (numeros ao estilo lancamento de dados, 5 digitos por palavra)
export function generateDicewareRoll(): string {
  return Array.from({ length: 5 }, () => (1 + secureRandomInt(6)).toString()).join("");
}
