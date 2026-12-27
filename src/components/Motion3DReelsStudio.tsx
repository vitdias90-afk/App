import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  Film,
  Layers,
  Maximize2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Smartphone,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import mascotRobotImg from '../assets/images/mascot_robot_3d_phone_1798167347182.jpg';
import copiaColaImg from '../assets/images/copia_cola_3d_phone_1798167373502.jpg';
import botPixImg from '../assets/images/bot_pix_whatsapp_3d_1798167360870.jpg';

export interface ReadyScreenTemplate {
  id: string;
  stepNum: string;
  badge: string;
  title: string;
  subtitle: string;
  bullets: [string, string, string];
  highlightTag: string;
  durationSec: number;
  imageSrc: string;
  voiceScript: string;
  floatingPills: string[];
}

export const READY_3D_SCREENS: ReadyScreenTemplate[] = [
  {
    id: 'tela-1',
    stepNum: '01',
    badge: 'PASSO 1 · AMBIENTE NO CELULAR',
    title: 'Crie sites e apps direto pelo celular',
    subtitle: 'Sem computador caro. Seu Android vira uma estação profissional completa.',
    bullets: [
      '01. Abrir terminal no Android',
      '02. Instalar pacotes essenciais',
      '03. Servidor pronto para rodar',
    ],
    highlightTag: '✓ Termux no bolso sem precisar de PC',
    durationSec: 9.0,
    imageSrc: mascotRobotImg,
    voiceScript: 'Passo 1. Abra o terminal no Android e configure a Termux.',
    floatingPills: ['termux-setup', 'Node.js 20', 'Servidor Ativo'],
  },
  {
    id: 'tela-2',
    stepNum: '02',
    badge: 'PASSO 2 · COPIA E COLA SEM ERRO',
    title: 'Tudo mastigado para você aplicar',
    subtitle: 'Comandos prontos em blocos organizados para colar no terminal sem errar nada.',
    bullets: [
      '01. Copiar bloco pronto',
      '02. Colar no painel Termux',
      '03. Sistema rodando de primeira',
    ],
    highlightTag: '✓ Zero erro de código ou configuração',
    durationSec: 9.0,
    imageSrc: copiaColaImg,
    voiceScript: 'Passo 2. Copie o bloco pronto e cole no painel do Termux.',
    floatingPills: ['git clone', 'npm start', '100% no celular'],
  },
  {
    id: 'tela-3',
    stepNum: '03',
    badge: 'PASSO 3 · ROBÔ NO WHATSAPP 24H',
    title: 'Atendimento que responde no automático',
    subtitle: 'Robô inteligente que atende clientes, tira dúvidas e envia orçamentos sozinho.',
    bullets: [
      '01. Conectar WhatsApp Business',
      '02. Respostas automáticas instantâneas',
      '03. Atendimento 24 horas por dia',
    ],
    highlightTag: '✓ Responde clientes enquanto você descansa',
    durationSec: 9.0,
    imageSrc: botPixImg,
    voiceScript: 'Passo 3. Coloque um robô inteligente no WhatsApp para atender 24h.',
    floatingPills: ['WhatsApp API', 'Bot Inteligente', 'Atendimento 24h'],
  },
  {
    id: 'tela-4',
    stepNum: '04',
    badge: 'PASSO 4 · COBRANÇA PIX AUTOMÁTICA',
    title: 'Vendas no automático e dinheiro na conta',
    subtitle: 'Gera o QR Code Pix na hora e confirma o pagamento direto no WhatsApp.',
    bullets: [
      '01. Gerar cobrança Pix instantânea',
      '02. Enviar QR Code no WhatsApp',
      '03. Pagamento aprovado na hora',
    ],
    highlightTag: '✓ Faturamento direto na sua conta bancária',
    durationSec: 9.0,
    imageSrc: botPixImg,
    voiceScript: 'Passo 4. Gere cobranças Pix automáticas e receba na conta.',
    floatingPills: ['PIX APROVADO', '+R$ 150,00', 'Venda Realizada'],
  },
];

export function Motion3DReelsStudio() {
  const [screens, setScreens] = useState<ReadyScreenTemplate[]>(READY_3D_SCREENS);
  const [activeScreenIndex, setActiveScreenIndex] = useState<number>(0);
  const [playbackMode, setPlaybackMode] = useState<'single' | 'all'>('all');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isNarrationActive, setIsNarrationActive] = useState<boolean>(true);
  const [selectedVoice, setSelectedVoice] = useState<string>('pt-BR-AntonioNeural');
  const [speechRate, setSpeechRate] = useState<number>(1.2);

  // Export state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});
  const lastSpokenIndexRef = useRef<number>(-1);
  const recorderRef = useRef<MediaRecorder | null>(null);

  // Preload 3D images
  useEffect(() => {
    screens.forEach((sc) => {
      if (loadedImagesRef.current[sc.imageSrc]) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = sc.imageSrc;
      img.onload = () => {
        loadedImagesRef.current[sc.imageSrc] = img;
      };
    });
  }, [screens]);

  const totalDurationSec = useMemo(() => {
    if (playbackMode === 'single') {
      return screens[activeScreenIndex]?.durationSec || 5.5;
    }
    return screens.reduce((acc, s) => acc + s.durationSec, 0);
  }, [playbackMode, screens, activeScreenIndex]);

  // Current playback state calculation
  const playbackState = useMemo(() => {
    if (playbackMode === 'single') {
      const screen = screens[activeScreenIndex] || screens[0];
      const localSec = elapsedSec % screen.durationSec;
      return {
        screenIndex: activeScreenIndex,
        screen,
        localSec,
        progress: Math.min(1, localSec / screen.durationSec),
      };
    }

    let cursor = 0;
    const clamped = ((elapsedSec % totalDurationSec) + totalDurationSec) % totalDurationSec;
    for (let i = 0; i < screens.length; i++) {
      const screen = screens[i];
      if (clamped < cursor + screen.durationSec || i === screens.length - 1) {
        const localSec = Math.max(0, clamped - cursor);
        return {
          screenIndex: i,
          screen,
          localSec,
          progress: Math.min(1, localSec / screen.durationSec),
        };
      }
      cursor += screen.durationSec;
    }
    return {
      screenIndex: 0,
      screen: screens[0],
      localSec: 0,
      progress: 0,
    };
  }, [playbackMode, screens, activeScreenIndex, elapsedSec, totalDurationSec]);

  // Real-time voice speech
  const speakScene = useCallback(
    (index: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const sc = screens[index];
        if (!sc) return;
        const utterance = new SpeechSynthesisUtterance(sc.voiceScript);
        utterance.lang = 'pt-BR';
        utterance.rate = speechRate;

        const voices = window.speechSynthesis.getVoices();
        const matchVoice = voices.find(
          (v) =>
            (selectedVoice && v.name.toLowerCase().includes(selectedVoice.toLowerCase())) ||
            v.lang.toLowerCase().includes('pt') ||
            v.name.toLowerCase().includes('brazil') ||
            v.name.toLowerCase().includes('portuguese')
        );
        if (matchVoice) {
          utterance.voice = matchVoice;
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        // ignore
      }
    },
    [screens, speechRate, selectedVoice]
  );

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying && !isExporting) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      setElapsedSec((prev) => {
        const next = prev + dt;
        if (isExporting && next >= totalDurationSec) {
          return totalDurationSec;
        }
        return next % totalDurationSec;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isExporting, totalDurationSec]);

  // Scene transition speech trigger
  useEffect(() => {
    if (!isNarrationActive || !isPlaying || isExporting) return;
    if (playbackState.screenIndex !== lastSpokenIndexRef.current) {
      lastSpokenIndexRef.current = playbackState.screenIndex;
      speakScene(playbackState.screenIndex);
    }
  }, [playbackState.screenIndex, isNarrationActive, isPlaying, isExporting, speakScene]);

  // Export progress update
  useEffect(() => {
    if (!isExporting) return;
    const pct = Math.min(100, Math.round((elapsedSec / totalDurationSec) * 100));
    setExportProgress(pct);
    if (elapsedSec >= totalDurationSec - 0.05) {
      const rec = recorderRef.current;
      if (rec && rec.state === 'recording') {
        rec.stop();
      }
    }
  }, [elapsedSec, isExporting, totalDurationSec]);

  // Canvas drawing loop (3D motion visuals at 1080x1920 9:16)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = 1920;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const { screen, progress } = playbackState;

    // 1. Dark space background
    ctx.fillStyle = '#06080E';
    ctx.fillRect(0, 0, w, h);

    // 2. 3D Background image with smooth Ken Burns zoom
    const img = loadedImagesRef.current[screen.imageSrc];
    if (img && img.naturalWidth > 0) {
      const ease = 1 - Math.pow(1 - progress, 2);
      const zoom = 1 + ease * 0.06;

      const scaleBase = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scaleBase * zoom;
      const dh = img.naturalHeight * scaleBase * zoom;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2 - ease * 12;

      ctx.save();
      ctx.globalAlpha = Math.min(1, progress * 8 + 0.15);
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }

    // 3. Top and bottom cinematic dark gradients for text contrast
    const topGrad = ctx.createLinearGradient(0, 0, 0, 480);
    topGrad.addColorStop(0, 'rgba(6, 8, 14, 0.95)');
    topGrad.addColorStop(0.65, 'rgba(6, 8, 14, 0.70)');
    topGrad.addColorStop(1, 'rgba(6, 8, 14, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, 480);

    const bottomGrad = ctx.createLinearGradient(0, 1180, 0, h);
    bottomGrad.addColorStop(0, 'rgba(6, 8, 14, 0)');
    bottomGrad.addColorStop(0.35, 'rgba(6, 8, 14, 0.82)');
    bottomGrad.addColorStop(1, 'rgba(6, 8, 14, 0.98)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, 1180, w, h - 1180);

    // 4. Progress Segment Bar at Top
    const padX = 54;
    const barGap = 10;
    const count = screens.length;
    const totalSegW = w - padX * 2;
    const segW = (totalSegW - barGap * (count - 1)) / count;
    const barY = 48;

    for (let i = 0; i < count; i++) {
      const sx = padX + i * (segW + barGap);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      drawRoundRect(ctx, sx, barY, segW, 6, 3);
      ctx.fill();

      const activeIdx = playbackState.screenIndex;
      const fillRatio = i < activeIdx ? 1 : i === activeIdx ? progress : 0;
      if (fillRatio > 0) {
        ctx.fillStyle = '#E0B45B';
        drawRoundRect(ctx, sx, barY, Math.max(4, segW * fillRatio), 6, 3);
        ctx.fill();
      }
    }

    // 5. Header Badge Pill
    const enterT = Math.min(1, progress * 4);
    const enterEase = 1 - Math.pow(1 - enterT, 3);
    const slideY = (1 - enterEase) * 25;

    ctx.save();
    ctx.globalAlpha = enterEase;

    ctx.textAlign = 'left';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillStyle = '#E0B45B';
    ctx.fillText(`${screen.badge.toUpperCase()}`, padX, 116 + slideY);

    // 6. Title
    ctx.font = '800 64px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 20;

    const titleLines = wrapCanvasText(ctx, screen.title, w - padX * 2);
    let titleY = 192 + slideY;
    for (const line of titleLines.slice(0, 2)) {
      ctx.fillText(line, padX, titleY);
      titleY += 72;
    }
    ctx.shadowBlur = 0;

    // Subtitle
    ctx.font = '400 30px "DM Sans", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    const subLines = wrapCanvasText(ctx, screen.subtitle, w - padX * 2);
    let subY = titleY + 12;
    for (const line of subLines.slice(0, 2)) {
      ctx.fillText(line, padX, subY);
      subY += 40;
    }

    // 7. Floating Neon Pills (Flying tags)
    let pillX = padX;
    const pillY = subY + 18;
    screen.floatingPills.forEach((tag) => {
      ctx.font = '700 20px "JetBrains Mono", monospace';
      const tw = ctx.measureText(tag).width;
      const pw = tw + 34;

      ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
      drawRoundRect(ctx, pillX, pillY, pw, 44, 12);
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#BAE6FD';
      ctx.fillText(tag, pillX + 17, pillY + 29);
      pillX += pw + 12;
    });

    // 8. Bottom Steps Card
    const cardW = w - padX * 2;
    const cardH = 340;
    const cardX = padX;
    const cardY = h - 140 - cardH + slideY * 0.4;

    ctx.fillStyle = 'rgba(11, 15, 26, 0.92)';
    drawRoundRect(ctx, cardX, cardY, cardW, cardH, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 180, 91, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Card Header
    ctx.font = '700 26px "Outfit", sans-serif';
    ctx.fillStyle = '#E0B45B';
    ctx.fillText(`PASSO ${screen.stepNum} DE 04 · EXECUÇÃO GUIADA`, cardX + 38, cardY + 54);

    screen.bullets.forEach((bullet, idx) => {
      const by = cardY + 114 + idx * 56;
      const isDone = progress >= 0.15 + idx * 0.28;

      ctx.beginPath();
      ctx.arc(cardX + 50, by - 8, 10, 0, Math.PI * 2);
      ctx.fillStyle = isDone ? '#10B981' : 'rgba(255, 255, 255, 0.25)';
      ctx.fill();

      ctx.font = isDone ? '700 28px "DM Sans", sans-serif' : '500 28px "DM Sans", sans-serif';
      ctx.fillStyle = isDone ? '#FFFFFF' : '#94A3B8';
      ctx.fillText(bullet, cardX + 78, by);
    });

    // Highlight Footer Badge
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillStyle = '#10B981';
    ctx.fillText(screen.highlightTag, cardX + 38, cardY + cardH - 34);

    // Call to Action Banner at bottom
    ctx.fillStyle = '#E0B45B';
    const ctaW = w - padX * 2;
    const ctaH = 68;
    const ctaY = h - 100;
    drawRoundRect(ctx, padX, ctaY, ctaW, ctaH, 18);
    ctx.fill();

    ctx.font = '800 28px "Outfit", sans-serif';
    ctx.fillStyle = '#090B10';
    ctx.textAlign = 'center';
    ctx.fillText('COMENTE "EU QUERO" PARA RECEBER OS COMANDOS', w / 2, ctaY + 44);

    ctx.restore();
  }, [playbackState, screens]);

  // Video Export Handler
  const handleExport = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      alert('Seu navegador não suporta captura direta de canvas.');
      return;
    }

    const stream = canvas.captureStream(30);
    const mimeTypes = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'];
    const selectedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m));

    try {
      const recorder = selectedMime
        ? new MediaRecorder(stream, { mimeType: selectedMime, videoBitsPerSecond: 6_000_000 })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blobType = selectedMime || 'video/webm';
        const blob = new Blob(chunks, { type: blobType });
        const url = URL.createObjectURL(blob);
        setExportedVideoUrl(url);
        setIsExporting(false);
        setExportProgress(100);

        const ext = blobType.includes('mp4') ? 'mp4' : 'webm';
        const link = document.createElement('a');
        link.href = url;
        link.download = `reels-motion-3d-passo-a-passo.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };

      recorderRef.current = recorder;
      setElapsedSec(0);
      setIsPlaying(true);
      setIsExporting(true);
      setExportProgress(0);
      recorder.start(250);
    } catch {
      setIsExporting(false);
    }
  }, []);

  const selectScreen = (idx: number) => {
    setActiveScreenIndex(idx);
    setPlaybackMode('single');
    setElapsedSec(0);
    setIsPlaying(true);
    lastSpokenIndexRef.current = idx;
    if (isNarrationActive) {
      speakScene(idx);
    }
  };

  const playAllContinuous = () => {
    setPlaybackMode('all');
    setElapsedSec(0);
    setIsPlaying(true);
    lastSpokenIndexRef.current = 0;
    if (isNarrationActive) {
      speakScene(0);
    }
  };

  return (
    <div className="bg-[#0B0E14] border border-[#E0B45B]/30 rounded-2xl p-6 sm:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#E0B45B]/15 text-[#E0B45B] text-xs font-mono font-semibold">
            <Sparkles className="w-4 h-4" />
            Painel de Telas Prontas 3D · Motion Graphics Estilo Reels
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Animações 3D com Números Neon, Robô e Chuva de Pix
          </h2>
          <p className="text-sm text-[#94A3B8] max-w-2xl">
            Telas prontas nos mesmos padrões do Instagram Reel que você enviou: números 3D gigantes,
            mascote robô tecnológico, gráficos na tela do celular e narração sincronizada passo a passo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={isExporting}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          {isExporting ? `Gravando ${exportProgress}%` : 'Exportar Vídeo 3D Pronto'}
        </button>
      </div>

      {/* Selector: Telas Prontas Individuais vs Todos os Passos */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">
          Selecione a Tela Pronta ou assista ao Vídeo Completo:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {screens.map((sc, idx) => {
            const isSelected = playbackMode === 'single' && activeScreenIndex === idx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => selectScreen(idx)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#E0B45B]/15 border-[#E0B45B] text-white shadow-md'
                    : 'bg-[#0E121B] border-white/10 text-[#94A3B8] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-mono text-xs font-bold text-[#E0B45B]">Passo {sc.stepNum}</span>
                  <span className="text-[10px] text-[#64748B]">5.5s</span>
                </div>
                <p className="text-xs font-semibold text-white line-clamp-1">{sc.title}</p>
              </button>
            );
          })}

          <button
            type="button"
            onClick={playAllContinuous}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer col-span-2 sm:col-span-1 ${
              playbackMode === 'all'
                ? 'bg-[#E0B45B]/15 border-[#E0B45B] text-white shadow-md'
                : 'bg-[#0E121B] border-white/10 text-[#94A3B8] hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <span className="font-mono text-xs font-bold text-emerald-400">TODOS OS PASSOS</span>
              <span className="text-[10px] text-[#64748B]">22s</span>
            </div>
            <p className="text-xs font-semibold text-white">Vídeo Completo (1 ao 4)</p>
          </button>
        </div>
      </div>

      {/* Studio Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Script, Voice & Controls */}
        <div className="lg:col-span-5 space-y-5">
          {/* Active Screen Info Card */}
          <div className="bg-[#0E121B] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-[#E0B45B]/15 text-[#E0B45B] text-xs font-mono font-bold">
                Passo {playbackState.screen.stepNum} de 04
              </span>
              <span className="text-xs font-mono text-[#94A3B8]">
                {elapsedSec.toFixed(1)}s / {totalDurationSec.toFixed(0)}s
              </span>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-white mb-1">
                {playbackState.screen.title}
              </h3>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                {playbackState.screen.subtitle}
              </p>
            </div>

            {/* Checklist */}
            <div className="space-y-1.5 pt-1 border-t border-white/10">
              {playbackState.screen.bullets.map((b, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-[#94A3B8]">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>

            {/* Spoken voice script */}
            <div className="p-3 bg-[#07090E] border border-white/10 rounded-lg space-y-1">
              <span className="text-[11px] font-mono text-[#E0B45B] flex items-center gap-1.5">
                <Mic className="w-3 h-3" />
                Roteiro Falado pelo Narrador:
              </span>
              <p className="text-xs text-slate-300 italic">
                "{playbackState.screen.voiceScript}"
              </p>
            </div>
          </div>

          {/* Voice Narration Settings */}
          <div className="bg-[#0E121B] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#E0B45B]" />
                Narração Sincronizada
              </span>

              <button
                type="button"
                onClick={() => {
                  if (isNarrationActive) {
                    window.speechSynthesis?.cancel();
                    setIsNarrationActive(false);
                  } else {
                    setIsNarrationActive(true);
                    lastSpokenIndexRef.current = playbackState.screenIndex;
                    speakScene(playbackState.screenIndex);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isNarrationActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-white/10 text-[#94A3B8]'
                }`}
              >
                {isNarrationActive ? '🔊 Voz Ativada' : '🔇 Voz Muta'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#94A3B8]">Voz Neural</span>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#07090E] border border-white/15 text-white text-xs"
                >
                  <option value="pt-BR-AntonioNeural">Antônio (Masculino · Dinâmico)</option>
                  <option value="pt-BR-FranciscaNeural">Francisca (Feminino · Ágil)</option>
                  <option value="pt-BR-ThalitaNeural">Thalita (Reels & Jovens)</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#94A3B8]">Velocidade ({speechRate}x)</span>
                <input
                  type="range"
                  min="1.0"
                  max="1.4"
                  step="0.05"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className="w-full accent-[#E0B45B] cursor-pointer mt-1"
                />
              </label>
            </div>

            {/* Transport Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (isPlaying) {
                    window.speechSynthesis?.cancel();
                  } else if (isNarrationActive) {
                    lastSpokenIndexRef.current = playbackState.screenIndex;
                    speakScene(playbackState.screenIndex);
                  }
                  setIsPlaying((p) => !p);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Pausar' : 'Reproduzir'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setElapsedSec(0);
                  setIsPlaying(true);
                  lastSpokenIndexRef.current = 0;
                  if (isNarrationActive) speakScene(0);
                }}
                className="px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-bold transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {isExporting ? `Gravando ${exportProgress}%` : 'Exportar Vídeo (.mp4)'}
              </button>
            </div>

            {isExporting && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs text-[#E0B45B] font-mono">
                  <span>Renderizando quadros 3D a 30fps...</span>
                  <span>{exportProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E0B45B] transition-all duration-150"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            {exportedVideoUrl && !isExporting && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-between gap-3 text-xs">
                <span className="text-emerald-400 font-medium inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  Vídeo pronto para download!
                </span>
                <a
                  href={exportedVideoUrl}
                  download="reels-motion-3d-passo-a-passo.webm"
                  className="px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-600 text-[#090B10] font-bold transition-colors shrink-0"
                >
                  Baixar Novamente
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: 3D Motion Canvas Preview */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[380px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/20 bg-[#000000] shadow-2xl relative">
            <canvas ref={canvasRef} className="w-full h-full block object-contain" />
          </div>
          <p className="mt-3 text-xs text-[#94A3B8] text-center flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#E0B45B]" />
            Prévia de alta resolução em 1080 × 1920 (Padrão 9:16 Instagram Reels)
          </p>
        </div>
      </div>
    </div>
  );
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
