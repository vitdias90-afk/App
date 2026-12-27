import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudSun,
  Copy,
  ExternalLink,
  Mail,
  Menu,
  MessageCircle,
  Pause,
  Play,
  Search,
  Shield,
  Share2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  GCM_BREAKING_HEADLINES,
  GCM_CATEGORY_STYLES,
  GCM_MARKET_TICKERS,
  GCM_NAV_CATEGORIES,
  GCM_ARTICLES,
  GcmArticle,
  GcmCategory,
  GCM_WEATHER_CITIES,
  GCM_WEB_STORIES,
  GcmWebStoryItem,
} from '../data/gcmNewsData';

const HERO_SLIDE_DURATION_MS = 7000;
const SUBSCRIPTION_STORAGE_KEY = 'gcm_emfoco_subscription_v1';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  fallbackLabel?: string;
}

function EditorialImage({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  fallbackLabel = 'GCM em Foco',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#0B192C] via-[#132946] to-[#1D3557] flex flex-col items-center justify-center p-4 text-center text-white ${className}`}
      >
        <Shield className="w-7 h-7 text-blue-400 mb-2" />
        <span className="font-news-serif text-xs font-semibold tracking-tight text-slate-100 line-clamp-2">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      style={{ objectPosition }}
      className={className}
    />
  );
}

function formatCurrentBrazilianDate(): string {
  const raw = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export interface NewsPortalPageProps {
  initialArticleSlug?: string | null;
}

function resolveCategoryFromQuery(): GcmCategory {
  if (typeof window === 'undefined') return 'Últimas';
  const raw = new URLSearchParams(window.location.search).get('editoria')?.trim().toLowerCase();
  if (!raw) return 'Últimas';
  const matched = GCM_NAV_CATEGORIES.find(
    (c) =>
      c.toLowerCase() === raw ||
      c
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase() === raw,
  );
  return matched || 'Últimas';
}

export function NewsPortalPage({ initialArticleSlug = null }: NewsPortalPageProps) {
  const [activeCategory, setActiveCategory] = useState<GcmCategory>(resolveCategoryFromQuery);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [selectedWeatherIndex, setSelectedWeatherIndex] = useState(0);

  // Hero Slider + Ken Burns state
  const heroArticles = useMemo(
    () => GCM_ARTICLES.filter((article) => article.featuredHero),
    [],
  );
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroProgress, setHeroProgress] = useState(0);

  // Modals
  const [activeArticle, setActiveArticle] = useState<GcmArticle | null>(null);
  const [articleScrollProgress, setArticleScrollProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [storyProgress, setStoryProgress] = useState(0);

  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subWhatsapp, setSubWhatsapp] = useState('');
  const [subTopics, setSubTopics] = useState<Exclude<GcmCategory, 'Últimas'>[]>([
    'Operações',
    'Legislação',
    'Armamento',
  ]);
  const [subSaved, setSubSaved] = useState(() => {
    try {
      return Boolean(window.localStorage.getItem(SUBSCRIPTION_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [partnerModalLabel, setPartnerModalLabel] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const articleBodyRef = useRef<HTMLDivElement | null>(null);
  const mainContentRef = useRef<HTMLElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Open initial article if user arrived via pretty URL /noticias/<slug>
  useEffect(() => {
    if (!initialArticleSlug) {
      setActiveArticle(null);
      return;
    }
    const matched = GCM_ARTICLES.find((item) => item.slug === initialArticleSlug);
    if (matched) {
      setActiveArticle(matched);
    }
  }, [initialArticleSlug]);

  useEffect(() => {
    const origin = window.location.origin;
    const rawEditoriaSlug = activeCategory
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    const title = activeArticle
      ? `${activeArticle.title} | GCM em Foco`
      : activeCategory !== 'Últimas'
        ? `${activeCategory} — GCM em Foco | Portal da Guarda Civil`
        : 'GCM em Foco — Portal de Notícias da Guarda Civil e Segurança Pública';

    const description = activeArticle
      ? activeArticle.subtitle
      : 'Acompanhe notícias em tempo real sobre operações, armamento, legislação, concursos e segurança pública municipal no GCM em Foco.';

    const url = activeArticle
      ? `${origin}/noticias/${encodeURIComponent(activeArticle.slug)}`
      : activeCategory !== 'Últimas'
        ? `${origin}/?editoria=${encodeURIComponent(rawEditoriaSlug)}`
        : `${origin}/`;

    const image = `${origin}/og-gcmemfoco.jpg`;

    document.title = title;
    const setMeta = (selector: string, attr: 'content' | 'href', val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', image);
  }, [activeArticle, activeCategory]);

  // Hero auto-rotation with discrete progress bar
  useEffect(() => {
    if (heroPaused || heroArticles.length <= 1 || activeArticle || activeStoryIndex !== null) {
      return;
    }
    const tickMs = 80;
    const step = (tickMs / HERO_SLIDE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setHeroProgress((prev) => {
        if (prev + step >= 100) {
          setHeroIndex((idx) => (idx + 1) % heroArticles.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [heroPaused, heroArticles.length, activeArticle, activeStoryIndex]);

  // Web Story auto-progress when modal is open
  useEffect(() => {
    if (activeStoryIndex === null) return;
    setStoryProgress(0);
    const durationMs = 5500;
    const tickMs = 70;
    const step = (tickMs / durationMs) * 100;

    const timer = window.setInterval(() => {
      setStoryProgress((prev) => {
        if (prev + step >= 100) {
          setActiveStoryIndex((curr) => {
            if (curr === null) return null;
            return curr + 1 < GCM_WEB_STORIES.length ? curr + 1 : null;
          });
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [activeStoryIndex]);

  // Keyboard Escape closes modals cleanly
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveArticle(null);
        if (window.location.pathname.startsWith('/noticias/')) {
          window.history.pushState({}, '', '/');
        }
        setActiveStoryIndex(null);
        setNewsletterOpen(false);
        setPartnerModalLabel(null);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectHeroSlide = (index: number) => {
    setHeroIndex(index);
    setHeroProgress(0);
  };

  const openArticleById = useCallback((articleId: string) => {
    const found = GCM_ARTICLES.find((a) => a.id === articleId);
    if (found) {
      setActiveStoryIndex(null);
      setActiveArticle(found);
      setArticleScrollProgress(0);
      setCopiedLink(false);
      const prettyPath = `/noticias/${encodeURIComponent(found.slug)}`;
      if (window.location.pathname !== prettyPath) {
        window.history.pushState({}, '', prettyPath);
      }
      window.setTimeout(() => {
        articleBodyRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      }, 20);
    }
  }, []);

  const closeActiveArticle = useCallback(() => {
    setActiveArticle(null);
    if (window.location.pathname.startsWith('/noticias/')) {
      window.history.pushState({}, '', '/');
    }
  }, []);

  const handleCategoryClick = (category: GcmCategory) => {
    setActiveCategory(category);
    setActiveArticle(null);
    setMobileDrawerOpen(false);
    const slug = category
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    const targetUrl =
      category === 'Últimas' ? '/' : `/?editoria=${encodeURIComponent(slug)}`;
    if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    if (category !== 'Últimas') {
      mainContentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleArticleScroll = () => {
    const el = articleBodyRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setArticleScrollProgress(100);
      return;
    }
    setArticleScrollProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  };

  const handleCopyArticleLink = async (article: GcmArticle) => {
    const url = `${window.location.origin}/noticias/${encodeURIComponent(article.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast('Link limpo da reportagem copiado.');
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      showToast('Link pronto para compartilhar.');
    }
  };

  const handleToggleTopic = (topic: Exclude<GcmCategory, 'Últimas'>) => {
    setSubTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic],
    );
  };

  const handleSubscriptionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim() && !subWhatsapp.trim()) {
      showToast('Informe seu e-mail ou número de WhatsApp para ativar os alertas.');
      return;
    }
    try {
      window.localStorage.setItem(
        SUBSCRIPTION_STORAGE_KEY,
        JSON.stringify({
          name: subName.trim(),
          email: subEmail.trim(),
          whatsapp: subWhatsapp.trim(),
          topics: subTopics,
          createdAt: new Date().toISOString(),
        }),
      );
    } catch {
      // ignore storage errors
    }
    setSubSaved(true);
    setNewsletterOpen(false);
    showToast('Inscrição confirmada na edição diária e alertas de operações no WhatsApp.');
  };

  // Filtered articles when search or specific category is active
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFilteredView = activeCategory !== 'Últimas' || normalizedQuery.length > 0;

  const filteredArticles = useMemo(() => {
    return GCM_ARTICLES.filter((article) => {
      const matchesCategory =
        activeCategory === 'Últimas' || article.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        article.title.toLowerCase().includes(normalizedQuery) ||
        article.subtitle.toLowerCase().includes(normalizedQuery) ||
        article.category.toLowerCase().includes(normalizedQuery) ||
        article.author.toLowerCase().includes(normalizedQuery) ||
        article.kicker.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeCategory, normalizedQuery]);

  // Curated front-page slices
  const highlightLead = useMemo(
    () => GCM_ARTICLES.find((a) => a.highlightLead) ?? GCM_ARTICLES[3],
    [],
  );
  const highlightSecondaries = useMemo(
    () => GCM_ARTICLES.filter((a) => a.highlightSecondary).slice(0, 4),
    [],
  );
  const mostReadList = useMemo(
    () =>
      GCM_ARTICLES.filter((a) => typeof a.mostReadRank === 'number')
        .sort((a, b) => (a.mostReadRank ?? 99) - (b.mostReadRank ?? 99))
        .slice(0, 5),
    [],
  );

  const editorialSections: {
    category: Exclude<GcmCategory, 'Últimas'>;
    title: string;
    subtitle: string;
    colorHex: string;
    borderClass: string;
    accentTextClass: string;
  }[] = useMemo(
    () => [
      {
        category: 'Operações',
        title: 'Operações & Patrulhamento',
        subtitle: 'Ações conjuntas, ocorrências de destaque e táticas de segurança urbana',
        colorHex: '#1D4ED8',
        borderClass: 'border-t-[#1D4ED8]',
        accentTextClass: 'text-[#1D4ED8]',
      },
      {
        category: 'Armamento',
        title: 'Armamento & Equipamentos',
        subtitle: 'Tecnologia balística, requalificação e inovações para o efetivo',
        colorHex: '#B45309',
        borderClass: 'border-t-[#B45309]',
        accentTextClass: 'text-[#B45309]',
      },
      {
        category: 'Concursos',
        title: 'Concursos & Carreira',
        subtitle: 'Editais abertos, vagas em capitais e dicas para a aprovação',
        colorHex: '#047857',
        borderClass: 'border-t-[#047857]',
        accentTextClass: 'text-[#047857]',
      },
    ],
    [],
  );

  const currentHero = heroArticles[heroIndex] ?? heroArticles[0];
  const currentWeather = GCM_WEATHER_CITIES[selectedWeatherIndex] ?? GCM_WEATHER_CITIES[0];
  const activeStory: GcmWebStoryItem | null =
    activeStoryIndex !== null ? (GCM_WEB_STORIES[activeStoryIndex] ?? null) : null;

  const formattedDate = useMemo(() => formatCurrentBrazilianDate(), []);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0B192C] font-news-sans selection:bg-[#2563EB] selection:text-white">
      {/* 1. TOP UTILITY BAR (Date, Markets, Local Weather) */}
      <div className="bg-[#07111F] text-slate-300 border-b border-white/10 text-xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className="font-medium text-slate-200 whitespace-nowrap">{formattedDate}</span>
            <span className="hidden md:inline text-slate-600" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() =>
                setSelectedWeatherIndex((prev) => (prev + 1) % GCM_WEATHER_CITIES.length)
              }
              title="Clique para alternar a cidade monitorada"
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <CloudSun className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="font-medium">{currentWeather.city}</span>
              <span className="font-semibold tabular-nums text-white">{currentWeather.temp}</span>
              <span className="text-slate-400 hidden lg:inline">· {currentWeather.condition}</span>
            </button>
          </div>

          <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar">
            {GCM_MARKET_TICKERS.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums"
              >
                <span className="text-slate-400 font-medium">{item.label}</span>
                <span className="font-semibold text-white">{item.value}</span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-400">
                  <ArrowUpRight className="w-3 h-3" />
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. STICKY AUTHORITY NAVBAR (<= 64px height on mobile) */}
      <header className="sticky top-0 z-40 bg-[#0B192C] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Left: Menu trigger (mobile) + Typographic Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="xl:hidden p-2 -ml-2 text-slate-200 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
              aria-label="Abrir menu de editorias"
            >
              <Menu className="w-5 h-5" />
            </button>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setActiveArticle(null);
                setActiveCategory('Últimas');
                setSearchQuery('');
                if (window.location.pathname !== '/' || window.location.search) {
                  window.history.pushState({}, '', '/');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
            >
              <span
                className="w-2.5 h-6 bg-[#2563EB] rounded-[2px] inline-block shrink-0"
                aria-hidden="true"
              />
              <span className="font-news-serif text-xl sm:text-2xl font-black tracking-tight text-white">
                GCM em Foco
              </span>
            </a>
          </div>

          {/* Center: Clean single-line editorial categories */}
          <nav
            aria-label="Editorias do portal"
            className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-slate-200"
          >
            {GCM_NAV_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {category}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Search + High-conversion WhatsApp / Newsletter CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center bg-white/10 border border-white/15 focus-within:border-white/40 focus-within:bg-white/15 rounded-md px-3 h-9 transition-colors">
              <Search className="w-3.5 h-3.5 text-slate-300 shrink-0 mr-2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar notícias..."
                aria-label="Buscar notícias"
                className="bg-transparent text-xs text-white placeholder:text-slate-300 focus:outline-none w-36 lg:w-44"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-300 hover:text-white ml-1 cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              className="md:hidden p-2 text-slate-200 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
              aria-label="Buscar no portal"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setNewsletterOpen(true)}
              className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-3.5 sm:px-4 h-9 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Alertas no WhatsApp</span>
              <span className="sm:hidden">Alertas</span>
            </button>
          </div>
        </div>

        {/* Mobile inline search bar */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3 bg-[#0B192C] border-t border-white/10">
            <div className="flex items-center bg-white/10 border border-white/20 rounded-md px-3 h-10 mt-2.5">
              <Search className="w-4 h-4 text-slate-300 mr-2 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar operações, leis ou concursos..."
                autoFocus
                className="bg-transparent text-sm text-white placeholder:text-slate-300 focus:outline-none w-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-300 hover:text-white ml-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 3. BREAKING NEWS TICKER (AO VIVO) */}
      <div className="bg-[#1D4ED8] text-white border-b border-[#153E90]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-10 flex items-center gap-4 overflow-hidden">
          <div className="flex items-center gap-2 shrink-0 bg-[#143474] px-2.5 py-1 rounded-[3px]">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
            <span className="text-[11px] font-bold tracking-wider uppercase whitespace-nowrap">
              Plantão GCM
            </span>
          </div>

          <div className="news-ticker-wrap flex-1 overflow-hidden">
            <div className="news-ticker-track items-center gap-8 text-xs font-medium">
              {[...GCM_BREAKING_HEADLINES, ...GCM_BREAKING_HEADLINES].map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => openArticleById(item.id)}
                  className="inline-flex items-center gap-2 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer text-left"
                >
                  <span className="font-bold tracking-wide text-white/90 uppercase text-[11px]">
                    {item.tag}:
                  </span>
                  <span className="text-white">{item.text}</span>
                  <span className="text-white/50 ml-4" aria-hidden="true">
                    •
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. SUPER BANNER TOPO (728x90) */}
      <section aria-label="Publicidade topo" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5">
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase mb-1.5">
            Publicidade Institucional
          </span>
          <button
            type="button"
            onClick={() => setPartnerModalLabel('FENAGUARDAS · Confederação Nacional das Guardas Civis')}
            className="w-full max-w-[728px] min-h-[76px] sm:h-[90px] bg-gradient-to-r from-[#0B192C] via-[#132C4E] to-[#1A3B68] border border-[#E2E8F0] rounded-lg px-5 py-3 flex items-center justify-between gap-4 text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-blue-300 uppercase">
                FENAGUARDAS · Defesa e Prerrogativas
              </p>
              <p className="font-news-serif text-sm sm:text-base font-bold text-white truncate mt-0.5">
                União nacional pela aprovação da Lei Geral e valorização das Guardas Civis
              </p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 bg-white text-[#0B192C] text-xs font-bold px-3.5 py-2 rounded-md whitespace-nowrap">
              Saiba mais
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* MAIN CONTENT SHELL */}
      <main ref={mainContentRef} className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
        {/* FILTERED RESULTS BAR WHEN CATEGORY OR SEARCH IS ACTIVE */}
        {isFilteredView ? (
          <section aria-label="Resultados filtrados" className="space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase text-[#1D4ED8]">
                  {activeCategory !== 'Últimas' ? `Editoria · ${activeCategory}` : 'Pesquisa no acervo'}
                </p>
                <h1 className="font-news-serif text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                  {normalizedQuery
                    ? `Resultados para "${searchQuery.trim()}"`
                    : `Últimas reportagens de ${activeCategory}`}
                </h1>
                <p className="text-sm text-slate-600 mt-1 tabular-nums">
                  {filteredArticles.length}{' '}
                  {filteredArticles.length === 1 ? 'reportagem encontrada' : 'reportagens encontradas'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('Últimas');
                  setSearchQuery('');
                  if (window.location.pathname !== '/' || window.location.search) {
                    window.history.pushState({}, '', '/');
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-[#0B192C] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                Voltar para a capa
              </button>
            </div>

            {filteredArticles.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 text-center">
                <Search className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <h2 className="font-news-serif text-xl font-bold text-[#0B192C]">
                  Nenhuma reportagem encontrada
                </h2>
                <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                  Tente buscar por termos como porte, arma, concurso, ronda ou patrulha.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArticles.map((article) => {
                  const catStyle = GCM_CATEGORY_STYLES[article.category];
                  return (
                    <article
                      key={article.id}
                      onClick={() => openArticleById(article.id)}
                      className="group bg-white border border-[#E2E8F0] rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer flex flex-col"
                    >
                      <div className="aspect-video overflow-hidden bg-slate-100">
                        <EditorialImage
                          src={article.imageUrl}
                          alt={article.title}
                          objectPosition={article.imagePosition}
                          fallbackLabel={article.category}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase mb-2">
                            <span className={catStyle.accentText}>{article.category}</span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-500">{article.kicker}</span>
                          </div>
                          <h2 className="font-news-serif text-lg font-bold text-[#0B192C] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                            {article.title}
                          </h2>
                          <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                            {article.subtitle}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                          <span className="font-medium text-slate-700">{article.author}</span>
                          <span>{article.relativeTime}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* 5. HERO PANORÂMICA WIDESCREEN (21:9 DESKTOP) + KEN BURNS + SLIDER */}
            <section
              aria-label="Manchetes principais"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              className="relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#0B192C] shadow-sm"
            >
              <div className="relative aspect-[16/11] sm:aspect-[16/9] lg:aspect-[21/9] w-full overflow-hidden">
                <div
                  key={currentHero.id}
                  onClick={() => openArticleById(currentHero.id)}
                  className="absolute inset-0 cursor-pointer"
                >
                  <EditorialImage
                    src={currentHero.imageUrl}
                    alt={currentHero.title}
                    objectPosition={currentHero.imagePosition}
                    fallbackLabel={currentHero.title}
                    className="w-full h-full object-cover news-ken-burns"
                  />
                </div>

                {/* High-contrast Editorial Dark Gradient Scrim */}
                <div
                  onClick={() => openArticleById(currentHero.id)}
                  className="absolute inset-0 bg-gradient-to-t from-[#0B192C] via-[#0B192C]/65 to-[#0B192C]/15 cursor-pointer"
                />

                {/* Top Controls: Slide Counter & Pause/Play */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHeroPaused((prev) => !prev)}
                    className="w-8 h-8 rounded-md bg-[#0B192C]/75 hover:bg-[#0B192C] text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label={heroPaused ? 'Retomar rotação da capa' : 'Pausar rotação da capa'}
                  >
                    {heroPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      selectHeroSlide(
                        (heroIndex - 1 + heroArticles.length) % heroArticles.length,
                      )
                    }
                    className="w-8 h-8 rounded-md bg-[#0B192C]/75 hover:bg-[#0B192C] text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Manchete anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectHeroSlide((heroIndex + 1) % heroArticles.length)}
                    className="w-8 h-8 rounded-md bg-[#0B192C]/75 hover:bg-[#0B192C] text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Próxima manchete"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Bottom Overlay Editorial Copy */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10 pointer-events-none">
                  <div className="max-w-4xl">
                    <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                      <span
                        className={`px-2.5 py-1 rounded-[3px] text-[11px] font-bold tracking-wider uppercase ${GCM_CATEGORY_STYLES[currentHero.category].badgeBg} ${GCM_CATEGORY_STYLES[currentHero.category].badgeText}`}
                      >
                        {currentHero.category}
                      </span>
                      <span className="text-xs font-medium text-slate-200 tabular-nums">
                        {currentHero.relativeTime}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-200 tabular-nums">
                        {currentHero.readTime}
                      </span>
                    </div>

                    <h1
                      onClick={() => openArticleById(currentHero.id)}
                      style={{ textWrap: 'balance' }}
                      className="pointer-events-auto cursor-pointer font-news-serif text-xl sm:text-3xl lg:text-[38px] font-black text-white leading-[1.15] tracking-tight hover:underline decoration-[#2563EB] decoration-2 underline-offset-4"
                    >
                      {currentHero.title}
                    </h1>

                    <p className="hidden sm:block text-sm lg:text-base text-slate-200 mt-2.5 max-w-3xl leading-relaxed line-clamp-2">
                      {currentHero.subtitle}
                    </p>
                  </div>

                  {/* Discrete Progress Bars & Slide Selector */}
                  <div className="mt-5 grid grid-cols-3 gap-3 max-w-2xl pointer-events-auto">
                    {heroArticles.map((slide, idx) => {
                      const active = idx === heroIndex;
                      const fillWidth =
                        idx < heroIndex ? 100 : active ? heroProgress : 0;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => selectHeroSlide(idx)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="h-1 w-full bg-white/25 rounded-full overflow-hidden mb-1.5">
                            <div
                              className="h-full bg-[#2563EB] transition-[width] duration-75"
                              style={{ width: `${fillWidth}%` }}
                            />
                          </div>
                          <p
                            className={`text-[11px] truncate transition-colors ${
                              active
                                ? 'text-white font-semibold'
                                : 'text-slate-300 group-hover:text-white'
                            }`}
                          >
                            <span className="tabular-nums mr-1.5 text-white/70">
                              0{idx + 1}
                            </span>
                            {slide.category}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 6. DESTAQUES DO DIA (GRID ASSIMÉTRICO) + BARRA LATERAL STICKY (MAIS LIDAS + BANNER 300x250) */}
            <section aria-label="Destaques do dia e mais lidas" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left 8 columns: Asymmetric Highlights */}
              <div className="lg:col-span-8 space-y-5">
                <div className="flex items-end justify-between border-b border-[#E2E8F0] pb-3">
                  <div>
                    <span className="text-[11px] font-bold tracking-widest uppercase text-[#1D4ED8]">
                      Seleção da Redação
                    </span>
                    <h2 className="font-news-serif text-2xl font-bold text-[#0B192C] mt-0.5">
                      Destaques Operacionais
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('Operações')}
                    className="text-xs font-semibold text-[#0B192C] hover:text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                  >
                    Ver todas <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                  {/* Large Feature Card (Left) */}
                  <article
                    onClick={() => openArticleById(highlightLead.id)}
                    className="md:col-span-7 group bg-white border border-[#E2E8F0] rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer flex flex-col"
                  >
                    <div className="aspect-video overflow-hidden bg-slate-100">
                      <EditorialImage
                        src={highlightLead.imageUrl}
                        alt={highlightLead.title}
                        objectPosition={highlightLead.imagePosition}
                        fallbackLabel={highlightLead.category}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase mb-2">
                          <span className={GCM_CATEGORY_STYLES[highlightLead.category].accentText}>
                            {highlightLead.category}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-500">{highlightLead.kicker}</span>
                        </div>
                        <h3 className="font-news-serif text-xl sm:text-2xl font-bold text-[#0B192C] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                          {highlightLead.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                          {highlightLead.subtitle}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span className="font-medium text-slate-700">
                          Por {highlightLead.author} · {highlightLead.city}
                        </span>
                        <span>{highlightLead.relativeTime}</span>
                      </div>
                    </div>
                  </article>

                  {/* 4 Secondary 16:9 Cards (Right) */}
                  <div className="md:col-span-5 flex flex-col justify-between gap-4">
                    {highlightSecondaries.map((item) => {
                      const catStyle = GCM_CATEGORY_STYLES[item.category];
                      return (
                        <article
                          key={item.id}
                          onClick={() => openArticleById(item.id)}
                          className="group bg-white border border-[#E2E8F0] rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer grid grid-cols-12 gap-3.5 items-center"
                        >
                          <div className="col-span-5 aspect-video rounded overflow-hidden bg-slate-100 shrink-0">
                            <EditorialImage
                              src={item.imageUrl}
                              alt={item.title}
                              objectPosition={item.imagePosition}
                              fallbackLabel={item.category}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <div className="col-span-7 min-w-0">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase mb-1">
                              <span className={catStyle.accentText}>{item.category}</span>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-500 tabular-nums">{item.relativeTime}</span>
                            </div>
                            <h3 className="font-news-serif text-sm font-bold text-[#0B192C] leading-snug line-clamp-3 group-hover:text-[#1D4ED8] transition-colors">
                              {item.title}
                            </h3>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right 4 columns: Sticky Sidebar (Mais Lidas 1-5 + Banner 300x250) */}
              <aside className="lg:col-span-4 lg:sticky lg:top-20 self-start space-y-6">
                {/* Bloco Mais Lidas */}
                <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#1D4ED8]" />
                      <h2 className="font-news-serif text-lg font-bold text-[#0B192C]">
                        Mais Lidas
                      </h2>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                      Tempo real
                    </span>
                  </div>

                  <ol className="divide-y divide-slate-100">
                    {mostReadList.map((item, idx) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => openArticleById(item.id)}
                          className="w-full py-3.5 text-left group flex items-start gap-3.5 cursor-pointer"
                        >
                          <span className="font-news-serif text-3xl font-black leading-none text-slate-200 group-hover:text-[#1D4ED8] transition-colors tabular-nums shrink-0 w-6">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`text-[10px] font-bold tracking-wider uppercase ${GCM_CATEGORY_STYLES[item.category].accentText}`}
                            >
                              {item.category}
                            </span>
                            <p className="font-news-serif text-sm font-bold text-[#0B192C] leading-snug mt-0.5 group-hover:text-[#1D4ED8] transition-colors">
                              {item.title}
                            </p>
                            {item.viewsLabel && (
                              <span className="block text-[11px] text-slate-400 mt-1 tabular-nums">
                                {item.viewsLabel}
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Banner Retangular Lateral (300x250) */}
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase mb-1.5">
                    Publicidade
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPartnerModalLabel('Academia Nacional de Segurança · Cursos de Extensão para GCM')
                    }
                    className="w-[300px] h-[250px] bg-gradient-to-br from-[#0B192C] via-[#102542] to-[#1D4ED8] rounded-lg border border-[#E2E8F0] p-6 text-left flex flex-col justify-between text-white hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div>
                      <span className="text-[10px] font-bold tracking-widest uppercase text-blue-300">
                        Capacitação Profissional
                      </span>
                      <h3 className="font-news-serif text-xl font-bold leading-snug mt-2">
                        Pós-Graduação em Gestão de Segurança Pública Municipal
                      </h3>
                      <p className="text-xs text-slate-200 mt-2 leading-relaxed">
                        Aulas 100% online com foco em legislação e comando operacional.
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-white/15">
                      <span className="text-xs font-semibold text-blue-200">Matrículas abertas</span>
                      <span className="bg-white text-[#0B192C] text-xs font-bold px-3 py-1.5 rounded">
                        Ver edital
                      </span>
                    </div>
                  </button>
                </div>
              </aside>
            </section>

            {/* 7. WEB STORIES / VÍDEOS CURTOS (5 QUADROS VERTICAIS 9:16) */}
            <section aria-label="Web Stories e vídeos curtos" className="space-y-4">
              <div className="flex items-end justify-between border-b border-[#E2E8F0] pb-3">
                <div>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-[#1D4ED8]">
                    Em Vídeo · Formato Vertical
                  </span>
                  <h2 className="font-news-serif text-2xl font-bold text-[#0B192C] mt-0.5">
                    Web Stories Operacionais
                  </h2>
                </div>
                <span className="text-xs text-slate-500 hidden sm:inline">
                  Clique para assistir em tela cheia
                </span>
              </div>

              <div className="flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto no-scrollbar pb-2 snap-x">
                {GCM_WEB_STORIES.map((story, idx) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setActiveStoryIndex(idx)}
                    className="group relative aspect-[9/16] min-w-[200px] sm:min-w-[220px] lg:min-w-0 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#0B192C] text-left snap-start cursor-pointer shrink-0"
                  >
                    <EditorialImage
                      src={story.imageUrl}
                      alt={story.title}
                      objectPosition={story.imagePosition}
                      fallbackLabel={story.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/95 via-[#0B192C]/35 to-[#0B192C]/20" />

                    {/* Top metadata + Play icon */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wider uppercase text-white bg-[#0B192C]/75 px-2 py-0.5 rounded">
                        {story.category}
                      </span>
                      <span className="text-[11px] font-semibold text-white/90 tabular-nums bg-black/45 px-2 py-0.5 rounded">
                        {story.duration}
                      </span>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-white/90 group-hover:bg-[#1D4ED8] text-[#0B192C] group-hover:text-white flex items-center justify-center shadow-lg transition-colors">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 inset-x-3.5">
                      <h3 className="font-news-serif text-sm font-bold text-white leading-snug line-clamp-3">
                        {story.title}
                      </h3>
                      <span className="block text-[11px] text-slate-300 mt-1.5">
                        {story.author}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 8. BANNER NATIVO ENTRE EDITORIAS */}
            <section aria-label="Conteúdo patrocinado" className="py-1">
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                <div className="space-y-1.5 max-w-2xl">
                  <span className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase block">
                    Institucional · Equipamentos Táticos
                  </span>
                  <h3 className="font-news-serif text-lg sm:text-xl font-bold text-[#0B192C]">
                    Colete balístico nível III-A ultraleve e ergonômico para operações urbanas diárias
                  </h3>
                  <p className="text-sm text-slate-600">
                    Apresentado por <strong className="font-semibold text-[#0B192C]">Tactical Armor Brasil</strong> — homologado pelo Ministério da Justiça para Guardas Civis.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPartnerModalLabel('Tactical Armor Brasil · Equipamentos Homologados')
                  }
                  className="shrink-0 inline-flex items-center gap-2 bg-[#0B192C] hover:bg-[#162C4A] text-white text-xs font-semibold px-5 py-3 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Solicitar catálogo
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>

            {/* 9. CATÁLOGO POR EDITORIAS (BLOCOS COLORIDOS) */}
            <section aria-label="Catálogo por editorias" className="space-y-10">
              {editorialSections.map((section) => {
                const sectionArticles = GCM_ARTICLES.filter(
                  (a) => a.category === section.category,
                ).slice(0, 3);
                return (
                  <div
                    key={section.category}
                    className={`bg-white border border-[#E2E8F0] border-t-4 ${section.borderClass} rounded-lg p-5 sm:p-6 space-y-5`}
                  >
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h2
                          className={`font-news-serif text-xl sm:text-2xl font-bold ${section.accentTextClass}`}
                        >
                          {section.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                          {section.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(section.category)}
                        className={`text-xs font-semibold ${section.accentTextClass} hover:underline inline-flex items-center gap-1 cursor-pointer`}
                      >
                        Mais de {section.category}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {sectionArticles.map((article) => (
                        <article
                          key={article.id}
                          onClick={() => openArticleById(article.id)}
                          className="group cursor-pointer flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="aspect-video rounded-md overflow-hidden bg-slate-100 mb-3">
                              <EditorialImage
                                src={article.imageUrl}
                                alt={article.title}
                                objectPosition={article.imagePosition}
                                fallbackLabel={article.category}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <span
                              className={`text-[11px] font-bold tracking-wider uppercase ${section.accentTextClass}`}
                            >
                              {article.kicker}
                            </span>
                            <h3 className="font-news-serif text-base sm:text-lg font-bold text-[#0B192C] leading-snug mt-1 group-hover:text-[#1D4ED8] transition-colors">
                              {article.title}
                            </h3>
                            <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                              {article.subtitle}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                            <span>{article.author}</span>
                            <span>{article.publishedAt}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* 10. EDITORIAL FOOTER */}
      <footer className="bg-[#0B192C] text-slate-300 border-t border-white/10 mt-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-6 bg-[#2563EB] rounded-[2px] inline-block" />
              <span className="font-news-serif text-2xl font-black text-white">
                GCM em Foco
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              O portal de referência nacional na cobertura jornalística de operações, legislação, armamento, concursos e valorização das Guardas Civis Municipais.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400">
              Editorias
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {GCM_NAV_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(category)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400">
              Plantão Operacional &amp; Alertas
            </h3>
            <p className="text-sm text-slate-300">
              Receba os principais plantões e editais de concursos direto no seu WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => setNewsletterOpen(true)}
              className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {subSaved ? 'Gerenciar meus alertas' : 'Assinar Alertas de Operações'}
            </button>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>© 2026 GCM em Foco · Todos os direitos reservados</span>
            <span>Redação Brasília · São Paulo · Rio de Janeiro</span>
          </div>
        </div>
      </footer>

      {/* MOBILE DRAWER MENU */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B192C]/70 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B192C] text-white flex flex-col justify-between p-6 z-10 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-news-serif text-lg font-black">GCM em Foco</span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Fechar menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {GCM_NAV_CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryClick(category)}
                      className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white font-semibold'
                          : 'text-slate-200 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                setNewsletterOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-4 py-3 rounded-md cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Alertas no WhatsApp
            </button>
          </aside>
        </div>
      )}

      {/* ARTICLE FULL READER MODAL */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/75 p-0 sm:p-6"
          onClick={closeActiveArticle}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl h-full sm:h-auto sm:max-h-[92vh] bg-white sm:rounded-xl overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Top progress & close bar */}
            <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0]">
              <div className="h-1 bg-slate-100 w-full">
                <div
                  className="h-full bg-[#2563EB] transition-[width] duration-100"
                  style={{ width: `${articleScrollProgress}%` }}
                />
              </div>
              <div className="px-5 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
                  <span className={GCM_CATEGORY_STYLES[activeArticle.category].accentText}>
                    {activeArticle.category}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500">{activeArticle.kicker}</span>
                </div>
                <button
                  type="button"
                  onClick={closeActiveArticle}
                  className="p-1.5 rounded-md text-slate-500 hover:text-[#0B192C] hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="Fechar reportagem"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Article Content */}
            <div
              ref={articleBodyRef}
              onScroll={handleArticleScroll}
              className="overflow-y-auto px-5 sm:px-8 py-6 space-y-6"
            >
              <header className="space-y-3">
                <h1
                  style={{ textWrap: 'balance' }}
                  className="font-news-serif text-2xl sm:text-3xl font-black text-[#0B192C] leading-tight"
                >
                  {activeArticle.title}
                </h1>
                <p className="text-base text-slate-600 leading-relaxed">
                  {activeArticle.subtitle}
                </p>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-slate-600">
                    <p className="font-semibold text-[#0B192C]">
                      {activeArticle.author}{' '}
                      <span className="font-normal text-slate-500">
                        · {activeArticle.authorRole}
                      </span>
                    </p>
                    <p className="text-slate-500 mt-0.5 tabular-nums">
                      {activeArticle.city} · {activeArticle.publishedAt} ·{' '}
                      <Clock className="inline w-3 h-3 mr-0.5 -mt-0.5" />
                      {activeArticle.readTime}
                    </p>
                  </div>

                  {/* Quick Share Buttons */}
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `${activeArticle.title} — Leia no GCM em Foco: ${window.location.origin}/noticias/${encodeURIComponent(activeArticle.slug)}`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        activeArticle.title,
                      )}&url=${encodeURIComponent(
                        `${window.location.origin}/noticias/${encodeURIComponent(activeArticle.slug)}`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[#0B192C] text-xs font-semibold transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      X
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyArticleLink(activeArticle)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[#0B192C] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copiar link
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </header>

              {/* Article Cover Figure */}
              <figure className="space-y-2">
                <div className="aspect-video rounded-lg overflow-hidden bg-slate-100 border border-[#E2E8F0]">
                  <EditorialImage
                    src={activeArticle.imageUrl}
                    alt={activeArticle.title}
                    objectPosition={activeArticle.imagePosition}
                    fallbackLabel={activeArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs text-slate-500 italic">
                  {activeArticle.imageCaption}
                </figcaption>
              </figure>

              {/* Editorial Body Prose */}
              <div className="max-w-[68ch] mx-auto space-y-5 text-[16px] text-slate-800 leading-[1.8]">
                {activeArticle.paragraphs.map((paragraph, idx) => (
                  <div key={idx} className="space-y-5">
                    <p
                      className={
                        idx === 0
                          ? 'first-letter:font-news-serif first-letter:text-5xl first-letter:font-black first-letter:text-[#0B192C] first-letter:float-left first-letter:mr-3 first-letter:leading-[0.9] first-letter:mt-1'
                          : ''
                      }
                    >
                      {paragraph}
                    </p>
                    {idx === 1 && (
                      <blockquote className="my-6 py-5 border-y border-[#E2E8F0] font-news-serif text-lg sm:text-xl italic text-[#0B192C] leading-relaxed">
                        “{activeArticle.pullQuote}”
                      </blockquote>
                    )}
                  </div>
                ))}
              </div>

              {/* Related Stories */}
              <section className="pt-6 border-t border-[#E2E8F0] space-y-4">
                <h2 className="font-news-serif text-lg font-bold text-[#0B192C]">
                  Leia também
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {activeArticle.relatedIds
                    .map((id) => GCM_ARTICLES.find((a) => a.id === id))
                    .filter((item): item is GcmArticle => Boolean(item))
                    .map((related) => (
                      <button
                        key={related.id}
                        type="button"
                        onClick={() => openArticleById(related.id)}
                        className="text-left group bg-[#F8F9FA] hover:bg-white border border-[#E2E8F0] rounded-lg p-3 transition-colors cursor-pointer"
                      >
                        <div className="aspect-video rounded overflow-hidden bg-slate-200 mb-2">
                          <EditorialImage
                            src={related.imageUrl}
                            alt={related.title}
                            objectPosition={related.imagePosition}
                            fallbackLabel={related.category}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <span
                          className={`text-[10px] font-bold tracking-wider uppercase ${GCM_CATEGORY_STYLES[related.category].accentText}`}
                        >
                          {related.category}
                        </span>
                        <h3 className="font-news-serif text-xs font-bold text-[#0B192C] leading-snug mt-1 line-clamp-3 group-hover:text-[#1D4ED8]">
                          {related.title}
                        </h3>
                      </button>
                    ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* WEB STORY / VIDEO SHORT PLAYER MODAL */}
      {activeStory && activeStoryIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          onClick={() => setActiveStoryIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[380px] aspect-[9/16] max-h-[88vh] rounded-2xl overflow-hidden bg-[#0B192C] shadow-2xl border border-white/15"
          >
            <EditorialImage
              src={activeStory.imageUrl}
              alt={activeStory.title}
              objectPosition={activeStory.imagePosition}
              fallbackLabel={activeStory.title}
              className="w-full h-full object-cover news-ken-burns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C] via-[#0B192C]/35 to-black/45" />

            {/* Story progress bars */}
            <div className="absolute top-3 inset-x-3 z-20 space-y-3">
              <div className="grid grid-cols-5 gap-1.5">
                {GCM_WEB_STORIES.map((st, idx) => {
                  const pct =
                    idx < activeStoryIndex ? 100 : idx === activeStoryIndex ? storyProgress : 0;
                  return (
                    <div key={st.id} className="h-1 bg-white/30 rounded-full overflow-hidden">
                      <div className="h-full bg-white" style={{ width: `${pct}%` }} />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-white">
                <div className="text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#2563EB] bg-white px-2 py-0.5 rounded mr-2">
                    {activeStory.category}
                  </span>
                  <span className="text-slate-200">{activeStory.duration}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStoryIndex(null)}
                  className="p-1.5 rounded-full bg-black/40 hover:bg-black/70 text-white cursor-pointer"
                  aria-label="Fechar story"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Prev / Next Navigation Zones */}
            <button
              type="button"
              onClick={() =>
                setActiveStoryIndex((prev) =>
                  prev !== null && prev > 0 ? prev - 1 : GCM_WEB_STORIES.length - 1,
                )
              }
              aria-label="Story anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveStoryIndex((prev) =>
                  prev !== null && prev + 1 < GCM_WEB_STORIES.length ? prev + 1 : null,
                )
              }
              aria-label="Próximo story"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Bottom Caption & CTA */}
            <div className="absolute bottom-5 inset-x-5 z-20 text-white space-y-3">
              <h3 className="font-news-serif text-xl font-bold leading-snug">
                {activeStory.title}
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                {activeStory.summary}
              </p>
              <button
                type="button"
                onClick={() => openArticleById(activeStory.articleId)}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold py-3 rounded-lg transition-colors cursor-pointer"
              >
                Ler reportagem completa
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEWSLETTER & WHATSAPP SUBSCRIPTION MODAL */}
      {newsletterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Assinar Alertas de Operações no WhatsApp"
          onClick={() => setNewsletterOpen(false)}
          className="fixed inset-0 z-50 bg-[#0B192C]/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xl"
          >
            <div className="bg-[#0B192C] text-white px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-blue-400 bg-white px-2 py-0.5 rounded">
                  Gratuito
                </span>
                <h2 className="font-news-serif text-xl font-bold mt-2">
                  Receba o Plantão GCM no WhatsApp e E-mail
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Resumo diário de operações, legislação e editais de concursos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewsletterOpen(false)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubscriptionSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Seu nome ou corporação
                </label>
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="Ex.: Inspetor Roberto / GCM SP"
                  className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <Mail className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-slate-500" />
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <MessageCircle className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-emerald-600" />
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={subWhatsapp}
                    onChange={(e) => setSubWhatsapp(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full h-10 px-3 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Editorias prioritárias
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['Operações', 'Legislação', 'Armamento', 'Concursos', 'Cidadania', 'Tecnologia'] as const).map(
                    (topic) => {
                      const selected = subTopics.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => handleToggleTopic(topic)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0B192C] text-white border-[#0B192C]'
                              : 'bg-slate-50 text-slate-700 border-[#E2E8F0] hover:bg-slate-100'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold py-3 rounded-md transition-colors cursor-pointer"
              >
                Cadastrar nos alertas do GCM em Foco
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SPONSORED PARTNER DETAIL MODAL */}
      {partnerModalLabel && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPartnerModalLabel(null)}
          className="fixed inset-0 z-50 bg-[#0B192C]/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">
                  Parceiro Institucional
                </span>
                <h3 className="font-news-serif text-lg font-bold text-[#0B192C] mt-1">
                  {partnerModalLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPartnerModalLabel(null)}
                className="p-1 text-slate-400 hover:text-[#0B192C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Conteúdo institucional verificado em parceria com o portal GCM em Foco. Para parcerias de mídia ou divulgação de editais, entre em contato com nossa redação.
            </p>
            <button
              type="button"
              onClick={() => setPartnerModalLabel(null)}
              className="w-full bg-[#0B192C] hover:bg-[#162C4A] text-white text-xs font-semibold py-2.5 rounded-md cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* TOAST FEEDBACK */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-xs font-semibold px-4 py-3 rounded-lg shadow-xl border border-white/15">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
