export interface MiranteReview {
  id: string;
  name: string;
  date: string;
  timestamp: number;
  rating: number;
  comment: string;
  verified: boolean;
  photo?: string;
}

export const TOTAL_REVIEW_COUNT = 4248;
export const TOTAL_REVIEW_PAGES = 254;

const PAGE_254_EXACT_REVIEWS: MiranteReview[] = [
  {
    id: 'rev-p254-1',
    name: 'Wellington',
    date: '21 de outubro de 2022',
    timestamp: new Date(2022, 9, 21).getTime(),
    rating: 5,
    comment: 'Excelente qualidade, Já estou escolhendo outras cores para adquirir.',
    verified: true,
  },
  {
    id: 'rev-p254-2',
    name: 'Welligton',
    date: '20 de outubro de 2022',
    timestamp: new Date(2022, 9, 20).getTime(),
    rating: 5,
    comment: '',
    verified: true,
  },
  {
    id: 'rev-p254-3',
    name: 'Eduarda',
    date: '20 de outubro de 2022',
    timestamp: new Date(2022, 9, 20).getTime(),
    rating: 5,
    comment: 'Ótima camisa! Costura excelente. Além de não esquentar tanto, a cor ainda está perfeita desde a compra!',
    verified: true,
  },
  {
    id: 'rev-p254-4',
    name: 'Cliente',
    date: '26 de setembro de 2022',
    timestamp: new Date(2022, 8, 26).getTime(),
    rating: 5,
    comment: 'A entrega rápida e bem monitorada pelo email. O produto atendeu as expectativas. Vou repetir a compra em breve',
    verified: true,
  },
  {
    id: 'rev-p254-5',
    name: 'Renan',
    date: '25 de agosto de 2022',
    timestamp: new Date(2022, 7, 25).getTime(),
    rating: 5,
    comment: '',
    verified: true,
  },
  {
    id: 'rev-p254-6',
    name: 'Vinicius',
    date: '8 de agosto de 2022',
    timestamp: new Date(2022, 7, 8).getTime(),
    rating: 5,
    comment: 'Excelente! Tecido, costura, caimento. Tudo muito bom. Recomendo.',
    verified: true,
  },
  {
    id: 'rev-p254-7',
    name: 'Everton',
    date: '5 de agosto de 2022',
    timestamp: new Date(2022, 7, 5).getTime(),
    rating: 5,
    comment: 'Boa peça',
    verified: true,
  },
];

const FIRST_NAMES = [
  'Lucas', 'Mariana', 'Rafael', 'Camila', 'Bruno', 'Juliana', 'Felipe', 'Amanda',
  'Thiago', 'Larissa', 'Gustavo', 'Beatriz', 'Rodrigo', 'Aline', 'Marcelo', 'Fernanda',
  'Matheus', 'Patrícia', 'Daniel', 'Vanessa', 'Henrique', 'Tatiane', 'Gabriel', 'Letícia',
  'Leonardo', 'Renata', 'Eduardo', 'Priscila', 'Anderson', 'Sandra', 'Carlos', 'Jéssica',
  'Alexandre', 'Bruna', 'Fernando', 'Carla', 'Vinícius', 'Natália', 'Roberto', 'Cristiane',
  'Leandro', 'Mônica', 'Ricardo', 'Simone', 'André', 'Luciana', 'Paulo', 'Cláudia',
  'Maurício', 'Débora', 'Igor', 'Raquel', 'Sérgio', 'Adriana', 'Caio', 'Elaine',
  'Murilo', 'Fabiana', 'Danilo', 'Bianca', 'Fábio', 'Michele', 'César', 'Viviane',
  'Wesley', 'Gisele', 'Samuel', 'Helena', 'Jonas', 'Caroline', 'Márcio', 'Daniele',
  'Cláudio', 'Giovanna', 'Robson', 'Thaís', 'Vitor', 'Lívia', 'Evandro', 'Cliente',
];

const COMMENTS_5_STAR = [
  'Excelente qualidade! O tecido piquet é encorpado e muito confortável.',
  'Comprei 15 peças para o uniforme da nossa empresa e todos elogiaram demais.',
  'Caimento perfeito, gola firme que não deforma na lavagem. Já é minha terceira compra.',
  'Chegou antes do prazo e muito bem embalado. Ótimo custo-benefício.',
  'Tecido muito bom, costura reforçada e cores fiéis às fotos do site.',
  'Adorei o conforto dessa polo. Não amassa fácil e não esquenta no calor.',
  'Produto original Mirante de altíssima qualidade. Recomendo muito para equipes!',
  'Peguei o kit atacado com várias cores e todas vieram impecáveis.',
  'Ótima camisa para trabalhar o dia inteiro com elegância e conforto.',
  'Surpreendeu pela qualidade do fio 30.1. Lavou várias vezes e continua nova.',
  'A entrega foi super rápida e o tamanho seguiu certinho a tabela de medidas.',
  'Excelente acabamento nos botões e mangas. Vale cada centavo.',
  'Muito satisfeito com o pedido. Já vou fazer outra reposição para minha loja.',
  'Material excelente, toque macio e caimento alinhado no corpo.',
  'Comprei para presentear e acabei comprando mais para mim no atacado.',
  'Boa peça, veste super bem tanto no casual quanto no trabalho.',
  'Gola estruturada de verdade, acabamento muito acima da média pelo preço.',
  'Perfeita! Pedi P, M, G e GG e todas vieram com padronização excelente.',
  'Melhor custo-benefício que já encontrei em camisas polo piquet no Brasil.',
  'Cor maravilhosa e tecido bem respirável. Nota 10!',
  'Excelente atendimento e envio rápido. Produto de primeira linha.',
  'Fardamento ficou lindo na equipe! Voltaremos a comprar com certeza.',
  'Costura impecável e zero transparência mesmo na cor branca.',
  'Ótimo caimento, não encolheu nada após a primeira lavagem.',
];

const COMMENTS_4_STAR = [
  'Produto bom custo benefício e entrega no prazo.',
  'As camisas são ótimas. Tecido e acabamento de qualidade por um preço excepcional!',
  'Gostei bastante do tecido e das cores. Só achei a entrega um dia mais longa na minha região.',
  'Camisa muito boa para o dia a dia e trabalho. Recomendo conferir a tabela antes.',
  'Bom acabamento e caimento confortável. Pedirei outras cores em breve.',
];

const COMMENTS_LOWER_STAR = [
  'O produto é bom, mas precisei trocar o tamanho G pelo M usando a troca fácil.',
  'Tecido resistente, porém preferia uma modelagem um pouco mais solta.',
  'A cor ficou ótima, mas a transportadora atrasou 2 dias na entrega.',
];

const SAMPLE_PHOTOS = [
  '/assets/mirante/review-edvaldo.jpg',
  '/assets/mirante/polo-masculina-azul-marinho.jpg',
  '/assets/mirante/polo-masculina-preta.jpg',
  '/assets/mirante/polo-masculina-bordo.jpg',
  '/assets/mirante/polo-masculina-rosa-pink.jpg',
  '/assets/mirante/polo-feminina-preta.jpg',
  '/assets/mirante/polo-masculina-verde-esmeralda.jpg',
];

const MONTHS_PT = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

function seededHash(index: number): number {
  let x = (index + 1) * 2654435761;
  x = ((x >>> 16) ^ x) * 0x45d9f3b;
  x = ((x >>> 16) ^ x) * 0x45d9f3b;
  x = (x >>> 16) ^ x;
  return x >>> 0;
}

export function getPageCountSize(page: number): number {
  if (page === 254) return 7;
  if (page >= 1 && page <= 193) return 17;
  return 16;
}

let cachedReviews: MiranteReview[] | null = null;

export function getAllSimulatedReviews(): MiranteReview[] {
  if (cachedReviews) return cachedReviews;

  const list: MiranteReview[] = [];
  const startTs = new Date(2026, 11, 22).getTime();
  const endTs = new Date(2022, 9, 22).getTime();
  const nonExactCount = TOTAL_REVIEW_COUNT - PAGE_254_EXACT_REVIEWS.length; // 4241

  for (let i = 0; i < nonExactCount; i++) {
    if (i === 0) {
      list.push({
        id: 'rev-1',
        name: 'Edvaldo',
        date: '21 de dezembro de 2026',
        timestamp: new Date(2026, 11, 21).getTime(),
        rating: 4,
        comment: 'Produto bom custo benefício e entrega no prazo.',
        verified: true,
        photo: '/assets/mirante/review-edvaldo.jpg',
      });
      continue;
    }

    if (i === 1) {
      list.push({
        id: 'rev-2',
        name: 'Diego',
        date: '16 de julho de 2026',
        timestamp: new Date(2026, 6, 16).getTime(),
        rating: 4,
        comment: 'As camisas são ótimas. Tecido e acabamento de qualidade por um preço excepcional!',
        verified: true,
      });
      continue;
    }

    if (i === 2) {
      list.push({
        id: 'rev-3',
        name: 'Mariana Souza',
        date: '10 de novembro de 2026',
        timestamp: new Date(2026, 10, 10).getTime(),
        rating: 5,
        comment: 'Comprei para nossa equipe de colaboradores e todos amaram. O caimento é perfeito e não desbota.',
        verified: true,
      });
      continue;
    }

    const h1 = seededHash(i);
    const h2 = seededHash(i * 3 + 7);
    const h3 = seededHash(i * 5 + 13);

    const progress = i / nonExactCount;
    const ts = Math.round(startTs - progress * (startTs - endTs));
    const d = new Date(ts);
    const dateStr = `${d.getDate()} de ${MONTHS_PT[d.getMonth()]} de ${d.getFullYear()}`;

    // Distribution matches print: 96% 5★, 3% 4★, 1% 3/2/1★
    const pct = h1 % 1000;
    let rating = 5;
    if (pct >= 996) rating = 1;
    else if (pct >= 993) rating = 2;
    else if (pct >= 990) rating = 3;
    else if (pct >= 960) rating = 4;

    let comment = '';
    if (rating === 5) {
      // Roughly 15% of 5★ reviews are rating-only like Welligton / Renan in print
      comment = h2 % 7 === 0 ? '' : COMMENTS_5_STAR[h2 % COMMENTS_5_STAR.length];
    } else if (rating === 4) {
      comment = COMMENTS_4_STAR[h2 % COMMENTS_4_STAR.length];
    } else {
      comment = COMMENTS_LOWER_STAR[h2 % COMMENTS_LOWER_STAR.length];
    }

    const name = FIRST_NAMES[h3 % FIRST_NAMES.length];
    const hasPhoto = h1 % 29 === 0;

    list.push({
      id: `rev-${i + 1}`,
      name,
      date: dateStr,
      timestamp: ts,
      rating,
      comment,
      verified: true,
      photo: hasPhoto ? SAMPLE_PHOTOS[h2 % SAMPLE_PHOTOS.length] : undefined,
    });
  }

  for (const exact of PAGE_254_EXACT_REVIEWS) {
    list.push(exact);
  }

  cachedReviews = list;
  return list;
}

export function getPageSliceIndices(page: number): { start: number; end: number } {
  let start = 0;
  for (let p = 1; p < page; p++) {
    start += getPageCountSize(p);
  }
  const size = getPageCountSize(page);
  return { start, end: start + size };
}
