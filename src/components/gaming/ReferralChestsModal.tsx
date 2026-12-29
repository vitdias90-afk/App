import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  Lock,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { formatCredits } from '../../lib/gamingHubStore';

export interface ReferralChestTier {
  id: number;
  label: string;
  requiredReferrals: number;
  reward: number;
}

export const REFERRAL_CHEST_TIERS: ReferralChestTier[] = [
  { id: 1, label: 'Baú 1', requiredReferrals: 1, reward: 10 },
  { id: 2, label: 'Baú 2', requiredReferrals: 3, reward: 30 },
  { id: 3, label: 'Baú 3', requiredReferrals: 5, reward: 60 },
  { id: 4, label: 'Baú 4', requiredReferrals: 10, reward: 150 },
  { id: 5, label: 'Baú 5', requiredReferrals: 20, reward: 350 },
  { id: 6, label: 'Baú 6', requiredReferrals: 35, reward: 700 },
  { id: 7, label: 'Baú 7', requiredReferrals: 50, reward: 1200 },
  { id: 8, label: 'Baú 8', requiredReferrals: 100, reward: 3000 },
];

const DEFAULT_STORAGE_KEY = 'luck833_referral_chests_state_v1';

interface StoredReferralState {
  validReferrals: number;
  claimedIds: number[];
  inviteCode: string;
}

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LUCK-${out}`;
}

function readStoredState(storageKey: string): StoredReferralState {
  if (typeof window === 'undefined') {
    return { validReferrals: 0, claimedIds: [], inviteCode: 'LUCK-833VIP' };
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredReferralState>;
      return {
        validReferrals: Math.max(0, Math.floor(Number(parsed.validReferrals) || 0)),
        claimedIds: Array.isArray(parsed.claimedIds)
          ? parsed.claimedIds.filter((n): n is number => typeof n === 'number')
          : [],
        inviteCode:
          typeof parsed.inviteCode === 'string' && parsed.inviteCode.trim()
            ? parsed.inviteCode.trim()
            : generateInviteCode(),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    validReferrals: 0,
    claimedIds: [],
    inviteCode: generateInviteCode(),
  };
}

function writeStoredState(storageKey: string, state: StoredReferralState): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function useReferralChests(storageKey = DEFAULT_STORAGE_KEY) {
  const [state, setState] = useState<StoredReferralState>(() => readStoredState(storageKey));

  // Keep multiple buttons/tabs synced
  useEffect(() => {
    const handleSync = (e: StorageEvent) => {
      if (e.key === storageKey) {
        setState(readStoredState(storageKey));
      }
    };
    const handleCustom = () => {
      setState(readStoredState(storageKey));
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('luck833-referral-updated', handleCustom);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('luck833-referral-updated', handleCustom);
    };
  }, [storageKey]);

  const persist = useCallback(
    (updater: (prev: StoredReferralState) => StoredReferralState) => {
      setState((prev) => {
        const next = updater(prev);
        writeStoredState(storageKey, next);
        window.dispatchEvent(new CustomEvent('luck833-referral-updated'));
        return next;
      });
    },
    [storageKey],
  );

  const simulateOneReferral = useCallback(() => {
    persist((prev) => ({
      ...prev,
      validReferrals: prev.validReferrals + 1,
    }));
  }, [persist]);

  const markChestClaimed = useCallback(
    (chestId: number) => {
      persist((prev) =>
        prev.claimedIds.includes(chestId)
          ? prev
          : { ...prev, claimedIds: [...prev.claimedIds, chestId] },
      );
    },
    [persist],
  );

  const resetProgress = useCallback(() => {
    persist((prev) => ({
      ...prev,
      validReferrals: 0,
      claimedIds: [],
    }));
  }, [persist]);

  const availableCount = useMemo(
    () =>
      REFERRAL_CHEST_TIERS.filter(
        (t) => state.validReferrals >= t.requiredReferrals && !state.claimedIds.includes(t.id),
      ).length,
    [state.claimedIds, state.validReferrals],
  );

  const inviteUrl = useMemo(() => {
    if (typeof window === 'undefined') return `https://luck833.vercel.app/?ref=${state.inviteCode}`;
    return `${window.location.origin}/?ref=${encodeURIComponent(state.inviteCode)}`;
  }, [state.inviteCode]);

  return {
    validReferrals: state.validReferrals,
    claimedIds: state.claimedIds,
    inviteCode: state.inviteCode,
    inviteUrl,
    availableCount,
    simulateOneReferral,
    markChestClaimed,
    resetProgress,
  };
}

function ChestArtwork({
  status,
  opening,
}: {
  status: 'locked' | 'ready' | 'claimed';
  opening: boolean;
}) {
  if (status === 'claimed') {
    return (
      <svg viewBox="0 0 64 56" className="w-12 h-11 mx-auto">
        <rect x="8" y="26" width="48" height="24" rx="4" fill="#2A2116" stroke="#A68238" strokeWidth="2.2" />
        <path d="M8 26 L14 10 Q32 4 50 10 L56 26 Z" fill="#18120B" stroke="#A68238" strokeWidth="2" />
        <rect x="26" y="23" width="12" height="9" rx="2" fill="#E6B44C" />
        <circle cx="32" cy="21" r="6" fill="#10B981" stroke="#ECFDF5" strokeWidth="1.5" />
        <path d="M29 21 L31 23 L35 19" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 56"
      className={`w-12 h-11 mx-auto transition-transform duration-300 ${
        opening ? 'scale-125 -translate-y-1' : status === 'ready' ? 'animate-bounce' : 'opacity-75'
      }`}
    >
      <defs>
        <linearGradient id={`chestGold-${status}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={status === 'ready' ? '#FFF3B0' : '#A18A5B'} />
          <stop offset="55%" stopColor={status === 'ready' ? '#F4C14E' : '#6E5A35'} />
          <stop offset="100%" stopColor={status === 'ready' ? '#9C6B17' : '#3C301A'} />
        </linearGradient>
      </defs>
      {/* Lid */}
      <path
        d="M10 24 Q10 10 32 10 Q54 10 54 24 Z"
        fill={status === 'ready' ? '#991B1B' : '#262129'}
        stroke={`url(#chestGold-${status})`}
        strokeWidth="2.8"
      />
      {/* Body */}
      <rect
        x="8"
        y="24"
        width="48"
        height="26"
        rx="4"
        fill={status === 'ready' ? '#7F1D1D' : '#1B181E'}
        stroke={`url(#chestGold-${status})`}
        strokeWidth="2.8"
      />
      {/* Gold straps */}
      <rect x="17" y="13" width="5" height="37" fill={`url(#chestGold-${status})`} opacity="0.9" />
      <rect x="42" y="13" width="5" height="37" fill={`url(#chestGold-${status})`} opacity="0.9" />
      {/* Center clasp */}
      <rect
        x="26"
        y="21"
        width="12"
        height="13"
        rx="3"
        fill={`url(#chestGold-${status})`}
        stroke="#451A03"
        strokeWidth="1.6"
      />
      <circle cx="32" cy="27.5" r="2.2" fill="#2A1604" />
    </svg>
  );
}

export function ReferralChestsButton({
  availableCount,
  onClick,
  compact = false,
}: {
  availableCount: number;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative inline-flex items-center gap-1.5 rounded-xl border border-[#F4C14E]/60 bg-gradient-to-b from-[#2A1D0B] to-[#140E06] hover:border-[#FFF3B0] text-[#FFF3B0] font-extrabold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
        compact ? 'h-8 px-2.5 text-[10px]' : 'h-9 sm:h-10 px-3 text-xs'
      }`}
    >
      <Gift className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#F4C14E] shrink-0`} />
      <span>Baús / Convide</span>
      {availableCount > 0 && (
        <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-black leading-none animate-bounce shadow-[0_0_10px_rgba(239,68,68,0.8)]">
          {availableCount}
        </span>
      )}
    </button>
  );
}

export interface ReferralChestsModalProps {
  open: boolean;
  onClose: () => void;
  isMuted?: boolean;
  storageKey?: string;
  onClaimReward: (amount: number, chestId: number) => void;
}

export function ReferralChestsModal({
  open,
  onClose,
  isMuted = false,
  storageKey = DEFAULT_STORAGE_KEY,
  onClaimReward,
}: ReferralChestsModalProps) {
  const {
    validReferrals,
    claimedIds,
    inviteUrl,
    availableCount,
    simulateOneReferral,
    markChestClaimed,
    resetProgress,
  } = useReferralChests(storageKey);

  const [copied, setCopied] = useState(false);
  const [openingId, setOpeningId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playVictorySound = useCallback(() => {
    if (isMuted || typeof window === 'undefined') return;
    try {
      if (!audioCtxRef.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => {
        const now = ctx.currentTime + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.09, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      });
    } catch {
      // ignore audio errors
    }
  }, [isMuted]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // fallback via temporary input
      const el = document.createElement('input');
      el.value = inviteUrl;
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenChest = (tier: ReferralChestTier) => {
    if (openingId !== null) return;
    if (validReferrals < tier.requiredReferrals || claimedIds.includes(tier.id)) return;
    setOpeningId(tier.id);
    playVictorySound();
    window.setTimeout(() => {
      markChestClaimed(tier.id);
      onClaimReward(tier.reward, tier.id);
      setFeedback(`+${formatCredits(tier.reward)} creditado no seu saldo! (${tier.label})`);
      setOpeningId(null);
      window.setTimeout(() => setFeedback(null), 2800);
    }, 450);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-2xl max-h-[92dvh] rounded-2xl border-2 border-[#F4C14E] bg-[linear-gradient(180deg,#1B140A_0%,#0B0A0D_100%)] text-[#FFFDF5] shadow-[0_24px_70px_rgba(0,0,0,0.9),0_0_32px_rgba(244,193,78,0.25)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#F4C14E]/25 bg-[#161108]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F4C14E] to-[#9C6B17] text-[#140D02] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#FFF3B0] truncate">
                Baús por Indicação
              </h2>
              <p className="text-[11px] text-[#C8B996] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#F4C14E]" />
                <span>
                  <strong className="text-white tabular-nums">{validReferrals}</strong> indicado(s) válido(s)
                  {availableCount > 0 && (
                    <span className="text-emerald-400 font-bold"> · {availableCount} pronto(s) para abrir</span>
                  )}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Invite Link Box */}
          <div className="rounded-xl bg-[#110E08] border border-[#F4C14E]/35 p-3.5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#F4C14E]">
              Seu Link Exclusivo de Convite
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="flex-1 h-10 px-3 rounded-lg bg-[#08070A] border border-white/15 font-mono text-xs text-[#FFF3B0] outline-none truncate"
              />
              <button
                type="button"
                onClick={() => void handleCopy()}
                className={`h-10 px-4 rounded-lg text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gradient-to-b from-[#F4C14E] to-[#B37B16] text-[#140D02]'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copiado!' : 'Copiar Link'}</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div className="rounded-xl bg-emerald-950/90 border border-emerald-400/60 px-3.5 py-2.5 text-xs font-bold text-emerald-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* 8 Progressive Chests Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {REFERRAL_CHEST_TIERS.map((tier) => {
              const claimed = claimedIds.includes(tier.id);
              const unlocked = validReferrals >= tier.requiredReferrals;
              const status: 'locked' | 'ready' | 'claimed' = claimed
                ? 'claimed'
                : unlocked
                  ? 'ready'
                  : 'locked';
              const missing = Math.max(0, tier.requiredReferrals - validReferrals);
              const progressPct = Math.min(100, (validReferrals / tier.requiredReferrals) * 100);

              return (
                <button
                  key={tier.id}
                  type="button"
                  disabled={status !== 'ready' || openingId !== null}
                  onClick={() => handleOpenChest(tier)}
                  className={`relative rounded-xl p-2.5 text-center flex flex-col items-center justify-between gap-1.5 border transition-all ${
                    status === 'ready'
                      ? 'bg-[radial-gradient(circle_at_50%_20%,rgba(244,193,78,0.28),rgba(127,29,29,0.5))] border-[#FFF3B0] shadow-[0_0_18px_rgba(244,193,78,0.45)] cursor-pointer hover:scale-[1.03]'
                      : status === 'claimed'
                        ? 'bg-[#12110E] border-emerald-500/40 cursor-default'
                        : 'bg-[#121014] border-white/10 cursor-not-allowed'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[10px] font-bold">
                    <span className="text-[#C8B996]">{tier.label}</span>
                    {status === 'locked' && <Lock className="w-3 h-3 text-slate-500" />}
                    {status === 'ready' && (
                      <span className="text-[#FFF3B0] font-black">ABRIR</span>
                    )}
                    {status === 'claimed' && (
                      <span className="text-emerald-400 font-black">Resgatado</span>
                    )}
                  </div>

                  <ChestArtwork status={status} opening={openingId === tier.id} />

                  <div className="space-y-1 w-full">
                    <p className="font-mono text-sm font-black tabular-nums text-[#FFF3B0]">
                      {formatCredits(tier.reward)}
                    </p>
                    <p className="text-[9.5px] font-semibold text-[#C8B996]">
                      {status === 'claimed'
                        ? 'Prêmio resgatado'
                        : status === 'ready'
                          ? 'Clique para resgatar!'
                          : `Faltam ${missing} indicado${missing === 1 ? '' : 's'}`}
                    </p>
                    <div className="w-full h-1.5 rounded-full bg-black/60 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          status === 'claimed'
                            ? 'bg-emerald-500'
                            : status === 'ready'
                              ? 'bg-[#FFF3B0]'
                              : 'bg-[#F4C14E]/60'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer with Discreet Simulation Button */}
        <div className="px-4 sm:px-5 py-3 border-t border-[#F4C14E]/20 bg-[#100D08] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={simulateOneReferral}
              className="h-8 px-3 rounded-lg bg-white/5 hover:bg-[#F4C14E]/15 border border-[#F4C14E]/35 text-[11px] font-bold text-[#FFF3B0] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Simular 1 Indicado Válido</span>
            </button>
            {validReferrals > 0 && (
              <button
                type="button"
                onClick={resetProgress}
                className="h-8 px-2.5 rounded-lg text-[10px] font-semibold text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                Zerar teste
              </button>
            )}
          </div>
          <span className="text-[10px] text-[#9E9074]">
            Progresso salvo neste navegador
          </span>
        </div>
      </div>
    </div>
  );
}
