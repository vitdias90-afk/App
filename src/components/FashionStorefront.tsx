import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CLOTHING_SIZES,
  ClothingSize,
  FASHION_CATALOG,
  FASHION_CATEGORIES,
  FASHION_SIZE_GUIDE,
  FashionCatalogItem,
  FashionCategory,
} from '../data/fashionCatalog';
import { fetchStoreCheckout } from '../lib/firestoreService';
import { buildWhatsappUrl, formatCurrency, getPublicSiteShareUrl } from '../lib/formatters';
import { AdminSection, PublicSiteRecord, StoreCheckoutRecord } from '../types';
import { CheckoutModal, CheckoutProductSelection } from './CheckoutModal';
import { ImageWithFallback } from './ImageWithFallback';

interface FashionStorefrontProps {
  site: PublicSiteRecord;
  isPreview?: boolean;
  onClosePreview?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenAdmin?: (section?: AdminSection) => void;
}

type CategoryFilter = 'all' | FashionCategory;
type SortOption = 'featured' | 'price_asc' | 'price_desc';

interface BagItem {
  key: string;
  product: FashionCatalogItem;
  size: ClothingSize;
  colorName: string;
  quantity: number;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function buildInstallmentMap(cardPrice: number): Record<'10' | '12' | '18' | '24', number> {
  return {
    '10': Number((cardPrice / 10).toFixed(2)),
    '12': Number(((cardPrice * 1.04) / 12).toFixed(2)),
    '18': Number(((cardPrice * 1.1) / 18).toFixed(2)),
    '24': Number(((cardPrice * 1.16) / 24).toFixed(2)),
  };
}

interface FashionCardProps {
  item: FashionCatalogItem;
  onBuyNow: (item: FashionCatalogItem, size: ClothingSize, colorName: string) => void;
  onAddToBag: (item: FashionCatalogItem, size: ClothingSize, colorName: string) => void;
}

function FashionProductCard({ item, onBuyNow, onAddToBag }: FashionCardProps) {
  const [selectedSize, setSelectedSize] = useState<ClothingSize>('M');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const activeColor = item.colors[selectedColorIdx] ?? item.colors[0];
  const parcelValue = item.cardPrice / 10;

  const handleAdd = () => {
    onAddToBag(item, selectedSize, activeColor.name);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group bg-white border border-[#EAE6DF] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4CEC3]">
      <div className="relative aspect-[3/4] w-full bg-[#F5F2EC] overflow-hidden">
        <ImageWithFallback
          src={item.imageUrl}
          alt={`${item.name} — ${activeColor.name}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel={item.name}
        />
        {(item.originalPrice || item.isNew) && (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-[#232323] border border-[#EAE6DF] rounded">
            {item.originalPrice
              ? `-${Math.round((1 - item.cardPrice / item.originalPrice) * 100)}% OFF`
              : 'Novidade'}
          </div>
        )}
      </div>

      <div className="p-3.5 sm:p-5 flex-1 flex flex-col">
        <p className="text-[11px] uppercase tracking-[0.06em] text-[#78716C] mb-1 truncate">
          {item.category} · P ao GG
        </p>

        <h3 className="font-[family-name:var(--font-fashion-display)] text-[15px] sm:text-[17px] font-semibold text-[#1C1917] leading-snug mb-1.5 line-clamp-2">
          {item.name}
        </h3>

        <p className="text-xs text-[#6B655E] line-clamp-2 mb-3 hidden sm:block">
          {item.subtitle}
        </p>

        {/* Pricing */}
        <div className="mb-3.5">
          {item.originalPrice && (
            <span className="block text-xs text-[#8C857B] line-through tabular-nums">
              {formatCurrency(item.originalPrice)}
            </span>
          )}
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-lg sm:text-xl font-bold text-[#1C1917] tabular-nums">
              {formatCurrency(item.pixPrice)}
            </span>
            <span className="text-xs font-medium text-[#B81D57]">no Pix</span>
          </div>
          <p className="text-[11.5px] text-[#6B655E] tabular-nums mt-0.5">
            ou {formatCurrency(item.cardPrice)} em até 10x de {formatCurrency(parcelValue)} sem juros
          </p>
        </div>

        {/* Color Swatches */}
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] text-[#6B655E]">
              Cor: <strong className="font-medium text-[#1C1917]">{activeColor.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            {item.colors.map((color, idx) => {
              const active = idx === selectedColorIdx;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Cor ${color.name}`}
                  title={color.name}
                  className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'ring-2 ring-[#1C1917] ring-offset-2 border-[#1C1917] scale-105'
                      : 'border-[#D4CEC3] hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Size Selector: P, M, G, GG */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-[#6B655E]">
              Tamanho: <strong className="text-[#1C1917]">{selectedSize}</strong>
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={`Tamanho de ${item.name}`}>
            {CLOTHING_SIZES.map((size) => {
              const active = selectedSize === size;
              const available = item.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedSize(size)}
                  aria-checked={active}
                  role="radio"
                  className={`h-9 sm:h-10 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-white text-[#1C1917] border-[#DED8CE] hover:border-[#1C1917]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onBuyNow(item, selectedSize, activeColor.name)}
            className="h-10 px-3 text-xs sm:text-sm font-semibold text-white bg-[#D61F69] hover:bg-[#B81657] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className={`h-10 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
              justAdded
                ? 'bg-[#1C1917] text-white border-[#1C1917]'
                : 'bg-[#FAF8F5] text-[#1C1917] border-[#DED8CE] hover:border-[#1C1917]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Na sacola
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Adicionar
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function FashionStorefront({
  site,
  isPreview = false,
  onClosePreview,
  isAdminAuthenticated = false,
  onOpenAdmin,
}: FashionStorefrontProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sizeFilter, setSizeFilter] = useState<'all' | ClothingSize>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [copied, setCopied] = useState(false);

  const [checkoutConfig, setCheckoutConfig] = useState<StoreCheckoutRecord | null>(null);
  const [checkoutProduct, setCheckoutProduct] = useState<CheckoutProductSelection | null>(null);

  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchStoreCheckout(site.slug).then(async (config) => {
      if (!active) return;
      if (!config && site.slug.toLowerCase() === 'doceflorloja') {
        const legacy = await fetchStoreCheckout('lojananna');
        if (active) setCheckoutConfig(legacy);
        return;
      }
      setCheckoutConfig(config);
    });
    return () => {
      active = false;
    };
  }, [site.slug]);

  useEffect(() => {
    if (typeof document === 'undefined' || isPreview) return;
    const prevTitle = document.title;
    const fashionTitle = `${site.name} — Moda Feminina P ao GG`;
    const fashionDesc =
      'Moda feminina com vestidos, conjuntos e macaquinhos nos tamanhos P, M, G e GG. Desconto no Pix e envio rápido para todo o Brasil.';
    document.title = fashionTitle;

    const upsertMeta = (attr: 'name' | 'property', key: string, value: string) => {
      const el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) return () => {};
      const previous = el.content;
      el.content = value;
      return () => {
        el.content = previous;
      };
    };

    const shareUrl = getPublicSiteShareUrl(site.slug);
    const fashionImageUrl = 'https://doceflorloja.vercel.app/og-nanna-loja.jpg';
    const canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    const prevCanonical = canonicalEl?.href ?? '';
    if (canonicalEl) canonicalEl.href = shareUrl;

    const cleanups = [
      upsertMeta('name', 'description', fashionDesc),
      upsertMeta('property', 'og:site_name', site.name),
      upsertMeta('property', 'og:url', shareUrl),
      upsertMeta('property', 'og:title', fashionTitle),
      upsertMeta('property', 'og:description', fashionDesc),
      upsertMeta('property', 'og:image', fashionImageUrl),
      upsertMeta(
        'property',
        'og:image:alt',
        `Fachada da loja ${site.name} — Roupas Femininas`,
      ),
      upsertMeta('name', 'twitter:title', fashionTitle),
      upsertMeta('name', 'twitter:description', fashionDesc),
      upsertMeta('name', 'twitter:image', fashionImageUrl),
    ];

    return () => {
      document.title = prevTitle;
      if (canonicalEl && prevCanonical) canonicalEl.href = prevCanonical;
      for (const cleanup of cleanups) cleanup();
    };
  }, [isPreview, site.name, site.slug]);

  const filteredItems = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    const list = FASHION_CATALOG.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (sizeFilter !== 'all' && !item.sizes.includes(sizeFilter)) return false;
      if (!q) return true;
      const haystack = normalizeText(
        `${item.name} ${item.category} ${item.subtitle} ${item.fabric} ${item.colors.map((c) => c.name).join(' ')}`,
      );
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.pixPrice - b.pixPrice);
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => b.pixPrice - a.pixPrice);
    } else {
      sorted.sort((a, b) => b.featuredScore - a.featuredScore);
    }
    return sorted;
  }, [categoryFilter, sizeFilter, searchQuery, sortBy]);

  const totalBagCount = bagItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalBagPix = bagItems.reduce(
    (sum, entry) => sum + entry.product.pixPrice * entry.quantity,
    0,
  );
  const totalBagCard = bagItems.reduce(
    (sum, entry) => sum + entry.product.cardPrice * entry.quantity,
    0,
  );

  const generalWaUrl = buildWhatsappUrl(
    site.whatsapp || '21997857815',
    `Olá, ${site.name}! Vi a coleção feminina na vitrine e gostaria de atendimento.`,
  );

  const handleBuyNow = (item: FashionCatalogItem, size: ClothingSize, colorName: string) => {
    setCheckoutProduct({
      name: item.name,
      category: item.category,
      color: `Tam. ${size} · ${colorName}`,
      variantLabel: 'Tamanho e cor',
      imageUrl: item.imageUrl,
      pix: item.pixPrice,
      payments: buildInstallmentMap(item.cardPrice),
      hasInstallments: true,
    });
  };

  const handleAddToBag = (item: FashionCatalogItem, size: ClothingSize, colorName: string) => {
    const key = `${item.id}_${size}_${colorName}`;
    setBagItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + 1 } : entry,
        );
      }
      return [...prev, { key, product: item, size, colorName, quantity: 1 }];
    });
  };

  const updateBagQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleCheckoutFromBag = () => {
    if (bagItems.length === 0) return;
    if (bagItems.length === 1 && bagItems[0].quantity === 1) {
      const only = bagItems[0];
      setBagOpen(false);
      handleBuyNow(only.product, only.size, only.colorName);
      return;
    }

    const summaryNames = bagItems
      .map((entry) => `${entry.quantity}x ${entry.product.name} (${entry.size})`)
      .join(' + ');
    const sizeTags = bagItems
      .map((entry) => `${entry.size} (${entry.colorName})`)
      .join(', ');

    setBagOpen(false);
    setCheckoutProduct({
      name: summaryNames.slice(0, 115),
      category: 'Moda Feminina',
      color: sizeTags.slice(0, 58),
      variantLabel: 'Tamanhos e cores',
      imageUrl: bagItems[0].product.imageUrl,
      pix: Number(totalBagPix.toFixed(2)),
      payments: buildInstallmentMap(Number(totalBagCard.toFixed(2))),
      hasInstallments: true,
    });
  };

  const bagWhatsappUrl = useMemo(() => {
    const lines = [
      `Olá, ${site.name}! Gostaria de finalizar minha sacola:`,
      ...bagItems.map(
        (entry) =>
          `• ${entry.quantity}x ${entry.product.name} — Tam. ${entry.size} (${entry.colorName}) — ${formatCurrency(entry.product.pixPrice * entry.quantity)} no Pix`,
      ),
      `• Total no Pix: ${formatCurrency(totalBagPix)}`,
      `• Ou no cartão: ${formatCurrency(totalBagCard)}`,
    ];
    return buildWhatsappUrl(site.whatsapp || '21997857815', lines.join('\n'));
  }, [bagItems, site.name, site.whatsapp, totalBagCard, totalBagPix]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getPublicSiteShareUrl(site.slug));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const scrollToCatalogWithCategory = (category: CategoryFilter) => {
    setCategoryFilter(category);
    const el = document.getElementById('catalogo');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      {isPreview && onClosePreview && (
        <div className="bg-[#1C1917] text-white border-b border-stone-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClosePreview}
              className="inline-flex items-center gap-2 text-xs font-medium text-stone-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar ao painel
            </button>
            <span className="hidden sm:inline text-xs text-stone-400 truncate">
              Prévia da vitrine · /{site.slug}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#D61F69] rounded-md hover:bg-[#B81657] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link copiado' : 'Copiar link'}
            </button>
          </div>
        </div>
      )}

      {!isPreview && isAdminAuthenticated && onOpenAdmin && (
        <div className="bg-[#1C1917] text-white border-b border-stone-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-11 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300">
                <LayoutDashboard className="w-3.5 h-3.5" />
                Modo administrador ·{' '}
                <a
                  href={getPublicSiteShareUrl(site.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-white"
                >
                  {getPublicSiteShareUrl(site.slug).replace(/^https?:\/\//, '')}
                </a>
              </span>
              <span className="hidden sm:inline text-stone-700">|</span>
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
                    className="px-2.5 py-1 text-xs font-medium text-stone-300 hover:text-white bg-stone-800 hover:bg-stone-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#D61F69] rounded-md hover:bg-[#B81657] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link copiado' : 'Copiar link'}
            </button>
          </div>
        </div>
      )}

      {/* Slim promo ribbon inspired by Jabock Moda */}
      <div className="bg-[#1C1917] text-stone-100 text-[11px] sm:text-xs py-2 px-4 text-center">
        Coleção Feminina P, M, G e GG · Desconto especial no Pix e envio rápido para todo o Brasil
      </div>

      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#EAE6DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#catalogo"
            onClick={(e) => {
              e.preventDefault();
              scrollToCatalogWithCategory('all');
            }}
            className="font-[family-name:var(--font-fashion-serif)] text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            {site.name}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]">
            <button
              type="button"
              onClick={() => scrollToCatalogWithCategory('Vestidos')}
              className="hover:text-[#D61F69] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Vestidos
            </button>
            <button
              type="button"
              onClick={() => scrollToCatalogWithCategory('Conjuntos')}
              className="hover:text-[#D61F69] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Conjuntos
            </button>
            <button
              type="button"
              onClick={() => scrollToCatalogWithCategory('Macaquinhos')}
              className="hover:text-[#D61F69] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Macaquinhos
            </button>
            <a
              href="#medidas"
              className="hover:text-[#D61F69] transition-colors whitespace-nowrap shrink-0"
            >
              Medidas
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#332E2B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Sacola
            <span className="tabular-nums">({totalBagCount})</span>
          </button>
        </div>
      </header>

      {/* Compact Boutique Header + Immediate Catalog Entry */}
      <section className="bg-white border-b border-[#EAE6DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#B81D57] mb-2">
                Moda Feminina · Grade P · M · G · GG
              </p>
              <h1 className="font-[family-name:var(--font-fashion-serif)] text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#1C1917] leading-[1.12] [text-wrap:balance] mb-3">
                Vestidos, conjuntos e looks que vestem do P ao GG.
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#57534E] max-w-xl mb-5">
                Escolha sua modelagem favorita, selecione o tamanho ideal (P, M, G ou GG) e finalize
                com desconto no Pix ou em até 10x sem juros no cartão.
              </p>

              {/* Inline search right in the initial viewport */}
              <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8C857B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Olá, o que você procura? Vestido, conjunto..."
                    aria-label="Buscar roupas femininas"
                    className="w-full h-11 pl-10 pr-9 text-sm text-[#1C1917] placeholder:text-[#8C857B] bg-[#FAF8F5] border border-[#DED8CE] rounded-lg focus:outline-none focus:border-[#1C1917] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpar busca"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C857B] hover:text-[#1C1917] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <a
                  href="#catalogo"
                  className="h-11 px-5 inline-flex items-center justify-center text-sm font-semibold text-white bg-[#D61F69] hover:bg-[#B81657] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Ver coleção
                </a>
              </div>
            </div>

            {/* Storefront facade + 2 lookbook pieces */}
            <div className="lg:col-span-5 grid grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
              <div className="col-span-7 relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F5F2EC] border border-[#EAE6DF]">
                <ImageWithFallback
                  src="/assets/aistudio/AISelect_20261222_143507_Instagram_fb979317.jpg"
                  alt={`Fachada da loja ${site.name}`}
                  className="w-full h-full object-cover"
                  fallbackLabel={site.name}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3">
                  <p className="text-[11px] font-semibold text-white truncate">
                    {site.name} · Loja física
                  </p>
                  <p className="text-[10px] text-stone-200 truncate">
                    {site.address || 'Roupas e Acessórios'}
                  </p>
                </div>
              </div>

              <div className="col-span-5 grid grid-rows-2 gap-2.5 sm:gap-3">
                {FASHION_CATALOG.slice(0, 2).map((preview) => (
                  <button
                    key={preview.id}
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('catalogo');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group relative rounded-xl overflow-hidden bg-[#F5F2EC] border border-[#EAE6DF] cursor-pointer text-left"
                  >
                    <ImageWithFallback
                      src={preview.imageUrl}
                      alt={preview.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={preview.name}
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2">
                      <p className="text-[10px] font-medium text-white truncate">{preview.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid Right on Initial Screen */}
      <main id="catalogo" className="max-w-6xl mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-[family-name:var(--font-fashion-serif)] text-2xl sm:text-3xl font-bold text-[#1C1917] mb-1">
              Catálogo feminino
            </h2>
            <p className="text-xs sm:text-sm text-[#6B655E]">
              Selecione a cor e o tamanho (P, M, G ou GG) diretamente em cada peça.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 p-1 bg-white border border-[#EAE6DF] rounded-lg">
              {(['all', ...CLOTHING_SIZES] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeFilter(sz)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    sizeFilter === sz
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {sz === 'all' ? 'Todos tam.' : sz}
                </button>
              ))}
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Ordenar peças"
                className="h-10 appearance-none pl-3.5 pr-9 text-xs sm:text-sm font-medium text-[#1C1917] bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C1917] cursor-pointer"
              >
                <option value="featured">Ordenar: Destaques</option>
                <option value="price_asc">Menor preço</option>
                <option value="price_desc">Maior preço</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-[#78716C] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {(
            [
              { id: 'all' as const, label: 'Todas as peças' },
              ...FASHION_CATEGORIES.map((cat) => ({ id: cat, label: cat })),
            ] as const
          ).map((tab) => {
            const active = categoryFilter === tab.id;
            const count =
              tab.id === 'all'
                ? FASHION_CATALOG.length
                : FASHION_CATALOG.filter((item) => item.category === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#57534E] border-[#EAE6DF] hover:border-[#1C1917] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
                <span className={`tabular-nums text-xs ${active ? 'text-stone-300' : 'text-[#8C857B]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white border border-[#EAE6DF] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#1C1917] mb-1">
              Nenhuma peça encontrada com esse filtro
            </p>
            <p className="text-xs text-[#6B655E] mb-4">
              Limpe a busca ou troque a categoria para ver todos os looks disponíveis.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setSizeFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#D61F69] rounded-lg hover:bg-[#B81657] cursor-pointer"
            >
              Mostrar todas as peças
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7">
            {filteredItems.map((item) => (
              <FashionProductCard
                key={item.id}
                item={item}
                onBuyNow={handleBuyNow}
                onAddToBag={handleAddToBag}
              />
            ))}
          </div>
        )}
      </main>

      {/* Size Guide & Store Commitments */}
      <section id="medidas" className="bg-white border-y border-[#EAE6DF] py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[#B81D57] mb-2">
              <Ruler className="w-3.5 h-3.5" />
              Tabela de medidas
            </p>
            <h2 className="font-[family-name:var(--font-fashion-serif)] text-2xl font-bold text-[#1C1917] mb-2">
              Escolha seu tamanho com segurança
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed mb-5">
              Todas as peças da {site.name} seguem modelagem brasileira do P ao GG. Em caso de
              dúvida entre dois tamanhos, chame nossa equipe no WhatsApp.
            </p>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1C1917] hover:bg-[#332E2B] rounded-lg transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Tirar dúvida de tamanho no WhatsApp
            </a>
          </div>

          <div className="lg:col-span-7 overflow-x-auto border border-[#EAE6DF] rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#EAE6DF] text-[11px] uppercase tracking-[0.06em] text-[#6B655E]">
                  <th className="py-3 px-4 font-semibold">Tamanho</th>
                  <th className="py-3 px-4 font-semibold">Numeração</th>
                  <th className="py-3 px-4 font-semibold">Busto</th>
                  <th className="py-3 px-4 font-semibold">Cintura</th>
                  <th className="py-3 px-4 font-semibold">Quadril</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DF] text-xs sm:text-sm text-[#1C1917] tabular-nums">
                {FASHION_SIZE_GUIDE.map((row) => (
                  <tr key={row.size} className="hover:bg-[#FAF8F5]/70">
                    <td className="py-3 px-4 font-bold text-[#B81D57]">{row.size}</td>
                    <td className="py-3 px-4 text-[#57534E]">{row.numeric}</td>
                    <td className="py-3 px-4">{row.bust}</td>
                    <td className="py-3 px-4">{row.waist}</td>
                    <td className="py-3 px-4">{row.hip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#EAE6DF]">
          <div>
            <p className="font-[family-name:var(--font-fashion-serif)] text-lg font-bold text-[#1C1917] mb-2">
              {site.name}
            </p>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Moda feminina com vestidos, conjuntos e macaquinhos do P ao GG.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#78716C] mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Atendimento e envio
            </p>
            <p className="text-sm text-[#1C1917]">
              Avenida Rosa Montezano de Oliveira, 514 | Novo Jockey
            </p>
            {site.hours && <p className="text-xs text-[#6B655E] mt-1">{site.hours}</p>}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#78716C] mb-2">
              Fale com a loja
            </p>
            <div className="space-y-2">
              <a
                href={generalWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-4"
              >
                <MessageCircle className="w-4 h-4" />
                Atendimento pelo WhatsApp
              </a>
              <div>
                <a
                  href="https://instagram.com/doceflorloja"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#C13584] hover:text-[#833AB4] underline underline-offset-4"
                >
                  <svg
                    className="w-4 h-4"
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
                  @doceflorloja
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#78716C]">
          <span>
            © {new Date().getFullYear()} {site.name}. Todos os direitos reservados.
          </span>
          <a
            href="/admin"
            onClick={(e) => {
              if (onOpenAdmin) {
                e.preventDefault();
                onOpenAdmin('overview');
              }
            }}
            className="text-[#78716C] hover:text-[#1C1917] underline underline-offset-4 transition-colors"
          >
            Painel
          </a>
        </div>
      </footer>

      {/* Shopping Bag Drawer */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Sacola de compras"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#EAE6DF]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#EAE6DF] flex items-center justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-fashion-serif)] text-lg font-bold text-[#1C1917]">
                  Sua sacola
                </h2>
                <p className="text-xs text-[#6B655E] tabular-nums">
                  {totalBagCount} {totalBagCount === 1 ? 'peça selecionada' : 'peças selecionadas'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Fechar sacola"
                className="p-2 text-[#6B655E] hover:text-[#1C1917] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {bagItems.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-8 h-8 text-[#D4CEC3] mx-auto mb-3" />
                  <p className="text-sm font-medium text-[#1C1917] mb-1">Sua sacola está vazia</p>
                  <p className="text-xs text-[#6B655E]">
                    Escolha um modelo e selecione o tamanho P, M, G ou GG para adicionar.
                  </p>
                </div>
              ) : (
                bagItems.map((entry) => (
                  <div
                    key={entry.key}
                    className="flex gap-3 p-3 rounded-xl border border-[#EAE6DF] bg-[#FAF8F5]"
                  >
                    <div className="w-16 h-20 rounded-lg overflow-hidden bg-white shrink-0">
                      <ImageWithFallback
                        src={entry.product.imageUrl}
                        alt={entry.product.name}
                        className="w-full h-full object-cover"
                        fallbackLabel={entry.product.name}
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#1C1917] truncate">
                          {entry.product.name}
                        </p>
                        <p className="text-[11px] text-[#6B655E]">
                          Tam. <strong className="text-[#1C1917]">{entry.size}</strong> · {entry.colorName}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="inline-flex items-center border border-[#DED8CE] rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(entry.key, -1)}
                            aria-label="Diminuir quantidade"
                            className="p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-semibold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(entry.key, 1)}
                            aria-label="Aumentar quantidade"
                            className="p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#1C1917] tabular-nums">
                            {formatCurrency(entry.product.pixPrice * entry.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(entry.key, -entry.quantity)}
                            aria-label="Remover peça"
                            className="text-[#8C857B] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {bagItems.length > 0 && (
              <div className="p-5 border-t border-[#EAE6DF] bg-white space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#57534E]">Total no Pix</span>
                  <span className="text-lg font-bold text-[#1C1917] tabular-nums">
                    {formatCurrency(totalBagPix)}
                  </span>
                </div>
                <p className="text-xs text-[#6B655E] tabular-nums">
                  Ou {formatCurrency(totalBagCard)} em até 10x sem juros no cartão
                </p>

                <button
                  type="button"
                  onClick={handleCheckoutFromBag}
                  className="w-full h-11 text-sm font-semibold text-white bg-[#D61F69] hover:bg-[#B81657] rounded-lg transition-colors cursor-pointer"
                >
                  Finalizar compra no site
                </button>
                <a
                  href={bagWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#1C1917] bg-[#FAF8F5] border border-[#DED8CE] hover:border-[#1C1917] rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Enviar sacola pelo WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      )}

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
