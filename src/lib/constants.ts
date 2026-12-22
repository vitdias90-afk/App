import { DeviceBrand, PaymentMethod, PaymentStatus, PaymentType, SiteStatus } from '../types';

export const ADMIN_BOOTSTRAP_EMAIL = 'vitdias90@gmail.com';

export const ASSET_IMAGES = {
  loginHero: '/src/assets/images/login_workspace_hero_1797828580695.jpg',
  electronicsHero: '/assets/aistudio/AISelect_20261222_162708_Instagram_f208d6dc.jpg',
  iphoneShowcase: '/src/assets/images/device_iphone_showcase_1797828643340.jpg',
  shanaVestido: '/assets/aistudio/AISelect_20261222_143507_Instagram_fb979317.jpg',
} as const;

export const COVER_PRESETS = [
  { label: 'Loja Bielcell (Fachada)', url: ASSET_IMAGES.electronicsHero },
  { label: 'Linha Apple (iOS)', url: ASSET_IMAGES.iphoneShowcase },
  { label: 'Roupas Femininas (doceflorloja)', url: ASSET_IMAGES.shanaVestido },
];

export const SITE_CATEGORIES = [
  'Roupas femininas',
  'Apple (iOS) e iPhones',
  'Moda Feminina e Vestidos',
  'iPhones Lacrados',
  'iPhones Seminovos',
  'Venda e Assistência Apple',
];

export const SITE_STATUS_LABELS: Record<SiteStatus, string> = {
  active: 'Ativo',
  building: 'Em criação',
  pending: 'Aguardando pagamento',
  paused: 'Pausado',
};

export const SITE_STATUS_TEXT_CLASS: Record<SiteStatus, string> = {
  active: 'text-emerald-700',
  building: 'text-amber-700',
  pending: 'text-orange-700',
  paused: 'text-red-700',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: 'Pago',
  pending: 'Pendente',
  overdue: 'Atrasado',
};

export const PAYMENT_STATUS_TEXT_CLASS: Record<PaymentStatus, string> = {
  paid: 'text-emerald-700',
  pending: 'text-amber-700',
  overdue: 'text-red-700',
};

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  monthly: 'Mensalidade',
  setup: 'Implantação',
  renewal: 'Renovação',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: 'Pix',
  card: 'Cartão',
  transfer: 'Transferência',
  cash: 'Dinheiro',
};

export const ACCENT_COLORS = [
  { name: 'Azul Cobalto', value: '#2563EB' },
  { name: 'Grafite', value: '#0F172A' },
  { name: 'Verde Esmeralda', value: '#059669' },
  { name: 'Cinza Titânio', value: '#475569' },
  { name: 'Prata Escuro', value: '#334155' },
];

export const DEVICE_BRANDS: DeviceBrand[] = ['iOS'];

export const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB'];

export const PAYMENT_LINK_PLATFORMS = [
  'Mercado Pago',
  'InfinitePay',
  'PagBank (PagSeguro)',
  'Asaas',
  'Stripe',
  'Pagar.me',
  'SumUp',
  'Kiwify',
  'Kirvano',
  'Appmax',
  'PicPay',
  'Outra plataforma',
];

export const RECEIVING_INSTITUTIONS = [
  'Nubank',
  'Mercado Pago',
  'Banco Inter',
  'Itaú',
  'C6 Bank',
  'PicPay',
  'PagBank',
  'InfinitePay',
  'Asaas',
  'Stone',
  'Bradesco',
  'Santander',
  'Banco do Brasil',
  'Caixa',
  'Sicoob',
  'Outro',
];

export const RECEIVING_ACCOUNT_TYPE_LABELS: Record<
  'pix' | 'conta_corrente' | 'conta_pagamento' | 'link_pagamento',
  string
> = {
  pix: 'Chave Pix',
  conta_corrente: 'Conta corrente',
  conta_pagamento: 'Conta de pagamento',
  link_pagamento: 'Link de pagamento',
};

export const PIX_KEY_TYPE_LABELS: Record<
  'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria' | 'nenhuma',
  string
> = {
  cpf: 'CPF',
  cnpj: 'CNPJ',
  email: 'E-mail',
  telefone: 'Telefone',
  aleatoria: 'Chave aleatória',
  nenhuma: 'Sem chave Pix',
};

export const ORDER_STATUS_LABELS: Record<
  'awaiting_payment' | 'paid' | 'shipping' | 'completed' | 'cancelled',
  string
> = {
  awaiting_payment: 'Aguardando pagamento',
  paid: 'Pago',
  shipping: 'Em separação / Entrega',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

export const CHECKOUT_PAYMENT_LABELS: Record<'pix' | 'card' | 'boleto', string> = {
  pix: 'Pix',
  card: 'Cartão de crédito',
  boleto: 'Boleto bancário',
};
