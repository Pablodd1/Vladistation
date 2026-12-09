import type { AgeTier, ChallengeItem, FoodItemId, LanguageCode, TapChoice } from '../types.ts';

interface ColorEntry {
  key: string;
  hex: string;
  borderHex?: string;
  words: Record<LanguageCode, string>;
  accept: string[];
}

const COLOR_BANK: ColorEntry[] = [
  {
    key: 'red',
    hex: '#ef4444',
    words: { es: 'Rojo', en: 'Red', ru: 'Красный', fr: 'Rouge', it: 'Rosso', ht: 'Wouj', pt: 'Vermelho' },
    accept: ['rojo', 'roja', 'red', 'vermelho', 'vermelha', 'красный', 'красная', 'rouge', 'rosso', 'rossa', 'wouj'],
  },
  {
    key: 'blue',
    hex: '#0284c7',
    words: { es: 'Azul', en: 'Blue', ru: 'Синий', fr: 'Bleu', it: 'Blu', ht: 'Ble', pt: 'Azul' },
    accept: ['azul', 'blue', 'синий', 'голубой', 'bleu', 'bleue', 'blu', 'azzurro', 'ble'],
  },
  {
    key: 'green',
    hex: '#10b981',
    words: { es: 'Verde', en: 'Green', ru: 'Зелёный', fr: 'Vert', it: 'Verde', ht: 'Vèt', pt: 'Verde' },
    accept: ['verde', 'green', 'зелёный', 'зеленый', 'vert', 'verte', 'vèt', 'vet'],
  },
  {
    key: 'yellow',
    hex: '#facc15',
    borderHex: '#ca8a04',
    words: { es: 'Amarillo', en: 'Yellow', ru: 'Жёлтый', fr: 'Jaune', it: 'Giallo', ht: 'Jòn', pt: 'Amarelo' },
    accept: ['amarillo', 'amarilla', 'amarelo', 'amarela', 'yellow', 'жёлтый', 'желтый', 'jaune', 'giallo', 'gialla', 'jòn', 'jon'],
  },
  {
    key: 'orange',
    hex: '#f97316',
    words: { es: 'Naranja', en: 'Orange', ru: 'Оранжевый', fr: 'Orange', it: 'Arancione', ht: 'Oranj', pt: 'Laranja' },
    accept: ['naranja', 'anaranjado', 'laranja', 'orange', 'оранжевый', 'arancione', 'oranj'],
  },
  {
    key: 'purple',
    hex: '#8b5cf6',
    words: { es: 'Morado', en: 'Purple', ru: 'Фиолетовый', fr: 'Violet', it: 'Viola', ht: 'Vyolèt', pt: 'Roxo' },
    accept: ['morado', 'violeta', 'púrpura', 'roxo', 'roxa', 'purple', 'фиолетовый', 'violet', 'viola', 'vyolèt', 'vyolet'],
  },
  {
    key: 'pink',
    hex: '#ec4899',
    words: { es: 'Rosa', en: 'Pink', ru: 'Розовый', fr: 'Rose', it: 'Rosa', ht: 'Woz', pt: 'Rosa' },
    accept: ['rosa', 'rosado', 'pink', 'розовый', 'rose', 'woz'],
  },
];

const NUMBER_WORDS: Record<number, Record<LanguageCode, string>> = {
  1: { es: 'uno', en: 'one', ru: 'один', fr: 'un', it: 'uno', ht: 'en', pt: 'um' },
  2: { es: 'dos', en: 'two', ru: 'два', fr: 'deux', it: 'due', ht: 'de', pt: 'dois' },
  3: { es: 'tres', en: 'three', ru: 'три', fr: 'trois', it: 'tre', ht: 'twa', pt: 'três' },
  4: { es: 'cuatro', en: 'four', ru: 'четыре', fr: 'quatre', it: 'quattro', ht: 'kat', pt: 'quatro' },
  5: { es: 'cinco', en: 'five', ru: 'пять', fr: 'cinq', it: 'cinque', ht: 'senk', pt: 'cinco' },
  6: { es: 'seis', en: 'six', ru: 'шесть', fr: 'six', it: 'sei', ht: 'sis', pt: 'seis' },
  7: { es: 'siete', en: 'seven', ru: 'семь', fr: 'sept', it: 'sette', ht: 'sèt', pt: 'sete' },
  8: { es: 'ocho', en: 'eight', ru: 'восемь', fr: 'huit', it: 'otto', ht: 'uit', pt: 'oito' },
  9: { es: 'nueve', en: 'nine', ru: 'девять', fr: 'neuf', it: 'nove', ht: 'nèf', pt: 'nove' },
  10: { es: 'diez', en: 'ten', ru: 'десять', fr: 'dix', it: 'dieci', ht: 'dis', pt: 'dez' },
  11: { es: 'once', en: 'eleven', ru: 'одиннадцать', fr: 'onze', it: 'undici', ht: 'onz', pt: 'onze' },
  12: { es: 'doce', en: 'twelve', ru: 'двенадцать', fr: 'douze', it: 'dodici', ht: 'douz', pt: 'doze' },
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ACCENTS = ['#0284c7', '#059669', '#7c3aed', '#e11d48', '#d97706', '#0d9488'];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function makeNumericChoices(correct: number, minVal = 1, maxVal = Math.max(correct + 6, 12)): TapChoice[] {
  const distractors = new Set<number>();
  let guard = 0;
  while (distractors.size < 2 && guard < 30) {
    guard++;
    const delta = randInt(-3, 4);
    const candidate = Math.max(minVal, Math.min(maxVal, correct + (delta === 0 ? 2 : delta)));
    if (candidate !== correct) distractors.add(candidate);
  }
  const vals = shuffle([correct, ...Array.from(distractors)]);
  return vals.map((n) => ({
    label: String(n),
    value: String(n),
    isCorrect: n === correct,
  }));
}

function numericAccepts(n: number): string[] {
  const base = [String(n)];
  const words = NUMBER_WORDS[n];
  if (words) {
    base.push(...Object.values(words));
  }
  return base;
}

export function generateDynamicNumerical(tier: AgeTier): ChallengeItem {
  const id = `dyn-num-${tier}-${Date.now()}-${randInt(100, 999)}`;

  if (tier === '3-5') {
    const mode = randInt(0, 2);
    if (mode === 0) {
      // Visual dot counting (1..6)
      const count = randInt(2, 6);
      const color = ACCENTS[randInt(0, ACCENTS.length - 1)];
      return {
        id,
        tier,
        activity: 'numerical',
        mechanic: 'spoken',
        prompt: {
          es: '¿Cuántos puntos ves aquí?',
          en: 'How many dots do you see here?',
          ru: 'Сколько точек ты здесь видишь?',
          fr: 'Combien de points vois-tu ici ?',
          it: 'Quanti pallini vedi qui?',
          ht: 'Konbyen pwen ou wè la a?',
          pt: 'Quantas bolinhas você vê aqui?',
        },
        voiceClue: {
          es: `Cuenta cada punto despacio hasta ${count}.`,
          en: `Count each dot slowly up to ${count}.`,
          ru: `Посчитай точки медленно до ${count}.`,
          fr: `Compte chaque point doucement jusqu’à ${count}.`,
          it: `Conta ogni pallino lentamente fino a ${count}.`,
          ht: `Konte chak pwen dousman jiska ${count}.`,
          pt: `Conte cada bolinha devagar até ${count}.`,
        },
        accept: numericAccepts(count),
        visual: { kind: 'count_dots', groups: [{ count, color }] },
        tapChoices: makeNumericChoices(count, 1, 9),
      };
    }

    if (mode === 1) {
      // Simple visual addition with dots
      const a = randInt(1, 4);
      const b = randInt(1, 3);
      const sum = a + b;
      return {
        id,
        tier,
        activity: 'numerical',
        mechanic: 'spoken',
        prompt: {
          es: `¿Cuánto es ${a} más ${b}?`,
          en: `What is ${a} plus ${b}?`,
          ru: `Сколько будет ${a} плюс ${b}?`,
          fr: `Combien font ${a} plus ${b} ?`,
          it: `Quanto fa ${a} più ${b}?`,
          ht: `Konbyen ${a} plis ${b} fè?`,
          pt: `Quanto é ${a} mais ${b}?`,
        },
        voiceClue: {
          es: 'Cuenta todos los puntos juntos.',
          en: 'Count all the colored dots together.',
          ru: 'Посчитай все цветные точки вместе.',
          fr: 'Compte tous les points colorés ensemble.',
          it: 'Conta tutti i pallini colorati insieme.',
          ht: 'Konte tout pwen koulè yo ansanm.',
          pt: 'Conte todas as bolinhas coloridas juntas!',
        },
        accept: numericAccepts(sum),
        visual: {
          kind: 'count_dots',
          groups: [
            { count: a, color: '#0284c7' },
            { count: b, color: '#f59e0b' },
          ],
          operator: '+',
          equationText: `${a} + ${b} = ?`,
        },
        tapChoices: makeNumericChoices(sum, 2, 10),
      };
    }

    // Big numeral identification (1..9)
    const num = randInt(1, 9);
    return {
      id,
      tier,
      activity: 'numerical',
      mechanic: 'spoken',
      prompt: {
        es: '¿Qué número grande ves en la pantalla?',
        en: 'What big number do you see on the screen?',
        ru: 'Какую большую цифру ты видишь на экране?',
        fr: 'Quel grand chiffre vois-tu à l’écran ?',
        it: 'Quale grande numero vedi sullo schermo?',
        ht: 'Ki gwo chif ou wè sou ekran an?',
        pt: 'Qual número grande você vê na tela?',
      },
      voiceClue: {
        es: `Mira bien: es el número ${NUMBER_WORDS[num]?.es || num}.`,
        en: `Look closely: it is number ${NUMBER_WORDS[num]?.en || num}.`,
        ru: `Посмотри внимательно: это цифра ${NUMBER_WORDS[num]?.ru || num}.`,
        fr: `Regarde bien : c’est le chiffre ${NUMBER_WORDS[num]?.fr || num}.`,
        it: `Guarda bene: è il numero ${NUMBER_WORDS[num]?.it || num}.`,
        ht: `Gade byen: se chif ${NUMBER_WORDS[num]?.ht || num}.`,
        pt: `Olha bem: é o número ${NUMBER_WORDS[num]?.pt || num}.`,
      },
      accept: numericAccepts(num),
      visual: { kind: 'number_card', value: String(num), accent: ACCENTS[num % ACCENTS.length] },
      tapChoices: makeNumericChoices(num, 1, 9),
    };
  }

  if (tier === '6-8') {
    const isSub = Math.random() > 0.5;
    if (isSub) {
      const a = randInt(8, 18);
      const b = randInt(2, Math.min(7, a - 1));
      const ans = a - b;
      return {
        id,
        tier,
        activity: 'numerical',
        mechanic: 'spoken',
        prompt: {
          es: `¿Cuánto es ${a} menos ${b}?`,
          en: `What is ${a} minus ${b}?`,
          ru: `Сколько будет ${a} минус ${b}?`,
          fr: `Combien font ${a} moins ${b} ?`,
          it: `Quanto fa ${a} meno ${b}?`,
          ht: `Konbyen ${a} mwens ${b} fè?`,
          pt: `Quanto é ${a} menos ${b}?`,
        },
        voiceClue: {
          es: `Empieza en ${a} y cuenta ${b} hacia atrás.`,
          en: `Start at ${a} and count back ${b}.`,
          ru: `Начни с ${a} и отсчитай ${b} назад.`,
          fr: `Pars de ${a} et recule de ${b}.`,
          it: `Parti da ${a} e conta ${b} all’indietro.`,
          ht: `Kòmanse nan ${a} epi konte ${b} bak.`,
          pt: `Comece em ${a} e conte ${b} para trás.`,
        },
        accept: numericAccepts(ans),
        visual: { kind: 'number_card', value: `${a} − ${b} = ?`, accent: '#0284c7' },
        tapChoices: makeNumericChoices(ans, 1, 20),
      };
    }

    const a = randInt(5, 11);
    const b = randInt(3, 9);
    const sum = a + b;
    return {
      id,
      tier,
      activity: 'numerical',
      mechanic: 'spoken',
      prompt: {
        es: `¿Cuánto es ${a} más ${b}?`,
        en: `What is ${a} plus ${b}?`,
        ru: `Сколько будет ${a} плюс ${b}?`,
        fr: `Combien font ${a} plus ${b} ?`,
        it: `Quanto fa ${a} più ${b}?`,
        ht: `Konbyen ${a} plis ${b} fè?`,
        pt: `Quanto é ${a} mais ${b}?`,
      },
      voiceClue: {
        es: `Suma ${a} y ${b} poco a poco.`,
        en: `Add ${a} and ${b} step by step.`,
        ru: `Сложи ${a} и ${b} по шагам.`,
        fr: `Additionne ${a} et ${b} doucement.`,
        it: `Somma ${a} e ${b} passo dopo passo.`,
        ht: `Mete ${a} ak ${b} ansanm.`,
        pt: `Some ${a} e ${b} devagarinho.`,
      },
      accept: numericAccepts(sum),
      visual: { kind: 'number_card', value: `${a} + ${b} = ?`, accent: '#059669' },
      tapChoices: makeNumericChoices(sum, 4, 24),
    };
  }

  // Tier 9-12: multiplication or clean division
  const isDiv = Math.random() > 0.55;
  if (isDiv) {
    const divisor = randInt(3, 12);
    const quotient = randInt(3, 12);
    const dividend = divisor * quotient;
    return {
      id,
      tier,
      activity: 'numerical',
      mechanic: 'spoken',
      prompt: {
        es: `¿Cuánto es ${dividend} dividido entre ${divisor}?`,
        en: `What is ${dividend} divided by ${divisor}?`,
        ru: `Сколько будет ${dividend} разделить на ${divisor}?`,
        fr: `Combien font ${dividend} divisé par ${divisor} ?`,
        it: `Quanto fa ${dividend} diviso ${divisor}?`,
        ht: `Konbyen ${dividend} divize pa ${divisor} fè?`,
        pt: `Quanto é ${dividend} dividido por ${divisor}?`,
      },
      voiceClue: {
        es: `Piensa: ¿qué número multiplicado por ${divisor} da ${dividend}?`,
        en: `Think: what number times ${divisor} equals ${dividend}?`,
        ru: `Подумай: какое число умножить на ${divisor} равно ${dividend}?`,
        fr: `Réfléchis : quel nombre multiplié par ${divisor} donne ${dividend} ?`,
        it: `Pensa: quale numero moltiplicato per ${divisor} fa ${dividend}?`,
        ht: `Reflechi: ki chif fwa ${divisor} bay ${dividend}?`,
        pt: `Pense: qual número vezes ${divisor} dá ${dividend}?`,
      },
      accept: numericAccepts(quotient),
      visual: { kind: 'number_card', value: `${dividend} ÷ ${divisor} = ?`, accent: '#059669' },
      tapChoices: makeNumericChoices(quotient, 2, 16),
    };
  }

  const a = randInt(4, 12);
  const b = randInt(3, 12);
  const prod = a * b;
  return {
    id,
    tier,
    activity: 'numerical',
    mechanic: 'spoken',
    prompt: {
      es: `¿Cuánto es ${a} por ${b}?`,
      en: `What is ${a} times ${b}?`,
      ru: `Сколько будет ${a} умножить на ${b}?`,
      fr: `Combien font ${a} fois ${b} ?`,
      it: `Quanto fa ${a} per ${b}?`,
      ht: `Konbyen ${a} fwa ${b} fè?`,
      pt: `Quanto é ${a} vezes ${b}?`,
    },
    voiceClue: {
      es: `Suma ${a} un total de ${b} veces.`,
      en: `Multiply ${a} by ${b}.`,
      ru: `Умножь ${a} на ${b}.`,
      fr: `Multiplie ${a} par ${b}.`,
      it: `Moltiplica ${a} per ${b}.`,
      ht: `Miltipliye ${a} pa ${b}.`,
      pt: `Multiplique ${a} por ${b}.`,
    },
    accept: numericAccepts(prod),
    visual: { kind: 'number_card', value: `${a} × ${b} = ?`, accent: '#0284c7' },
    tapChoices: makeNumericChoices(prod, 6, 150),
  };
}

export function generateDynamicAlphanumerical(tier: AgeTier): ChallengeItem {
  const id = `dyn-alpha-${tier}-${Date.now()}-${randInt(100, 999)}`;

  if (tier === '3-5') {
    const idx = randInt(0, ALPHABET.length - 1);
    const letter = ALPHABET[idx];
    const distractors = shuffle(ALPHABET.filter((l) => l !== letter)).slice(0, 2);
    const choices = shuffle([letter, ...distractors]).map((l) => ({
      label: l,
      value: l.toLowerCase(),
      isCorrect: l === letter,
    }));

    return {
      id,
      tier,
      activity: 'alphanumerical',
      mechanic: 'spoken',
      prompt: {
        es: '¿Qué letra grande ves en la tarjeta?',
        en: 'What big letter do you see on the card?',
        ru: 'Какую большую букву ты видишь на карточке?',
        fr: 'Quelle grande lettre vois-tu sur la carte ?',
        it: 'Quale grande lettera vedi sulla scheda?',
        ht: 'Ki gwo lèt ou wè sou kat la?',
        pt: 'Qual letra grande você vê no cartão?',
      },
      voiceClue: {
        es: `Mira la forma de la letra ${letter}.`,
        en: `Say the name of the letter ${letter}.`,
        ru: `Назови английскую букву ${letter}.`,
        fr: `Dis le nom de la lettre ${letter}.`,
        it: `Dì il nome della lettera ${letter}.`,
        ht: `Di non lèt ${letter} la.`,
        pt: `Diga o nome da letra ${letter}.`,
      },
      accept: [letter.toLowerCase()],
      visual: { kind: 'letter_card', value: letter, accent: ACCENTS[idx % ACCENTS.length] },
      tapChoices: choices,
    };
  }

  if (tier === '6-8') {
    const startIdx = randInt(0, ALPHABET.length - 4);
    const a = ALPHABET[startIdx];
    const b = ALPHABET[startIdx + 1];
    const target = ALPHABET[startIdx + 2];
    const distractors = shuffle(ALPHABET.filter((l) => l !== target && l !== a && l !== b)).slice(0, 2);
    const choices = shuffle([target, ...distractors]).map((l) => ({
      label: l,
      value: l.toLowerCase(),
      isCorrect: l === target,
    }));

    return {
      id,
      tier,
      activity: 'alphanumerical',
      mechanic: 'spoken',
      prompt: {
        es: `¿Qué letra sigue después de ${a}, ${b}?`,
        en: `What letter comes right after ${a}, ${b}?`,
        ru: `Какая буква идёт после ${a}, ${b}?`,
        fr: `Quelle lettre vient juste après ${a}, ${b} ?`,
        it: `Quale lettera viene subito dopo ${a}, ${b}?`,
        ht: `Ki lèt ki vini apre ${a}, ${b}?`,
        pt: `Qual letra vem logo depois de ${a}, ${b}?`,
      },
      voiceClue: {
        es: `Repite el abecedario: ${a}, ${b}, ${target}.`,
        en: `Sing the alphabet: ${a}, ${b}, ${target}!`,
        ru: `Повтори алфавит: ${a}, ${b}, ${target}!`,
        fr: `Chante l’alphabet : ${a}, ${b}, ${target} !`,
        it: `Ripeti l’alfabeto: ${a}, ${b}, ${target}!`,
        ht: `Chante alfabè a: ${a}, ${b}, ${target}!`,
        pt: `Cante o alfabeto: ${a}, ${b}, ${target}!`,
      },
      accept: [target.toLowerCase()],
      visual: { kind: 'letter_card', value: `${a} · ${b} · ?`, accent: '#7c3aed' },
      tapChoices: choices,
    };
  }

  // Tier 9-12: Roman numerals
  const romans: Array<{ num: number; sym: string }> = [
    { num: 5, sym: 'V' },
    { num: 10, sym: 'X' },
    { num: 50, sym: 'L' },
    { num: 100, sym: 'C' },
    { num: 500, sym: 'D' },
    { num: 1000, sym: 'M' },
  ];
  const pick = romans[randInt(0, romans.length - 1)];
  const distractors = shuffle(romans.filter((r) => r.sym !== pick.sym)).slice(0, 2);
  const choices = shuffle([pick, ...distractors]).map((r) => ({
    label: r.sym,
    value: r.sym.toLowerCase(),
    isCorrect: r.sym === pick.sym,
  }));

  return {
    id,
    tier,
    activity: 'alphanumerical',
    mechanic: 'spoken',
    prompt: {
      es: `¿Qué letra es el número romano para ${pick.num}?`,
      en: `Which letter is the Roman numeral for ${pick.num}?`,
      ru: `Какая буква обозначает римскую цифру ${pick.num}?`,
      fr: `Quelle lettre représente le chiffre romain ${pick.num} ?`,
      it: `Quale lettera è il numero romano per ${pick.num}?`,
      ht: `Ki lèt ki reprezante chif women ${pick.num} lan?`,
      pt: `Qual letra é o número romano para ${pick.num}?`,
    },
    voiceClue: {
      es: `Es la letra ${pick.sym}.`,
      en: `It is the letter ${pick.sym}.`,
      ru: `Это буква ${pick.sym}.`,
      fr: `C’est la lettre ${pick.sym}.`,
      it: `È la lettera ${pick.sym}.`,
      ht: `Se lèt ${pick.sym} la.`,
      pt: `É a letra ${pick.sym}.`,
    },
    accept: [pick.sym.toLowerCase()],
    visual: { kind: 'letter_card', value: `${pick.num} = ?`, accent: '#7c3aed' },
    tapChoices: choices,
  };
}

export function generateDynamicColor(tier: AgeTier, uiLang: LanguageCode): ChallengeItem {
  const id = `dyn-col-${tier}-${Date.now()}-${randInt(100, 999)}`;
  const pick = COLOR_BANK[randInt(0, COLOR_BANK.length - 1)];
  const distractors = shuffle(COLOR_BANK.filter((c) => c.key !== pick.key)).slice(0, 2);
  const choices = shuffle([pick, ...distractors]).map((c) => ({
    label: c.words[uiLang] || c.words.en,
    value: c.key,
    colorHex: c.hex,
    isCorrect: c.key === pick.key,
  }));

  return {
    id,
    tier,
    activity: 'language',
    mechanic: 'spoken',
    prompt: {
      es: '¿De qué color es este círculo?',
      en: 'What color is this circle?',
      ru: 'Какого цвета этот круг?',
      fr: 'De quelle couleur est ce cercle ?',
      it: 'Di che colore è questo cerchio?',
      ht: 'Ki koulè sèk sa a ye?',
      pt: 'De que cor é este círculo?',
    },
    voiceClue: {
      es: `Este color se llama ${pick.words.es}.`,
      en: `This color is called ${pick.words.en}.`,
      ru: `Этот цвет называется ${pick.words.ru}.`,
      fr: `Cette couleur s’appelle ${pick.words.fr}.`,
      it: `Questo colore si chiama ${pick.words.it}.`,
      ht: `Koulè sa a rele ${pick.words.ht}.`,
      pt: `Essa cor se chama ${pick.words.pt}.`,
    },
    accept: pick.accept,
    visual: { kind: 'color', hex: pick.hex, borderHex: pick.borderHex, name: pick.words },
    tapChoices: choices,
  };
}

interface FoodEntry {
  item: FoodItemId;
  group: 'salad' | 'vegetable' | 'fruit' | 'food';
  accent: string;
  words: Record<LanguageCode, string>;
  accept: string[];
  riddle: Record<LanguageCode, string>;
}

const FOOD_BANK: FoodEntry[] = [
  {
    item: 'salad',
    group: 'salad',
    accent: '#16a34a',
    words: { es: 'Ensalada', en: 'Salad', ru: 'Салат', fr: 'Salade', it: 'Insalata', ht: 'Salad', pt: 'Salada' },
    accept: ['ensalada', 'salada', 'salad', 'салат', 'salade', 'insalata'],
    riddle: {
      es: 'Un plato fresco y saludable lleno de hojas verdes y vegetales.',
      en: 'A fresh healthy bowl mixed with crunchy green leaves and veggies!',
      ru: 'Свежая миска с хрустящей зеленью и овощами!',
      fr: 'Un bol frais rempli de feuilles vertes et de légumes croquants !',
      it: 'Una ciotola fresca con foglie verdi e verdure croccanti!',
      ht: 'Yon bòl fre ki plen fèy vèt ak legim kroustiyan!',
      pt: 'Uma tigela fresquinha cheia de folhas verdes e legumes crocantes!',
    },
  },
  {
    item: 'carrot',
    group: 'vegetable',
    accent: '#f97316',
    words: { es: 'Zanahoria', en: 'Carrot', ru: 'Морковь', fr: 'Carotte', it: 'Carota', ht: 'Kawòt', pt: 'Cenoura' },
    accept: ['zanahoria', 'cenoura', 'carrot', 'морковь', 'морковка', 'carotte', 'carota', 'kawòt', 'kawot'],
    riddle: {
      es: 'Es un vegetal naranja y crujiente que aman los conejos.',
      en: 'A crunchy orange vegetable that bunnies love to munch!',
      ru: 'Хрустящий оранжевый овощ, который обожают кролики!',
      fr: 'Un légume orange et croquant que les lapins adorent !',
      it: 'Una verdura arancione croccante che piace tantissimo ai conigli!',
      ht: 'Yon legim zoranj kroustiyan lapen renmen anpil!',
      pt: 'Um legume laranja e crocante que os coelhinhos adoram comer!',
    },
  },
  {
    item: 'broccoli',
    group: 'vegetable',
    accent: '#15803d',
    words: { es: 'Brócoli', en: 'Broccoli', ru: 'Брокколи', fr: 'Brocoli', it: 'Broccolo', ht: 'Bwokoli', pt: 'Brócolis' },
    accept: ['brócoli', 'brócolis', 'brocolis', 'brocoli', 'broccoli', 'брокколи', 'broccolo', 'bwokoli'],
    riddle: {
      es: 'Parece un arbolito verde súper saludable.',
      en: 'A super-healthy green vegetable that looks like a tiny tree!',
      ru: 'Полезный зелёный овощ, похожий на маленькое дерево!',
      fr: 'Un légume vert très sain qui ressemble à un petit arbre !',
      it: 'Una verdura verde sanissima che sembra un piccolo albero!',
      ht: 'Yon legim vèt ki sanble ak yon ti pyebwa!',
      pt: 'Um legume verde super saudável que parece uma arvorezinha!',
    },
  },
  {
    item: 'tomato',
    group: 'vegetable',
    accent: '#ef4444',
    words: { es: 'Tomate', en: 'Tomato', ru: 'Помидор', fr: 'Tomate', it: 'Pomodoro', ht: 'Tomat', pt: 'Tomate' },
    accept: ['tomate', 'jitomate', 'tomato', 'помидор', 'томат', 'pomodoro', 'tomat'],
    riddle: {
      es: 'Es rojo, jugoso y riquísimo en la ensalada.',
      en: 'Red, juicy, and yummy inside a fresh salad!',
      ru: 'Красный, сочный и очень вкусный в салате!',
      fr: 'Rouge, juteuse et délicieuse dans une salade fraîche !',
      it: 'Rosso, succoso e buonissimo nell’insalata!',
      ht: 'Wouj, plen ji, epi bon anpil nan salad!',
      pt: 'Vermelho, suculento e delicioso na salada!',
    },
  },
  {
    item: 'cucumber',
    group: 'vegetable',
    accent: '#16a34a',
    words: { es: 'Pepino', en: 'Cucumber', ru: 'Огурец', fr: 'Concombre', it: 'Cetriolo', ht: 'Konkonm', pt: 'Pepino' },
    accept: ['pepino', 'cucumber', 'огурец', 'concombre', 'cetriolo', 'konkonm'],
    riddle: {
      es: 'Un vegetal verde, largo y súper refrescante para ensaladas.',
      en: 'A cool, crunchy green veggie sliced into salads!',
      ru: 'Прохладный хрустящий зелёный овощ для салата!',
      fr: 'Un légume vert frais et croquant coupé en rondelles dans la salade !',
      it: 'Una verdura verde fresca e croccante per l’insalata!',
      ht: 'Yon legim vèt fre ak kroustiyan yo mete nan salad!',
      pt: 'Um legume verde, fresquinho e crocante para saladas!',
    },
  },
  {
    item: 'avocado',
    group: 'vegetable',
    accent: '#65a30d',
    words: { es: 'Aguacate', en: 'Avocado', ru: 'Авокадо', fr: 'Avocat', it: 'Avocado', ht: 'Zaboka', pt: 'Abacate' },
    accept: ['aguacate', 'abacate', 'palta', 'avocado', 'авокадо', 'avocat', 'zaboka'],
    riddle: {
      es: 'Es verde y cremoso con una semilla redonda en el centro.',
      en: 'Creamy green food with a big round seed in the middle!',
      ru: 'Нежный зелёный плод с большой круглой косточкой внутри!',
      fr: 'Un fruit vert tout crémeux avec un gros noyau rond au milieu !',
      it: 'Verde e cremoso con un grande seme tondo al centro!',
      ht: 'Vèt epi krèm ak yon gwo grenn won nan mitan li!',
      pt: 'É verde e cremoso com um caroço bem grande e redondo no meio!',
    },
  },
  {
    item: 'lettuce',
    group: 'salad',
    accent: '#22c55e',
    words: { es: 'Lechuga', en: 'Lettuce', ru: 'Латук', fr: 'Laitue', it: 'Lattuga', ht: 'Leti', pt: 'Alface' },
    accept: ['lechuga', 'alface', 'lettuce', 'латук', 'салат', 'laitue', 'lattuga', 'leti'],
    riddle: {
      es: 'Hojas verdes crujientes que son la base de casi toda ensalada.',
      en: 'Crisp green leaves that make the base of a yummy salad!',
      ru: 'Хрустящие зелёные листья — основа вкусного салата!',
      fr: 'Des feuilles vertes croquantes qui forment la base de la salade !',
      it: 'Foglie verdi croccanti che sono la base di ogni insalata!',
      ht: 'Fèy vèt kroustiyan ki fòme baz yon bon salad!',
      pt: 'Folhas verdes crocantes que fazem a base de uma salada deliciosa!',
    },
  },
  {
    item: 'apple',
    group: 'fruit',
    accent: '#dc2626',
    words: { es: 'Manzana', en: 'Apple', ru: 'Яблоко', fr: 'Pomme', it: 'Mela', ht: 'Pòm', pt: 'Maçã' },
    accept: ['manzana', 'maçã', 'maca', 'apple', 'яблоко', 'pomme', 'mela', 'pòm', 'pom'],
    riddle: {
      es: 'Una fruta roja, dulce y crujiente.',
      en: 'A sweet, crunchy red fruit you can bite right into!',
      ru: 'Сладкий хрустящий красный фрукт!',
      fr: 'Un fruit rouge, sucré et bien croquant !',
      it: 'Un frutto rosso, dolce e croccante!',
      ht: 'Yon fwi wouj, dous epi kroustiyan!',
      pt: 'Uma fruta vermelha, docinha e crocante!',
    },
  },
  {
    item: 'banana',
    group: 'fruit',
    accent: '#eab308',
    words: { es: 'Plátano', en: 'Banana', ru: 'Банан', fr: 'Banane', it: 'Banana', ht: 'Fig', pt: 'Banana' },
    accept: ['plátano', 'platano', 'banana', 'banano', 'guineo', 'банан', 'banane', 'fig'],
    riddle: {
      es: 'Una fruta amarilla que pelas antes de comer.',
      en: 'A sunny yellow fruit that you peel before eating!',
      ru: 'Жёлтый сладкий фрукт, который чистят перед едой!',
      fr: 'Un fruit jaune que l’on épluche avant de manger !',
      it: 'Un frutto giallo che si sbuccia prima di mangiare!',
      ht: 'Yon fwi jòn ou kale anvan ou manje!',
      pt: 'Uma fruta amarela que você descasca antes de comer!',
    },
  },
  {
    item: 'strawberry',
    group: 'fruit',
    accent: '#e11d48',
    words: { es: 'Fresa', en: 'Strawberry', ru: 'Клубника', fr: 'Fraise', it: 'Fragola', ht: 'Frèz', pt: 'Morango' },
    accept: ['fresa', 'morango', 'frutilla', 'strawberry', 'клубника', 'fraise', 'fragola', 'frèz', 'frez'],
    riddle: {
      es: 'Una fruta roja y dulce con puntitos amarillos.',
      en: 'A sweet red berry covered with tiny golden seeds!',
      ru: 'Сладкая красная ягода с маленькими зёрнышками!',
      fr: 'Une baie rouge sucrée couverte de petites graines !',
      it: 'Un frutto rosso e dolce con tanti semini dorati!',
      ht: 'Yon ti fwi wouj dous ki gen ti grenn jòn sou li!',
      pt: 'Uma frutinha vermelha e doce cheia de sementinhas douradas!',
    },
  },
  {
    item: 'corn',
    group: 'vegetable',
    accent: '#ca8a04',
    words: { es: 'Maíz', en: 'Corn', ru: 'Кукуруза', fr: 'Maïs', it: 'Mais', ht: 'Mayi', pt: 'Milho' },
    accept: ['maíz', 'maiz', 'milho', 'elote', 'choclo', 'corn', 'кукуруза', 'maïs', 'mais', 'mayi'],
    riddle: {
      es: 'Tiene granos amarillos dulces cubiertos por hojas verdes.',
      en: 'Sweet yellow kernels wrapped in green leaves!',
      ru: 'Сладкие жёлтые зёрнышки в зелёных листьях!',
      fr: 'De doux grains jaunes enveloppés de feuilles vertes !',
      it: 'Chicchi gialli e dolci avvolti in foglie verdi!',
      ht: 'Ti grenn jòn dous ki vlope nan fèy vèt!',
      pt: 'Grãos amarelinhos e doces embrulhados em folhas verdes!',
    },
  },
  {
    item: 'egg',
    group: 'food',
    accent: '#f59e0b',
    words: { es: 'Huevo', en: 'Egg', ru: 'Яйцо', fr: 'Œuf', it: 'Uovo', ht: 'Ze', pt: 'Ovo' },
    accept: ['huevo', 'ovo', 'egg', 'яйцо', 'oeuf', 'œuf', 'uovo', 'ze'],
    riddle: {
      es: 'Un alimento de desayuno blanco con un centro amarillo.',
      en: 'A yummy breakfast food with a sunny yellow yolk!',
      ru: 'Вкусная еда на завтрак с жёлтым солнышком внутри!',
      fr: 'Un aliment du petit-déjeuner avec un jaune doré au centre !',
      it: 'Un cibo da colazione con un tuorlo giallo come il sole!',
      ht: 'Yon manje dejene blan ak yon jòn ze nan mitan!',
      pt: 'Um alimento gostoso do café da manhã com uma gema amarelinha!',
    },
  },
  {
    item: 'cheese',
    group: 'food',
    accent: '#eab308',
    words: { es: 'Queso', en: 'Cheese', ru: 'Сыр', fr: 'Fromage', it: 'Formaggio', ht: 'Fwomaj', pt: 'Queijo' },
    accept: ['queso', 'queijo', 'cheese', 'сыр', 'fromage', 'formaggio', 'fwomaj'],
    riddle: {
      es: 'Un alimento amarillo hecho con leche, ¡con agujeritos!',
      en: 'A tasty yellow food made from milk, with little holes!',
      ru: 'Вкусный жёлтый продукт из молока с дырочками!',
      fr: 'Un aliment jaune fait avec du lait, plein de petits trous !',
      it: 'Un cibo giallo fatto con il latte, con tanti buchini!',
      ht: 'Yon manje jòn ki fèt ak lèt, ki gen ti twou!',
      pt: 'Um alimento amarelo feito de leite, cheio de buraquinhos!',
    },
  },
  {
    item: 'bread',
    group: 'food',
    accent: '#b45309',
    words: { es: 'Pan', en: 'Bread', ru: 'Хлеб', fr: 'Pain', it: 'Pane', ht: 'Pen', pt: 'Pão' },
    accept: ['pan', 'pão', 'pao', 'bread', 'хлеб', 'pain', 'pane', 'pen'],
    riddle: {
      es: 'Suavecito por dentro y perfecto para hacer sándwiches.',
      en: 'Soft inside and baked golden — perfect for sandwiches!',
      ru: 'Мягкий внутри с румяной корочкой — отлично для бутербродов!',
      fr: 'Moelleux dedans et doré dehors — parfait pour les sandwichs !',
      it: 'Morbido dentro e dorato fuori — perfetto per i panini!',
      ht: 'Mou anndan epi dore deyò — pafè pou fè sandwich!',
      pt: 'Fofinho por dentro e douradinho por fora — perfeito para sanduíches!',
    },
  },
];

export function generateDynamicFood(tier: AgeTier, uiLang: LanguageCode): ChallengeItem {
  const id = `dyn-food-${tier}-${Date.now()}-${randInt(100, 999)}`;
  const pick = FOOD_BANK[randInt(0, FOOD_BANK.length - 1)];
  const distractors = shuffle(FOOD_BANK.filter((f) => f.item !== pick.item)).slice(0, 2);
  const choices = shuffle([pick, ...distractors]).map((f) => ({
    label: f.words[uiLang] || f.words.en,
    value: f.item,
    isCorrect: f.item === pick.item,
  }));

  const isVeggieOrSalad = pick.group === 'vegetable' || pick.group === 'salad';

  const prompt: Record<LanguageCode, string> =
    tier === '3-5'
      ? isVeggieOrSalad
        ? {
            es: '¡Mira qué rico! ¿Qué vegetal o ensalada ves aquí?',
            en: 'Yum! What yummy veggie or salad do you see?',
            ru: 'Ням-ням! Какой вкусный овощ или салат ты видишь?',
            fr: 'Miam ! Quel bon légume ou salade vois-tu ici ?',
            it: 'Gnam! Quale buona verdura o insalata vedi qui?',
            ht: 'Miam! Ki bon legim oswa salad ou wè la a?',
            pt: 'Humm! Qual legume ou salada gostosa você vê aqui?',
          }
        : {
            es: '¡Qué rico! ¿Qué comida ves en la pantalla?',
            en: 'Yum! What yummy food do you see on the screen?',
            ru: 'Вкуснятина! Какую еду ты видишь на экране?',
            fr: 'Miam ! Quel aliment vois-tu à l’écran ?',
            it: 'Gnam! Quale cibo vedi sullo schermo?',
            ht: 'Miam! Ki bon manje ou wè sou ekran an?',
            pt: 'Humm! Qual comidinha gostosa você vê na tela?',
          }
      : {
          es: `Adivina la comida: ${pick.riddle.es}`,
          en: `Food challenge: ${pick.riddle.en}`,
          ru: `Угадай еду: ${pick.riddle.ru}`,
          fr: `Défi gourmand : ${pick.riddle.fr}`,
          it: `Indovina il cibo: ${pick.riddle.it}`,
          ht: `Devine manje a: ${pick.riddle.ht}`,
          pt: `Adivinhe a comida: ${pick.riddle.pt}`,
        };

  return {
    id,
    tier,
    activity: 'language',
    mechanic: 'spoken',
    prompt,
    voiceClue: {
      es: `¡Pista! Es ${pick.words.es}. ${pick.riddle.es}`,
      en: `Clue! It is ${pick.words.en}! ${pick.riddle.en}`,
      ru: `Подсказка! Это ${pick.words.ru}!`,
      fr: `Indice ! C’est ${pick.words.fr} !`,
      it: `Indizio! È ${pick.words.it}!`,
      ht: `Endis! Se ${pick.words.ht}!`,
      pt: `Dica! É ${pick.words.pt}! ${pick.riddle.pt}`,
    },
    accept: pick.accept,
    visual: { kind: 'food', item: pick.item, accent: pick.accent },
    tapChoices: choices,
  };
}

export function generateDynamicTranslation(
  tier: AgeTier,
  enabledLanguages: LanguageCode[]
): ChallengeItem {
  const id = `dyn-trans-${tier}-${Date.now()}-${randInt(100, 999)}`;
  const langs = enabledLanguages.length >= 2 ? enabledLanguages : (['es', 'en'] as LanguageCode[]);
  const fromLang = langs[0];
  const toLang = langs[1] === fromLang ? 'en' : langs[1];

  const langLabel: Record<LanguageCode, Record<LanguageCode, string>> = {
    es: { es: 'español', en: 'Spanish', ru: 'испански', fr: 'espagnol', it: 'spagnolo', ht: 'panyòl', pt: 'espanhol' },
    en: { es: 'inglés', en: 'English', ru: 'английски', fr: 'anglais', it: 'inglese', ht: 'anglè', pt: 'inglês' },
    ru: { es: 'ruso', en: 'Russian', ru: 'русски', fr: 'russe', it: 'russo', ht: 'ris', pt: 'russo' },
    fr: { es: 'francés', en: 'French', ru: 'французски', fr: 'français', it: 'francese', ht: 'fransè', pt: 'francês' },
    it: { es: 'italiano', en: 'Italian', ru: 'итальянски', fr: 'italien', it: 'italiano', ht: 'italyen', pt: 'italiano' },
    ht: { es: 'criollo', en: 'Creole', ru: 'креольски', fr: 'créole', it: 'creolo', ht: 'kreyòl', pt: 'crioulo' },
    pt: { es: 'portugués', en: 'Portuguese', ru: 'португальски', fr: 'portugais', it: 'portoghese', ht: 'pòtigè', pt: 'português' },
  };

  // 55% food / vegetables / salad translation, 45% color translation
  if (Math.random() < 0.55) {
    const pick = FOOD_BANK[randInt(0, FOOD_BANK.length - 1)];
    const distractors = shuffle(FOOD_BANK.filter((f) => f.item !== pick.item)).slice(0, 2);
    const srcWord = pick.words[fromLang].toUpperCase();
    const targetWord = pick.words[toLang];

    const choices = shuffle([pick, ...distractors]).map((f) => ({
      label: f.words[toLang],
      value: f.item,
      isCorrect: f.item === pick.item,
    }));

    return {
      id,
      tier,
      activity: 'translation',
      mechanic: 'spoken',
      prompt: {
        es: `¿Cómo se dice ${srcWord} en ${langLabel[toLang].es}?`,
        en: `How do you say ${srcWord} in ${langLabel[toLang].en}?`,
        ru: `Как сказать ${srcWord} по-${langLabel[toLang].ru}?`,
        fr: `Comment dit-on ${srcWord} en ${langLabel[toLang].fr} ?`,
        it: `Come si dice ${srcWord} in ${langLabel[toLang].it}?`,
        ht: `Kijan yo di ${srcWord} an ${langLabel[toLang].ht}?`,
        pt: `Como se diz ${srcWord} em ${langLabel[toLang].pt}?`,
      },
      voiceClue: {
        es: `Se dice ${targetWord}.`,
        en: `It is ${targetWord}!`,
        ru: `Это слово — ${targetWord}!`,
        fr: `On dit ${targetWord} !`,
        it: `Si dice ${targetWord}!`,
        ht: `Yo di ${targetWord}!`,
        pt: `Se diz ${targetWord}!`,
      },
      accept: pick.accept,
      visual: {
        kind: 'translation',
        fromLang,
        toLang,
        sourceWord: `${srcWord} → ?`,
        foodItem: pick.item,
      },
      tapChoices: choices,
    };
  }

  const pick = COLOR_BANK[randInt(0, COLOR_BANK.length - 1)];
  const distractors = shuffle(COLOR_BANK.filter((c) => c.key !== pick.key)).slice(0, 2);
  const srcWord = pick.words[fromLang].toUpperCase();
  const targetWord = pick.words[toLang];

  const choices = shuffle([pick, ...distractors]).map((c) => ({
    label: c.words[toLang],
    value: c.key,
    colorHex: c.hex,
    isCorrect: c.key === pick.key,
  }));

  return {
    id,
    tier,
    activity: 'translation',
    mechanic: 'spoken',
    prompt: {
      es: `¿Cómo se dice ${srcWord} en ${langLabel[toLang].es}?`,
      en: `How do you say ${srcWord} in ${langLabel[toLang].en}?`,
      ru: `Как сказать ${srcWord} по-${langLabel[toLang].ru}?`,
      fr: `Comment dit-on ${srcWord} en ${langLabel[toLang].fr} ?`,
      it: `Come si dice ${srcWord} in ${langLabel[toLang].it}?`,
      ht: `Kijan yo di ${srcWord} an ${langLabel[toLang].ht}?`,
      pt: `Como se diz ${srcWord} em ${langLabel[toLang].pt}?`,
    },
    voiceClue: {
      es: `Se dice ${targetWord}.`,
      en: `It is ${targetWord}!`,
      ru: `Это слово — ${targetWord}!`,
      fr: `On dit ${targetWord} !`,
      it: `Si dice ${targetWord}!`,
      ht: `Yo di ${targetWord}!`,
      pt: `Se diz ${targetWord}!`,
    },
    accept: pick.accept,
    visual: {
      kind: 'translation',
      fromLang,
      toLang,
      sourceWord: `${srcWord} → ?`,
      colorHex: pick.hex,
    },
    tapChoices: choices,
  };
}
