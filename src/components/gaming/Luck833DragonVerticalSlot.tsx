import { useCallback, useEffect, useRef, useState } from 'react';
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
import { formatCredits } from '../../lib/gamingHubStore';
import {
  ReferralChestsButton,
  ReferralChestsModal,
  useReferralChests,
} from './ReferralChestsModal';

export interface DragonVerticalSlotProps {
  gameTitle: string;
  isMuted: boolean;
}

type DragonSymbolKey = 'jade' | 'lanterna' | 'pergaminho' | 'leque' | 'dragao';

interface DragonSymbolDef {
  id: DragonSymbolKey;
  name: string;
  mult: number;
  weight: number;
  isWild?: boolean;
}

const STORAGE_KEY = 'luck833_dragao_imperial_saldo_v1';
const INITIAL_BALANCE = 1000;
const BET_STEPS = [0.4, 1, 2, 5, 10, 20, 50, 100, 250, 500];

const SYMBOLS: Record<DragonSymbolKey, DragonSymbolDef> = {
  jade: { id: 'jade', name: 'Jade', mult: 4, weight: 30 },
  lanterna: { id: 'lanterna', name: 'Lanterna', mult: 8, weight: 23 },
  pergaminho: { id: 'pergaminho', name: 'Pergaminho', mult: 12, weight: 18 },
  leque: { id: 'leque', name: 'Leque Real', mult: 24, weight: 12 },
  dragao: { id: 'dragao', name: 'Dragão Wild', mult: 60, weight: 8, isWild: true },
};

const ALL_KEYS: DragonSymbolKey[] = ['jade', 'lanterna', 'pergaminho', 'leque', 'dragao'];

const PAYLINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const PAYLINE_COORDS = [
  { x1: 20, y1: 50, x2: 280, y2: 50 },
  { x1: 20, y1: 150, x2: 280, y2: 150 },
  { x1: 20, y1: 250, x2: 280, y2: 250 },
  { x1: 24, y1: 24, x2: 276, y2: 276 },
  { x1: 276, y1: 24, x2: 24, y2: 276 },
];

function pickWeighted(): DragonSymbolKey {
  const total = ALL_KEYS.reduce((acc, k) => acc + SYMBOLS[k].weight, 0);
  let r = Math.random() * total;
  for (const k of ALL_KEYS) {
    r -= SYMBOLS[k].weight;
    if (r <= 0) return k;
  }
  return 'jade';
}

function loadDemoBalance(): number {
  try {
    const saved = Number(window.localStorage.getItem(STORAGE_KEY));
    if (Number.isFinite(saved) && saved >= 0) return saved;
  } catch {
    // ignore storage errors
  }
  return INITIAL_BALANCE;
}

function saveDemoBalance(val: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Number(val.toFixed(2))));
  } catch {
    // ignore storage errors
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function DragonSymbolSvg({ id }: { id: DragonSymbolKey }) {
  switch (id) {
    case 'jade':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="drJade" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="45%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#064e3b" />
            </radialGradient>
          </defs>
          <polygon
            points="40,8 68,26 60,64 20,64 12,26"
            fill="url(#drJade)"
            stroke="#fde68a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon
            points="40,18 56,30 50,54 30,54 24,30"
            fill="none"
            stroke="#ecfdf5"
            strokeWidth="2"
            opacity="0.65"
          />
        </svg>
      );
    case 'lanterna':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="drLantern" cx="50%" cy="40%" r="62%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
          <rect x="28" y="12" width="24" height="7" rx="3" fill="#f4c14e" stroke="#6d4607" strokeWidth="2" />
          <ellipse cx="40" cy="40" rx="24" ry="21" fill="url(#drLantern)" stroke="#fde68a" strokeWidth="2.6" />
          <ellipse cx="40" cy="40" rx="11" ry="20" fill="none" stroke="#fde68a" strokeWidth="1.8" opacity="0.7" />
          <rect x="28" y="59" width="24" height="7" rx="3" fill="#f4c14e" stroke="#6d4607" strokeWidth="2" />
          <path d="M40 66 L40 75 M35 66 L33 74 M45 66 L47 74" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'pergaminho':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <linearGradient id="drScroll" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="100%" stopColor="#d49b2a" />
            </linearGradient>
          </defs>
          <rect x="16" y="22" width="48" height="36" rx="5" fill="url(#drScroll)" stroke="#6d4607" strokeWidth="2.5" />
          <rect x="10" y="16" width="10" height="48" rx="5" fill="#991b1b" stroke="#fde68a" strokeWidth="2" />
          <rect x="60" y="16" width="10" height="48" rx="5" fill="#991b1b" stroke="#fde68a" strokeWidth="2" />
          <circle cx="40" cy="40" r="10" fill="#dc2626" stroke="#fff3b0" strokeWidth="2" />
          <path d="M35 40 L45 40 M40 35 L40 45" stroke="#fff3b0" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'leque':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <linearGradient id="drFan" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="60%" stopColor="#f4c14e" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <path d="M40 62 L8 28 Q40 4 72 28 Z" fill="url(#drFan)" stroke="#6d4607" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 62 L22 18 M40 62 L40 12 M40 62 L58 18" stroke="#991b1b" strokeWidth="2.5" />
          <circle cx="40" cy="60" r="6" fill="#dc2626" stroke="#fff3b0" strokeWidth="2" />
        </svg>
      );
    case 'dragao':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <radialGradient id="drWild" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fff8d6" />
              <stop offset="55%" stopColor="#f4c14e" />
              <stop offset="100%" stopColor="#854d0e" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="40" r="33" fill="#0d0b08" stroke="#f4c14e" strokeWidth="3.5" />
          <path
            d="M22 28 L33 18 L40 12 L47 18 L58 28 L53 34 L60 46 L49 52 L45 64 L40 57 L35 64 L31 52 L20 46 L27 34 Z"
            fill="url(#drWild)"
            stroke="#4a2e04"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="33" cy="36" rx="3.8" ry="2.8" fill="#10b981" />
          <ellipse cx="47" cy="36" rx="3.8" ry="2.8" fill="#10b981" />
          <circle cx="40" cy="24" r="3" fill="#ef4444" />
        </svg>
      );
  }
}

function evaluateBoard(board: DragonSymbolKey[], bet: number) {
  const lines: number[] = [];
  const cells = new Set<number>();
  let sumMult = 0;

  PAYLINES.forEach((idxs, lineIdx) => {
    const vals = idxs.map((i) => board[i]);
    const nonWild = vals.filter((v) => v !== 'dragao');
    let match: DragonSymbolKey | null = null;
    if (nonWild.length === 0) match = 'dragao';
    else if (nonWild.every((v) => v === nonWild[0])) match = nonWild[0];
    if (match) {
      sumMult += SYMBOLS[match].mult;
      lines.push(lineIdx);
      idxs.forEach((i) => cells.add(i));
    }
  });

  return {
    lines,
    cells,
    winValue: Number(((bet / 5) * sumMult).toFixed(2)),
  };
}

export function Luck833DragonVerticalSlot({ gameTitle, isMuted }: DragonVerticalSlotProps) {
  const [balance, setBalance] = useState<number>(() => loadDemoBalance());
  const [betIdx, setBetIdx] = useState(2); // R$ 2,00
  const [grid, setGrid] = useState<DragonSymbolKey[]>([
    'jade',
    'lanterna',
    'dragao',
    'pergaminho',
    'dragao',
    'leque',
    'jade',
    'pergaminho',
    'lanterna',
  ]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinningCols, setSpinningCols] = useState<number[]>([]);
  const [winCells, setWinCells] = useState<Set<number>>(new Set());
  const [winLines, setWinLines] = useState<number[]>([]);
  const [turbo, setTurbo] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const [autoLeft, setAutoLeft] = useState(0);
  const [autoMenuOpen, setAutoMenuOpen] = useState(false);
  const [ticker, setTicker] = useState('5 Linhas · Wild Dragão · Saldo Fictício');
  const [tickerTone, setTickerTone] = useState<'idle' | 'win' | 'mega'>('idle');
  const [celebrating, setCelebrating] = useState(false);
  const [showPaytable, setShowPaytable] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);
  const referral = useReferralChests();
  const [bigWin, setBigWin] = useState<{ amount: number; linesCount: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const coinsRef = useRef<{ x: number; y: number; vx: number; vy: number; r: number; phase: number; sp: number }[]>([]);
  const animIdRef = useRef<number | null>(null);
  const autoRef = useRef(0);
  const balanceRef = useRef(balance);
  const spinRef = useRef<() => void>(() => {});

  const effectivelyMuted = isMuted || localMuted;
  const currentBet = BET_STEPS[betIdx];

  useEffect(() => {
    autoRef.current = autoLeft;
  }, [autoLeft]);

  useEffect(() => {
    balanceRef.current = balance;
  }, [balance]);

  useEffect(() => {
    return () => {
      if (animIdRef.current !== null) cancelAnimationFrame(animIdRef.current);
    };
  }, []);

  const launchCoins = useCallback((count: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));

    for (let i = 0; i < count; i++) {
      coinsRef.current.push({
        x: Math.random() * canvas.width,
        y: -24 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 2.1,
        vy: 3 + Math.random() * 3.8,
        r: 7 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        sp: 0.1 + Math.random() * 0.15,
      });
    }

    const step = () => {
      const c = canvasRef.current;
      if (!c) return;
      const g = c.getContext('2d');
      if (!g) return;
      g.clearRect(0, 0, c.width, c.height);
      coinsRef.current = coinsRef.current.filter((p) => p.y < c.height + 36);
      for (const p of coinsRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.phase += p.sp;
        const sx = Math.max(0.2, Math.abs(Math.cos(p.phase)));
        g.save();
        g.translate(p.x, p.y);
        g.scale(sx, 1);
        const grad = g.createRadialGradient(-p.r * 0.3, -p.r * 0.3, 1, 0, 0, p.r);
        grad.addColorStop(0, '#fffbe0');
        grad.addColorStop(0.55, '#f4c14e');
        grad.addColorStop(1, '#92400e');
        g.beginPath();
        g.arc(0, 0, p.r, 0, Math.PI * 2);
        g.fillStyle = grad;
        g.fill();
        g.lineWidth = 1.6;
        g.strokeStyle = '#6d4607';
        g.stroke();
        g.restore();
      }
      if (coinsRef.current.length > 0) {
        animIdRef.current = requestAnimationFrame(step);
      } else {
        animIdRef.current = null;
      }
    };

    if (animIdRef.current === null) {
      animIdRef.current = requestAnimationFrame(step);
    }
  }, []);

  const playTone = useCallback(
    (freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.075, delay = 0) => {
      if (effectivelyMuted || typeof window === 'undefined') return;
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
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch {
        // ignore audio errors
      }
    },
    [effectivelyMuted],
  );

  const handleSpin = useCallback(async () => {
    if (isSpinning) return;
    if (balanceRef.current < currentBet) {
      setAutoLeft(0);
      setTickerTone('mega');
      setTicker('Saldo insuficiente · Reinicie no ícone (i)');
      return;
    }

    setAutoMenuOpen(false);
    setWinLines([]);
    setWinCells(new Set());
    setIsSpinning(true);
    setTickerTone('idle');
    setTicker(turbo ? 'Turbo girando...' : 'Girando bobinas...');

    const nextBal = Number((balanceRef.current - currentBet).toFixed(2));
    balanceRef.current = nextBal;
    setBalance(nextBal);
    saveDemoBalance(nextBal);

    const target: DragonSymbolKey[] = Array.from({ length: 9 }, () => pickWeighted());
    if (Math.random() < 0.085) {
      const line = PAYLINES[Math.floor(Math.random() * PAYLINES.length)];
      const hi: DragonSymbolKey = Math.random() < 0.35 ? 'dragao' : 'leque';
      line.forEach((idx) => {
        target[idx] = hi;
      });
    }

    const activeCols = [0, 1, 2];
    setSpinningCols([...activeCols]);
    const tickId = window.setInterval(() => {
      setGrid((prev) =>
        prev.map((c, i) => (activeCols.includes(i % 3) ? pickWeighted() : c)),
      );
      playTone(210 + Math.random() * 140, 0.04, 'triangle', 0.04);
    }, turbo ? 60 : 115);

    const stops = turbo ? [150, 260, 370] : [360, 620, 900];
    for (let col = 0; col < 3; col++) {
      await sleep(col === 0 ? stops[0] : stops[col] - stops[col - 1]);
      const p = activeCols.indexOf(col);
      if (p !== -1) activeCols.splice(p, 1);
      setSpinningCols([...activeCols]);
      setGrid((prev) => prev.map((c, i) => (i % 3 === col ? target[i] : c)));
      playTone(115 + col * 32, 0.11, 'square', 0.06);
      playTone(75, 0.09, 'sine', 0.075);
    }

    window.clearInterval(tickId);
    setSpinningCols([]);
    await sleep(turbo ? 70 : 120);

    const res = evaluateBoard(target, currentBet);
    if (res.winValue > 0) {
      const updated = Number((balanceRef.current + res.winValue).toFixed(2));
      balanceRef.current = updated;
      setBalance(updated);
      saveDemoBalance(updated);
      setWinLines(res.lines);
      setWinCells(res.cells);
      setCelebrating(true);

      const isGrand = res.winValue >= currentBet * 4.5;
      if (isGrand) {
        setTickerTone('mega');
        setTicker(`GRANDE GANHO · +${formatCredits(res.winValue)}`);
        [392, 523, 659, 784, 1046, 1318, 1568, 1046, 1568].forEach((f, i) => {
          playTone(f, i >= 6 ? 0.34 : 0.18, 'sawtooth', 0.06, i * 0.08);
          playTone(f * 0.5, 0.2, 'triangle', 0.055, i * 0.08);
        });
        launchCoins(70);
        setBigWin({ amount: res.winValue, linesCount: res.lines.length });
      } else {
        setTickerTone('win');
        setTicker(`Ganhou +${formatCredits(res.winValue)} (${res.lines.length} linha)`);
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          playTone(f, 0.16, 'triangle', 0.075, i * 0.06),
        );
        launchCoins(22);
      }
      window.setTimeout(() => setCelebrating(false), 1200);
    } else {
      setTickerTone('idle');
      setTicker('Sem combinação · Tente de novo');
    }

    setIsSpinning(false);

    if (autoRef.current > 1 && balanceRef.current >= currentBet) {
      setAutoLeft((p) => Math.max(0, p - 1));
      window.setTimeout(() => {
        if (autoRef.current > 0) spinRef.current();
      }, turbo ? 280 : 600);
    } else if (autoRef.current > 0) {
      setAutoLeft(0);
    }
  }, [currentBet, isSpinning, launchCoins, playTone, turbo]);

  useEffect(() => {
    spinRef.current = () => {
      void handleSpin();
    };
  }, [handleSpin]);

  return (
    <div className="relative mx-auto w-full max-w-[400px] sm:aspect-[9/16] rounded-[24px] overflow-hidden border border-[#F4C14E]/40 bg-[radial-gradient(ellipse_100%_45%_at_50%_0%,rgba(244,193,78,0.22),transparent_65%),radial-gradient(ellipse_85%_38%_at_50%_100%,rgba(16,185,129,0.14),transparent_62%),linear-gradient(180deg,#100E0A_0%,#070709_50%,#0C0A06_100%)] text-[#FFFDF5] p-3.5 flex flex-col justify-between shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
      {/* Coin Rain Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div>
          <p className="font-display text-sm font-extrabold tracking-wide text-[#FFF3B0] leading-tight">
            {gameTitle}
          </p>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#B5A782]">
            luck833 · 9:16 Ouro Imperial
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <ReferralChestsButton
            compact
            availableCount={referral.availableCount}
            onClick={() => setReferralOpen(true)}
          />
          <a
            href="/slot-dragao-dourado.html"
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir tela cheia 9:16"
            className="w-8 h-8 rounded-lg bg-[#111015] border border-[#F4C14E]/35 text-[#FFF3B0] flex items-center justify-center hover:border-[#FFF3B0]"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setShowPaytable(true)}
            title="Tabela de prêmios"
            className="w-8 h-8 rounded-lg bg-[#111015] border border-[#F4C14E]/35 text-[#FFF3B0] flex items-center justify-center cursor-pointer hover:border-[#FFF3B0]"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLocalMuted((m) => !m)}
            title={effectivelyMuted ? 'Ligar som' : 'Desligar som'}
            className="w-8 h-8 rounded-lg bg-[#111015] border border-[#F4C14E]/35 text-[#FFF3B0] flex items-center justify-center cursor-pointer hover:border-[#FFF3B0]"
          >
            {effectivelyMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Dragon Medallion & Ticker */}
      <div className="relative z-10 flex flex-col items-center my-2">
        <div
          className={`relative w-20 h-20 flex items-center justify-center transition-transform duration-300 ${
            celebrating ? 'scale-110 drop-shadow-[0_0_20px_rgba(255,243,176,0.9)]' : ''
          }`}
          aria-hidden="true"
        >
          <div className="absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(244,193,78,0.35),rgba(16,185,129,0.18)_55%,transparent_72%)]" />
          <svg viewBox="0 0 120 120" className="w-full h-full relative z-10">
            <circle cx="60" cy="60" r="50" fill="#120F08" stroke="#F4C14E" strokeWidth="6" />
            <circle cx="60" cy="60" r="41" fill="none" stroke="#10B981" strokeWidth="2" strokeDasharray="6 5" />
            <path
              d="M30 40 L48 28 L60 18 L72 28 L90 40 L82 48 L92 66 L76 74 L68 92 L60 82 L52 92 L44 74 L28 66 L38 48 Z"
              fill="#F4C14E"
              stroke="#4A2E04"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M44 36 L26 22 M76 36 L94 22" stroke="#FFF3B0" strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="48" cy="54" rx="5.5" ry="4" fill="#10B981" stroke="#06281E" strokeWidth="1.5" />
            <ellipse cx="72" cy="54" rx="5.5" ry="4" fill="#10B981" stroke="#06281E" strokeWidth="1.5" />
            <circle cx="48" cy="54" r="1.8" fill="#FFF" />
            <circle cx="72" cy="54" r="1.8" fill="#FFF" />
            <path d="M51 68 L60 75 L69 68" fill="none" stroke="#5E3B05" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="34" r="4.5" fill="#EF4444" stroke="#FFF3B0" strokeWidth="1.5" />
          </svg>
        </div>
        <div
          className={`mt-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide border truncate max-w-full ${
            tickerTone === 'mega'
              ? 'bg-gradient-to-r from-[#991B1B] via-[#F4C14E] to-[#991B1B] border-[#FFF8D6] text-[#FFFBE0]'
              : tickerTone === 'win'
                ? 'bg-[#F4C14E] border-[#FFF8D6] text-[#140D02]'
                : 'bg-[#111015]/90 border-[#F4C14E]/30 text-[#FFF3B0]'
          }`}
        >
          {ticker}
        </div>
      </div>

      {/* 3x3 Golden Reels */}
      <div className="relative z-10 my-1">
        <div className="relative aspect-square w-full max-w-[316px] mx-auto rounded-[20px] p-2 bg-[linear-gradient(155deg,#FFF3B0_0%,#D49B2A_24%,#5E3B05_52%,#F4C14E_78%,#8F5C10_100%)] shadow-[0_12px_30px_rgba(0,0,0,0.85)]">
          <div className="relative w-full h-full rounded-[13px] bg-[#070709] p-1.5 border-2 border-[#2B1D07] overflow-hidden">
            <div className="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full">
              {grid.map((k, idx) => {
                const col = idx % 3;
                const spinning = spinningCols.includes(col);
                const isWin = winCells.has(idx);
                const dim = winCells.size > 0 && !isWin;
                return (
                  <div
                    key={idx}
                    className={`relative rounded-xl border flex items-center justify-center p-1.5 transition-transform duration-150 ${
                      isWin
                        ? 'bg-[radial-gradient(circle,rgba(255,243,176,0.28),rgba(16,185,129,0.22))] border-[#FFF3B0] scale-105 shadow-[0_0_16px_rgba(244,193,78,0.6)] z-10'
                        : 'bg-gradient-to-b from-[#191612] to-[#0D0C0E] border-[#F4C14E]/25'
                    } ${dim ? 'opacity-30' : ''} ${spinning ? 'blur-[1.3px] opacity-80' : ''}`}
                  >
                    <div className="w-[78%] h-[78%]">
                      <DragonSymbolSvg id={k} />
                    </div>
                    {k === 'dragao' && (
                      <span className="absolute bottom-0.5 px-1.5 rounded-full bg-[#065F46] border border-[#FFF3B0] text-[7.5px] font-black tracking-wider text-[#FFF8D6]">
                        WILD
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <svg
              viewBox="0 0 300 300"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-1.5 w-[calc(100%-12px)] h-[calc(100%-12px)] z-20"
            >
              {PAYLINE_COORDS.map((ln, idx) =>
                winLines.includes(idx) ? (
                  <line
                    key={idx}
                    x1={ln.x1}
                    y1={ln.y1}
                    x2={ln.x2}
                    y2={ln.y2}
                    stroke="#FFF3B0"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                ) : null,
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Unified Bottom Panel */}
      <div className="relative z-10 mt-2.5 rounded-2xl p-2.5 bg-gradient-to-b from-[#16130E] to-[#0A090B] border border-[#F4C14E]/35 space-y-2.5">
        <div className="grid grid-cols-[1.15fr_1fr] gap-2">
          <div className="h-11 rounded-xl bg-[#08080A] border border-[#F4C14E]/25 px-2.5 flex flex-col justify-center">
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#B5A782] leading-none">
              Saldo Fictício
            </span>
            <span className="text-sm font-mono font-black tabular-nums text-[#FFF3B0] truncate">
              {formatCredits(balance)}
            </span>
          </div>

          <div className="h-11 rounded-xl bg-[#08080A] border border-[#F4C14E]/25 grid grid-cols-[34px_1fr_34px] items-center overflow-hidden">
            <button
              type="button"
              disabled={isSpinning || betIdx === 0}
              onClick={() => setBetIdx((i) => Math.max(0, i - 1))}
              className="h-full bg-[#F4C14E]/10 text-[#FFF3B0] text-lg font-black cursor-pointer disabled:opacity-35"
            >
              −
            </button>
            <div className="text-center">
              <span className="block text-[8px] font-extrabold uppercase tracking-wider text-[#B5A782] leading-none">
                Aposta
              </span>
              <span className="block text-xs font-mono font-black tabular-nums text-white">
                {formatCredits(currentBet)}
              </span>
            </div>
            <button
              type="button"
              disabled={isSpinning || betIdx === BET_STEPS.length - 1}
              onClick={() => setBetIdx((i) => Math.min(BET_STEPS.length - 1, i + 1))}
              className="h-full bg-[#F4C14E]/10 text-[#FFF3B0] text-lg font-black cursor-pointer disabled:opacity-35"
            >
              +
            </button>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTurbo((t) => !t)}
            className={`h-13 py-2 rounded-xl border text-[10px] font-extrabold uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              turbo
                ? 'bg-gradient-to-b from-[#065F46] to-[#064E3B] border-[#FFF3B0] text-[#FFFBE0]'
                : 'bg-[#171410] border-[#F4C14E]/30 text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Modo Turbo</span>
          </button>

          <button
            type="button"
            disabled={isSpinning}
            onClick={() => void handleSpin()}
            className="w-[78px] h-[78px] rounded-full border-[3px] border-[#FFF8D6] bg-[radial-gradient(circle_at_32%_28%,#FFF3B0_0%,#F4C14E_42%,#B87C12_78%,#6D4607_100%)] text-[#160F02] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-black uppercase tracking-wider shadow-[0_8px_24px_rgba(244,193,78,0.5)] cursor-pointer active:scale-95 disabled:opacity-75"
          >
            <RotateCw className={`w-7 h-7 ${isSpinning ? 'animate-spin' : ''}`} />
            <span>Girar</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                if (autoLeft > 0) setAutoLeft(0);
                else setAutoMenuOpen((o) => !o);
              }}
              className={`w-full h-13 py-2 rounded-xl border text-[10px] font-extrabold uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                autoLeft > 0
                  ? 'bg-gradient-to-b from-[#065F46] to-[#064E3B] border-[#FFF3B0] text-[#FFFBE0]'
                  : 'bg-[#171410] border-[#F4C14E]/30 text-white'
              }`}
            >
              <Repeat className="w-4 h-4" />
              <span>{autoLeft > 0 ? `Parar (${autoLeft})` : 'Auto-Giro'}</span>
            </button>

            {autoMenuOpen && (
              <div className="absolute bottom-14 right-0 min-w-[126px] p-1.5 rounded-xl bg-[#110F0B] border border-[#F4C14E] shadow-2xl z-30 flex flex-col gap-1">
                {[10, 30, 50].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      setAutoLeft(count);
                      setAutoMenuOpen(false);
                      window.setTimeout(() => spinRef.current(), 60);
                    }}
                    className="h-9 rounded-lg bg-[#1D1912] hover:bg-[#C68B19] hover:text-[#140D02] text-[#FFF3B0] text-xs font-extrabold cursor-pointer"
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
          <div className="w-full max-w-sm rounded-2xl bg-[#141009] border-2 border-[#F4C14E] p-5 space-y-3 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#FFF3B0]">Tabela de Prêmios</h3>
              <button
                type="button"
                onClick={() => setShowPaytable(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#B5A782]">
              5 linhas pagas (3 horizontais + 2 diagonais). O <strong>Dragão Imperial</strong> é Wild e substitui qualquer símbolo.
            </p>
            <div className="grid grid-cols-2 gap-2 text-left">
              {(['dragao', 'leque', 'pergaminho', 'lanterna', 'jade'] as DragonSymbolKey[]).map((k) => {
                const s = SYMBOLS[k];
                return (
                  <div key={k} className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-[#F4C14E]/20">
                    <div className="w-8 h-8 shrink-0">
                      <DragonSymbolSvg id={k} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-white leading-tight">{s.name}</p>
                      <p className="text-[11px] font-mono font-bold text-[#FFF3B0]">
                        {s.mult}× ({formatCredits((currentBet / 5) * s.mult)})
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setShowPaytable(false)}
              className="w-full h-10 rounded-xl bg-gradient-to-b from-[#F4C14E] to-[#B37B16] text-[#140D02] text-xs font-black uppercase tracking-wider cursor-pointer"
            >
              Voltar ao Jogo
            </button>
            <button
              type="button"
              onClick={() => {
                balanceRef.current = INITIAL_BALANCE;
                setBalance(INITIAL_BALANCE);
                saveDemoBalance(INITIAL_BALANCE);
                setShowPaytable(false);
                setTickerTone('win');
                setTicker('Saldo reiniciado: R$ 1.000,00');
              }}
              className="w-full h-10 rounded-xl bg-[#1A1610] border border-[#F4C14E]/35 text-[#FFF3B0] text-xs font-bold cursor-pointer"
            >
              Reiniciar Saldo (R$ 1.000,00)
            </button>
          </div>
        </div>
      )}

      {/* Grande Ganho Modal */}
      {bigWin && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#1B150B] border-2 border-[#FFF3B0] p-5 text-center space-y-3 shadow-2xl">
            <h3 className="font-display text-2xl font-black text-[#FFF3B0]">GRANDE GANHO!</h3>
            <p className="text-4xl font-mono font-black tabular-nums text-[#FFFBE0]">
              {formatCredits(bigWin.amount)}
            </p>
            <p className="text-xs text-[#D6C7A3]">
              {bigWin.linesCount} linha(s) dourada(s) alinhada(s)!
            </p>
            <button
              type="button"
              onClick={() => {
                setBigWin(null);
                if (autoRef.current > 0 && balanceRef.current >= currentBet) {
                  setAutoLeft((p) => Math.max(0, p - 1));
                  window.setTimeout(() => spinRef.current(), turbo ? 280 : 560);
                }
              }}
              className="w-full h-11 rounded-xl bg-gradient-to-b from-[#F4C14E] to-[#B37B16] text-[#140D02] text-xs font-black uppercase tracking-wider cursor-pointer"
            >
              Coletar &amp; Continuar
            </button>
          </div>
        </div>
      )}

      <ReferralChestsModal
        open={referralOpen}
        isMuted={effectivelyMuted}
        onClose={() => setReferralOpen(false)}
        onClaimReward={(amount, chestId) => {
          const next = Number((balanceRef.current + amount).toFixed(2));
          balanceRef.current = next;
          setBalance(next);
          saveDemoBalance(next);
          setTickerTone('win');
          setTicker(`Baú ${chestId}: +${formatCredits(amount)} creditado!`);
          launchCoins(45);
        }}
      />
    </div>
  );
}
