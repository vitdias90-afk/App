export type GameEngineId =
  | 'leao'
  | 'dragao'
  | 'imperio-wild'
  | 'coringa-real'
  | 'dragaozinho-yo'
  | 'graca-coelho'
  | 'tigre'
  | 'coelho'
  | 'olimpo'
  | 'doces'
  | 'aviador'
  | 'minas'
  | 'roleta'
  | 'plinko'
  | 'dados';

export type FortuneVariant = 'tigre' | 'touro' | 'rato';

export type GameCategory =
  | 'todos'
  | 'quentes'
  | 'fortune'
  | 'cascade'
  | 'crash'
  | 'minas'
  | 'mesa'
  | 'favoritos';

export type AccentThemeId = 'magenta' | 'gold' | 'emerald' | 'crimson' | 'sapphire';
export type RtpModeId = 'padrao' | 'generoso' | 'turbo';

export interface LobbyGameItem {
  id: string;
  engine: GameEngineId;
  fortuneVariant?: FortuneVariant;
  provider: string;
  title: string;
  subtitle: string;
  category: Exclude<GameCategory, 'todos' | 'favoritos' | 'quentes'>;
  isHot?: boolean;
  isNew?: boolean;
  maxMultiplier: string;
  rtpLabel: string;
  accentHex: string;
  imageUrl: string;
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'chest' | 'checkin' | 'win' | 'promo';
  title: string;
  amount: number;
  status: 'Concluído' | 'Creditado';
  createdAt: string;
}

export interface ChestDefinition {
  id: string;
  name: string;
  requiredDeposit: number;
  rewardAmount: number;
  description: string;
  tierColor: string;
}

export interface DepositTierConfig {
  amount: number;
  bonusPct: number;
  tag?: string;
}

export interface PlayerAccount {
  id: string;
  username: string;
  phone: string;
  password: string;
  inviteCode?: string;
  createdAt: string;
}

export interface AdvancedSettings {
  brandName: string;
  brandTagline: string;
  accentTheme: AccentThemeId;
  telegramChannelUrl: string;
  telegramSupportUrl: string;
  telegramCtaLabel: string;
  showTelegramFloat: boolean;
  rtpMode: RtpModeId;
  showLiveFeed: boolean;
  noticeBannerText: string;
  depositTiers: DepositTierConfig[];
}

export interface GamingHubState {
  settings: AdvancedSettings;
  currentUser: PlayerAccount | null;
  registeredUsers: PlayerAccount[];
  balance: number;
  bonusBalance: number;
  rolloverRequired: number;
  rolloverProgress: number;
  totalWagered: number;
  totalWon: number;
  roundsPlayed: number;
  totalDeposited: number;
  firstDepositBonusUsed: boolean;
  favorites: string[];
  claimedChests: string[];
  redeemedCodes: string[];
  checkInStreak: number;
  lastCheckInDate: string | null;
  vipClaimedLevel: number;
  isMuted: boolean;
  transactions: WalletTransaction[];
}

const STORAGE_KEY = 'imperiowin_hub_state_v3';

export const THEME_PALETTES: Record<
  AccentThemeId,
  { name: string; primary: string; hover: string; textOnPrimary: string; softBg: string }
> = {
  magenta: {
    name: 'Neon 791 Magenta',
    primary: '#DF00F2',
    hover: '#C100D3',
    textOnPrimary: '#FFFFFF',
    softBg: 'rgba(223, 0, 242, 0.14)',
  },
  gold: {
    name: 'Ouro Imperial',
    primary: '#E0B45B',
    hover: '#CFA042',
    textOnPrimary: '#090B10',
    softBg: 'rgba(224, 180, 91, 0.14)',
  },
  emerald: {
    name: 'Esmeralda VIP',
    primary: '#10B981',
    hover: '#059669',
    textOnPrimary: '#04140E',
    softBg: 'rgba(16, 185, 129, 0.14)',
  },
  crimson: {
    name: 'Rubi Cassino',
    primary: '#F43F5E',
    hover: '#E11D48',
    textOnPrimary: '#FFFFFF',
    softBg: 'rgba(244, 63, 94, 0.14)',
  },
  sapphire: {
    name: 'Safira Real',
    primary: '#38BDF8',
    hover: '#0EA5E9',
    textOnPrimary: '#05131E',
    softBg: 'rgba(56, 189, 248, 0.14)',
  },
};

export const PROMO_CODES: Record<string, { amount: number; label: string }> = {
  TIGRE50: { amount: 50, label: 'Código TIGRE50 (Telegram)' },
  TELEGRAM100: { amount: 100, label: 'Código TELEGRAM100 (VIP)' },
  VIP200: { amount: 200, label: 'Código VIP200 (Lançamento)' },
  OLIMPO77: { amount: 77, label: 'Código OLIMPO77 (Slots)' },
};

export const MIN_BET_AMOUNT = 0.4;
export const WITHDRAW_MIN_DEPOSIT = 200;
export const LUCKY_BIG_MULTIPLIERS = [10, 15, 20, 25, 30] as const;

export const DEFAULT_DEPOSIT_TIERS: DepositTierConfig[] = [
  { amount: 20, bonusPct: 50 },
  { amount: 50, bonusPct: 80 },
  { amount: 100, bonusPct: 100, tag: 'Popular' },
  { amount: 200, bonusPct: 120 },
  { amount: 500, bonusPct: 150, tag: 'VIP' },
  { amount: 1000, bonusPct: 200, tag: 'Máximo' },
];

export const DEFAULT_ADVANCED_SETTINGS: AdvancedSettings = {
  brandName: 'luck833',
  brandTagline: 'Plataforma Verificada · Slots PG, Crash & Pix 24h',
  accentTheme: 'magenta',
  telegramChannelUrl: 'https://t.me/luck833_oficial',
  telegramSupportUrl: 'https://t.me/luck833_suporte',
  telegramCtaLabel: 'Canal VIP Telegram',
  showTelegramFloat: true,
  rtpMode: 'padrao',
  showLiveFeed: true,
  noticeBannerText:
    'CASA VERIFICADA LICENÇA #365/JAZ · DEPÓSITO VIA PIX COM ATÉ +200% DE BÔNUS · ENTRE NO CANAL DO TELEGRAM E RESGATE O CÓDIGO: TELEGRAM100',
  depositTiers: DEFAULT_DEPOSIT_TIERS,
};

export const CHEST_DEFINITIONS: ChestDefinition[] = [
  {
    id: 'boas-vindas',
    name: 'Baú Inicial',
    requiredDeposit: 100,
    rewardAmount: 50,
    description: 'Desbloqueado após efetuar depósito de R$ 100,00.',
    tierColor: '#10B981',
  },
  {
    id: 'bronze',
    name: 'Baú Bronze',
    requiredDeposit: 500,
    rewardAmount: 100,
    description: 'Desbloqueado após efetuar depósito de R$ 500,00.',
    tierColor: '#CD7F32',
  },
  {
    id: 'prata',
    name: 'Baú Prata',
    requiredDeposit: 1000,
    rewardAmount: 250,
    description: 'Desbloqueado após efetuar depósito de R$ 1.000,00.',
    tierColor: '#CBD5E1',
  },
  {
    id: 'ouro',
    name: 'Baú Ouro',
    requiredDeposit: 1200,
    rewardAmount: 500,
    description: 'Desbloqueado após efetuar depósito de R$ 1.200,00.',
    tierColor: '#E0B45B',
  },
  {
    id: 'imperial',
    name: 'Baú Imperial',
    requiredDeposit: 2500,
    rewardAmount: 1200,
    description: 'Desbloqueado após efetuar depósito de R$ 2.500,00.',
    tierColor: '#F59E0B',
  },
];

export const DAILY_CHECKIN_REWARDS = [0.05, 0.10, 0.15, 0.25, 0.40, 0.60, 1.00];

export interface VipTierConfig {
  level: number;
  name: string;
  minDeposit: number;
  depositBonusPct: number;
  cashbackPct: number;
  bonusReward: number;
}

export const VIP_TIERS: VipTierConfig[] = [
  { level: 1, name: 'VIP 1 · Bronze', minDeposit: 0, depositBonusPct: 50, cashbackPct: 1, bonusReward: 0 },
  { level: 2, name: 'VIP 2 · Prata', minDeposit: 200, depositBonusPct: 80, cashbackPct: 3, bonusReward: 50 },
  { level: 3, name: 'VIP 3 · Ouro', minDeposit: 500, depositBonusPct: 100, cashbackPct: 5, bonusReward: 120 },
  { level: 4, name: 'VIP 4 · Platina', minDeposit: 1200, depositBonusPct: 130, cashbackPct: 7, bonusReward: 300 },
  { level: 5, name: 'VIP 5 · Diamante', minDeposit: 2500, depositBonusPct: 160, cashbackPct: 10, bonusReward: 650 },
  { level: 6, name: 'VIP 6 · Imperial', minDeposit: 5000, depositBonusPct: 200, cashbackPct: 15, bonusReward: 1500 },
];

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultState(): GamingHubState {
  return {
    settings: { ...DEFAULT_ADVANCED_SETTINGS, depositTiers: [...DEFAULT_DEPOSIT_TIERS] },
    currentUser: null,
    registeredUsers: [],
    balance: 0,
    bonusBalance: 0,
    rolloverRequired: 0,
    rolloverProgress: 0,
    totalWagered: 0,
    totalWon: 0,
    roundsPlayed: 0,
    totalDeposited: 0,
    firstDepositBonusUsed: false,
    favorites: ['tigre-fortuna', 'olimpo-zeus', 'aviador-turbo'],
    claimedChests: [],
    redeemedCodes: [],
    checkInStreak: 0,
    lastCheckInDate: null,
    vipClaimedLevel: 1,
    isMuted: false,
    transactions: [],
  };
}

export function loadGamingHubState(): GamingHubState {
  const fallback = getDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<GamingHubState>) : {};
    const rawBrand = parsed.settings?.brandName?.trim();
    const brandName = (!rawBrand || rawBrand === 'ImperioWin' || rawBrand === '791win') ? 'luck833' : rawBrand;

    const mergedSettings: AdvancedSettings = {
      ...DEFAULT_ADVANCED_SETTINGS,
      ...(parsed.settings ?? {}),
      brandName,
      depositTiers:
        Array.isArray(parsed.settings?.depositTiers) && parsed.settings.depositTiers.length > 0
          ? parsed.settings.depositTiers
          : [...DEFAULT_DEPOSIT_TIERS],
    };
    return {
      ...fallback,
      ...parsed,
      settings: mergedSettings,
      currentUser: null,
      registeredUsers: Array.isArray(parsed.registeredUsers)
        ? parsed.registeredUsers
        : fallback.registeredUsers,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : fallback.favorites,
      claimedChests: Array.isArray(parsed.claimedChests) ? parsed.claimedChests : [],
      redeemedCodes: Array.isArray(parsed.redeemedCodes) ? parsed.redeemedCodes : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
    };
  } catch {
    return fallback;
  }
}

export function saveGamingHubState(state: GamingHubState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function formatCredits(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function splitBrandName(name: string): { prefix: string; suffix: string } {
  const trimmed = name.trim() || 'luck833';
  const numSuffixMatch = trimmed.match(/^([a-zA-Z]+)(\d+)$/);
  if (numSuffixMatch) {
    return { prefix: numSuffixMatch[1], suffix: numSuffixMatch[2] };
  }
  const numMatch = trimmed.match(/^(\d+)([a-zA-Z]+)$/);
  if (numMatch) {
    return { prefix: numMatch[1], suffix: numMatch[2] };
  }
  const winIdx = trimmed.toLowerCase().lastIndexOf('win');
  if (winIdx > 0) {
    return { prefix: trimmed.slice(0, winIdx), suffix: trimmed.slice(winIdx) };
  }
  const betIdx = trimmed.toLowerCase().lastIndexOf('bet');
  if (betIdx > 0) {
    return { prefix: trimmed.slice(0, betIdx), suffix: trimmed.slice(betIdx) };
  }
  const mid = Math.ceil(trimmed.length * 0.58);
  return { prefix: trimmed.slice(0, mid), suffix: trimmed.slice(mid) };
}

export function getVipStatus(totalDeposited: number) {
  let current = VIP_TIERS[0];
  let next: VipTierConfig | null = VIP_TIERS[1];
  for (let i = 0; i < VIP_TIERS.length; i++) {
    if (totalDeposited >= VIP_TIERS[i].minDeposit) {
      current = VIP_TIERS[i];
      next = VIP_TIERS[i + 1] ?? null;
    }
  }
  const progressPct = next
    ? Math.min(
        100,
        Math.max(
          0,
          ((totalDeposited - current.minDeposit) / (next.minDeposit - current.minDeposit)) * 100,
        ),
      )
    : 100;
  return { current, next, progressPct };
}

export function getRtpBonusFactor(mode: RtpModeId): number {
  if (mode === 'generoso') return 1.15;
  if (mode === 'turbo') return 1.05;
  return 1.0;
}

/* ============================================================================
 * CONTROLE SILENCIOSO DE GANHOS, PERDAS E REALISMO POR JOGADA
 * ========================================================================== */

const PACING_STORAGE_KEY = 'luck833_pacing_tracker_v1';

interface LuckPacingTracker {
  totalRounds: number;
  roundsSinceBigWin: number;
  lowBetStreak: number;
  increasedBetRounds: number;
  baselineBetCents: number;
  lastBetCents: number;
  lowBetTarget: number;
  raisedBetTarget: number;
  highDepositTightRounds: number;
  highDepositBurstReady: boolean;
}

export interface GameRoundControl {
  luckyMult: number | null;
  tightenOdds: boolean;
  maxMultCap: number;
  maxWinAmount: number;
}

function randomLowTarget(): number {
  return 9 + Math.floor(Math.random() * 3); // 9 a 11 rodadas (~10 rodadas)
}

function randomRaisedTarget(): number {
  return 4 + Math.floor(Math.random() * 2); // 4 a 5 rodadas ao subir aposta
}

function pickScaledLuckyMultiplier(betCents: number, maxMultCap: number): number | null {
  const pool =
    betCents <= 100
      ? [10, 15, 20, 25, 30]
      : betCents <= 1000
        ? [5, 8, 10, 12, 15]
        : [3, 4, 5, 6, 8];
  const allowed = pool.filter((m) => m <= maxMultCap);
  if (allowed.length > 0) {
    return allowed[Math.floor(Math.random() * allowed.length)];
  }
  return maxMultCap >= 3 ? Math.floor(maxMultCap) : null;
}

function loadPacingTracker(): LuckPacingTracker {
  const fallback: LuckPacingTracker = {
    totalRounds: 0,
    roundsSinceBigWin: 0,
    lowBetStreak: 0,
    increasedBetRounds: 0,
    baselineBetCents: 40,
    lastBetCents: 40,
    lowBetTarget: 10,
    raisedBetTarget: 4,
    highDepositTightRounds: 0,
    highDepositBurstReady: false,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PACING_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LuckPacingTracker>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function savePacingTracker(tracker: LuckPacingTracker): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PACING_STORAGE_KEY, JSON.stringify(tracker));
  } catch {
    // ignore
  }
}

export function recordDepositForPacing(depositAmount: number): void {
  if (depositAmount < 100) return;
  const tracker = loadPacingTracker();
  // Quem deposita valor alto já de cara enfrenta algumas rodadas mais difíceis antes da virada
  tracker.highDepositTightRounds = 5 + Math.floor(Math.random() * 3); // 5 a 7 rodadas
  tracker.highDepositBurstReady = true;
  tracker.roundsSinceBigWin = 0;
  tracker.increasedBetRounds = 0;
  savePacingTracker(tracker);
}

/**
 * Avalia silenciosamente o controle de ganho e perda da rodada atual:
 * - Impede ganhos irreais/absurdos (ex.: R$ 100k+) limitando teto conforme depósito e valor da aposta.
 * - Se depositou alto recentemente, dificulta as primeiras rodadas e depois libera um bom ganho.
 * - Em apostas baixas (~10 rodadas de R$ 0,40) libera grande ganho aleatório.
 * - Ao aumentar a aposta, alterna ganhos/perdas moderados e solta multiplicadores após várias rodadas.
 */
export function evaluateGameRoundControl(
  betAmount: number,
  currentBalance = 0,
  totalDeposited = 0,
): GameRoundControl {
  const betCents = Math.max(40, Math.round(betAmount * 100));
  const depositedCents = Math.max(0, Math.round(totalDeposited * 100));
  const postWagerBalanceCents = Math.max(0, Math.round(currentBalance * 100) - betCents);

  // Teto realista absoluto (máx R$ 8.500,00 ou ~3,4x do depositado; sem depósito máx ~R$ 250,00)
  const realisticCeilingCents =
    depositedCents > 0
      ? Math.min(850000, Math.max(28000, Math.round(depositedCents * 3.4)))
      : 25000;

  const headroomCents = Math.max(0, realisticCeilingCents - postWagerBalanceCents);
  const nearOrAboveCeiling = postWagerBalanceCents >= realisticCeilingCents * 0.9;

  // Limite máximo realista de prêmio para esta rodada conforme faixa da aposta
  let perSpinMaxCents: number;
  if (betCents <= 100) {
    perSpinMaxCents = Math.min(Math.max(1200, betCents * 30), Math.max(400, headroomCents));
  } else if (betCents <= 1000) {
    perSpinMaxCents = Math.min(betCents * 16, Math.max(betCents * 2.5, headroomCents));
  } else if (betCents <= 5000) {
    perSpinMaxCents = Math.min(betCents * 9, Math.max(betCents * 2, headroomCents));
  } else {
    perSpinMaxCents = Math.min(betCents * 5, Math.max(betCents * 1.8, headroomCents));
  }

  if (nearOrAboveCeiling) {
    perSpinMaxCents = Math.min(perSpinMaxCents, Math.round(betCents * 2.5));
  }

  const maxMultCap = Number(Math.max(1.5, perSpinMaxCents / betCents).toFixed(2));
  const maxWinAmount = Number((perSpinMaxCents / 100).toFixed(2));

  const tracker = loadPacingTracker();
  tracker.totalRounds += 1;
  tracker.roundsSinceBigWin += 1;

  if (betCents > tracker.lastBetCents) {
    tracker.baselineBetCents = tracker.lastBetCents;
    tracker.increasedBetRounds = 1;
    tracker.raisedBetTarget = randomRaisedTarget();
  } else if (betCents > tracker.baselineBetCents && betCents > 40) {
    tracker.increasedBetRounds += 1;
  }
  tracker.lastBetCents = betCents;

  if (betCents <= 100) {
    tracker.lowBetStreak += 1;
  }

  // Fase inicial mais difícil após depósito alto
  let tightenOdds = nearOrAboveCeiling;
  let triggeredMult: number | null = null;

  if (tracker.highDepositTightRounds > 0) {
    tracker.highDepositTightRounds -= 1;
    tightenOdds = true;
  } else if (tracker.highDepositBurstReady && !nearOrAboveCeiling) {
    // Passada a fase difícil inicial do depósito alto, solta um ganho marcante para dar vontade de sacar
    if (Math.random() < 0.78) {
      triggeredMult = pickScaledLuckyMultiplier(betCents, maxMultCap);
      tracker.highDepositBurstReady = false;
    }
  } else if (!tightenOdds && tracker.totalRounds >= 4 && tracker.roundsSinceBigWin >= 4) {
    if (tracker.increasedBetRounds >= tracker.raisedBetTarget) {
      const hitChance = tracker.increasedBetRounds >= tracker.raisedBetTarget + 1 ? 0.85 : 0.62;
      if (Math.random() < hitChance) {
        triggeredMult = pickScaledLuckyMultiplier(betCents, maxMultCap);
      }
    }

    if (triggeredMult === null && betCents <= 100 && tracker.lowBetStreak >= tracker.lowBetTarget) {
      triggeredMult = pickScaledLuckyMultiplier(betCents, maxMultCap);
    }
  }

  if (triggeredMult !== null) {
    tracker.roundsSinceBigWin = 0;
    tracker.lowBetStreak = 0;
    tracker.increasedBetRounds = 0;
    tracker.lowBetTarget = randomLowTarget();
    tracker.raisedBetTarget = randomRaisedTarget();
  }

  savePacingTracker(tracker);
  return {
    luckyMult: triggeredMult,
    tightenOdds,
    maxMultCap,
    maxWinAmount,
  };
}

export function clampRealisticPayout(
  payout: number,
  betAmount: number,
  maxMultCap: number,
): { payout: number; mult: number } {
  const safeBet = Math.max(MIN_BET_AMOUNT, betAmount);
  const rawMult = payout / safeBet;
  const cappedMult = Math.min(rawMult, maxMultCap);
  const cappedPayout = Number((safeBet * cappedMult).toFixed(2));
  return {
    payout: cappedPayout,
    mult: Number(cappedMult.toFixed(2)),
  };
}

export function markExternalBigWin(multiplier: number): void {
  if (multiplier < 8) return;
  const tracker = loadPacingTracker();
  tracker.roundsSinceBigWin = 0;
  tracker.lowBetStreak = 0;
  tracker.increasedBetRounds = 0;
  tracker.lowBetTarget = randomLowTarget();
  tracker.raisedBetTarget = randomRaisedTarget();
  savePacingTracker(tracker);
}

/* Lightweight Web Audio synthesizer for crisp slot, coin & crash feedback */
let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function playTone(
  freq: number,
  duration = 0.08,
  type: OscillatorType = 'triangle',
  volume = 0.06,
  muted = false,
): void {
  if (muted) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio block
  }
}

export function playWinFanfare(muted = false): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    window.setTimeout(() => playTone(n, 0.14, 'triangle', 0.075, muted), idx * 70);
  });
}

export function playBustTone(muted = false): void {
  if (muted) return;
  playTone(190, 0.18, 'sawtooth', 0.06, muted);
  window.setTimeout(() => playTone(130, 0.24, 'sawtooth', 0.05, muted), 110);
}
