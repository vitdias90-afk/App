import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Info,
  Maximize2,
  Repeat,
  RotateCw,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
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

export interface GoldenLionSlotProps {
  gameTitle: string;
  balance: number;
  totalDeposited?: number;
  isMuted: boolean;
  rtpMode?: RtpModeId;
  onWager: (amount: number) => boolean;
  onPayout: (payout: number, gameTitle: string, multiplier: number) => void;
  onOpenWallet: () => void;
}

type LionSymbolKey = 'moeda' | 'lingote' | 'saco' | 'amuleto' | 'leao';

interface LionSymbolDef {
  id: LionSymbolKey;
  name: string;
  lineMult: number;
  weight: number;
  isWild?: boolean;
}

const SYMBOLS: Record<LionSymbolKey, LionSymbolDef> = {
  moeda: { id: 'moeda', name: 'Moeda', lineMult: 3, weight: 30 },
  lingote: { id: 'lingote', name: 'Lingote', lineMult: 6, weight: 24 },
  saco: { id: 'saco', name: 'Saco Ouro', lineMult: 10, weight: 18 },
  amuleto: { id: 'amuleto', name: 'Amuleto', lineMult: 25, weight: 11 },
  leao: { id: 'leao', name: 'Wild Leão', lineMult: 100, weight: 7, isWild: true },
};

const BASE_KEYS: LionSymbolKey[] = ['moeda', 'lingote', 'saco', 'amuleto'];
const ALL_KEYS: LionSymbolKey[] = ['moeda', 'lingote', 'saco', 'amuleto', 'leao'];

const PAYLINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const PAYLINE_COORDS: { x1: number; y1: number; x2: number; y2: number }[] = [
  { x1: 20, y1: 50, x2: 280, y2: 50 },
  { x1: 20, y1: 150, x2: 280, y2: 150 },
  { x1: 20, y1: 250, x2: 280, y2: 250 },
  { x1: 24, y1: 24, x2: 276, y2: 276 },
  { x1: 276, y1: 24, x2: 24, y2: 276 },
];

const BET_STEPS = [MIN_BET_AMOUNT, 0.8, 1.2, 2, 4, 6, 10, 20, 50, 100, 250, 500];

function pickWeightedKey(): LionSymbolKey {
  const total = ALL_KEYS.reduce((acc, k) => acc + SYMBOLS[k].weight, 0);
  let r = Math.random() * total;
  for (const k of ALL_KEYS) {
    r -= SYMBOLS[k].weight;
    if (r <= 0) return k;
  }
  return 'moeda';
}

function LionSymbolSvg({ id }: { id: LionSymbolKey }) {
  switch (id) {
    case 'moeda':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="glCoin" cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="40" r="32" fill="url(#glCoin)" stroke="#fde68a" strokeWidth="3" />
          <circle cx="40" cy="40" r="24" fill="none" stroke="#78350f" strokeWidth="2" />
          <rect x="31" y="31" width="18" height="18" rx="2" fill="#451a03" stroke="#fde68a" strokeWidth="2" />
        </svg>
      );
    case 'lingote':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <linearGradient id="glIngot" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <path
            d="M12 46 Q40 60 68 46 L62 28 Q40 38 18 28 Z"
            fill="url(#glIngot)"
            stroke="#78350f"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <ellipse cx="40" cy="27" rx="20" ry="10" fill="#fde68a" stroke="#92400e" strokeWidth="2.5" />
          <path d="M24 27 Q40 34 56 27" fill="none" stroke="#b45309" strokeWidth="2" />
        </svg>
      );
    case 'saco':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="glBag" cx="40%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
          <path d="M28 18 L52 18 L46 28 L34 28 Z" fill="#dc2626" stroke="#fde68a" strokeWidth="2.2" />
          <path
            d="M28 29 C14 40 12 64 24 70 L56 70 C68 64 66 40 52 29 Z"
            fill="url(#glBag)"
            stroke="#fde68a"
            strokeWidth="2.6"
          />
          <rect x="30" y="25" width="20" height="6" rx="3" fill="#facc15" stroke="#78350f" strokeWidth="1.6" />
          <circle cx="40" cy="50" r="11" fill="#facc15" stroke="#78350f" strokeWidth="2" />
          <text x="40" y="55" textAnchor="middle" fontSize="14" fontWeight="900" fill="#78350f">
            $
          </text>
        </svg>
      );
    case 'amuleto':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="glAmulet" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="45%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#450a0a" />
            </radialGradient>
          </defs>
          <path d="M40 8 L40 18" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" />
          <polygon
            points="40,14 66,40 40,66 14,40"
            fill="url(#glAmulet)"
            stroke="#fde68a"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon points="40,24 56,40 40,56 24,40" fill="none" stroke="#fef08a" strokeWidth="2" />
          <circle cx="40" cy="40" r="6" fill="#fef08a" />
          <path d="M40 66 L34 75 M40 66 L46 75 M40 66 L40 77" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'leao':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="glWild" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#7c2d12" />
            </radialGradient>
          </defs>
          <path
            d="M40 6 L47 17 L59 12 L57 24 L70 26 L63 36 L74 44 L62 50 L68 62 L55 61 L53 73 L44 66 L40 76 L36 66 L27 73 L25 61 L12 62 L18 50 L6 44 L17 36 L10 26 L23 24 L21 12 L33 17 Z"
            fill="url(#glWild)"
            stroke="#451a03"
            strokeWidth="2"
          />
          <ellipse cx="40" cy="42" rx="18" ry="17" fill="#fde68a" stroke="#78350f" strokeWidth="2" />
          <ellipse cx="33" cy="39" rx="3.4" ry="4" fill="#1c0d0d" />
          <ellipse cx="47" cy="39" rx="3.4" ry="4" fill="#1c0d0d" />
          <circle cx="34" cy="37.5" r="1.3" fill="#fff" />
          <circle cx="48" cy="37.5" r="1.3" fill="#fff" />
          <path d="M36 45 L44 45 L40 50 Z" fill="#991b1b" />
          <path
            d="M40 50 Q35 54 32 51 M40 50 Q45 54 48 51"
            fill="none"
            stroke="#78350f"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function MascotLion({ excited }: { excited: boolean }) {
  return (
    <div
      className={`relative w-20 h-20 sm:w-24 sm:h-24 mx-auto flex items-center justify-center transition-transform duration-300 ${
        excited ? 'scale-110 drop-shadow-[0_0_22px_rgba(253,230,138,0.8)]' : 'scale-100'
      }`}
      aria-hidden="true"
    >
      <div className="absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(230,180,76,0.4),rgba(200,30,30,0.22)_58%,transparent_76%)]" />
      <svg viewBox="0 0 120 120" className="w-full h-full relative z-10">
        <defs>
          <radialGradient id="glManeHero" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#d99b26" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>
          <linearGradient id="glFaceHero" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff4c4" />
            <stop offset="100%" stopColor="#e5a93c" />
          </linearGradient>
        </defs>
        <path
          d="M60 10 L70 24 L86 16 L84 33 L102 36 L92 50 L108 62 L92 72 L100 88 L82 88 L80 105 L66 96 L60 112 L54 96 L40 105 L38 88 L20 88 L28 72 L12 62 L28 50 L18 36 L36 33 L34 16 L50 24 Z"
          fill="url(#glManeHero)"
          stroke="#451a03"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M40 32 L45 14 L54 24 L60 10 L66 24 L75 14 L80 32 Z" fill="#fde047" stroke="#451a03" strokeWidth="2" />
        <circle cx="60" cy="21" r="3.2" fill="#dc2626" />
        <circle cx="48" cy="25" r="2.2" fill="#dc2626" />
        <circle cx="72" cy="25" r="2.2" fill="#dc2626" />
        <ellipse cx="60" cy="60" rx="26" ry="24" fill="url(#glFaceHero)" stroke="#5c2d0c" strokeWidth="2.2" />
        <circle cx="38" cy="43" r="8" fill="#eab308" stroke="#5c2d0c" strokeWidth="2" />
        <circle cx="82" cy="43" r="8" fill="#eab308" stroke="#5c2d0c" strokeWidth="2" />
        <circle cx="38" cy="43" r="4" fill="#991b1b" />
        <circle cx="82" cy="43" r="4" fill="#991b1b" />
        <ellipse cx="49" cy="56" rx="5.2" ry="6" fill="#1c0d0d" />
        <ellipse cx="71" cy="56" rx="5.2" ry="6" fill="#1c0d0d" />
        <circle cx="50.5" cy="54" r="2.1" fill="#fef08a" />
        <circle cx="72.5" cy="54" r="2.1" fill="#fef08a" />
        <path d="M41 48 Q49 44 56 50" fill="none" stroke="#5c2d0c" strokeWidth="3" strokeLinecap="round" />
        <path d="M79 48 Q71 44 64 50" fill="none" stroke="#5c2d0c" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="60" cy="68" rx="12" ry="8.5" fill="#fffbeb" />
        <path d="M55 64 L65 64 L60 70 Z" fill="#991b1b" />
        <path
          d="M60 70 Q54 75 49 71 M60 70 Q66 75 71 71"
          fill="none"
          stroke="#5c2d0c"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M42 84 Q60 95 78 84" fill="none" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
        <circle cx="60" cy="90" r="5" fill="#fde68a" stroke="#78350f" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function evaluateBoard(board: (LionSymbolKey | null)[], bet: number) {
  const winLines: { lineIdx: number; sym: LionSymbolKey; mult: number }[] = [];
  const winCells = new Set<number>();
  let totalMult = 0;

  PAYLINES.forEach((idxs, lineIdx) => {
    const vals = idxs.map((i) => board[i]);
    if (vals.some((v) => !v)) return;
    const nonWild = vals.filter((v): v is LionSymbolKey => v !== null && v !== 'leao');
    let matched: LionSymbolKey | null = null;
    if (nonWild.length === 0) {
      matched = 'leao';
    } else if (nonWild.every((v) => v === nonWild[0])) {
      matched = nonWild[0];
    }
    if (matched) {
      const mult = SYMBOLS[matched].lineMult;
      totalMult += mult;
      winLines.push({ lineIdx, sym: matched, mult });
      idxs.forEach((i) => winCells.add(i));
    }
  });

  const nonWildSet = new Set(board.filter((v): v is LionSymbolKey => Boolean(v) && v !== 'leao'));
  const fullGrid = board.every(Boolean) && nonWildSet.size <= 1;
  const appliedMult = fullGrid ? 10 : 1;
  const rawWin = Number(((bet / 5) * totalMult * appliedMult).toFixed(2));
  return { winLines, winCells, fullGrid, appliedMult, rawWin };
}

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function Luck833GoldenLionSlot({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  rtpMode = 'padrao',
  onWager,
  onPayout,
  onOpenWallet,
}: GoldenLionSlotProps) {
  const [betIdx, setBetIdx] = useState(3); // R$ 2,00
  const [grid, setGrid] = useState<(LionSymbolKey | null)[]>([
    'moeda',
    'lingote',
    'leao',
    'saco',
    'leao',
    'saco',
    'amuleto',
    'lingote',
    'moeda',
  ]);
  const [lastWin, setLastWin] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinningCols, setSpinningCols] = useState<number[]>([]);
  const [winCells, setWinCells] = useState<Set<number>>(new Set());
  const [winLineIndices, setWinLineIndices] = useState<number[]>([]);
  const [lockedCells, setLockedCells] = useState<Set<number>>(new Set());
  const [turbo, setTurbo] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const [autoRemaining, setAutoRemaining] = useState(0);
  const [autoMenuOpen, setAutoMenuOpen] = useState(false);
  const [statusText, setStatusText] = useState('5 Linhas · Carta da Sorte 10×');
  const [statusTone, setStatusTone] = useState<'idle' | 'win' | 'bonus'>('idle');
  const [bonusActive, setBonusActive] = useState(false);
  const [bonusRevealKey, setBonusRevealKey] = useState<LionSymbolKey | null>(null);
  const [mascotExcited, setMascotExcited] = useState(false);
  const [showPaytable, setShowPaytable] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);
  const referral = useReferralChests();
  const [bigWinModal, setBigWinModal] = useState<{ title: string; amount: number; sub: string } | null>(null);
  const [coinBurstKey, setCoinBurstKey] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const autoRef = useRef(0);
  const spinFnRef = useRef<() => void>(() => {});
  const isActuallyMuted = isMuted || localMuted;
  const currentBet = BET_STEPS[betIdx];

  useEffect(() => {
    autoRef.current = autoRemaining;
  }, [autoRemaining]);

  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = 'sine', vol = 0.08, delay = 0) => {
      if (isActuallyMuted || typeof window === 'undefined') return;
      try {
        if (!audioCtxRef.current) {
          const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Ctx) return;
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // ignore audio errors
      }
    },
    [isActuallyMuted],
  );

  const playWinFanfare = useCallback(
    (big: boolean) => {
      const notes = big ? [523, 659, 784, 1046, 1318, 1568] : [523, 659, 784, 1046];
      notes.forEach((n, i) => playTone(n, big ? 0.28 : 0.18, 'triangle', big ? 0.1 : 0.075, i * 0.07));
    },
    [playTone],
  );

  const runCartaDaSorte = useCallback(
    async (targetKey: LionSymbolKey, bet: number) => {
      setBonusRevealKey(null);
      setBonusActive(true);
      setWinLineIndices([]);
      setWinCells(new Set());
      setMascotExcited(true);

      const locked = new Set<number>();
      const board: (LionSymbolKey | null)[] = Array(9).fill(null);
      const seedCount = 3 + Math.floor(Math.random() * 2);
      const shuffled = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5).slice(0, seedCount);
      shuffled.forEach((idx) => {
        board[idx] = Math.random() < 0.25 ? 'leao' : targetKey;
        locked.add(idx);
      });

      setGrid([...board]);
      setLockedCells(new Set(locked));
      setStatusTone('bonus');
      setStatusText(`Carta da Sorte: ${SYMBOLS[targetKey].name} + Wild`);
      playTone(620, 0.14, 'triangle', 0.09);
      await sleep(turbo ? 350 : 600);

      let keepGoing = true;
      while (keepGoing && locked.size < 9) {
        const openSpots = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !locked.has(i));
        setSpinningCols([0, 1, 2]);
        setStatusText(`Respin · ${locked.size}/9 travadas`);

        for (let f = 0; f < (turbo ? 4 : 6); f++) {
          openSpots.forEach((idx) => {
            const roll = Math.random();
            board[idx] = roll < 0.34 ? targetKey : roll < 0.48 ? 'leao' : null;
          });
          setGrid([...board]);
          playTone(230 + Math.random() * 110, 0.04, 'triangle', 0.045);
          await sleep(turbo ? 75 : 110);
        }

        let added = false;
        openSpots.forEach((idx) => {
          const roll = Math.random();
          if (roll < 0.4) {
            board[idx] = roll < 0.1 ? 'leao' : targetKey;
            locked.add(idx);
            added = true;
          } else {
            board[idx] = null;
          }
        });
        setSpinningCols([]);
        setGrid([...board]);
        setLockedCells(new Set(locked));

        if (added) {
          playTone(680, 0.13, 'triangle', 0.085);
          playTone(900, 0.15, 'sine', 0.075, 0.05);
          await sleep(turbo ? 260 : 440);
        } else {
          keepGoing = false;
        }
      }

      const evalRes = evaluateBoard(board, bet);
      const bonusControl = evaluateGameRoundControl(bet, balance + bet, totalDeposited);
      const rawBonusWin =
        evalRes.rawWin > 0 ? evalRes.rawWin : Number(((bet / 5) * SYMBOLS[targetKey].lineMult).toFixed(2));
      const { payout: finalWin, mult: finalMult } = clampRealisticPayout(
        rawBonusWin,
        bet,
        bonusControl.maxMultCap,
      );

      setLastWin(finalWin);
      setWinLineIndices(evalRes.winLines.map((w) => w.lineIdx));
      setWinCells(evalRes.winCells.size > 0 ? evalRes.winCells : new Set(locked));
      setCoinBurstKey((k) => k + 1);
      onPayout(finalWin, gameTitle, finalMult);
      playWinFanfare(true);

      const isFull = locked.size === 9;
      setStatusTone(isFull ? 'bonus' : 'win');
      setStatusText(
        isFull
          ? `Grade Cheia 10× · +${formatCredits(finalWin)}`
          : `Bônus · +${formatCredits(finalWin)}`,
      );
      setBigWinModal({
        title: isFull ? 'CARTA DA SORTE 10×!' : 'Bônus Concluído!',
        amount: finalWin,
        sub: isFull
          ? 'As 9 casas completaram! Multiplicador 10× aplicado ao prêmio total.'
          : `Você travou ${locked.size} símbolos de ${SYMBOLS[targetKey].name} + Wild.`,
      });

      setBonusActive(false);
      window.setTimeout(() => setMascotExcited(false), 1200);
    },
    [balance, gameTitle, onPayout, playTone, playWinFanfare, totalDeposited, turbo],
  );

  const handleSpin = useCallback(async () => {
    if (isSpinning || bonusActive || bonusRevealKey) return;
    if (balance < currentBet) {
      setAutoRemaining(0);
      setStatusTone('bonus');
      setStatusText('Saldo insuficiente — recarregue na carteira');
      onOpenWallet();
      return;
    }

    const ok = onWager(currentBet);
    if (!ok) {
      setAutoRemaining(0);
      return;
    }

    setAutoMenuOpen(false);
    setWinLineIndices([]);
    setWinCells(new Set());
    setLockedCells(new Set());
    setIsSpinning(true);
    setStatusTone('idle');
    setStatusText('Girando...');

    const control = evaluateGameRoundControl(currentBet, balance, totalDeposited);
    const allowWin = control.luckyMult !== null || (!control.tightenOdds && Math.random() < (rtpMode === 'generoso' ? 0.44 : 0.34));
    const bonusChance = allowWin ? (rtpMode === 'generoso' ? 0.14 : 0.09) : 0.025;
    const triggerBonus = Math.random() < bonusChance;

    const targetGrid: LionSymbolKey[] = Array.from({ length: 9 }, () => pickWeightedKey());
    if (allowWin && !triggerBonus) {
      const line = PAYLINES[Math.floor(Math.random() * PAYLINES.length)];
      const sym = BASE_KEYS[Math.floor(Math.random() * BASE_KEYS.length)];
      line.forEach((idx, pos) => {
        targetGrid[idx] = pos === 1 && Math.random() < 0.28 ? 'leao' : sym;
      });
    } else if (!allowWin && !triggerBonus) {
      // Ensure no accidental winning line when round control prevents payout
      const safe = evaluateBoard(targetGrid, currentBet);
      if (safe.rawWin > 0) {
        targetGrid[0] = 'moeda';
        targetGrid[1] = 'lingote';
        targetGrid[2] = 'saco';
        targetGrid[3] = 'amuleto';
        targetGrid[4] = 'moeda';
        targetGrid[5] = 'lingote';
        targetGrid[6] = 'saco';
        targetGrid[7] = 'amuleto';
        targetGrid[8] = 'lingote';
      }
    }

    const activeCols = [0, 1, 2];
    setSpinningCols([...activeCols]);
    const tickId = window.setInterval(() => {
      setGrid((prev) =>
        prev.map((cell, i) => (activeCols.includes(i % 3) ? pickWeightedKey() : cell)),
      );
      playTone(220 + Math.random() * 120, 0.04, 'triangle', 0.045);
    }, turbo ? 65 : 115);

    const stopDelays = turbo ? [150, 260, 380] : [350, 610, 880];
    for (let col = 0; col < 3; col++) {
      await sleep(col === 0 ? stopDelays[0] : stopDelays[col] - stopDelays[col - 1]);
      const p = activeCols.indexOf(col);
      if (p !== -1) activeCols.splice(p, 1);
      setSpinningCols([...activeCols]);
      setGrid((prev) =>
        prev.map((cell, i) => (i % 3 === col ? targetGrid[i] : cell)),
      );
      playTone(135 + col * 28, 0.1, 'square', 0.055);
    }

    window.clearInterval(tickId);
    setSpinningCols([]);
    await sleep(turbo ? 70 : 120);

    if (triggerBonus) {
      setIsSpinning(false);
      setAutoRemaining(0);
      const chosen = BASE_KEYS[Math.floor(Math.random() * BASE_KEYS.length)];
      setBonusRevealKey(chosen);
      setMascotExcited(true);
      [392, 523, 659, 784, 987, 1175].forEach((n, i) =>
        playTone(n, 0.24, 'sawtooth', 0.06, i * 0.075),
      );
      return;
    }

    const res = evaluateBoard(targetGrid, currentBet);
    if (res.rawWin > 0) {
      const { payout, mult } = clampRealisticPayout(res.rawWin, currentBet, control.maxMultCap);
      setLastWin(payout);
      setWinLineIndices(res.winLines.map((w) => w.lineIdx));
      setWinCells(res.winCells);
      setCoinBurstKey((k) => k + 1);
      setMascotExcited(true);
      onPayout(payout, gameTitle, mult);

      const big = res.fullGrid || payout >= currentBet * 6;
      playWinFanfare(big);
      setStatusTone(res.fullGrid ? 'bonus' : 'win');
      setStatusText(
        res.fullGrid
          ? `Grade Cheia 10× · +${formatCredits(payout)}`
          : `${res.winLines.length} linha(s) · +${formatCredits(payout)}`,
      );
      if (big) {
        setBigWinModal({
          title: res.fullGrid ? 'Grade Cheia 10×!' : 'Grande Vitória!',
          amount: payout,
          sub: res.fullGrid
            ? 'Todas as 9 casas completaram com multiplicador 10×!'
            : `Vitória em ${res.winLines.length} linha(s) de pagamento!`,
        });
      }
      window.setTimeout(() => setMascotExcited(false), 1200);
    } else {
      setStatusTone('idle');
      setStatusText('Tente novamente');
    }

    setIsSpinning(false);

    if (autoRef.current > 1 && balance - currentBet >= currentBet) {
      setAutoRemaining((prev) => Math.max(0, prev - 1));
      window.setTimeout(() => {
        if (autoRef.current > 0) spinFnRef.current();
      }, turbo ? 320 : 650);
    } else if (autoRef.current > 0) {
      setAutoRemaining(0);
    }
  }, [
    balance,
    bonusActive,
    bonusRevealKey,
    currentBet,
    gameTitle,
    isSpinning,
    onOpenWallet,
    onPayout,
    onWager,
    playTone,
    playWinFanfare,
    rtpMode,
    totalDeposited,
    turbo,
  ]);

  useEffect(() => {
    spinFnRef.current = () => {
      void handleSpin();
    };
  }, [handleSpin]);

  const coinDrops = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: `${coinBurstKey}-${i}`,
        left: `${(i * 4.7 + (coinBurstKey % 7)) % 98}%`,
        delay: `${(i % 6) * 0.08}s`,
        size: 14 + (i % 4) * 4,
      })),
    [coinBurstKey],
  );

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#E6B44C]/35 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(200,30,30,0.3),transparent_62%),linear-gradient(180deg,#14080B_0%,#0A090D_55%,#0E0B08_100%)] text-[#FFFAF0] p-3.5 sm:p-5 max-w-[490px] mx-auto shadow-2xl">
      {/* Coin shower burst */}
      {coinBurstKey > 0 && (
        <div key={coinBurstKey} className="pointer-events-none absolute inset-0 overflow-hidden z-20">
          {coinDrops.map((c) => (
            <span
              key={c.id}
              className="absolute -top-6 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff6cc,#facc15_45%,#b45309)] border border-[#92400e] animate-bounce opacity-90"
              style={{
                left: c.left,
                width: c.size,
                height: c.size,
                animationDelay: c.delay,
                animationDuration: '1.1s',
              }}
            />
          ))}
        </div>
      )}

      {/* Top Brand + Utility Actions */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div>
          <p className="font-display text-base font-extrabold tracking-wide text-[#FDE68A] leading-tight">
            {gameTitle}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B5A78E]">
            luck833 · 5 Linhas · Carta 10×
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <ReferralChestsButton
            compact
            availableCount={referral.availableCount}
            onClick={() => setReferralOpen(true)}
          />
          <a
            href="/slot-leao-dourado.html"
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir tela cheia"
            className="w-9 h-9 rounded-xl bg-[#16121A] border border-[#E6B44C]/30 text-[#FDE68A] flex items-center justify-center hover:border-[#FDE68A]"
          >
            <Maximize2 className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => setShowPaytable(true)}
            title="Tabela de prêmios"
            className="w-9 h-9 rounded-xl bg-[#16121A] border border-[#E6B44C]/30 text-[#FDE68A] flex items-center justify-center cursor-pointer hover:border-[#FDE68A]"
          >
            <Info className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setLocalMuted((m) => !m)}
            title={isActuallyMuted ? 'Ativar som' : 'Silenciar'}
            className="w-9 h-9 rounded-xl bg-[#16121A] border border-[#E6B44C]/30 text-[#FDE68A] flex items-center justify-center cursor-pointer hover:border-[#FDE68A]"
          >
            {isActuallyMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Top HUD (Saldo / Aposta / Último Ganho) */}
      <div className="relative z-10 grid grid-cols-3 gap-2 mt-3">
        <div className="rounded-xl bg-[#141017]/95 border border-[#E6B44C]/25 py-2 px-2 text-center">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#B5A78E]">Saldo</p>
          <p className="text-xs sm:text-sm font-mono font-bold tabular-nums text-[#FDE68A] truncate">
            {formatCredits(balance)}
          </p>
        </div>
        <div className="rounded-xl bg-[#141017]/95 border border-[#E6B44C]/25 py-2 px-2 text-center">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#B5A78E]">Aposta</p>
          <p className="text-xs sm:text-sm font-mono font-bold tabular-nums text-white truncate">
            {formatCredits(currentBet)}
          </p>
        </div>
        <div
          className={`rounded-xl bg-[#141017]/95 border py-2 px-2 text-center transition-shadow ${
            statusTone !== 'idle'
              ? 'border-[#FDE68A] shadow-[0_0_16px_rgba(253,230,138,0.4)]'
              : 'border-[#E6B44C]/25'
          }`}
        >
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#B5A78E]">Último Ganho</p>
          <p className="text-xs sm:text-sm font-mono font-bold tabular-nums text-emerald-400 truncate">
            {formatCredits(lastWin)}
          </p>
        </div>
      </div>

      {/* Mascot & Status */}
      <div className="relative z-10 mt-2.5 flex flex-col items-center">
        <MascotLion excited={mascotExcited} />
        <div
          className={`mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide text-center ${
            statusTone === 'bonus'
              ? 'bg-gradient-to-r from-[#6B0F12] via-[#DC2626] to-[#6B0F12] border border-[#FDE68A] text-[#FFF6D6]'
              : statusTone === 'win'
                ? 'bg-[#E6B44C] text-[#140D02]'
                : 'text-[#FDE68A]'
          }`}
        >
          {statusText}
        </div>
      </div>

      {/* 3x3 Slot Grid Frame */}
      <div className="relative z-10 mt-2.5">
        {bonusActive && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-0.5 rounded-full bg-[#DC2626] border border-[#FDE68A] text-[10px] font-black tracking-widest uppercase text-[#FFF8DB] whitespace-nowrap">
            Carta da Sorte · 10×
          </div>
        )}
        <div
          className={`relative aspect-square w-full max-w-[340px] mx-auto rounded-[22px] p-2.5 bg-[linear-gradient(160deg,#FCE38A_0%,#C68E28_24%,#6E450C_52%,#E6B44C_78%,#8F5C14_100%)] shadow-[0_14px_34px_rgba(0,0,0,0.75)] ${
            bonusActive ? 'ring-2 ring-[#EF4444]' : ''
          }`}
        >
          <div className="relative w-full h-full rounded-[14px] bg-[#0B090D] p-1.5 border-2 border-[#2B1D0C] overflow-hidden">
            <div className="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full">
              {grid.map((cellKey, idx) => {
                const col = idx % 3;
                const isColSpinning = spinningCols.includes(col);
                const isWin = winCells.has(idx);
                const isLocked = lockedCells.has(idx);
                const isDimmed = winCells.size > 0 && !isWin;
                return (
                  <div
                    key={idx}
                    className={`relative rounded-xl border flex flex-col items-center justify-center p-1.5 transition-transform duration-150 ${
                      !cellKey
                        ? 'bg-[#09070B] border-white/5'
                        : isWin
                          ? 'bg-[radial-gradient(circle,rgba(253,230,138,0.28),rgba(200,30,30,0.3))] border-[#FDE68A] scale-105 shadow-[0_0_16px_rgba(253,230,138,0.55)] z-10'
                          : isLocked
                            ? 'bg-[radial-gradient(circle,rgba(230,180,76,0.25),rgba(107,15,18,0.55))] border-[#FDE68A]'
                            : 'bg-gradient-to-b from-[#1B161D] to-[#100E13] border-[#E6B44C]/25'
                    } ${isDimmed ? 'opacity-30' : ''} ${isColSpinning ? 'blur-[1.2px] opacity-80' : ''}`}
                  >
                    {cellKey && (
                      <>
                        <div className="w-[74%] h-[74%]">
                          <LionSymbolSvg id={cellKey} />
                        </div>
                        {cellKey === 'leao' && (
                          <span className="absolute bottom-0.5 px-1.5 rounded-full bg-[#8B1116] border border-[#FDE68A]/70 text-[8px] font-black tracking-wider text-[#FDE68A]">
                            WILD
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Payline SVG Overlay */}
            <svg
              viewBox="0 0 300 300"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-1.5 w-[calc(100%-12px)] h-[calc(100%-12px)] z-20"
            >
              {PAYLINE_COORDS.map((ln, idx) =>
                winLineIndices.includes(idx) ? (
                  <line
                    key={idx}
                    x1={ln.x1}
                    y1={ln.y1}
                    x2={ln.x2}
                    y2={ln.y2}
                    stroke="#FDE68A"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                ) : null,
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Controls Deck */}
      <div className="relative z-10 mt-3.5 space-y-2.5">
        <div className="flex items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={isSpinning || bonusActive || betIdx === 0}
            onClick={() => setBetIdx((i) => Math.max(0, i - 1))}
            className="w-11 h-10 rounded-xl bg-[#1A151D] border border-[#E6B44C]/35 text-[#FDE68A] text-xl font-black cursor-pointer disabled:opacity-40"
          >
            −
          </button>
          <div className="min-w-[140px] h-10 rounded-xl bg-[#120F16] border border-[#E6B44C]/35 flex flex-col items-center justify-center">
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#B5A78E] leading-none">
              Valor da Aposta
            </span>
            <span className="text-sm font-mono font-black tabular-nums text-[#FDE68A]">
              {formatCredits(currentBet)}
            </span>
          </div>
          <button
            type="button"
            disabled={isSpinning || bonusActive || betIdx === BET_STEPS.length - 1}
            onClick={() => setBetIdx((i) => Math.min(BET_STEPS.length - 1, i + 1))}
            className="w-11 h-10 rounded-xl bg-[#1A151D] border border-[#E6B44C]/35 text-[#FDE68A] text-xl font-black cursor-pointer disabled:opacity-40"
          >
            +
          </button>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <button
            type="button"
            onClick={() => setTurbo((t) => !t)}
            className={`h-14 rounded-2xl border text-[11px] font-extrabold uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              turbo
                ? 'bg-gradient-to-b from-[#991B1B] to-[#5B0C0E] border-[#FDE68A] text-[#FFF6D6]'
                : 'bg-[#17131B] border-[#E6B44C]/30 text-slate-100'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Turbo</span>
          </button>

          <button
            type="button"
            disabled={isSpinning || bonusActive || Boolean(bonusRevealKey)}
            onClick={() => void handleSpin()}
            className="w-[82px] h-[82px] rounded-full border-[3px] border-[#FFF3C4] bg-[radial-gradient(circle_at_32%_28%,#FDE68A_0%,#E6B44C_38%,#C81E1E_76%,#6B0F12_100%)] text-[#140804] flex flex-col items-center justify-center gap-0.5 font-black text-[11px] uppercase tracking-wider shadow-[0_8px_24px_rgba(200,30,30,0.55)] cursor-pointer active:scale-95 disabled:opacity-70"
          >
            <RotateCw className={`w-7 h-7 ${isSpinning ? 'animate-spin' : ''}`} />
            <span>Girar</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                if (autoRemaining > 0) {
                  setAutoRemaining(0);
                } else {
                  setAutoMenuOpen((o) => !o);
                }
              }}
              className={`w-full h-14 rounded-2xl border text-[11px] font-extrabold uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                autoRemaining > 0
                  ? 'bg-gradient-to-b from-[#991B1B] to-[#5B0C0E] border-[#FDE68A] text-[#FFF6D6]'
                  : 'bg-[#17131B] border-[#E6B44C]/30 text-slate-100'
              }`}
            >
              <Repeat className="w-4 h-4" />
              <span>{autoRemaining > 0 ? `${autoRemaining}` : 'Auto'}</span>
            </button>

            {autoMenuOpen && (
              <div className="absolute bottom-16 right-0 min-w-[132px] p-1.5 rounded-xl bg-[#141019] border border-[#E6B44C] shadow-2xl z-30 flex flex-col gap-1">
                {[10, 30, 50].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      setAutoRemaining(count);
                      setAutoMenuOpen(false);
                      window.setTimeout(() => spinFnRef.current(), 60);
                    }}
                    className="h-9 rounded-lg bg-[#1F1926] hover:bg-[#991B1B] text-[#FDE68A] text-xs font-extrabold cursor-pointer"
                  >
                    {count} rodadas
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Paytable Modal */}
      {showPaytable && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#150F16] border-2 border-[#E6B44C] p-5 space-y-3 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#FDE68A]">Tabela de Prêmios</h3>
              <button
                type="button"
                onClick={() => setShowPaytable(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#B5A78E] leading-relaxed">
              5 linhas (3 horizontais e 2 diagonais). No recurso <strong>Carta da Sorte</strong>, apenas o símbolo escolhido e o <strong>Wild</strong> aparecem; fechar as 9 casas ativa <strong>10×</strong>.
            </p>
            <div className="grid grid-cols-2 gap-2 text-left">
              {(['leao', 'amuleto', 'saco', 'lingote', 'moeda'] as LionSymbolKey[]).map((k) => {
                const s = SYMBOLS[k];
                return (
                  <div
                    key={k}
                    className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-[#E6B44C]/20"
                  >
                    <div className="w-8 h-8 shrink-0">
                      <LionSymbolSvg id={k} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-white leading-tight">{s.name}</p>
                      <p className="text-[11px] font-mono font-bold text-[#FDE68A]">
                        {s.lineMult}× ({formatCredits((currentBet / 5) * s.lineMult)})
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowPaytable(false)}
              className="w-full h-11 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#991B1B] border border-[#FFF3C4] text-xs font-black uppercase tracking-wider text-white cursor-pointer"
            >
              Voltar ao Jogo
            </button>
          </div>
        </div>
      )}

      {/* Carta da Sorte Reveal Modal */}
      {bonusRevealKey && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#1C0E12] border-2 border-[#FDE68A] p-5 text-center space-y-3 shadow-2xl">
            <h3 className="font-display text-2xl font-black text-[#FDE68A]">Carta da Sorte!</h3>
            <p className="text-xs text-[#D5C9B4]">
              O Leão Dourado revelou o símbolo da rodada. Feche as 9 casas para <strong>10×</strong>!
            </p>
            <div className="w-28 h-36 mx-auto rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#6B0F12] border-[3px] border-[#FDE68A] flex flex-col items-center justify-center gap-1.5 shadow-[0_0_24px_rgba(253,230,138,0.5)]">
              <div className="w-16 h-16">
                <LionSymbolSvg id={bonusRevealKey} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[#FFF6D6]">
                {SYMBOLS[bonusRevealKey].name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void runCartaDaSorte(bonusRevealKey, currentBet)}
              className="w-full h-11 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#991B1B] border border-[#FFF3C4] text-xs font-black uppercase tracking-wider text-white cursor-pointer"
            >
              Iniciar Bônus
            </button>
          </div>
        </div>
      )}

      {/* Big Win Modal */}
      {bigWinModal && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#1B1014] border-2 border-[#FDE68A] p-5 text-center space-y-3 shadow-2xl">
            <h3 className="font-display text-2xl font-black text-[#FDE68A]">{bigWinModal.title}</h3>
            <p className="text-4xl font-mono font-black tabular-nums text-[#FFF6D6]">
              {formatCredits(bigWinModal.amount)}
            </p>
            <p className="text-xs text-[#D5C9B4]">{bigWinModal.sub}</p>
            <button
              type="button"
              onClick={() => {
                setBigWinModal(null);
                if (autoRef.current > 0 && balance >= currentBet) {
                  setAutoRemaining((p) => Math.max(0, p - 1));
                  window.setTimeout(() => spinFnRef.current(), turbo ? 300 : 550);
                }
              }}
              className="w-full h-11 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#991B1B] border border-[#FFF3C4] text-xs font-black uppercase tracking-wider text-white cursor-pointer"
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      <ReferralChestsModal
        open={referralOpen}
        isMuted={isActuallyMuted}
        onClose={() => setReferralOpen(false)}
        onClaimReward={(amount, chestId) => {
          onPayout(amount, `Baú Indicação #${chestId}`, 1);
          setLastWin(amount);
          setCoinBurstKey((k) => k + 1);
          setStatusTone('win');
          setStatusText(`Baú ${chestId}: +${formatCredits(amount)} creditado!`);
        }}
      />
    </div>
  );
}
