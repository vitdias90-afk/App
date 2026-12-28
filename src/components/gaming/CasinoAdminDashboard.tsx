import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FolderKanban,
  KeyRound,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  RECEIVING_INSTITUTIONS,
} from '../../lib/constants';
import {
  CasinoDepositRecord,
  CasinoDepositStatus,
  CasinoGatewayConfigRecord,
  CasinoGatewayMode,
  CasinoPlayerWithdrawalRecord,
  CasinoTreasuryWithdrawalRecord,
  createAdminManualDeposit,
  createAdminTreasuryWithdrawal,
  deleteCasinoDeposit,
  deleteAdminTreasuryWithdrawal,
  fetchAllCasinoTreasuryData,
  PixKeyType,
  saveCasinoGatewayConfig,
  updateAdminTreasuryWithdrawalStatus,
  updateCasinoDepositStatus,
  updateCasinoPlayerWithdrawalStatus,
} from '../../lib/casinoTreasuryService';
import { auth, googleProvider, testConnection } from '../../lib/firebase';
import { checkIsAdminUser } from '../../lib/firestoreService';
import { formatCredits } from '../../lib/gamingHubStore';
import { buildPixEmvPayload, generatePixQrDataUrl } from '../../lib/pixEmv';

type AdminTab = 'deposits' | 'treasury' | 'player_withdrawals' | 'gateway';

interface GatewayServerStatus {
  provider: string;
  pspConfigured: boolean;
  hasWebhookSecret: boolean;
  webhookUrl: string;
}

const PIX_KEY_TYPES: { id: PixKeyType; label: string }[] = [
  { id: 'cpf', label: 'CPF' },
  { id: 'cnpj', label: 'CNPJ' },
  { id: 'email', label: 'E-mail' },
  { id: 'telefone', label: 'Telefone / Celular' },
  { id: 'aleatoria', label: 'Chave Aleatória' },
];

function formatDateBr(iso?: string): string {
  if (!iso) return 'Agora';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CasinoAdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('deposits');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [config, setConfig] = useState<CasinoGatewayConfigRecord | null>(null);
  const [deposits, setDeposits] = useState<CasinoDepositRecord[]>([]);
  const [playerWithdrawals, setPlayerWithdrawals] = useState<CasinoPlayerWithdrawalRecord[]>([]);
  const [treasuryWithdrawals, setTreasuryWithdrawals] = useState<CasinoTreasuryWithdrawalRecord[]>([]);
  const [serverGatewayStatus, setServerGatewayStatus] = useState<GatewayServerStatus | null>(null);

  const [depositFilter, setDepositFilter] = useState<'all' | CasinoDepositStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [manualModalOpen, setManualModalOpen] = useState(false);

  // Manual deposit state
  const [manualPlayerName, setManualPlayerName] = useState('');
  const [manualPlayerId, setManualPlayerId] = useState('250744218');
  const [manualAmount, setManualAmount] = useState<number>(100);
  const [manualNotes, setManualNotes] = useState('');

  // Treasury withdrawal form
  const [wdAmount, setWdAmount] = useState<number>(50);
  const [wdPixKeyType, setWdPixKeyType] = useState<PixKeyType>('cpf');
  const [wdPixKey, setWdPixKey] = useState('');
  const [wdRecipientName, setWdRecipientName] = useState('');
  const [wdBankName, setWdBankName] = useState('Nubank');
  const [wdStatus, setWdStatus] = useState<'completed' | 'processing'>('completed');
  const [wdNotes, setWdNotes] = useState('');

  // Gateway configuration form
  const [cfgEnabled, setCfgEnabled] = useState(true);
  const [cfgBrandName, setCfgBrandName] = useState('luck833');
  const [cfgPixKeyType, setCfgPixKeyType] = useState<PixKeyType>('cpf');
  const [cfgPixKey, setCfgPixKey] = useState('');
  const [cfgPixHolder, setCfgPixHolder] = useState('');
  const [cfgPixCity, setCfgPixCity] = useState('SAO PAULO');
  const [cfgBankName, setCfgBankName] = useState('Mercado Pago');
  const [cfgMinDeposit, setCfgMinDeposit] = useState(10);
  const [cfgMaxDeposit, setCfgMaxDeposit] = useState(25000);
  const [cfgGatewayMode, setCfgGatewayMode] = useState<CasinoGatewayMode>('manual_pix');
  const [previewQrUrl, setPreviewQrUrl] = useState<string>('');
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  useEffect(() => {
    testConnection();
    fetch('/api/casino/gateway-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: GatewayServerStatus | null) => {
        if (data) setServerGatewayStatus(data);
      })
      .catch(() => undefined);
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

  const loadData = useCallback(async (uid: string) => {
    setLoading(true);
    try {
      const data = await fetchAllCasinoTreasuryData(uid);
      setConfig(data.config);
      setDeposits(data.deposits);
      setPlayerWithdrawals(data.playerWithdrawals);
      setTreasuryWithdrawals(data.treasuryWithdrawals);

      if (data.config) {
        const cfg = data.config;
        setCfgEnabled(cfg.enabled);
        setCfgBrandName(cfg.brandName);
        setCfgPixKeyType(cfg.pixKeyType);
        setCfgPixKey(cfg.pixKey);
        setCfgPixHolder(cfg.pixHolder);
        setCfgPixCity(cfg.pixCity);
        setCfgBankName(cfg.bankName);
        setCfgMinDeposit(cfg.minDeposit);
        setCfgMaxDeposit(cfg.maxDeposit);
        setCfgGatewayMode(cfg.gatewayMode);
        if (cfg.pixKey) setWdPixKey((prev) => prev || cfg.pixKey);
        if (cfg.pixHolder) setWdRecipientName((prev) => prev || cfg.pixHolder);
        if (cfg.pixKeyType) setWdPixKeyType(cfg.pixKeyType);
        if (cfg.bankName) setWdBankName(cfg.bankName);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao carregar dados do painel.', 'err');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      loadData(user.uid);
    }
  }, [authReady, user, isAdmin, loadData]);

  // Live preview of the EMV Pix QR Code when admin configures their Pix key
  useEffect(() => {
    if (!cfgPixKey.trim()) {
      setPreviewQrUrl('');
      return;
    }
    const emv = buildPixEmvPayload({
      pixKey: cfgPixKey.trim(),
      merchantName: cfgPixHolder.trim() || cfgBrandName.trim() || 'IMPERIOWIN',
      merchantCity: cfgPixCity.trim() || 'SAO PAULO',
      amount: 50,
      txid: 'TESTE50',
    });
    generatePixQrDataUrl(emv)
      .then(setPreviewQrUrl)
      .catch(() => setPreviewQrUrl(''));
  }, [cfgPixKey, cfgPixHolder, cfgBrandName, cfgPixCity]);

  const metrics = useMemo(() => {
    const confirmedDeposits = deposits.filter((d) => d.status === 'confirmed');
    const pendingDeposits = deposits.filter((d) => d.status === 'pending_pix');
    const totalConfirmed = confirmedDeposits.reduce((acc, d) => acc + d.amount, 0);
    const totalPending = pendingDeposits.reduce((acc, d) => acc + d.amount, 0);
    const totalAdminWithdrawn = treasuryWithdrawals
      .filter((w) => w.status !== 'cancelled')
      .reduce((acc, w) => acc + w.amount, 0);
    const totalPlayerPaidOut = playerWithdrawals
      .filter((w) => w.status === 'paid')
      .reduce((acc, w) => acc + w.amount, 0);
    const availableTreasury = Math.max(
      0,
      Number((totalConfirmed - totalAdminWithdrawn - totalPlayerPaidOut).toFixed(2)),
    );

    return {
      totalConfirmed,
      confirmedCount: confirmedDeposits.length,
      totalPending,
      pendingCount: pendingDeposits.length,
      totalAdminWithdrawn,
      totalPlayerPaidOut,
      availableTreasury,
    };
  }, [deposits, treasuryWithdrawals, playerWithdrawals]);

  const filteredDeposits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deposits.filter((d) => {
      if (depositFilter !== 'all' && d.status !== depositFilter) return false;
      if (!q) return true;
      return (
        d.playerName.toLowerCase().includes(q) ||
        d.playerId.toLowerCase().includes(q) ||
        d.referenceCode.toLowerCase().includes(q) ||
        d.playerContact.toLowerCase().includes(q)
      );
    });
  }, [deposits, depositFilter, searchQuery]);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg.includes('popup-blocked')) {
        setAuthError(
          'O navegador bloqueou a janela do Google. Libere os pop-ups ou clique em "Abrir Painel em Nova Aba" logo abaixo.',
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError(
          'Não foi possível entrar com o Google neste quadro. Tente novamente ou abra o painel em uma nova aba.',
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoToCasino = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      window.history.pushState({}, '', '/jogos');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGoToMySites = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      window.history.pushState({}, '', '/meus-sites');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setDeposits([]);
    setTreasuryWithdrawals([]);
    setPlayerWithdrawals([]);
  };

  const handleUpdateDeposit = async (id: string, status: CasinoDepositStatus) => {
    if (!user) return;
    setSaving(true);
    try {
      const note =
        status === 'confirmed'
          ? `Recebimento confirmado por ${user.email || 'Admin'}`
          : status === 'cancelled'
            ? 'Cancelado pelo administrador'
            : '';
      await updateCasinoDepositStatus(id, status, note);
      await loadData(user.uid);
      showToast(
        status === 'confirmed'
          ? 'Depósito confirmado e somado ao saldo disponível!'
          : 'Status do depósito atualizado.',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Falha ao atualizar depósito.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDeposit = async (id: string) => {
    if (!user) return;
    setSaving(true);
    try {
      await deleteCasinoDeposit(id);
      await loadData(user.uid);
      showToast('Registro de depósito removido.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao excluir depósito.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateManualDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (manualAmount < 5 || manualAmount > 50000) {
      showToast('Informe um valor entre R$ 5,00 e R$ 50.000,00.', 'err');
      return;
    }
    setSaving(true);
    try {
      await createAdminManualDeposit({
        playerId: manualPlayerId.trim() || '250744218',
        playerName: manualPlayerName.trim() || 'Jogador VIP',
        playerContact: '',
        amount: manualAmount,
        bonusAmount: 0,
        method: 'Pix Confirmado',
        status: 'confirmed',
        adminNotes: manualNotes.trim() || 'Lançamento manual no caixa',
      });
      setManualModalOpen(false);
      setManualPlayerName('');
      setManualNotes('');
      await loadData(user.uid);
      showToast(`Entrada de ${formatCredits(manualAmount)} adicionada ao caixa!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao lançar depósito.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleTreasuryWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (wdAmount <= 0 || wdAmount > metrics.availableTreasury) {
      showToast(
        `Saldo insuficiente em caixa. Disponível: ${formatCredits(metrics.availableTreasury)}.`,
        'err',
      );
      return;
    }
    if (wdPixKey.trim().length < 3 || wdRecipientName.trim().length < 2) {
      showToast('Preencha sua chave Pix e o nome do titular recebedor.', 'err');
      return;
    }

    setSaving(true);
    try {
      await createAdminTreasuryWithdrawal(user.uid, {
        amount: wdAmount,
        pixKeyType: wdPixKeyType,
        pixKey: wdPixKey.trim(),
        recipientName: wdRecipientName.trim(),
        bankName: wdBankName.trim() || 'Pix',
        status: wdStatus,
        notes: wdNotes.trim() || `Retirada administrativa via ${wdBankName}`,
      });
      setWdNotes('');
      await loadData(user.uid);
      showToast(`Saque de ${formatCredits(wdAmount)} registrado com sucesso!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao registrar saque.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!cfgPixHolder.trim()) {
      showToast('Informe o nome completo do titular recebedor do Pix.', 'err');
      return;
    }
    setSaving(true);
    try {
      await saveCasinoGatewayConfig(user.uid, {
        enabled: cfgEnabled,
        brandName: cfgBrandName.trim() || 'ImperioWin',
        pixKeyType: cfgPixKeyType,
        pixKey: cfgPixKey.trim(),
        pixHolder: cfgPixHolder.trim(),
        pixCity: cfgPixCity.trim().toUpperCase() || 'SAO PAULO',
        bankName: cfgBankName.trim() || 'Pix',
        minDeposit: cfgMinDeposit,
        maxDeposit: cfgMaxDeposit,
        gatewayMode: cfgGatewayMode,
      });
      await loadData(user.uid);
      showToast('Chave Pix recebedora salva! Os depósitos em /jogos já usam essa conta.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Falha ao salvar configuração Pix.', 'err');
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0B0F17] flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-slate-700 border-t-[#E0B45B] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#111622] border border-white/10 rounded-2xl p-7 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#E0B45B]/15 border border-[#E0B45B]/40 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[#E0B45B]" />
            </div>
            <div>
              <h1 className="font-display text-lg font-extrabold text-white">
                Tesouraria & Caixa · Admin
              </h1>
              <p className="text-xs text-slate-400">
                Controle de depósitos Pix e saques do proprietário
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#090C12] border border-white/10 p-3.5 text-xs text-slate-300 space-y-1.5">
            <p className="font-semibold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Acesso exclusivo com conta Google verificada
            </p>
            <p className="text-slate-400">
              Somente o administrador autorizado (<span className="font-mono text-slate-200">{ADMIN_BOOTSTRAP_EMAIL}</span>) acessa saldos, extratos de jogadores e retiradas Pix.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-red-950/70 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignIn}
            className="w-full min-h-[46px] rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {authLoading ? 'Conectando...' : 'Entrar com Google Administrador'}
          </button>

          <div className="space-y-2">
            <a
              href="/admin-cassino"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[40px] rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2"
            >
              <ArrowUpRight className="w-4 h-4 text-[#E0B45B]" />
              Abrir Painel em Nova Aba (Recomendado no Celular)
            </a>

            <a
              href="/jogos"
              onClick={handleGoToCasino}
              className="w-full min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para Plataforma de Jogos (/jogos)
            </a>
            <a
              href="/meus-sites"
              onClick={handleGoToMySites}
              className="w-full min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#E0B45B] flex items-center justify-center gap-2"
            >
              <FolderKanban className="w-4 h-4" />
              Central de Todos Meus Sites (/meus-sites)
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#111622] border border-white/10 rounded-2xl p-7 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="font-display text-lg font-extrabold text-white">
            Acesso Restrito ao Proprietário
          </h1>
          <p className="text-xs text-slate-300">
            Conta conectada: <span className="font-mono text-white">{user.email}</span>
          </p>
          <p className="text-xs text-slate-400">
            Esta área financeira só pode ser aberta pela conta administradora autorizada.
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <a
              href="/jogos"
              onClick={handleGoToCasino}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white"
            >
              Voltar aos Jogos
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 rounded-xl bg-[#E0B45B] text-[#090B10] text-xs font-extrabold cursor-pointer"
            >
              Trocar Conta Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#0F1420]/95 backdrop-blur border-b border-white/10 px-4 sm:px-6">
        <div className="max-w-[1360px] mx-auto h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/jogos"
              onClick={handleGoToCasino}
              className="h-9 px-3 rounded-xl bg-white/6 hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Voltar ao Cassino</span>
            </a>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                Painel Administrativo & Tesouraria Pix
              </h1>
              <p className="text-[11px] text-slate-400 truncate hidden sm:block">
                {user.email} · Sincronizado em nuvem
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/meus-sites"
              onClick={handleGoToMySites}
              className="h-9 px-3 rounded-xl bg-[#161D2C] border border-white/10 hover:border-[#E0B45B]/50 text-xs font-semibold text-[#E0B45B] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Meus Sites</span>
            </a>
            <button
              type="button"
              onClick={() => loadData(user.uid)}
              className="h-9 px-3 rounded-xl bg-[#161D2C] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setWdAmount(metrics.availableTreasury > 0 ? metrics.availableTreasury : 50);
                setTab('treasury');
              }}
              className="h-9 px-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Banknote className="w-4 h-4" />
              <span>Sacar Caixa</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              title="Sair"
              className="h-9 w-9 rounded-xl bg-[#161D2C] border border-white/10 hover:border-red-400/50 text-slate-300 hover:text-red-300 flex items-center justify-center cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Operational Honesty & Mode Notice */}
        <section className="rounded-2xl bg-[#111622] border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                  serverGatewayStatus?.pspConfigured
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {serverGatewayStatus?.pspConfigured
                  ? `Gateway PSP Conectado (${serverGatewayStatus.provider})`
                  : 'Modo Pix Direto + Conferência Manual'}
              </span>
              {config?.pixKey ? (
                <span className="text-[11px] font-mono text-emerald-300">
                  Chave ativa: {config.pixKey}
                </span>
              ) : (
                <span className="text-[11px] text-amber-300 font-semibold">
                  Configure sua chave Pix na aba &ldquo;Chave Pix &amp; Gateway&rdquo;
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Cada depósito feito pelos jogadores em <span className="font-mono text-white">/jogos</span> é gravado aqui. Quando sua chave Pix está configurada, o QR Code gerado vai direto para sua conta bancária; após confirmar a entrada, o valor soma no{' '}
              <strong className="text-white">Saldo Disponível</strong> para você registrar seus saques. Para liquidação automática sem aprovação manual, conecte credenciais de um gateway PSP (Mercado Pago/Asaas) no servidor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTab('gateway')}
            className="h-10 px-4 rounded-xl bg-[#1A2234] hover:bg-[#232E45] border border-white/15 text-xs font-bold text-white shrink-0 cursor-pointer inline-flex items-center gap-2"
          >
            <KeyRound className="w-4 h-4 text-[#E0B45B]" />
            Configurar Minha Chave Pix
          </button>
        </section>

        {/* KPI Cards Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#111622] border border-emerald-500/35 rounded-2xl p-4 space-y-1">
            <span className="text-xs font-semibold text-slate-400">
              Saldo Disponível para Saque
            </span>
            <p className="font-mono text-2xl font-extrabold text-emerald-400 tabular-nums">
              {formatCredits(metrics.availableTreasury)}
            </p>
            <p className="text-[11px] text-slate-400">
              Caixa líquido (Confirmados - Retiradas)
            </p>
          </div>

          <div className="bg-[#111622] border border-white/10 rounded-2xl p-4 space-y-1">
            <span className="text-xs font-semibold text-slate-400">
              Total Depositado (Confirmado)
            </span>
            <p className="font-mono text-2xl font-extrabold text-white tabular-nums">
              {formatCredits(metrics.totalConfirmed)}
            </p>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              {metrics.confirmedCount} depósitos confirmados
            </p>
          </div>

          <div className="bg-[#111622] border border-white/10 rounded-2xl p-4 space-y-1">
            <span className="text-xs font-semibold text-slate-400">
              Depósitos Pendentes (Pix)
            </span>
            <p className="font-mono text-2xl font-extrabold text-amber-400 tabular-nums">
              {formatCredits(metrics.totalPending)}
            </p>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              {metrics.pendingCount} aguardando sua confirmação
            </p>
          </div>

          <div className="bg-[#111622] border border-white/10 rounded-2xl p-4 space-y-1">
            <span className="text-xs font-semibold text-slate-400">
              Total Sacado por Você
            </span>
            <p className="font-mono text-2xl font-extrabold text-sky-400 tabular-nums">
              {formatCredits(metrics.totalAdminWithdrawn)}
            </p>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              {treasuryWithdrawals.length} retiradas registradas
            </p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/10">
          {[
            { id: 'deposits' as const, label: `Depósitos Recebidos (${deposits.length})`, icon: ArrowDownLeft },
            { id: 'treasury' as const, label: 'Sacar Dinheiro (Tesouraria)', icon: Banknote },
            {
              id: 'player_withdrawals' as const,
              label: `Saques de Jogadores (${playerWithdrawals.length})`,
              icon: Users,
            },
            { id: 'gateway' as const, label: 'Chave Pix & Gateway', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#E0B45B] text-[#090B10]'
                    : 'bg-[#111622] text-slate-300 border border-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PLAYER DEPOSITS */}
        {tab === 'deposits' && (
          <section className="bg-[#111622] border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all' as const, label: 'Todos' },
                  { id: 'pending_pix' as const, label: `Pendentes (${metrics.pendingCount})` },
                  { id: 'confirmed' as const, label: `Confirmados (${metrics.confirmedCount})` },
                  { id: 'cancelled' as const, label: 'Cancelados' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDepositFilter(f.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                      depositFilter === f.id
                        ? 'bg-white text-[#090B10]'
                        : 'bg-[#182032] text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar jogador, ID ou código..."
                    className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#090C12] border border-white/10 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setManualModalOpen(true)}
                  className="h-9 px-3.5 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Lançar Entrada
                </button>
              </div>
            </div>

            {filteredDeposits.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <CreditCard className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-sm font-bold text-white">Nenhum depósito registrado ainda</p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Assim que um jogador gerar ou confirmar um depósito Pix na tela /jogos, o valor aparecerá automaticamente aqui para sua conferência e saque.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0D121C] text-slate-400">
                      <th className="py-3 px-4 font-semibold">Ref / Data</th>
                      <th className="py-3 px-4 font-semibold">Jogador</th>
                      <th className="py-3 px-4 font-semibold">Método</th>
                      <th className="py-3 px-4 font-semibold text-right">Valor Pix</th>
                      <th className="py-3 px-4 font-semibold text-right">Bônus</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredDeposits.map((dep) => (
                      <tr key={dep.id} className="hover:bg-white/[0.03]">
                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-white">{dep.referenceCode}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {formatDateBr(dep.createdAt)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{dep.playerName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            ID #{dep.playerId} {dep.playerContact ? `· ${dep.playerContact}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{dep.method}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">
                          {formatCredits(dep.amount)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-400 tabular-nums">
                          +{formatCredits(dep.bonusAmount)}
                        </td>
                        <td className="py-3 px-4">
                          {dep.status === 'confirmed' ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Confirmado no Caixa
                            </span>
                          ) : dep.status === 'pending_pix' ? (
                            <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                              <Clock className="w-3.5 h-3.5" />
                              Aguardando Conferência
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-red-400">
                              <XCircle className="w-3.5 h-3.5" />
                              Cancelado
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {dep.status !== 'confirmed' && (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleUpdateDeposit(dep.id, 'confirmed')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                              >
                                Confirmar Pix
                              </button>
                            )}
                            {dep.status === 'pending_pix' && (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleUpdateDeposit(dep.id, 'cancelled')}
                                className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 font-semibold text-[11px] cursor-pointer"
                              >
                                Cancelar
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleDeleteDeposit(dep.id)}
                              title="Excluir registro"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: ADMIN TREASURY WITHDRAWAL */}
        {tab === 'treasury' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleTreasuryWithdraw}
              className="lg:col-span-5 bg-[#111622] border border-white/10 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-white">
                    Sacar Saldo do Caixa
                  </h2>
                  <p className="text-xs text-slate-400">
                    Disponível:{' '}
                    <span className="font-mono font-bold text-emerald-400 tabular-nums">
                      {formatCredits(metrics.availableTreasury)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWdAmount(metrics.availableTreasury)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 cursor-pointer"
                >
                  Sacar Tudo
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Valor do Saque (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0.01}
                  max={Math.max(0.01, metrics.availableTreasury)}
                  value={wdAmount}
                  onChange={(e) => setWdAmount(Number(e.target.value) || 0)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 font-mono text-base font-bold text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Tipo de Chave</label>
                  <select
                    value={wdPixKeyType}
                    onChange={(e) => setWdPixKeyType(e.target.value as PixKeyType)}
                    className="w-full h-11 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                  >
                    {PIX_KEY_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Banco Destino</label>
                  <select
                    value={wdBankName}
                    onChange={(e) => setWdBankName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                  >
                    {RECEIVING_INSTITUTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Sua Chave Pix de Destino
                </label>
                <input
                  type="text"
                  required
                  value={wdPixKey}
                  onChange={(e) => setWdPixKey(e.target.value)}
                  placeholder="CPF, CNPJ, E-mail, Celular ou Chave Aleatória"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Nome do Titular da Conta
                </label>
                <input
                  type="text"
                  required
                  value={wdRecipientName}
                  onChange={(e) => setWdRecipientName(e.target.value)}
                  placeholder="Seu nome completo ou razão social"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Situação</label>
                  <select
                    value={wdStatus}
                    onChange={(e) => setWdStatus(e.target.value as 'completed' | 'processing')}
                    className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  >
                    <option value="completed">Transferência Concluída</option>
                    <option value="processing">Em Processamento</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Observação</label>
                  <input
                    type="text"
                    value={wdNotes}
                    onChange={(e) => setWdNotes(e.target.value)}
                    placeholder="Opcional"
                    className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || metrics.availableTreasury <= 0}
                className="w-full h-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Registrando...' : `Registrar Saque de ${formatCredits(wdAmount)}`}
              </button>
            </form>

            <div className="lg:col-span-7 bg-[#111622] border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="font-display text-sm font-extrabold text-white">
                  Histórico de Saques do Administrador
                </h2>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {treasuryWithdrawals.length} registros
                </span>
              </div>

              {treasuryWithdrawals.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Building2 className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-sm font-bold text-white">Nenhum saque da tesouraria ainda</p>
                  <p className="text-xs text-slate-400">
                    Confirme depósitos recebidos e utilize o formulário ao lado para registrar retiradas para sua conta Pix.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/8">
                  {treasuryWithdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <ArrowUpRight className="w-4 h-4 text-sky-400 shrink-0" />
                          <span className="text-xs font-bold text-white truncate">
                            {w.bankName} · {w.recipientName}
                          </span>
                          <span
                            className={`text-[11px] font-bold ${
                              w.status === 'completed'
                                ? 'text-emerald-400'
                                : w.status === 'processing'
                                  ? 'text-amber-400'
                                  : 'text-red-400'
                            }`}
                          >
                            {w.status === 'completed'
                              ? 'Concluído'
                              : w.status === 'processing'
                                ? 'Em processamento'
                                : 'Cancelado'}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-slate-400 truncate">
                          Chave ({w.pixKeyType}): {w.pixKey} · {formatDateBr(w.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm font-extrabold text-white tabular-nums">
                          {formatCredits(w.amount)}
                        </span>
                        {w.status === 'processing' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateAdminTreasuryWithdrawalStatus(w.id, 'completed', w.notes);
                              await loadData(user.uid);
                              showToast('Saque marcado como concluído.');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Concluir
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteAdminTreasuryWithdrawal(w.id);
                            await loadData(user.uid);
                            showToast('Registro de saque removido.');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: PLAYER WITHDRAWAL REQUESTS */}
        {tab === 'player_withdrawals' && (
          <section className="bg-[#111622] border border-white/10 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10">
              <h2 className="font-display text-sm font-extrabold text-white">
                Solicitações de Saque dos Jogadores
              </h2>
              <p className="text-xs text-slate-400">
                Pedidos enviados pelos jogadores na aba &ldquo;Sacar Pix&rdquo; em /jogos
              </p>
            </div>
            {playerWithdrawals.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400">
                Nenhuma solicitação de saque de jogador registrada até o momento.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0D121C] text-slate-400">
                      <th className="py-3 px-4 font-semibold">Data</th>
                      <th className="py-3 px-4 font-semibold">Jogador</th>
                      <th className="py-3 px-4 font-semibold">Chave Pix</th>
                      <th className="py-3 px-4 font-semibold text-right">Valor</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {playerWithdrawals.map((pw) => (
                      <tr key={pw.id} className="hover:bg-white/[0.03]">
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {formatDateBr(pw.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-white">{pw.playerName}</span>{' '}
                          <span className="font-mono text-slate-400">#{pw.playerId}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-300">{pw.pixKey}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">
                          {formatCredits(pw.amount)}
                        </td>
                        <td className="py-3 px-4 font-bold">
                          {pw.status === 'paid' ? (
                            <span className="text-emerald-400">Pago</span>
                          ) : pw.status === 'rejected' ? (
                            <span className="text-red-400">Recusado</span>
                          ) : (
                            <span className="text-amber-400">Pendente</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {pw.status === 'pending' && (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateCasinoPlayerWithdrawalStatus(
                                    pw.id,
                                    'paid',
                                    'Pago pelo administrador',
                                  );
                                  await loadData(user.uid);
                                  showToast('Saque de jogador marcado como pago.');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] cursor-pointer"
                              >
                                Marcar Pago
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateCasinoPlayerWithdrawalStatus(
                                    pw.id,
                                    'rejected',
                                    'Recusado pelo administrador',
                                  );
                                  await loadData(user.uid);
                                  showToast('Solicitação recusada.');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-white/8 text-slate-300 font-semibold text-[11px] cursor-pointer"
                              >
                                Recusar
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 4: GATEWAY & RECEIVING PIX CONFIG */}
        {tab === 'gateway' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveGateway}
              className="lg:col-span-7 bg-[#111622] border border-white/10 rounded-2xl p-5 space-y-4"
            >
              <div className="border-b border-white/10 pb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-extrabold text-white">
                    Sua Conta Pix Recebedora
                  </h2>
                  <p className="text-xs text-slate-400">
                    Os jogadores que depositarem em /jogos receberão um QR Code EMV oficial para esta chave Pix.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfgEnabled}
                    onChange={(e) => setCfgEnabled(e.target.checked)}
                    className="accent-emerald-500 w-4 h-4"
                  />
                  Ativo
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Nome da Casa / Recebedor
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={cfgBrandName}
                    onChange={(e) => setCfgBrandName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Instituição / Banco
                  </label>
                  <select
                    value={cfgBankName}
                    onChange={(e) => setCfgBankName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  >
                    {RECEIVING_INSTITUTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Tipo da Chave</label>
                  <select
                    value={cfgPixKeyType}
                    onChange={(e) => setCfgPixKeyType(e.target.value as PixKeyType)}
                    className="w-full h-11 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  >
                    {PIX_KEY_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Chave Pix (CPF, CNPJ, E-mail, Celular ou Aleatória)
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={cfgPixKey}
                    onChange={(e) => setCfgPixKey(e.target.value)}
                    placeholder="Ex: 000.000.000-00 ou sua@chave.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 font-mono text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Nome Completo do Titular Pix
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={cfgPixHolder}
                    onChange={(e) => setCfgPixHolder(e.target.value)}
                    placeholder="Ex: VICTOR DIAS"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Cidade do Titular
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={cfgPixCity}
                    onChange={(e) => setCfgPixCity(e.target.value)}
                    placeholder="SAO PAULO"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Mínimo (R$)</label>
                  <input
                    type="number"
                    min={5}
                    max={1000}
                    value={cfgMinDeposit}
                    onChange={(e) => setCfgMinDeposit(Number(e.target.value) || 10)}
                    className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 font-mono text-xs text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Máximo (R$)</label>
                  <input
                    type="number"
                    min={10}
                    max={50000}
                    value={cfgMaxDeposit}
                    onChange={(e) => setCfgMaxDeposit(Number(e.target.value) || 25000)}
                    className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 font-mono text-xs text-white"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Modo Operacional</label>
                  <select
                    value={cfgGatewayMode}
                    onChange={(e) => setCfgGatewayMode(e.target.value as CasinoGatewayMode)}
                    className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
                  >
                    <option value="manual_pix">Pix Direto + Aprovação</option>
                    <option value="psp_api">Gateway PSP Automático</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full h-11 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Salvando...' : 'Salvar Conta Pix Recebedora'}
              </button>
            </form>

            {/* Right Column: Live QR Preview + PSP Integration Guide */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#111622] border border-white/10 rounded-2xl p-5 text-center space-y-3">
                <h3 className="font-display text-sm font-extrabold text-white">
                  Prévia do QR Code Pix (R$ 50,00)
                </h3>
                {previewQrUrl ? (
                  <img
                    src={previewQrUrl}
                    alt="QR Code Pix configurado"
                    className="w-40 h-40 mx-auto rounded-xl bg-white p-2"
                  />
                ) : (
                  <div className="w-40 h-40 mx-auto rounded-xl bg-[#090C12] border border-white/10 flex flex-col items-center justify-center text-slate-500 gap-2">
                    <QrCode className="w-10 h-10" />
                    <span className="text-[11px] px-3">Preencha sua chave Pix ao lado</span>
                  </div>
                )}
                <p className="text-[11px] text-slate-400">
                  Titular: <strong className="text-white">{cfgPixHolder || 'Não definido'}</strong> · {cfgBankName}
                </p>
              </div>

              <div className="bg-[#111622] border border-white/10 rounded-2xl p-5 space-y-3">
                <h3 className="font-display text-sm font-extrabold text-white">
                  Integração Automática com Gateway (PSP)
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Para baixar depósitos automaticamente sem confirmar manualmente, adicione as variáveis abaixo nos <strong className="text-white">Segredos do Servidor (.env)</strong> (nunca salve tokens privados no navegador):
                </p>
                <div className="rounded-xl bg-[#090C12] border border-white/10 p-3 font-mono text-[11px] text-slate-300 space-y-1">
                  <div>PIX_PSP_PROVIDER=&quot;mercadopago&quot;</div>
                  <div>PIX_PSP_ACCESS_TOKEN=&quot;APP_USR-...&quot;</div>
                  <div>PIX_PSP_WEBHOOK_SECRET=&quot;sua_chave_secreta&quot;</div>
                </div>
                {serverGatewayStatus?.webhookUrl && (
                  <div className="flex items-center gap-2 bg-[#090C12] border border-white/10 rounded-xl p-2.5">
                    <span className="font-mono text-[11px] text-slate-400 truncate flex-1">
                      {serverGatewayStatus.webhookUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(serverGatewayStatus.webhookUrl).catch(() => undefined);
                        setCopiedWebhook(true);
                        window.setTimeout(() => setCopiedWebhook(false), 1800);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedWebhook ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Webhook
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Manual Deposit Modal */}
      {manualModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateManualDeposit}
            className="w-full max-w-md bg-[#111622] border border-white/15 rounded-2xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-white">
                Lançar Depósito Confirmado no Caixa
              </h2>
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Nome do Jogador</label>
              <input
                type="text"
                value={manualPlayerName}
                onChange={(e) => setManualPlayerName(e.target.value)}
                placeholder="Ex: Lucas Silva"
                className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">ID do Jogador</label>
                <input
                  type="text"
                  value={manualPlayerId}
                  onChange={(e) => setManualPlayerId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 font-mono text-xs text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">Valor (R$)</label>
                <input
                  type="number"
                  min={5}
                  max={50000}
                  step="0.01"
                  value={manualAmount}
                  onChange={(e) => setManualAmount(Number(e.target.value) || 0)}
                  className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 font-mono text-xs text-white"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Observação</label>
              <input
                type="text"
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                placeholder="Ex: Pix recebido no banco"
                className="w-full h-10 px-3 rounded-xl bg-[#090C12] border border-white/15 text-xs text-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                className="h-10 px-4 rounded-xl bg-white/8 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
              >
                Confirmar Entrada
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border text-xs font-bold shadow-2xl ${
            toast.kind === 'ok'
              ? 'bg-[#10261B] border-emerald-400/50 text-emerald-200'
              : 'bg-[#2C1216] border-red-400/50 text-red-200'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
