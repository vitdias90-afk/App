import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  CreditCard,
  FolderKanban,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Store,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { AcademyMentorshipPage } from './components/AcademyMentorshipPage';
import { ClientsSection } from './components/ClientsSection';
import { DeveloperStudioPage } from './components/DeveloperStudioPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { OrdersSection } from './components/OrdersSection';
import { OverviewSection } from './components/OverviewSection';
import { PaymentsSection } from './components/PaymentsSection';
import { PlansSection } from './components/PlansSection';
import { PublicStorefront } from './components/PublicStorefront';
import { SiteEditorModal } from './components/SiteEditorModal';
import { SitesSection } from './components/SitesSection';
import { ReelRecorderPage } from './components/ReelRecorderPage';
import { StoreDemoSimulatorPage } from './components/StoreDemoSimulatorPage';
import { TechMentorshipPage } from './components/TechMentorshipPage';
import { TermuxDemoRecorderPage } from './components/TermuxDemoRecorderPage';
import { TermuxGuidePage } from './components/TermuxGuidePage';
import { VideoStudioPage } from './components/VideoStudioPage';
import { MiranteProductPage } from './components/MiranteProductPage';
import { NewsPortalPage } from './components/NewsPortalPage';
import { GamingLobbyPage } from './components/GamingLobbyPage';
import { CasinoAdminDashboard } from './components/gaming/CasinoAdminDashboard';
import { MySitesHubPage } from './components/MySitesHubPage';
import { PsOdontoPage } from './components/PsOdontoPage';
import { ADMIN_BOOTSTRAP_EMAIL } from './lib/constants';
import { auth, googleProvider, testConnection } from './lib/firebase';
import { getDefaultPublicSlug } from './lib/formatters';
import {
  checkIsAdminUser,
  ClientInput,
  completeWithdrawal,
  createClient,
  createPayment,
  createPlan,
  createReceivingAccount,
  createSite,
  createWithdrawal,
  deleteClient,
  deleteOrder,
  deletePayment,
  deletePlan,
  deleteReceivingAccount,
  deleteSite,
  deleteWithdrawal,
  fetchAllAdminData,
  fetchPublicSite,
  PaymentInput,
  PlanInput,
  ReceivingAccountInput,
  saveStoreCheckout,
  seedExampleElectronicsStores,
  setDefaultReceivingAccount,
  SiteInput,
  StoreCheckoutInput,
  updateClient,
  updateOrderStatus,
  updatePayment,
  updatePlan,
  updateReceivingAccount,
  updateSite,
  WithdrawalInput,
} from './lib/firestoreService';
import {
  AdminSection,
  ClientRecord,
  OrderRecord,
  OrderStatus,
  PaymentRecord,
  PlanRecord,
  PublicSiteRecord,
  ReceivingAccountRecord,
  SiteRecord,
  StoreCheckoutRecord,
  WithdrawalRecord,
} from './types';

const NAV_GROUPS: {
  title: string;
  items: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    title: 'Principal',
    items: [
      { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
      { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
      { id: 'sites', label: 'Meus sites', icon: Globe },
      { id: 'clients', label: 'Clientes', icon: Users },
    ],
  },
  {
    title: 'Comercial',
    items: [
      { id: 'payments', label: 'Financeiro', icon: CreditCard },
      { id: 'plans', label: 'Planos', icon: Layers },
    ],
  },
];

const SECTION_TITLES: Record<AdminSection, string> = {
  overview: 'Visão geral',
  orders: 'Pedidos',
  sites: 'Meus sites',
  clients: 'Clientes',
  payments: 'Financeiro',
  plans: 'Planos',
};

const THEME_STORAGE_KEY = 'vitrinegestor_theme';

const DEFAULT_PUBLIC_SLUG = getDefaultPublicSlug();

const MENTORSHIP_SLUGS = new Set([
  'mentoria',
  'codigozero',
  'codigo-zero',
  'segredodosdevs',
  'segredo-dos-devs',
  'curso',
]);

const GUIDE_SLUGS = new Set(['guia-termux', 'guia', 'termux']);
const REEL_SLUGS = new Set(['reel-gravacao', 'reel', 'estudio-reel']);
const DEMO_SLUGS = new Set(['demo-loja', 'simulacao', 'reel-loja', 'demo']);
const TERMUX_DEMO_SLUGS = new Set(['demo-termux', 'reel-termux', 'termux-simulacao']);
const DEV_STUDIO_SLUGS = new Set([
  'servicos',
  'victor-dias',
  'victordias',
  'victorcreator',
  'victor-creator',
  'solucoes',
  'criacao-de-sites',
  'desenvolvedor',
  'dev',
  'portfolio',
  'agencia',
  'automacao',
  'studio',
]);

const ACADEMY_SLUGS = new Set([
  'formacaopro',
  'formacao-pro',
  'codigo-zero-pro',
  'academia',
  'metodo',
  'academia-pro',
  'metodo-pro',
  'plano-30-dias',
  'dev-mobile',
]);

const VIDEO_STUDIO_SLUGS = new Set([
  'demonstracao',
  'estudio-video',
  'video-demo',
  'criador-video',
  'video',
]);

const MIRANTE_SLUGS = new Set([
  'mirante',
  'lojamirante',
  'loja-mirante',
  'camisetas',
  'camiseta',
]);

const NEWS_PORTAL_SLUGS = new Set([
  'gcmemfoco',
  'gcm-em-foco',
  'noticias',
  'portal',
  'jornal',
  'diario',
]);

function isGuideSlug(slug: string | null): boolean {
  if (!slug) return false;
  return GUIDE_SLUGS.has(slug.trim().toLowerCase());
}

function isReelSlug(slug: string | null): boolean {
  if (!slug) return false;
  return REEL_SLUGS.has(slug.trim().toLowerCase());
}

function isDemoSlug(slug: string | null): boolean {
  if (!slug) return false;
  return DEMO_SLUGS.has(slug.trim().toLowerCase());
}

function isTermuxDemoSlug(slug: string | null): boolean {
  if (!slug) return false;
  return TERMUX_DEMO_SLUGS.has(slug.trim().toLowerCase());
}

function isDevStudioSlug(slug: string | null): boolean {
  if (!slug) return false;
  return DEV_STUDIO_SLUGS.has(slug.trim().toLowerCase());
}

function isAcademySlug(slug: string | null): boolean {
  if (!slug) return false;
  return ACADEMY_SLUGS.has(slug.trim().toLowerCase());
}

function isVideoStudioSlug(slug: string | null): boolean {
  if (!slug) return false;
  return VIDEO_STUDIO_SLUGS.has(slug.trim().toLowerCase());
}

function isMiranteSlug(slug: string | null): boolean {
  if (!slug) return false;
  return MIRANTE_SLUGS.has(slug.trim().toLowerCase());
}

function isNewsPortalSlug(slug: string | null): boolean {
  if (!slug) return false;
  return NEWS_PORTAL_SLUGS.has(slug.trim().toLowerCase());
}

const GAMING_SLUGS = new Set([
  'luck833',
  'slots',
  'slot',
  'pgslots',
  'cassino',
  'jogos',
  'lobby',
  'imperiowin',
  'bet',
  'play',
  'game',
  'games',
  'fortune',
  'tigrinho',
]);

const CASINO_ADMIN_SLUGS = new Set([
  'admin-cassino',
  'painel-cassino',
  'painel-jogos',
  'tesouraria',
]);

const MY_SITES_SLUGS = new Set([
  'meus-sites',
  'meusites',
  'central',
  'hub',
  'projetos',
  'links',
  'sites-criados',
]);

function isMentorshipSlug(slug: string | null): boolean {
  if (!slug) return false;
  return MENTORSHIP_SLUGS.has(slug.trim().toLowerCase());
}

function isGamingSlug(slug: string | null): boolean {
  if (!slug) return false;
  return GAMING_SLUGS.has(slug.trim().toLowerCase());
}

function isCasinoAdminSlug(slug: string | null): boolean {
  if (!slug) return false;
  return CASINO_ADMIN_SLUGS.has(slug.trim().toLowerCase());
}

const PS_ODONTO_SLUGS = new Set([
  'arrhenius',
  'drarrhenius',
  'dr-arrhenius',
  'dr-arrhenius-lima',
  'drarrheniuslima',
  'arrheniuslima',
  'arrhenius-lima',
  'harmonizacao',
  'psodonto',
  'ps-odonto',
  'odonto',
  'clinica-ps-odonto',
  'dentista',
]);

function isPsOdontoSlug(slug: string | null): boolean {
  if (!slug) return false;
  return PS_ODONTO_SLUGS.has(slug.trim().toLowerCase());
}

function isMySitesSlug(slug: string | null): boolean {
  if (!slug) return false;
  return MY_SITES_SLUGS.has(slug.trim().toLowerCase());
}

function resolveNewsArticleSlugFromLocation(): string | null {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 2 && NEWS_PORTAL_SLUGS.has(parts[0].toLowerCase())) {
    return decodeURIComponent(parts[1]).trim();
  }
  return null;
}

function resolvePublicSlugFromLocation(): string | null {
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('site');
  if (querySlug && querySlug.trim()) return querySlug.trim();

  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  const lowerPath = path.toLowerCase();

  if (lowerPath === 'admin' || lowerPath === 'painel') {
    return null;
  }

  const parts = path.split('/').filter(Boolean);
  if (parts.length === 2 && NEWS_PORTAL_SLUGS.has(parts[0].toLowerCase())) {
    return parts[0].toLowerCase();
  }
  if (parts.length === 2 && GAMING_SLUGS.has(parts[0].toLowerCase())) {
    return parts[0].toLowerCase();
  }

  if (path && path !== 'index.html' && !path.includes('/') && !path.includes('.')) {
    return decodeURIComponent(path).trim();
  }

  // Root (/) resolves by domain host first so each domain opens its dedicated site
  const host = window.location.hostname.toLowerCase();
  if (/(flavia-designer|flaviadesigner|flaviasanguinete|flavia-lash|flavialash|celestial)/.test(host)) {
    window.location.replace('/flavia-designer.html');
    return 'flavia-designer';
  }
  if (/(lanceprime|lance-prime|lanceprimeleiloes|lanceprime-leiloes|leiloeslanceprime|grupolanceprime|lanceprimeoficial|lanceprimebrasil)/.test(host)) {
    window.location.replace('/lanceprime.html');
    return 'lanceprime';
  }
  if (/(g4store|g4-store|lojag4|g4oficial)/.test(host)) {
    window.location.replace('/g4-store.html');
    return 'g4-store';
  }
  if (/(vhmultimarcas|vh-multimarcas|lojavh|vhstore|vh-store|vhcampos|vh-campos|vhoficial|vh-oficial)/.test(host)) {
    window.location.replace('/vh-multimarcas.html');
    return 'vh-multimarcas';
  }
  if (/(vtstore|vt-store|lojavtstore|lojavt|vtstorecabofrio|vtstoreoficial)/.test(host)) {
    window.location.replace('/vt-store.html');
    return 'vt-store';
  }
  if (/(arrhenius|harmonizacao|psodonto|ps-odonto|odonto|dentista)/.test(host)) {
    return 'dr-arrhenius-lima';
  }
  if (/(luck833|slots|cassino|pgsoft|tigrinho)/.test(host)) {
    return 'luck833';
  }
  if (/(gcmemfoco|gcm-em-foco)/.test(host)) {
    return 'gcmemfoco';
  }
  if (/(academiapro|formacaopro|codigozeropro|metodopro|devmobile)/.test(host)) {
    return 'formacaopro';
  }
  if (/(codigozero|segredodosdevs|mentoria)/.test(host)) {
    return 'mentoria';
  }
  if (/(victorcreator|victor-creator|victordias|victor-dias|victordev|criacaodesites)/.test(host)) {
    return 'victor-dias';
  }
  if (/(doceflor|nanna|shana)/.test(host)) {
    return 'doceflorloja';
  }
  if (/bielcell/.test(host)) {
    return 'bielcell-oficial';
  }
  if (/(mirante|lojamirante|camiseta)/.test(host)) {
    return 'mirante';
  }

  // Default domain root opens luck833 Slots directly without slug suffix
  return DEFAULT_PUBLIC_SLUG;
}

function AppContent() {
  const [publicSlug, setPublicSlug] = useState<string | null>(resolvePublicSlugFromLocation);
  const [newsArticleSlug, setNewsArticleSlug] = useState<string | null>(
    resolveNewsArticleSlugFromLocation,
  );

  useEffect(() => {
    const handlePopState = () => {
      setPreviewSite(null);
      setPublicSlug(resolvePublicSlugFromLocation());
      setNewsArticleSlug(resolveNewsArticleSlugFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Light / Dark theme preference (saved in localStorage)
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (publicSlug) {
      document.documentElement.classList.remove('dark');
      return;
    }
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage refusal
    }
  }, [isDark, publicSlug]);

  const [publicSite, setPublicSite] = useState<PublicSiteRecord | null>(null);
  const [publicLoading, setPublicLoading] = useState(Boolean(publicSlug));

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<AdminSection>(() => {
    if (typeof window === 'undefined') return 'overview';
    const sec = new URLSearchParams(window.location.search).get('section');
    if (sec && ['overview', 'orders', 'sites', 'clients', 'payments', 'plans'].includes(sec)) {
      return sec as AdminSection;
    }
    return 'overview';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [alreadySeeded, setAlreadySeeded] = useState(false);

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [receivingAccounts, setReceivingAccounts] = useState<ReceivingAccountRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [storeCheckouts, setStoreCheckouts] = useState<StoreCheckoutRecord[]>([]);

  const [siteModalOpen, setSiteModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<SiteRecord | null>(null);
  const [previewSite, setPreviewSite] = useState<PublicSiteRecord | null>(null);
  const [quickAddClient, setQuickAddClient] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    if (
      !publicSlug ||
      isMentorshipSlug(publicSlug) ||
      isGuideSlug(publicSlug) ||
      isReelSlug(publicSlug) ||
      isDemoSlug(publicSlug) ||
      isTermuxDemoSlug(publicSlug) ||
      isDevStudioSlug(publicSlug) ||
      isAcademySlug(publicSlug) ||
      isVideoStudioSlug(publicSlug) ||
      isMiranteSlug(publicSlug) ||
      isNewsPortalSlug(publicSlug) ||
      isGamingSlug(publicSlug) ||
      isCasinoAdminSlug(publicSlug) ||
      isMySitesSlug(publicSlug) ||
      isPsOdontoSlug(publicSlug)
    ) {
      setPublicLoading(false);
      return;
    }
    let active = true;
    setPublicLoading(true);
    fetchPublicSite(publicSlug)
      .then((res) => {
        if (!active) return;
        const normalizedSlug = publicSlug.trim().toLowerCase();
        if (
          !res &&
          (normalizedSlug === 'doceflorloja' ||
            normalizedSlug === 'doce-flor-loja' ||
            normalizedSlug === 'lojashana' ||
            normalizedSlug === 'loja-shana' ||
            normalizedSlug === 'lojananna' ||
            normalizedSlug === 'loja-nanna')
        ) {
          setPublicSite({
            slug: 'doceflorloja',
            name: 'doceflorloja',
            category: 'Roupas femininas',
            city: 'Campos dos Goytacazes',
            neighborhood: 'Pelinca',
            whatsapp: '21997857815',
            address: 'Pelinca Square Center 2° Piso',
            hours: 'Seg a Sáb · 09h às 19h',
            description:
              'Moda feminina com vestidos, conjuntos e macaquinhos do P ao GG.',
            accentColor: '#D61F69',
            coverImage: '/assets/aistudio/AISelect_20261222_143507_Instagram_fb979317.jpg',
            devices: [],
            published: true,
            ownerId: '6Z3fsl4pwEgNYPVfMxcfI6xDvRj1',
          });
          return;
        }
        if (
          !res &&
          (normalizedSlug === 'bielcell' ||
            normalizedSlug === 'bielcell-oficial' ||
            normalizedSlug.includes('bielcell'))
        ) {
          setPublicSite({
            slug: 'bielcell-oficial',
            name: 'bielcell.oficial',
            category: 'Apple (iOS) e iPhones',
            city: 'Campos dos Goytacazes',
            neighborhood: 'Turf club',
            whatsapp: '21997857815',
            address: 'Rua Sebastião Rangel',
            hours: 'Seg a Sáb · 09h às 19h',
            description:
              'Especialistas em smartphones Apple (iOS). Aparelhos originais com garantia, nota fiscal e parcelamento em até 12x.',
            accentColor: '#2563EB',
            coverImage: '/assets/aistudio/AISelect_20261222_162708_Instagram_f208d6dc.jpg',
            devices: [
              {
                name: 'iPhone 16 Pro',
                price: 6890,
                brand: 'iOS',
                storage: '256GB',
                condition: 'Lacrado',
              },
              {
                name: 'iPhone 15',
                price: 4290,
                brand: 'iOS',
                storage: '128GB',
                condition: 'Lacrado',
              },
            ],
            published: true,
            ownerId: '6Z3fsl4pwEgNYPVfMxcfI6xDvRj1',
          });
          return;
        }
        setPublicSite(res);
      })
      .finally(() => {
        if (active) setPublicLoading(false);
      });
    return () => {
      active = false;
    };
  }, [publicSlug]);

  const openAdminPanel = useCallback((section?: AdminSection) => {
    if (section) {
      setActiveSection(section);
    }
    setPreviewSite(null);
    setPublicSlug(null);
    if (window.location.pathname.toLowerCase() !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openPublicStorefront = useCallback((slug: string = DEFAULT_PUBLIC_SLUG) => {
    const normalized = slug.trim() || DEFAULT_PUBLIC_SLUG;
    const targetUrl =
      normalized === DEFAULT_PUBLIC_SLUG ? '/' : `/${encodeURIComponent(normalized)}`;
    setPreviewSite(null);
    setPublicSlug(normalized);
    if (window.location.pathname !== targetUrl || window.location.search) {
      window.history.pushState({}, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const ok = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified,
          ADMIN_BOOTSTRAP_EMAIL,
        );
        setIsAdmin(ok);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(async (uid: string) => {
    setDataLoading(true);
    try {
      const result = await fetchAllAdminData(uid);
      setClients(result.clients);
      setPlans(result.plans);
      setSites(result.sites);
      setPayments(result.payments);
      setReceivingAccounts(result.receivingAccounts);
      setWithdrawals(result.withdrawals);
      setOrders(result.orders);
      setStoreCheckouts(result.storeCheckouts);
      setAlreadySeeded(result.alreadySeeded);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!publicSlug && authReady && user && isAdmin) {
      loadData(user.uid);
    }
  }, [publicSlug, authReady, user, isAdmin, loadData]);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Falha ao autenticar com o Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Não foi possível entrar com o Google. Tente novamente.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setClients([]);
    setPlans([]);
    setSites([]);
    setPayments([]);
    setReceivingAccounts([]);
    setWithdrawals([]);
    setOrders([]);
    setStoreCheckouts([]);
  };

  const handleSeedDemo = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedExampleElectronicsStores(user.uid);
      await loadData(user.uid);
      showToast('Lojas de exemplo Apple (iOS) carregadas com sucesso.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveSite = async (input: SiteInput, editing?: SiteRecord) => {
    if (!user) return;
    if (editing) {
      await updateSite(editing.id, editing.slug, user.uid, input);
      showToast('Site atualizado com sucesso.');
    } else {
      await createSite(user.uid, input);
      showToast('Novo site salvo e sincronizado.');
    }
    await loadData(user.uid);
  };

  const handleDeleteSite = async (site: SiteRecord) => {
    if (!user) return;
    await deleteSite(site.id, site.slug);
    await loadData(user.uid);
    showToast('Site removido.');
  };

  const handleCreateClient = async (input: ClientInput) => {
    if (!user) return;
    await createClient(user.uid, input);
    await loadData(user.uid);
    showToast('Cliente cadastrado.');
  };

  const handleUpdateClient = async (id: string, input: ClientInput) => {
    if (!user) return;
    await updateClient(id, input);
    await loadData(user.uid);
    showToast('Cliente atualizado.');
  };

  const handleDeleteClient = async (id: string) => {
    if (!user) return;
    await deleteClient(id);
    await loadData(user.uid);
    showToast('Cliente removido.');
  };

  const handleCreatePayment = async (input: PaymentInput) => {
    if (!user) return;
    await createPayment(user.uid, input);
    await loadData(user.uid);
    showToast('Cobrança registrada.');
  };

  const handleUpdatePayment = async (id: string, input: PaymentInput) => {
    if (!user) return;
    await updatePayment(id, input);
    await loadData(user.uid);
    showToast('Pagamento atualizado.');
  };

  const handleDeletePayment = async (id: string) => {
    if (!user) return;
    await deletePayment(id);
    await loadData(user.uid);
    showToast('Cobrança removida.');
  };

  const handleCreatePlan = async (input: PlanInput) => {
    if (!user) return;
    await createPlan(user.uid, input);
    await loadData(user.uid);
    showToast('Plano criado.');
  };

  const handleUpdatePlan = async (id: string, input: PlanInput) => {
    if (!user) return;
    await updatePlan(id, input);
    await loadData(user.uid);
    showToast('Plano atualizado.');
  };

  const handleDeletePlan = async (id: string) => {
    if (!user) return;
    await deletePlan(id);
    await loadData(user.uid);
    showToast('Plano removido.');
  };

  const handleCreateReceivingAccount = async (input: ReceivingAccountInput) => {
    if (!user) return;
    await createReceivingAccount(user.uid, input, receivingAccounts);
    await loadData(user.uid);
    showToast('Instituição de recebimento adicionada.');
  };

  const handleUpdateReceivingAccount = async (id: string, input: ReceivingAccountInput) => {
    if (!user) return;
    await updateReceivingAccount(id, input, receivingAccounts);
    await loadData(user.uid);
    showToast('Instituição atualizada.');
  };

  const handleSetDefaultReceivingAccount = async (id: string) => {
    if (!user) return;
    await setDefaultReceivingAccount(id, receivingAccounts);
    await loadData(user.uid);
    showToast('Instituição principal atualizada.');
  };

  const handleDeleteReceivingAccount = async (id: string) => {
    if (!user) return;
    await deleteReceivingAccount(id);
    await loadData(user.uid);
    showToast('Instituição removida.');
  };

  const handleCreateWithdrawal = async (input: WithdrawalInput) => {
    if (!user) return;
    await createWithdrawal(user.uid, input);
    await loadData(user.uid);
    showToast('Saque registrado com sucesso.');
  };

  const handleCompleteWithdrawal = async (id: string, notes: string) => {
    if (!user) return;
    await completeWithdrawal(id, notes);
    await loadData(user.uid);
    showToast('Saque marcado como concluído.');
  };

  const handleDeleteWithdrawal = async (id: string) => {
    if (!user) return;
    await deleteWithdrawal(id);
    await loadData(user.uid);
    showToast('Registro de saque removido.');
  };

  const handleUpdateOrderStatus = async (id: string, status: OrderStatus, notes: string) => {
    if (!user) return;
    await updateOrderStatus(id, status, notes);
    await loadData(user.uid);
    showToast('Status do pedido atualizado.');
  };

  const handleDeleteOrder = async (id: string) => {
    if (!user) return;
    await deleteOrder(id);
    await loadData(user.uid);
    showToast('Pedido removido.');
  };

  const handleSaveStoreCheckout = async (input: StoreCheckoutInput) => {
    if (!user) return;
    await saveStoreCheckout(user.uid, input);
    await loadData(user.uid);
    showToast('Configurações de pagamento da vitrine salvas.');
  };

  const openPreviewFromSite = (site: SiteRecord) => {
    setPreviewSite({
      slug: site.slug,
      name: site.name,
      category: site.category,
      city: site.city,
      neighborhood: site.neighborhood,
      whatsapp: site.whatsapp,
      address: site.address,
      hours: site.hours,
      description: site.description,
      accentColor: site.accentColor,
      coverImage: site.coverImage,
      devices: site.devices,
      published: site.status === 'active',
      ownerId: site.ownerId,
    });
  };

  if (publicSlug) {
    if (isPsOdontoSlug(publicSlug)) {
      return <PsOdontoPage />;
    }
    if (isMySitesSlug(publicSlug)) {
      return <MySitesHubPage />;
    }
    if (isCasinoAdminSlug(publicSlug)) {
      return <CasinoAdminDashboard />;
    }
    if (isGamingSlug(publicSlug)) {
      return <GamingLobbyPage />;
    }
    if (isNewsPortalSlug(publicSlug)) {
      return <NewsPortalPage initialArticleSlug={newsArticleSlug} />;
    }
    if (isMiranteSlug(publicSlug)) {
      return <MiranteProductPage />;
    }
    if (isVideoStudioSlug(publicSlug)) {
      return <VideoStudioPage />;
    }
    if (isAcademySlug(publicSlug)) {
      return <AcademyMentorshipPage />;
    }
    if (isDevStudioSlug(publicSlug)) {
      return <DeveloperStudioPage />;
    }
    if (isTermuxDemoSlug(publicSlug)) {
      return <TermuxDemoRecorderPage />;
    }
    if (isDemoSlug(publicSlug)) {
      return <StoreDemoSimulatorPage />;
    }
    if (isReelSlug(publicSlug)) {
      return <ReelRecorderPage />;
    }
    if (isGuideSlug(publicSlug)) {
      return <TermuxGuidePage />;
    }
    if (isMentorshipSlug(publicSlug)) {
      return <TechMentorshipPage />;
    }
    if (publicLoading) {
      return (
        <div className="min-h-screen bg-[#070706] text-zinc-300 flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-[#2C2820] border-t-[#EAD69F] rounded-full animate-spin" />
          <p className="text-xs font-medium text-zinc-400">Carregando vitrine...</p>
        </div>
      );
    }
    if (!publicSite) {
      return (
        <div className="min-h-screen bg-[#070706] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#0F0F0D] border border-[#2C2820] rounded-2xl p-8 text-center">
            <Globe className="w-8 h-8 text-[#EAD69F] mx-auto mb-3" />
            <h1 className="font-display text-lg font-semibold text-white mb-2">
              Vitrine indisponível
            </h1>
            <p className="text-sm text-zinc-400 mb-6">
              Não foi possível carregar a loja <span className="font-mono text-[#EAD69F]">/{publicSlug}</span>{' '}
              no momento. Verifique sua conexão ou confirme no painel se ela está com status{' '}
              <strong className="font-semibold text-white">Ativo</strong>.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#090907] bg-[#EAD69F] rounded-xl hover:bg-[#DFC682] cursor-pointer"
              >
                Tentar novamente
              </button>
              {isAdmin && (
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    openAdminPanel('overview');
                  }}
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-zinc-200 border border-[#353026] rounded-xl hover:border-[#6B5A37]"
                >
                  Abrir painel
                </a>
              )}
            </div>
          </div>
        </div>
      );
    }
    return (
      <PublicStorefront
        site={publicSite}
        isAdminAuthenticated={Boolean(user && isAdmin)}
        onOpenAdmin={openAdminPanel}
      />
    );
  }

  if (previewSite) {
    return (
      <PublicStorefront
        site={previewSite}
        isPreview
        onClosePreview={() => setPreviewSite(null)}
      />
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f4f6fa] dark:bg-[#0b1120] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <LoginView
        onSignIn={handleSignIn}
        loading={authLoading}
        error={authError}
        onOpenStorefront={() => openPublicStorefront()}
      />
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f4f6fa] dark:bg-[#0b1120] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
          <ShieldAlert className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto mb-3" />
          <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
            Acesso restrito ao administrador
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
            Você está conectado como{' '}
            <span className="font-medium text-slate-900 dark:text-white">{user.email}</span>.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Apenas a conta administradora autorizada pode acessar os clientes, planos e cobranças.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openPublicStorefront()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              Ver vitrine
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
      {NAV_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-3 mb-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {group.title}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    onSelect?.();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6fa] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* SkillPath-style Adaptive Light/Dark Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            VitrineGestor
          </span>
        </div>

        {renderSidebarNav()}

        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <button
            type="button"
            onClick={() => openPublicStorefront('meus-sites')}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-950 rounded-xl transition-colors cursor-pointer"
          >
            <FolderKanban className="w-3.5 h-3.5 shrink-0" />
            Todos Meus Sites (/meus-sites)
          </button>
          <button
            type="button"
            onClick={() =>
              openPublicStorefront(
                sites.find((s) => s.slug === DEFAULT_PUBLIC_SLUG)?.slug ||
                  sites.find((s) => s.status === 'active')?.slug ||
                  DEFAULT_PUBLIC_SLUG,
              )
            }
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-950 rounded-xl transition-colors cursor-pointer"
          >
            <Store className="w-3.5 h-3.5" />
            Abrir vitrine
          </button>
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {user.displayName || 'Administrador'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white dark:bg-slate-900 flex flex-col z-10 border-r border-slate-200 dark:border-slate-800">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <Smartphone className="w-3.5 h-3.5" />
                </div>
                <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                  VitrineGestor
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 dark:text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarNav(() => setMobileMenuOpen(false))}
            <div className="p-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 rounded-xl cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">Painel</span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-slate-900 dark:text-white truncate">
                {SECTION_TITLES[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              title={isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
              aria-label={isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => loadData(user.uid)}
              title="Atualizar dados"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() =>
                openPublicStorefront(
                  sites.find((s) => s.slug === DEFAULT_PUBLIC_SLUG)?.slug ||
                    sites.find((s) => s.status === 'active')?.slug ||
                    DEFAULT_PUBLIC_SLUG,
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Abrir vitrine</span>
              <span className="sm:hidden">Vitrine</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingSite(null);
                setSiteModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo site
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto">
          {dataLoading && sites.length === 0 && clients.length === 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewSection
                  sites={sites}
                  clients={clients}
                  payments={payments}
                  orders={orders}
                  alreadySeeded={alreadySeeded}
                  seeding={seeding}
                  isDark={isDark}
                  onSeedDemo={handleSeedDemo}
                  onCreateSite={() => {
                    setEditingSite(null);
                    setSiteModalOpen(true);
                  }}
                  onNavigateSites={() => setActiveSection('sites')}
                  onNavigatePayments={() => setActiveSection('payments')}
                  onPreviewSite={openPreviewFromSite}
                  onOpenMySitesHub={() => openPublicStorefront('meus-sites')}
                />
              )}

              {activeSection === 'orders' && (
                <OrdersSection
                  orders={orders}
                  sites={sites}
                  storeCheckouts={storeCheckouts}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onDeleteOrder={handleDeleteOrder}
                  onSaveStoreCheckout={handleSaveStoreCheckout}
                />
              )}

              {activeSection === 'sites' && (
                <SitesSection
                  sites={sites}
                  onCreate={() => {
                    setEditingSite(null);
                    setSiteModalOpen(true);
                  }}
                  onEdit={(site) => {
                    setEditingSite(site);
                    setSiteModalOpen(true);
                  }}
                  onPreview={openPreviewFromSite}
                  onDelete={handleDeleteSite}
                  onOpenMySitesHub={() => openPublicStorefront('meus-sites')}
                />
              )}

              {activeSection === 'clients' && (
                <ClientsSection
                  clients={clients}
                  sites={sites}
                  onCreateClient={handleCreateClient}
                  onUpdateClient={handleUpdateClient}
                  onDeleteClient={handleDeleteClient}
                  forceOpenModal={quickAddClient}
                  onModalClosed={() => setQuickAddClient(false)}
                />
              )}

              {activeSection === 'payments' && (
                <PaymentsSection
                  payments={payments}
                  orders={orders}
                  sites={sites}
                  clients={clients}
                  receivingAccounts={receivingAccounts}
                  withdrawals={withdrawals}
                  storeCheckouts={storeCheckouts}
                  onCreatePayment={handleCreatePayment}
                  onUpdatePayment={handleUpdatePayment}
                  onDeletePayment={handleDeletePayment}
                  onCreateReceivingAccount={handleCreateReceivingAccount}
                  onUpdateReceivingAccount={handleUpdateReceivingAccount}
                  onSetDefaultReceivingAccount={handleSetDefaultReceivingAccount}
                  onDeleteReceivingAccount={handleDeleteReceivingAccount}
                  onCreateWithdrawal={handleCreateWithdrawal}
                  onCompleteWithdrawal={handleCompleteWithdrawal}
                  onDeleteWithdrawal={handleDeleteWithdrawal}
                  onSaveStoreCheckout={handleSaveStoreCheckout}
                />
              )}

              {activeSection === 'plans' && (
                <PlansSection
                  plans={plans}
                  sites={sites}
                  onCreatePlan={handleCreatePlan}
                  onUpdatePlan={handleUpdatePlan}
                  onDeletePlan={handleDeletePlan}
                />
              )}
            </>
          )}
        </main>
      </div>

      {siteModalOpen && (
        <SiteEditorModal
          site={editingSite}
          clients={clients}
          plans={plans}
          onClose={() => {
            setSiteModalOpen(false);
            setEditingSite(null);
          }}
          onSave={handleSaveSite}
          onQuickCreateClient={() => {
            setSiteModalOpen(false);
            setActiveSection('clients');
            setQuickAddClient(true);
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-800 dark:border-blue-500">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
