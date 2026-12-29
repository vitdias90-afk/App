import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileCheck2,
  Flame,
  Gift,
  Headphones,
  Heart,
  Home,
  LogIn,
  Megaphone,
  Menu,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import heroBannerImg from '../assets/images/lobby_hero_banner_1798415515831.jpg';
import jackpotBannerImg from '../assets/images/lobby_banner_jackpot_1798416148736.jpg';
import telegramBannerImg from '../assets/images/lobby_banner_telegram_1798416136883.jpg';
import leaoCardImg from '../assets/images/leao_dourado_card_1798509245559.jpg';
import dragaoCardImg from '../assets/images/dragao_imperial_card_1798542799511.jpg';
import tigreCardImg from '../assets/images/game_card_tigre_1798415516316.jpg';
import olimpoCardImg from '../assets/images/game_card_olimpo_1798416134763.jpg';
import coelhoCardImg from '../assets/images/game_card_coelho_1798416135266.jpg';
import touroCardImg from '../assets/images/game_card_touro_1798416135503.jpg';
import ratoCardImg from '../assets/images/game_card_rato_1798416148093.jpg';
import docesCardImg from '../assets/images/game_card_doces_1798416136197.jpg';
import aviadorCardImg from '../assets/images/game_card_aviador_1798415516618.jpg';
import minasCardImg from '../assets/images/game_card_minas_1798415517701.jpg';
import roletaCardImg from '../assets/images/game_card_roleta_1798415517214.jpg';
import plinkoCardImg from '../assets/images/game_card_plinko_1798416135715.jpg';
import dadosCardImg from '../assets/images/game_card_dados_1798416137356.jpg';
import {
  CHEST_DEFINITIONS,
  DAILY_CHECKIN_REWARDS,
  formatCredits,
  GameCategory,
  GamingHubState,
  getDefaultState,
  getVipStatus,
  loadGamingHubState,
  LobbyGameItem,
  PlayerAccount,
  playTone,
  playWinFanfare,
  PROMO_CODES,
  recordDepositForPacing,
  saveGamingHubState,
  splitBrandName,
  THEME_PALETTES,
  todayDateKey,
  WITHDRAW_MIN_DEPOSIT,
} from '../lib/gamingHubStore';
import { onAuthStateChanged } from 'firebase/auth';
import { ADMIN_BOOTSTRAP_EMAIL } from '../lib/constants';
import { auth } from '../lib/firebase';
import { checkIsAdminUser } from '../lib/firestoreService';
import { ActiveGameArena } from './gaming/GamingGames';
import {
  AdvancedSettingsModal,
  AffiliateInviteModal,
  AuthModal,
  ChestsModal,
  EnterpriseVerificationModal,
  ProfileVipModal,
  WalletModal,
} from './gaming/GamingModals';
import {
  ReferralChestsButton,
  ReferralChestsModal,
  useReferralChests,
} from './gaming/ReferralChestsModal';
import { SVG_CARD_COVERS } from './gaming/unifiedSlotEngine';

const LOBBY_GAMES: LobbyGameItem[] = [
  {
    id: 'leao-dourado',
    engine: 'leao',
    provider: 'luck833 Originals',
    title: 'Leão Dourado · 833',
    subtitle: 'Carta da Sorte 10× · 5 linhas',
    category: 'fortune',
    isHot: true,
    isNew: true,
    maxMultiplier: '1.000×',
    rtpLabel: '97.4%',
    accentHex: '#E6B44C',
    imageUrl: leaoCardImg,
  },
  {
    id: 'dragao-imperial',
    engine: 'dragao',
    provider: 'luck833 9:16',
    title: 'Dragão Imperial 9:16',
    subtitle: 'Vertical Ouro · Demo R$ 1.000',
    category: 'fortune',
    isHot: true,
    isNew: true,
    maxMultiplier: '1.000×',
    rtpLabel: '97.6%',
    accentHex: '#F4C14E',
    imageUrl: dragaoCardImg,
  },
  {
    id: 'imperio-wild',
    engine: 'imperio-wild',
    provider: 'luck833 Motor Unificado',
    title: 'Império do Wild 3-4-3',
    subtitle: 'Multiplicadora na base com Wild',
    category: 'fortune',
    isHot: true,
    isNew: true,
    maxMultiplier: '1.000×',
    rtpLabel: '97.6%',
    accentHex: '#F59E0B',
    imageUrl: SVG_CARD_COVERS.imperioWild,
  },
  {
    id: 'coringa-real',
    engine: 'coringa-real',
    provider: 'luck833 Cartas',
    title: 'Coringa Real',
    subtitle: '5 cartas · HOLD · Coringa Wild',
    category: 'mesa',
    isHot: true,
    isNew: true,
    maxMultiplier: '100×',
    rtpLabel: '97.8%',
    accentHex: '#E11D48',
    imageUrl: SVG_CARD_COVERS.coringaReal,
  },
  {
    id: 'dragaozinho-yo',
    engine: 'dragaozinho-yo',
    provider: 'luck833 Motor Unificado',
    title: 'Dragãozinho Yo',
    subtitle: 'Orbes de fogo · Re-spin no centro',
    category: 'fortune',
    isNew: true,
    maxMultiplier: '800×',
    rtpLabel: '97.5%',
    accentHex: '#EA580C',
    imageUrl: SVG_CARD_COVERS.dragaozinhoYo,
  },
  {
    id: 'graca-coelho',
    engine: 'graca-coelho',
    provider: 'luck833 Motor Unificado',
    title: 'Graça do Coelho',
    subtitle: '5×3 · Cenouras douradas expansivas',
    category: 'fortune',
    isNew: true,
    maxMultiplier: '1.500×',
    rtpLabel: '97.4%',
    accentHex: '#10B981',
    imageUrl: SVG_CARD_COVERS.gracaCoelho,
  },
  {
    id: 'tigre-fortuna',
    engine: 'tigre',
    fortuneVariant: 'tigre',
    provider: 'PG Fortune',
    title: 'Tigre da Fortuna',
    subtitle: 'Carta 10× · 5 linhas',
    category: 'fortune',
    isHot: true,
    maxMultiplier: '2.500×',
    rtpLabel: '97.2%',
    accentHex: '#E0B45B',
    imageUrl: tigreCardImg,
  },
  {
    id: 'olimpo-zeus',
    engine: 'olimpo',
    provider: 'Pragmatic 6×5',
    title: 'Olimpo dos Deuses',
    subtitle: 'Cascata · Orbs até 50×',
    category: 'cascade',
    isHot: true,
    isNew: true,
    maxMultiplier: '5.000×',
    rtpLabel: '97.5%',
    accentHex: '#38BDF8',
    imageUrl: olimpoCardImg,
  },
  {
    id: 'coelho-sorte',
    engine: 'coelho',
    provider: 'PG Fortune',
    title: 'Coelho da Fortuna',
    subtitle: 'Layout 3-4-3 · Moedas',
    category: 'fortune',
    isHot: true,
    maxMultiplier: '5.000×',
    rtpLabel: '97.3%',
    accentHex: '#F43F5E',
    imageUrl: coelhoCardImg,
  },
  {
    id: 'touro-imperial',
    engine: 'tigre',
    fortuneVariant: 'touro',
    provider: 'PG Fortune',
    title: 'Touro Imperial',
    subtitle: 'Wilds Rubi · ×10',
    category: 'fortune',
    isHot: true,
    maxMultiplier: '2.500×',
    rtpLabel: '97.1%',
    accentHex: '#F87171',
    imageUrl: touroCardImg,
  },
  {
    id: 'doces-explosivos',
    engine: 'doces',
    provider: 'Pragmatic 6×5',
    title: 'Doces Explosivos',
    subtitle: 'Bombas 50× · Cascata',
    category: 'cascade',
    isNew: true,
    maxMultiplier: '5.000×',
    rtpLabel: '97.4%',
    accentHex: '#A78BFA',
    imageUrl: docesCardImg,
  },
  {
    id: 'rato-sorte',
    engine: 'tigre',
    fortuneVariant: 'rato',
    provider: 'PG Fortune',
    title: 'Rato da Fortuna',
    subtitle: 'Clássico 3×3 · Ouro',
    category: 'fortune',
    maxMultiplier: '2.000×',
    rtpLabel: '97.0%',
    accentHex: '#FACC15',
    imageUrl: ratoCardImg,
  },
  {
    id: 'aviador-turbo',
    engine: 'aviador',
    provider: 'Crash Ao Vivo',
    title: 'Aviador Turbo',
    subtitle: 'Voo ao vivo · Auto Saque',
    category: 'crash',
    isHot: true,
    maxMultiplier: '25.0×',
    rtpLabel: '96.9%',
    accentHex: '#EF4444',
    imageUrl: aviadorCardImg,
  },
  {
    id: 'campo-imperial',
    engine: 'minas',
    provider: 'Originals',
    title: 'Campo Imperial',
    subtitle: 'Minas 5×5 · Esmeraldas',
    category: 'minas',
    isHot: true,
    maxMultiplier: '180×',
    rtpLabel: '97.2%',
    accentHex: '#10B981',
    imageUrl: minasCardImg,
  },
  {
    id: 'roleta-suprema',
    engine: 'roleta',
    provider: 'Mesa Ao Vivo',
    title: 'Roleta Suprema',
    subtitle: '12 Setores · até 10×',
    category: 'mesa',
    maxMultiplier: '10.0×',
    rtpLabel: '96.8%',
    accentHex: '#F59E0B',
    imageUrl: roletaCardImg,
  },
  {
    id: 'plinko-dourado',
    engine: 'plinko',
    provider: 'Originals',
    title: 'Plinko Dourado',
    subtitle: 'Física de pinos · 12×',
    category: 'crash',
    isNew: true,
    maxMultiplier: '12.0×',
    rtpLabel: '97.5%',
    accentHex: '#E0B45B',
    imageUrl: plinkoCardImg,
  },
  {
    id: 'dados-reais',
    engine: 'dados',
    provider: 'Mesa Turbo',
    title: 'Dados Reais',
    subtitle: 'Alvo livre · até 49×',
    category: 'mesa',
    maxMultiplier: '49.0×',
    rtpLabel: '98.0%',
    accentHex: '#38BDF8',
    imageUrl: dadosCardImg,
  },
  {
    id: 'coroa-zeus-vip',
    engine: 'olimpo',
    provider: 'Pragmatic 6×5',
    title: 'Coroa do Olimpo VIP',
    subtitle: 'Alta Volatilidade · Orbs',
    category: 'cascade',
    maxMultiplier: '5.000×',
    rtpLabel: '97.6%',
    accentHex: '#E0B45B',
    imageUrl: olimpoCardImg,
  },
];

const CATEGORIES: { id: GameCategory; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'quentes', label: 'Em Alta' },
  { id: 'fortune', label: 'Fortune PG' },
  { id: 'cascade', label: 'Cascata 6×5' },
  { id: 'crash', label: 'Crash & Plinko' },
  { id: 'minas', label: 'Minas' },
  { id: 'mesa', label: 'Mesa & Roleta' },
  { id: 'favoritos', label: 'Favoritos' },
];

const SIMULATED_WINNERS = [
  { player: 'ID 250***814', game: 'Tigre da Fortuna', amount: 'R$ 1.240,00' },
  { player: 'ID 250***392', game: 'Olimpo dos Deuses', amount: 'R$ 3.850,00' },
  { player: 'ID 250***509', game: 'Coelho da Fortuna', amount: 'R$ 680,00' },
  { player: 'ID 250***117', game: 'Aviador Turbo', amount: 'R$ 920,00' },
  { player: 'ID 250***640', game: 'Doces Explosivos', amount: 'R$ 2.150,00' },
  { player: 'ID 250***903', game: 'Touro Imperial', amount: 'R$ 1.500,00' },
];

function resolveGameFromLocation(): LobbyGameItem | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const queryId = (params.get('game') || params.get('slot') || '').trim().toLowerCase();
  if (queryId) {
    const found = LOBBY_GAMES.find((g) => g.id.toLowerCase() === queryId);
    if (found) return found;
  }
  const parts = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (parts.length === 2) {
    const second = decodeURIComponent(parts[1]).trim().toLowerCase();
    const found = LOBBY_GAMES.find((g) => g.id.toLowerCase() === second);
    if (found) return found;
  }
  return null;
}

export function GamingLobbyPage() {
  const [state, setState] = useState<GamingHubState>(loadGamingHubState);
  const [category, setCategory] = useState<GameCategory>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeGame, setActiveGame] = useState<LobbyGameItem | null>(resolveGameFromLocation);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  const [heroIdx, setHeroIdx] = useState<number>(0);
  const [jackpotTotal, setJackpotTotal] = useState<number>(482910.45);
  const [winnerTick, setWinnerTick] = useState<number>(0);

  const [authOpen, setAuthOpen] = useState<boolean>(() => {
    const loaded = loadGamingHubState();
    return !loaded.currentUser;
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [walletOpen, setWalletOpen] = useState<boolean>(false);
  const [walletTab, setWalletTab] = useState<'deposit' | 'withdraw' | 'history'>('deposit');
  const [chestsOpen, setChestsOpen] = useState<boolean>(false);
  const [referralChestsOpen, setReferralChestsOpen] = useState<boolean>(false);
  const referralChests = useReferralChests();
  const [vipOpen, setVipOpen] = useState<boolean>(false);
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);
  const [verifyOpen, setVerifyOpen] = useState<boolean>(false);
  const [inviteOpen, setInviteOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isOwnerAdmin, setIsOwnerAdmin] = useState<boolean>(false);

  const palette = THEME_PALETTES[state.settings.accentTheme] ?? THEME_PALETTES.magenta;
  const brandParts = useMemo(
    () => splitBrandName(state.settings.brandName),
    [state.settings.brandName],
  );

  const navigateToGame = useCallback((game: LobbyGameItem | null) => {
    setActiveGame(game);
    if (typeof window === 'undefined') return;
    const search = window.location.search || '';
    const nextPath = game ? `/slots/${encodeURIComponent(game.id)}${search}` : `/${search}`;
    if (`${window.location.pathname}${window.location.search}` !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setActiveGame(resolveGameFromLocation());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    saveGamingHubState(state);
    document.title = activeGame
      ? `${activeGame.title} — ${state.settings.brandName} Slots`
      : `${state.settings.brandName} — ${state.settings.brandTagline}`;
  }, [activeGame, state]);

  // Smooth Jackpot & Live Winners Ticker
  useEffect(() => {
    const t = window.setInterval(() => {
      setJackpotTotal((j) => Number((j + Math.random() * 14.8 + 3.2).toFixed(2)));
    }, 1800);
    const w = window.setInterval(() => {
      setWinnerTick((v) => (v + 1) % SIMULATED_WINNERS.length);
    }, 3400);
    return () => {
      window.clearInterval(t);
      window.clearInterval(w);
    };
  }, []);

  // Auto-advance hero banner carousel
  useEffect(() => {
    const h = window.setInterval(() => {
      setHeroIdx((idx) => (idx + 1) % 3);
    }, 5500);
    return () => window.clearInterval(h);
  }, []);

  // Verifica se o navegador possui sessão Google do administrador oficial (vitdias90@gmail.com)
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      if (!nextUser) {
        setIsOwnerAdmin(false);
        return;
      }
      const verifiedAdmin = await checkIsAdminUser(
        nextUser.uid,
        nextUser.email,
        nextUser.emailVerified,
        ADMIN_BOOTSTRAP_EMAIL,
      );
      if (active) {
        setIsOwnerAdmin(verifiedAdmin);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleWager = (amount: number): boolean => {
    if (amount <= 0 || state.balance < amount) return false;
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance - amount).toFixed(2)),
      totalWagered: Number((prev.totalWagered + amount).toFixed(2)),
      rolloverProgress: Number((prev.rolloverProgress + amount).toFixed(2)),
      roundsPlayed: prev.roundsPlayed + 1,
    }));
    return true;
  };

  const handlePayout = (payout: number, gameTitle: string, multiplier: number) => {
    if (payout <= 0) return;
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + payout).toFixed(2)),
      totalWon: Number((prev.totalWon + payout).toFixed(2)),
      transactions: [
        {
          id: `win_${Date.now()}`,
          type: 'win' as const,
          title: `${gameTitle} (${multiplier.toFixed(2)}×)`,
          amount: payout,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
  };

  const handleDeposit = (amount: number, bonusAmount: number, methodLabel: string) => {
    const total = Number((amount + bonusAmount).toFixed(2));
    recordDepositForPacing(amount);
    playWinFanfare(state.isMuted);
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + total).toFixed(2)),
      bonusBalance: Number((prev.bonusBalance + bonusAmount).toFixed(2)),
      rolloverRequired: Number((prev.rolloverRequired + bonusAmount * 3).toFixed(2)),
      totalDeposited: Number((prev.totalDeposited + amount).toFixed(2)),
      firstDepositBonusUsed: true,
      transactions: [
        {
          id: `dep_${Date.now()}`,
          type: 'deposit' as const,
          title:
            bonusAmount > 0
              ? `${methodLabel} (+${formatCredits(bonusAmount)} Bônus)`
              : methodLabel,
          amount: total,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast(`+${formatCredits(total)} creditados na sua carteira!`);
  };

  const handleWithdraw = (amount: number, pixKey: string): boolean => {
    if (state.totalDeposited < WITHDRAW_MIN_DEPOSIT) {
      showToast('Vire VIP 2 para deixar sua conta ativa e realizar o saque com sucesso.');
      return false;
    }
    if (amount <= 0 || amount > state.balance) return false;
    playTone(540, 0.1, 'sine', 0.06, state.isMuted);
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance - amount).toFixed(2)),
      transactions: [
        {
          id: `wd_${Date.now()}`,
          type: 'withdraw' as const,
          title: `Saque Pix (${pixKey})`,
          amount,
          status: 'Concluído' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast(`Saque Pix de ${formatCredits(amount)} registrado.`);
    return true;
  };

  const handleClaimChest = (chestId: string) => {
    const chest = CHEST_DEFINITIONS.find((c) => c.id === chestId);
    if (!chest) return;
    if (state.claimedChests.includes(chestId) || state.totalDeposited < chest.requiredDeposit) return;
    playWinFanfare(state.isMuted);
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + chest.rewardAmount).toFixed(2)),
      claimedChests: [...prev.claimedChests, chestId],
      transactions: [
        {
          id: `chest_${Date.now()}`,
          type: 'chest' as const,
          title: chest.name,
          amount: chest.rewardAmount,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast(`${chest.name} aberto: +${formatCredits(chest.rewardAmount)}!`);
  };

  const handleClaimDailyCheckIn = () => {
    const today = todayDateKey();
    if (state.lastCheckInDate === today) return;
    const reward = DAILY_CHECKIN_REWARDS[state.checkInStreak % 7];
    playWinFanfare(state.isMuted);
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + reward).toFixed(2)),
      checkInStreak: (prev.checkInStreak % 7) + 1,
      lastCheckInDate: today,
      transactions: [
        {
          id: `chk_${Date.now()}`,
          type: 'checkin' as const,
          title: `Check-in Diário (Dia ${(prev.checkInStreak % 7) + 1})`,
          amount: reward,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast(`Check-in concluído: +${formatCredits(reward)}!`);
  };

  const handleClaimDailyLoginBonus = () => {
    const today = todayDateKey();
    if (state.lastCheckInDate === today) return;
    const reward = 3.88;
    playWinFanfare(state.isMuted);
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + reward).toFixed(2)),
      lastCheckInDate: today,
      transactions: [
        {
          id: `daily_${Date.now()}`,
          type: 'checkin' as const,
          title: 'Recompensa Diária de Login (+R$ 3,88)',
          amount: reward,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast('Recompensa diária resgatada: +R$ 3,88!');
  };

  const handleRedeemCode = (rawCode: string): { ok: boolean; msg: string } => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, msg: 'Digite um código promocional válido.' };
    const reward = PROMO_CODES[code];
    if (!reward) return { ok: false, msg: 'Código não encontrado. Veja os códigos ativos abaixo.' };
    if (state.redeemedCodes.includes(code)) {
      return { ok: false, msg: 'Este código já foi resgatado na sua conta.' };
    }
    playWinFanfare(state.isMuted);
    setState((prev) => ({
      ...prev,
      balance: Number((prev.balance + reward.amount).toFixed(2)),
      bonusBalance: Number((prev.bonusBalance + reward.amount).toFixed(2)),
      redeemedCodes: [...prev.redeemedCodes, code],
      transactions: [
        {
          id: `promo_${Date.now()}`,
          type: 'promo' as const,
          title: reward.label,
          amount: reward.amount,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast(`Código ${code} ativado: +${formatCredits(reward.amount)}!`);
    return { ok: true, msg: `+${formatCredits(reward.amount)} adicionados ao seu saldo!` };
  };

  const handleLogin = (identifier: string, password: string) => {
    const normalized = identifier.toLowerCase();
    const matched = state.registeredUsers.find(
      (u) =>
        (u.username.toLowerCase() === normalized ||
          u.phone.toLowerCase() === normalized ||
          u.id === identifier) &&
        u.password === password,
    );
    if (!matched) {
      return { ok: false, error: 'Usuário ou senha incorretos.' };
    }
    setState((prev) => ({ ...prev, currentUser: matched }));
    showToast(`Bem-vindo de volta, ${matched.username}!`);
    return { ok: true };
  };

  const handleRegister = (input: {
    username: string;
    phone: string;
    password: string;
    inviteCode?: string;
  }) => {
    const exists = state.registeredUsers.some(
      (u) => u.username.toLowerCase() === input.username.toLowerCase(),
    );
    if (exists) {
      return { ok: false, error: 'Esse nome de usuário já está cadastrado.' };
    }
    const newId = String(250750000 + Math.floor(Math.random() * 240000));
    const account: PlayerAccount = {
      id: newId,
      username: input.username,
      phone: input.phone,
      password: input.password,
      inviteCode: input.inviteCode,
      createdAt: new Date().toLocaleDateString('pt-BR'),
    };
    playWinFanfare(state.isMuted);
    setState((prev) => ({
      ...prev,
      currentUser: account,
      registeredUsers: [account, ...prev.registeredUsers],
      balance: Number((prev.balance + 100).toFixed(2)),
      transactions: [
        {
          id: `reg_${Date.now()}`,
          type: 'promo' as const,
          title: `Bônus Novo Cadastro (#${newId})`,
          amount: 100,
          status: 'Creditado' as const,
          createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.transactions,
      ].slice(0, 40),
    }));
    showToast(`Conta criada (#${newId}) + R$ 100,00 de bônus!`);
    return { ok: true };
  };

  const toggleFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter((f) => f !== id)
        : [...prev.favorites, id],
    }));
  };

  const readyChestsCount = useMemo(
    () =>
      CHEST_DEFINITIONS.filter(
        (c) => !state.claimedChests.includes(c.id) && state.totalDeposited >= c.requiredDeposit,
      ).length,
    [state.claimedChests, state.totalDeposited],
  );

  const vip = useMemo(() => getVipStatus(state.totalDeposited), [state.totalDeposited]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LOBBY_GAMES.filter((g) => {
      if (category === 'favoritos' && !state.favorites.includes(g.id)) return false;
      if (category === 'quentes' && !g.isHot) return false;
      if (
        category !== 'todos' &&
        category !== 'favoritos' &&
        category !== 'quentes' &&
        g.category !== category
      ) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.provider.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery, state.favorites]);

  const openDeposit = () => {
    setWalletTab('deposit');
    setWalletOpen(true);
  };

  const openAdminTreasury = () => {
    setSidebarOpen(false);
    window.history.pushState({}, '', '/admin-cassino');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const heroSlides = [
    {
      image: heroBannerImg,
      tag: `${state.settings.brandName} · VIP OFICIAL`,
      title: 'Bônus de até +200% no Depósito Pix + Baús Liberados',
      desc: 'Escolha sua faixa de recarga, gire nos slots 6×5 de alta entrega e abra tesouros a cada rodada.',
      ctaLabel: 'Depositar Agora',
      onCta: openDeposit,
    },
    {
      image: jackpotBannerImg,
      tag: 'SLOTS PG & PRAGMATIC AO VIVO',
      title: 'Tigre da Fortuna, Olimpo 6×5 e Coelho 3-4-3 Liberados',
      desc: 'Todos os sucessos com carta multiplicadora ×10, cascatas com raios 50× e moedas instantâneas.',
      ctaLabel: 'Jogar Tigre Agora',
      onCta: () => navigateToGame(LOBBY_GAMES[0]),
    },
    {
      image: telegramBannerImg,
      tag: 'TELEGRAM VIP · CÓDIGO DIÁRIO',
      title: 'Entre no Canal Telegram & Resgate o Código TELEGRAM100',
      desc: 'Receba alertas de horário pagante, códigos promocionais exclusivos e suporte direto 24h.',
      ctaLabel: state.settings.telegramCtaLabel,
      href: state.settings.telegramChannelUrl,
    },
  ];

  const activeSlide = heroSlides[heroIdx] ?? heroSlides[0];
  const liveWinner = SIMULATED_WINNERS[winnerTick];

  return (
    <div
      className={`min-h-screen bg-[#07080D] text-slate-100 antialiased font-sans ${
        activeGame ? 'pb-4' : 'pb-20 lg:pb-8'
      }`}
    >
      {/* Sticky Enterprise Top Header */}
      <header className="sticky top-0 z-40 h-14 sm:h-16 bg-[#0B0F17]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1440px] mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Hamburger + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Abrir menu lateral"
              className="w-9 h-9 rounded-xl bg-white/6 hover:bg-white/12 text-slate-200 flex items-center justify-center cursor-pointer lg:hidden shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateToGame(null);
              }}
              className="flex items-center gap-2 font-display text-base sm:text-xl font-black tracking-tight text-white whitespace-nowrap shrink-0"
            >
              <Crown className="w-5 h-5 shrink-0" style={{ color: palette.primary }} />
              <span className="truncate max-w-[135px] sm:max-w-none">
                <span style={{ color: palette.primary }}>{brandParts.prefix}</span>
                <span>{brandParts.suffix}</span>
              </span>
            </a>

            <button
              type="button"
              onClick={() => setVerifyOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/12 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verificado #365/JAZ</span>
            </button>
          </div>

          {/* Center-Right: Balance / Auth / Deposit / Settings */}
          <div className="flex items-center gap-2 shrink-0">
            <ReferralChestsButton
              availableCount={referralChests.availableCount}
              onClick={() => setReferralChestsOpen(true)}
            />
            {state.currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setWalletTab('history');
                    setWalletOpen(true);
                  }}
                  className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-[#141A26] border border-white/15 hover:border-white/30 flex items-center gap-1.5 text-xs sm:text-sm font-mono font-bold tabular-nums text-white cursor-pointer"
                >
                  <span>{formatCredits(state.balance)}</span>
                </button>

                <button
                  type="button"
                  onClick={openDeposit}
                  style={{ backgroundColor: palette.primary, color: palette.textOnPrimary }}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Depositar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVipOpen(true)}
                  aria-label="Perfil e Conta"
                  className="hidden sm:flex h-10 px-3 rounded-xl bg-[#141A26] border border-white/15 hover:border-white/30 items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  <User className="w-4 h-4" style={{ color: palette.primary }} />
                  <span className="font-mono">#{state.currentUser.id}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthOpen(true);
                  }}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#161C29] border border-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthOpen(true);
                  }}
                  style={{ backgroundColor: palette.primary, color: palette.textOnPrimary }}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl text-xs font-extrabold cursor-pointer"
                >
                  Cadastrar
                </button>
              </>
            )}

            {isOwnerAdmin && (
              <>
                <a
                  href="/admin-cassino"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      openAdminTreasury();
                    }
                  }}
                  aria-label="Abrir Painel Administrativo"
                  title="Painel Admin & Tesouraria Pix"
                  className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="hidden sm:inline">Painel Admin</span>
                  <span className="sm:hidden">Admin</span>
                </a>

                <button
                  type="button"
                  onClick={() => setAdvancedOpen(true)}
                  aria-label="Configurações avançadas"
                  title="Configurações Avançadas"
                  className="hidden sm:flex w-10 h-10 rounded-xl bg-[#141A26] border border-white/10 hover:border-white/25 text-slate-300 items-center justify-center cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, isMuted: !prev.isMuted }))}
              aria-label={state.isMuted ? 'Ativar áudio' : 'Silenciar áudio'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#141A26] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              {state.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Enterprise Shell: Collapsible Left Rail + Fluid Lobby Canvas */}
      <div className={activeGame ? 'max-w-[1160px] mx-auto' : 'max-w-[1440px] mx-auto flex items-start'}>
        {/* Desktop Persistent Sidebar (hidden during immersive game play) */}
        {!activeGame && (
        <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-white/10 bg-[#0B0F17] p-4 space-y-5">
          {/* Categories Rail */}
          <div className="space-y-1">
            <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Categorias de Jogos
            </p>
            {CATEGORIES.map((cat) => {
              const active = category === cat.id && !activeGame;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    navigateToGame(null);
                    setCategory(cat.id);
                  }}
                  style={
                    active
                      ? { backgroundColor: palette.softBg, color: palette.primary, borderColor: `${palette.primary}55` }
                      : undefined
                  }
                  className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center justify-between border transition-colors cursor-pointer ${
                    active
                      ? ''
                      : 'border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{cat.label}</span>
                  {cat.id === 'quentes' && <Flame className="w-3.5 h-3.5 text-amber-400" />}
                </button>
              );
            })}
          </div>

          {/* Rewards & Actions Rail */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Central de Vantagens
            </p>

            <button
              type="button"
              onClick={() => setChestsOpen(true)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#141A26] hover:bg-[#1B2333] border border-white/10 flex items-center justify-between text-xs font-bold text-white cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-400" />
                Baús & Check-in
              </span>
              {readyChestsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-[#04140E] font-mono text-[10px] font-extrabold">
                  {readyChestsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setVipOpen(true)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#141A26] hover:bg-[#1B2333] border border-white/10 flex items-center justify-between text-xs font-bold text-white cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Crown className="w-4 h-4" style={{ color: palette.primary }} />
                {vip.current.name.split('·')[0]}
              </span>
              <span className="text-[10px] font-mono text-slate-400">{vip.current.cashbackPct}%</span>
            </button>

            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#141A26] hover:bg-[#1B2333] border border-white/10 flex items-center justify-between text-xs font-bold text-white cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Share2 className="w-4 h-4" style={{ color: palette.primary }} />
                Convide & Ganhe
              </span>
              <span className="text-[10px] font-mono text-emerald-400">+R$ 3,88</span>
            </button>

            <button
              type="button"
              onClick={() => setVerifyOpen(true)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-emerald-950/35 hover:bg-emerald-950/55 border border-emerald-400/30 flex items-center justify-between text-xs font-bold text-emerald-200 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Casa Verificada
              </span>
              <span className="text-[10px] font-mono text-emerald-400">RNG</span>
            </button>


            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthOpen(true);
              }}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#141A26] hover:bg-[#1B2333] border border-white/10 flex items-center gap-2 text-xs font-bold text-white cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-slate-300" />
              <span>{state.currentUser ? 'Trocar Conta / Login' : 'Entrar / Cadastrar'}</span>
            </button>
          </div>

          {/* Telegram Official Box */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <a
              href={state.settings.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-gradient-to-r from-sky-600/25 to-sky-500/15 border border-sky-400/40 hover:border-sky-400 flex items-center justify-between text-xs font-extrabold text-sky-200"
            >
              <span className="flex items-center gap-2">
                <Send className="w-4 h-4 text-sky-400" />
                {state.settings.telegramCtaLabel}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-sky-400 text-[#05131E] text-[9px] font-black">
                VIP
              </span>
            </a>

            <a
              href={state.settings.telegramSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[40px] px-3 rounded-xl bg-[#141A26] hover:bg-[#1B2333] border border-white/10 flex items-center gap-2 text-xs font-semibold text-slate-300"
            >
              <Headphones className="w-4 h-4 text-sky-300" />
              <span>Suporte 24h Telegram</span>
            </a>
          </div>
        </aside>
        )}

        {/* Mobile Slide-Out Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="relative z-10 w-72 max-w-[82vw] bg-[#0B0F17] border-r border-white/15 h-full p-4 overflow-y-auto space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2 font-display font-extrabold text-white">
                  <Crown className="w-5 h-5" style={{ color: palette.primary }} />
                  <span>{state.settings.brandName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center text-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setAuthMode('login');
                    setAuthOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#151A27] border border-white/15 flex items-center gap-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  <LogIn className="w-4 h-4" style={{ color: palette.primary }} />
                  <span>{state.currentUser ? `Conta #${state.currentUser.id}` : 'Fazer Login / Cadastro'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setChestsOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#151A27] border border-white/10 flex items-center justify-between text-xs font-bold text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Gift className="w-4 h-4 text-emerald-400" />
                    Baús & Códigos
                  </span>
                  {readyChestsCount > 0 && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500 text-[#04140E] font-mono text-[10px] font-extrabold">
                      {readyChestsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setInviteOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#151A27] border border-white/10 flex items-center justify-between text-xs font-bold text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Share2 className="w-4 h-4" style={{ color: palette.primary }} />
                    Convide & Ganhe
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">+R$ 3,88/dia</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setVerifyOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/30 flex items-center gap-2.5 text-xs font-bold text-emerald-200 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Plataforma Verificada (#365/JAZ)</span>
                </button>


                <a
                  href={state.settings.telegramChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center gap-2.5 text-xs font-extrabold text-sky-200"
                >
                  <Send className="w-4 h-4 text-sky-400" />
                  <span>{state.settings.telegramCtaLabel}</span>
                </a>

                <a
                  href={state.settings.telegramSupportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#151A27] border border-white/10 flex items-center gap-2.5 text-xs font-semibold text-slate-300"
                >
                  <Headphones className="w-4 h-4 text-sky-300" />
                  <span>Suporte 24h Telegram</span>
                </a>
              </div>

              <div className="space-y-1 border-t border-white/10 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Categorias
                </p>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      navigateToGame(null);
                      setCategory(cat.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-bold text-left cursor-pointer ${
                      category === cat.id ? 'bg-white/10 text-white' : 'text-slate-400'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Canvas */}
        <main
          className={`flex-1 min-w-0 ${
            activeGame ? 'px-2 sm:px-6 py-3 sm:py-5' : 'px-3 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-7'
          }`}
        >
          {activeGame ? (
            <section className="space-y-3">
              <div className="max-w-[520px] lg:max-w-[920px] mx-auto flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigateToGame(null)}
                  className="min-h-[42px] px-4 rounded-xl bg-[#141A26] border border-white/10 hover:border-white/25 text-xs sm:text-sm font-semibold text-slate-200 inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar ao Lobby
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChestsOpen(true)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#141A26] border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-emerald-400" />
                    Baús {readyChestsCount > 0 ? `(${readyChestsCount})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(activeGame.id)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#141A26] border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        state.favorites.includes(activeGame.id)
                          ? 'fill-red-500 text-red-500'
                          : 'text-slate-400'
                      }`}
                    />
                    Favorito
                  </button>
                </div>
              </div>

              <ActiveGameArena
                engine={activeGame.engine}
                fortuneVariant={activeGame.fortuneVariant}
                rtpMode={state.settings.rtpMode}
                gameTitle={activeGame.title}
                balance={state.balance}
                totalDeposited={state.totalDeposited}
                isMuted={state.isMuted}
                onWager={handleWager}
                onPayout={handlePayout}
                onOpenWallet={openDeposit}
                onOpenVerification={() => setVerifyOpen(true)}
              />
            </section>
          ) : (
            <>
              {/* Hero 3-Slide Enterprise Carousel */}
              <section className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#101521] min-h-[210px] sm:min-h-[260px] flex items-center">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-50 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#090B10] via-[#090B10]/80 to-transparent" />

                <div className="relative z-10 p-5 sm:p-8 max-w-2xl space-y-3">
                  <span
                    className="inline-block text-[11px] font-extrabold uppercase tracking-widest"
                    style={{ color: palette.primary }}
                  >
                    {activeSlide.tag}
                  </span>
                  <h1 className="font-display text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    {activeSlide.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                    {activeSlide.desc}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {activeSlide.href ? (
                      <a
                        href={activeSlide.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] px-5 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#05131E] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        {activeSlide.ctaLabel}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={activeSlide.onCta}
                        style={{ backgroundColor: palette.primary, color: palette.textOnPrimary }}
                        className="min-h-[42px] px-5 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        {activeSlide.ctaLabel}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setChestsOpen(true)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#161C2A]/90 border border-white/15 hover:border-white/30 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Gift className="w-4 h-4 text-emerald-400" />
                      Resgatar Baús {readyChestsCount > 0 ? `(${readyChestsCount})` : ''}
                    </button>
                  </div>
                </div>

                {/* Carousel Controls */}
                <div className="absolute bottom-3 right-4 z-10 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Slide anterior"
                    onClick={() => setHeroIdx((i) => (i + 2) % 3)}
                    className="w-7 h-7 rounded-lg bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {[0, 1, 2].map((dot) => (
                    <button
                      key={dot}
                      type="button"
                      aria-label={`Slide ${dot + 1}`}
                      onClick={() => setHeroIdx(dot)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        heroIdx === dot ? 'w-5 bg-[#E0B45B]' : 'w-2 bg-white/30'
                      }`}
                    />
                  ))}
                  <button
                    type="button"
                    aria-label="Próximo slide"
                    onClick={() => setHeroIdx((i) => (i + 1) % 3)}
                    className="w-7 h-7 rounded-lg bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* Official Notice Marquee + Telegram Shortcut Strip */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="flex-1 rounded-xl bg-[#101521] border border-white/10 px-3.5 py-2.5 flex items-center gap-2.5 min-w-0">
                  <Megaphone className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
                  <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                    {state.settings.noticeBannerText}
                  </p>
                </div>

                <a
                  href={state.settings.telegramChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-extrabold text-sky-200 shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-sky-400" />
                  <span>{state.settings.telegramCtaLabel}</span>
                </a>
              </div>

              {/* Enterprise Trust & Verification Bar (Senior Operator Architecture) */}
              <section className="rounded-xl bg-[#0F131D] border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-300">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Licença Curaçao #365/JAZ
                  </span>
                  <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-sky-400" />
                    RNG GLI-19 Auditado (RTP 97%+)
                  </span>
                  <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#E0B45B]" />
                    Pix Instantâneo 24h TLS 1.3
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInviteOpen(true)}
                    style={{ borderColor: `${palette.primary}66`, color: palette.primary }}
                    className="min-h-[32px] px-3 rounded-lg bg-white/5 hover:bg-white/10 border text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Convide (+R$ 3,88/dia)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyOpen(true)}
                    className="min-h-[32px] px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[11px] font-bold text-emerald-300 cursor-pointer"
                  >
                    Certificado RNG
                  </button>
                </div>
              </section>

              {/* Progressive Mega Jackpot + Live Winners Feed */}
              {state.settings.showLiveFeed && (
                <section className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-7 rounded-xl bg-gradient-to-r from-[#1A1409] via-[#121622] to-[#101521] border border-[#E0B45B]/35 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#E0B45B]/15 border border-[#E0B45B]/40 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-[#E0B45B]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Super Jackpot Acumulado
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-extrabold text-[#E0B45B] tabular-nums">
                          {formatCredits(jackpotTotal)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToGame(LOBBY_GAMES[1])}
                      className="px-3.5 py-2 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      Disputar
                    </button>
                  </div>

                  <div className="md:col-span-5 rounded-xl bg-[#101521] border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Último Grande Ganho Ao Vivo
                      </p>
                      <p className="text-xs font-bold text-white truncate mt-0.5">
                        {liveWinner.player} em <span className="text-slate-300">{liveWinner.game}</span>
                      </p>
                    </div>
                    <span className="font-mono text-sm font-extrabold text-emerald-400 shrink-0 tabular-nums">
                      +{liveWinner.amount}
                    </span>
                  </div>
                </section>
              )}

              {/* Quick Feature Tiles (Mobile/Tablet convenience matching WG/PG grid) */}
              <section className="grid grid-cols-4 gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={openDeposit}
                  className="rounded-xl bg-[#121724] border border-white/10 p-2.5 flex flex-col items-center gap-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  <Wallet className="w-4 h-4" style={{ color: palette.primary }} />
                  <span>Depósito</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChestsOpen(true)}
                  className="rounded-xl bg-[#121724] border border-white/10 p-2.5 flex flex-col items-center gap-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  <Gift className="w-4 h-4 text-emerald-400" />
                  <span>Baús ({readyChestsCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="rounded-xl bg-[#121724] border border-white/10 p-2.5 flex flex-col items-center gap-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  <Share2 className="w-4 h-4" style={{ color: palette.primary }} />
                  <span>Convide</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVerifyOpen(true)}
                  className="rounded-xl bg-[#121724] border border-emerald-400/25 p-2.5 flex flex-col items-center gap-1 text-[11px] font-bold text-emerald-300 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verificado</span>
                </button>
              </section>

              {/* Category Filter Strip + Live Search */}
              <section className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategory(cat.id)}
                          style={
                            active
                              ? { backgroundColor: palette.primary, color: palette.textOnPrimary }
                              : undefined
                          }
                          className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? ''
                              : 'bg-[#121724] hover:bg-[#192030] text-slate-300 border border-white/10'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-64 shrink-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar Tigre, Olimpo, Coelho..."
                      className="w-full min-h-[40px] pl-9 pr-3.5 rounded-xl bg-[#121724] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#E0B45B]"
                    />
                  </div>
                </div>

                {/* High-Craft 3-Col Mobile / 6-Col Desktop Slots Grid */}
                {filteredGames.length === 0 ? (
                  <div className="rounded-2xl bg-[#10141E] border border-white/10 p-10 text-center space-y-2">
                    <p className="text-sm font-semibold text-white">Nenhum jogo encontrado.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory('todos');
                        setSearchQuery('');
                      }}
                      className="text-xs font-bold text-[#E0B45B] hover:underline cursor-pointer"
                    >
                      Mostrar todos os jogos
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-4">
                    {filteredGames.map((game) => {
                      const isFav = state.favorites.includes(game.id);
                      return (
                        <article
                          key={game.id}
                          className="group bg-[#111622] border border-white/10 hover:border-[#E0B45B]/60 rounded-xl sm:rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <div className="relative aspect-square overflow-hidden bg-[#0A0D14]">
                            <button
                              type="button"
                              onClick={() => navigateToGame(game)}
                              className="w-full h-full block cursor-pointer"
                            >
                              <img
                                src={game.imageUrl}
                                alt={game.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </button>

                            {(game.isHot || game.isNew) && (
                              <span
                                className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wide ${
                                  game.isHot
                                    ? 'bg-red-600 text-white'
                                    : 'bg-emerald-500 text-[#04140E]'
                                }`}
                              >
                                {game.isHot ? 'HOT' : 'NOVO'}
                              </span>
                            )}

                            <button
                              type="button"
                              aria-label={`Favoritar ${game.title}`}
                              onClick={() => toggleFavorite(game.id)}
                              className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-black/65 hover:bg-black/85 flex items-center justify-center cursor-pointer"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  isFav ? 'fill-red-500 text-red-500' : 'text-slate-200'
                                }`}
                              />
                            </button>
                          </div>

                          <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between gap-2">
                            <div>
                              <h3 className="font-display text-[11px] sm:text-xs font-bold text-white leading-tight truncate">
                                {game.title}
                              </h3>
                              <p className="text-[10px] text-slate-400 truncate mt-0.5">
                                {game.provider} · {game.rtpLabel}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => navigateToGame(game)}
                              style={{ backgroundColor: palette.primary, color: palette.textOnPrimary }}
                              className="w-full min-h-[32px] sm:min-h-[36px] rounded-lg text-[11px] sm:text-xs font-extrabold cursor-pointer transition-opacity hover:opacity-95"
                            >
                              Jogar
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}

          {/* Senior Institutional Operator & Certified Provider Footer (lobby view only) */}
          {!activeGame && (
          <footer className="border-t border-white/10 pt-6 mt-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/8">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-black tracking-wider uppercase text-slate-400">
                <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-slate-200">
                  PG SOFT
                </span>
                <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-slate-200">
                  PRAGMATIC PLAY
                </span>
                <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-slate-200">
                  SPRIBE AVIATOR
                </span>
                <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-emerald-300">
                  PIX BACEN 24H
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setVerifyOpen(true)}
                  className="px-2.5 py-1 rounded bg-emerald-500/12 border border-emerald-400/35 text-emerald-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  CURAÇAO #365/JAZ
                </button>
                <button
                  type="button"
                  onClick={() => setVerifyOpen(true)}
                  className="px-2.5 py-1 rounded bg-sky-500/12 border border-sky-400/30 text-sky-300 cursor-pointer"
                >
                  GLI-19 & iTECH LABS
                </button>
                <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-slate-300 font-mono">
                  +18 JOGO RESPONSÁVEL
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
              <p>
                <strong className="text-slate-200">{state.settings.brandName}</strong> — {state.settings.brandTagline}. Operação protegida por TLS 1.3 256-bit.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setVerifyOpen(true)}
                  className="text-emerald-400 hover:underline cursor-pointer"
                >
                  Certificado RNG
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="hover:text-white cursor-pointer"
                >
                  Convide Amigos
                </button>
                {isOwnerAdmin && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setAdvancedOpen(true)}
                      className="hover:text-white cursor-pointer"
                    >
                      Configurações Avançadas
                    </button>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <a
                  href={state.settings.telegramChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:underline"
                >
                  Canal Telegram
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => {
                    setWalletTab('history');
                    setWalletOpen(true);
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Extrato
                </button>
              </div>
            </div>
          </footer>
          )}
        </main>
      </div>

      {/* Floating Telegram Support/Channel Button */}
      {!activeGame && state.settings.showTelegramFloat && (
        <a
          href={state.settings.telegramChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir Telegram Oficial"
          className="fixed bottom-16 lg:bottom-6 left-4 lg:left-auto lg:right-6 z-40 h-11 px-3.5 rounded-full bg-sky-500 hover:bg-sky-400 text-[#05131E] font-extrabold text-xs shadow-xl flex items-center gap-2 transition-transform hover:scale-105"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Telegram VIP</span>
        </a>
      )}

      {/* Mobile Bottom Navigation Bar */}
      {!activeGame && (
      <nav
        aria-label="Navegação principal mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#0B0F17]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => navigateToGame(null)}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-300 cursor-pointer"
        >
          <Home className="w-4 h-4" style={{ color: palette.primary }} />
          <span>Início</span>
        </button>

        <button
          type="button"
          onClick={() => setChestsOpen(true)}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-300 cursor-pointer"
        >
          <Gift className="w-4 h-4 text-emerald-400" />
          <span>Ofertas</span>
        </button>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-300 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Promoção</span>
        </button>

        <button
          type="button"
          onClick={openDeposit}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold cursor-pointer"
          style={{ color: palette.primary }}
        >
          <Wallet className="w-4 h-4" style={{ color: palette.primary }} />
          <span>Depósito</span>
        </button>

        <button
          type="button"
          onClick={() => setVipOpen(true)}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-300 cursor-pointer"
        >
          <User className="w-4 h-4 text-slate-300" />
          <span>Perfil</span>
        </button>
      </nav>
      )}

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        brandName={state.settings.brandName}
        accentHex={palette.primary}
        telegramChannelUrl={state.settings.telegramChannelUrl}
        telegramSupportUrl={state.settings.telegramSupportUrl}
        onClose={() => setAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onQuickVipLogin={() => {
          const demo: PlayerAccount = state.registeredUsers[0] ?? {
            id: '250744218',
            username: 'JogadorVIP',
            phone: '(11) 99999-0000',
            password: '123456',
            createdAt: todayDateKey(),
          };
          setState((prev) => ({
            ...prev,
            currentUser: demo,
            registeredUsers: prev.registeredUsers.some((u) => u.id === demo.id)
              ? prev.registeredUsers
              : [demo, ...prev.registeredUsers],
          }));
          showToast(`Conectado como ${demo.username} (#${demo.id})!`);
        }}
      />

      <WalletModal
        open={walletOpen}
        initialTab={walletTab}
        state={state}
        onClose={() => setWalletOpen(false)}
        onDeposit={handleDeposit}
        onWithdraw={handleWithdraw}
      />

      <ChestsModal
        open={chestsOpen}
        state={state}
        onClose={() => setChestsOpen(false)}
        onClaimChest={handleClaimChest}
        onClaimDailyCheckIn={handleClaimDailyCheckIn}
        onRedeemCode={handleRedeemCode}
      />

      <ReferralChestsModal
        open={referralChestsOpen}
        isMuted={state.isMuted}
        onClose={() => setReferralChestsOpen(false)}
        onClaimReward={(amount, chestId) => {
          setState((prev) => ({
            ...prev,
            balance: Number((prev.balance + amount).toFixed(2)),
          }));
          showToast(`Baú ${chestId} aberto! +${formatCredits(amount)} creditado no saldo.`);
        }}
      />

      <ProfileVipModal
        open={vipOpen}
        state={state}
        isOwnerAdmin={isOwnerAdmin}
        onClose={() => setVipOpen(false)}
        onClaimVipBonus={(level, amount) => {
          playWinFanfare(state.isMuted);
          setState((prev) => ({
            ...prev,
            vipClaimedLevel: level,
            balance: Number((prev.balance + amount).toFixed(2)),
          }));
          showToast(`Bônus VIP creditado: +${formatCredits(amount)}!`);
        }}
        onOpenAdvanced={() => setAdvancedOpen(true)}
        onOpenAuth={() => {
          setAuthMode('login');
          setAuthOpen(true);
        }}
        onLogout={() => {
          setState((prev) => ({ ...prev, currentUser: null }));
          showToast('Sessão encerrada.');
        }}
        onResetDemo={() => {
          const fresh = getDefaultState();
          setState({ ...fresh, settings: state.settings, currentUser: state.currentUser });
          showToast('Saldo reiniciado para R$ 500,00 + R$ 100,00 Bônus.');
        }}
      />

      {isOwnerAdmin && (
        <AdvancedSettingsModal
          open={advancedOpen}
          settings={state.settings}
          onClose={() => setAdvancedOpen(false)}
          onSaveSettings={(nextSettings) => {
            setState((prev) => ({ ...prev, settings: nextSettings }));
            showToast(`Configurações salvas para ${nextSettings.brandName}!`);
          }}
        />
      )}

      <EnterpriseVerificationModal
        open={verifyOpen}
        brandName={state.settings.brandName}
        brandTagline={state.settings.brandTagline}
        onClose={() => setVerifyOpen(false)}
      />

      <AffiliateInviteModal
        open={inviteOpen}
        brandName={state.settings.brandName}
        playerId={state.currentUser?.id ?? '250744218'}
        onClose={() => setInviteOpen(false)}
        onClaimDailyReward={handleClaimDailyLoginBonus}
        claimedToday={state.lastCheckInDate === todayDateKey()}
      />

      {toastMsg && (
        <div className="fixed bottom-16 lg:bottom-6 right-4 sm:right-6 z-50 bg-[#141A26] border border-[#E0B45B]/60 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#E0B45B] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
