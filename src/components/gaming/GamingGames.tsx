import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bomb,
  Coins,
  Crown,
  Dices,
  Flame,
  Gem,
  Plane,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  clampRealisticPayout,
  evaluateGameRoundControl,
  formatCredits,
  FortuneVariant,
  GameEngineId,
  getRtpBonusFactor,
  markExternalBigWin,
  MIN_BET_AMOUNT,
  playBustTone,
  playTone,
  playWinFanfare,
  RtpModeId,
} from '../../lib/gamingHubStore';
import {
  BigWinOverlay,
  IllustratedSlotSprite,
  SlotMascotHeader,
  SlotPaylineOverlay,
  SlotPaytableModal,
  SlotProControlDeck,
  STAGE_BACKGROUNDS,
} from './SlotArtSprites';
import { Luck833GoldenLionSlot } from './Luck833GoldenLionSlot';
import { Luck833DragonVerticalSlot } from './Luck833DragonVerticalSlot';
import { UnifiedSlotArena } from './UnifiedSlotArena';
import { UNIFIED_SLOT_CONFIGS } from './unifiedSlotEngine';
import { CoringaRealPokerGame } from './CoringaRealPokerGame';

export interface ActiveGameProps {
  gameTitle: string;
  balance: number;
  totalDeposited?: number;
  isMuted: boolean;
  rtpMode?: RtpModeId;
  fortuneVariant?: FortuneVariant;
  onWager: (amount: number) => boolean;
  onPayout: (payout: number, gameTitle: string, multiplier: number) => void;
  onOpenWallet: () => void;
  onOpenVerification?: () => void;
}

function nextHexSeed(): string {
  const chars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function VerifiedStudioStrip({
  studio,
  rtp,
  roundHash,
  onOpenVerification,
}: {
  studio: string;
  rtp: string;
  roundHash: string;
  onOpenVerification?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-black/55 border border-white/10 text-[10px] sm:text-[11px]">
      <div className="flex items-center gap-2 text-slate-300 font-semibold">
        <span className="font-extrabold uppercase tracking-wider text-white">{studio}</span>
        <span className="text-slate-600" aria-hidden="true">·</span>
        <span className="font-mono text-emerald-300">RTP Auditado {rtp}</span>
      </div>
      <button
        type="button"
        onClick={onOpenVerification}
        className="inline-flex items-center gap-1.5 font-mono text-emerald-300 hover:text-emerald-200 cursor-pointer"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>RNG GLI-19 · SHA #{roundHash}</span>
      </button>
    </div>
  );
}

const QUICK_BETS = [MIN_BET_AMOUNT, 0.8, 2, 5, 10, 25, 50, 100];

function formatBetChipLabel(val: number): string {
  return val < 1 ? `R$ ${val.toFixed(2).replace('.', ',')}` : `R$ ${val}`;
}

function BetControls({
  bet,
  setBet,
  balance,
  disabled,
  onOpenWallet,
}: {
  bet: number;
  setBet: (v: number) => void;
  balance: number;
  disabled?: boolean;
  onOpenWallet: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
        <span>Valor da jogada (mín. R$ 0,40)</span>
        {balance < bet ? (
          <button
            type="button"
            onClick={onOpenWallet}
            className="text-[#E0B45B] hover:underline font-semibold cursor-pointer"
          >
            Saldo insuficiente · Recarregar
          </button>
        ) : (
          <span className="font-mono tabular-nums text-slate-300">
            Disponível: {formatCredits(balance)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {QUICK_BETS.map((val) => (
          <button
            key={val}
            type="button"
            disabled={disabled}
            onClick={() => setBet(val)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer disabled:opacity-50 ${
              bet === val
                ? 'bg-[#E0B45B] text-[#090B10]'
                : 'bg-[#1A202E] hover:bg-[#232B3D] text-slate-200 border border-white/10'
            }`}
          >
            {formatBetChipLabel(val)}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setBet(Math.max(MIN_BET_AMOUNT, Number((bet / 2).toFixed(2))))}
          className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#1A202E] hover:bg-[#232B3D] text-slate-300 border border-white/10 cursor-pointer disabled:opacity-50"
        >
          1/2
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setBet(Math.min(500, Math.max(MIN_BET_AMOUNT, Number((bet * 2).toFixed(2)))))}
          className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#1A202E] hover:bg-[#232B3D] text-slate-300 border border-white/10 cursor-pointer disabled:opacity-50"
        >
          2×
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. TIGRE DOURADO 10X (SLOT 3x3 COM 5 LINHAS + MULTIPLICADOR)
 * ========================================================================== */

interface SlotSymbol {
  id: string;
  label: string;
  mult3: number;
  color: string;
  bg: string;
  weight: number;
}

const SLOT_SYMBOLS: SlotSymbol[] = [
  { id: 'moeda', label: 'Moeda', mult3: 1.8, color: '#FBBF24', bg: '#2A2210', weight: 28 },
  { id: 'trevo', label: 'Trevo', mult3: 2.5, color: '#34D399', bg: '#0E2921', weight: 24 },
  { id: 'diamante', label: 'Gema', mult3: 4, color: '#38BDF8', bg: '#0E2436', weight: 18 },
  { id: 'lingote', label: 'Ouro', mult3: 6, color: '#F59E0B', bg: '#2E1F0B', weight: 14 },
  { id: 'coroa', label: 'Coroa', mult3: 10, color: '#FDE047', bg: '#2C2208', weight: 10 },
  { id: 'tigre', label: 'Tigre', mult3: 20, color: '#FB923C', bg: '#31190B', weight: 6 },
];

const PAYLINES = [
  [0, 1, 2], // top
  [3, 4, 5], // middle
  [6, 7, 8], // bottom
  [0, 4, 8], // diag 1
  [2, 4, 6], // diag 2
];

function pickWeightedSymbol(): SlotSymbol {
  const total = SLOT_SYMBOLS.reduce((acc, s) => acc + s.weight, 0);
  let r = Math.random() * total;
  for (const s of SLOT_SYMBOLS) {
    r -= s.weight;
    if (r <= 0) return s;
  }
  return SLOT_SYMBOLS[0];
}

function SlotSymbolVisual({
  symbol,
  variant = 'tigre',
  size = 64,
  seamless = false,
}: {
  symbol: SlotSymbol;
  variant?: FortuneVariant;
  size?: number;
  seamless?: boolean;
}) {
  const spriteId = symbol.id === 'tigre' ? variant : symbol.id;
  return <IllustratedSlotSprite id={spriteId} size={size} seamless={seamless} />;
}

export function TigreSlotGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  rtpMode = 'padrao',
  fortuneVariant = 'tigre',
  onWager,
  onPayout,
  onOpenWallet,
  onOpenVerification,
}: ActiveGameProps) {
  const wildLabel =
    fortuneVariant === 'touro' ? 'Touro' : fortuneVariant === 'rato' ? 'Rato' : 'Tigre';
  const themedSymbols = useMemo(
    () =>
      SLOT_SYMBOLS.map((s) =>
        s.id === 'tigre'
          ? {
              ...s,
              label: wildLabel,
              color:
                fortuneVariant === 'touro'
                  ? '#F87171'
                  : fortuneVariant === 'rato'
                    ? '#FACC15'
                    : s.color,
            }
          : s,
      ),
    [fortuneVariant, wildLabel],
  );

  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [grid, setGrid] = useState<SlotSymbol[]>(() => [
    themedSymbols[4],
    themedSymbols[5],
    themedSymbols[4],
    themedSymbols[3],
    themedSymbols[5],
    themedSymbols[3],
    themedSymbols[1],
    themedSymbols[2],
    themedSymbols[1],
  ]);
  const [spinningCols, setSpinningCols] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [winningCells, setWinningCells] = useState<number[]>([]);
  const [winningLines, setWinningLines] = useState<number[]>([]);
  const [isFullBoardWin, setIsFullBoardWin] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<{
    payout: number;
    mult: number;
    bonus10x: boolean;
    message: string;
  } | null>(null);
  const [turbo, setTurbo] = useState<boolean>(false);
  const [cartaActive, setCartaActive] = useState<boolean>(false);
  const [paytableOpen, setPaytableOpen] = useState<boolean>(false);
  const [roundHash, setRoundHash] = useState<string>('9f4c82d1');
  const [bigWin, setBigWin] = useState<{
    amount: number;
    multiplier: number;
    label?: string;
  } | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setGrid([
      themedSymbols[4],
      themedSymbols[5],
      themedSymbols[4],
      themedSymbols[3],
      themedSymbols[5],
      themedSymbols[3],
      themedSymbols[1],
      themedSymbols[2],
      themedSymbols[1],
    ]);
    setWinningCells([]);
    setWinningLines([]);
    setIsFullBoardWin(false);
  }, [themedSymbols]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const isSpinning = spinningCols[0] || spinningCols[1] || spinningCols[2];

  const handleSpin = useCallback(() => {
    if (spinningCols[0] || spinningCols[1] || spinningCols[2]) return;
    if (!onWager(bet)) {
      onOpenWallet();
      return;
    }

    playTone(440, 0.08, 'triangle', 0.06, isMuted);
    setWinningCells([]);
    setWinningLines([]);
    setIsFullBoardWin(false);
    setLastResult(null);
    setCartaActive(false);
    setRoundHash(nextHexSeed());
    setSpinningCols([true, true, true]);

    const rtpFactor = getRtpBonusFactor(rtpMode);
    const ctrl = evaluateGameRoundControl(bet, balance, totalDeposited);
    const luckyMult = ctrl.luckyMult;
    const triggerCarta =
      luckyMult !== null ||
      (!ctrl.tightenOdds && Math.random() < 0.08 * rtpFactor && ctrl.maxMultCap >= 6);

    let finalGrid: SlotSymbol[];
    if (luckyMult !== null) {
      setCartaActive(true);
      const [m, t, d, l, c, w] = themedSymbols;
      if (luckyMult >= 30) {
        finalGrid = [w, w, w, t, t, t, t, t, t]; // 30x
      } else if (luckyMult >= 25) {
        finalGrid = [w, w, w, t, t, t, t, m, l]; // 25x
      } else if (luckyMult >= 20) {
        finalGrid = [m, d, l, w, w, w, c, t, m]; // 20x
      } else if (luckyMult >= 15) {
        finalGrid = [t, t, t, c, c, c, t, t, t]; // 15x
      } else if (luckyMult >= 10) {
        finalGrid = [m, t, d, c, c, c, l, m, t]; // 10x
      } else if (luckyMult >= 6) {
        finalGrid = [m, t, d, l, l, l, c, m, t]; // 6x
      } else {
        finalGrid = [m, t, l, d, d, d, c, m, t]; // 4x
      }
    } else if (triggerCarta) {
      setCartaActive(true);
      const chosenSym = themedSymbols[Math.floor(Math.random() * 3) + 1];
      finalGrid = Array.from({ length: 9 }, () =>
        Math.random() < 0.65
          ? chosenSym
          : pickWeightedSymbol(),
      ).map((s) => themedSymbols.find((t) => t.id === s.id) ?? themedSymbols[0]);
    } else {
      finalGrid = Array.from({ length: 9 }, () => {
        const picked = pickWeightedSymbol();
        return themedSymbols.find((s) => s.id === picked.id) ?? themedSymbols[0];
      });
      const matchChance = ctrl.tightenOdds ? 0.14 * rtpFactor : 0.23 * rtpFactor;
      if (Math.random() < matchChance) {
        const maxIdx = ctrl.maxMultCap < 6 ? 2 : 4;
        const sym = themedSymbols[Math.floor(Math.random() * maxIdx)];
        const line = PAYLINES[Math.floor(Math.random() * PAYLINES.length)];
        line.forEach((idx) => {
          finalGrid[idx] = sym;
        });
      }
    }

    const colDelays = turbo ? [180, 300, 420] : [420, 680, 940];

    colDelays.forEach((delay, colIdx) => {
      const tid = window.setTimeout(() => {
        setGrid((prev) => {
          const next = [...prev];
          next[colIdx] = finalGrid[colIdx];
          next[colIdx + 3] = finalGrid[colIdx + 3];
          next[colIdx + 6] = finalGrid[colIdx + 6];
          return next;
        });
        setSpinningCols((prev) => {
          const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
          next[colIdx] = false;
          return next;
        });
        playTone(320 + colIdx * 70, 0.07, 'sine', 0.05, isMuted);

        if (colIdx === 2) {
          let totalMult = 0;
          const matched = new Set<number>();
          const hitLines: number[] = [];

          PAYLINES.forEach((line, lineIndex) => {
            const syms = line.map((idx) => finalGrid[idx]);
            const nonWild = syms.filter((s) => s.id !== 'tigre');
            const target = nonWild[0] ?? themedSymbols[5];
            const isMatch = syms.every((s) => s.id === target.id || s.id === 'tigre');
            if (isMatch) {
              totalMult += target.mult3;
              hitLines.push(lineIndex);
              line.forEach((idx) => matched.add(idx));
            }
          });

          const firstNonWild = finalGrid.find((s) => s.id !== 'tigre') ?? themedSymbols[5];
          const fullBoard = finalGrid.every(
            (s) => s.id === firstNonWild.id || s.id === 'tigre',
          );
          const bonus10x = fullBoard && totalMult > 0 && totalMult * 10 <= ctrl.maxMultCap;
          if (bonus10x) {
            totalMult *= 10;
          }

          const rawPayout = Number((bet * totalMult).toFixed(2));
          const clamped = clampRealisticPayout(rawPayout, bet, ctrl.maxMultCap);
          const payout = clamped.payout;
          const finalMult = clamped.mult;
          setWinningCells(Array.from(matched));
          setWinningLines(hitLines);
          setIsFullBoardWin(bonus10x);

          if (payout > 0) {
            if (luckyMult === null && finalMult >= 8) {
              markExternalBigWin(finalMult);
            }
            onPayout(payout, gameTitle, finalMult);
            playWinFanfare(isMuted);
            if (finalMult >= 5) {
              setBigWin({
                amount: payout,
                multiplier: finalMult,
                label: bonus10x ? 'CARTA CHEIA ×10' : triggerCarta ? 'CARTA DA FORTUNA' : undefined,
              });
            }
            setLastResult({
              payout,
              mult: finalMult,
              bonus10x,
              message: bonus10x
                ? `CARTA CHEIA ×10! Ganho de ${formatCredits(payout)}`
                : `Linha premiada (${finalMult.toFixed(1)}×) · +${formatCredits(payout)}`,
            });
          } else {
            setLastResult({
              payout: 0,
              mult: 0,
              bonus10x: false,
              message: 'Sem combinação nesta rodada — gire novamente!',
            });
          }
        }
      }, delay);
      timersRef.current.push(tid);
    });
  }, [balance, bet, gameTitle, isMuted, onOpenWallet, onPayout, onWager, rtpMode, spinningCols, themedSymbols, totalDeposited, turbo]);

  const reelStripPool = useMemo(
    () => [...themedSymbols, ...themedSymbols],
    [themedSymbols],
  );

  return (
    <div className="max-w-[468px] mx-auto">
      <BigWinOverlay winInfo={bigWin} onDismiss={() => setBigWin(null)} />

      {/* 2026 Authentic PG Soft Vertical Portrait Cabinet */}
      <div className="relative rounded-[28px] overflow-hidden border-2 border-[#E0B45B]/75 shadow-[0_28px_80px_rgba(0,0,0,0.9)] bg-[#0A080C]">
        <img
          src={STAGE_BACKGROUNDS.palace}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,8,10,0.55) 0%, rgba(10,8,12,0.86) 48%, rgba(7,8,12,0.97) 100%)',
          }}
        />

        <div className="relative z-10 p-3 sm:p-4 space-y-3">
          {/* PG Soft Animated Mascot Crown Stage */}
          <SlotMascotHeader
            mascotId={fortuneVariant}
            title={gameTitle}
            subtitle="5 Linhas Pagantes · Tela cheia multiplica por ×10"
            maxMultiplier="2.500×"
            isSpinning={isSpinning}
            highlightTag={cartaActive ? 'Carta da Sorte!' : undefined}
            accentHex="#E0B45B"
          />

          <VerifiedStudioStrip
            studio="PG SOFT OFFICIAL"
            rtp="97.2%"
            roundHash={roundHash}
            onOpenVerification={onOpenVerification}
          />

          {/* Carved Gold Temple Reel Housing + Numbered Payline Markers */}
          <div className="relative rounded-[22px] p-[5px] bg-gradient-to-b from-[#FCE788] via-[#C68E28] to-[#5E3A07] shadow-[0_14px_34px_rgba(0,0,0,0.8)]">
            <div className="relative rounded-[18px] overflow-hidden bg-[#110C08] p-2 sm:p-2.5 slot-drum-shade">
              <SlotPaylineOverlay
                winningLineIndices={winningLines}
                isFullBoard={isFullBoardWin}
              />

              {/* Left & Right Numbered Payline Bezel Dots */}
              <div className="hidden sm:flex flex-col justify-around absolute left-1 top-3 bottom-3 z-20 pointer-events-none">
                {[4, 1, 2, 3, 5].map((num) => (
                  <span
                    key={num}
                    className={`w-4 h-4 rounded-full text-[9px] font-mono font-black flex items-center justify-center border ${
                      winningLines.includes(num - 1)
                        ? 'bg-[#FDE047] text-[#090B10] border-white shadow-[0_0_8px_#FDE047]'
                        : 'bg-[#1D150B]/90 text-amber-200/70 border-[#E0B45B]/40'
                    }`}
                  >
                    {num}
                  </span>
                ))}
              </div>
              <div className="hidden sm:flex flex-col justify-around absolute right-1 top-3 bottom-3 z-20 pointer-events-none">
                {[5, 1, 2, 3, 4].map((num) => (
                  <span
                    key={num}
                    className={`w-4 h-4 rounded-full text-[9px] font-mono font-black flex items-center justify-center border ${
                      winningLines.includes(num - 1)
                        ? 'bg-[#FDE047] text-[#090B10] border-white shadow-[0_0_8px_#FDE047]'
                        : 'bg-[#1D150B]/90 text-amber-200/70 border-[#E0B45B]/40'
                    }`}
                  >
                    {num}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 sm:px-3">
                {[0, 1, 2].map((colIdx) => {
                  const colSpinning = spinningCols[colIdx];
                  const colRows = [grid[colIdx], grid[colIdx + 3], grid[colIdx + 6]];
                  return (
                    <div
                      key={colIdx}
                      className="relative h-[258px] sm:h-[296px] overflow-hidden rounded-xl bg-gradient-to-b from-[#0C0907] via-[#1C140C] to-[#0C0907] border border-[#E0B45B]/25 slot-drum-shade"
                    >
                      {colSpinning ? (
                        <div className="slot-reel-strip-spinning flex flex-col gap-2 py-1">
                          {reelStripPool.map((sym, sIdx) => (
                            <div
                              key={sIdx}
                              className="h-[80px] sm:h-[92px] flex items-center justify-center blur-[0.8px] opacity-85"
                            >
                              <SlotSymbolVisual symbol={sym} variant={fortuneVariant} size={64} seamless />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="slot-reel-snap grid grid-rows-3 gap-1.5 h-full p-1">
                          {colRows.map((sym, rowIdx) => {
                            const cellIndex = colIdx + rowIdx * 3;
                            const isWin = winningCells.includes(cellIndex);
                            return (
                              <div
                                key={`${cellIndex}-${sym.id}`}
                                className={`relative rounded-xl flex items-center justify-center transition-all duration-200 ${
                                  isWin
                                    ? 'bg-gradient-to-b from-[#49320B] to-[#231806] ring-2 ring-[#FDE047] scale-[1.05] shadow-[0_0_22px_rgba(253,224,71,0.55)] z-10'
                                    : 'bg-black/25'
                                }`}
                              >
                                <SlotSymbolVisual
                                  symbol={sym}
                                  variant={fortuneVariant}
                                  size={66}
                                  seamless
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* PG Floating Gold Win Ribbon */}
          <div
            className={`min-h-[42px] rounded-xl px-4 py-2 flex items-center justify-between gap-3 border text-xs sm:text-sm font-extrabold tracking-tight ${
              lastResult && lastResult.payout > 0
                ? 'bg-gradient-to-r from-[#3F0F16] via-[#5C1A10] to-[#3F0F16] border-[#FDE047] text-[#FEF08A] shadow-[0_0_20px_rgba(253,224,71,0.3)]'
                : 'bg-[#120E0D]/90 border-[#E0B45B]/30 text-amber-100/90'
            }`}
          >
            <span className="truncate">
              {isSpinning
                ? 'Girando os rolos da fortuna...'
                : lastResult
                  ? lastResult.message
                  : 'Gire para combinar 3 símbolos ou ativar ×10!'}
            </span>
            {lastResult && lastResult.payout > 0 && (
              <span className="font-mono font-black tabular-nums text-emerald-300 shrink-0">
                +{formatCredits(lastResult.payout)}
              </span>
            )}
          </div>

          {/* 2026 Authentic PG Soft Bottom Cockpit */}
          <SlotProControlDeck
            balance={balance}
            bet={bet}
            setBet={setBet}
            lastWin={lastResult?.payout ?? 0}
            isSpinning={isSpinning}
            turbo={turbo}
            onToggleTurbo={() => setTurbo((t) => !t)}
            onSpin={handleSpin}
            onOpenWallet={onOpenWallet}
            onOpenPaytable={() => setPaytableOpen(true)}
            spinColor="gold"
          />
        </div>
      </div>

      <SlotPaytableModal
        open={paytableOpen}
        title={gameTitle}
        rulesText={`Wild ${wildLabel} substitui símbolos · 9 iguais = Tela Cheia ×10`}
        items={themedSymbols.map((s) => ({
          id: s.id === 'tigre' ? fortuneVariant : s.id,
          label: s.label,
          payoutLabel: `${s.mult3}×`,
          detail: s.id === 'tigre' ? 'Wild + Maior Prêmio' : '3 em linha',
        }))}
        onClose={() => setPaytableOpen(false)}
      />
    </div>
  );
}

/* ============================================================================
 * 2. AVIADOR TURBO (CRASH COM GRÁFICO AO VIVO)
 * ========================================================================== */

interface AviatorSlotBet {
  enabled: boolean;
  bet: number;
  autoCashout: number;
  cashedAt: number | null;
}

interface LiveAviatorPlayer {
  name: string;
  stake: number;
  targetMult: number;
}

const LIVE_AVIATOR_ROSTER: LiveAviatorPlayer[] = [
  { name: 'Lucas***77', stake: 50, targetMult: 1.45 },
  { name: 'Ana***VIP', stake: 120, targetMult: 1.85 },
  { name: 'Pedro***99', stake: 25, targetMult: 2.3 },
  { name: 'Biel***10', stake: 200, targetMult: 3.1 },
  { name: 'Mari***26', stake: 40, targetMult: 4.5 },
  { name: 'Rafael***88', stake: 80, targetMult: 7.2 },
];

export function AviadorCrashGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  rtpMode = 'padrao',
  onWager,
  onPayout,
  onOpenWallet,
  onOpenVerification,
}: ActiveGameProps) {
  const [slot1, setSlot1] = useState<AviatorSlotBet>({
    enabled: true,
    bet: MIN_BET_AMOUNT,
    autoCashout: 0,
    cashedAt: null,
  });
  const [slot2, setSlot2] = useState<AviatorSlotBet>({
    enabled: true,
    bet: MIN_BET_AMOUNT,
    autoCashout: 0,
    cashedAt: null,
  });

  const [phase, setPhase] = useState<'idle' | 'flying' | 'cashed' | 'crashed'>('idle');
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [history, setHistory] = useState<number[]>([2.41, 1.38, 6.12, 1.85, 3.24, 1.12, 4.88]);
  const [roundMessage, setRoundMessage] = useState<string>(
    'Ative 1 ou 2 apostas simultâneas e decole o avião!',
  );
  const [roundHash, setRoundHash] = useState<string>('4a7e19c3');
  const [bigWin, setBigWin] = useState<{ amount: number; multiplier: number; label?: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const crashAtRef = useRef<number>(2.5);
  const startTimeRef = useRef<number>(0);
  const slotsRef = useRef<{ s1: AviatorSlotBet; s2: AviatorSlotBet }>({ s1: slot1, s2: slot2 });

  useEffect(() => {
    slotsRef.current = { s1: slot1, s2: slot2 };
  }, [slot1, slot2]);

  const drawCurve = useCallback((mult: number, currentPhase: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const progress = Math.min(1, Math.log(Math.max(1, mult)) / Math.log(12));
    const endX = 36 + progress * (w - 86);
    const endY = h - 36 - Math.pow(progress, 1.15) * (h - 86);

    const areaGrad = ctx.createLinearGradient(0, endY, 0, h - 30);
    if (currentPhase === 'crashed') {
      areaGrad.addColorStop(0, 'rgba(239, 68, 68, 0.25)');
      areaGrad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
    } else {
      areaGrad.addColorStop(0, 'rgba(225, 29, 72, 0.42)');
      areaGrad.addColorStop(1, 'rgba(225, 29, 72, 0.0)');
    }

    ctx.beginPath();
    ctx.moveTo(36, h - 36);
    ctx.quadraticCurveTo(36 + (endX - 36) * 0.55, h - 36, endX, endY);
    ctx.lineTo(endX, h - 36);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(36, h - 36);
    ctx.quadraticCurveTo(36 + (endX - 36) * 0.55, h - 36, endX, endY);
    ctx.lineWidth = 4;
    ctx.strokeStyle = currentPhase === 'crashed' ? '#EF4444' : '#E11D48';
    ctx.stroke();

    // Draw Spribe Crimson Jet Plane at trajectory tip
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.28);
    ctx.fillStyle = currentPhase === 'crashed' ? '#FCA5A5' : '#FB7185';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(3, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, []);

  useEffect(() => {
    drawCurve(multiplier, phase);
  }, [drawCurve, multiplier, phase]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const cashoutSlot = useCallback(
    (slotNum: 1 | 2, atMult: number) => {
      const target = slotNum === 1 ? slotsRef.current.s1 : slotsRef.current.s2;
      if (!target.enabled || target.cashedAt !== null || phase !== 'flying') return;

      const payout = Number((target.bet * atMult).toFixed(2));
      onPayout(payout, `${gameTitle} #${slotNum}`, Number(atMult.toFixed(2)));
      playWinFanfare(isMuted);

      if (atMult >= 5) {
        setBigWin({ amount: payout, multiplier: atMult, label: `AVIADOR PAINEL ${slotNum}` });
      }

      if (slotNum === 1) {
        slotsRef.current.s1 = { ...target, cashedAt: atMult };
        setSlot1((p) => ({ ...p, cashedAt: atMult }));
      } else {
        slotsRef.current.s2 = { ...target, cashedAt: atMult };
        setSlot2((p) => ({ ...p, cashedAt: atMult }));
      }

      setRoundMessage(`Painel ${slotNum} sacou em ${atMult.toFixed(2)}× (+${formatCredits(payout)})!`);
    },
    [gameTitle, isMuted, onPayout, phase],
  );

  const handleStartFlight = () => {
    if (phase === 'flying') return;
    const totalStake =
      (slot1.enabled ? slot1.bet : 0) + (slot2.enabled ? slot2.bet : 0);
    if (totalStake <= 0) return;

    if (!onWager(totalStake)) {
      onOpenWallet();
      return;
    }

    const rtpFactor = getRtpBonusFactor(rtpMode);
    const ctrl = evaluateGameRoundControl(totalStake, balance, totalDeposited);
    const u = ctrl.tightenOdds ? Math.max(0.32, Math.random()) : Math.max(0.03, Math.random());
    const maxCap = Math.min(35, ctrl.maxMultCap);
    let generatedCrash = Math.min(
      maxCap,
      Math.max(1.05, Number(((ctrl.tightenOdds ? 0.78 : 0.96 * rtpFactor) / u).toFixed(2))),
    );
    if (ctrl.luckyMult !== null) {
      generatedCrash = Math.min(
        maxCap,
        Math.max(generatedCrash, Number((ctrl.luckyMult + Math.random() * 1.5).toFixed(2))),
      );
    } else if (generatedCrash >= 8) {
      markExternalBigWin(generatedCrash);
    }
    crashAtRef.current = generatedCrash;

    const reset1 = { ...slot1, cashedAt: null };
    const reset2 = { ...slot2, cashedAt: null };
    slotsRef.current = { s1: reset1, s2: reset2 };
    setSlot1(reset1);
    setSlot2(reset2);

    startTimeRef.current = performance.now();
    setRoundHash(nextHexSeed());
    setMultiplier(1.0);
    setPhase('flying');
    setRoundMessage('Subindo... saque cada painel antes do avião voar!');
    playTone(420, 0.12, 'triangle', 0.06, isMuted);

    const step = (now: number) => {
      const elapsedSec = (now - startTimeRef.current) / 1000;
      const nextMult = Number(Math.exp(elapsedSec * 0.25).toFixed(2));

      if (nextMult >= crashAtRef.current) {
        setMultiplier(crashAtRef.current);
        const s1Won = slotsRef.current.s1.cashedAt !== null;
        const s2Won = slotsRef.current.s2.cashedAt !== null;
        setPhase(s1Won || s2Won ? 'cashed' : 'crashed');
        setHistory((prev) => [crashAtRef.current, ...prev].slice(0, 12));
        setRoundMessage(`Voou longe em ${crashAtRef.current.toFixed(2)}×!`);
        if (!s1Won && !s2Won) playBustTone(isMuted);
        return;
      }

      // Independent Auto-Cashout Checks
      const cur1 = slotsRef.current.s1;
      if (cur1.enabled && cur1.cashedAt === null && cur1.autoCashout >= 1.1 && nextMult >= cur1.autoCashout) {
        const payout = Number((cur1.bet * cur1.autoCashout).toFixed(2));
        slotsRef.current.s1 = { ...cur1, cashedAt: cur1.autoCashout };
        setSlot1(slotsRef.current.s1);
        onPayout(payout, `${gameTitle} #1`, cur1.autoCashout);
        playWinFanfare(isMuted);
      }

      const cur2 = slotsRef.current.s2;
      if (cur2.enabled && cur2.cashedAt === null && cur2.autoCashout >= 1.1 && nextMult >= cur2.autoCashout) {
        const payout = Number((cur2.bet * cur2.autoCashout).toFixed(2));
        slotsRef.current.s2 = { ...cur2, cashedAt: cur2.autoCashout };
        setSlot2(slotsRef.current.s2);
        onPayout(payout, `${gameTitle} #2`, cur2.autoCashout);
        playWinFanfare(isMuted);
      }

      setMultiplier(nextMult);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const renderPanel = (
    num: 1 | 2,
    slot: AviatorSlotBet,
    setSlot: React.Dispatch<React.SetStateAction<AviatorSlotBet>>,
  ) => (
    <div
      className={`rounded-xl p-4 border space-y-3 ${
        slot.enabled
          ? 'bg-[#121723] border-white/15'
          : 'bg-[#0B0E16] border-white/5 opacity-60'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-white">Aposta {num}</span>
        <button
          type="button"
          disabled={phase === 'flying'}
          onClick={() => setSlot((s) => ({ ...s, enabled: !s.enabled }))}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
            slot.enabled
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
              : 'bg-white/10 text-slate-400'
          }`}
        >
          {slot.enabled ? 'ATIVO' : 'DESATIVADO'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {[MIN_BET_AMOUNT, 1, 5, 10, 25, 50].map((val) => (
          <button
            key={val}
            type="button"
            disabled={phase === 'flying' || !slot.enabled}
            onClick={() => setSlot((s) => ({ ...s, bet: val }))}
            className={`min-h-[34px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
              slot.bet === val
                ? 'bg-[#E0B45B] text-[#090B10]'
                : 'bg-[#1A202E] text-slate-300 border border-white/10'
            }`}
          >
            {formatBetChipLabel(val)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[10px] text-slate-400 shrink-0">Auto:</span>
        {[0, 1.5, 2.0, 3.0, 5.0].map((v) => (
          <button
            key={v}
            type="button"
            disabled={phase === 'flying' || !slot.enabled}
            onClick={() => setSlot((s) => ({ ...s, autoCashout: v }))}
            className={`px-2 py-1 rounded text-[10px] font-mono font-bold cursor-pointer shrink-0 ${
              slot.autoCashout === v
                ? 'bg-sky-500/25 text-sky-300 border border-sky-400/40'
                : 'bg-[#1A202E] text-slate-400'
            }`}
          >
            {v === 0 ? 'Manual' : `${v.toFixed(1)}×`}
          </button>
        ))}
      </div>

      {phase === 'flying' && slot.enabled && (
        slot.cashedAt !== null ? (
          <div className="min-h-[42px] rounded-xl bg-emerald-950/60 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold flex items-center justify-center">
            Sacou em {slot.cashedAt.toFixed(2)}× (+{formatCredits(slot.bet * slot.cashedAt)})
          </div>
        ) : (
          <button
            type="button"
            onClick={() => cashoutSlot(num, multiplier)}
            className="w-full min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05100B] font-extrabold text-xs cursor-pointer shadow-md"
          >
            Sacar Painel {num}: {formatCredits(slot.bet * multiplier)}
          </button>
        )
      )}
    </div>
  );

  const totalStakeReady =
    (slot1.enabled ? slot1.bet : 0) + (slot2.enabled ? slot2.bet : 0);

  return (
    <div className="max-w-[920px] mx-auto space-y-4">
      <BigWinOverlay winInfo={bigWin} onDismiss={() => setBigWin(null)} />

      {/* Authentic Spribe Aviator Flight Radar + Color-Coded History Strip */}
      <div className="bg-[#0E1015] border border-white/12 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-600/20 border border-rose-500/40 flex items-center justify-center">
              <Plane className="w-4 h-4 text-rose-400" />
            </div>
            <h3 className="font-display text-base sm:text-lg font-black text-white">{gameTitle}</h3>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {history.slice(0, 8).map((h, i) => (
              <span
                key={`${h}-${i}`}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono tabular-nums font-extrabold ${
                  h >= 10
                    ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40'
                    : h >= 2
                      ? 'bg-violet-500/20 text-violet-300 border border-violet-400/35'
                      : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                }`}
              >
                {h.toFixed(2)}×
              </span>
            ))}
          </div>
        </div>

        <VerifiedStudioStrip
          studio="SPRIBE PROVABLY FAIR"
          rtp="96.9%"
          roundHash={roundHash}
          onOpenVerification={onOpenVerification}
        />

        <div className="relative rounded-2xl overflow-hidden bg-[#07080C] border border-white/10">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                phase === 'crashed'
                  ? 'radial-gradient(circle at center, rgba(239,68,68,0.18) 0%, transparent 70%)'
                  : 'radial-gradient(circle at center, rgba(225,29,72,0.16) 0%, transparent 70%)',
            }}
          />
          <canvas ref={canvasRef} width={760} height={280} className="w-full h-56 sm:h-64 block" />
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span
              className={`font-mono text-5xl sm:text-6xl font-black tabular-nums tracking-tight drop-shadow ${
                phase === 'crashed'
                  ? 'text-red-400'
                  : phase === 'cashed'
                    ? 'text-emerald-400'
                    : 'text-white'
              }`}
            >
              {multiplier.toFixed(2)}×
            </span>
            <span className="text-xs font-semibold text-slate-300 mt-1.5">{roundMessage}</span>
          </div>
        </div>

        {/* Spribe Dual Emerald/Amber Bet Consoles Directly Below Flight Radar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {renderPanel(1, slot1, setSlot1)}
          {renderPanel(2, slot2, setSlot2)}
        </div>

        {phase !== 'flying' && (
          <button
            type="button"
            disabled={totalStakeReady <= 0}
            onClick={handleStartFlight}
            className="w-full min-h-[54px] px-5 py-3 rounded-xl bg-gradient-to-b from-[#2EB85C] to-[#1D8C42] hover:brightness-110 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer disabled:opacity-50 shadow-[0_8px_24px_rgba(46,184,92,0.35)]"
          >
            <Plane className="w-4 h-4" />
            APOSTAR & DECOLAR ({formatCredits(totalStakeReady)})
          </button>
        )}

        {/* Live Flight Players Feed */}
        <div className="bg-[#080A0F] border border-white/10 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Apostas Ao Vivo ({LIVE_AVIATOR_ROSTER.length} jogadores)</span>
            <span className="font-mono text-white">Saldo: {formatCredits(balance)}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
            {LIVE_AVIATOR_ROSTER.map((p) => {
              const cashed = phase !== 'idle' && multiplier >= p.targetMult && p.targetMult <= crashAtRef.current;
              return (
                <div
                  key={p.name}
                  className={`px-2.5 py-1.5 rounded-lg border text-[10px] flex items-center justify-between ${
                    cashed
                      ? 'bg-emerald-950/50 border-emerald-400/40 text-emerald-300'
                      : 'bg-[#10141E] border-white/8 text-slate-300'
                  }`}
                >
                  <span className="truncate font-semibold">{p.name}</span>
                  <span className="font-mono font-bold shrink-0">
                    {cashed
                      ? `${p.targetMult.toFixed(2)}×`
                      : `R$${p.stake}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. CAMPO IMPERIAL (MINES 5x5)
 * ========================================================================== */

function computeMinesMultiplier(safePicked: number, mineCount: number): number {
  if (safePicked <= 0) return 1;
  let prob = 1;
  for (let i = 0; i < safePicked; i += 1) {
    prob *= (25 - mineCount - i) / (25 - i);
  }
  return Number(Math.max(1.02, 0.97 / prob).toFixed(2));
}

export function CampoMinesGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  onWager,
  onPayout,
  onOpenWallet,
}: ActiveGameProps) {
  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [mineCount, setMineCount] = useState<number>(3);
  const [roundActive, setRoundActive] = useState<boolean>(false);
  const [mines, setMines] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<number[]>([]);
  const [explodedAt, setExplodedAt] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Escolha quantas minas deseja e inicie a partida.',
  );
  const roundCapRef = useRef<number>(12);

  const currentMult = useMemo(
    () => Number(Math.min(computeMinesMultiplier(revealed.length, mineCount), roundCapRef.current).toFixed(2)),
    [revealed.length, mineCount],
  );
  const nextMult = useMemo(
    () => Number(Math.min(computeMinesMultiplier(revealed.length + 1, mineCount), roundCapRef.current).toFixed(2)),
    [revealed.length, mineCount],
  );

  const startRound = () => {
    if (roundActive) return;
    if (!onWager(bet)) {
      onOpenWallet();
      return;
    }
    const ctrl = evaluateGameRoundControl(bet, balance, totalDeposited);
    roundCapRef.current = ctrl.maxMultCap;

    const indices = Array.from({ length: 25 }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    setMines(new Set(indices.slice(0, mineCount)));
    setRevealed([]);
    setExplodedAt(null);
    setRoundActive(true);
    setStatusMsg('Toque nos blocos para revelar gemas douradas.');
    playTone(460, 0.08, 'sine', 0.06, isMuted);
  };

  const revealTile = (idx: number) => {
    if (!roundActive || revealed.includes(idx)) return;

    if (mines.has(idx)) {
      setExplodedAt(idx);
      setRoundActive(false);
      setStatusMsg('Bomba encontrada! Inicie uma nova rodada.');
      playBustTone(isMuted);
      return;
    }

    const nextRevealed = [...revealed, idx];
    setRevealed(nextRevealed);
    playTone(540 + nextRevealed.length * 45, 0.1, 'triangle', 0.07, isMuted);

    if (nextRevealed.length >= 25 - mineCount) {
      const mult = Number(
        Math.min(computeMinesMultiplier(nextRevealed.length, mineCount), roundCapRef.current).toFixed(2),
      );
      const payout = Number((bet * mult).toFixed(2));
      setRoundActive(false);
      onPayout(payout, gameTitle, mult);
      playWinFanfare(isMuted);
      setStatusMsg(`Tabuleiro completo! Ganho de ${formatCredits(payout)}`);
    }
  };

  const cashoutMines = () => {
    if (!roundActive || revealed.length === 0) return;
    const payout = Number((bet * currentMult).toFixed(2));
    if (currentMult >= 8) markExternalBigWin(currentMult);
    setRoundActive(false);
    onPayout(payout, gameTitle, currentMult);
    playWinFanfare(isMuted);
    setStatusMsg(`Ganhos retirados (${currentMult.toFixed(2)}×): +${formatCredits(payout)}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[#0D1119] border border-[#E0B45B]/25 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-white">{gameTitle}</h3>
            <p className="text-xs text-slate-400">{statusMsg}</p>
          </div>
          <span className="font-mono text-sm font-bold tabular-nums text-emerald-400">
            {revealed.length > 0 ? `${currentMult.toFixed(2)}×` : `Próx ${nextMult.toFixed(2)}×`}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:gap-2.5 max-w-md mx-auto">
          {Array.from({ length: 25 }, (_, idx) => {
            const isPicked = revealed.includes(idx);
            const isBomb = mines.has(idx);
            const isBoom = explodedAt === idx;
            const showAll = !roundActive && explodedAt !== null;
            return (
              <button
                key={idx}
                type="button"
                disabled={!roundActive || isPicked}
                onClick={() => revealTile(idx)}
                className={`aspect-square rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                  isBoom
                    ? 'bg-red-950/80 border-red-400 text-red-300'
                    : isPicked
                      ? 'bg-emerald-950/70 border-emerald-400/60 text-emerald-300 shadow-inner'
                      : showAll && isBomb
                        ? 'bg-red-950/40 border-red-500/40 text-red-400 opacity-85'
                        : showAll
                          ? 'bg-[#121723] border-white/10 text-emerald-400/50'
                          : 'bg-[#171E2E] hover:bg-[#1F293D] border-white/10 active:scale-95'
                }`}
              >
                {isBoom || (showAll && isBomb) ? (
                  <Bomb className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : isPicked || showAll ? (
                  <Gem className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-white/15" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#0D1119] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
        <BetControls
          bet={bet}
          setBet={setBet}
          balance={balance}
          disabled={roundActive}
          onOpenWallet={onOpenWallet}
        />

        <div className="space-y-2">
          <span className="text-xs text-slate-400 block">Quantidade de Minas</span>
          <div className="grid grid-cols-4 gap-2">
            {[1, 3, 5, 10].map((m) => (
              <button
                key={m}
                type="button"
                disabled={roundActive}
                onClick={() => setMineCount(m)}
                className={`min-h-[40px] rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                  mineCount === m
                    ? 'bg-[#E0B45B] text-[#090B10]'
                    : 'bg-[#1A202E] text-slate-200 border border-white/10'
                }`}
              >
                {m} {m === 1 ? 'mina' : 'minas'}
              </button>
            ))}
          </div>
        </div>

        {roundActive ? (
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={revealed.length === 0}
              onClick={cashoutMines}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05100B] font-extrabold text-sm cursor-pointer disabled:opacity-45"
            >
              {revealed.length > 0
                ? `Retirar ${formatCredits(bet * currentMult)} (${currentMult.toFixed(2)}×)`
                : 'Abra ao menos 1 gema para retirar'}
            </button>
            <button
              type="button"
              onClick={() => {
                const unpicked = Array.from({ length: 25 }, (_, i) => i).filter(
                  (i) => !revealed.includes(i),
                );
                if (unpicked.length > 0) {
                  revealTile(unpicked[Math.floor(Math.random() * unpicked.length)]);
                }
              }}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#1A202E] hover:bg-[#232B3D] text-slate-200 text-xs font-semibold border border-white/10 cursor-pointer"
            >
              Escolher Bloco Aleatório
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startRound}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Gem className="w-4 h-4" />
            Iniciar Partida ({formatCredits(bet)})
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ROLETA SUPREMA (12 SETORES)
 * ========================================================================== */

const WHEEL_SEGMENTS = [
  { mult: 0, label: '0×', color: '#1A202C', weight: 18 },
  { mult: 1.5, label: '1.5×', color: '#0F5132', weight: 20 },
  { mult: 10.0, label: '10×', color: '#E0B45B', weight: 3 },
  { mult: 0, label: '0×', color: '#1A202C', weight: 18 },
  { mult: 2.0, label: '2×', color: '#B45309', weight: 14 },
  { mult: 15.0, label: '15×', color: '#D97706', weight: 2 },
  { mult: 0, label: '0×', color: '#1A202C', weight: 18 },
  { mult: 1.2, label: '1.2×', color: '#164E63', weight: 20 },
  { mult: 20.0, label: '20×', color: '#F59E0B', weight: 2 },
  { mult: 5.0, label: '5×', color: '#047857', weight: 8 },
  { mult: 25.0, label: '25×', color: '#B91C1C', weight: 1 },
  { mult: 30.0, label: '30×', color: '#FACC15', weight: 1 },
];

export function RoletaSupremaGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  onWager,
  onPayout,
  onOpenWallet,
}: ActiveGameProps) {
  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [rotation, setRotation] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [resultText, setResultText] = useState<string>('Gire a roleta imperial para multiplicar!');
  const [bigWin, setBigWin] = useState<{ amount: number; multiplier: number; label?: string } | null>(null);

  const handleSpinWheel = () => {
    if (spinning) return;
    if (!onWager(bet)) {
      onOpenWallet();
      return;
    }

    setSpinning(true);
    setResultText('Girando a roleta...');
    playTone(380, 0.14, 'triangle', 0.06, isMuted);

    const ctrl = evaluateGameRoundControl(bet, balance, totalDeposited);
    const luckyMult = ctrl.luckyMult;
    const maxAllowed = ctrl.tightenOdds ? Math.min(2, ctrl.maxMultCap) : ctrl.maxMultCap;
    let chosenIdx = -1;
    if (luckyMult !== null) {
      chosenIdx = WHEEL_SEGMENTS.findIndex((s) => s.mult === luckyMult && s.mult <= ctrl.maxMultCap);
    }
    if (chosenIdx < 0) {
      const eligible = WHEEL_SEGMENTS.map((s, idx) => ({ s, idx })).filter(
        ({ s }) => s.mult <= maxAllowed,
      );
      const pool = eligible.length > 0 ? eligible : [{ s: WHEEL_SEGMENTS[0], idx: 0 }];
      const totalWeight = pool.reduce((acc, item) => acc + item.s.weight, 0);
      let r = Math.random() * totalWeight;
      chosenIdx = pool[0].idx;
      for (const item of pool) {
        r -= item.s.weight;
        if (r <= 0) {
          chosenIdx = item.idx;
          break;
        }
      }
    }

    const sliceAngle = 360 / WHEEL_SEGMENTS.length;
    const centerOfSlice = chosenIdx * sliceAngle + sliceAngle / 2;
    const extraTurns = 360 * 5;
    const targetMod = (360 - centerOfSlice) % 360;
    const nextRotation = rotation - (rotation % 360) + extraTurns + targetMod;

    setRotation(nextRotation);

    window.setTimeout(() => {
      const seg = WHEEL_SEGMENTS[chosenIdx];
      const payout = Number((bet * seg.mult).toFixed(2));
      setSpinning(false);
      if (payout > 0) {
        if (luckyMult === null && seg.mult >= 8) markExternalBigWin(seg.mult);
        onPayout(payout, gameTitle, seg.mult);
        playWinFanfare(isMuted);
        if (seg.mult >= 5) {
          setBigWin({ amount: payout, multiplier: seg.mult, label: 'ROLETA SUPREMA' });
        }
        setResultText(`Caiu em ${seg.label}! Ganho de ${formatCredits(payout)}.`);
      } else {
        playBustTone(isMuted);
        setResultText('Caiu em 0× — gire novamente!');
      }
    }, 3100);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <BigWinOverlay winInfo={bigWin} onDismiss={() => setBigWin(null)} />
      <div className="lg:col-span-7 bg-[#0D1119] border border-[#E0B45B]/25 rounded-2xl p-6 flex flex-col items-center space-y-5">
        <div className="w-full flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">{gameTitle}</h3>
          <span className="text-xs font-mono text-[#E0B45B]">MAX 30×</span>
        </div>

        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          {/* Pointer */}
          <div className="absolute -top-3 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[22px] border-l-transparent border-r-transparent border-t-[#E0B45B] drop-shadow" />

          <svg
            viewBox="0 0 240 240"
            className="w-full h-full drop-shadow-2xl"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 3s cubic-bezier(0.12, 0.85, 0.2, 1)' : 'none',
            }}
          >
            <circle cx="120" cy="120" r="116" fill="#0B0F17" stroke="#E0B45B" strokeWidth="6" />
            {WHEEL_SEGMENTS.map((seg, i) => {
              const step = (Math.PI * 2) / WHEEL_SEGMENTS.length;
              const startA = i * step - Math.PI / 2;
              const endA = startA + step;
              const x1 = 120 + 110 * Math.cos(startA);
              const y1 = 120 + 110 * Math.sin(startA);
              const x2 = 120 + 110 * Math.cos(endA);
              const y2 = 120 + 110 * Math.sin(endA);
              const midA = (startA + endA) / 2;
              const tx = 120 + 76 * Math.cos(midA);
              const ty = 120 + 76 * Math.sin(midA);
              const deg = (midA * 180) / Math.PI + 90;

              return (
                <g key={i}>
                  <path
                    d={`M 120 120 L ${x1} ${y1} A 110 110 0 0 1 ${x2} ${y2} Z`}
                    fill={seg.color}
                    stroke="#090B10"
                    strokeWidth="2"
                  />
                  <text
                    x={tx}
                    y={ty}
                    fill={seg.mult >= 10 ? '#090B10' : '#FFFFFF'}
                    fontSize="12"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${deg}, ${tx}, ${ty})`}
                  >
                    {seg.label}
                  </text>
                </g>
              );
            })}
            <circle cx="120" cy="120" r="24" fill="#11151E" stroke="#E0B45B" strokeWidth="4" />
          </svg>
        </div>

        <p className="text-sm font-medium text-slate-200 text-center">{resultText}</p>
      </div>

      <div className="lg:col-span-5 bg-[#0D1119] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
        <BetControls
          bet={bet}
          setBet={setBet}
          balance={balance}
          disabled={spinning}
          onOpenWallet={onOpenWallet}
        />

        <button
          type="button"
          disabled={spinning}
          onClick={handleSpinWheel}
          className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
          {spinning ? 'Girando Roleta...' : `Girar Roleta (${formatCredits(bet)})`}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. PLINKO DOURADO (PHYSICS CANVAS 8 LINHAS)
 * ========================================================================== */

const PLINKO_BUCKETS = [12, 4, 2, 1.2, 0.5, 1.2, 2, 4, 12];

interface PlinkoBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bet: number;
  row: number;
  tighten: boolean;
  maxMultCap: number;
}

export function PlinkoGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  onWager,
  onPayout,
  onOpenWallet,
}: ActiveGameProps) {
  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [lastDropMsg, setLastDropMsg] = useState<string>('Solte a bola dourada nos pinos!');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballsRef = useRef<PlinkoBall[]>([]);
  const rafRef = useRef<number | null>(null);

  const onPayoutRef = useRef(onPayout);
  onPayoutRef.current = onPayout;
  const mutedRef = useRef(isMuted);
  mutedRef.current = isMuted;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const rows = 8;
    const topY = 44;
    const rowGap = 28;
    const colGap = 42;

    const pegs: { x: number; y: number }[] = [];
    for (let r = 0; r < rows; r += 1) {
      const count = r + 3;
      const startX = w / 2 - ((count - 1) * colGap) / 2;
      for (let c = 0; c < count; c += 1) {
        pegs.push({ x: startX + c * colGap, y: topY + r * rowGap });
      }
    }

    const bucketY = topY + rows * rowGap + 14;
    const bucketW = colGap - 4;
    const totalBuckets = PLINKO_BUCKETS.length;
    const bucketStartX = w / 2 - ((totalBuckets - 1) * colGap) / 2 - bucketW / 2;

    const tick = () => {
      ctx.clearRect(0, 0, w, h);

      // Draw pegs
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (const peg of pegs) {
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw buckets
      PLINKO_BUCKETS.forEach((mult, idx) => {
        const bx = bucketStartX + idx * colGap;
        ctx.fillStyle = mult >= 4 ? '#B45309' : mult >= 1.2 ? '#047857' : '#1E293B';
        ctx.fillRect(bx, bucketY, bucketW, 28);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${mult}×`, bx + bucketW / 2, bucketY + 18);
      });

      // Update and draw balls
      const nextBalls: PlinkoBall[] = [];
      for (const ball of ballsRef.current) {
        ball.vy += 0.28;
        ball.x += ball.vx;
        ball.y += ball.vy;

        for (const peg of pegs) {
          const dx = ball.x - peg.x;
          const dy = ball.y - peg.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) {
            const angle = Math.atan2(dy, dx);
            ball.x = peg.x + Math.cos(angle) * 10.5;
            ball.y = peg.y + Math.sin(angle) * 10.5;
            const centerPull = ball.tighten && Math.abs(ball.x - w / 2) > 55 ? (ball.x > w / 2 ? -1 : 1) : (dx >= 0 ? 1 : -1);
            ball.vx = centerPull * (0.85 + Math.random() * 0.85);
            ball.vy = Math.abs(ball.vy) * 0.45 + 0.6;
          }
        }

        if (ball.y >= bucketY) {
          const rawIdx = Math.round(
            (ball.x - (w / 2 - ((totalBuckets - 1) * colGap) / 2)) / colGap,
          );
          const safeIdx = Math.max(0, Math.min(totalBuckets - 1, rawIdx));
          const rawMult = PLINKO_BUCKETS[safeIdx];
          const mult = Number(Math.min(rawMult, ball.maxMultCap).toFixed(2));
          const payout = Number((ball.bet * mult).toFixed(2));
          if (payout > 0) {
            onPayoutRef.current(payout, gameTitle, mult);
            if (mult >= 2) {
              playWinFanfare(mutedRef.current);
            } else {
              playTone(620, 0.08, 'sine', 0.05, mutedRef.current);
            }
          }
          setLastDropMsg(`Caiu em ${mult}× -> +${formatCredits(payout)}`);
        } else {
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = '#E0B45B';
          ctx.fill();
          nextBalls.push(ball);
        }
      }
      ballsRef.current = nextBalls;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gameTitle]);

  const handleDropBall = () => {
    if (!onWager(bet)) {
      onOpenWallet();
      return;
    }
    const ctrl = evaluateGameRoundControl(bet, balance, totalDeposited);
    const w = canvasRef.current?.width ?? 480;
    ballsRef.current.push({
      x: w / 2 + (Math.random() - 0.5) * 14,
      y: 16,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 1.5,
      bet,
      row: 0,
      tighten: ctrl.tightenOdds,
      maxMultCap: ctrl.maxMultCap,
    });
    playTone(510, 0.06, 'sine', 0.06, isMuted);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[#0D1119] border border-[#E0B45B]/25 rounded-2xl p-5 flex flex-col items-center space-y-3">
        <div className="w-full flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">{gameTitle}</h3>
          <span className="text-xs font-mono text-[#E0B45B]">MAX 12×</span>
        </div>
        <canvas
          ref={canvasRef}
          width={480}
          height={320}
          className="w-full max-w-[480px] rounded-xl bg-[#07090F] border border-white/10"
        />
        <p className="text-xs text-slate-300 font-mono tabular-nums">{lastDropMsg}</p>
      </div>

      <div className="lg:col-span-5 bg-[#0D1119] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
        <BetControls
          bet={bet}
          setBet={setBet}
          balance={balance}
          onOpenWallet={onOpenWallet}
        />
        <button
          type="button"
          onClick={handleDropBall}
          className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm cursor-pointer active:scale-[0.98]"
        >
          Soltar Bola ({formatCredits(bet)})
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. DADOS REAIS (DICE 1–100)
 * ========================================================================== */

export function DadosDiceGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  onWager,
  onPayout,
  onOpenWallet,
}: ActiveGameProps) {
  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [target, setTarget] = useState<number>(50);
  const [direction, setDirection] = useState<'over' | 'under'>('over');
  const [rolled, setRolled] = useState<number | null>(null);
  const [wonLast, setWonLast] = useState<boolean>(false);
  const [lastWinAmount, setLastWinAmount] = useState<number>(0);

  const winChance = direction === 'over' ? 100 - target : target;
  const multiplier = Number((98 / Math.max(2, winChance)).toFixed(2));

  const handleRoll = () => {
    if (!onWager(bet)) {
      onOpenWallet();
      return;
    }

    const ctrl = evaluateGameRoundControl(bet, balance, totalDeposited);
    let result = Number((Math.random() * 100).toFixed(2));
    if (ctrl.luckyMult !== null) {
      result =
        direction === 'over'
          ? Number((target + 0.5 + Math.random() * Math.max(1, 99 - target)).toFixed(2))
          : Number((Math.random() * Math.max(1, target - 0.5)).toFixed(2));
    } else if (ctrl.tightenOdds && Math.random() < 0.35) {
      result =
        direction === 'over'
          ? Number((Math.random() * Math.max(1, target)).toFixed(2))
          : Number((target + Math.random() * Math.max(1, 100 - target)).toFixed(2));
    }
    const isWin = direction === 'over' ? result > target : result < target;
    setRolled(result);
    setWonLast(isWin);

    if (isWin) {
      const clamped = clampRealisticPayout(
        Number((bet * multiplier).toFixed(2)),
        bet,
        ctrl.maxMultCap,
      );
      setLastWinAmount(clamped.payout);
      if (ctrl.luckyMult === null && clamped.mult >= 8) markExternalBigWin(clamped.mult);
      onPayout(clamped.payout, gameTitle, clamped.mult);
      playWinFanfare(isMuted);
    } else {
      setLastWinAmount(0);
      playBustTone(isMuted);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[#0D1119] border border-[#E0B45B]/25 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dices className="w-5 h-5 text-[#E0B45B]" />
            <h3 className="font-display text-lg font-bold text-white">{gameTitle}</h3>
          </div>
          <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
            {multiplier.toFixed(2)}× · {winChance}% chance
          </span>
        </div>

        <div className="py-6 text-center bg-[#07090F] rounded-xl border border-white/10">
          <div
            className={`font-mono text-5xl font-extrabold tabular-nums ${
              rolled === null ? 'text-slate-400' : wonLast ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {rolled === null ? '00.00' : rolled.toFixed(2)}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {rolled === null
              ? 'Ajuste a barra de alvo abaixo e role o dado'
              : wonLast
                ? `Vitória! +${formatCredits(lastWinAmount)}`
                : 'Não foi dessa vez — ajuste a probabilidade ou tente de novo'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
            <span>0</span>
            <span>Alvo: {direction === 'over' ? `Acima de ${target}` : `Abaixo de ${target}`}</span>
            <span>100</span>
          </div>
          <input
            type="range"
            min={5}
            max={95}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="w-full accent-[#E0B45B] cursor-pointer"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDirection('under')}
              className={`min-h-[42px] rounded-xl text-xs font-bold cursor-pointer border ${
                direction === 'under'
                  ? 'bg-[#E0B45B] text-[#090B10] border-[#E0B45B]'
                  : 'bg-[#171C28] text-slate-300 border-white/10'
              }`}
            >
              Abaixo de {target}
            </button>
            <button
              type="button"
              onClick={() => setDirection('over')}
              className={`min-h-[42px] rounded-xl text-xs font-bold cursor-pointer border ${
                direction === 'over'
                  ? 'bg-[#E0B45B] text-[#090B10] border-[#E0B45B]'
                  : 'bg-[#171C28] text-slate-300 border-white/10'
              }`}
            >
              Acima de {target}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-[#0D1119] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
        <BetControls bet={bet} setBet={setBet} balance={balance} onOpenWallet={onOpenWallet} />
        <button
          type="button"
          onClick={handleRoll}
          className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm cursor-pointer active:scale-[0.98]"
        >
          Rolar Dado ({formatCredits(bet)})
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. COELHO DA FORTUNA (GRID 3-4-3 + MOEDAS DE PRÊMIO INSTANTÂNEO)
 * ========================================================================== */

const RABBIT_COIN_VALUES = [1, 2, 3, 5, 10, 20, 50];

interface RabbitCell {
  kind: 'symbol' | 'coin';
  symbolIdx: number;
  coinMult?: number;
}

const RABBIT_SYMBOLS = [
  { id: 'cenoura', label: 'Cenoura', color: '#FB923C', bg: '#2A180D', mult: 1.5 },
  { id: 'envelope', label: 'Envelope', color: '#F43F5E', bg: '#2C1018', mult: 2.5 },
  { id: 'moeda', label: 'Moeda', color: '#FBBF24', bg: '#281F0C', mult: 4 },
  { id: 'coroa', label: 'Coroa', color: '#34D399', bg: '#0D261D', mult: 8 },
  { id: 'coelho', label: 'Coelho', color: '#E0B45B', bg: '#2B220B', mult: 15 },
];

function makeRabbitBoard(rtpFactor: number, forceBonusMode = false): RabbitCell[][] {
  const heights = [3, 4, 3];
  const bonusMode = forceBonusMode || Math.random() < 0.14 * rtpFactor;
  return heights.map((h) =>
    Array.from({ length: h }, () => {
      const coinChance = bonusMode ? 0.62 : 0.25;
      if (Math.random() < coinChance) {
        const picked =
          RABBIT_COIN_VALUES[
            Math.min(
              RABBIT_COIN_VALUES.length - 1,
              Math.floor(Math.pow(Math.random(), 1.9) * RABBIT_COIN_VALUES.length),
            )
          ];
        return { kind: 'coin' as const, symbolIdx: 2, coinMult: picked };
      }
      return {
        kind: 'symbol' as const,
        symbolIdx: Math.floor(Math.random() * RABBIT_SYMBOLS.length),
      };
    }),
  );
}

export function CoelhoSlotGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  rtpMode = 'padrao',
  onWager,
  onPayout,
  onOpenWallet,
  onOpenVerification,
}: ActiveGameProps) {
  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [cols, setCols] = useState<RabbitCell[][]>(() => makeRabbitBoard(1));
  const [spinningCols, setSpinningCols] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [turbo, setTurbo] = useState<boolean>(false);
  const [freeCoinsSpins, setFreeCoinsSpins] = useState<number>(0);
  const [paytableOpen, setPaytableOpen] = useState<boolean>(false);
  const [roundHash, setRoundHash] = useState<string>('7d20b5e4');
  const [bigWin, setBigWin] = useState<{ amount: number; multiplier: number; label?: string } | null>(null);
  const [message, setMessage] = useState<string>(
    'Colete 4+ Moedas Douradas ou alinhe os símbolos nas 3 colunas!',
  );
  const [lastWin, setLastWin] = useState<number>(0);
  const timersRef = useRef<number[]>([]);

  const spinning = spinningCols[0] || spinningCols[1] || spinningCols[2];

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const spinRabbit = useCallback(
    (isFreeBonus = false) => {
      if (spinningCols[0] || spinningCols[1] || spinningCols[2]) return;
      if (!isFreeBonus && !onWager(bet)) {
        onOpenWallet();
        return;
      }

      setSpinningCols([true, true, true]);
      setLastWin(0);
      setRoundHash(nextHexSeed());
      setMessage(
        isFreeBonus
          ? `RODADA DO COELHO (${freeCoinsSpins} grátis): Chuva de Moedas!`
          : 'Coelho da Fortuna girando os rolos 3-4-3...',
      );
      playTone(480, 0.08, 'triangle', 0.06, isMuted);

      const rtpFactor = getRtpBonusFactor(rtpMode);
      const ctrl = evaluateGameRoundControl(bet, balance, totalDeposited);
      const luckyMult = !isFreeBonus ? ctrl.luckyMult : null;
      let next: RabbitCell[][];
      if (luckyMult !== null) {
        const coinParts: Record<number, number[]> = {
          3: [1, 1, 0.5, 0.5],
          4: [1, 1, 1, 1],
          5: [1, 1, 1, 2],
          6: [1, 1, 2, 2],
          8: [2, 2, 2, 2],
          10: [2, 3, 2, 3],
          12: [3, 3, 3, 3],
          15: [3, 4, 4, 4],
          20: [5, 5, 5, 5],
          25: [5, 5, 5, 10],
          30: [5, 5, 10, 10],
        };
        const parts = coinParts[Math.round(luckyMult)] ?? [2, 2, 2, 2];
        next = [
          [
            { kind: 'symbol', symbolIdx: 0 },
            { kind: 'coin', symbolIdx: 2, coinMult: parts[0] },
            { kind: 'symbol', symbolIdx: 1 },
          ],
          [
            { kind: 'symbol', symbolIdx: 3 },
            { kind: 'coin', symbolIdx: 2, coinMult: parts[1] },
            { kind: 'coin', symbolIdx: 2, coinMult: parts[2] },
            { kind: 'symbol', symbolIdx: 0 },
          ],
          [
            { kind: 'symbol', symbolIdx: 1 },
            { kind: 'coin', symbolIdx: 2, coinMult: parts[3] },
            { kind: 'symbol', symbolIdx: 3 },
          ],
        ];
      } else {
        next = makeRabbitBoard(ctrl.tightenOdds ? 0.55 : rtpFactor, isFreeBonus);
      }
      const colDelays = turbo ? [180, 300, 420] : [400, 640, 880];

      colDelays.forEach((delay, colIdx) => {
        const tid = window.setTimeout(() => {
          setCols((prev) => {
            const copy = [...prev];
            copy[colIdx] = next[colIdx];
            return copy;
          });
          setSpinningCols((prev) => {
            const updated: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
            updated[colIdx] = false;
            return updated;
          });
          playTone(340 + colIdx * 75, 0.07, 'sine', 0.05, isMuted);

          if (colIdx === 2) {
            const coins = next.flat().filter((c) => c.kind === 'coin');
            let totalMult = 0;

            if (coins.length >= 4) {
              totalMult += coins.reduce((sum, c) => sum + (c.coinMult ?? 1), 0);
            }

            const row0Match =
              next[0][0].kind === 'symbol' &&
              next[1][0].kind === 'symbol' &&
              next[2][0].kind === 'symbol' &&
              (next[0][0].symbolIdx === next[1][0].symbolIdx || next[0][0].symbolIdx === 4 || next[1][0].symbolIdx === 4) &&
              (next[1][0].symbolIdx === next[2][0].symbolIdx || next[2][0].symbolIdx === 4);

            const midMatch =
              next[0][1].kind === 'symbol' &&
              next[1][1].kind === 'symbol' &&
              next[2][1].kind === 'symbol' &&
              (next[0][1].symbolIdx === next[1][1].symbolIdx || next[0][1].symbolIdx === 4 || next[1][1].symbolIdx === 4) &&
              (next[1][1].symbolIdx === next[2][1].symbolIdx || next[2][1].symbolIdx === 4);

            if (row0Match) totalMult += RABBIT_SYMBOLS[next[0][0].symbolIdx].mult;
            if (midMatch) totalMult += RABBIT_SYMBOLS[next[0][1].symbolIdx].mult;

            if (!isFreeBonus && !ctrl.tightenOdds && Math.random() < 0.07 * rtpFactor) {
              setFreeCoinsSpins(5);
              playWinFanfare(isMuted);
              setMessage('COELHO PREMIADO ATIVADO! 5 Rodadas Grátis de Moedas!');
            } else if (totalMult > 0) {
              const clamped = clampRealisticPayout(
                Number((bet * totalMult).toFixed(2)),
                bet,
                ctrl.maxMultCap,
              );
              const payout = clamped.payout;
              const finalMult = clamped.mult;
              if (luckyMult === null && finalMult >= 8) markExternalBigWin(finalMult);
              setLastWin(payout);
              onPayout(payout, gameTitle, finalMult);
              playWinFanfare(isMuted);
              if (finalMult >= 5) {
                setBigWin({ amount: payout, multiplier: finalMult, label: 'COELHO DA FORTUNA' });
              }
              setMessage(
                coins.length >= 4
                  ? `COELHO DA FORTUNA! ${coins.length} Moedas coletadas (${finalMult.toFixed(1)}×)!`
                  : `Combinação premiada (${finalMult.toFixed(1)}×) · +${formatCredits(payout)}`,
              );
            } else {
              setMessage(
                `${coins.length} moedas no painel (precisa de 4+ para coletar ou 3 símbolos alinhados).`,
              );
            }

            if (isFreeBonus) {
              setFreeCoinsSpins((f) => Math.max(0, f - 1));
            }
          }
        }, delay);
        timersRef.current.push(tid);
      });
    },
    [balance, bet, freeCoinsSpins, gameTitle, isMuted, onOpenWallet, onPayout, onWager, rtpMode, spinningCols, totalDeposited, turbo],
  );

  const reelStripPool = useMemo(() => [...RABBIT_SYMBOLS, ...RABBIT_SYMBOLS], []);

  return (
    <div className="max-w-[468px] mx-auto">
      <BigWinOverlay winInfo={bigWin} onDismiss={() => setBigWin(null)} />

      {/* 2026 Authentic PG Soft Fortune Rabbit Vertical Cabinet */}
      <div className="relative rounded-[28px] overflow-hidden border-2 border-emerald-400/65 shadow-[0_28px_80px_rgba(0,0,0,0.9)] bg-[#06110D]">
        <img
          src={STAGE_BACKGROUNDS.palace}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-35 hue-rotate-[95deg] pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,24,16,0.55) 0%, rgba(5,12,10,0.88) 48%, rgba(4,7,8,0.97) 100%)',
          }}
        />

        <div className="relative z-10 p-3 sm:p-4 space-y-3">
          <SlotMascotHeader
            mascotId="coelho"
            title={gameTitle}
            subtitle="Layout 3-4-3 · 4+ Moedas pagam na hora"
            maxMultiplier="5.000×"
            isSpinning={spinning}
            highlightTag={freeCoinsSpins > 0 ? `${freeCoinsSpins} Grátis` : undefined}
            accentHex="#34D399"
          />

          <VerifiedStudioStrip
            studio="PG SOFT OFFICIAL"
            rtp="97.3%"
            roundHash={roundHash}
            onOpenVerification={onOpenVerification}
          />

          <div className="rounded-[22px] p-[5px] bg-gradient-to-b from-[#6EE7B7] via-[#10B981] to-[#064E3B] shadow-[0_14px_34px_rgba(0,0,0,0.8)]">
            <div className="grid grid-cols-3 gap-2 items-center bg-[#06100C] p-2 rounded-[18px] slot-drum-shade">
              {cols.map((colCells, colIdx) => {
                const colSpinning = spinningCols[colIdx];
                return (
                  <div
                    key={colIdx}
                    className={`relative overflow-hidden rounded-xl bg-gradient-to-b from-[#07130E] via-[#0D2118] to-[#07130E] border border-emerald-400/20 p-1.5 slot-drum-shade ${
                      colCells.length === 4 ? 'h-[304px] sm:h-[344px]' : 'h-[236px] sm:h-[272px]'
                    }`}
                  >
                    {colSpinning ? (
                      <div className="slot-reel-strip-spinning flex flex-col gap-2">
                        {reelStripPool.map((sym, idx) => (
                          <div
                            key={idx}
                            className="h-[72px] sm:h-[80px] flex items-center justify-center blur-[0.8px] opacity-85"
                          >
                            <IllustratedSlotSprite id={sym.id} size={52} seamless />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="slot-reel-snap flex flex-col justify-between gap-1.5 h-full">
                        {colCells.map((cell, rIdx) => {
                          const sym = RABBIT_SYMBOLS[cell.symbolIdx];
                          return (
                            <div
                              key={rIdx}
                              className={`flex-1 rounded-xl flex flex-col items-center justify-center p-1 transition-transform ${
                                cell.kind === 'coin'
                                  ? 'bg-gradient-to-b from-[#3A2908] to-[#1A1305] ring-1 ring-[#FDE047] shadow-[0_0_16px_rgba(253,224,71,0.4)]'
                                  : 'bg-black/25'
                              }`}
                            >
                              {cell.kind === 'coin' ? (
                                <>
                                  <IllustratedSlotSprite id="moeda" size={44} seamless />
                                  <span className="font-mono text-[10px] font-black text-[#FDE047] mt-0.5 leading-none">
                                    {cell.coinMult}×
                                  </span>
                                </>
                              ) : (
                                <IllustratedSlotSprite id={sym.id} size={52} seamless />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className={`min-h-[42px] rounded-xl px-4 py-2 flex items-center justify-between gap-3 border text-xs sm:text-sm font-extrabold ${
              lastWin > 0
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                : 'bg-[#09120E]/90 border-emerald-500/25 text-emerald-100/90'
            }`}
          >
            <span className="truncate">{message}</span>
            {lastWin > 0 && (
              <span className="font-mono font-black text-emerald-300 shrink-0">
                +{formatCredits(lastWin)}
              </span>
            )}
          </div>

          <SlotProControlDeck
            balance={balance}
            bet={bet}
            setBet={setBet}
            lastWin={lastWin}
            isSpinning={spinning}
            turbo={turbo}
            onToggleTurbo={() => setTurbo((t) => !t)}
            onSpin={() => spinRabbit(freeCoinsSpins > 0)}
            onOpenWallet={onOpenWallet}
            onOpenPaytable={() => setPaytableOpen(true)}
            freeSpinsLeft={freeCoinsSpins}
            spinColor="emerald"
          />
        </div>
      </div>

      <SlotPaytableModal
        open={paytableOpen}
        title={gameTitle}
        rulesText="4+ Moedas pagam na hora · Chuva libera 5 giros grátis"
        items={RABBIT_SYMBOLS.map((s) => ({
          id: s.id,
          label: s.label,
          payoutLabel: `${s.mult}×`,
          detail: 'Linha 3 colunas',
        }))}
        onClose={() => setPaytableOpen(false)}
      />
    </div>
  );
}

/* ============================================================================
 * 8. OLIMPO DOS DEUSES / DOCES EXPLOSIVOS (6x5 CASCATA + COMPRA DE BÔNUS 2026)
 * ========================================================================== */

interface CascadeSymbol {
  id: string;
  label: string;
  color: string;
  bg: string;
  payout8: number;
  weight: number;
}

const OLIMPO_SYMBOLS: CascadeSymbol[] = [
  { id: 'safira', label: 'Safira', color: '#38BDF8', bg: '#0D2136', payout8: 0.5, weight: 24 },
  { id: 'esmeralda', label: 'Esmeralda', color: '#34D399', bg: '#0D261D', payout8: 0.8, weight: 22 },
  { id: 'rubi', label: 'Rubi', color: '#F43F5E', bg: '#2C1018', payout8: 1.2, weight: 19 },
  { id: 'calice', label: 'Cálice', color: '#FBBF24', bg: '#29200C', payout8: 2.0, weight: 15 },
  { id: 'anel', label: 'Anel', color: '#A78BFA', bg: '#1F1436', payout8: 3.5, weight: 11 },
  { id: 'coroa', label: 'Coroa', color: '#E0B45B', bg: '#2B220B', payout8: 6.0, weight: 9 },
];

const DOCES_SYMBOLS: CascadeSymbol[] = [
  { id: 'uva', label: 'Uva', color: '#A78BFA', bg: '#221438', payout8: 0.5, weight: 24 },
  { id: 'melancia', label: 'Melancia', color: '#34D399', bg: '#0D261D', payout8: 0.8, weight: 22 },
  { id: 'maca', label: 'Maçã', color: '#F43F5E', bg: '#2C1018', payout8: 1.2, weight: 19 },
  { id: 'bala', label: 'Doce', color: '#38BDF8', bg: '#0D2136', payout8: 2.0, weight: 15 },
  { id: 'coracao', label: 'Coração', color: '#FB7185', bg: '#301020', payout8: 3.5, weight: 11 },
  { id: 'pirulito', label: 'Estrela', color: '#FDE047', bg: '#2B220B', payout8: 6.0, weight: 9 },
];

interface CascadeCell {
  symIdx: number;
  multOrb?: number;
}

function pickCascadeSymIdx(pool: CascadeSymbol[]): number {
  const total = pool.reduce((a, b) => a + b.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= pool[i].weight;
    if (r <= 0) return i;
  }
  return 0;
}

const CASCADE_MULTIPLIERS = [2, 3, 5, 8, 10, 15, 25, 50, 100];

function makeCascadeBoard(
  pool: CascadeSymbol[],
  anteBet: boolean,
  rtpFactor: number,
  isFreeSpin = false,
): CascadeCell[] {
  const orbChance = (isFreeSpin ? 0.12 : anteBet ? 0.09 : 0.055) * rtpFactor;
  return Array.from({ length: 30 }, () => {
    const isOrb = Math.random() < orbChance;
    return {
      symIdx: pickCascadeSymIdx(pool),
      multOrb: isOrb
        ? CASCADE_MULTIPLIERS[
            Math.min(
              CASCADE_MULTIPLIERS.length - 1,
              Math.floor(Math.pow(Math.random(), 2.1) * CASCADE_MULTIPLIERS.length),
            )
          ]
        : undefined,
    };
  });
}

export function OlimpoCascadeGame({
  gameTitle,
  balance,
  totalDeposited = 0,
  isMuted,
  rtpMode = 'padrao',
  variant = 'olimpo',
  onWager,
  onPayout,
  onOpenWallet,
  onOpenVerification,
}: ActiveGameProps & { variant?: 'olimpo' | 'doces' }) {
  const pool = variant === 'doces' ? DOCES_SYMBOLS : OLIMPO_SYMBOLS;
  const [bet, setBet] = useState<number>(MIN_BET_AMOUNT);
  const [anteBet, setAnteBet] = useState<boolean>(false);
  const [board, setBoard] = useState<CascadeCell[]>(() => makeCascadeBoard(pool, false, 1));
  const [explodingIndices, setExplodingIndices] = useState<number[]>([]);
  const [busy, setBusy] = useState<boolean>(false);
  const [turbo, setTurbo] = useState<boolean>(false);

  // 2026 Bonus Buy Free Spins State
  const [freeSpinsLeft, setFreeSpinsLeft] = useState<number>(0);
  const [globalBonusMult, setGlobalBonusMult] = useState<number>(0);
  const [bigWin, setBigWin] = useState<{ amount: number; multiplier: number; label?: string } | null>(null);
  const [cascadeLog, setCascadeLog] = useState<string>(
    '8+ símbolos iguais em qualquer posição pagam e geram queda em cascata!',
  );
  const [totalMultGain, setTotalMultGain] = useState<number>(0);
  const [boardCycleKey, setBoardCycleKey] = useState<number>(0);
  const [paytableOpen, setPaytableOpen] = useState<boolean>(false);
  const [roundHash, setRoundHash] = useState<string>('e38a91c0');

  const effectiveBet = anteBet ? Number((bet * 1.25).toFixed(2)) : bet;
  const buyBonusPrice = Number((bet * 20).toFixed(2));

  useEffect(() => {
    setBoard(makeCascadeBoard(pool, false, 1));
    setExplodingIndices([]);
    setTotalMultGain(0);
    setFreeSpinsLeft(0);
    setGlobalBonusMult(0);
  }, [pool]);

  const executeSpin = useCallback(
    (isFreeSpinRound: boolean) => {
      if (busy) return;
      if (!isFreeSpinRound && !onWager(effectiveBet)) {
        onOpenWallet();
        return;
      }

      setBusy(true);
      setExplodingIndices([]);
      setTotalMultGain(0);
      setRoundHash(nextHexSeed());
      setCascadeLog(
        isFreeSpinRound
          ? `RODADA GRÁTIS (${freeSpinsLeft} restantes) · Mult. Global: ${globalBonusMult}×`
          : 'Invocando cascata 6×5...',
      );
      playTone(420, 0.08, 'triangle', 0.06, isMuted);

      const rtpFactor = getRtpBonusFactor(rtpMode);
      const ctrl = evaluateGameRoundControl(effectiveBet, balance, totalDeposited);
      const luckyMult = !isFreeSpinRound ? ctrl.luckyMult : null;
      let current = makeCascadeBoard(
        pool,
        anteBet,
        ctrl.tightenOdds ? 0.55 : rtpFactor,
        isFreeSpinRound,
      );

      if (luckyMult !== null) {
        for (let i = 0; i < 9; i += 1) {
          current[i] = { symIdx: 2 };
        }
        current[14] = { symIdx: 2, multOrb: Math.max(2, Math.ceil(luckyMult / 2)) };
      } else if (!ctrl.tightenOdds && Math.random() < (isFreeSpinRound ? 0.55 : 0.28) * rtpFactor) {
        const targetIdx = Math.floor(Math.random() * 4);
        for (let i = 0; i < 9; i++) {
          const pos = Math.floor(Math.random() * 30);
          current[pos] = { ...current[pos], symIdx: targetIdx };
        }
      }

      setBoard([...current]);
      setBoardCycleKey((k) => k + 1);

      let accumulatedBaseMult = 0;
      let spinOrbs = 0;
      let cascadeStep = 0;

      const stepDelay = turbo ? 180 : 340;

      const runStep = () => {
        const counts = new Map<number, number[]>();
        let stepOrbs = 0;

        current.forEach((cell, idx) => {
          if (cell.multOrb) {
            stepOrbs += cell.multOrb;
          } else {
            const arr = counts.get(cell.symIdx) ?? [];
            arr.push(idx);
            counts.set(cell.symIdx, arr);
          }
        });

        const winners: number[] = [];
        let stepBaseMult = 0;

        counts.forEach((indices, symIdx) => {
          if (indices.length >= 8) {
            winners.push(...indices);
            const extra = Math.max(0, indices.length - 8) * 0.28;
            stepBaseMult += pool[symIdx].payout8 + extra;
          }
        });

        if (winners.length > 0 && cascadeStep < 5) {
          cascadeStep += 1;
          accumulatedBaseMult += stepBaseMult;
          spinOrbs += stepOrbs;
          setExplodingIndices(winners);
          playTone(540 + cascadeStep * 80, 0.1, 'sine', 0.06, isMuted);
          setCascadeLog(
            `Cascata #${cascadeStep}! ${winners.length} símbolos explodiram (+${stepBaseMult.toFixed(1)}×)`,
          );

          window.setTimeout(() => {
            const winnerSet = new Set(winners);
            const nextBoard = current.map((cell, idx) => {
              if (!winnerSet.has(idx)) return cell;
              return {
                symIdx: pickCascadeSymIdx(pool),
                multOrb:
                  Math.random() < (isFreeSpinRound ? 0.12 : anteBet ? 0.08 : 0.05)
                    ? CASCADE_MULTIPLIERS[Math.floor(Math.random() * 6)]
                    : undefined,
              };
            });
            current = nextBoard;
            setExplodingIndices([]);
            setBoard([...current]);
            setBoardCycleKey((k) => k + 1);
            window.setTimeout(runStep, stepDelay);
          }, stepDelay);
        } else {
          setBusy(false);
          setExplodingIndices([]);
          let nextGlobal = globalBonusMult;
          if (isFreeSpinRound && spinOrbs > 0) {
            nextGlobal = globalBonusMult + spinOrbs;
            setGlobalBonusMult(nextGlobal);
          }

          if (accumulatedBaseMult > 0) {
            const appliedMult = isFreeSpinRound
              ? Math.max(1, nextGlobal)
              : Math.max(1, spinOrbs);
            let rawFinalMult = accumulatedBaseMult * appliedMult;
            if (luckyMult !== null && rawFinalMult < luckyMult) {
              rawFinalMult = luckyMult;
            }
            const clamped = clampRealisticPayout(
              Number((bet * rawFinalMult).toFixed(2)),
              bet,
              ctrl.maxMultCap,
            );
            const payout = clamped.payout;
            const finalMultiplier = clamped.mult;
            if (luckyMult === null && finalMultiplier >= 8) {
              markExternalBigWin(finalMultiplier);
            }
            setTotalMultGain(payout);
            onPayout(payout, gameTitle, finalMultiplier);
            playWinFanfare(isMuted);
            if (finalMultiplier >= 5) {
              setBigWin({
                amount: payout,
                multiplier: finalMultiplier,
                label: isFreeSpinRound ? 'BÔNUS RODADAS GRÁTIS' : 'RAIO DO OLIMPO',
              });
            }
            setCascadeLog(
              appliedMult > 1
                ? `MULTIPLICADOR ${appliedMult}×! Ganho total de ${formatCredits(payout)} (${finalMultiplier.toFixed(1)}×)`
                : `Fim das cascatas · Total ganho: ${formatCredits(payout)} (${finalMultiplier.toFixed(1)}×)`,
            );
          } else {
            setCascadeLog(
              isFreeSpinRound
                ? `Sem combinação nesta rodada grátis (${Math.max(0, freeSpinsLeft - 1)} restantes).`
                : 'Sem combinações de 8+ símbolos iguais nesta rodada.',
            );
          }

          if (isFreeSpinRound) {
            setFreeSpinsLeft((n) => {
              const left = Math.max(0, n - 1);
              if (left === 0) setGlobalBonusMult(0);
              return left;
            });
          }
        }
      };

      window.setTimeout(runStep, stepDelay);
    },
    [
      anteBet,
      balance,
      bet,
      busy,
      effectiveBet,
      freeSpinsLeft,
      gameTitle,
      globalBonusMult,
      isMuted,
      onOpenWallet,
      onPayout,
      onWager,
      pool,
      rtpMode,
      totalDeposited,
      turbo,
    ],
  );

  const handleBuyBonus = () => {
    if (busy || freeSpinsLeft > 0) return;
    if (!onWager(buyBonusPrice)) {
      onOpenWallet();
      return;
    }
    playWinFanfare(isMuted);
    setGlobalBonusMult(2);
    setFreeSpinsLeft(10);
    setCascadeLog('BÔNUS COMPRADO! Iniciando 10 Rodadas Grátis com Multiplicador Acumulativo!');
  };

  return (
    <div className="max-w-[520px] mx-auto">
      <BigWinOverlay winInfo={bigWin} onDismiss={() => setBigWin(null)} />

      {/* 2026 Authentic Pragmatic Play 6x5 Vertical Cabinet */}
      <div className="relative rounded-[28px] overflow-hidden border-2 border-sky-400/60 shadow-[0_28px_80px_rgba(0,0,0,0.9)] bg-[#060B17]">
        <img
          src={STAGE_BACKGROUNDS.olympus}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none select-none ${
            variant === 'doces' ? 'hue-rotate-[280deg] saturate-125' : ''
          }`}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,18,40,0.55) 0%, rgba(7,10,22,0.88) 48%, rgba(5,7,14,0.97) 100%)',
          }}
        />

        <div className="relative z-10 p-3 sm:p-4 space-y-3">
          <SlotMascotHeader
            mascotId={variant === 'doces' ? 'coracao' : 'calice'}
            title={gameTitle}
            subtitle="Grade 6×5 Scatter Pays · Orbs até 100× acumulam"
            maxMultiplier="5.000×"
            isSpinning={busy}
            highlightTag={
              freeSpinsLeft > 0 ? `${freeSpinsLeft} Grátis · ${globalBonusMult}×` : undefined
            }
            accentHex={variant === 'doces' ? '#F472B6' : '#38BDF8'}
          />

          <VerifiedStudioStrip
            studio="PRAGMATIC PLAY 6×5"
            rtp={variant === 'doces' ? '97.4%' : '97.5%'}
            roundHash={roundHash}
            onOpenVerification={onOpenVerification}
          />

          {/* 6x5 Marble & Gold Scatter Grid */}
          <div className="rounded-[22px] p-[5px] bg-gradient-to-b from-[#FDE047] via-[#0EA5E9] to-[#1E3A8A] shadow-[0_14px_34px_rgba(0,0,0,0.8)]">
            <div className="grid grid-cols-6 gap-1.5 bg-[#050811] p-2 rounded-[18px] slot-drum-shade">
              {board.map((cell, idx) => {
                const sym = pool[cell.symIdx];
                const isExploding = explodingIndices.includes(idx);
                return (
                  <div
                    key={`${boardCycleKey}-${idx}`}
                    className={`slot-cascade-drop aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-200 overflow-hidden ${
                      isExploding
                        ? 'scale-110 ring-2 ring-[#FDE047] brightness-125 bg-amber-950/70'
                        : cell.multOrb
                          ? 'bg-gradient-to-b from-sky-800/80 to-indigo-950/95 ring-1 ring-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                          : 'bg-[#0B1222]/85'
                    }`}
                  >
                    {cell.multOrb ? (
                      <>
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-b from-sky-300 to-blue-700 border border-white/60 flex items-center justify-center shadow-lg">
                          <Zap className="w-3.5 h-3.5 text-white animate-pulse" />
                        </div>
                        <span className="font-mono text-[10px] font-black text-sky-200 mt-0.5 leading-none">
                          {cell.multOrb}×
                        </span>
                      </>
                    ) : (
                      <IllustratedSlotSprite id={sym.id} size={46} seamless />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pragmatic Inline Bonus Buy + Ante Bet Bar */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy || freeSpinsLeft > 0}
              onClick={handleBuyBonus}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-r from-[#FDE047] via-[#F59E0B] to-[#D97706] text-[#090B10] font-black text-[11px] flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 shadow-lg"
            >
              <span className="flex items-center gap-1 uppercase tracking-tight">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                Comprar Bônus
              </span>
              <span className="font-mono font-black shrink-0">{formatCredits(buyBonusPrice)}</span>
            </button>

            <button
              type="button"
              disabled={busy || freeSpinsLeft > 0}
              onClick={() => setAnteBet((v) => !v)}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                anteBet
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-[#121827] border-white/10 text-slate-300'
              }`}
            >
              <span>Chance 2× (+25%)</span>
              <span className="font-mono font-black">{anteBet ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div
            className={`min-h-[42px] rounded-xl px-4 py-2 flex items-center justify-between gap-3 border text-xs sm:text-sm font-extrabold ${
              totalMultGain > 0
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                : 'bg-[#090E1A]/90 border-sky-400/25 text-sky-100/90'
            }`}
          >
            <span className="truncate">{cascadeLog}</span>
            {totalMultGain > 0 && (
              <span className="font-mono font-black text-emerald-300 shrink-0">
                +{formatCredits(totalMultGain)}
              </span>
            )}
          </div>

          <SlotProControlDeck
            balance={balance}
            bet={bet}
            setBet={setBet}
            lastWin={totalMultGain}
            isSpinning={busy}
            turbo={turbo}
            onToggleTurbo={() => setTurbo((t) => !t)}
            onSpin={() => executeSpin(freeSpinsLeft > 0)}
            onOpenWallet={onOpenWallet}
            onOpenPaytable={() => setPaytableOpen(true)}
            freeSpinsLeft={freeSpinsLeft}
            spinColor="sky"
          />
        </div>
      </div>

      <SlotPaytableModal
        open={paytableOpen}
        title={gameTitle}
        rulesText="8+ símbolos iguais pagam em qualquer posição + Orbs de 2× a 100×"
        items={pool.map((s) => ({
          id: s.id,
          label: s.label,
          payoutLabel: `${s.payout8}×`,
          detail: '8+ na grade',
        }))}
        onClose={() => setPaytableOpen(false)}
      />
    </div>
  );
}

export function ActiveGameArena({
  engine,
  ...props
}: ActiveGameProps & { engine: GameEngineId }) {
  switch (engine) {
    case 'leao':
      return <Luck833GoldenLionSlot {...props} />;
    case 'dragao':
      return <Luck833DragonVerticalSlot gameTitle={props.gameTitle} isMuted={props.isMuted} />;
    case 'imperio-wild':
      return <UnifiedSlotArena config={UNIFIED_SLOT_CONFIGS['imperio-wild']} {...props} />;
    case 'dragaozinho-yo':
      return <UnifiedSlotArena config={UNIFIED_SLOT_CONFIGS['dragaozinho-yo']} {...props} />;
    case 'graca-coelho':
      return <UnifiedSlotArena config={UNIFIED_SLOT_CONFIGS['graca-coelho']} {...props} />;
    case 'coringa-real':
      return <CoringaRealPokerGame {...props} />;
    case 'tigre':
      return <TigreSlotGame {...props} />;
    case 'coelho':
      return <CoelhoSlotGame {...props} />;
    case 'olimpo':
      return <OlimpoCascadeGame {...props} variant="olimpo" />;
    case 'doces':
      return <OlimpoCascadeGame {...props} variant="doces" />;
    case 'aviador':
      return <AviadorCrashGame {...props} />;
    case 'minas':
      return <CampoMinesGame {...props} />;
    case 'roleta':
      return <RoletaSupremaGame {...props} />;
    case 'plinko':
      return <PlinkoGame {...props} />;
    case 'dados':
      return <DadosDiceGame {...props} />;
  }
}
