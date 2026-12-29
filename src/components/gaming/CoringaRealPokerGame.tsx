import { useCallback, useRef, useState } from 'react';
import { Info, Volume2, VolumeX, X } from 'lucide-react';
import {
  clampRealisticPayout,
  evaluateGameRoundControl,
  formatCredits,
  MIN_BET_AMOUNT,
  RtpModeId,
} from '../../lib/gamingHubStore';
import {
  ReferralChestsButton,
  ReferralChestsModal,
  useReferralChests,
} from './ReferralChestsModal';

export interface CoringaRealProps {
  gameTitle: string;
  balance: number;
  totalDeposited?: number;
  isMuted: boolean;
  rtpMode?: RtpModeId;
  onWager: (amount: number) => boolean;
  onPayout: (payout: number, gameTitle: string, multiplier: number) => void;
  onOpenWallet: () => void;
}

type Suit = '♠' | '♥' | '♦' | '♣';

interface PlayingCard {
  id: string;
  rank: number; // 2..14 (14=A), 0=JOKER
  suit: Suit | '★';
  isJoker?: boolean;
}

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const BET_STEPS = [MIN_BET_AMOUNT, 1, 2, 5, 10, 20, 50, 100, 250];

const HAND_PAYOUTS = [
  { name: 'Royal Flush', mult: 100 },
  { name: 'Quinta Igual (Wild)', mult: 60 },
  { name: 'Straight Flush', mult: 40 },
  { name: 'Quadra', mult: 20 },
  { name: 'Full House', mult: 9 },
  { name: 'Flush', mult: 6 },
  { name: 'Sequência', mult: 4 },
  { name: 'Trinca', mult: 3 },
  { name: 'Dois Pares', mult: 2 },
  { name: 'Par (J, Q, K, A)', mult: 1 },
];

function rankLabel(rank: number): string {
  if (rank === 14) return 'A';
  if (rank === 13) return 'K';
  if (rank === 12) return 'Q';
  if (rank === 11) return 'J';
  return String(rank);
}

function buildDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const s of SUITS) {
    for (let r = 2; r <= 14; r++) {
      deck.push({ id: `${r}-${s}`, rank: r, suit: s });
    }
  }
  deck.push({ id: 'JOKER-1', rank: 0, suit: '★', isJoker: true });
  deck.push({ id: 'JOKER-2', rank: 0, suit: '★', isJoker: true });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function evaluateJokerHand(cards: PlayingCard[]): { name: string; mult: number } | null {
  const jokers = cards.filter((c) => c.isJoker).length;
  const normals = cards.filter((c) => !c.isJoker);
  const rankCounts = new Map<number, number>();
  const suitCounts = new Map<string, number>();

  for (const c of normals) {
    rankCounts.set(c.rank, (rankCounts.get(c.rank) ?? 0) + 1);
    suitCounts.set(c.suit, (suitCounts.get(c.suit) ?? 0) + 1);
  }

  const counts = Array.from(rankCounts.values()).sort((a, b) => b - a);
  const maxSame = (counts[0] ?? 0) + jokers;
  const isFlush = suitCounts.size <= 1;

  // Check Straight with wildcards
  const uniqueRanks = Array.from(rankCounts.keys()).sort((a, b) => a - b);
  let isStraight = false;
  let isRoyal = false;
  if (uniqueRanks.length + jokers === 5) {
    const min = uniqueRanks[0];
    const max = uniqueRanks[uniqueRanks.length - 1];
    if (max - min <= 4) {
      isStraight = true;
      if (min >= 10) isRoyal = true;
    }
    // Low ace straight A-2-3-4-5
    if (uniqueRanks.includes(14)) {
      const lowRanks = uniqueRanks.map((r) => (r === 14 ? 1 : r)).sort((a, b) => a - b);
      if (lowRanks[lowRanks.length - 1] - lowRanks[0] <= 4) isStraight = true;
    }
  }

  if (isFlush && isRoyal) return { name: 'Royal Flush', mult: 100 };
  if (maxSame >= 5) return { name: 'Quinta Igual (Wild)', mult: 60 };
  if (isFlush && isStraight) return { name: 'Straight Flush', mult: 40 };
  if (maxSame === 4) return { name: 'Quadra', mult: 20 };
  if (counts.length === 2 && maxSame === 3 && (counts[1] ?? 0) === 2) {
    return { name: 'Full House', mult: 9 };
  }
  if (isFlush) return { name: 'Flush', mult: 6 };
  if (isStraight) return { name: 'Sequência', mult: 4 };
  if (maxSame === 3) return { name: 'Trinca', mult: 3 };
  if ((counts[0] ?? 0) === 2 && (counts[1] ?? 0) === 2) return { name: 'Dois Pares', mult: 2 };
  // Pair of J, Q, K, A (or joker pairing a high card)
  for (const r of [14, 13, 12, 11]) {
    if ((rankCounts.get(r) ?? 0) + jokers >= 2) {
      return { name: `Par de ${rankLabel(r)}`, mult: 1 };
    }
  }
  return null;
}

function CardView({
  card,
  held,
  onClick,
  disabled,
}: {
  card: PlayingCard | null;
  held: boolean;
  onClick: () => void;
  disabled: boolean;
}) {
  const isRed = card?.suit === '♥' || card?.suit === '♦';
  return (
    <button
      type="button"
      disabled={disabled || !card}
      onClick={onClick}
      className={`relative aspect-[2.4/3.5] w-full rounded-xl transition-transform duration-150 flex flex-col justify-between p-1.5 sm:p-2 cursor-pointer select-none ${
        !card
          ? 'bg-[repeating-linear-gradient(45deg,#1b1409,#1b1409_6px,#2a1f0e_6px,#2a1f0e_12px)] border-2 border-[#f4c14e]/60'
          : card.isJoker
            ? 'bg-[linear-gradient(155deg,#1b1121,#3a1019)] border-2 border-[#fff3b0] shadow-[0_0_14px_rgba(244,193,78,0.45)]'
            : 'bg-[#fffdf5] border-2 border-[#d49b2a]'
      } ${held ? '-translate-y-2 ring-2 ring-[#fff3b0]' : 'hover:-translate-y-0.5'}`}
    >
      {held && (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#f4c14e] text-[#140d02] text-[8px] sm:text-[9px] font-black tracking-wider shadow">
          HOLD
        </span>
      )}

      {card && card.isJoker ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1">
          <svg viewBox="0 0 48 40" className="w-7 h-7 sm:w-9 sm:h-9">
            <path d="M6 34 L12 10 L24 22 L36 10 L42 34 Z" fill="#f4c14e" stroke="#fff3b0" strokeWidth="2" />
            <circle cx="12" cy="8" r="3.5" fill="#ef4444" />
            <circle cx="24" cy="18" r="3.5" fill="#10b981" />
            <circle cx="36" cy="8" r="3.5" fill="#ef4444" />
          </svg>
          <span className="text-[9px] sm:text-[10px] font-black text-[#fff3b0] tracking-wider">
            WILD
          </span>
        </div>
      ) : card ? (
        <>
          <div className={`text-left leading-none font-black text-xs sm:text-sm ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
            {rankLabel(card.rank)}
            <span className="block text-[10px]">{card.suit}</span>
          </div>
          <div className={`text-center text-xl sm:text-3xl font-bold leading-none ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
            {card.suit}
          </div>
          <div className={`text-right leading-none font-black text-xs sm:text-sm rotate-180 ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
            {rankLabel(card.rank)}
          </div>
        </>
      ) : null}
    </button>
  );
}

export function CoringaRealPokerGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  onWager,
  onPayout,
  onOpenWallet,
}: CoringaRealProps) {
  const [betIdx, setBetIdx] = useState(2); // R$ 2,00
  const [deck, setDeck] = useState<PlayingCard[]>(() => buildDeck());
  const [hand, setHand] = useState<(PlayingCard | null)[]>([null, null, null, null, null]);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [phase, setPhase] = useState<'IDLE' | 'HOLDING'>('IDLE');
  const [statusText, setStatusText] = useState('Toque em Distribuir para receber 5 cartas');
  const [statusTone, setStatusTone] = useState<'idle' | 'win'>('idle');
  const [lastWin, setLastWin] = useState(0);
  const [localMuted, setLocalMuted] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);
  const referral = useReferralChests();
  const audioCtxRef = useRef<AudioContext | null>(null);

  const muted = isMuted || localMuted;
  const currentBet = BET_STEPS[betIdx];

  const playTone = useCallback(
    (freq: number, dur: number, type: OscillatorType = 'triangle', vol = 0.07, delay = 0) => {
      if (muted || typeof window === 'undefined') return;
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
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch {
        // ignore audio errors
      }
    },
    [muted],
  );

  const handleDeal = () => {
    if (balance < currentBet) {
      setStatusTone('idle');
      setStatusText('Saldo insuficiente — recarregue na carteira');
      onOpenWallet();
      return;
    }
    if (!onWager(currentBet)) return;

    const freshDeck = buildDeck();
    const dealt = freshDeck.slice(0, 5);
    setDeck(freshDeck.slice(5));
    setHand(dealt);
    setHeld([false, false, false, false, false]);
    setPhase('HOLDING');
    setStatusTone('idle');
    setStatusText('Escolha quais cartas segurar (HOLD) e clique em Trocar');
    dealt.forEach((_, i) => playTone(320 + i * 55, 0.06, 'triangle', 0.05, i * 0.04));
  };

  const handleDraw = () => {
    let cursor = 0;
    const nextHand = hand.map((card, i) => {
      if (held[i] && card) return card;
      const replacement = deck[cursor++];
      return replacement ?? card;
    }) as PlayingCard[];

    setHand(nextHand);
    setPhase('IDLE');
    playTone(520, 0.08, 'triangle', 0.06);

    const result = evaluateJokerHand(nextHand);
    if (result) {
      const control = evaluateGameRoundControl(currentBet, balance, totalDeposited);
      const raw = Number((currentBet * result.mult).toFixed(2));
      const { payout, mult } = clampRealisticPayout(raw, currentBet, control.maxMultCap);
      setLastWin(payout);
      setStatusTone('win');
      setStatusText(`${result.name}! +${formatCredits(payout)}`);
      onPayout(payout, gameTitle, mult);
      [523, 659, 784, 1046].forEach((n, i) => playTone(n, 0.2, 'triangle', 0.085, i * 0.065));
    } else {
      setStatusTone('idle');
      setStatusText('Sem combinação · Distribua novamente');
    }
  };

  const toggleHold = (idx: number) => {
    if (phase !== 'HOLDING') return;
    setHeld((prev) => prev.map((h, i) => (i === idx ? !h : h)));
    playTone(460, 0.04, 'sine', 0.05);
  };

  return (
    <div className="relative mx-auto w-full max-w-[460px] rounded-[24px] overflow-hidden border border-[#F4C14E]/40 bg-[radial-gradient(ellipse_90%_55%_at_50%_15%,#0b4a38_0%,#081915_58%,#060808_100%)] text-[#FFFDF5] p-3.5 sm:p-5 shadow-2xl space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/15">
        <div>
          <p className="font-display text-sm sm:text-base font-extrabold text-[#FFF3B0]">
            {gameTitle}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/80">
            Joker Poker · Hold &amp; Wild
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <ReferralChestsButton
            compact
            availableCount={referral.availableCount}
            onClick={() => setReferralOpen(true)}
          />
          <button
            type="button"
            onClick={() => setShowInfo(true)}
            className="w-8 h-8 rounded-lg bg-black/35 border border-[#F4C14E]/40 text-[#FFF3B0] flex items-center justify-center cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLocalMuted((m) => !m)}
            className="w-8 h-8 rounded-lg bg-black/35 border border-[#F4C14E]/40 text-[#FFF3B0] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Compact Paytable Strip */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 px-3 py-2 rounded-xl bg-black/35 border border-[#F4C14E]/25 text-[10px] font-mono">
        {HAND_PAYOUTS.slice(0, 6).map((p) => (
          <div key={p.name} className="flex justify-between gap-1 text-emerald-100/90">
            <span className="truncate">{p.name}</span>
            <strong className="text-[#FFF3B0]">{p.mult}×</strong>
          </div>
        ))}
      </div>

      {/* Status Banner */}
      <div
        className={`rounded-full px-3 py-1.5 text-center text-xs font-extrabold border ${
          statusTone === 'win'
            ? 'bg-[#F4C14E] border-[#FFF8D6] text-[#140D02]'
            : 'bg-black/40 border-[#F4C14E]/30 text-[#FFF3B0]'
        }`}
      >
        {statusText}
      </div>

      {/* 5 Playing Cards */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-2">
        {hand.map((card, i) => (
          <CardView
            key={i}
            card={card}
            held={held[i]}
            disabled={phase !== 'HOLDING'}
            onClick={() => toggleHold(i)}
          />
        ))}
      </div>

      {/* Bottom Panel */}
      <div className="rounded-2xl p-3 bg-black/45 border border-[#F4C14E]/30 space-y-2.5">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-black/45 border border-white/10 py-1.5 px-1">
            <p className="text-[8.5px] font-bold uppercase text-emerald-200/70">Saldo</p>
            <p className="text-xs font-mono font-black text-[#FFF3B0] truncate">{formatCredits(balance)}</p>
          </div>
          <div className="rounded-lg bg-black/45 border border-white/10 grid grid-cols-[26px_1fr_26px] items-center overflow-hidden">
            <button
              type="button"
              disabled={phase === 'HOLDING' || betIdx === 0}
              onClick={() => setBetIdx((i) => Math.max(0, i - 1))}
              className="h-full bg-[#F4C14E]/15 text-[#FFF3B0] font-black cursor-pointer disabled:opacity-35"
            >
              −
            </button>
            <div>
              <p className="text-[8px] font-bold uppercase text-emerald-200/70">Aposta</p>
              <p className="text-[11px] font-mono font-black text-white">{formatCredits(currentBet)}</p>
            </div>
            <button
              type="button"
              disabled={phase === 'HOLDING' || betIdx === BET_STEPS.length - 1}
              onClick={() => setBetIdx((i) => Math.min(BET_STEPS.length - 1, i + 1))}
              className="h-full bg-[#F4C14E]/15 text-[#FFF3B0] font-black cursor-pointer disabled:opacity-35"
            >
              +
            </button>
          </div>
          <div className="rounded-lg bg-black/45 border border-white/10 py-1.5 px-1">
            <p className="text-[8.5px] font-bold uppercase text-emerald-200/70">Último</p>
            <p className="text-xs font-mono font-black text-emerald-400 truncate">{formatCredits(lastWin)}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={phase === 'HOLDING' ? handleDraw : handleDeal}
          className="w-full h-12 rounded-xl border-2 border-[#FFF8D6] bg-gradient-to-b from-[#F4C14E] to-[#B37B16] text-[#140D02] text-sm font-black uppercase tracking-wider shadow-lg cursor-pointer active:scale-[0.98]"
        >
          {phase === 'HOLDING' ? 'Trocar Cartas' : 'Distribuir Cartas'}
        </button>
      </div>

      {showInfo && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#0D1916] border-2 border-[#F4C14E] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#FFF3B0]">Tabela Coringa Real</h3>
              <button type="button" onClick={() => setShowInfo(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1 text-xs font-mono">
              {HAND_PAYOUTS.map((p) => (
                <div key={p.name} className="flex justify-between py-1 border-b border-white/10 text-emerald-50">
                  <span>{p.name}</span>
                  <strong className="text-[#FFF3B0]">{p.mult}×</strong>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="w-full h-10 rounded-xl bg-gradient-to-b from-[#F4C14E] to-[#B37B16] text-[#140D02] text-xs font-black uppercase cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      <ReferralChestsModal
        open={referralOpen}
        isMuted={muted}
        onClose={() => setReferralOpen(false)}
        onClaimReward={(amount, chestId) => {
          onPayout(amount, `Baú Indicação #${chestId}`, 1);
          setLastWin(amount);
          setStatusTone('win');
          setStatusText(`Baú ${chestId}: +${formatCredits(amount)} creditado!`);
        }}
      />
    </div>
  );
}
