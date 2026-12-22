import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { getCatalogProductImage } from '../data/catalogImages';
import {
  IPHONE_CATALOG,
  IPHONE_CATALOG_CATEGORIES,
  IPHONE_CATALOG_UPDATED,
  IphoneCatalogCategory,
  IphoneCatalogItem,
} from '../data/iphoneCatalog';
import { ASSET_IMAGES } from '../lib/constants';
import { fetchStoreCheckout } from '../lib/firestoreService';
import { buildWhatsappUrl, formatCurrency, getPublicSiteShareUrl } from '../lib/formatters';
import { AdminSection, PublicSiteRecord, StoreCheckoutRecord } from '../types';
import { CheckoutModal, CheckoutProductSelection } from './CheckoutModal';
import { FashionStorefront } from './FashionStorefront';
import { ImageWithFallback } from './ImageWithFallback';
import { SalesReferenceCollage } from './SalesReferenceCollage';

function isFashionStore(site: PublicSiteRecord): boolean {
  const slug = site.slug.toLowerCase();
  const cat = (site.category || '').toLowerCase();
  return (
    slug === 'doceflorloja' ||
    slug === 'doce-flor-loja' ||
    slug === 'lojashana' ||
    slug === 'loja-shana' ||
    slug === 'lojananna' ||
    slug === 'loja-nanna' ||
    slug.includes('doceflor') ||
    slug.includes('shana') ||
    slug.includes('nanna') ||
    cat.includes('moda') ||
    cat.includes('vestido') ||
    cat.includes('roupa')
  );
}

interface PublicStorefrontProps {
  site: PublicSiteRecord;
  isPreview?: boolean;
  onClosePreview?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenAdmin?: (section?: AdminSection) => void;
}

type CategoryFilter = 'all' | IphoneCatalogCategory;
type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';

type DisplayProductCategory = IphoneCatalogCategory | 'Console';

interface DisplayProduct {
  key: string;
  category: DisplayProductCategory;
  name: string;
  note: string;
  variants: IphoneCatalogItem['variants'];
  priceFrom: number;
  priceTo: number;
  featured: number;
  hasInstallments: boolean;
  imageUrl: string;
  originalPrice?: number;
}

const CATALOG_PROMOTIONS: Record<
  number,
  { originalPrice: number; promoPrice: number; featured: number; note?: string }
> = {
  // Primeiro iPhone 14 Pro Max do catálogo (Vitrine 128GB)
  48: {
    originalPrice: 3299.9,
    promoPrice: 1500,
    featured: 150,
    note: '88% de bateria e funcionando somente e-sim',
  },
};

const CATALOG_REPLACEMENTS: Record<
  number,
  {
    category: DisplayProductCategory;
    name: string;
    note: string;
    color: string;
    price: number;
    featured: number;
    imageUrl: string;
  }
> = {
  // Substitui o primeiro iPhone 13 Pro Max (Vitrine 128GB) pelo PlayStation 5 Slim
  39: {
    category: 'Console',
    name: 'PlayStation 5 Slim',
    note: 'Seminovo • acompanha 2 controles DualSense (preto e branco)',
    color: 'Branco (2 controles)',
    price: 2700,
    featured: 140,
    imageUrl: '/src/assets/images/ps5_slim_studio_1797872312833.jpg',
  },
};

const PAGE_SIZE = 12;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function estimateInstallment(pix: number, factor: number): number {
  if (!Number.isFinite(pix) || pix <= 0) return 0;
  const rounded = Math.round((pix * factor) / 5) * 5 - 0.1;
  return Number(Math.max(0.01, rounded).toFixed(2));
}

function resolveColorsForCustomDevice(
  fullName: string,
  preferredCategory: IphoneCatalogCategory,
): string[] {
  const target = normalizeText(fullName.trim());
  const exactMatches = IPHONE_CATALOG.filter((item) => normalizeText(item.name) === target);
  const categoryMatches = exactMatches.filter((item) => item.category === preferredCategory);
  const pool = categoryMatches.length > 0 ? categoryMatches : exactMatches;

  const seen = new Set<string>();
  const colors: string[] = [];
  for (const item of pool) {
    for (const v of item.variants) {
      const c = v.color.trim();
      if (c && !seen.has(c.toLowerCase())) {
        seen.add(c.toLowerCase());
        colors.push(c);
      }
    }
  }
  if (colors.length > 0) return colors;
  return target.includes('pro')
    ? ['Branco', 'Desert', 'Natural', 'Preto']
    : ['Preto', 'Branco', 'Azul', 'Rosa'];
}

interface CatalogCardProps {
  product: DisplayProduct;
  onBuy: (selection: CheckoutProductSelection) => void;
}

function CatalogCard({ product, onBuy }: CatalogCardProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = selectedIdx < product.variants.length ? selectedIdx : 0;
  const activeVariant = product.variants[safeIdx];
  const hasMultipleVariants = product.variants.length > 1;

  const installmentEntries: Array<{ months: string; value: number }> = product.hasInstallments
    ? (['10', '12', '18', '24'] as const)
        .map((months) => ({ months, value: activeVariant.payments[months] }))
        .filter((entry) => entry.value > 0)
    : [];

  const priceLabel = hasMultipleVariants
    ? 'A PARTIR DE · À VISTA NO PIX'
    : 'À VISTA NO PIX / DINHEIRO';

  return (
    <article className="bg-[#0F0F0D] border border-[#2C2820] rounded-2xl overflow-hidden flex flex-col hover:border-[#4A4130] transition-colors">
      {/* Light cream framed image container matching reference screenshot */}
      <div className="relative bg-[#F3F2EE] p-2 sm:p-3.5 aspect-[1/0.88] sm:aspect-[4/3] flex items-center justify-center overflow-hidden">
        <ImageWithFallback
          src={product.imageUrl}
          alt={`${product.name} ${activeVariant.color}`}
          className="w-full h-full object-contain"
          fallbackLabel={product.name}
        />
        <span className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 text-[9px] sm:text-[11px] font-medium text-[#52524E] bg-[#F3F2EE]/90 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 rounded">
          Imagem ilustrativa
        </span>
      </div>

      {/* Dark card body */}
      <div className="p-2.5 sm:p-5 flex-1 flex flex-col min-w-0">
        {/* Category pill */}
        <span className="inline-flex self-start items-center px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-[#5C4B2A] bg-[#1B170E] text-[#E4CD92] text-[10px] sm:text-xs font-medium mb-2.5 sm:mb-3 max-w-full truncate">
          {product.category}
        </span>

        {/* Model title */}
        <h3 className="font-display text-[15px] min-[400px]:text-base sm:text-xl font-bold text-white leading-[1.2] mb-2.5 sm:mb-3.5">
          {product.name}
        </h3>

        {/* Color selector dropdown or single label */}
        <div className="mb-2.5 sm:mb-3.5">
          {hasMultipleVariants ? (
            <div>
              <label
                htmlFor={`color-${product.key}`}
                className="block text-[11px] sm:text-xs text-zinc-300 mb-1.5"
              >
                Escolha a cor
              </label>
              <div className="relative">
                <select
                  id={`color-${product.key}`}
                  value={safeIdx}
                  onChange={(e) => setSelectedIdx(Number(e.target.value))}
                  aria-label={`Escolher cor de ${product.name}`}
                  className="w-full appearance-none bg-[#141411] border border-[#322F28] focus:border-[#7A663B] focus:outline-none text-white text-[11px] sm:text-sm font-medium rounded-xl pl-2.5 sm:pl-3.5 pr-7 sm:pr-9 py-2 sm:py-2.5 cursor-pointer truncate transition-colors"
                >
                  {product.variants.map((variant, idx) => (
                    <option
                      key={`${product.key}-${variant.color}-${idx}`}
                      value={idx}
                      className="bg-[#141411] text-white"
                    >
                      {variant.color} · {formatCurrency(variant.pix)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-300 pointer-events-none absolute right-2 sm:right-3 top-1/2 -translate-y-1/2"
                />
              </div>
            </div>
          ) : (
            <p className="text-[11px] sm:text-sm text-zinc-400">
              Cor:{' '}
              <span className="font-semibold text-white">{activeVariant.color}</span>
            </p>
          )}
        </div>

        {/* Optional condition note */}
        {product.note && (
          <p className="text-[10.5px] sm:text-xs leading-snug text-zinc-400 mb-2.5 sm:mb-3.5">
            {product.note}
          </p>
        )}

        {/* Pricing + Installments + CTA pinned to bottom */}
        <div className="mt-auto pt-1.5">
          {product.originalPrice && product.originalPrice > activeVariant.pix ? (
            <div className="mb-3 sm:mb-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#22D366]/15 border border-[#22D366]/40 text-[#4ADE80] text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em]">
                  Promoção · -{Math.round((1 - activeVariant.pix / product.originalPrice) * 100)}%
                </span>
                <span className="text-[11px] sm:text-xs text-zinc-400 line-through tabular-nums">
                  De {formatCurrency(product.originalPrice)}
                </span>
              </div>
              <p className="text-[9.5px] sm:text-[11px] uppercase tracking-[0.06em] text-zinc-400 leading-tight mb-0.5">
                POR · À VISTA NO PIX
              </p>
              <p className="text-[18px] min-[400px]:text-[20px] sm:text-[26px] font-bold tracking-tight text-[#EAD69F] tabular-nums leading-tight">
                {formatCurrency(activeVariant.pix)}
              </p>
            </div>
          ) : (
            <>
              <p className="text-[9.5px] sm:text-[11px] uppercase tracking-[0.06em] text-zinc-400 leading-tight mb-1">
                {priceLabel}
              </p>
              <p className="text-[18px] min-[400px]:text-[20px] sm:text-[26px] font-bold tracking-tight text-[#EAD69F] tabular-nums leading-tight mb-3 sm:mb-4">
                {formatCurrency(activeVariant.pix)}
              </p>
            </>
          )}

          {installmentEntries.length > 0 ? (
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mb-3 sm:mb-4">
              {installmentEntries.map(({ months, value }) => (
                <div
                  key={months}
                  className="bg-[#0B0B09] border border-[#2C2923] rounded-lg sm:rounded-xl px-1 sm:px-2.5 py-2 sm:py-2.5 text-center min-w-0"
                >
                  <p className="text-[9.5px] sm:text-[11px] text-zinc-400 leading-none mb-1">
                    {months}x de
                  </p>
                  <p className="text-[10.5px] min-[400px]:text-[11.5px] sm:text-[13px] font-bold text-white tabular-nums leading-none whitespace-nowrap">
                    {formatCurrency(value)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] sm:text-xs text-zinc-400 mb-3 sm:mb-4">
              Consulte opções de parcelamento pelo WhatsApp.
            </p>
          )}

          <button
            type="button"
            onClick={() =>
              onBuy({
                name: product.name,
                category: product.category,
                color: activeVariant.color,
                imageUrl: product.imageUrl,
                pix: activeVariant.pix,
                payments: activeVariant.payments,
                hasInstallments: product.hasInstallments,
              })
            }
            className="w-full inline-flex items-center justify-between gap-1.5 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[#22D366] hover:bg-[#1EC15D] text-[#052310] text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer"
          >
            <span className="text-left">Comprar agora</span>
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function PublicStorefront(props: PublicStorefrontProps) {
  if (isFashionStore(props.site)) {
    return <FashionStorefront {...props} />;
  }
  return <IphoneStorefrontInner {...props} />;
}

function IphoneStorefrontInner({
  site,
  isPreview = false,
  onClosePreview,
  isAdminAuthenticated = false,
  onOpenAdmin,
}: PublicStorefrontProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copied, setCopied] = useState(false);
  const [checkoutConfig, setCheckoutConfig] = useState<StoreCheckoutRecord | null>(null);
  const [checkoutProduct, setCheckoutProduct] = useState<CheckoutProductSelection | null>(null);

  useEffect(() => {
    let active = true;
    fetchStoreCheckout(site.slug).then((config) => {
      if (active) setCheckoutConfig(config);
    });
    return () => {
      active = false;
    };
  }, [site.slug]);

  const displayAddress =
    site.slug === 'nexusprime' &&
    (!site.address || site.address.trim() === 'Rua Teófilo Guimarães')
      ? 'Shopping Metrô Santa Cruz'
      : site.address || `${site.neighborhood} · ${site.city}`;

  // Dynamic SEO & Schema.org structured data for this client's public storefront
  useEffect(() => {
    if (typeof document === 'undefined' || isPreview) return;

    const prevTitle = document.title;
    const storeTitle = `${site.name} — iPhones em ${site.city}`;
    const storeDescription = `${site.description} Catálogo atualizado de iPhones lacrados, vitrine, seminovos e CPO em ${site.city} com Pix e parcelas em até 24x.`.slice(0, 160);
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    document.title = storeTitle;

    const upsertMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      const created = !el;
      const previous = el?.content ?? '';
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
      return () => {
        if (created) el?.remove();
        else if (el) el.content = previous;
      };
    };

    const cleanups = [
      upsertMeta('name', 'description', storeDescription),
      upsertMeta('property', 'og:title', storeTitle),
      upsertMeta('property', 'og:description', storeDescription),
      upsertMeta('property', 'og:url', canonicalUrl),
      upsertMeta('name', 'twitter:title', storeTitle),
      upsertMeta('name', 'twitter:description', storeDescription),
    ];

    const canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    const prevCanonical = canonicalEl?.href ?? '';
    if (canonicalEl) canonicalEl.href = canonicalUrl;

    const ldId = 'storefront-jsonld';
    document.getElementById(ldId)?.remove();
    const ldScript = document.createElement('script');
    ldScript.id = ldId;
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'MobilePhoneStore',
      name: site.name,
      description: site.description,
      url: canonicalUrl,
      image: `${window.location.origin}/og-cover.jpg`,
      telephone: site.whatsapp || undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: displayAddress || site.neighborhood || undefined,
        addressLocality: site.city,
        addressCountry: 'BR',
      },
      openingHours: site.hours || undefined,
    });
    document.head.appendChild(ldScript);

    return () => {
      document.title = prevTitle;
      for (const cleanup of cleanups) cleanup();
      if (canonicalEl && prevCanonical) canonicalEl.href = prevCanonical;
      document.getElementById(ldId)?.remove();
    };
  }, [isPreview, site.name, site.city, site.description, site.whatsapp, displayAddress, site.neighborhood, site.hours]);

  const allProducts = useMemo<DisplayProduct[]>(() => {
    const customItems: DisplayProduct[] = site.devices
      .filter((d) => d.brand === 'iOS' && d.name.trim())
      .map((d, idx) => {
        const category: IphoneCatalogCategory =
          d.condition === 'Lacrado' ? 'iPhone Lacrado' : 'iPhone Seminovo';
        const fullName =
          d.storage && !d.name.includes(d.storage) ? `${d.name} ${d.storage}` : d.name;
        const colors = resolveColorsForCustomDevice(fullName, category);
        const payments = {
          '10': estimateInstallment(d.price, 0.1131),
          '12': estimateInstallment(d.price, 0.0962),
          '18': estimateInstallment(d.price, 0.0669),
          '24': estimateInstallment(d.price, 0.0546),
        };
        return {
          key: `custom-${idx}-${fullName}`,
          category,
          name: fullName,
          note: 'Destaque da loja · parcelas simuladas no cartão (sujeito a confirmação)',
          variants: colors.map((color) => ({
            color,
            pix: d.price,
            payments,
          })),
          priceFrom: d.price,
          priceTo: d.price,
          featured: 200,
          hasInstallments: true,
          imageUrl: getCatalogProductImage(fullName),
        };
      });

    const catalogItems: DisplayProduct[] = IPHONE_CATALOG.map((item) => {
      const replacement = CATALOG_REPLACEMENTS[item.id];
      if (replacement) {
        const payments = {
          '10': estimateInstallment(replacement.price, 0.1131),
          '12': estimateInstallment(replacement.price, 0.0962),
          '18': estimateInstallment(replacement.price, 0.0669),
          '24': estimateInstallment(replacement.price, 0.0546),
        };
        return {
          key: `cat-${item.id}`,
          category: replacement.category,
          name: replacement.name,
          note: replacement.note,
          variants: [
            {
              color: replacement.color,
              pix: replacement.price,
              payments,
            },
          ],
          priceFrom: replacement.price,
          priceTo: replacement.price,
          featured: replacement.featured,
          hasInstallments: true,
          imageUrl: replacement.imageUrl,
        };
      }
      const promo = CATALOG_PROMOTIONS[item.id];
      if (promo) {
        const promoPayments = {
          '10': estimateInstallment(promo.promoPrice, 0.1131),
          '12': estimateInstallment(promo.promoPrice, 0.0962),
          '18': estimateInstallment(promo.promoPrice, 0.0669),
          '24': estimateInstallment(promo.promoPrice, 0.0546),
        };
        return {
          key: `cat-${item.id}`,
          category: item.category,
          name: item.name,
          note: promo.note ?? item.note,
          variants: item.variants.map((v) => ({
            ...v,
            pix: promo.promoPrice,
            payments: promoPayments,
          })),
          priceFrom: promo.promoPrice,
          priceTo: promo.promoPrice,
          featured: promo.featured,
          hasInstallments: true,
          imageUrl: getCatalogProductImage(item.name),
          originalPrice: promo.originalPrice,
        };
      }
      return {
        key: `cat-${item.id}`,
        category: item.category,
        name: item.name,
        note: item.note,
        variants: item.variants,
        priceFrom: item.priceFrom,
        priceTo: item.priceTo,
        featured: item.featured,
        hasInstallments: true,
        imageUrl: getCatalogProductImage(item.name),
      };
    });

    return [...customItems, ...catalogItems];
  }, [site.devices]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: allProducts.length,
      'iPhone Lacrado': 0,
      'iPhone Seminovo': 0,
      'iPhone Vitrine': 0,
      'iPhone CPO': 0,
    };
    for (const item of allProducts) {
      if (item.category in counts) {
        counts[item.category as IphoneCatalogCategory] += 1;
      }
    }
    return counts;
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    const list = allProducts.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [
          item.name,
          item.category,
          item.note,
          ...item.variants.map((v) => v.color),
        ].join(' '),
      );
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.priceFrom - b.priceFrom);
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => b.priceFrom - a.priceFrom);
    } else if (sortBy === 'name_asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    } else {
      sorted.sort((a, b) => b.featured - a.featured || a.priceFrom - b.priceFrom);
    }
    return sorted;
  }, [allProducts, categoryFilter, searchQuery, sortBy]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [categoryFilter, searchQuery, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  );

  const hasMore = visibleCount < filteredProducts.length;

  const generalWaUrl = buildWhatsappUrl(
    site.whatsapp,
    `Olá! Vi o site da ${site.name} e gostaria de saber mais sobre os iPhones disponíveis.`,
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getPublicSiteShareUrl(site.slug));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="min-h-screen bg-[#070706] text-zinc-100">
      {isPreview && onClosePreview && (
        <div className="bg-[#11100E] text-white border-b border-[#26231C]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClosePreview}
              className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar ao painel
            </button>
            <span className="hidden sm:inline text-xs text-zinc-400 truncate">
              Prévia da vitrine · /{site.slug}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#052310] bg-[#EAD69F] rounded-md hover:bg-[#DFC682] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link copiado' : 'Copiar link'}
            </button>
          </div>
        </div>
      )}

      {!isPreview && isAdminAuthenticated && onOpenAdmin && (
        <div className="bg-[#11100E] text-white border-b border-[#26231C]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 min-h-11 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAD69F]">
                <LayoutDashboard className="w-3.5 h-3.5" />
                Modo administrador · /{site.slug}
              </span>
              <span className="hidden sm:inline text-zinc-700">|</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'overview', label: 'Visão geral' },
                    { id: 'orders', label: 'Pedidos' },
                    { id: 'sites', label: 'Meus sites' },
                    { id: 'payments', label: 'Financeiro' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenAdmin(item.id)}
                    className="px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white bg-[#1A1814] hover:bg-[#25221B] border border-[#2C2820] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#052310] bg-[#EAD69F] rounded-md hover:bg-[#DFC682] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link copiado' : 'Copiar link'}
            </button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#070706]/95 backdrop-blur border-b border-[#23201A]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#inicio"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {site.name}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <a
              href="#aparelhos"
              className="hover:text-[#EAD69F] transition-colors whitespace-nowrap shrink-0"
            >
              Catálogo
            </a>
            <a
              href="#sobre"
              className="hover:text-[#EAD69F] transition-colors whitespace-nowrap shrink-0"
            >
              Diferenciais
            </a>
            <a
              href="#contato"
              className="hover:text-[#EAD69F] transition-colors whitespace-nowrap shrink-0"
            >
              Contato
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {!isPreview && (
              <a
                href="/admin"
                onClick={(e) => {
                  if (onOpenAdmin) {
                    e.preventDefault();
                    onOpenAdmin('overview');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-[#141310] border border-[#2C2820] hover:border-[#EAD69F]/70 hover:text-[#EAD69F] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Painel Admin</span>
                <span className="sm:hidden">Painel</span>
              </a>
            )}
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#052310] bg-[#22D366] hover:bg-[#1EC15D] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section id="inicio" className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#D8C28B] mb-3">
              {site.slug === 'nexusprime' || site.slug === 'bielcell-oficial' ? (
                site.category
              ) : (
                <>
                  {site.category} · {site.neighborhood ? `${site.neighborhood}, ` : ''}
                  {site.city}
                </>
              )}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] [text-wrap:balance] mb-4">
              Especialistas em Apple (iOS).
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-zinc-400 max-w-lg mb-7">
              {site.description}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#aparelhos"
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#090907] bg-[#EAD69F] hover:bg-[#DFC682] rounded-xl transition-colors whitespace-nowrap"
              >
                Ver catálogo
              </a>
              <a
                href={generalWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-zinc-200 border border-[#353026] hover:border-[#6B5A37] rounded-xl transition-colors whitespace-nowrap"
              >
                Solicitar orçamento
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            {site.slug === 'nexusprime' ? (
              <SalesReferenceCollage storeName={site.name} />
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#2C2820] bg-[#141411] aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]">
                <ImageWithFallback
                  src={
                    site.slug.includes('bielcell')
                      ? '/assets/aistudio/AISelect_20261222_162708_Instagram_f208d6dc.jpg'
                      : site.coverImage || ASSET_IMAGES.electronicsHero
                  }
                  alt={`Vitrine de ${site.name}`}
                  className="w-full h-full object-cover"
                  fallbackLabel={site.name}
                />
              </div>
            )}
          </div>
        </div>

        {/* 4-column commitment strip */}
        <div
          id="sobre"
          className="mt-10 pt-8 border-t border-[#23201A] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
        >
          <div>
            <p className="font-display text-sm font-semibold text-[#EAD69F] mb-1">
              Linha completa iOS
            </p>
            <p className="text-xs leading-relaxed text-zinc-400">
              iPhones lacrados, vitrine, seminovos e CPO com cores e capacidades variadas.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#EAD69F] mb-1">
              Procedência e garantia
            </p>
            <p className="text-xs leading-relaxed text-zinc-400">
              Aparelhos lacrados com garantia de fábrica e seminovos revisados.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#EAD69F] mb-1">
              Pix ou até 24x
            </p>
            <p className="text-xs leading-relaxed text-zinc-400">
              Valores transparentes à vista no Pix e simulação de parcelas em cada aparelho.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#EAD69F] mb-1">
              Atendimento local
            </p>
            <p className="text-xs leading-relaxed text-zinc-400">
              {site.slug === 'nexusprime' ? (
                <>
                  <span className="block font-medium text-zinc-200">
                    Retirada na loja · Fashion Mall
                  </span>
                  <span className="block">
                    4,2 <span className="text-[#EAD69F]">★★★★★</span> · Shopping center
                  </span>
                  <span className="block">Aberto · Fecha 22:00</span>
                  <span className="block mt-0.5">
                    Ou entrega rápida em Campo Grande/MS e região.
                  </span>
                </>
              ) : (
                <>
                  <span className="block font-medium text-zinc-200">
                    Retirada na loja{site.address ? ` · ${site.address}` : ''}
                  </span>
                  <span className="block">
                    4,9 <span className="text-[#EAD69F]">★★★★★</span> · Loja especializada Apple
                  </span>
                  {site.hours && <span className="block">{site.hours}</span>}
                  <span className="block mt-0.5">
                    Ou entrega rápida em {site.city} e região.
                  </span>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Catalog Section (strictly 2 columns as requested) */}
      <section
        id="aparelhos"
        className="bg-[#070706] border-y border-[#23201A] py-10 sm:py-14"
      >
        <div className="max-w-5xl mx-auto px-2.5 sm:px-6">
          {/* Header row */}
          <div className="px-1.5 sm:px-0 flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1">
                Catálogo de iPhones
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400">
                Selecione a cor desejada para ver o valor atualizado no Pix e nas parcelas.
                {IPHONE_CATALOG_UPDATED && (
                  <span className="text-zinc-500"> · Tabela ref. {IPHONE_CATALOG_UPDATED}</span>
                )}
              </p>
            </div>
            <p className="text-xs font-medium text-[#D8C28B] tabular-nums whitespace-nowrap shrink-0">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'modelo encontrado' : 'modelos encontrados'}
            </p>
          </div>

          {/* Search + Sort bar */}
          <div className="px-1.5 sm:px-0 flex flex-col sm:flex-row gap-2.5 sm:gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar modelo, capacidade (GB) ou cor..."
                aria-label="Buscar aparelhos no catálogo"
                className="w-full h-11 pl-10 pr-10 text-sm text-white placeholder:text-zinc-500 bg-[#12110F] border border-[#2C2820] rounded-xl focus:outline-none focus:border-[#7A663B] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative sm:w-52 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Ordenar catálogo"
                className="w-full h-11 appearance-none pl-3.5 pr-9 text-sm font-medium text-zinc-200 bg-[#12110F] border border-[#2C2820] rounded-xl focus:outline-none focus:border-[#7A663B] cursor-pointer"
              >
                <option value="featured" className="bg-[#12110F]">
                  Ordenar: Destaques
                </option>
                <option value="price_asc" className="bg-[#12110F]">
                  Menor preço (Pix)
                </option>
                <option value="price_desc" className="bg-[#12110F]">
                  Maior preço (Pix)
                </option>
                <option value="name_asc" className="bg-[#12110F]">
                  Modelo (A–Z)
                </option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-zinc-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="px-1.5 sm:px-0 flex items-center gap-2 overflow-x-auto pb-2 mb-6">
            {(
              [
                { id: 'all' as const, label: 'Todos' },
                ...IPHONE_CATALOG_CATEGORIES.map((cat) => ({ id: cat, label: cat })),
              ] as const
            ).map((tab) => {
              const isActive = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#201B11] border-[#7A663B] text-[#EAD69F]'
                      : 'bg-[#11100E] border-[#2C2820] text-zinc-400 hover:border-[#4A4130] hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`tabular-nums ${
                      isActive ? 'text-[#C8B27A]' : 'text-zinc-500'
                    }`}
                  >
                    {categoryCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 2-by-2 Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mx-1.5 sm:mx-0 bg-[#10100E] border border-[#2C2820] rounded-2xl p-10 sm:p-12 text-center">
              <p className="text-sm font-medium text-white mb-1">
                Nenhum iPhone encontrado para esse filtro
              </p>
              <p className="text-xs text-zinc-400 mb-4">
                Limpe a busca ou altere a categoria para ver todos os modelos disponíveis.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-[#090907] bg-[#EAD69F] rounded-lg hover:bg-[#DFC682] cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
                {displayedProducts.map((product) => (
                  <CatalogCard
                    key={product.key}
                    product={product}
                    onBuy={(selection) => setCheckoutProduct(selection)}
                  />
                ))}
              </div>

              <div className="mt-9 flex flex-col items-center gap-3">
                <p className="text-xs text-zinc-400 tabular-nums">
                  Exibindo {displayedProducts.length} de {filteredProducts.length} aparelhos
                </p>
                {hasMore && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-6 py-2.5 text-sm font-semibold text-[#EAD69F] bg-[#141310] border border-[#5C4B2A] rounded-xl hover:bg-[#1E1A11] transition-colors cursor-pointer"
                  >
                    Mostrar mais produtos
                  </button>
                )}
              </div>
            </>
          )}

          {/* Reference disclaimer */}
          <p className="px-2 mt-9 pt-6 border-t border-[#23201A] text-xs leading-relaxed text-zinc-500 text-center max-w-3xl mx-auto">
            Preços de referência sujeitos a alteração sem aviso prévio. Imagens ilustrativas.
            Aparelhos seminovos, CPO e de vitrine possuem condições próprias — confirme saúde da
            bateria, itens inclusos e garantia pelo WhatsApp antes de fechar pedido.
          </p>
        </div>
      </section>

      {/* Contact / Footer */}
      <footer id="contato" className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#23201A]">
          <div>
            <p className="font-display text-base font-bold text-white mb-2">{site.name}</p>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {site.slug === 'nexusprime' || site.slug === 'bielcell-oficial'
                ? 'Loja especializada em smartphones Apple (iOS).'
                : `Loja especializada em smartphones Apple (iOS) em ${site.city}.`}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#D8C28B] mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Endereço e horário
            </p>
            <p className="text-sm text-zinc-200">{displayAddress}</p>
            {site.hours && <p className="text-sm text-zinc-500 mt-1">{site.hours}</p>}
          </div>
          <div>
            <p className="text-xs font-medium text-[#D8C28B] mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Atendimento direto
            </p>
            <p className="text-sm text-zinc-200 mb-3">
              {site.slug.includes('bielcell') ? (
                <a
                  href="https://instagram.com/bielcell.oficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#EAD69F] hover:text-white transition-colors underline underline-offset-4"
                >
                  <svg
                    className="w-4 h-4 text-[#EAD69F]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  @bielcell.oficial
                </a>
              ) : site.slug === 'nexusprime' ? (
                <a
                  href="https://instagram.com/nexusprime.imports"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#EAD69F] hover:text-white transition-colors underline underline-offset-4"
                >
                  <svg
                    className="w-4 h-4 text-[#EAD69F]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  @nexusprime.imports
                </a>
              ) : (
                <span className="font-mono tabular-nums">{site.whatsapp}</span>
              )}
            </p>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#22D366] hover:text-[#4ADE80] underline underline-offset-4"
            >
              Chamar no WhatsApp
            </a>
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
          <span>
            © {new Date().getFullYear()} {site.name}. Todos os direitos reservados.
          </span>
          <div className="flex items-center gap-3">
            <span>Vitrine gerenciada com VitrineGestor</span>
            <a
              href="/admin"
              onClick={(e) => {
                if (onOpenAdmin) {
                  e.preventDefault();
                  onOpenAdmin('overview');
                }
              }}
              className="text-zinc-500 hover:text-zinc-300 underline underline-offset-4 transition-colors"
            >
              Painel
            </a>
          </div>
        </div>
      </footer>

      {checkoutProduct && (
        <CheckoutModal
          store={site}
          product={checkoutProduct}
          checkoutConfig={checkoutConfig}
          onClose={() => setCheckoutProduct(null)}
        />
      )}
    </div>
  );
}
