import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type SavedSiteCategory =
  | 'jogos'
  | 'lojas'
  | 'portais'
  | 'mentorias'
  | 'paineis'
  | 'outros';

export type SavedSiteStatus = 'ativo' | 'em_criacao' | 'pausado';

export interface SavedSiteRecord {
  id: string;
  title: string;
  pathOrUrl: string;
  category: SavedSiteCategory;
  description: string;
  notes: string;
  pinned: boolean;
  status: SavedSiteStatus;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedSiteInput {
  title: string;
  pathOrUrl: string;
  category: SavedSiteCategory;
  description: string;
  notes: string;
  pinned: boolean;
  status: SavedSiteStatus;
}

export interface BuiltInCreatedSite {
  id: string;
  title: string;
  path: string;
  aliases: string[];
  category: SavedSiteCategory;
  status: SavedSiteStatus;
  description: string;
  highlightNote: string;
}

export const SAVED_SITE_CATEGORY_LABELS: Record<SavedSiteCategory, string> = {
  jogos: 'Jogos & Caixa',
  lojas: 'Lojas & Vitrines',
  portais: 'Portais & Notícias',
  mentorias: 'Mentorias & Conteúdo',
  paineis: 'Painéis & Estúdio',
  outros: 'Outros Links',
};

export const SAVED_SITE_STATUS_LABELS: Record<SavedSiteStatus, string> = {
  ativo: 'No ar',
  em_criacao: 'Em edição',
  pausado: 'Pausado',
};

export const BUILT_IN_CREATED_SITES: BuiltInCreatedSite[] = [
  {
    id: 'builtin-imperiowin',
    title: 'luck833 · Slots & Cassino',
    path: '/',
    aliases: ['/slots', '/luck833', '/jogos', '/cassino'],
    category: 'jogos',
    status: 'ativo',
    description:
      'Plataforma completa de jogos e slots luck833 com tela de login profissional, depósito Pix, carteira e saldo.',
    highlightNote: 'Página principal (/) · Painel Admin (/admin-cassino)',
  },
  {
    id: 'builtin-aurex-club',
    title: 'AUREX CLUB · 15 Slots Originais',
    path: '/aurex-club.html',
    aliases: ['/aurex-club'],
    category: 'jogos',
    status: 'ativo',
    description:
      'Aplicação completa em arquivo único (HTML5/CSS3/JS puro, zero dependências) com lobby mobile, provedores, favoritos, 15 jogos originais e 8 baús por indicação.',
    highlightNote: 'Arquivo único independente (/aurex-club.html)',
  },
  {
    id: 'builtin-psodonto',
    title: 'Dr. Arrhenius Lima · Odontologia e HOF',
    path: '/dr-arrhenius-lima',
    aliases: ['/arrhenius', '/dr-arrhenius', '/harmonizacao', '/psodonto', '/ps-odonto', '/odonto', '/dentista'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Site institucional de alto padrão do Dr. Arrhenius Lima com renderizações 3D explicativas (Prótese, Implantes, Ortodontia, Endodontia e Harmonização Orofacial), caso real de Skinbooster e agendamento WhatsApp.',
    highlightNote: 'Tv. Princesa Isabel, 133 · Teixeira de Freitas - BA',
  },
  {
    id: 'builtin-larissa-pereira',
    title: 'Larissa Pereira | Cílios & Academy',
    path: '/larissa-pereira.html',
    aliases: ['/larissa-pereira', '/larissapereira', '/larissa'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Página panorâmica de luxo em Ouro Metálico e Obsidiana com logotipo 3D em SVG, protocolos passo a passo (Cílios, Capilar e Nail Design), selo de premiação Lash Super Rápida 2024, Mentoria VIP e simulador de agendamento WhatsApp 3D.',
    highlightNote: 'Rua Rosa Figueiredo, 26 · Avaré - SP',
  },
  {
    id: 'builtin-anakelly-martins',
    title: 'Anakelly Martins | Espaço Kelly Beauty',
    path: '/anakelly-martins.html',
    aliases: ['/anakelly-martins', '/anakellymartins', '/kelly-beauty', '/espaco-kelly-beauty'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Página panorâmica em Ouro Metálico e Obsidiana para Anakelly Martins (@espaco_kelly_beauty) com logotipo 3D em SVG, protocolos de Cabelo, Make e Penteado, selo de verificação, simulador WhatsApp e endereço.',
    highlightNote: 'Rua Bartolomeu Correia Bueno, 107 · Cabelo | Make | Penteado',
  },
  {
    id: 'builtin-dra-caroline-maira',
    title: 'Consultório Dentistas — Dra. Caroline Maira',
    path: '/dra-caroline-maira.html',
    aliases: ['/dra-caroline-maira', '/caroline-maira', '/consultorio-caroline', '/consultorio-dentistas'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Site panorâmico de odontologia para Dra. Caroline Maira da Silva (CRO-RJ 49545) e Dra. Isabella (CRO-RJ 57429) com 9 tratamentos 3D interativos em 3 etapas, agendador rápido WhatsApp e mapas Guarus & Jockey.',
    highlightNote: 'Domínio oficial: dra-caroline-maira.vercel.app · Guarus & Jockey',
  },
  {
    id: 'builtin-flavia-designer',
    title: 'Flávia | Designer · Cílios & Sobrancelhas',
    path: '/flavia-designer.html',
    aliases: ['/flavia-designer', '/flavia', '/flavia-lash', '/flaviasanguinete'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Catálogo editorial de luxo em Preto Obsidiana, Rose Gold e Champagne com Three.js WebGL 3D, 9 serviços explicativos com valores e técnica, timeline da sessão, simulador WhatsApp e localização em Pirapora/MG.',
    highlightNote: 'R. Pres. Euríco Gaspar Dutra, 257 · Pirapora - MG · @_celestial.stu',
  },
  {
    id: 'builtin-lanceprime',
    title: 'LancePrime · Leilões Online de Veículos',
    path: '/lanceprime.html',
    aliases: ['/lanceprime', '/leilao', '/leiloes', '/cadastro-leilao'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Plataforma original de leilões online de veículos com cadastro de arrematante em 3 etapas (PF/PJ, ViaCEP, envio de documentos), catálogo filtrável com calculadora de custos, sala de leilão ao vivo e calendário.',
    highlightNote: 'Rota direta (/lanceprime) · Domínio oficial: lanceprimeoficial.vercel.app',
  },
  {
    id: 'builtin-g4-store',
    title: 'G4 Store · Moda Masculina & Streetwear',
    path: '/g4-store.html',
    aliases: ['/g4-store', '/g4store', '/g4', '/loja-g4'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Flagship Store em Preto Ônix e Dourado Metálico com palco 3D, catálogo inteligente (8 peças + filtros + busca), modal com Guia de Medidas, galeria panorâmica da boutique física e checkout WhatsApp com 5% OFF no Pix.',
    highlightNote: 'Rua João França Barreto, Nº 210 · Pq. Eldorado · @g4.store_',
  },
  {
    id: 'builtin-vh-multimarcas',
    title: 'VH Multimarcas · Campos dos Goytacazes',
    path: '/vh-multimarcas.html',
    aliases: ['/vh-multimarcas', '/vhmultimarcas', '/vh', '/loja-vh'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Flagship Store em Preto Ônix e Dourado Metálico com entregas em todo o Brasil e 2 lojas físicas em Campos dos Goytacazes (Goytacazes: Av. Alair Ferreira Nº 150 e Tocos: Av. Miguel Rinald Nº 74).',
    highlightNote: 'Campos dos Goytacazes - RJ · Goytacazes & Tocos · Entrega Brasil',
  },
  {
    id: 'builtin-vt-store',
    title: 'VT STORE · Camisas de Time & Personalização',
    path: '/vt-store.html',
    aliases: ['/vt-store', '/vtstore', '/vt', '/loja-vt'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Flagship Store em Preto Ônix e Dourado Metálico para VT STORE (Cabo Frio - RJ) com 9 mantos a R$ 75,00 (P ao GG), personalização de nome e número na hora, 5% OFF no Pix e envios para todo o Brasil.',
    highlightNote: 'Cabo Frio - RJ · Personalização na Hora · WhatsApp (22) 99742-8140',
  },
  {
    id: 'builtin-admin-cassino',
    title: 'Painel Admin & Tesouraria Pix',
    path: '/admin-cassino',
    aliases: ['/painel-cassino', '/painel-jogos', '/tesouraria'],
    category: 'jogos',
    status: 'ativo',
    description:
      'Área financeira exclusiva para acompanhar depósitos dos jogadores, configurar sua chave Pix e registrar seus saques.',
    highlightNote: 'Acesso exclusivo Google (vitdias90@gmail.com)',
  },
  {
    id: 'builtin-bielcell',
    title: 'bielcell.oficial · Apple iOS',
    path: '/bielcell-oficial',
    aliases: ['/bielcell'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Vitrine de iPhones novos e seminovos com catálogo de modelos, valores, garantia e envio direto para WhatsApp e checkout.',
    highlightNote: 'Campos dos Goytacazes · Turf Club',
  },
  {
    id: 'builtin-doceflorloja',
    title: 'doceflorloja · Moda Feminina',
    path: '/doceflorloja',
    aliases: ['/doce-flor-loja'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Loja virtual feminina com vestidos, conjuntos e macaquinhos do P ao GG e pedido integrado.',
    highlightNote: 'Pelinca Square Center 2° Piso',
  },
  {
    id: 'builtin-mirante',
    title: 'Mirante · Camisas Polo',
    path: '/mirante',
    aliases: ['/lojamirante', '/camisetas'],
    category: 'lojas',
    status: 'ativo',
    description:
      'Página de produto focada em conversão para camisas polo Mirante com seleção de cores, tamanhos e checkout.',
    highlightNote: 'Landing page de vestuário masculino',
  },
  {
    id: 'builtin-gcmemfoco',
    title: 'GCM em Foco · Portal de Notícias',
    path: '/gcmemfoco',
    aliases: ['/gcm-em-foco', '/noticias', '/portal'],
    category: 'portais',
    status: 'ativo',
    description:
      'Portal de notícias com manchetes, categorias jornalísticas e leitura completa de matérias.',
    highlightNote: 'Acesso direto em /gcmemfoco',
  },
  {
    id: 'builtin-mentoria',
    title: 'Código Zero Mentoria',
    path: '/mentoria',
    aliases: ['/codigozero', '/segredodosdevs'],
    category: 'mentorias',
    status: 'ativo',
    description:
      'Página de apresentação e inscrição da mentoria Código Zero voltada para iniciantes na programação.',
    highlightNote: 'Funil de vendas de mentoria',
  },
  {
    id: 'builtin-formacaopro',
    title: 'Formação Pro · Plano 30 Dias',
    path: '/formacaopro',
    aliases: ['/formacao-pro', '/academia', '/plano-30-dias'],
    category: 'mentorias',
    status: 'ativo',
    description:
      'Página da Academia / Formação Pro com cronograma de 30 dias para desenvolvimento mobile e web.',
    highlightNote: 'Trilha intensiva 30 dias',
  },
  {
    id: 'builtin-guia-termux',
    title: 'Guia Prático Termux',
    path: '/guia-termux',
    aliases: ['/termux', '/guia'],
    category: 'mentorias',
    status: 'ativo',
    description:
      'Material prático passo a passo com comandos e fluxo de trabalho no Termux direto pelo celular.',
    highlightNote: 'Guia técnico interativo',
  },
  {
    id: 'builtin-admin-vitrine',
    title: 'VitrineGestor · Painel Geral',
    path: '/admin',
    aliases: ['/painel'],
    category: 'paineis',
    status: 'ativo',
    description:
      'Painel administrativo das lojas locais, clientes, planos, mensalidades, pedidos e contas de recebimento.',
    highlightNote: 'Gestão completa de clientes e vitrines',
  },
  {
    id: 'builtin-servicos',
    title: 'Victor Dias · Portfólio & Bot',
    path: '/servicos',
    aliases: ['/victor-dias', '/victorcreator', '/portfolio', '/studio'],
    category: 'paineis',
    status: 'ativo',
    description:
      'Página de apresentação profissional de serviços de criação de sites, sistemas, automações e bots.',
    highlightNote: 'Domínio oficial: victorcreator.vercel.app',
  },
  {
    id: 'builtin-video',
    title: 'Estúdio de Vídeo Reels 25s',
    path: '/video',
    aliases: ['/reel', '/demo-loja', '/demo-termux'],
    category: 'paineis',
    status: 'ativo',
    description:
      'Ferramenta de gravação e demonstração animada em formato vertical 9:16 para divulgação nas redes sociais.',
    highlightNote: 'Inclui simuladores /reel, /demo-loja e /demo-termux',
  },
];

const COLLECTION_NAME = 'saved_sites';
const LOCAL_PINNED_BUILTINS_KEY = 'vitrine_saved_hub_pinned_builtins_v1';
const LOCAL_CUSTOM_SITES_KEY = 'vitrine_saved_hub_local_sites_v1';

const VALID_CATEGORIES = new Set<SavedSiteCategory>([
  'jogos',
  'lojas',
  'portais',
  'mentorias',
  'paineis',
  'outros',
]);

const VALID_STATUSES = new Set<SavedSiteStatus>(['ativo', 'em_criacao', 'pausado']);

function clampText(value: unknown, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

function sanitizeCategory(value: unknown): SavedSiteCategory {
  return VALID_CATEGORIES.has(value as SavedSiteCategory)
    ? (value as SavedSiteCategory)
    : 'outros';
}

function sanitizeStatus(value: unknown): SavedSiteStatus {
  return VALID_STATUSES.has(value as SavedSiteStatus)
    ? (value as SavedSiteStatus)
    : 'ativo';
}

function createDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function toTimestampMs(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export async function fetchSavedSites(ownerId: string): Promise<SavedSiteRecord[]> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('ownerId', '==', ownerId),
      limit(150),
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SavedSiteRecord, 'id'>),
    }));
    rows.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt);
    });
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function createSavedSite(
  ownerId: string,
  input: SavedSiteInput,
): Promise<string> {
  const id = createDocId('site');
  const payload = {
    id,
    title: clampText(input.title, 100) || 'Site sem título',
    pathOrUrl: clampText(input.pathOrUrl, 300) || '/',
    category: sanitizeCategory(input.category),
    description: clampText(input.description, 300),
    notes: clampText(input.notes, 500),
    pinned: Boolean(input.pinned),
    status: sanitizeStatus(input.status),
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, COLLECTION_NAME, id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${id}`);
  }
}

export async function updateSavedSite(id: string, input: SavedSiteInput): Promise<void> {
  try {
    await updateDoc(doc(db, COLLECTION_NAME, id), {
      title: clampText(input.title, 100) || 'Site sem título',
      pathOrUrl: clampText(input.pathOrUrl, 300) || '/',
      category: sanitizeCategory(input.category),
      description: clampText(input.description, 300),
      notes: clampText(input.notes, 500),
      pinned: Boolean(input.pinned),
      status: sanitizeStatus(input.status),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${id}`);
  }
}

export async function deleteSavedSite(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
  }
}

export function getLocalPinnedBuiltIns(): Set<string> {
  try {
    const raw = window.localStorage.getItem(LOCAL_PINNED_BUILTINS_KEY);
    if (!raw) return new Set(['builtin-imperiowin', 'builtin-admin-cassino', 'builtin-admin-vitrine']);
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // ignore storage errors
  }
  return new Set(['builtin-imperiowin', 'builtin-admin-cassino', 'builtin-admin-vitrine']);
}

export function saveLocalPinnedBuiltIns(ids: Set<string>): void {
  try {
    window.localStorage.setItem(LOCAL_PINNED_BUILTINS_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore storage errors
  }
}

export function getLocalCustomSites(): SavedSiteRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_CUSTOM_SITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as SavedSiteRecord[];
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveLocalCustomSites(rows: SavedSiteRecord[]): void {
  try {
    window.localStorage.setItem(LOCAL_CUSTOM_SITES_KEY, JSON.stringify(rows));
  } catch {
    // ignore storage errors
  }
}
