import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Flame,
  Info,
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
import {
  evaluateUnifiedSpin,
  getSymbolDef,
  getTotalCells,
  pickUnifiedSymbol,
  UnifiedSlotConfig,
  UnifiedSymbolId,
} from './unifiedSlotEngine';

export interface UnifiedSlotArenaProps {
  config: UnifiedSlotConfig;
  balance: number;
  totalDeposited?: number;
  isMuted: boolean;
  rtpMode?: RtpModeId;
  onWager: (amount: number) => boolean;
  onPayout: (payout: number, gameTitle: string, multiplier: number) => void;
  onOpenWallet: () => void;
}

const BET_STEPS = [MIN_BET_AMOUNT, 1, 2, 5, 10, 20, 50, 100, 250];

function sleep(ms: number) {
  return new Promise((r) => window.setTimeout(r, ms));
}

function UnifiedSymbolSvg({ id }: { id: UnifiedSymbolId }) {
  switch (id) {
    case 'moeda':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <circle cx="32" cy="32" r="26" fill="#f59e0b" stroke="#fde68a" strokeWidth="3" />
          <circle cx="32" cy="32" r="19" fill="none" stroke="#78350f" strokeWidth="2" />
          <rect x="25" y="25" width="14" height="14" rx="2" fill="#451a03" stroke="#fde68a" strokeWidth="1.8" />
        </svg>
      );
    case 'lingote':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <path d="M9 38 Q32 49 55 38 L50 22 Q32 30 14 22 Z" fill="#eab308" stroke="#78350f" strokeWidth="2.2" />
          <ellipse cx="32" cy="21" rx="16" ry="8" fill="#fef08a" stroke="#92400e" strokeWidth="2" />
        </svg>
      );
    case 'rubi':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <polygon points="32,7 54,23 45,55 19,55 10,23" fill="#ef4444" stroke="#fecaca" strokeWidth="2.5" />
          <polygon points="32,15 44,26 39,47 25,47 20,26" fill="#991b1b" opacity="0.65" />
        </svg>
      );
    case 'coroa':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <path d="M10 46 L14 20 L25 32 L32 14 L39 32 L50 20 L54 46 Z" fill="#facc15" stroke="#78350f" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="12" y="46" width="40" height="7" rx="3" fill="#b45309" stroke="#fde68a" strokeWidth="1.5" />
          <circle cx="32" cy="36" r="4" fill="#dc2626" />
        </svg>
      );
    case 'wild':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <polygon points="32,4 40,21 59,23 45,36 49,55 32,46 15,55 19,36 5,23 24,21" fill="#dc2626" stroke="#fde68a" strokeWidth="2.6" strokeLinejoin="round" />
          <text x="32" y="38" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff8d6">W</text>
        </svg>
      );
    case 'jade':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <polygon points="32,6 54,22 47,54 17,54 10,22" fill="#10b981" stroke="#a7f3d0" strokeWidth="2.4" />
          <polygon points="32,16 44,26 39,46 25,46 20,26" fill="none" stroke="#ecfdf5" strokeWidth="1.8" opacity="0.7" />
        </svg>
      );
    case 'lanterna':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect x="22" y="9" width="20" height="6" rx="2" fill="#f4c14e" />
          <ellipse cx="32" cy="32" rx="19" ry="17" fill="#ef4444" stroke="#fde68a" strokeWidth="2.4" />
          <ellipse cx="32" cy="32" rx="9" ry="16" fill="none" stroke="#fde68a" strokeWidth="1.6" />
          <rect x="22" y="47" width="20" height="6" rx="2" fill="#f4c14e" />
        </svg>
      );
    case 'orbe':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <radialGradient id="yoOrb" cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="48%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#991b1b" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="25" fill="url(#yoOrb)" stroke="#fff3b0" strokeWidth="2.6" />
          <path d="M32 15 Q42 28 32 45 Q22 28 32 15 Z" fill="#fff8d6" opacity="0.7" />
        </svg>
      );
    case 'dragaozinho':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <circle cx="32" cy="32" r="26" fill="#f59e0b" stroke="#fff3b0" strokeWidth="2.8" />
          <path d="M16 24 L24 12 L32 18 L40 12 L48 24 L44 42 L32 50 L20 42 Z" fill="#dc2626" stroke="#fff3b0" strokeWidth="2" />
          <circle cx="25" cy="29" r="3.6" fill="#fff3b0" />
          <circle cx="39" cy="29" r="3.6" fill="#fff3b0" />
          <circle cx="25" cy="29" r="1.8" fill="#1c0d0d" />
          <circle cx="39" cy="29" r="1.8" fill="#1c0d0d" />
        </svg>
      );
    case 'leque':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <path d="M32 50 L6 22 Q32 4 58 22 Z" fill="#f4c14e" stroke="#78350f" strokeWidth="2.2" />
          <path d="M32 50 L18 16 M32 50 L32 11 M32 50 L46 16" stroke="#991b1b" strokeWidth="2" />
          <circle cx="32" cy="48" r="4.5" fill="#dc2626" stroke="#fff3b0" strokeWidth="1.5" />
        </svg>
      );
    case 'cenoura':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <path d="M32 16 L20 6 M32 16 L32 4 M32 16 L44 6" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="19,17 45,17 32,58" fill="#f59e0b" stroke="#fde68a" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M25 27 H36 M27 36 H37 M29 45 H35" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'coelho':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <ellipse cx="24" cy="18" rx="6" ry="13" transform="rotate(-10 24 18)" fill="#fff8eb" stroke="#f4c14e" strokeWidth="2.2" />
          <ellipse cx="40" cy="18" rx="6" ry="13" transform="rotate(10 40 18)" fill="#fff8eb" stroke="#f4c14e" strokeWidth="2.2" />
          <ellipse cx="24" cy="19" rx="3" ry="8" transform="rotate(-10 24 19)" fill="#fb7185" />
          <ellipse cx="40" cy="19" rx="3" ry="8" transform="rotate(10 40 19)" fill="#fb7185" />
          <circle cx="32" cy="39" r="18" fill="#fff8eb" stroke="#f4c14e" strokeWidth="2.6" />
          <circle cx="26" cy="36" r="2.6" fill="#1e1b24" />
          <circle cx="38" cy="36" r="2.6" fill="#1e1b24" />
          <polygon points="32,41 29,45 35,45" fill="#fb7185" />
        </svg>
      );
  }
}

export function UnifiedSlotArena({
  config,
  balance,
  totalDeposited = 0,
  isMuted,
  rtpMode = 'padrao',
  onWager,
  onPayout,
  onOpenWallet,
}: UnifiedSlotArenaProps) {
  const totalCells = getTotalCells(config);
  const [grid, setGrid] = useState<UnifiedSymbolId[]>(() =>
    Array.from({ length: totalCells }, () => pickUnifiedSymbol(config)),
  );
  const [betIdx, setBetIdx] = useState(2); // R$ 2,00
  const [isSpinning, setIsSpinning] = useState(false);
  const [winSet, setWinSet] = useState<Set<number>>(new Set());
  const [expandedCols, setExpandedCols] = useState<number[]>([]);
  const [activeMultiplier, setActiveMultiplier] = useState<number>(1);
  const [lastWin, setLastWin] = useState(0);
  const [carrotsMeter, setCarrotsMeter] = useState(0);
  const [freeSpins, setFreeSpins] = useState(0);
  const [turbo, setTurbo] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const [autoLeft, setAutoLeft] = useState(0);
  const [autoMenuOpen, setAutoMenuOpen] = useState(false);
  const [banner, setBanner] = useState(config.subtitle);
  const [bannerTone, setBannerTone] = useState<'idle' | 'win' | 'bonus'>('idle');
  const [showInfo, setShowInfo] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);
  const referral = useReferralChests();
  const [coinBurst, setCoinBurst] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const autoRef = useRef(0);
  const spinRef = useRef<(isFree?: boolean, isRespin?: boolean) => void>(() => {});
  const freeSpinsRef = useRef(0);
  const carrotsRef = useRef(0);

  const muted = isMuted || localMuted;
  const currentBet = BET_STEPS[betIdx];

  useEffect(() => {
    setGrid(Array.from({ length: getTotalCells(config) }, () => pickUnifiedSymbol(config)));
    setWinSet(new Set());
    setExpandedCols([]);
    setActiveMultiplier(1);
    setLastWin(0);
    setCarrotsMeter(0);
    carrotsRef.current = 0;
    setFreeSpins(0);
    freeSpinsRef.current = 0;
    setAutoLeft(0);
    setBanner(config.subtitle);
    setBannerTone('idle');
  }, [config]);

  useEffect(() => { autoRef.current = autoLeft; }, [autoLeft]);
  useEffect(() => { freeSpinsRef.current = freeSpins; }, [freeSpins]);
  useEffect(() => { carrotsRef.current = carrotsMeter; }, [carrotsMeter]);

  const playTone = useCallback(
    (freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.07, delay = 0) => {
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

  const handleSpin = useCallback(
    async (isFree = false, isRespin = false) => {
      if (isSpinning) return;
      if (!isFree && !isRespin) {
        if (balance < currentBet) {
          setAutoLeft(0);
          setBannerTone('bonus');
          setBanner('Saldo insuficiente — recarregue na carteira');
          onOpenWallet();
          return;
        }
        if (!onWager(currentBet)) {
          setAutoLeft(0);
          return;
        }
      }

      setAutoMenuOpen(false);
      setIsSpinning(true);
      setWinSet(new Set());
      setExpandedCols([]);
      setActiveMultiplier(1);
      setBannerTone(isFree || isRespin ? 'bonus' : 'idle');
      setBanner(
        isRespin
          ? 'Re-Spin do Dragãozinho!'
          : isFree
            ? `Giro Grátis (${freeSpinsRef.current} restante)`
            : 'Girando...',
      );

      const control = evaluateGameRoundControl(currentBet, balance, totalDeposited);
      const boostWild = isFree || isRespin || control.luckyMult !== null || rtpMode === 'generoso';

      const frames = turbo ? 4 : 7;
      for (let f = 0; f < frames; f++) {
        setGrid(Array.from({ length: totalCells }, () => pickUnifiedSymbol(config, boostWild)));
        playTone(210 + Math.random() * 130, 0.04, 'triangle', 0.04);
        await sleep(turbo ? 60 : 95);
      }

      const finalRaw = Array.from({ length: totalCells }, () => pickUnifiedSymbol(config, boostWild));
      // Guarantee exciting Wild/Dragon demo chance when round control permits
      if (control.luckyMult !== null && config.bonusRule === 'wild_base_multiplier') {
        finalRaw[0] = 'coroa';
        finalRaw[4] = 'wild';
        finalRaw[8] = 'coroa';
      } else if (config.bonusRule === 'dragon_center_respin' && !isRespin && Math.random() < 0.16) {
        finalRaw[4] = 'dragaozinho';
      }

      const evalRes = evaluateUnifiedSpin(config, finalRaw, currentBet, {
        inFreeSpins: isFree,
        isRespin,
      });

      setGrid(evalRes.grid);
      setExpandedCols(evalRes.expandedCols);
      playTone(130, 0.12, 'square', 0.055);

      if (evalRes.carrotsCollected > 0 && config.bonusRule === 'rabbit_golden_carrots') {
        const nextCarrots = carrotsRef.current + evalRes.carrotsCollected;
        if (nextCarrots >= 5 && !isFree) {
          setCarrotsMeter(0);
          carrotsRef.current = 0;
          setFreeSpins(5);
          freeSpinsRef.current = 5;
          setBannerTone('bonus');
          setBanner('5 Cenouras Douradas! +5 Giros Grátis Expansivos!');
          [440, 554, 659, 880].forEach((n, i) => playTone(n, 0.22, 'triangle', 0.08, i * 0.07));
        } else {
          setCarrotsMeter(nextCarrots % 5);
          carrotsRef.current = nextCarrots % 5;
        }
      }

      if (evalRes.finalPayout > 0) {
        const { payout, mult } = clampRealisticPayout(
          evalRes.finalPayout,
          currentBet,
          control.maxMultCap,
        );
        setLastWin(payout);
        setWinSet(new Set(evalRes.winIndices));
        setActiveMultiplier(evalRes.appliedMultiplier);
        setCoinBurst((c) => c + 1);
        onPayout(payout, config.title, mult);
        setBannerTone(evalRes.appliedMultiplier >= 3 ? 'bonus' : 'win');
        setBanner(
          evalRes.bonusLabel
            ? `${evalRes.bonusLabel} +${formatCredits(payout)}`
            : `${evalRes.winningLinesCount} linha(s) · +${formatCredits(payout)}`,
        );
        [523, 659, 784, 1046].forEach((n, i) => playTone(n, 0.18, 'triangle', 0.085, i * 0.065));
      } else if (evalRes.triggerDragonRespin) {
        setBannerTone('bonus');
        setBanner('Dragãozinho no centro! Re-Spin Grátis ativado!');
      } else if (!evalRes.carrotsCollected) {
        setBannerTone('idle');
        setBanner('Tente novamente');
      }

      setIsSpinning(false);

      // Guaranteed Dragon center re-spin
      if (evalRes.triggerDragonRespin) {
        await sleep(550);
        playTone(620, 0.14, 'sawtooth', 0.06);
        spinRef.current(false, true);
        return;
      }

      // Free spins loop for Graça do Coelho
      if (isFree) {
        const rem = Math.max(0, freeSpinsRef.current - 1);
        setFreeSpins(rem);
        freeSpinsRef.current = rem;
        if (rem > 0) {
          await sleep(turbo ? 320 : 620);
          spinRef.current(true, false);
          return;
        }
      } else if (freeSpinsRef.current > 0) {
        await sleep(450);
        spinRef.current(true, false);
        return;
      }

      // Auto-spin loop
      if (autoRef.current > 1 && balance - currentBet >= currentBet) {
        setAutoLeft((p) => Math.max(0, p - 1));
        window.setTimeout(() => {
          if (autoRef.current > 0) spinRef.current(false, false);
        }, turbo ? 300 : 600);
      } else if (autoRef.current > 0) {
        setAutoLeft(0);
      }
    },
    [
      balance,
      config,
      currentBet,
      isSpinning,
      onOpenWallet,
      onPayout,
      onWager,
      playTone,
      rtpMode,
      totalCells,
      totalDeposited,
      turbo,
    ],
  );

  useEffect(() => {
    spinRef.current = (isFree = false, isRespin = false) => {
      void handleSpin(isFree, isRespin);
    };
  }, [handleSpin]);

  // Helper to render dynamic grid shapes (3x3, 3-4-3, 5x3)
  const renderDynamicGrid = () => {
    if (config.gridShape === '3-4-3') {
      const col0 = [0, 1, 2];
      const col1 = [3, 4, 5, 6];
      const col2 = [7, 8, 9];
      return (
        <div className="grid grid-cols-3 gap-2 items-center w-full max-w-[330px] mx-auto">
          {[col0, col1, col2].map((colIdxs, ci) => (
            <div key={ci} className="flex flex-col gap-2">
              {colIdxs.map((idx) => {
                const sym = grid[idx];
                const isWin = winSet.has(idx);
                const def = getSymbolDef(config, sym);
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-xl border p-1.5 flex flex-col items-center justify-center relative transition-transform ${
                      isWin
                        ? 'bg-[#3b1b0a] border-[#fff3b0] scale-105 shadow-[0_0_16px_rgba(244,193,78,0.65)] z-10'
                        : 'bg-[#121015] border-[#F4C14E]/25'
                    } ${winSet.size > 0 && !isWin ? 'opacity-35' : ''} ${isSpinning ? 'blur-[1px]' : ''}`}
                  >
                    <UnifiedSymbolSvg id={sym} />
                    {def.isWild && (
                      <span className="absolute bottom-0.5 px-1 rounded bg-[#991b1b] text-[7.5px] font-black text-[#fff3b0]">
                        WILD
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      );
    }

    const colsClass = config.gridShape === '5x3' ? 'grid-cols-5 gap-1.5' : 'grid-cols-3 gap-2';
    return (
      <div className={`grid ${colsClass} w-full max-w-[390px] mx-auto`}>
        {grid.map((sym, idx) => {
          const col = config.gridShape === '5x3' ? idx % 5 : idx % 3;
          const isWin = winSet.has(idx);
          const isExpanded = expandedCols.includes(col);
          const def = getSymbolDef(config, sym);
          const isDragonCenter = config.gridShape === '3x3' && idx === 4 && config.bonusRule === 'dragon_center_respin';
          return (
            <div
              key={idx}
              className={`aspect-square rounded-xl border p-1 flex flex-col items-center justify-center relative transition-transform ${
                isWin || isExpanded
                  ? 'bg-[#2c1a0e] border-[#fff3b0] scale-105 shadow-[0_0_14px_rgba(244,193,78,0.6)] z-10'
                  : isDragonCenter
                    ? 'bg-[#1e100d] border-[#f97316]/60'
                    : 'bg-[#121015] border-[#F4C14E]/25'
              } ${winSet.size > 0 && !isWin ? 'opacity-35' : ''} ${isSpinning ? 'blur-[1px]' : ''}`}
            >
              <UnifiedSymbolSvg id={sym} />
              {def.isWild && (
                <span className="absolute bottom-0.5 px-1 rounded bg-[#991b1b] text-[7px] font-black text-[#fff3b0]">
                  WILD
                </span>
              )}
              {isDragonCenter && !def.isWild && (
                <Flame className="w-2.5 h-2.5 text-orange-400 absolute top-0.5 right-0.5" />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative mx-auto w-full max-w-[440px] rounded-[24px] overflow-hidden border border-[#F4C14E]/40 bg-[linear-gradient(180deg,#120D08_0%,#08070B_52%,#0D0A06_100%)] text-[#FFFDF5] p-3.5 sm:p-4 shadow-2xl space-y-3">
      {/* Coin Burst */}
      {coinBurst > 0 && (
        <div key={coinBurst} className="pointer-events-none absolute inset-0 overflow-hidden z-20">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="absolute -top-5 w-4 h-4 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff6cc,#facc15,#92400e)] border border-[#78350f] animate-bounce"
              style={{
                left: `${(i * 5.6) % 96}%`,
                animationDelay: `${(i % 5) * 0.08}s`,
                animationDuration: '1s',
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-extrabold text-[#FFF3B0] truncate">
            {config.title}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#B5A782]">
            Grade {config.gridShape} · Saldo Compartilhado
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <ReferralChestsButton
            compact
            availableCount={referral.availableCount}
            onClick={() => setReferralOpen(true)}
          />
          <button
            type="button"
            onClick={() => setShowInfo(true)}
            className="w-8 h-8 rounded-lg bg-[#141016] border border-[#F4C14E]/35 text-[#FFF3B0] flex items-center justify-center cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLocalMuted((m) => !m)}
            className="w-8 h-8 rounded-lg bg-[#141016] border border-[#F4C14E]/35 text-[#FFF3B0] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Special Feature Status Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px]">
        <div
          className={`flex-1 truncate px-3 py-1 rounded-full border font-extrabold text-center ${
            bannerTone === 'bonus'
              ? 'bg-gradient-to-r from-[#991b1b] via-[#c68b19] to-[#991b1b] border-[#fff3b0] text-[#fffbe0]'
              : bannerTone === 'win'
                ? 'bg-[#f4c14e] border-[#fff3b0] text-[#140d02]'
                : 'bg-[#121015] border-[#F4C14E]/25 text-[#FFF3B0]'
          }`}
        >
          {banner}
        </div>
        {config.bonusRule === 'wild_base_multiplier' && (
          <span className="px-2.5 py-1 rounded-full bg-[#7f1d1d] border border-[#fde68a] font-mono font-black text-[#fff3b0] shrink-0">
            {activeMultiplier}×
          </span>
        )}
        {config.bonusRule === 'rabbit_golden_carrots' && (
          <span className="px-2.5 py-1 rounded-full bg-[#4a152e] border border-[#f4c14e] font-mono font-black text-[#fde68a] shrink-0">
            {freeSpins > 0 ? `GRÁTIS ${freeSpins}` : `Cenouras ${carrotsMeter}/5`}
          </span>
        )}
      </div>

      {/* Dynamic Reels Stage */}
      <div className="relative z-10 rounded-2xl p-2.5 bg-[linear-gradient(155deg,#fff3b0_0%,#c68b19_30%,#4e3004_60%,#f4c14e_100%)] shadow-xl">
        <div className="rounded-xl bg-[#09080c] p-2 border border-[#2b1d07]">
          {renderDynamicGrid()}
        </div>
      </div>

      {/* Unified Bottom Panel */}
      <div className="relative z-10 rounded-2xl p-2.5 bg-[#110F14] border border-[#F4C14E]/30 space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-[#08070A] border border-white/10 py-1.5 px-2 text-center">
            <p className="text-[8.5px] font-bold uppercase text-[#B5A782]">Saldo</p>
            <p className="text-xs font-mono font-black tabular-nums text-[#FFF3B0] truncate">
              {formatCredits(balance)}
            </p>
          </div>
          <div className="rounded-lg bg-[#08070A] border border-white/10 grid grid-cols-[26px_1fr_26px] items-center overflow-hidden">
            <button
              type="button"
              disabled={isSpinning || betIdx === 0}
              onClick={() => setBetIdx((i) => Math.max(0, i - 1))}
              className="h-full bg-[#F4C14E]/15 text-[#FFF3B0] font-black cursor-pointer disabled:opacity-35"
            >
              −
            </button>
            <div className="text-center">
              <p className="text-[8px] font-bold uppercase text-[#B5A782]">Aposta</p>
              <p className="text-[11px] font-mono font-black text-white tabular-nums">
                {formatCredits(currentBet)}
              </p>
            </div>
            <button
              type="button"
              disabled={isSpinning || betIdx === BET_STEPS.length - 1}
              onClick={() => setBetIdx((i) => Math.min(BET_STEPS.length - 1, i + 1))}
              className="h-full bg-[#F4C14E]/15 text-[#FFF3B0] font-black cursor-pointer disabled:opacity-35"
            >
              +
            </button>
          </div>
          <div className="rounded-lg bg-[#08070A] border border-white/10 py-1.5 px-2 text-center">
            <p className="text-[8.5px] font-bold uppercase text-[#B5A782]">Ganho</p>
            <p className="text-xs font-mono font-black tabular-nums text-emerald-400 truncate">
              {formatCredits(lastWin)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTurbo((t) => !t)}
            className={`h-12 rounded-xl border text-[10px] font-extrabold uppercase flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              turbo
                ? 'bg-[#991b1b] border-[#fff3b0] text-white'
                : 'bg-[#17141b] border-[#F4C14E]/30 text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Turbo</span>
          </button>

          <button
            type="button"
            disabled={isSpinning}
            onClick={() => void handleSpin(false, false)}
            className="w-[74px] h-[74px] rounded-full border-[3px] border-[#fff8d6] bg-[radial-gradient(circle_at_32%_28%,#fff3b0,#f4c14e_42%,#b87c12_78%,#6d4607)] text-[#160f02] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-black uppercase shadow-xl cursor-pointer active:scale-95 disabled:opacity-70"
          >
            <RotateCw className={`w-6 h-6 ${isSpinning ? 'animate-spin' : ''}`} />
            <span>Girar</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                if (autoLeft > 0) setAutoLeft(0);
                else setAutoMenuOpen((o) => !o);
              }}
              className={`w-full h-12 rounded-xl border text-[10px] font-extrabold uppercase flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                autoLeft > 0
                  ? 'bg-[#991b1b] border-[#fff3b0] text-white'
                  : 'bg-[#17141b] border-[#F4C14E]/30 text-white'
              }`}
            >
              <Repeat className="w-4 h-4" />
              <span>{autoLeft > 0 ? `Parar (${autoLeft})` : 'Auto'}</span>
            </button>

            {autoMenuOpen && (
              <div className="absolute bottom-14 right-0 min-w-[120px] p-1.5 rounded-xl bg-[#110F14] border border-[#F4C14E] shadow-2xl z-30 flex flex-col gap-1">
                {[10, 30, 50].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setAutoLeft(c);
                      setAutoMenuOpen(false);
                      window.setTimeout(() => spinRef.current(false, false), 60);
                    }}
                    className="h-9 rounded-lg bg-[#1E1924] hover:bg-[#c68b19] hover:text-[#140d02] text-[#FFF3B0] text-xs font-extrabold cursor-pointer"
                  >
                    {c} rodadas
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rules Modal */}
      {showInfo && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#141009] border-2 border-[#F4C14E] p-5 space-y-3 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#FFF3B0]">{config.title}</h3>
              <button type="button" onClick={() => setShowInfo(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#C8B996] leading-relaxed">{config.ruleSummary}</p>
            <div className="grid grid-cols-2 gap-2 text-left">
              {config.symbols.map((s) => (
                <div key={s.id} className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-[#F4C14E]/20">
                  <div className="w-8 h-8 shrink-0">
                    <UnifiedSymbolSvg id={s.id} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-white">{s.label}</p>
                    <p className="text-[11px] font-mono font-bold text-[#FFF3B0]">{s.mult}×</p>
                  </div>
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
          setCoinBurst((c) => c + 1);
          setBannerTone('win');
          setBanner(`Baú ${chestId}: +${formatCredits(amount)} creditado!`);
        }}
      />
    </div>
  );
}
