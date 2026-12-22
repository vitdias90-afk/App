export type ClothingSize = 'P' | 'M' | 'G' | 'GG';

export const CLOTHING_SIZES: ClothingSize[] = ['P', 'M', 'G', 'GG'];

export type FashionCategory = 'Vestidos' | 'Conjuntos' | 'Macaquinhos';

export const FASHION_CATEGORIES: FashionCategory[] = [
  'Vestidos',
  'Conjuntos',
  'Macaquinhos',
];

export interface FashionColorOption {
  name: string;
  hex: string;
}

export interface FashionCatalogItem {
  id: string;
  name: string;
  category: FashionCategory;
  subtitle: string;
  description: string;
  fabric: string;
  pixPrice: number;
  cardPrice: number;
  originalPrice?: number;
  featuredScore: number;
  isNew?: boolean;
  sizes: ClothingSize[];
  colors: FashionColorOption[];
  imageUrl: string;
}

export interface SizeMeasurementRow {
  size: ClothingSize;
  numeric: string;
  bust: string;
  waist: string;
  hip: string;
}

export const FASHION_SIZE_GUIDE: SizeMeasurementRow[] = [
  { size: 'P', numeric: '36 / 38', bust: '84 – 88 cm', waist: '66 – 70 cm', hip: '92 – 96 cm' },
  { size: 'M', numeric: '40', bust: '90 – 94 cm', waist: '72 – 76 cm', hip: '98 – 102 cm' },
  { size: 'G', numeric: '42', bust: '96 – 100 cm', waist: '78 – 82 cm', hip: '104 – 108 cm' },
  { size: 'GG', numeric: '44 / 46', bust: '102 – 108 cm', waist: '84 – 90 cm', hip: '110 – 116 cm' },
];

export const FASHION_CATALOG: FashionCatalogItem[] = [
  {
    id: 'vestido-babados-alca',
    name: 'Vestido Curto de Babados com Alça',
    category: 'Vestidos',
    subtitle: 'Alça fina regulável · Saia fluida em camadas',
    description:
      'Modelagem leve com recorte na cintura, babados estruturados e caimento soltinho ideal para o dia ou ocasiões especiais.',
    fabric: 'Linho misto com forro duplo',
    pixPrice: 151.9,
    cardPrice: 159.9,
    originalPrice: 189.9,
    featuredScore: 100,
    isNew: true,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Off-White', hex: '#F3EFE6' },
      { name: 'Rosê Claro', hex: '#E4C1B9' },
      { name: 'Preto', hex: '#232323' },
    ],
    imageUrl: '/src/assets/images/shana_vestido_babados_1797957714239.jpg',
  },
  {
    id: 'vestido-longo-vermelho-fenda',
    name: 'Vestido Longo Vermelho com Fenda',
    category: 'Vestidos',
    subtitle: 'Decote halter · Fenda lateral alongada',
    description:
      'Vestido longo acetinado de caimento fluido, frente única com amarração confortável e fenda elegante que valoriza a silhueta.',
    fabric: 'Cetim toque seda com zíper invisível',
    pixPrice: 208.9,
    cardPrice: 219.9,
    featuredScore: 98,
    isNew: true,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Vermelho Cereja', hex: '#9E1B24' },
      { name: 'Vinho Marsala', hex: '#5D1724' },
      { name: 'Preto', hex: '#232323' },
    ],
    imageUrl: '/src/assets/images/shana_vestido_vermelho_fenda_1797957716063.jpg',
  },
  {
    id: 'vestido-curto-drapeado',
    name: 'Vestido Curto Frente Única Drapeado',
    category: 'Vestidos',
    subtitle: 'Busto cruzado · Drapeado lateral assimétrico',
    description:
      'Peça sofisticada com decote frente única transpassado e saia drapeada com ponta assimétrica para eventos e produções noturnas.',
    fabric: 'Crepe acetinado encorpado',
    pixPrice: 170.9,
    cardPrice: 179.9,
    featuredScore: 95,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Champanhe Rosé', hex: '#DFBEB0' },
      { name: 'Off-White', hex: '#F3EFE6' },
      { name: 'Preto', hex: '#232323' },
    ],
    imageUrl: '/src/assets/images/shana_vestido_drapeado_1797957715412.jpg',
  },
  {
    id: 'macaquinho-tomara-caia-babados',
    name: 'Macaquinho Tomara que Caia com Babados',
    category: 'Macaquinhos',
    subtitle: 'Lastex confortável no busto · Faixa na cintura',
    description:
      'Macaquinho fresquinho em viscose leve com acabamento em lastex que se ajusta perfeitamente ao corpo e shortinho saia em babados.',
    fabric: 'Viscose premium com forro interno',
    pixPrice: 142.4,
    cardPrice: 149.9,
    featuredScore: 92,
    isNew: true,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Amarelo Manteiga', hex: '#F3E3A7' },
      { name: 'Off-White', hex: '#F3EFE6' },
      { name: 'Azul Celeste', hex: '#B9D3E6' },
    ],
    imageUrl: '/src/assets/images/shana_macaquinho_babados_1797957715024.jpg',
  },
  {
    id: 'conjunto-floral-corset',
    name: 'Conjunto Floral Corset',
    category: 'Conjuntos',
    subtitle: 'Cropped estruturado + saia evasê em camadas',
    description:
      'Conjunto romântico em estampa floral delicada com cropped estilo corset, mangas bufantes e saia com movimento leve.',
    fabric: 'Tricoline macia de algodão',
    pixPrice: 189.9,
    cardPrice: 199.9,
    featuredScore: 90,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Floral Rosê', hex: '#D48C94' },
      { name: 'Floral Azul', hex: '#8DA9C4' },
    ],
    imageUrl: '/src/assets/images/shana_conjunto_floral_corset_1797957715213.jpg',
  },
  {
    id: 'trijunto-dubai-linho',
    name: 'Trijunto Dubai em Linho',
    category: 'Conjuntos',
    subtitle: 'Top cropped + calça pantalona + kimono leve',
    description:
      'Conjunto de 3 peças versátil que transita do trabalho ao fim de semana com elegância, tecido respirável e ótimo caimento.',
    fabric: 'Linho natural com viscose',
    pixPrice: 237.4,
    cardPrice: 249.9,
    originalPrice: 289.9,
    featuredScore: 96,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [
      { name: 'Areia', hex: '#D5C3AA' },
      { name: 'Off-White', hex: '#F3EFE6' },
      { name: 'Preto', hex: '#232323' },
    ],
    imageUrl: '/src/assets/images/shana_trijunto_dubai_1797957717455.jpg',
  },
];
