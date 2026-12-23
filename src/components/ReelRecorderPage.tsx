import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Mic, Play, RotateCcw, Smartphone } from 'lucide-react';

interface TerminalLine {
  prompt?: string;
  text: string;
  tone?: 'command' | 'gold' | 'muted' | 'ok';
  delayMs: number;
}

interface ReelScene {
  hookBadge: string;
  hookTitle: string;
  hookHighlight: string;
  caption: string;
  durationSec: number;
  lines: TerminalLine[];
}

interface ReelTemplate {
  id: 'bounty' | 'site' | 'playstore' | 'painel';
  label: string;
  durationLabel: string;
  scenes: ReelScene[];
  ctaTag: string;
  ctaWord: string;
}

const REEL_TEMPLATES: ReelTemplate[] = [
  {
    id: 'bounty',
    label: 'Curiosidade',
    durationLabel: '40s',
    ctaTag: 'Quer aprender do zero?',
    ctaWord: 'COMENTA: SITE',
    scenes: [
      {
        hookBadge: 'VEM CÁ, TE CONTO',
        hookTitle: 'Sabe como tudo',
        hookHighlight: 'funciona por trás?',
        caption: 'Sabe aquele site ou app que você usa todo dia? Por trás existem códigos bem específicos.',
        durationSec: 5.5,
        lines: [
          { text: '// Cada código tem uma função', tone: 'muted', delayMs: 400 },
          { text: 'const interface = "JavaScript + React";', tone: 'command', delayMs: 1650 },
          { text: 'const protecao  = "Regras + HTTPS";', tone: 'gold', delayMs: 2950 },
        ],
      },
      {
        hookBadge: 'DETALHE CURIOSO',
        hookTitle: 'Cada comando tem',
        hookHighlight: 'um papel exato',
        caption: 'Um cuida do visual, outro dos dados — e quando é mal feito, deixa brecha de segurança.',
        durationSec: 6,
        lines: [
          { text: '✓ Visual e botões  -> JavaScript', tone: 'command', delayMs: 400 },
          { text: '✓ Pedidos e dados  -> Banco em nuvem', tone: 'ok', delayMs: 1850 },
          { text: '✓ Blindagem real   -> Boas práticas', tone: 'gold', delayMs: 3350 },
        ],
      },
      {
        hookBadge: 'AGORA A PARTE BOA',
        hookTitle: 'E dá pra fazer',
        hookHighlight: 'só pelo celular',
        caption: 'Isso mesmo que você ouviu: sites profissionais, aplicativos e painéis usando só o celular.',
        durationSec: 6.5,
        lines: [
          { prompt: '$', text: 'pkg install -y git nodejs-lts', tone: 'command', delayMs: 400 },
          { prompt: '$', text: 'npm create vite@latest meu-site', tone: 'command', delayMs: 1750 },
          { prompt: '$', text: 'npx cap add android', tone: 'gold', delayMs: 3150 },
          { text: '✓ Site, painel e app no bolso', tone: 'ok', delayMs: 4400 },
        ],
      },
      {
        hookBadge: 'E AÍ, CURTIU?',
        hookTitle: 'Quer aprender',
        hookHighlight: 'isso do zero?',
        caption: 'Se bateu a curiosidade, comenta SITE aqui embaixo que eu te chamo na DM.',
        durationSec: 6,
        lines: [
          { text: '✓ Explicação simples e prática', tone: 'gold', delayMs: 450 },
          { text: '✓ Do primeiro comando ao site no ar', tone: 'ok', delayMs: 1850 },
          { text: '✓ Comenta SITE e confere sua DM', tone: 'command', delayMs: 3250 },
        ],
      },
    ],
  },
  {
    id: 'site',
    label: 'Site em 2 min',
    durationLabel: '24s',
    ctaTag: 'Quer os comandos prontos?',
    ctaWord: 'COMENTA: SITE',
    scenes: [
      {
        hookBadge: 'POUCA GENTE SABE',
        hookTitle: 'Um site pronto',
        hookHighlight: 'em menos de 2 min',
        caption: 'Enquanto cobram caro por isso, dá para subir um site real direto do celular.',
        durationSec: 5.5,
        lines: [
          { prompt: '$', text: 'pkg install -y git nodejs-lts', tone: 'command', delayMs: 400 },
          { text: 'Celular pronto como servidor local.', tone: 'muted', delayMs: 1650 },
          { text: '✓ Sem notebook. Sem mensalidade.', tone: 'ok', delayMs: 3000 },
        ],
      },
      {
        hookBadge: 'OLHA ISSO',
        hookTitle: 'Um comando cria',
        hookHighlight: 'tudo na hora',
        caption: 'Em segundos a estrutura React + Vite já abre rodando no Chrome do celular.',
        durationSec: 6,
        lines: [
          { prompt: '$', text: 'npm create vite@latest meu-site', tone: 'command', delayMs: 350 },
          { prompt: '$', text: 'cd meu-site && npm install', tone: 'command', delayMs: 1500 },
          { prompt: '$', text: 'npm run dev -- --host', tone: 'gold', delayMs: 2800 },
          { text: '➜ Site rodando em http://localhost:5173', tone: 'ok', delayMs: 4100 },
        ],
      },
      {
        hookBadge: 'LINK OFICIAL',
        hookTitle: 'No ar com cadeado',
        hookHighlight: 'HTTPS grátis',
        caption: 'Mandou para o GitHub, a Vercel publica sozinha com link pronto para cliente.',
        durationSec: 6.5,
        lines: [
          { prompt: '$', text: 'git add . && git commit -m "meu site"', tone: 'command', delayMs: 300 },
          { prompt: '$', text: 'git push -u origin main', tone: 'command', delayMs: 1650 },
          { text: 'Publicando na nuvem...', tone: 'muted', delayMs: 3000 },
          { text: '✓ https://seusite.vercel.app', tone: 'ok', delayMs: 4300 },
        ],
      },
      {
        hookBadge: 'SEGREDOS DOS DEVS',
        hookTitle: 'Quer copiar esses',
        hookHighlight: 'comandos no celular?',
        caption: 'Comenta SITE que eu te mando o passo a passo completo no direct.',
        durationSec: 6,
        lines: [
          { text: '✓ Cria e publica em minutos', tone: 'gold', delayMs: 400 },
          { text: '✓ Funciona direto pelo Termux', tone: 'ok', delayMs: 1350 },
          { text: '✓ Ideal para vender sites locais', tone: 'ok', delayMs: 2300 },
        ],
      },
    ],
  },
  {
    id: 'playstore',
    label: 'APK em 2 min',
    durationLabel: '24s',
    ctaTag: 'Quer gerar seu primeiro APK?',
    ctaWord: 'COMENTA: APK',
    scenes: [
      {
        hookBadge: 'NINGUÉM TE CONTA',
        hookTitle: 'Seu site vira APK',
        hookHighlight: 'sem computador',
        caption: 'Você não precisa instalar 10 GB de Android Studio para criar um app Android.',
        durationSec: 5.5,
        lines: [
          { prompt: '$', text: 'npm install @capacitor/core @capacitor/android', tone: 'command', delayMs: 400 },
          { prompt: '$', text: 'npx cap init "Meu App" "com.minhaloja.app"', tone: 'gold', delayMs: 1950 },
          { text: '✓ Estrutura Android criada em segundos', tone: 'ok', delayMs: 3500 },
        ],
      },
      {
        hookBadge: 'SEGREDO DA NUVEM',
        hookTitle: 'O GitHub compila',
        hookHighlight: 'o APK por você',
        caption: 'Subiu o código, o robô gratuito do GitHub Actions monta o instalador na nuvem.',
        durationSec: 6.5,
        lines: [
          { prompt: '$', text: 'npm run build && npx cap sync android', tone: 'command', delayMs: 300 },
          { prompt: '$', text: 'git push origin main', tone: 'command', delayMs: 1700 },
          { text: '▶ Compilando app-debug.apk na nuvem...', tone: 'muted', delayMs: 3100 },
          { text: '✓ APK pronto para baixar no celular', tone: 'ok', delayMs: 4400 },
        ],
      },
      {
        hookBadge: 'PRONTO PARA LOJA',
        hookTitle: 'E ainda gera .AAB',
        hookHighlight: 'da Play Store',
        caption: 'Com a chave salva em Secrets, o mesmo fluxo gera o arquivo oficial da loja.',
        durationSec: 6,
        lines: [
          { text: '▶ Rodando bundleRelease assinado...', tone: 'muted', delayMs: 450 },
          { text: '✓ app-release.aab gerado com sucesso', tone: 'gold', delayMs: 1950 },
          { text: '✓ Pronto para enviar ao Play Console', tone: 'ok', delayMs: 3450 },
        ],
      },
      {
        hookBadge: 'SEGREDOS DOS DEVS',
        hookTitle: 'Quer fazer seu',
        hookHighlight: 'primeiro APK hoje?',
        caption: 'Comenta APK que eu te envio o caminho completo no direct.',
        durationSec: 6,
        lines: [
          { text: '✓ Site vira app Android real', tone: 'gold', delayMs: 400 },
          { text: '✓ Build 100% grátis na nuvem', tone: 'ok', delayMs: 1350 },
          { text: '✓ Checklist de aprovação Play Store', tone: 'ok', delayMs: 2300 },
        ],
      },
    ],
  },
  {
    id: 'painel',
    label: '3 segredos dev',
    durationLabel: '24s',
    ctaTag: 'Quer aprender do zero?',
    ctaWord: 'COMENTA: DEV',
    scenes: [
      {
        hookBadge: 'CURIOSIDADE TECH',
        hookTitle: '3 coisas que fazem',
        hookHighlight: 'parecer impossível',
        caption: 'Quem está começando acha que precisa de PC caro — mas olha a verdade:',
        durationSec: 5.5,
        lines: [
          { text: '01 · Criar site completo no celular', tone: 'gold', delayMs: 500 },
          { text: '02 · Gerar APK Android sem travar', tone: 'command', delayMs: 1800 },
          { text: '03 · Colocar painel de vendas no ar', tone: 'ok', delayMs: 3100 },
        ],
      },
      {
        hookBadge: 'SEGREDO #01 E #02',
        hookTitle: 'Terminal + nuvem',
        hookHighlight: 'fazem o trabalho pesado',
        caption: 'Termux edita os comandos, GitHub guarda e a Vercel/Actions executam tudo.',
        durationSec: 6.5,
        lines: [
          { prompt: '$', text: 'npm run build', tone: 'command', delayMs: 400 },
          { text: '✓ Site otimizado pronto para publicar', tone: 'ok', delayMs: 1800 },
          { prompt: '$', text: 'npx cap add android', tone: 'gold', delayMs: 3100 },
          { text: '✓ App Android pronto para compilar', tone: 'ok', delayMs: 4400 },
        ],
      },
      {
        hookBadge: 'SEGREDO #03',
        hookTitle: 'Loja no WhatsApp',
        hookHighlight: 'com painel admin',
        caption: 'Em vez de site parado, você entrega catálogo com pedidos e controle de preço.',
        durationSec: 6,
        lines: [
          { text: 'allow read: if true;', tone: 'muted', delayMs: 400 },
          { text: 'allow write: if request.auth != null;', tone: 'gold', delayMs: 1700 },
          { text: '✓ Painel protegido em tempo real', tone: 'ok', delayMs: 3150 },
        ],
      },
      {
        hookBadge: 'SEGREDOS DOS DEVS',
        hookTitle: 'Quer dominar os 3',
        hookHighlight: 'saindo do zero?',
        caption: 'Comenta DEV que eu te mando o passo a passo no direct.',
        durationSec: 6,
        lines: [
          { text: '✓ Site em minutos pelo celular', tone: 'gold', delayMs: 400 },
          { text: '✓ APK pronto para Play Store', tone: 'ok', delayMs: 1350 },
          { text: '✓ Painéis prontos para vender', tone: 'ok', delayMs: 2300 },
        ],
      },
    ],
  },
];

const NARRATION_SCRIPTS: Record<ReelTemplate['id'], { time: string; line: string }[]> = {
  bounty: [
    {
      time: '00–10s',
      line: 'E aí, já parou pra pensar como tudo na computação funciona por trás da tela? Parece mágica, né… mas são só códigos bem organizados.',
    },
    {
      time: '10–21s',
      line: 'Na prática, os desenvolvedores usam JavaScript e vários comandos específicos: um cuida do visual, outro dos dados — e essa mesma lógica pode proteger um sistema ou deixar brechas quando é mal configurada.',
    },
    {
      time: '21–32s',
      line: 'Agora a melhor parte: você sabia que dá pra fazer tudo isso usando só o celular? Isso mesmo que você ouviu, só o celular! Criar sites profissionais, aplicativos, painéis e muito mais.',
    },
    {
      time: '32–40s',
      line: 'Bateu a curiosidade e quer aprender de um jeito simples? Comenta SITE aqui embaixo que eu te chamo na DM agora mesmo!',
    },
  ],
  site: [
    {
      time: '00–09s',
      line: 'Pouca gente sabe disso, mas dá para criar um site profissional direto do celular em menos de dois minutos — sem notebook caro e sem pagar servidor.',
    },
    {
      time: '09–19s',
      line: 'Passo um: no Termux, você instala Node.js e Git. Passo dois: roda o comando do Vite e o seu projeto React já abre funcionando no Chrome do celular.',
    },
    {
      time: '19–30s',
      line: 'Passo três: envia os arquivos para o GitHub. Em segundos, a Vercel publica o site sozinha com link oficial e cadeado de segurança HTTPS grátis.',
    },
    {
      time: '30–40s',
      line: 'Tudo isso pronto para você mostrar e vender para lojas e clientes da sua cidade. Comenta SITE aqui embaixo que eu te mando o passo a passo no direct.',
    },
  ],
  playstore: [
    {
      time: '00–09s',
      line: 'Ninguém te conta isso, mas o seu site pode virar um aplicativo Android APK sem computador e sem instalar dez gigas de Android Studio.',
    },
    {
      time: '09–19s',
      line: 'Passo um: dentro do Termux, você instala o Capacitor e cria a estrutura oficial do Android. Passo dois: sincroniza seu build e envia tudo para o GitHub.',
    },
    {
      time: '19–30s',
      line: 'Passo três: o robô gratuito do GitHub Actions compila o APK de teste — e até o arquivo .aab assinado da Play Store — direto na nuvem.',
    },
    {
      time: '30–40s',
      line: 'Sem travar o celular e com chave protegida em Secrets. Comenta APK que eu te envio o caminho completo direto no seu direct.',
    },
  ],
  painel: [
    {
      time: '00–09s',
      line: 'Quem começa agora acha que precisa de PC caro, mas olha essas três coisas que parecem impossíveis — e que você faz direto do celular.',
    },
    {
      time: '09–19s',
      line: 'Número um: criar e publicar um site em minutos. Número dois: transformar esse projeto em aplicativo APK compilado na nuvem pelo GitHub Actions.',
    },
    {
      time: '19–30s',
      line: 'Número três: entregar uma loja no WhatsApp com painel de vendas, login protegido e regras de segurança para ninguém alterar preço ou estoque.',
    },
    {
      time: '30–40s',
      line: 'Quando você domina os três, deixa de só estudar e passa a fechar clientes reais. Comenta DEV que eu te mando os detalhes no direct.',
    },
  ],
};

type Mode = 'idle' | 'countdown' | 'playing' | 'done';
type Pacing = '24s' | '40s';

export function ReelRecorderPage() {
  const [templateId, setTemplateId] = useState<ReelTemplate['id']>('bounty');
  const [pacing, setPacing] = useState<Pacing>('40s');
  const [mode, setMode] = useState<Mode>('idle');
  const [countdown, setCountdown] = useState(3);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [copiedScript, setCopiedScript] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const paceScale = pacing === '40s' ? 40 / 24 : 1;

  const template = useMemo(
    () => REEL_TEMPLATES.find((t) => t.id === templateId) || REEL_TEMPLATES[0],
    [templateId],
  );

  const activeScript = NARRATION_SCRIPTS[templateId];

  const totalDurationMs = useMemo(
    () => template.scenes.reduce((acc, s) => acc + s.durationSec * 1000 * paceScale, 0),
    [template, paceScale],
  );

  const sceneState = useMemo(() => {
    let cursor = 0;
    for (let i = 0; i < template.scenes.length; i += 1) {
      const dur = template.scenes[i].durationSec * 1000 * paceScale;
      if (elapsedMs < cursor + dur || i === template.scenes.length - 1) {
        return {
          index: i,
          scene: template.scenes[i],
          sceneElapsedMs: Math.max(0, Math.min(dur, elapsedMs - cursor)),
          sceneProgress: Math.max(0, Math.min(1, (elapsedMs - cursor) / dur)),
        };
      }
      cursor += dur;
    }
    return {
      index: 0,
      scene: template.scenes[0],
      sceneElapsedMs: 0,
      sceneProgress: 0,
    };
  }, [template, elapsedMs, paceScale]);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.title = 'Estúdio Reel 9:16 — Código Zero';
  }, []);

  useEffect(() => {
    if (mode !== 'countdown') return;
    if (countdown <= 0) {
      setMode('playing');
      setElapsedMs(0);
      startRef.current = performance.now();
      return;
    }
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [mode, countdown]);

  useEffect(() => {
    if (mode !== 'playing') return;
    const tick = (now: number) => {
      const next = now - startRef.current;
      if (next >= totalDurationMs) {
        setElapsedMs(totalDurationMs);
        setMode('done');
        setControlsVisible(true);
        return;
      }
      setElapsedMs(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [mode, totalDurationMs]);

  const startRecordingFlow = () => {
    setControlsVisible(false);
    setElapsedMs(0);
    setCountdown(3);
    setMode('countdown');
  };

  const resetFlow = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setMode('idle');
    setElapsedMs(0);
    setCountdown(3);
    setControlsVisible(true);
  };

  const selectTemplate = (id: ReelTemplate['id']) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setTemplateId(id);
    setMode('idle');
    setElapsedMs(0);
    setControlsVisible(true);
  };

  const activeScene = sceneState.scene;
  const isFinalScene = sceneState.index === template.scenes.length - 1;

  return (
    <div
      className="min-h-screen w-full bg-[#090A0D] text-[#F5F4F0] flex flex-col items-center justify-center sm:py-6"
      style={{ fontFamily: 'var(--font-mentoria-sans)' }}
    >
      {/* Top toolbar (hidden while recording) */}
      {controlsVisible && (
        <div className="w-full max-w-[420px] px-4 py-3 flex items-center justify-between gap-2">
          <a
            href="/mentoria"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A8B5] hover:text-[#D8B45A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </a>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#D8B45A] font-medium">
            <Smartphone className="w-3.5 h-3.5" />
            Tela limpa 9:16
          </div>
        </div>
      )}

      {/* 9:16 Reel Canvas */}
      <div
        onClick={() => {
          if (mode === 'playing' || mode === 'countdown') {
            setControlsVisible((v) => !v);
          }
        }}
        className="relative w-full h-screen sm:h-auto sm:w-[400px] sm:aspect-[9/16] bg-[#0E1015] sm:rounded-[14px] overflow-hidden sm:border sm:border-[#2A2F3B] flex flex-col justify-between p-6 select-none"
      >
        {/* Subtle grid accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #D8B45A 1px, transparent 1px), linear-gradient(to bottom, #D8B45A 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, #D8B45A 0%, transparent 70%)',
          }}
        />

        {/* Top: Progress bars + brand */}
        <div className="relative z-10 space-y-4">
          <div className="grid grid-cols-4 gap-1.5">
            {template.scenes.map((_, i) => {
              const widthPct =
                mode === 'idle'
                  ? i === 0
                    ? 100
                    : 0
                  : i < sceneState.index
                    ? 100
                    : i === sceneState.index
                      ? sceneState.sceneProgress * 100
                      : 0;
              return (
                <div key={i} className="h-[3px] rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-[#D8B45A] transition-[width] duration-75"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#D8B45A] uppercase">
              Código Zero · @segredodosdevs
            </span>
            <span className="text-[11px] font-mono text-[#8B93A7]">
              {String(sceneState.index + 1).padStart(2, '0')}/0{template.scenes.length}
            </span>
          </div>
        </div>

        {/* Center: Hook + Animated Terminal */}
        <div className="relative z-10 flex-1 flex flex-col justify-center gap-6 my-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#D8B45A] uppercase mb-2">
              {activeScene.hookBadge}
            </p>
            <h1
              className="text-[36px] sm:text-[34px] font-semibold text-white leading-[1.03] tracking-tight"
              style={{ fontFamily: 'var(--font-mentoria-display)' }}
            >
              {activeScene.hookTitle}
              <br />
              <span className="text-[#D8B45A]">{activeScene.hookHighlight}</span>
            </h1>
          </div>

          {/* Original clean terminal frame */}
          <div className="rounded-[10px] bg-[#090B10] border border-[#2B303D] shadow-2xl overflow-hidden">
            <div className="h-8 px-3.5 bg-[#151923] border-b border-[#252A36] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D8B45A]/90" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              </div>
              <span className="text-[10px] font-mono text-[#8B93A7]">termux · ~/codigo-zero</span>
            </div>

            <div className="p-4 font-mono text-[12px] sm:text-[11.5px] leading-relaxed min-h-[168px] flex flex-col justify-center space-y-2.5">
              {activeScene.lines.map((line, i) => {
                const visible =
                  mode === 'idle' ||
                  mode === 'done' ||
                  sceneState.sceneElapsedMs >= line.delayMs * paceScale;
                if (!visible) return null;
                const colorClass =
                  line.tone === 'gold'
                    ? 'text-[#E5C978] font-semibold'
                    : line.tone === 'ok'
                      ? 'text-[#4ADE80]'
                      : line.tone === 'muted'
                        ? 'text-[#8B93A7]'
                        : 'text-[#F3F4F6]';
                return (
                  <div key={`${sceneState.index}-${i}`} className={`${colorClass} break-words`}>
                    {line.prompt && (
                      <span className="text-[#D8B45A] mr-2 select-none">{line.prompt}</span>
                    )}
                    <span>{line.text}</span>
                  </div>
                );
              })}
              {mode === 'playing' && (
                <div className="text-[#D8B45A] animate-pulse font-bold">▍</div>
              )}
            </div>
          </div>

          {isFinalScene && (
            <div className="p-4 rounded-[8px] bg-[#D8B45A] text-[#111318] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-80">
                {template.ctaTag}
              </p>
              <p
                className="text-xl font-bold tracking-wide mt-0.5"
                style={{ fontFamily: 'var(--font-mentoria-display)' }}
              >
                {template.ctaWord}
              </p>
            </div>
          )}
        </div>

        {/* Bottom: Clean narration subtitle + footer */}
        <div className="relative z-10 space-y-3">
          <div className="p-3.5 rounded-[8px] bg-[#141720]/95 border border-[#2B303D]">
            <p className="text-[14px] text-[#F5F4F0] leading-snug font-medium">
              {activeScene.caption}
            </p>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#8B93A7]">
            <span>segredodosdevs.vercel.app</span>
            <span className="text-[#D8B45A] font-medium">Conteúdo original</span>
          </div>
        </div>

        {/* Countdown Overlay */}
        {mode === 'countdown' && (
          <div className="absolute inset-0 z-30 bg-[#090A0D]/80 flex flex-col items-center justify-center gap-3">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#D8B45A] uppercase">
              Inicie a gravação de tela
            </p>
            <div
              className="text-8xl font-bold text-white leading-none"
              style={{ fontFamily: 'var(--font-mentoria-display)' }}
            >
              {countdown}
            </div>
          </div>
        )}
      </div>

      {/* Controls + Narration script below canvas (hidden while recording) */}
      {controlsVisible && (
        <div className="w-full max-w-[420px] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {REEL_TEMPLATES.map((t) => {
              const active = t.id === templateId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTemplate(t.id)}
                  className={`px-2 py-2 rounded-[6px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#211C13] border-[#D8B45A] text-[#D8B45A]'
                      : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['40s', '24s'] as Pacing[]).map((p) => {
              const active = p === pacing;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
                    setPacing(p);
                    setMode('idle');
                    setElapsedMs(0);
                  }}
                  className={`px-3 py-2 rounded-[6px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D8B45A]/15 border-[#D8B45A] text-[#D8B45A]'
                      : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
                  }`}
                >
                  {p === '40s' ? '40s · Ritmo narrado' : '24s · Curto rápido'}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startRecordingFlow}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[6px] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {mode === 'done'
                ? `Regravar (${pacing})`
                : `Iniciar ${pacing} (contagem 3s)`}
            </button>
            {mode !== 'idle' && (
              <button
                type="button"
                onClick={resetFlow}
                className="inline-flex items-center justify-center p-3 text-[#E5E7EB] bg-[#141720] border border-[#2B303D] hover:border-[#D8B45A] rounded-[6px] cursor-pointer"
                aria-label="Reiniciar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Copyable step-by-step narration script */}
          <div className="p-4 rounded-[8px] bg-[#12141A] border border-[#2B303D] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D8B45A]">
                <Mic className="w-3.5 h-3.5" />
                Roteiro passo a passo ({pacing})
              </div>
              <button
                type="button"
                onClick={async () => {
                  const fullText = activeScript.map((s) => s.line).join('\n\n');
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
              {activeScript.map((part) => (
                <p key={part.time}>
                  <span className="font-mono text-[10px] text-[#D8B45A] mr-2">{part.time}</span>
                  {part.line}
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
