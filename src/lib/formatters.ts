export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '—';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function sanitizeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const raw = digitsOnly(phone);
  const withCountry = raw.length <= 11 ? `55${raw}` : raw;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

export function getDefaultPublicSlug(): string {
  return 'luck833';
}

const PRODUCTION_STORE_URLS: Record<string, string> = {
  'bielcell-oficial': 'https://bielcell-oficial.vercel.app',
  bielcell: 'https://bielcell-oficial.vercel.app',
  doceflorloja: 'https://doceflorloja.vercel.app',
  'doce-flor-loja': 'https://doceflorloja.vercel.app',
  lojananna: 'https://doceflorloja.vercel.app',
  'loja-nanna': 'https://doceflorloja.vercel.app',
  lojashana: 'https://doceflorloja.vercel.app',
  'loja-shana': 'https://doceflorloja.vercel.app',
  mentoria: 'https://segredodosdevs.vercel.app',
  codigozero: 'https://segredodosdevs.vercel.app',
  'codigo-zero': 'https://segredodosdevs.vercel.app',
  segredodosdevs: 'https://segredodosdevs.vercel.app',
  'segredo-dos-devs': 'https://segredodosdevs.vercel.app',
  curso: 'https://segredodosdevs.vercel.app',
  formacaopro: 'https://formacaopro.vercel.app',
  'formacao-pro': 'https://formacaopro.vercel.app',
  'codigo-zero-pro': 'https://formacaopro.vercel.app',
  academia: 'https://formacaopro.vercel.app',
  'academia-pro': 'https://formacaopro.vercel.app',
  'metodo-pro': 'https://formacaopro.vercel.app',
  metodo: 'https://formacaopro.vercel.app',
  'plano-30-dias': 'https://formacaopro.vercel.app',
  'dev-mobile': 'https://formacaopro.vercel.app',
  mirante: 'https://nexus-prime-store.vercel.app/mirante',
  lojamirante: 'https://nexus-prime-store.vercel.app/lojamirante',
  'loja-mirante': 'https://nexus-prime-store.vercel.app/loja-mirante',
  camisetas: 'https://nexus-prime-store.vercel.app/camisetas',
  camiseta: 'https://nexus-prime-store.vercel.app/camiseta',
  gcmemfoco: 'https://gcmemfoco.vercel.app',
  'gcm-em-foco': 'https://gcmemfoco.vercel.app',
  noticias: 'https://gcmemfoco.vercel.app',
  jornal: 'https://gcmemfoco.vercel.app',
  portal: 'https://gcmemfoco.vercel.app',
  diario: 'https://gcmemfoco.vercel.app',
  'dra-caroline-maira': 'https://dra-caroline-maira.vercel.app',
  'dra-caroline': 'https://dra-caroline-maira.vercel.app',
  'caroline-maira': 'https://dra-caroline-maira.vercel.app',
  dracarolinemaira: 'https://dra-caroline-maira.vercel.app',
  'consultorio-caroline': 'https://dra-caroline-maira.vercel.app',
  'consultorio-dentistas': 'https://dra-caroline-maira.vercel.app',
  'celestial-studio': 'https://flavia-designer.vercel.app',
  celestial: 'https://flavia-designer.vercel.app',
  flavia: 'https://flavia-designer.vercel.app',
  'flavia-lash': 'https://flavia-designer.vercel.app',
  flaviasanguinete: 'https://flavia-designer.vercel.app',
  'flavia-lash-designer': 'https://flavia-designer.vercel.app',
  'flavia-designer': 'https://flavia-designer.vercel.app',
  flaviadesigner: 'https://flavia-designer.vercel.app',
  lanceprime: 'https://lanceprimeoficial.vercel.app',
  'lance-prime': 'https://lanceprimeoficial.vercel.app',
  lanceprimeoficial: 'https://lanceprimeoficial.vercel.app',
  lanceprimeleiloes: 'https://lanceprimeoficial.vercel.app',
  leilao: 'https://lanceprimeoficial.vercel.app',
  leiloes: 'https://lanceprimeoficial.vercel.app',
  'cadastro-leilao': 'https://lanceprimeoficial.vercel.app',
  'g4-store': 'https://g4store.vercel.app',
  g4store: 'https://g4store.vercel.app',
  g4: 'https://g4store.vercel.app',
  'loja-g4': 'https://g4store.vercel.app',
  'vh-multimarcas': 'https://vhmultimarcas.vercel.app',
  vhmultimarcas: 'https://vhmultimarcas.vercel.app',
  vh: 'https://vhmultimarcas.vercel.app',
  'loja-vh': 'https://vhmultimarcas.vercel.app',
  'vt-store': 'https://lojavtstore.vercel.app',
  vtstore: 'https://lojavtstore.vercel.app',
  vt: 'https://lojavtstore.vercel.app',
  'loja-vt': 'https://lojavtstore.vercel.app',
  lojavtstore: 'https://lojavtstore.vercel.app',
  lojavt: 'https://lojavtstore.vercel.app',
  nexusprime: 'https://nexus-prime-store.vercel.app',
};

const ROOT_GAMING_SLUGS = new Set([
  'luck833',
  'slots',
  'slot',
  'pgslots',
  'jogos',
  'cassino',
  'lobby',
  'imperiowin',
  'bet',
  'play',
  'game',
  'games',
  'fortune',
  'tigrinho',
]);

const PRIMARY_PUBLIC_ORIGIN = 'https://nexus-prime-store.vercel.app';

export function getPublicSiteShareUrl(slug: string, customDomain?: string): string {
  const normalized = slug.toLowerCase();
  const dedicatedUrl = PRODUCTION_STORE_URLS[normalized];

  const cleanedDomain = (customDomain || '').trim().replace(/\/+$/, '');
  if (
    cleanedDomain &&
    cleanedDomain.toLowerCase() !== 'nexus-prime-store.vercel.app' &&
    cleanedDomain.toLowerCase() !== 'lojananna.vercel.app' &&
    cleanedDomain.toLowerCase() !== 'luck833.vercel.app'
  ) {
    return /^https?:\/\//i.test(cleanedDomain) ? cleanedDomain : `https://${cleanedDomain}`;
  }

  if (typeof window === 'undefined') {
    if (ROOT_GAMING_SLUGS.has(normalized)) return '/';
    return dedicatedUrl || `/${slug}`;
  }

  if (ROOT_GAMING_SLUGS.has(normalized)) {
    return window.location.origin;
  }

  const host = window.location.hostname.toLowerCase();
  const isInternalPreview =
    host.endsWith('.run.app') || host === 'localhost' || host === '127.0.0.1';

  if (dedicatedUrl) {
    return dedicatedUrl;
  }

  if (isInternalPreview) {
    return `${PRIMARY_PUBLIC_ORIGIN}/${encodeURIComponent(slug)}`;
  }

  const defaultSlug = getDefaultPublicSlug();
  const isDefaultStore =
    normalized === defaultSlug ||
    (defaultSlug === 'bielcell-oficial' && normalized === 'bielcell') ||
    (defaultSlug === 'doceflorloja' &&
      (normalized === 'lojananna' ||
        normalized === 'lojashana' ||
        normalized === 'loja-shana' ||
        normalized === 'loja-nanna' ||
        normalized === 'doce-flor-loja'));

  return isDefaultStore
    ? window.location.origin
    : `${window.location.origin}/${encodeURIComponent(slug)}`;
}

export function addDaysIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso(): string {
  return addDaysIso(0);
}

export function formatPhoneBR(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCpfCnpj(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  }
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function isValidCpfOrCnpj(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 11) {
    if (/^(\d)\1{10}$/.test(digits)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i);
    let check1 = (sum * 10) % 11;
    if (check1 === 10) check1 = 0;
    if (check1 !== Number(digits[9])) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) sum += Number(digits[i]) * (11 - i);
    let check2 = (sum * 10) % 11;
    if (check2 === 10) check2 = 0;
    return check2 === Number(digits[10]);
  }
  if (digits.length === 14) {
    if (/^(\d)\1{13}$/.test(digits)) return false;
    const calc = (slice: string, weights: number[]) => {
      const sum = weights.reduce((acc, w, i) => acc + Number(slice[i]) * w, 0);
      const rem = sum % 11;
      return rem < 2 ? 0 : 11 - rem;
    };
    const d1 = calc(digits.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    if (d1 !== Number(digits[12])) return false;
    const d2 = calc(digits.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    return d2 === Number(digits[13]);
  }
  return false;
}

export function formatOrderAddress(parts: {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  cep: string;
  reference?: string;
}): string {
  const streetLine = [
    parts.street.trim(),
    parts.number.trim() ? `nº ${parts.number.trim()}` : '',
    parts.complement?.trim() ? parts.complement.trim() : '',
  ]
    .filter(Boolean)
    .join(', ');

  const cityLine = [
    parts.neighborhood.trim(),
    [parts.city.trim(), parts.state.trim().toUpperCase()].filter(Boolean).join('/'),
    parts.cep.trim() ? `CEP ${parts.cep.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const base = [streetLine, cityLine].filter(Boolean).join(' — ');
  return parts.reference?.trim() ? `${base} (Ref.: ${parts.reference.trim()})` : base;
}

