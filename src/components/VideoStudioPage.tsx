import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Maximize2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MOBILE_PDF_TAKE } from '../lib/mobilePdfTakeRenderer';
import { REEL_25S_VIDEO } from '../lib/reel25sData';
import { CLINICA_VICTOR_REEL } from '../lib/clinicaVictorReelData';

type StudioProjectId = 'clinica-36s' | 'reel-25s' | 'pdf-40s';

interface UnifiedScene {
  id: string;
  cueId: string;
  index: number;
  startSec: number;
  endSec: number;
  timeRange: string;
  stageTag: string;
  cameraLabel: string;
  onScreenText: string;
  narrationText: string;
  imageUrl: string;
}

interface UnifiedVideoProject {
  id: StudioProjectId;
  tabLabel: string;
  metaLabel: string;
  title: string;
  subtitle: string;
  durationSec: number;
  mp4Url: string;
  downloadUrl: string;
  filename: string;
  sizeLabel: string;
  coverUrl: string;
  coverDownloadUrl: string;
  coverFilename: string;
  defaultVoiceNotice: string;
  scenes: UnifiedScene[];
}

const PROJECTS: Record<StudioProjectId, UnifiedVideoProject> = {
  'clinica-36s': {
    id: 'clinica-36s',
    tabLabel: 'Clínicas 36s · Victor Dias',
    metaLabel: '36 Segundos · 6 Cenas · 100% Autoral · Vertical 9:16',
    title: CLINICA_VICTOR_REEL.title,
    subtitle: CLINICA_VICTOR_REEL.subtitle,
    durationSec: CLINICA_VICTOR_REEL.durationSec,
    mp4Url: CLINICA_VICTOR_REEL.mp4Url,
    downloadUrl: CLINICA_VICTOR_REEL.downloadUrl,
    filename: CLINICA_VICTOR_REEL.filename,
    sizeLabel: CLINICA_VICTOR_REEL.sizeLabel,
    coverUrl: CLINICA_VICTOR_REEL.coverUrl,
    coverDownloadUrl: CLINICA_VICTOR_REEL.coverDownloadUrl,
    coverFilename: CLINICA_VICTOR_REEL.coverFilename,
    defaultVoiceNotice: 'Voz oficial no MP4: Gemini Puck (PT-BR) sincronizada em 6 cenas · Sem direitos autorais',
    scenes: CLINICA_VICTOR_REEL.scenes.map((s) => ({
      id: s.id,
      cueId: s.cueId,
      index: s.index,
      startSec: s.startSec,
      endSec: s.endSec,
      timeRange: s.timeRange,
      stageTag: s.stageTag,
      cameraLabel: s.cameraLabel,
      onScreenText: s.onScreenText,
      narrationText: s.narrationText,
      imageUrl: s.imageUrl,
    })),
  },
  'reel-25s': {
    id: 'reel-25s',
    tabLabel: 'Vídeo 25s · Copia & Cola',
    metaLabel: '25 Segundos · 5 Cenas · Vertical 9:16',
    title: REEL_25S_VIDEO.title,
    subtitle: REEL_25S_VIDEO.subtitle,
    durationSec: REEL_25S_VIDEO.durationSec,
    mp4Url: REEL_25S_VIDEO.mp4Url,
    downloadUrl: REEL_25S_VIDEO.downloadUrl,
    filename: REEL_25S_VIDEO.filename,
    sizeLabel: REEL_25S_VIDEO.sizeLabel,
    coverUrl: REEL_25S_VIDEO.coverUrl,
    coverDownloadUrl: REEL_25S_VIDEO.coverDownloadUrl,
    coverFilename: REEL_25S_VIDEO.coverFilename,
    defaultVoiceNotice: 'Voz oficial no MP4: Gemini Puck (PT-BR) sincronizada em 5 cenas de 5s',
    scenes: REEL_25S_VIDEO.scenes.map((s) => ({
      id: s.id,
      cueId: s.cueId,
      index: s.index,
      startSec: s.startSec,
      endSec: s.endSec,
      timeRange: s.timeRange,
      stageTag: s.stageTag,
      cameraLabel: s.cameraLabel,
      onScreenText: s.onScreenText,
      narrationText: s.narrationText,
      imageUrl: s.imageUrl,
    })),
  },
  'pdf-40s': {
    id: 'pdf-40s',
    tabLabel: 'Guias PDF 40s',
    metaLabel: '40 Segundos · 5 Cenas · Vertical 9:16',
    title: MOBILE_PDF_TAKE.title,
    subtitle: MOBILE_PDF_TAKE.subtitle,
    durationSec: MOBILE_PDF_TAKE.durationSec,
    mp4Url: '/dev-celular-pdf-40s.mp4',
    downloadUrl: '/api/video/download/dev-celular-pdf-40s.mp4',
    filename: 'dev-celular-pdf-40s.mp4',
    sizeLabel: '15.0 MB',
    coverUrl: '/capa-dev-celular-pdf-9x16.jpg',
    coverDownloadUrl: '/api/video/download/capa-dev-celular-pdf-9x16.jpg',
    coverFilename: 'capa-dev-celular-pdf-9x16.jpg',
    defaultVoiceNotice: 'Narração PT-BR sincronizada no MP4',
    scenes: MOBILE_PDF_TAKE.scenes.map((s) => ({
      id: s.id,
      cueId: `mobilepdf-${s.id}`,
      index: s.index,
      startSec: s.startSec,
      endSec: s.endSec,
      timeRange: s.timeRange,
      stageTag: s.chapterTag,
      cameraLabel: s.cameraLabel,
      onScreenText: s.subtitleChunks.join(' '),
      narrationText: s.text,
      imageUrl: s.imageUrl,
    })),
  },
};

function decodeBase64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function formatSec(sec: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
}

export function VideoStudioPage() {
  const [selectedId, setSelectedId] = useState<StudioProjectId>('clinica-36s');
  const activeProject = PROJECTS[selectedId];

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(activeProject.durationSec);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [puckStatus, setPuckStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [puckError, setPuckError] = useState<string | null>(null);
  const [usePuckAudio, setUsePuckAudio] = useState<boolean>(false);

  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const puckBuffersRef = useRef<(AudioBuffer | null)[]>([]);
  const puckSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const lastPuckCueRef = useRef<number>(-1);

  const stopPuckSource = useCallback(() => {
    if (puckSourceRef.current) {
      try {
        puckSourceRef.current.stop();
      } catch {
        // Already stopped
      }
      puckSourceRef.current.disconnect();
      puckSourceRef.current = null;
    }
    lastPuckCueRef.current = -1;
  }, []);

  useEffect(() => {
    return () => {
      stopPuckSource();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopPuckSource]);

  const handleSelectProject = (id: StudioProjectId) => {
    if (id === selectedId) return;
    stopPuckSource();
    if (videoRef.current) {
      videoRef.current.pause();
    }
    puckBuffersRef.current = [];
    setPuckStatus('idle');
    setPuckError(null);
    setUsePuckAudio(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(PROJECTS[id].durationSec);
    setShareFeedback(null);
    setSelectedId(id);
  };

  const activeCueIndex = useMemo(() => {
    const idx = activeProject.scenes.findIndex(
      (c) => currentTime >= c.startSec && currentTime < c.endSec,
    );
    return idx >= 0 ? idx : activeProject.scenes.length - 1;
  }, [activeProject.scenes, currentTime]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const puckActive = usePuckAudio && puckStatus === 'ready';
    video.muted = isMuted || puckActive;
  }, [isMuted, puckStatus, usePuckAudio]);

  useEffect(() => {
    const puckActive = usePuckAudio && puckStatus === 'ready' && isPlaying && !isMuted;
    if (!puckActive) {
      stopPuckSource();
      return;
    }

    if (lastPuckCueRef.current === activeCueIndex) return;

    stopPuckSource();
    const ctx = audioCtxRef.current;
    const buffer = puckBuffersRef.current[activeCueIndex];
    const scene = activeProject.scenes[activeCueIndex];
    if (!ctx || !buffer || !scene) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const offset = Math.max(0, currentTime - scene.startSec);
    if (offset >= buffer.duration - 0.05) {
      lastPuckCueRef.current = activeCueIndex;
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start(0, offset);
    puckSourceRef.current = src;
    lastPuckCueRef.current = activeCueIndex;
  }, [
    activeCueIndex,
    activeProject.scenes,
    currentTime,
    isMuted,
    isPlaying,
    puckStatus,
    stopPuckSource,
    usePuckAudio,
  ]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    stopPuckSource();
    video.currentTime = 0;
    setCurrentTime(0);
    video.play().catch(() => {});
  };

  const handleSeek = (sec: number) => {
    const video = videoRef.current;
    if (!video) return;
    stopPuckSource();
    video.currentTime = sec;
    setCurrentTime(sec);
  };

  const jumpToScene = (sec: number) => {
    const video = videoRef.current;
    if (!video) return;
    stopPuckSource();
    video.currentTime = sec;
    setCurrentTime(sec);
    video.play().catch(() => {});
  };

  const handleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {});
    }
  };

  const handleSynthesizePuck = async () => {
    setPuckStatus('loading');
    setPuckError(null);
    stopPuckSource();

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;

      const decodedBuffers: (AudioBuffer | null)[] = [];
      for (const scene of activeProject.scenes) {
        const res = await fetch('/api/tts/cue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: scene.narrationText,
            voice: 'Puck',
            stageTag: scene.stageTag,
            cueId: scene.cueId,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          audioBase64?: string;
          error?: string;
        };
        if (!res.ok || !data.audioBase64) {
          throw new Error(
            data.error || `Falha ao gerar voz Puck na cena ${scene.index + 1} (HTTP ${res.status}).`,
          );
        }
        const rawBuf = decodeBase64ToArrayBuffer(data.audioBase64);
        const audioBuf = await ctx.decodeAudioData(rawBuf);
        decodedBuffers.push(audioBuf);
      }

      puckBuffersRef.current = decodedBuffers;
      setPuckStatus('ready');
      setUsePuckAudio(true);
      jumpToScene(0);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro desconhecido ao carregar voz Gemini Puck.';
      setPuckStatus('error');
      setPuckError(msg);
      setUsePuckAudio(false);
    }
  };

  const handleCopyScript = async () => {
    const formatted = activeProject.scenes
      .map(
        (s) =>
          `CENA ${s.index + 1} (${s.timeRange})\nTela: ${s.onScreenText}\nNarração: ${s.narrationText}`,
      )
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2400);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleNativeShare = async () => {
    setShareFeedback(null);
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    const absoluteUrl = `${window.location.origin}${activeProject.mp4Url}`;

    try {
      if (typeof nav.share === 'function') {
        const res = await fetch(activeProject.mp4Url);
        if (res.ok) {
          const blob = await res.blob();
          const file = new File([blob], activeProject.filename, { type: 'video/mp4' });
          if (!nav.canShare || nav.canShare({ files: [file] })) {
            await nav.share({
              files: [file],
              title: activeProject.title,
              text: 'Vídeo 9:16 vertical pronto para Instagram Reels, TikTok e Shorts',
            });
            setShareFeedback('Compartilhado com sucesso!');
            return;
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setShareFeedback('Link do vídeo copiado! Cole no WhatsApp ou abra em nova aba para salvar.');
    } catch {
      setShareFeedback(absoluteUrl);
    }
  };

  const handleCopyLink = async () => {
    const absoluteUrl = `${window.location.origin}${activeProject.mp4Url}`;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setShareFeedback('Link direto do vídeo MP4 copiado!');
    } catch {
      setShareFeedback(absoluteUrl);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080f] text-slate-100 antialiased flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-[#06080f]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white truncate">
              Estúdio Reels 9:16 · Narração Puck
            </span>
          </div>

          <a
            href={activeProject.downloadUrl}
            download={activeProject.filename}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shadow-md cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Baixar MP4 ({activeProject.sizeLabel})</span>
            <span className="sm:hidden">Baixar MP4</span>
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column on Desktop (Below video on mobile): Selector + Info + Download + Controls + Script */}
          <div className="order-2 lg:order-1 lg:col-span-6 space-y-6">
            {/* Project Switcher */}
            <div
              role="tablist"
              aria-label="Escolher vídeo do estúdio"
              className="inline-flex flex-wrap p-1 rounded-xl bg-[#0d121d] border border-white/10 gap-1"
            >
              {(Object.keys(PROJECTS) as StudioProjectId[]).map((id) => {
                const proj = PROJECTS[id];
                const isSelected = id === selectedId;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectProject(id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {proj.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 tabular-nums">
                <span>{activeProject.metaLabel}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                {activeProject.title}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">{activeProject.subtitle}</p>
            </div>

            <section
              aria-label="Download e compartilhamento do vídeo MP4"
              className="bg-emerald-950/35 border border-emerald-400/40 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <Check className="w-4 h-4" />
                  MP4 Oficial Pronto ({activeProject.sizeLabel})
                </div>
                <span className="text-xs font-mono text-emerald-200/90 font-semibold">
                  1080×1920 · Voz Puck sincronizada
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={activeProject.downloadUrl}
                  download={activeProject.filename}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shadow-md cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Baixar Vídeo MP4
                </a>

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer shadow-md"
                >
                  <Share2 className="w-4 h-4" />
                  Compartilhar / WhatsApp
                </button>

                <a
                  href={activeProject.mp4Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  Abrir em Nova Aba
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  Copiar Link MP4
                </button>
              </div>

              {shareFeedback && (
                <p className="text-xs text-cyan-200 leading-relaxed font-medium">{shareFeedback}</p>
              )}

              <p className="text-xs text-slate-300 leading-relaxed bg-black/40 p-3 rounded-lg border border-white/10">
                Toque em <strong>Baixar Vídeo MP4</strong> para salvar{' '}
                <code>{activeProject.filename}</code> com narração <strong>Puck</strong> sincronizada
                pronta para postar em <strong>Reels, TikTok e Shorts</strong>.
              </p>
            </section>

            {/* 9:16 Cover JPG */}
            <section
              aria-label="Capa para Reels e TikTok"
              className="bg-[#0d121d] border border-white/10 rounded-xl p-5 flex items-center gap-4"
            >
              <a
                href={activeProject.coverUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-20 shrink-0 aspect-[9/16] rounded-lg overflow-hidden border border-emerald-400/40 bg-black shadow-lg"
              >
                <img
                  src={activeProject.coverUrl}
                  alt={`Capa 9:16 — ${activeProject.title}`}
                  className="w-full h-full object-cover"
                />
              </a>
              <div className="space-y-2 min-w-0 flex-1">
                <div className="text-sm font-bold text-white">Capa 9:16 em Alta Definição</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Extraída diretamente do quadro inicial sem cortes nem marca d’água.
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={activeProject.coverDownloadUrl}
                    download={activeProject.coverFilename}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar Capa JPG
                  </a>
                  <a
                    href={activeProject.coverUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Ver Capa
                  </a>
                </div>
              </div>
            </section>

            {/* Playback Timeline Controls */}
            <div className="bg-[#0d121d] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 text-xs font-mono tabular-nums text-slate-300">
                <span>
                  {formatSec(currentTime)} / {formatSec(duration)}
                </span>
                <span className="text-emerald-400 truncate">
                  {usePuckAudio && puckStatus === 'ready'
                    ? 'Faixa isolada: Gemini Puck Web Audio'
                    : activeProject.defaultVoiceNotice}
                </span>
              </div>

              <input
                type="range"
                aria-label="Linha do tempo do vídeo"
                min={0}
                max={duration}
                step={0.1}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? 'Pausar' : 'Reproduzir'}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reiniciar
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isMuted
                      ? 'bg-white/10 text-slate-300'
                      : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {isMuted ? 'Áudio mudo' : 'Áudio ligado'}
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  Tela Cheia
                </button>
              </div>
            </div>

            {/* Puck Audio Isolation / Re-sync Check */}
            <div className="bg-[#0d121d] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Mic className="w-3.5 h-3.5 text-cyan-400" />
                    Voz Gemini Puck (PT-BR) Sincronizada
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    A voz Puck já vem embutida no arquivo MP4 final em perfeita sincronia com as{' '}
                    {activeProject.scenes.length} cenas. Você também pode isolar as{' '}
                    {activeProject.scenes.length} faixas abaixo.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {puckStatus === 'ready' && (
                    <button
                      type="button"
                      onClick={() => {
                        stopPuckSource();
                        setUsePuckAudio((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {usePuckAudio ? 'Usar áudio do MP4' : 'Usar Puck Web Audio'}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={puckStatus === 'loading'}
                    onClick={handleSynthesizePuck}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {puckStatus === 'loading' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    {puckStatus === 'loading'
                      ? 'Carregando Puck…'
                      : puckStatus === 'ready'
                        ? 'Recarregar Cues Puck'
                        : 'Ouvir Cues Puck Isolados'}
                  </button>
                </div>
              </div>

              {puckStatus === 'error' && puckError && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-950/50 border border-amber-400/40 p-3 text-xs text-amber-200 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <span>
                    <strong>Aviso:</strong> {puckError} A narração Puck embutida no MP4 continua
                    funcionando normalmente.
                  </span>
                </div>
              )}
            </div>

            {/* 5-Scene Script Breakdown */}
            <div className="bg-[#0d121d] border border-white/10 rounded-xl overflow-hidden">
              <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    {activeProject.scenes.length} Cenas Sincronizadas ({activeProject.durationSec}s)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Toque em qualquer cena para pular o vídeo e a narração para o ponto exato
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedScript ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedScript ? 'Copiado!' : 'Copiar roteiro'}
                </button>
              </div>

              <div className="divide-y divide-white/10">
                {activeProject.scenes.map((scene, idx) => {
                  const isActive = activeCueIndex === idx;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => jumpToScene(scene.startSec)}
                      className={`w-full text-left px-4 py-3.5 space-y-1.5 transition-colors cursor-pointer ${
                        isActive ? 'bg-emerald-500/12' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                        <span className={isActive ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                          {scene.timeRange}
                        </span>
                        <span className="font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-400/30">
                          {scene.stageTag}
                        </span>
                      </div>
                      <div className="text-xs font-bold tracking-wide text-amber-300 uppercase">
                        {scene.onScreenText}
                      </div>
                      <p
                        className={`text-sm leading-relaxed ${
                          isActive ? 'text-white font-medium' : 'text-slate-300'
                        }`}
                      >
                        “{scene.narrationText}”
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Video Column */}
          <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center lg:sticky lg:top-24">
            <div
              ref={playerContainerRef}
              className="w-full max-w-[360px] sm:max-w-[400px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/20 bg-black shadow-2xl"
            >
              <video
                key={activeProject.mp4Url}
                ref={videoRef}
                src={activeProject.mp4Url}
                poster={activeProject.coverUrl}
                controls
                playsInline
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => {
                  setIsPlaying(false);
                  stopPuckSource();
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  stopPuckSource();
                }}
                onSeeked={(e) => {
                  stopPuckSource();
                  setCurrentTime(e.currentTarget.currentTime);
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => {
                  if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                    setDuration(e.currentTarget.duration);
                  }
                }}
                onVolumeChange={(e) => {
                  if (!(usePuckAudio && puckStatus === 'ready')) {
                    setIsMuted(e.currentTarget.muted);
                  }
                }}
                className="w-full h-full object-contain bg-black"
              />
            </div>

            {/* Scene Quick Preview Strip */}
            <div
              className={`mt-3 w-full max-w-[360px] sm:max-w-[400px] grid gap-2 ${
                activeProject.scenes.length === 6 ? 'grid-cols-6' : 'grid-cols-5'
              }`}
            >
              {activeProject.scenes.map((scene, idx) => {
                const isActive = activeCueIndex === idx;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    aria-label={`Ver cena ${idx + 1}: ${scene.onScreenText}`}
                    onClick={() => jumpToScene(scene.startSec)}
                    className={`relative aspect-[9/16] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                      isActive
                        ? 'border-emerald-400 ring-2 ring-emerald-400/50 scale-[1.02]'
                        : 'border-white/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={scene.imageUrl}
                      alt={`Cena ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[10px] font-mono text-white py-0.5 text-center">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-slate-400 font-mono tabular-nums text-center">
              1080 × 1920 (9:16) · 30fps · H.264/AAC · Voz Puck integrada
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>Estúdio Reels 9:16 · Narração Gemini Puck sincronizada</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/servicos" className="text-emerald-300 hover:text-white transition-colors">
              Victor Dias · Engenharia Web
            </a>
            <span aria-hidden="true">·</span>
            <a href="/mentoria" className="text-slate-300 hover:text-white transition-colors">
              Código Zero Mentoria
            </a>
            <span aria-hidden="true">·</span>
            <a href="/formacaopro" className="text-cyan-400 hover:text-white transition-colors">
              Formação Pro
            </a>
            <span aria-hidden="true">·</span>
            <a href="/mirante" className="hover:text-white transition-colors">
              Loja Mirante
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
