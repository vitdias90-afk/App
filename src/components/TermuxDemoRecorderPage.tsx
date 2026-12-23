import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Mic,
  Play,
  RotateCcw,
  Smartphone,
  Terminal,
} from 'lucide-react';

interface TermuxEvent {
  at: number; // 0..1 within terminal phase (0..0.80)
  type: 'cmd' | 'out' | 'ok' | 'gold' | 'muted' | 'blank';
  text: string;
  keyFlash?: string; // highlights a Termux extra key briefly
}

const TERMUX_EVENTS: TermuxEvent[] = [
  { at: 0.01, type: 'muted', text: 'Welcome to Termux · Linux ARM64 no celular' },
  { at: 0.03, type: 'cmd', text: 'termux-setup-storage', keyFlash: 'CTRL' },
  { at: 0.065, type: 'ok', text: '[OK] Acesso às pastas do Android liberado' },
  { at: 0.09, type: 'cmd', text: 'pkg update -y && pkg install -y git nodejs-lts', keyFlash: '→' },
  { at: 0.135, type: 'out', text: 'Baixando git (2.47) · nodejs-lts (22.x) ...' },
  { at: 0.175, type: 'ok', text: '[OK] Ferramentas instaladas em segundos' },
  { at: 0.20, type: 'blank', text: '' },
  { at: 0.215, type: 'cmd', text: 'node -v && npm -v && git --version', keyFlash: 'TAB' },
  { at: 0.255, type: 'gold', text: 'v22.14.0  ·  npm 10.9.2  ·  git 2.47.1' },
  { at: 0.285, type: 'out', text: 'Motor JavaScript + controle de versão ativos' },
  { at: 0.315, type: 'blank', text: '' },
  { at: 0.33, type: 'cmd', text: 'ls -la ~/projetos/', keyFlash: '/' },
  { at: 0.365, type: 'out', text: 'drwxr-xr-x  site-vendas/    (React + Vite)' },
  { at: 0.39, type: 'out', text: 'drwxr-xr-x  painel-admin/   (Login + Banco)' },
  { at: 0.415, type: 'out', text: 'drwxr-xr-x  app-android/    (Capacitor APK)' },
  { at: 0.445, type: 'blank', text: '' },
  { at: 0.46, type: 'cmd', text: 'cat ~/projetos/site-vendas/package.json | head -n 6', keyFlash: '↓' },
  { at: 0.505, type: 'gold', text: '"name": "projeto-cliente", "type": "module"' },
  { at: 0.53, type: 'out', text: '"scripts": { "dev": "vite", "build": "vite build" }' },
  { at: 0.56, type: 'blank', text: '' },
  { at: 0.575, type: 'cmd', text: 'git status', keyFlash: 'CTRL' },
  { at: 0.61, type: 'out', text: 'On branch main · working tree clean' },
  { at: 0.635, type: 'cmd', text: 'npx cap --version', keyFlash: '-' },
  { at: 0.67, type: 'ok', text: 'Capacitor CLI pronto para gerar APK e .AAB' },
  { at: 0.70, type: 'blank', text: '' },
  { at: 0.715, type: 'cmd', text: 'echo "Tudo pronto só copiando e colando!"', keyFlash: 'END' },
  { at: 0.755, type: 'gold', text: 'Tudo pronto só copiando e colando!' },
];

const EXTRA_KEYS_ROW1 = ['ESC', '/', '-', 'HOME', '↑', 'END', 'PGUP'];
const EXTRA_KEYS_ROW2 = ['TAB', 'CTRL', 'ALT', '←', '↓', '→', 'PGDN'];

const NARRATION_LINES = [
  {
    time: '00–09s',
    text: 'O que nenhum desenvolvedor te conta é o que realmente acontece dentro dessa tela preta: o Termux transforma o seu celular em um ambiente Linux de verdade, igual ao de um computador profissional.',
  },
  {
    time: '09–20s',
    text: 'Com poucos comandos você instala os programas certos: o Node.js, que é o motor por trás de sites modernos em JavaScript, e o Git, que salva e envia cada atualização com segurança para a nuvem.',
  },
  {
    time: '20–30s',
    text: 'E não para em site: com o Capacitor no mesmo terminal, você prepara o projeto para virar aplicativo Android real — prontinho para gerar APK de teste ou arquivo oficial da Play Store.',
  },
  {
    time: '30–40s',
    text: 'Parece coisa de outro mundo, né? Mas na prática você não precisa decorar nada: é só copiar e colar os comandos na ordem certa. Eu organizo e ensino tudo do jeito mais rápido e prático que existe.',
  },
  {
    time: '40–48s',
    text: 'Depois de fazer projetos reais assim para clientes, resolvi abrir o passo a passo completo. Se você quer aprender a desenvolver até aplicativos pelo celular, comenta LOJA aqui embaixo!',
  },
];

type Mode = 'idle' | 'countdown' | 'playing' | 'done';
type Pacing = '38s' | '52s';
type Stage = 'termux' | 'outro';

export function TermuxDemoRecorderPage() {
  const [pacing, setPacing] = useState<Pacing>('52s');
  const [mode, setMode] = useState<Mode>('idle');
  const [countdown, setCountdown] = useState(3);
  const [progress, setProgress] = useState(0); // 0..1
  const [manualStage, setManualStage] = useState<Stage>('termux');
  const [controlsVisible, setControlsVisible] = useState(true);
  const [copiedScript, setCopiedScript] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const totalDurationMs = pacing === '38s' ? 38000 : 52000;

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.title = 'Simulação Termux no Celular — Código Zero';
  }, []);

  useEffect(() => {
    if (mode !== 'countdown') return;
    if (countdown <= 0) {
      setMode('playing');
      setProgress(0);
      startRef.current = performance.now();
      return;
    }
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [mode, countdown]);

  useEffect(() => {
    if (mode !== 'playing') return;
    const tick = (now: number) => {
      const next = (now - startRef.current) / totalDurationMs;
      if (next >= 1) {
        setProgress(1);
        setMode('done');
        setControlsVisible(true);
        return;
      }
      setProgress(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [mode, totalDurationMs]);

  const isAutomated = mode === 'playing' || mode === 'done';
  const activeStage: Stage = isAutomated ? (progress < 0.8 ? 'termux' : 'outro') : manualStage;

  // Visible lines + smooth typing effect on the active command line
  const visibleEvents = useMemo(() => {
    if (!isAutomated) {
      return TERMUX_EVENTS.slice(0, 16).map((ev) => ({ ...ev, displayed: ev.text, typing: false }));
    }
    return TERMUX_EVENTS.filter((ev) => progress >= ev.at).map((ev, idx, arr) => {
      if (ev.type === 'cmd' && idx === arr.length - 1) {
        const span = 0.032;
        const frac = Math.max(0, Math.min(1, (progress - ev.at) / span));
        const chars = Math.max(1, Math.floor(ev.text.length * frac));
        return { ...ev, displayed: ev.text.slice(0, chars), typing: frac < 1 };
      }
      return { ...ev, displayed: ev.text, typing: false };
    });
  }, [isAutomated, progress]);

  // Active flashed key on Termux extra-keys toolbar
  const activeKey = useMemo(() => {
    if (mode !== 'playing' || activeStage !== 'termux') return null;
    for (let i = TERMUX_EVENTS.length - 1; i >= 0; i -= 1) {
      const ev = TERMUX_EVENTS[i];
      if (ev.keyFlash && progress >= ev.at && progress < ev.at + 0.025) {
        return ev.keyFlash;
      }
    }
    return null;
  }, [mode, activeStage, progress]);

  // Keep terminal auto-scrolled to the newest typed line
  useEffect(() => {
    if (scrollRef.current && activeStage === 'termux') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visibleEvents.length, activeStage]);

  const startRecording = () => {
    setControlsVisible(false);
    setProgress(0);
    setCountdown(3);
    setMode('countdown');
  };

  const resetRecording = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setMode('idle');
    setProgress(0);
    setCountdown(3);
    setManualStage('termux');
    setControlsVisible(true);
  };

  const jumpTo = (stage: Stage) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setMode('idle');
    setManualStage(stage);
    setProgress(stage === 'termux' ? 0.5 : 0.96);
  };

  return (
    <div
      className="min-h-screen w-full bg-[#090A0D] text-[#F5F4F0] flex flex-col items-center justify-center sm:py-6"
      style={{ fontFamily: 'var(--font-mentoria-sans)' }}
    >
      {/* Top toolbar outside 9:16 recording canvas */}
      {controlsVisible && (
        <div className="w-full max-w-[420px] px-4 py-3 flex items-center justify-between gap-2">
          <a
            href="/mentoria"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A8B5] hover:text-[#D8B45A] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </a>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#D8B45A] font-medium whitespace-nowrap shrink-0">
            <Smartphone className="w-3.5 h-3.5" />
            Termux real 9:16
          </div>
        </div>
      )}

      {/* 9:16 Recording Frame */}
      <div
        onClick={() => {
          if (mode === 'playing' || mode === 'countdown') {
            setControlsVisible((v) => !v);
          }
        }}
        className="relative w-full h-screen sm:h-[712px] sm:w-[400px] bg-[#0A0B0D] sm:rounded-[18px] overflow-hidden sm:border sm:border-[#2A2F3B] flex flex-col select-none shadow-2xl"
      >
        {/* STAGE 1: REALISTIC TERMUX TERMINAL */}
        {activeStage === 'termux' && (
          <div className="h-full w-full flex flex-col bg-[#08090B]">
            {/* Subtle session top bar */}
            <div className="shrink-0 bg-[#12141A] border-b border-[#222632] px-3.5 pt-3 pb-2 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="inline-flex items-center gap-1.5 text-[#D8B45A]">
                  <Terminal className="w-3.5 h-3.5" />
                  termux · ~ (session 1)
                </span>
                <span className="text-[#8B93A7] tabular-nums">01/02</span>
              </div>
              <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D8B45A] transition-[width] duration-75"
                  style={{ width: `${isAutomated ? Math.min(100, (progress / 0.8) * 100) : 45}%` }}
                />
              </div>
            </div>

            {/* Compact topic header strip */}
            <div className="shrink-0 px-4 pt-3.5 pb-2 border-b border-[#191D26] bg-[#0B0D11]">
              <p className="text-[10.5px] font-medium text-[#D8B45A] tracking-[0.04em]">
                @segredodosdev · Por dentro do celular
              </p>
              <p
                className="text-[19px] font-semibold text-white leading-tight mt-0.5"
                style={{ fontFamily: 'var(--font-mentoria-display)' }}
              >
                Como funcionam os programas no Termux
              </p>
            </div>

            {/* Scrollable authentic terminal output */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-3.5 py-3 font-mono text-[11.5px] leading-[1.55] space-y-1.5"
            >
              {visibleEvents.map((ev, idx) => {
                if (ev.type === 'blank') {
                  return <div key={idx} className="h-2" />;
                }
                const color =
                  ev.type === 'cmd'
                    ? 'text-[#F5F4F0]'
                    : ev.type === 'ok'
                      ? 'text-[#4ADE80]'
                      : ev.type === 'gold'
                        ? 'text-[#E5C978] font-medium'
                        : ev.type === 'muted'
                          ? 'text-[#7C8496]'
                          : 'text-[#B4BAC9]';

                return (
                  <div key={idx} className={`${color} break-words`}>
                    {ev.type === 'cmd' && (
                      <span className="text-[#4ADE80] mr-1.5 select-none">~ $</span>
                    )}
                    <span>{ev.displayed}</span>
                    {ev.typing && (
                      <span className="inline-block w-[7px] h-[13px] ml-0.5 bg-[#D8B45A] align-middle" />
                    )}
                  </div>
                );
              })}

              {mode === 'playing' && !visibleEvents.some((e) => e.typing) && (
                <div className="text-[#4ADE80]">
                  ~ ${' '}
                  <span className="inline-block w-[7px] h-[13px] bg-[#D8B45A] align-middle animate-pulse" />
                </div>
              )}
            </div>

            {/* Authentic Termux Android extra-keys bar */}
            <div className="shrink-0 bg-[#14161D] border-t border-[#262B38] px-1.5 py-2 space-y-1">
              {[EXTRA_KEYS_ROW1, EXTRA_KEYS_ROW2].map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-7 gap-1">
                  {row.map((keyLabel) => {
                    const lit = activeKey === keyLabel;
                    return (
                      <div
                        key={keyLabel}
                        className={`h-8 rounded-[4px] flex items-center justify-center text-[10px] font-mono font-medium transition-colors duration-150 ${
                          lit
                            ? 'bg-[#D8B45A] text-[#111318] font-bold'
                            : 'bg-[#1D202A] text-[#C7CCD8]'
                        }`}
                      >
                        {keyLabel}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 2: FULL-SCREEN CLOSING CTA */}
        {activeStage === 'outro' && (
          <div className="relative h-full w-full bg-[#0A0C10] text-[#F5F4F0] flex flex-col justify-between p-6 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-25"
              style={{ background: 'radial-gradient(circle, #D8B45A 0%, transparent 70%)' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full opacity-15"
              style={{ background: 'radial-gradient(circle, #D8B45A 0%, transparent 70%)' }}
            />

            <div className="relative z-10 space-y-3">
              <div className="h-[3px] w-full bg-[#D8B45A] rounded-full" />
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#E5C978] tracking-[0.06em]">CÓDIGO ZERO</span>
                <span className="text-[#9CA3AF] tabular-nums">02/02</span>
              </div>
            </div>

            <div className="relative z-10 space-y-5">
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold text-[#D8B45A] tracking-[0.08em]">
                  Do zero ao projeto no ar
                </p>
                <h2
                  className="text-[31px] font-semibold text-white leading-[1.08]"
                  style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
                >
                  Quer aprender a criar até{' '}
                  <span className="text-[#D8B45A]">aplicativos pelo celular?</span>
                </h2>
              </div>

              <p className="text-[14.5px] text-[#D1D5DB] leading-relaxed">
                Eu ensino da forma mais{' '}
                <strong className="font-semibold text-white">rápida e prática</strong>: só{' '}
                <strong className="font-semibold text-[#E5C978]">copiando e colando</strong> os
                comandos certos no Termux — sem enrolação e sem precisar de PC caro.
              </p>

              <div className="p-5 rounded-[12px] bg-[#D8B45A] text-[#111318] text-center shadow-2xl space-y-1">
                <p className="text-[11px] font-semibold tracking-[0.06em] opacity-80">
                  Quer receber o passo a passo na DM?
                </p>
                <p
                  className="text-3xl font-bold tracking-wide"
                  style={{ fontFamily: 'var(--font-mentoria-display)' }}
                >
                  COMENTA: LOJA
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 text-[11.5px] text-[#A3A8B5]">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[#D8B45A]" />
                  Termux + Node + Git
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[#D8B45A]" />
                  Sites e apps Android
                </span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-[11px] text-[#8B93A7] border-t border-white/10 pt-3">
              <span className="font-mono">@segredodosdev</span>
              <span className="text-[#D8B45A] font-medium">Direto do celular</span>
            </div>
          </div>
        )}

        {/* Countdown Overlay */}
        {mode === 'countdown' && (
          <div className="absolute inset-0 z-50 bg-[#090A0D]/85 flex flex-col items-center justify-center gap-2">
            <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.06em]">
              Inicie a gravação de tela
            </p>
            <div
              className="text-8xl font-bold text-white leading-none tabular-nums"
              style={{ fontFamily: 'var(--font-mentoria-display)' }}
            >
              {countdown}
            </div>
          </div>
        )}
      </div>

      {/* Controls & Script below recording canvas (hidden during playback) */}
      {controlsVisible && (
        <div className="w-full max-w-[420px] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => jumpTo('termux')}
              className={`px-3 py-2 rounded-[6px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                activeStage === 'termux'
                  ? 'bg-[#211C13] border-[#D8B45A] text-[#D8B45A]'
                  : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
              }`}
            >
              1. Termux
            </button>
            <button
              type="button"
              onClick={() => jumpTo('outro')}
              className={`px-3 py-2 rounded-[6px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                activeStage === 'outro'
                  ? 'bg-[#211C13] border-[#D8B45A] text-[#D8B45A]'
                  : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
              }`}
            >
              2. Final (CTA)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['52s', '38s'] as Pacing[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
                  setPacing(p);
                  setMode('idle');
                  setProgress(0);
                }}
                className={`px-3 py-2 rounded-[6px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                  pacing === p
                    ? 'bg-[#D8B45A]/15 border-[#D8B45A] text-[#D8B45A]'
                    : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
                }`}
              >
                {p === '52s' ? '52s · Ritmo narrado' : '38s · Direto'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startRecording}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[6px] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {mode === 'done'
                ? `Gravar novamente (${pacing})`
                : `Iniciar gravação (${pacing})`}
            </button>
            <button
              type="button"
              onClick={resetRecording}
              className="inline-flex items-center justify-center p-3 text-[#E5E7EB] bg-[#141720] border border-[#2B303D] hover:border-[#D8B45A] rounded-[6px] cursor-pointer"
              aria-label="Reiniciar"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Copyable narration script */}
          <div className="p-4 rounded-[8px] bg-[#12141A] border border-[#2B303D] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D8B45A]">
                <Mic className="w-3.5 h-3.5" />
                Roteiro completo ({pacing})
              </div>
              <button
                type="button"
                onClick={async () => {
                  const fullText = NARRATION_LINES.map((l) => l.text).join('\n\n');
                  try {
                    await navigator.clipboard.writeText(fullText);
                  } catch {
                    const ta = document.createElement('textarea');
                    ta.value = fullText;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                  }
                  setCopiedScript(true);
                  window.setTimeout(() => setCopiedScript(false), 2000);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#E5E7EB] border border-[#343A48] hover:border-[#D8B45A] hover:text-[#D8B45A] rounded-[4px] cursor-pointer whitespace-nowrap"
              >
                {copiedScript ? <Check className="w-3 h-3 text-[#D8B45A]" /> : <Copy className="w-3 h-3" />}
                {copiedScript ? 'Copiado!' : 'Copiar roteiro'}
              </button>
            </div>
            <div className="space-y-2.5 text-xs leading-relaxed text-[#D1D5DB]">
              {NARRATION_LINES.map((line) => (
                <p key={line.time}>
                  <span className="font-mono text-[10px] text-[#D8B45A] mr-2 tabular-nums">
                    {line.time}
                  </span>
                  {line.text}
                </p>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-center text-[#8B93A7]">
            Os botões e o roteiro somem durante a gravação. Toque na tela para pausar ou voltar.
          </p>
        </div>
      )}
    </div>
  );
}
