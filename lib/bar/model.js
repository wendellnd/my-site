export const DESTILADOS = [
  'Rum',
  'Gin',
  'Vodka',
  'Whisky',
  'Tequila',
  'Cachaça',
  'Licor/Aperitivo',
  'Outro',
];

export const COPOS = [
  'Highball',
  'Collins',
  'Copo alto',
  'Old Fashioned',
  'Double Old Fashioned',
  'Taça cocktail',
  'Taça coupé',
  'Taça martini',
  'Nick & Nora',
  'Flûte',
  'Taça de vinho',
  'Taça Irish Coffee',
  'Copo shot',
  'Hurricane',
  'Poco Grande',
  'Tiki mug',
  'Julep cup',
  'Caneca de cobre',
  'Caneca de cerveja',
  'Caneca resistente ao calor',
  'Pint',
  'Tumbler pequeno',
  'Copo barriquinha',
];

export const CATEGORIAS = [
  'Destilados',
  'Licores e aperitivos',
  'Vermutes e vinhos',
  'Mixers',
  'Frutas e sucos',
  'Xaropes e açúcares',
  'Bitters',
  'Ervas, temperos e guarnições',
  'Outros',
];

// Order matters: "licor de laranja" must hit liqueurs before the fruit rule.
const CAT_REGRAS = [
  ['Bitters', /bitter|angostura|peychaud/],
  [
    'Licores e aperitivos',
    /licor|campari|aperol|amaro|cointreau|triple sec|chartreuse|fernet|frangelico|baileys|kahlua|limoncello/,
  ],
  [
    'Destilados',
    /rum|gin\b|vodka|whisk|bourbon|tequila|mezcal|cacha|conhaque|cognac|brandy|pisco|absinto|steinhaeger/,
  ],
  [
    'Vermutes e vinhos',
    /vermute|vinho|espumante|prosecco|champagne|sake|jerez|porto/,
  ],
  [
    'Mixers',
    /agua|tonica|soda|refri|ginger beer|ginger ale|cola|cerveja|guarana|energetico|cha\b/,
  ],
  ['Xaropes e açúcares', /xarope|acucar|mel\b|grenadine|agave|melado|rapadura/],
  [
    'Frutas e sucos',
    /suco|limao|lima|laranja|abacaxi|maracuja|morango|frut|caju|melancia|manga|toranja|grapefruit|cranberry|coco/,
  ],
  [
    'Ervas, temperos e guarnições',
    /hortela|manjericao|alecrim|sal\b|^sal|canela|pimenta|gengibre|cravo|azeitona|cereja|pepino|ovo|clara/,
  ],
];

export const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

export const cap = (s) => {
  const t = String(s ?? '').trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
};

export const guessCat = (item) => {
  const n = norm(item);
  const hit = CAT_REGRAS.find(([, re]) => re.test(n));
  return hit ? hit[0] : 'Outros';
};

export const perfTags = (perfil) =>
  String(perfil ?? '')
    .toLowerCase()
    .split(/,|\s+e\s+|\/|;/)
    .map((t) => t.trim())
    .filter(Boolean);

export const byName = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const POTENCIAS = [0, 1, 2, 3, 4, 5];

// 0 is a real value (non-alcoholic); only a blank or invalid cell falls back to 1.
export const toPotencia = (v) => {
  const n = Math.round(Number(v));
  if (String(v ?? '').trim() === '' || !Number.isFinite(n)) return 1;
  return Math.min(5, Math.max(0, n));
};

export const potLabel = (n) => (n === 0 ? 'Sem álcool' : `${n}/5`);

// Sheet cells come back as real booleans (checkbox) or as "TRUE"/"FALSE" text.
const bool = (v, fallback) => {
  if (v === true || v === false) return v;
  const s = String(v ?? '')
    .trim()
    .toUpperCase();
  if (s === 'TRUE' || s === 'VERDADEIRO') return true;
  if (s === 'FALSE' || s === 'FALSO') return false;
  return fallback;
};

const str = (v) => String(v ?? '').trim();

export const normalize = (raw) => {
  const ingByDrink = {};
  for (const r of raw.ingredientes ?? []) {
    const id = str(r.drink_id);
    if (!id) continue;
    (ingByDrink[id] ??= []).push({
      ordem: Number(r.ordem) || 0,
      medida: str(r.medida),
      ingrediente: str(r.ingrediente),
      item: str(r.item),
      opcional: bool(r.opcional, false),
    });
  }

  const drinks = (raw.drinks ?? [])
    .filter((r) => str(r.id) && str(r.nome))
    .map((r) => ({
      id: str(r.id),
      nome: str(r.nome),
      destilado: str(r.destilado) || 'Outro',
      copo: str(r.copo),
      potencia: toPotencia(r.potencia),
      guarnicao: str(r.guarnicao),
      perfil: str(r.perfil),
      preparo: str(r.preparo),
      ativo: bool(r.ativo, true),
      imagem: str(r.imagem),
      ingredientes: (ingByDrink[str(r.id)] ?? [])
        .sort((a, b) => a.ordem - b.ordem)
        .map(({ ordem: _ordem, ...rest }) => rest),
    }));

  const stock = {};
  for (const r of raw.estoque ?? []) {
    const item = str(r.item);
    if (!item) continue;
    stock[item] = {
      categoria: str(r.categoria) || guessCat(item),
      disponivel: bool(r.disponivel, true),
    };
  }

  return { drinks, stock };
};

// An item missing from the estoque tab counts as available.
export const hasItem = (stock, item) => stock[item]?.disponivel !== false;

export const catOf = (stock, item) => stock[item]?.categoria || guessCat(item);

export const missing = (drink, stock) => {
  const out = [];
  for (const i of drink.ingredientes) {
    if (
      !i.opcional &&
      i.item &&
      !hasItem(stock, i.item) &&
      !out.includes(i.item)
    )
      out.push(i.item);
  }
  return out;
};

export const allItems = (drinks) =>
  [...new Set(drinks.flatMap((d) => d.ingredientes.map((i) => i.item)))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));

const ing = (medida, ingrediente, item, opcional = false) => ({
  medida,
  ingrediente,
  item,
  opcional,
});

export const SEED = [
  {
    id: 'd1',
    nome: 'Dark ’n’ Stormy',
    destilado: 'Rum',
    copo: 'Highball',
    potencia: 2,
    guarnicao: 'Gomo ou fatia de limão',
    perfil: 'Picante e refrescante',
    preparo:
      'Encha o copo com gelo, adicione a ginger beer e finalize com o rum por cima.',
    ativo: true,
    ingredientes: [
      ing('60 ml', 'Goslings Rum', 'Rum escuro'),
      ing('100 ml', 'ginger beer', 'Ginger beer'),
      ing('20 ml', 'suco de limão fresco', 'Limão', true),
      ing('10 ml', 'xarope de açúcar 2:1', 'Açúcar', true),
      ing('2 dashes', 'bitter aromático', 'Bitter aromático', true),
    ],
  },
  {
    id: 'd2',
    nome: 'Negroni',
    destilado: 'Gin',
    copo: 'Old Fashioned',
    potencia: 4,
    guarnicao: 'Casca de laranja',
    perfil: 'Amargo e intenso',
    preparo: 'Mexa tudo com gelo e coe sobre uma pedra grande de gelo.',
    ativo: true,
    ingredientes: [
      ing('30 ml', 'gin', 'Gin'),
      ing('30 ml', 'Campari', 'Campari'),
      ing('30 ml', 'vermute rosso', 'Vermute rosso'),
    ],
  },
  {
    id: 'd3',
    nome: 'Caipirinha',
    destilado: 'Cachaça',
    copo: 'Double Old Fashioned',
    potencia: 3,
    guarnicao: 'Rodela de limão',
    perfil: 'Cítrico e refrescante',
    preparo:
      'Macere o limão com o açúcar, complete com gelo e a cachaça e misture.',
    ativo: true,
    ingredientes: [
      ing('60 ml', 'cachaça', 'Cachaça'),
      ing('1', 'limão taiti em pedaços', 'Limão'),
      ing('2 colheres', 'açúcar', 'Açúcar'),
    ],
  },
  {
    id: 'd4',
    nome: 'Gin Tônica',
    destilado: 'Gin',
    copo: 'Highball',
    potencia: 2,
    guarnicao: 'Rodela de pepino',
    perfil: 'Amargo e refrescante',
    preparo: 'Encha a taça de gelo, adicione o gin e complete com a tônica.',
    ativo: true,
    ingredientes: [
      ing('50 ml', 'gin', 'Gin'),
      ing('150 ml', 'água tônica', 'Água tônica'),
    ],
  },
  {
    id: 'd5',
    nome: 'Moscow Mule',
    destilado: 'Vodka',
    copo: 'Caneca de cobre',
    potencia: 2,
    guarnicao: 'Gomo de limão',
    perfil: 'Picante e refrescante',
    preparo:
      'Na caneca com gelo, junte vodka e limão e complete com ginger beer.',
    ativo: true,
    ingredientes: [
      ing('50 ml', 'vodka', 'Vodka'),
      ing('15 ml', 'suco de limão', 'Limão'),
      ing('120 ml', 'ginger beer', 'Ginger beer'),
    ],
  },
  {
    id: 'd6',
    nome: 'Margarita',
    destilado: 'Tequila',
    copo: 'Taça cocktail',
    potencia: 4,
    guarnicao: 'Borda de sal',
    perfil: 'Cítrico e intenso',
    preparo:
      'Bata tudo na coqueteleira com gelo e coe na taça com borda de sal.',
    ativo: true,
    ingredientes: [
      ing('50 ml', 'tequila', 'Tequila'),
      ing('25 ml', 'licor de laranja', 'Licor de laranja'),
      ing('25 ml', 'suco de limão', 'Limão'),
      ing('', 'sal para a borda', 'Sal', true),
    ],
  },
  {
    id: 'd7',
    nome: 'Old Fashioned',
    destilado: 'Whisky',
    copo: 'Old Fashioned',
    potencia: 5,
    guarnicao: 'Casca de laranja',
    perfil: 'Amargo e encorpado',
    preparo:
      'Mexa com gelo e coe sobre uma pedra grande. Torça a casca de laranja por cima.',
    ativo: true,
    ingredientes: [
      ing('60 ml', 'bourbon', 'Bourbon'),
      ing('5 ml', 'xarope de açúcar', 'Açúcar'),
      ing('2 dashes', 'bitter aromático', 'Bitter aromático'),
    ],
  },
  {
    id: 'd8',
    nome: 'Aperol Spritz',
    destilado: 'Licor/Aperitivo',
    copo: 'Taça de vinho',
    potencia: 1,
    guarnicao: 'Rodela de laranja',
    perfil: 'Amargo e refrescante',
    preparo:
      'Na taça com gelo, junte espumante, Aperol e um toque de água com gás.',
    ativo: true,
    ingredientes: [
      ing('60 ml', 'Aperol', 'Aperol'),
      ing('90 ml', 'espumante', 'Espumante'),
      ing('30 ml', 'água com gás', 'Água com gás'),
    ],
  },
];
