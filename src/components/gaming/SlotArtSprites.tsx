import { useEffect, useRef, useState } from 'react';
import {
  Crown,
  Info,
  Minus,
  Plus,
  RotateCw,
  Sparkles,
  Trophy,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { formatCredits } from '../../lib/gamingHubStore';

import symTigreHd from '../../assets/images/sym_tigre_hd_1798417365426.jpg';
import symTouroHd from '../../assets/images/sym_touro_hd_1798417366542.jpg';
import symRatoHd from '../../assets/images/sym_rato_hd_1798417409099.jpg';
import symCoelhoHd from '../../assets/images/sym_coelho_hd_1798417365988.jpg';
import symCoroaHd from '../../assets/images/sym_coroa_hd_1798417366773.jpg';
import symLingoteHd from '../../assets/images/sym_lingote_hd_1798417367031.jpg';
import symMoedaHd from '../../assets/images/sym_moeda_hd_1798417367792.jpg';
import symGemaHd from '../../assets/images/sym_gema_hd_1798417395526.jpg';
import symTrevoHd from '../../assets/images/sym_trevo_hd_1798417408534.jpg';
import symEnvelopeHd from '../../assets/images/sym_envelope_hd_1798417395799.jpg';
import symDoceHd from '../../assets/images/sym_doce_hd_1798417396091.jpg';
import symCaliceHd from '../../assets/images/sym_calice_hd_1798417407963.jpg';
import stagePalaceBg from '../../assets/images/stage_palace_bg_1798417396705.jpg';
import stageOlympusBg from '../../assets/images/stage_olympus_bg_1798417397044.jpg';

export const STAGE_BACKGROUNDS = {
  palace: stagePalaceBg,
  olympus: stageOlympusBg,
} as const;

/* ============================================================================
 * 1. BIG WIN / MEGA WIN CELEBRATION OVERLAY + 60FPS CANVAS COIN FOUNTAIN
 * ========================================================================== */

interface BigWinOverlayProps {
  winInfo: {
    amount: number;
    multiplier: number;
    label?: string;
  } | null;
  onDismiss: () => void;
}

interface CoinParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  spin: number;
  spinSpeed: number;
  tilt: number;
}

export function BigWinOverlay({ winInfo, onDismiss }: BigWinOverlayProps) {
  const [displayAmount, setDisplayAmount] = useState<number>(0);
  const coinCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!winInfo) return;
    setDisplayAmount(0);
    const start = performance.now();
    const duration = 1250;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayAmount(Number((winInfo.amount * eased).toFixed(2)));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const autoTimer = window.setTimeout(onDismiss, 3200);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(autoTimer);
    };
  }, [winInfo, onDismiss]);

  // 60fps Gold Coin Fountain Animation
  useEffect(() => {
    if (!winInfo) return;
    const canvas = coinCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const coins: CoinParticle[] = Array.from({ length: 68 }, (_, i) => {
      const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
      const speed = 7 + Math.random() * 11;
      return {
        x: canvas.width / 2 + (Math.random() - 0.5) * 90,
        y: canvas.height * 0.54 + (i % 3) * 14,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 3,
        radius: 10 + Math.random() * 9,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: 0.14 + Math.random() * 0.16,
        tilt: (Math.random() - 0.5) * 0.8,
      };
    });

    let rafId = 0;
    const renderCoins = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const c of coins) {
        c.vy += 0.34;
        c.x += c.vx;
        c.y += c.vy;
        c.spin += c.spinSpeed;

        if (c.y > canvas.height + 40) {
          c.x = canvas.width / 2 + (Math.random() - 0.5) * 140;
          c.y = -20 - Math.random() * 40;
          c.vx = (Math.random() - 0.5) * 5;
          c.vy = 4 + Math.random() * 5;
        }

        const scaleX = Math.max(0.22, Math.abs(Math.cos(c.spin)));
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.tilt);
        ctx.scale(scaleX, 1);

        // Outer metallic gold rim
        const grad = ctx.createRadialGradient(-3, -3, 2, 0, 0, c.radius);
        grad.addColorStop(0, '#FEF08A');
        grad.addColorStop(0.55, '#F59E0B');
        grad.addColorStop(1, '#92400E');
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#FEF9C3';
        ctx.stroke();

        // Inner stamped ring
        ctx.beginPath();
        ctx.arc(0, 0, c.radius * 0.65, 0, Math.PI * 2);
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.restore();
      }

      rafId = requestAnimationFrame(renderCoins);
    };
    rafId = requestAnimationFrame(renderCoins);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [winInfo]);

  if (!winInfo) return null;

  const tierTitle =
    winInfo.multiplier >= 35
      ? 'SUPER IMPERIAL'
      : winInfo.multiplier >= 15
        ? 'MEGA GANHO'
        : 'GRANDE GANHO';

  const tierColor =
    winInfo.multiplier >= 35
      ? '#F43F5E'
      : winInfo.multiplier >= 15
        ? '#38BDF8'
        : '#E0B45B';

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
      role="status"
      aria-live="polite"
    >
      <canvas
        ref={coinCanvasRef}
        className="fixed inset-0 pointer-events-none z-0"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#291B07] via-[#131824] to-[#080B12] border-2 p-6 text-center shadow-[0_0_70px_rgba(224,180,91,0.45)] overflow-hidden"
        style={{ borderColor: tierColor }}
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar prêmio"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div
          className="mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-3 shadow-2xl border-2 animate-bounce"
          style={{
            backgroundColor: `${tierColor}28`,
            borderColor: tierColor,
          }}
        >
          <Trophy className="w-10 h-10" style={{ color: tierColor }} />
        </div>

        <p
          className="font-display text-xs font-black uppercase tracking-[0.24em]"
          style={{ color: tierColor }}
        >
          {winInfo.label || tierTitle}
        </p>

        <h3 className="font-display text-3xl font-black text-white mt-1 tracking-tight drop-shadow">
          {tierTitle}!
        </h3>

        <div className="my-4 py-3.5 px-4 rounded-2xl bg-[#05070B] border border-[#E0B45B]/35 shadow-inner">
          <p className="font-mono text-3xl sm:text-4xl font-black text-emerald-400 tabular-nums drop-shadow">
            +{formatCredits(displayAmount)}
          </p>
          <p className="text-xs font-mono text-[#E0B45B] font-bold mt-1">
            Multiplicador {winInfo.multiplier.toFixed(1)}×
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="w-full min-h-[44px] rounded-xl font-extrabold text-xs uppercase tracking-wider text-[#090B10] cursor-pointer shadow-lg"
          style={{ backgroundColor: tierColor }}
        >
          Coletar e Continuar
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. LASER PAYLINE SVG OVERLAY FOR 3x3 SLOTS
 * ========================================================================== */

const PAYLINE_COORDS: Record<number, { x1: number; y1: number; x2: number; y2: number }> = {
  0: { x1: 12, y1: 50, x2: 288, y2: 50 },   // Top row
  1: { x1: 12, y1: 150, x2: 288, y2: 150 }, // Middle row
  2: { x1: 12, y1: 250, x2: 288, y2: 250 }, // Bottom row
  3: { x1: 18, y1: 18, x2: 282, y2: 282 },  // Diagonal TL->BR
  4: { x1: 282, y1: 18, x2: 18, y2: 282 },  // Diagonal TR->BL
};

export function SlotPaylineOverlay({
  winningLineIndices,
  isFullBoard,
}: {
  winningLineIndices: number[];
  isFullBoard?: boolean;
}) {
  if (winningLineIndices.length === 0) return null;

  return (
    <svg
      viewBox="0 0 300 300"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
    >
      <defs>
        <filter id="slotLaserGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {winningLineIndices.map((lineIdx) => {
        const line = PAYLINE_COORDS[lineIdx];
        if (!line) return null;
        return (
          <g key={lineIdx} filter="url(#slotLaserGlow)">
            <line
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={isFullBoard ? '#F43F5E' : '#FDE047'}
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.7"
              className="slot-laser-path"
            />
            <line
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="slot-laser-path"
            />
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================================
 * 4. 2026 PG / PRAGMATIC MASCOT STAGE HEADER (ANIMATED TOP CABINET CREST)
 * ========================================================================== */

interface SlotMascotHeaderProps {
  mascotId: string;
  title: string;
  subtitle: string;
  maxMultiplier: string;
  isSpinning: boolean;
  highlightTag?: string | null;
  accentHex?: string;
}

export function SlotMascotHeader({
  mascotId,
  title,
  subtitle,
  maxMultiplier,
  isSpinning,
  highlightTag,
  accentHex = '#E0B45B',
}: SlotMascotHeaderProps) {
  const asset = SYMBOL_ASSET_MAP[mascotId] ?? SYMBOL_ASSET_MAP.tigre;

  return (
    <div className="relative pt-1">
      <div
        className="relative flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border shadow-[0_12px_30px_rgba(0,0,0,0.65)] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, rgba(24,14,18,0.96) 0%, rgba(15,17,26,0.98) 55%, ${accentHex}24 100%)`,
          borderColor: `${accentHex}70`,
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-0.5 shrink-0 transition-transform duration-300 ${
              isSpinning ? 'scale-105' : 'scale-100'
            }`}
            style={{
              background: `linear-gradient(135deg, #FEF08A, ${accentHex}, #92400E)`,
              boxShadow: highlightTag
                ? `0 0 26px ${accentHex}`
                : `0 6px 18px rgba(0,0,0,0.65)`,
            }}
          >
            <img
              src={asset.src}
              alt={title}
              draggable={false}
              className={`w-full h-full rounded-full object-cover ${asset.filterClass ?? ''}`}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base sm:text-lg font-black text-white tracking-tight truncate">
                {title}
              </h2>
              {highlightTag && (
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-[#090B10] shrink-0"
                  style={{ backgroundColor: accentHex }}
                >
                  {highlightTag}
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-amber-100/80 truncate mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0 pl-2 border-l border-white/10">
          <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
            Prêmio Máx.
          </span>
          <span
            className="font-mono text-sm sm:text-base font-black tabular-nums"
            style={{ color: accentHex }}
          >
            {maxMultiplier}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. 2026 PRO SLOT CABINET HUD CONTROL DECK (AUTHENTIC PG / PRAGMATIC DOCK)
 * ========================================================================== */

const BET_STEPS = [0.4, 0.8, 1, 2, 5, 10, 20, 50, 100, 200, 500];

function formatStakeChip(val: number): string {
  return val < 1 ? `R$${val.toFixed(2).replace('.', ',')}` : `R$${val}`;
}

interface SlotProControlDeckProps {
  balance: number;
  bet: number;
  setBet: (next: number) => void;
  lastWin: number;
  isSpinning: boolean;
  turbo: boolean;
  onToggleTurbo?: () => void;
  onSpin: () => void;
  onOpenWallet: () => void;
  onOpenPaytable?: () => void;
  freeSpinsLeft?: number;
  spinColor?: 'gold' | 'emerald' | 'sky';
}

export function SlotProControlDeck({
  balance,
  bet,
  setBet,
  lastWin,
  isSpinning,
  turbo,
  onToggleTurbo,
  onSpin,
  onOpenWallet,
  onOpenPaytable,
  freeSpinsLeft = 0,
  spinColor = 'gold',
}: SlotProControlDeckProps) {
  const stepDown = () => {
    const idx = BET_STEPS.findIndex((b) => b >= bet);
    if (idx > 0) {
      setBet(BET_STEPS[idx - 1]);
    } else if (bet > 0.4) {
      setBet(0.4);
    }
  };

  const stepUp = () => {
    const next = BET_STEPS.find((b) => b > bet);
    if (next) {
      setBet(next);
    }
  };

  const orbClasses =
    spinColor === 'emerald'
      ? 'from-[#6EE7B7] via-[#10B981] to-[#047857] shadow-[0_0_32px_rgba(16,185,129,0.65)] border-[#D1FAE5]'
      : spinColor === 'sky'
        ? 'from-[#7DD3FC] via-[#0EA5E9] to-[#0369A1] shadow-[0_0_32px_rgba(56,189,248,0.65)] border-[#E0F2FE]'
        : 'from-[#FEF08A] via-[#EAB308] to-[#92400E] shadow-[0_0_34px_rgba(234,179,8,0.68)] border-[#FEF9C3]';

  return (
    <div className="relative rounded-2xl bg-gradient-to-b from-[#171923] via-[#0F1118] to-[#08090E] border border-white/15 p-3 sm:p-3.5 space-y-3 shadow-[0_18px_40px_rgba(0,0,0,0.8)]">
      {/* Row 1: PG / Pragmatic Digital Wallet, Bet & Win Bar */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onOpenWallet}
          className="rounded-xl bg-[#07090F] border border-white/10 hover:border-[#E0B45B]/50 px-2.5 py-2 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
            <Wallet className="w-3 h-3 text-[#E0B45B]" />
            Carteira
          </span>
          <span className="font-mono text-xs sm:text-sm font-black text-white tabular-nums block truncate mt-0.5">
            {formatCredits(balance)}
          </span>
        </button>

        <div className="rounded-xl bg-[#07090F] border border-white/10 px-2.5 py-2 text-center">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
            Aposta
          </span>
          <span className="font-mono text-xs sm:text-sm font-black text-[#FDE047] tabular-nums block mt-0.5">
            {formatCredits(bet)}
          </span>
        </div>

        <div
          className={`rounded-xl bg-[#07090F] border px-2.5 py-2 text-right transition-colors ${
            lastWin > 0
              ? 'border-emerald-400/60 bg-emerald-950/35'
              : 'border-white/10'
          }`}
        >
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
            Ganho
          </span>
          <span
            className={`font-mono text-xs sm:text-sm font-black tabular-nums block truncate mt-0.5 ${
              lastWin > 0 ? 'text-emerald-400' : 'text-slate-300'
            }`}
          >
            {formatCredits(lastWin)}
          </span>
        </div>
      </div>

      {/* Row 2: Manual Spin Control Bar */}
      <div className="flex items-center justify-between gap-2 px-1">
        {/* Turbo (Single-spin speed only) */}
        {onToggleTurbo ? (
          <button
            type="button"
            onClick={onToggleTurbo}
            aria-label="Alternar modo turbo"
            className={`min-w-[54px] h-12 px-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
              turbo
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.3)]'
                : 'bg-[#141824] border-white/10 text-slate-300 hover:border-white/25'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span className="text-[9px] font-extrabold uppercase tracking-wider leading-none">
              Turbo
            </span>
          </button>
        ) : (
          <div className="min-w-[54px]" />
        )}

        {/* Bet - */}
        <button
          type="button"
          disabled={isSpinning || freeSpinsLeft > 0 || bet <= 0.4}
          onClick={stepDown}
          aria-label="Diminuir aposta"
          className="w-11 h-11 rounded-full bg-[#191E2D] hover:bg-[#232A3F] border border-white/15 text-white flex items-center justify-center cursor-pointer disabled:opacity-40 active:scale-95 shrink-0"
        >
          <Minus className="w-4 h-4" />
        </button>

        {/* Centerpiece 3D Manual Spin Orb */}
        <button
          type="button"
          disabled={isSpinning}
          onClick={onSpin}
          aria-label="Girar rolos"
          className={`relative w-[78px] h-[78px] sm:w-[86px] sm:h-[86px] rounded-full bg-gradient-to-b border-[3px] flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 disabled:opacity-80 shrink-0 ${orbClasses}`}
        >
          <span className="absolute inset-1 rounded-full border border-white/45 pointer-events-none" />
          <RotateCw
            className={`w-8 h-8 text-[#090B10] stroke-[2.7] ${
              isSpinning ? 'animate-spin' : ''
            }`}
          />
          <span className="text-[9px] font-black uppercase tracking-widest text-[#090B10] mt-0.5 leading-none">
            {isSpinning ? '...' : freeSpinsLeft > 0 ? `${freeSpinsLeft} GR` : 'GIRAR'}
          </span>
        </button>

        {/* Bet + */}
        <button
          type="button"
          disabled={isSpinning || freeSpinsLeft > 0 || bet >= 500}
          onClick={stepUp}
          aria-label="Aumentar aposta"
          className="w-11 h-11 rounded-full bg-[#191E2D] hover:bg-[#232A3F] border border-white/15 text-white flex items-center justify-center cursor-pointer disabled:opacity-40 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>

        {/* Paytable / Info button for symmetrical cockpit balance */}
        {onOpenPaytable ? (
          <button
            type="button"
            onClick={onOpenPaytable}
            aria-label="Tabela de pagamentos"
            className="min-w-[54px] h-12 px-2 rounded-xl bg-[#141824] border border-white/10 hover:border-[#E0B45B]/45 text-slate-300 hover:text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all"
          >
            <Info className="w-4 h-4 text-[#E0B45B]" />
            <span className="text-[9px] font-extrabold uppercase tracking-wider leading-none">
              Tabela
            </span>
          </button>
        ) : (
          <div className="min-w-[54px]" />
        )}
      </div>

      {/* Row 3: Quick Stake Chips */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar w-full">
          {[0.4, 0.8, 2, 5, 10, 25, 50, 100].map((v) => (
            <button
              key={v}
              type="button"
              disabled={isSpinning || freeSpinsLeft > 0}
              onClick={() => setBet(v)}
              className={`min-h-[30px] px-2.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer disabled:opacity-45 shrink-0 ${
                bet === v
                  ? 'bg-[#E0B45B] text-[#090B10]'
                  : 'bg-[#141824] text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {formatStakeChip(v)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. IN-GAME SLIDE-UP PAYTABLE & RULES MODAL (CLEAN PORTRAIT CABINET SPEC)
 * ========================================================================== */

export interface PaytableRowItem {
  id: string;
  label: string;
  payoutLabel: string;
  detail?: string;
}

export function SlotPaytableModal({
  open,
  title,
  rulesText,
  items,
  onClose,
}: {
  open: boolean;
  title: string;
  rulesText: string;
  items: PaytableRowItem[];
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Tabela de pagamentos ${title}`}
    >
      <div className="w-full max-w-md bg-[#13161F] border border-[#E0B45B]/35 rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-extrabold text-white">
              Tabela de Pagamentos · {title}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">{rulesText}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar tabela"
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-2 gap-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded-xl bg-[#0B0D14] border border-white/10 flex items-center gap-2.5"
            >
              <IllustratedSlotSprite id={item.id} size={42} />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{item.label}</p>
                <p className="font-mono text-xs font-black text-[#E0B45B]">
                  {item.payoutLabel}
                </p>
                {item.detail && (
                  <p className="text-[10px] text-slate-400 truncate">{item.detail}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. PHOTOREALISTIC 3D HD SLOT SYMBOL SPRITES (UNREAL 5 GAME ASSETS)
 * ========================================================================== */

const SYMBOL_ASSET_MAP: Record<
  string,
  { src: string; filterClass?: string; ringColor: string }
> = {
  tigre: { src: symTigreHd, ringColor: '#FB923C' },
  touro: { src: symTouroHd, ringColor: '#F87171' },
  rato: { src: symRatoHd, ringColor: '#FACC15' },
  coelho: { src: symCoelhoHd, ringColor: '#34D399' },
  coroa: { src: symCoroaHd, ringColor: '#FDE047' },
  lingote: { src: symLingoteHd, ringColor: '#F59E0B' },
  moeda: { src: symMoedaHd, ringColor: '#FBBF24' },
  trevo: { src: symTrevoHd, ringColor: '#10B981' },
  esmeralda: { src: symTrevoHd, ringColor: '#10B981' },
  diamante: { src: symGemaHd, ringColor: '#38BDF8' },
  safira: { src: symGemaHd, ringColor: '#38BDF8' },
  envelope: { src: symEnvelopeHd, ringColor: '#F43F5E' },
  cenoura: { src: symEnvelopeHd, filterClass: 'hue-rotate-15 saturate-125', ringColor: '#FB923C' },
  calice: { src: symCaliceHd, ringColor: '#FBBF24' },
  anel: { src: symGemaHd, filterClass: 'hue-rotate-[215deg] saturate-125', ringColor: '#A78BFA' },
  rubi: { src: symDoceHd, ringColor: '#F43F5E' },
  coracao: { src: symDoceHd, ringColor: '#FB7185' },
  maca: { src: symDoceHd, filterClass: 'hue-rotate-[-10deg]', ringColor: '#F43F5E' },
  bala: { src: symGemaHd, filterClass: 'hue-rotate-90 saturate-150', ringColor: '#38BDF8' },
  uva: { src: symCaliceHd, filterClass: 'hue-rotate-[220deg] saturate-125', ringColor: '#A78BFA' },
  melancia: { src: symTrevoHd, filterClass: 'saturate-150', ringColor: '#34D399' },
  pirulito: { src: symCoroaHd, filterClass: 'hue-rotate-[305deg] saturate-150', ringColor: '#FDE047' },
};

export function IllustratedSlotSprite({
  id,
  size = 56,
  seamless = false,
}: {
  id: string;
  size?: number;
  seamless?: boolean;
}) {
  const asset = SYMBOL_ASSET_MAP[id] ?? SYMBOL_ASSET_MAP.moeda;

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none overflow-hidden ${
        seamless
          ? 'rounded-2xl shadow-[0_8px_18px_rgba(0,0,0,0.75)]'
          : 'rounded-xl shadow-[0_6px_14px_rgba(0,0,0,0.6)]'
      }`}
      style={{
        width: size,
        height: size,
        border: seamless ? '1px solid rgba(255,255,255,0.12)' : `1.5px solid ${asset.ringColor}66`,
      }}
    >
      <img
        src={asset.src}
        alt={id}
        loading="lazy"
        draggable={false}
        className={`w-full h-full object-cover scale-105 ${asset.filterClass ?? ''}`}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.22) 100%)',
        }}
      />
    </div>
  );
}

export function SpriteBadgePreview() {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
      <Crown className="w-3 h-3" />
      <Sparkles className="w-3 h-3" />
    </span>
  );
}
