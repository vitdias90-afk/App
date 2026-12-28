import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUpRight,
  BookmarkCheck,
  Check,
  Cloud,
  CloudOff,
  Copy,
  ExternalLink,
  FolderKanban,
  Gamepad2,
  Globe,
  Layers,
  LogOut,
  Newspaper,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ADMIN_BOOTSTRAP_EMAIL } from '../lib/constants';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import { checkIsAdminUser, fetchAllAdminData } from '../lib/firestoreService';
import { getPublicSiteShareUrl } from '../lib/formatters';
import {
  BUILT_IN_CREATED_SITES,
  createSavedSite,
  deleteSavedSite,
  fetchSavedSites,
  getLocalCustomSites,
  getLocalPinnedBuiltIns,
  SAVED_SITE_CATEGORY_LABELS,
  SAVED_SITE_STATUS_LABELS,
  saveLocalCustomSites,
  saveLocalPinnedBuiltIns,
  SavedSiteCategory,
  SavedSiteInput,
  SavedSiteRecord,
  SavedSiteStatus,
  updateSavedSite,
} from '../lib/savedSitesService';
import { SiteRecord } from '../types';

type HubFilterTab = 'all' | 'pinned' | SavedSiteCategory | 'saved';

interface UnifiedHubItem {
  id: string;
  source: 'builtin' | 'storefront' | 'cloud' | 'local';
  title: string;
  pathOrUrl: string;
  displayUrl: string;
  aliases: string[];
  category: SavedSiteCategory;
  status: SavedSiteStatus;
  description: string;
  notes: string;
  pinned: boolean;
  isExternal: boolean;
  cloudRecord?: SavedSiteRecord;
}

const CATEGORY_ORDER: SavedSiteCategory[] = [
  'jogos',
  'lojas',
  'portais',
  'mentorias',
  'paineis',
  'outros',
];

const STATUS_TEXT_CLASS: Record<SavedSiteStatus, string> = {
  ativo: 'text-emerald-400',
  em_criacao: 'text-amber-400',
  pausado: 'text-rose-400',
};

function navigateSpa(path: string): void {
  const target = path.startsWith('/') ? path : `/${path}`;
  window.history.pushState({}, '', target);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getCategoryIcon(category: SavedSiteCategory) {
  switch (category) {
    case 'jogos':
      return Gamepad2;
    case 'lojas':
      return ShoppingBag;
    case 'portais':
      return Newspaper;
    case 'mentorias':
      return Sparkles;
    case 'paineis':
      return Layers;
    default:
      return Globe;
  }
}

function mapSiteStatusToSavedStatus(status: SiteRecord['status']): SavedSiteStatus {
  if (status === 'active') return 'ativo';
  if (status === 'paused') return 'pausado';
  return 'em_criacao';
}

function isExternalLink(pathOrUrl: string): boolean {
  return /^https?:\/\//i.test(pathOrUrl.trim());
}

function buildCopyUrl(pathOrUrl: string): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return window.location.origin;
  if (isExternalLink(trimmed)) return trimmed;
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${window.location.origin}${normalized}`;
}

export function MySitesHubPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSites, setSavedSites] = useState<SavedSiteRecord[]>([]);
  const [storefrontSites, setStorefrontSites] = useState<SiteRecord[]>([]);
  const [localSites, setLocalSites] = useState<SavedSiteRecord[]>(() => getLocalCustomSites());
  const [pinnedBuiltIns, setPinnedBuiltIns] = useState<Set<string>>(() => getLocalPinnedBuiltIns());

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<HubFilterTab>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<{
    source: 'cloud' | 'local';
    id: string;
  } | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formPathOrUrl, setFormPathOrUrl] = useState('');
  const [formCategory, setFormCategory] = useState<SavedSiteCategory>('lojas');
  const [formStatus, setFormStatus] = useState<SavedSiteStatus>('ativo');
  const [formDescription, setFormDescription] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formPinned, setFormPinned] = useState(true);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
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
    return unsub;
  }, []);

  const loadCloudData = useCallback(
    async (uid: string) => {
      setLoading(true);
      try {
        const [cloudRows, adminData] = await Promise.all([
          fetchSavedSites(uid),
          fetchAllAdminData(uid).catch(() => null),
        ]);
        setSavedSites(cloudRows);
        if (adminData?.sites) {
          setStorefrontSites(adminData.sites);
        }
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Não foi possível carregar os sites da nuvem.',
          'err',
        );
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (authReady && user && isAdmin) {
      loadCloudData(user.uid);
    }
  }, [authReady, user, isAdmin, loadCloudData]);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Conta Google conectada. Seus sites agora ficam salvos na nuvem.');
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
        setAuthError(
          'O navegador bloqueou a janela do Google. Abra esta página em uma nova aba para entrar e sincronizar.',
        );
      } else if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Não foi possível conectar com o Google agora. Tente abrir em nova aba.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSavedSites([]);
    setStorefrontSites([]);
    showToast('Sessão encerrada.');
  };

  const toggleBuiltInPin = (id: string) => {
    setPinnedBuiltIns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      saveLocalPinnedBuiltIns(next);
      return next;
    });
  };

  const toggleSavedPin = async (item: UnifiedHubItem) => {
    if (item.source === 'builtin' || item.source === 'storefront') {
      toggleBuiltInPin(item.id);
      return;
    }
    const nextPinned = !item.pinned;
    if (item.source === 'cloud' && item.cloudRecord && user && isAdmin) {
      try {
        await updateSavedSite(item.cloudRecord.id, {
          title: item.cloudRecord.title,
          pathOrUrl: item.cloudRecord.pathOrUrl,
          category: item.cloudRecord.category,
          description: item.cloudRecord.description,
          notes: item.cloudRecord.notes,
          pinned: nextPinned,
          status: item.cloudRecord.status,
        });
        await loadCloudData(user.uid);
      } catch {
        showToast('Erro ao atualizar favorito na nuvem.', 'err');
      }
      return;
    }
    if (item.source === 'local') {
      const updated = localSites.map((s) =>
        s.id === item.id ? { ...s, pinned: nextPinned } : s,
      );
      setLocalSites(updated);
      saveLocalCustomSites(updated);
    }
  };

  const openCreateModal = (prefill?: Partial<SavedSiteInput>) => {
    setEditingRecord(null);
    setFormTitle(prefill?.title ?? '');
    setFormPathOrUrl(prefill?.pathOrUrl ?? '/');
    setFormCategory(prefill?.category ?? 'lojas');
    setFormStatus(prefill?.status ?? 'ativo');
    setFormDescription(prefill?.description ?? '');
    setFormNotes(prefill?.notes ?? '');
    setFormPinned(prefill?.pinned ?? true);
    setModalOpen(true);
  };

  const openEditModal = (item: UnifiedHubItem) => {
    if (item.source === 'cloud' && item.cloudRecord) {
      setEditingRecord({ source: 'cloud', id: item.cloudRecord.id });
      setFormTitle(item.cloudRecord.title);
      setFormPathOrUrl(item.cloudRecord.pathOrUrl);
      setFormCategory(item.cloudRecord.category);
      setFormStatus(item.cloudRecord.status);
      setFormDescription(item.cloudRecord.description);
      setFormNotes(item.cloudRecord.notes);
      setFormPinned(item.cloudRecord.pinned);
      setModalOpen(true);
      return;
    }
    if (item.source === 'local') {
      setEditingRecord({ source: 'local', id: item.id });
      setFormTitle(item.title);
      setFormPathOrUrl(item.pathOrUrl);
      setFormCategory(item.category);
      setFormStatus(item.status);
      setFormDescription(item.description);
      setFormNotes(item.notes);
      setFormPinned(item.pinned);
      setModalOpen(true);
      return;
    }
    // Pre-fill a new saved bookmark with notes from a built-in/storefront site
    openCreateModal({
      title: item.title,
      pathOrUrl: item.pathOrUrl,
      category: item.category,
      status: item.status,
      description: item.description,
      notes: item.notes,
      pinned: true,
    });
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formPathOrUrl.trim()) {
      showToast('Preencha pelo menos o nome e o link/rota do site.', 'err');
      return;
    }
    const payload: SavedSiteInput = {
      title: formTitle.trim(),
      pathOrUrl: formPathOrUrl.trim(),
      category: formCategory,
      status: formStatus,
      description: formDescription.trim(),
      notes: formNotes.trim(),
      pinned: formPinned,
    };

    setSaving(true);
    try {
      if (user && isAdmin) {
        if (editingRecord?.source === 'cloud') {
          await updateSavedSite(editingRecord.id, payload);
          showToast('Site atualizado na sua conta Google.');
        } else {
          await createSavedSite(user.uid, payload);
          showToast('Site salvo na nuvem com sucesso.');
        }
        await loadCloudData(user.uid);
      } else {
        // Local persistence fallback when signed out
        if (editingRecord?.source === 'local') {
          const next = localSites.map((item) =>
            item.id === editingRecord.id
              ? { ...item, ...payload }
              : item,
          );
          setLocalSites(next);
          saveLocalCustomSites(next);
          showToast('Site atualizado neste navegador. Conecte o Google para salvar na nuvem.');
        } else {
          const newLocal: SavedSiteRecord = {
            id: `local_${Date.now().toString(36)}`,
            ...payload,
            ownerId: 'local',
            createdAt: new Date().toISOString(),
          };
          const next = [newLocal, ...localSites];
          setLocalSites(next);
          saveLocalCustomSites(next);
          showToast('Salvo neste navegador! Entre com Google para sincronizar entre aparelhos.');
        }
      }
      setModalOpen(false);
      setEditingRecord(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar site.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (item: UnifiedHubItem) => {
    setConfirmDeleteId(null);
    if (item.source === 'cloud' && item.cloudRecord && user && isAdmin) {
      try {
        await deleteSavedSite(item.cloudRecord.id);
        await loadCloudData(user.uid);
        showToast('Item removido da nuvem.');
      } catch {
        showToast('Erro ao remover item.', 'err');
      }
      return;
    }
    if (item.source === 'local') {
      const next = localSites.filter((s) => s.id !== item.id);
      setLocalSites(next);
      saveLocalCustomSites(next);
      showToast('Item removido.');
    }
  };

  const handleCopy = async (item: UnifiedHubItem) => {
    try {
      await navigator.clipboard.writeText(buildCopyUrl(item.pathOrUrl));
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {
      showToast('Não foi possível copiar o link.', 'err');
    }
  };

  const unifiedItems = useMemo<UnifiedHubItem[]>(() => {
    const builtInSlugs = new Set(
      BUILT_IN_CREATED_SITES.flatMap((b) => [
        b.path.replace(/^\/+/, '').toLowerCase(),
        ...b.aliases.map((a) => a.replace(/^\/+/, '').toLowerCase()),
      ]),
    );

    const builtInList: UnifiedHubItem[] = BUILT_IN_CREATED_SITES.map((b) => ({
      id: b.id,
      source: 'builtin',
      title: b.title,
      pathOrUrl: b.path,
      displayUrl: b.path,
      aliases: b.aliases,
      category: b.category,
      status: b.status,
      description: b.description,
      notes: b.highlightNote,
      pinned: pinnedBuiltIns.has(b.id),
      isExternal: false,
    }));

    const storefrontList: UnifiedHubItem[] = storefrontSites
      .filter((s) => !builtInSlugs.has(s.slug.toLowerCase()))
      .map((s) => {
        const shareUrl = getPublicSiteShareUrl(s.slug, s.domain);
        const path = `/${s.slug}`;
        return {
          id: `storefront_${s.id}`,
          source: 'storefront',
          title: s.name,
          pathOrUrl: s.domain ? shareUrl : path,
          displayUrl: s.domain ? shareUrl.replace(/^https?:\/\//, '') : path,
          aliases: [],
          category: 'lojas',
          status: mapSiteStatusToSavedStatus(s.status),
          description: s.description || `${s.category} · ${s.city}`,
          notes: `Cliente: ${s.clientName}${s.whatsapp ? ` · WhatsApp: ${s.whatsapp}` : ''}`,
          pinned: pinnedBuiltIns.has(`storefront_${s.id}`),
          isExternal: Boolean(s.domain),
        };
      });

    const cloudList: UnifiedHubItem[] = savedSites.map((c) => ({
      id: c.id,
      source: 'cloud',
      title: c.title,
      pathOrUrl: c.pathOrUrl,
      displayUrl: c.pathOrUrl.replace(/^https?:\/\//i, ''),
      aliases: [],
      category: c.category,
      status: c.status,
      description: c.description,
      notes: c.notes,
      pinned: c.pinned,
      isExternal: isExternalLink(c.pathOrUrl),
      cloudRecord: c,
    }));

    const localList: UnifiedHubItem[] = localSites.map((l) => ({
      id: l.id,
      source: 'local',
      title: l.title,
      pathOrUrl: l.pathOrUrl,
      displayUrl: l.pathOrUrl.replace(/^https?:\/\//i, ''),
      aliases: [],
      category: l.category,
      status: l.status,
      description: l.description,
      notes: l.notes,
      pinned: l.pinned,
      isExternal: isExternalLink(l.pathOrUrl),
    }));

    return [...cloudList, ...localList, ...storefrontList, ...builtInList];
  }, [savedSites, localSites, storefrontSites, pinnedBuiltIns]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return unifiedItems
      .filter((item) => {
        if (activeTab === 'pinned' && !item.pinned) return false;
        if (activeTab === 'saved' && item.source !== 'cloud' && item.source !== 'local') {
          return false;
        }
        if (
          activeTab !== 'all' &&
          activeTab !== 'pinned' &&
          activeTab !== 'saved' &&
          item.category !== activeTab
        ) {
          return false;
        }
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.pathOrUrl.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q) ||
          item.aliases.some((a) => a.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return 0;
      });
  }, [unifiedItems, activeTab, search]);

  const groupedSections = useMemo(() => {
    if (activeTab !== 'all') {
      return [
        {
          id: activeTab,
          label:
            activeTab === 'pinned'
              ? 'Favoritos & Fixados'
              : activeTab === 'saved'
                ? 'Meus Links & Anotações Salvos'
                : SAVED_SITE_CATEGORY_LABELS[activeTab],
          items: filteredItems,
        },
      ].filter((g) => g.items.length > 0);
    }

    const pinned = filteredItems.filter((i) => i.pinned);
    const groups: { id: string; label: string; items: UnifiedHubItem[] }[] = [];
    if (pinned.length > 0) {
      groups.push({ id: 'pinned-top', label: 'Acesso Rápido (Fixados)', items: pinned });
    }
    for (const cat of CATEGORY_ORDER) {
      const items = filteredItems.filter((i) => i.category === cat);
      if (items.length > 0) {
        groups.push({
          id: cat,
          label: SAVED_SITE_CATEGORY_LABELS[cat],
          items,
        });
      }
    }
    return groups;
  }, [filteredItems, activeTab]);

  const metrics = useMemo(() => {
    const total = unifiedItems.length;
    const pinned = unifiedItems.filter((i) => i.pinned).length;
    const cloudCount = savedSites.length + storefrontSites.length;
    const categoriesActive = new Set(unifiedItems.map((i) => i.category)).size;
    return { total, pinned, cloudCount, categoriesActive };
  }, [unifiedItems, savedSites.length, storefrontSites.length]);

  const syncStatusLabel =
    user && isAdmin
      ? `Sincronizado na nuvem · ${user.email}`
      : 'Modo local · Entre com Google para salvar na nuvem';

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#0F1420]/95 backdrop-blur border-b border-white/10 px-4 sm:px-6">
        <div className="max-w-[1360px] mx-auto h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#161D2C] border border-white/10 text-[#E0B45B] flex items-center justify-center shrink-0">
              <FolderKanban className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                Central de Meus Sites
              </h1>
              <p className="text-[11px] text-slate-400 truncate hidden sm:block">
                {syncStatusLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateSpa('/admin')}
              className="h-9 px-3 rounded-xl bg-[#161D2C] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Painel Geral</span>
            </button>
            <button
              type="button"
              onClick={() => navigateSpa('/admin-cassino')}
              className="h-9 px-3 rounded-xl bg-[#161D2C] border border-white/10 hover:border-emerald-400/40 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tesouraria</span>
            </button>
            {user && isAdmin && (
              <button
                type="button"
                onClick={() => loadCloudData(user.uid)}
                title="Sincronizar novamente"
                className="h-9 w-9 rounded-xl bg-[#161D2C] border border-white/10 hover:border-white/25 text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="h-9 px-3.5 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Salvar Site</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Cloud Sync / Google Login Banner */}
        <section className="rounded-2xl bg-[#111622] border border-white/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold">
              {user && isAdmin ? (
                <>
                  <Cloud className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300">
                    Tudo salvo automaticamente na nuvem ({user.email})
                  </span>
                </>
              ) : (
                <>
                  <CloudOff className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-amber-300">
                    Todos os seus sites já estão listados abaixo — conecte o Google para salvar anotações na nuvem
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Aqui ficam reunidos em ordem todos os sites, lojas, jogos, mentorias e painéis administrativos que você criou. Use a estrela para fixar no topo ou clique em <strong className="text-slate-200">+ Salvar Site</strong> para guardar novos links, clientes e observações.
            </p>
            {authError && (
              <p className="text-xs text-rose-300 pt-1">{authError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {authReady && user && isAdmin ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="h-9 px-3.5 rounded-xl bg-[#161D2C] border border-white/10 hover:border-rose-400/40 text-xs font-semibold text-slate-300 hover:text-rose-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair da conta
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleSignIn}
                  className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {authLoading ? 'Conectando...' : 'Conectar Google Nuvem'}
                </button>
                <a
                  href="/meus-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 rounded-xl bg-[#161D2C] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#E0B45B]" />
                  Nova Aba
                </a>
              </>
            )}
          </div>
        </section>

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#111622] border border-white/10 p-4">
            <p className="text-[11px] font-medium text-slate-400 mb-1.5">Total Organizado</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {metrics.total}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Sites, lojas e painéis</p>
          </div>
          <div className="rounded-2xl bg-[#111622] border border-white/10 p-4">
            <p className="text-[11px] font-medium text-slate-400 mb-1.5">Fixados no Topo</p>
            <p className="font-mono text-2xl font-bold text-[#E0B45B] tabular-nums">
              {metrics.pinned}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Acesso rápido diário</p>
          </div>
          <div className="rounded-2xl bg-[#111622] border border-white/10 p-4">
            <p className="text-[11px] font-medium text-slate-400 mb-1.5">Categorias Ativas</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {metrics.categoriesActive}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Organização por setor</p>
          </div>
          <div className="rounded-2xl bg-[#111622] border border-white/10 p-4">
            <p className="text-[11px] font-medium text-slate-400 mb-1.5">Salvos na Nuvem</p>
            <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {metrics.cloudCount}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {user && isAdmin ? 'Vinculados ao Google' : 'Conecte para sincronizar'}
            </p>
          </div>
        </section>

        {/* Search & Category Tabs */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, rota (/jogos) ou nota..."
              className="w-full h-10 pl-10 pr-4 text-sm bg-[#111622] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B]/60 placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'pinned', label: 'Fixados' },
                { id: 'jogos', label: 'Jogos & Caixa' },
                { id: 'lojas', label: 'Lojas' },
                { id: 'portais', label: 'Portais' },
                { id: 'mentorias', label: 'Mentorias' },
                { id: 'paineis', label: 'Painéis' },
                { id: 'saved', label: 'Meus Salvos' },
              ] as { id: HubFilterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-9 px-3.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  activeTab === tab.id
                    ? 'bg-[#E0B45B] text-[#090B10] border-[#E0B45B]'
                    : 'bg-[#111622] text-slate-300 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* Organized Directory Groups */}
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl bg-[#111622] border border-white/10 p-12 text-center space-y-3">
            <BookmarkCheck className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-bold text-white">Nenhum site encontrado nesse filtro</p>
            <p className="text-xs text-slate-400">
              Limpe a busca ou clique em &ldquo;Salvar Site&rdquo; para adicionar um novo endereço.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedSections.map((group) => (
              <section key={group.id} className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h2 className="font-display text-sm font-extrabold text-white tracking-tight">
                    {group.label}
                  </h2>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {group.items.length} {group.items.length === 1 ? 'item' : 'itens'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {group.items.map((item) => {
                    const CategoryIcon = getCategoryIcon(item.category);
                    const isEditable = item.source === 'cloud' || item.source === 'local';
                    return (
                      <article
                        key={`${group.id}-${item.id}`}
                        className="rounded-2xl bg-[#111622] border border-white/10 hover:border-white/20 p-5 flex flex-col justify-between gap-4 transition-colors"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#161D2C] border border-white/10 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                                <CategoryIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-display text-sm font-bold text-white truncate">
                                  {item.title}
                                </h3>
                                <p className="text-[11px] text-slate-400 truncate">
                                  <span className={STATUS_TEXT_CLASS[item.status]}>
                                    {SAVED_SITE_STATUS_LABELS[item.status]}
                                  </span>
                                  {' · '}
                                  <span className="font-mono text-slate-300">{item.displayUrl}</span>
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleSavedPin(item)}
                              title={item.pinned ? 'Desafixar do topo' : 'Fixar no topo'}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                item.pinned
                                  ? 'bg-[#E0B45B]/15 border-[#E0B45B]/40 text-[#E0B45B]'
                                  : 'bg-transparent border-white/10 text-slate-500 hover:text-slate-200'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                            {item.description}
                          </p>

                          {(item.notes || item.aliases.length > 0) && (
                            <p className="text-[11px] text-slate-400 leading-relaxed truncate">
                              {item.notes ? item.notes : `Atalhos: ${item.aliases.join(' · ')}`}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-white/8 flex items-center justify-between gap-2">
                          {item.isExternal ? (
                            <a
                              href={item.pathOrUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-8 px-3 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Abrir Site
                            </a>
                          ) : (
                            <a
                              href={item.pathOrUrl}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateSpa(item.pathOrUrl);
                              }}
                              className="h-8 px-3 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Abrir
                            </a>
                          )}

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopy(item)}
                              title="Copiar link completo"
                              className="h-8 px-2.5 rounded-lg bg-[#161D2C] hover:bg-[#1E273B] border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-emerald-300">Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">Copiar</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title={isEditable ? 'Editar site e notas' : 'Salvar cópia com notas na nuvem'}
                              className="h-8 w-8 rounded-lg bg-[#161D2C] hover:bg-[#1E273B] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {isEditable && (
                              confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEntry(item)}
                                  className="h-8 px-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                >
                                  Confirmar
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  title="Excluir da lista"
                                  className="h-8 w-8 rounded-lg bg-[#161D2C] hover:bg-rose-950/60 border border-white/10 hover:border-rose-400/40 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Saved Site Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#111622] border border-white/15 overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">
                {editingRecord ? 'Editar Site & Anotações' : 'Salvar Site / Link Organizado'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Nome do Site ou Projeto *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex: Loja do João · iPhones ou Cassino VIP"
                  className="w-full h-10 px-3.5 text-sm bg-[#0B0F17] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Rota interna (/...) ou Link completo (https://...) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={formPathOrUrl}
                  onChange={(e) => setFormPathOrUrl(e.target.value)}
                  placeholder="Ex: /jogos ou https://meudominio.com.br"
                  className="w-full h-10 px-3.5 text-sm font-mono bg-[#0B0F17] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Categoria
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as SavedSiteCategory)}
                    className="w-full h-10 px-3 text-sm bg-[#0B0F17] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B]"
                  >
                    {CATEGORY_ORDER.map((cat) => (
                      <option key={cat} value={cat}>
                        {SAVED_SITE_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Situação
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as SavedSiteStatus)}
                    className="w-full h-10 px-3 text-sm bg-[#0B0F17] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B]"
                  >
                    <option value="ativo">No ar</option>
                    <option value="em_criacao">Em edição</option>
                    <option value="pausado">Pausado</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Descrição curta
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Para que serve este site ou qual cliente usa..."
                  className="w-full h-10 px-3.5 text-sm bg-[#0B0F17] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Anotações particulares (chave Pix, cliente, domínio, lembretes)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Anote aqui qualquer detalhe para não se perder depois..."
                  className="w-full p-3 text-sm bg-[#0B0F17] text-white border border-white/10 rounded-xl focus:outline-none focus:border-[#E0B45B] resize-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formPinned}
                  onChange={(e) => setFormPinned(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 accent-[#E0B45B]"
                />
                Fixar no bloco de Acesso Rápido no topo
              </label>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-xl bg-[#161D2C] hover:bg-[#1F293D] text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Salvando...' : editingRecord ? 'Salvar Alterações' : 'Salvar Site'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-xs font-bold shadow-xl border ${
            toast.kind === 'err'
              ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              : 'bg-[#111622] border-emerald-500/40 text-emerald-200'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
