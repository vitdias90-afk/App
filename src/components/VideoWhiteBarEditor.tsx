import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crop,
  Download,
  Eye,
  Film,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Sliders,
  Smartphone,
  Sparkles,
  Upload,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

export const VIRAL_REELS_CAPTION = `Você ainda acha que precisa de um computador de R$ 5.000 para programar e vender sites? 🤯👇

A verdade é que hoje, com o seu próprio celular Android no bolso e a ferramenta certa (Termux + IA), você cria sites profissionais, vitrines virtuais e robôs de atendimento que geram Pix 24 horas por dia.

Sem precisar decorar linhas de código difíceis. É tudo no método "copia e cola".

📲 O PASSO A PASSO EXATO:
1️⃣ Passo 1: Abrir o terminal no Android e ativar o ambiente Termux.
2️⃣ Passo 2: Copiar os comandos prontos e colar sem erro.
3️⃣ Passo 3: Colocar o robô inteligente no WhatsApp para atender 24h.
4️⃣ Passo 4: Gerar cobranças Pix automáticas e receber na conta.

🔥 Quer ter acesso aos comandos prontos e o método completo?

👉 Comente "EU QUERO" aqui embaixo que eu te envio o tutorial completo na sua DM agora mesmo!

(Ou clique no link da bio para garantir sua vaga na Formação Pro).

#programacao #desenvolvimentoweb #termux #programador #rendaextra #tecnologia #botwhatsapp #marketingdigital #criacaodesites #inteligenciaartificial #vendasonline #empreendedorismo #devmobile #formacaopro #reelsbrasil #viralreels`;

type FramingMode = 'framed-reels' | 'crop-16-9' | 'fill-9-16';

interface VideoWhiteBarEditorProps {
  initialVideoSrc?: string;
}

export function VideoWhiteBarEditor({ initialVideoSrc }: VideoWhiteBarEditorProps) {
  const [videoSrc, setVideoSrc] = useState<string>(
    initialVideoSrc || '/video-termux-limpo-9x16.mp4'
  );
  const [fileName, setFileName] = useState<string>('video-com-barra-branca.mp4');
  const [framingMode, setFramingMode] = useState<FramingMode>('framed-reels');
  const [cropActivePercent, setCropActivePercent] = useState<number>(47); // Cut off bottom 53% white bar
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  // Editable cover branding
  const [topBadge, setTopBadge] = useState<string>('MÉTODO CÓDIGO ZERO · FORMAÇÃO PRO');
  const [headlineTop, setHeadlineTop] = useState<string>('SITES, APPS & BOT PIX 24H');
  const [headlineSub, setHeadlineSub] = useState<string>('Crie e venda direto do celular sem computador');
  const [ctaText, setCtaText] = useState<string>('Comente "EU QUERO" para receber os comandos');

  // Export recording state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(VIRAL_REELS_CAPTION);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      setCopiedCaption(false);
    }
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const audioDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  // Handle local video upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoSrc.startsWith('blob:')) {
      URL.revokeObjectURL(videoSrc);
    }
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setFileName(file.name);
    setCurrentTime(0);
    setIsPlaying(false);
    setExportedUrl(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      if (videoSrc.startsWith('blob:')) {
        URL.revokeObjectURL(videoSrc);
      }
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setFileName(file.name);
      setCurrentTime(0);
      setIsPlaying(false);
      setExportedUrl(null);
    }
  };

  // Video metadata
  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    if (duration > 0 && isExporting) {
      const pct = Math.min(100, Math.round((v.currentTime / duration) * 100));
      setExportProgress(pct);
    }
  };

  // Render loop onto canvas
  useEffect(() => {
    let animId = 0;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      // Dimensions depending on mode
      let targetW = 1080;
      let targetH = 1920;
      if (framingMode === 'crop-16-9') {
        targetW = 1920;
        targetH = 1080;
      }

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const vw = video.videoWidth || 1080;
      const vh = video.videoHeight || 1920;
      // Calculate active crop height (cutting away bottom white portion)
      const activeCropHeight = Math.max(50, Math.min(vh, vh * (cropActivePercent / 100)));

      if (framingMode === 'crop-16-9') {
        // Pure horizontal widescreen crop: Fill 1920x1080 with active video
        ctx.fillStyle = '#07090E';
        ctx.fillRect(0, 0, targetW, targetH);

        try {
          ctx.drawImage(
            video,
            0,
            0,
            vw,
            activeCropHeight,
            0,
            0,
            targetW,
            targetH
          );
        } catch {
          // Video frame not ready
        }
      } else if (framingMode === 'fill-9-16') {
        // Scaled portrait zoom to fill 9:16
        ctx.fillStyle = '#07090E';
        ctx.fillRect(0, 0, targetW, targetH);

        try {
          const scale = Math.max(targetW / vw, targetH / activeCropHeight);
          const dw = vw * scale;
          const dh = activeCropHeight * scale;
          const dx = (targetW - dw) / 2;
          const dy = (targetH - dh) / 2;

          ctx.drawImage(
            video,
            0,
            0,
            vw,
            activeCropHeight,
            dx,
            dy,
            dw,
            dh
          );
        } catch {
          // ignore
        }
      } else {
        // MODE 1: Framed Reels 9:16 (Replacing the white bottom with high-end tech cover)
        // 1. Deep sleek background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, targetH);
        bgGrad.addColorStop(0, '#06080D');
        bgGrad.addColorStop(0.35, '#0B111E');
        bgGrad.addColorStop(0.75, '#0D1424');
        bgGrad.addColorStop(1, '#05070A');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, targetW, targetH);

        // Tech grid lines
        ctx.strokeStyle = 'rgba(224, 180, 91, 0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x < targetW; x += 90) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, targetH);
          ctx.stroke();
        }
        for (let y = 0; y < targetH; y += 90) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(targetW, y);
          ctx.stroke();
        }

        // Top ambient cyan/gold aura glow
        const glowTop = ctx.createRadialGradient(targetW / 2, 280, 50, targetW / 2, 280, 500);
        glowTop.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
        glowTop.addColorStop(0.6, 'rgba(224, 180, 91, 0.08)');
        glowTop.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glowTop;
        ctx.fillRect(0, 0, targetW, 700);

        // --- TOP BANNER (Safe Zone y: 220 to 520) ---
        ctx.textAlign = 'center';

        // Badge pill
        ctx.fillStyle = 'rgba(224, 180, 91, 0.15)';
        const badgeW = 680;
        const badgeX = (targetW - badgeW) / 2;
        drawRoundRect(ctx, badgeX, 230, badgeW, 52, 26);
        ctx.fill();
        ctx.strokeStyle = '#E0B45B';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = '700 24px "JetBrains Mono", monospace';
        ctx.fillStyle = '#E0B45B';
        ctx.fillText(topBadge, targetW / 2, 265);

        // Main Catchy Headline
        ctx.font = '800 68px "Outfit", "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 18;
        ctx.fillText(headlineTop, targetW / 2, 360);
        ctx.shadowBlur = 0;

        // Subtitle
        ctx.font = '500 30px "DM Sans", sans-serif';
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(headlineSub, targetW / 2, 420);

        // --- CENTER ACTIVE VIDEO FRAME (Cuts off all white parts!) ---
        const frameW = 980;
        // Ratio of cropped video: vw / activeCropHeight
        const cropAspect = vw / activeCropHeight;
        const frameH = Math.min(760, Math.round(frameW / cropAspect));
        const frameX = (targetW - frameW) / 2;
        const frameY = 470;

        // Subtle glowing border around phone/video
        ctx.shadowColor = 'rgba(56, 189, 248, 0.4)';
        ctx.shadowBlur = 30;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3;
        drawRoundRect(ctx, frameX - 4, frameY - 4, frameW + 8, frameH + 8, 22);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Background of mockup
        ctx.fillStyle = '#000000';
        drawRoundRect(ctx, frameX, frameY, frameW, frameH, 18);
        ctx.fill();

        // Clip and draw active video portion
        ctx.save();
        ctx.beginPath();
        drawRoundRect(ctx, frameX, frameY, frameW, frameH, 18);
        ctx.clip();

        try {
          ctx.drawImage(
            video,
            0,
            0,
            vw,
            activeCropHeight,
            frameX,
            frameY,
            frameW,
            frameH
          );
        } catch {
          // ignore
        }
        ctx.restore();

        // --- BOTTOM STEPS & CTA CARD (Replaces the ugly white space) ---
        const cardW = 980;
        const cardX = (targetW - cardW) / 2;
        const cardY = frameY + frameH + 40;
        const cardH = 1760 - cardY;

        ctx.fillStyle = 'rgba(11, 17, 30, 0.94)';
        drawRoundRect(ctx, cardX, cardY, cardW, cardH, 26);
        ctx.fill();
        ctx.strokeStyle = 'rgba(224, 180, 91, 0.40)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Steps Title
        ctx.textAlign = 'left';
        ctx.font = '700 28px "Outfit", sans-serif';
        ctx.fillStyle = '#E0B45B';
        ctx.fillText('PASSO A PASSO DA FORMAÇÃO PRO', cardX + 44, cardY + 54);

        const steps = [
          { num: '01', title: 'Termux no Bolso', desc: 'Terminal configurado no seu celular Android' },
          { num: '02', title: 'Copia e Cola Sem Erro', desc: 'Comandos mastigados que rodam de primeira' },
          { num: '03', title: 'Robô no WhatsApp', desc: 'Atendimento automático 24h respondendo clientes' },
          { num: '04', title: 'Vendas no Pix', desc: 'Receba direto na sua conta bancária na hora' },
        ];

        steps.forEach((st, idx) => {
          const sy = cardY + 115 + idx * 72;
          // Step number badge
          ctx.fillStyle = 'rgba(224, 180, 91, 0.15)';
          drawRoundRect(ctx, cardX + 44, sy - 24, 52, 44, 10);
          ctx.fill();
          ctx.strokeStyle = '#E0B45B';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = '700 20px "JetBrains Mono", monospace';
          ctx.fillStyle = '#E0B45B';
          ctx.textAlign = 'center';
          ctx.fillText(st.num, cardX + 70, sy + 6);

          // Step label
          ctx.textAlign = 'left';
          ctx.font = '700 24px "Outfit", sans-serif';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(st.title, cardX + 112, sy - 2);

          ctx.font = '400 20px "DM Sans", sans-serif';
          ctx.fillStyle = '#94A3B8';
          ctx.fillText(st.desc, cardX + 112, sy + 22);
        });

        // CTA Pill Button at bottom
        const ctaW = cardW - 88;
        const ctaX = cardX + 44;
        const ctaY = cardY + cardH - 100;
        ctx.fillStyle = '#E0B45B';
        drawRoundRect(ctx, ctaX, ctaY, ctaW, 72, 18);
        ctx.fill();

        ctx.font = '800 28px "Outfit", sans-serif';
        ctx.fillStyle = '#090B10';
        ctx.textAlign = 'center';
        ctx.fillText(ctaText, ctaX + ctaW / 2, ctaY + 46);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [framingMode, cropActivePercent, topBadge, headlineTop, headlineSub, ctaText]);

  // Audio & playback toggle
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleRestart = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play();
    setIsPlaying(true);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  // Export video with audio
  const handleExport = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    setExportError(null);
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setExportError('Seu navegador não suporta gravação direta de canvas. Recomendamos o Chrome ou Edge.');
      return;
    }

    try {
      const canvasStream = canvas.captureStream(30);

      // Setup audio routing via AudioContext so video audio is recorded
      let tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      try {
        if (!audioContextRef.current) {
          const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioContextRef.current = new AudioContextClass();
        }
        const actx = audioContextRef.current;
        if (actx.state === 'suspended') {
          actx.resume();
        }

        if (!audioSourceRef.current) {
          audioSourceRef.current = actx.createMediaElementSource(video);
          audioDestRef.current = actx.createMediaStreamDestination();
          audioSourceRef.current.connect(audioDestRef.current);
          audioSourceRef.current.connect(actx.destination);
        }

        if (audioDestRef.current) {
          const audioTracks = audioDestRef.current.stream.getAudioTracks();
          if (audioTracks.length > 0) {
            tracks.push(audioTracks[0]);
          }
        }
      } catch {
        // Fallback to video captureStream audio if available
        const vAny = video as unknown as { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream };
        const vStream = vAny.captureStream?.() || vAny.mozCaptureStream?.();
        if (vStream && vStream.getAudioTracks().length > 0) {
          tracks.push(vStream.getAudioTracks()[0]);
        }
      }

      const combinedStream = new MediaStream(tracks);
      const mimeCandidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4',
      ];
      const selectedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));

      const recorder = selectedMime
        ? new MediaRecorder(combinedStream, { mimeType: selectedMime, videoBitsPerSecond: 6_000_000 })
        : new MediaRecorder(combinedStream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blobType = selectedMime || 'video/webm';
        const blob = new Blob(chunks, { type: blobType });
        const url = URL.createObjectURL(blob);
        setExportedUrl(url);
        setIsExporting(false);
        setExportProgress(100);

        const ext = blobType.includes('mp4') ? 'mp4' : 'webm';
        const a = document.createElement('a');
        a.href = url;
        a.download = `video-sem-barra-branca-reels.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };

      recorderRef.current = recorder;
      setIsExporting(true);
      setExportProgress(0);

      video.currentTime = 0;
      video.muted = false;
      setIsMuted(false);
      video.play().then(() => {
        recorder.start(250);
        setIsPlaying(true);
      });

      // Stop recorder when video finishes
      const handleEnded = () => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
        video.removeEventListener('ended', handleEnded);
      };
      video.addEventListener('ended', handleEnded);
    } catch {
      setIsExporting(false);
      setExportError('Erro ao iniciar a gravação do vídeo.');
    }
  }, []);

  const cancelExport = () => {
    const rec = recorderRef.current;
    if (rec && rec.state === 'recording') {
      rec.onstop = null;
      rec.stop();
    }
    setIsExporting(false);
    setExportProgress(0);
  };

  return (
    <div className="bg-[#0B0E14] border border-[#E0B45B]/30 rounded-2xl p-6 sm:p-8 space-y-8">
      {/* Hidden processing video */}
      <video
        ref={videoRef}
        src={videoSrc}
        crossOrigin="anonymous"
        playsInline
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        className="hidden"
      />

      {/* Header with Explanation of Fix */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#E0B45B]/15 text-[#E0B45B] text-xs font-mono font-semibold">
          <Scissors className="w-4 h-4" />
          Cortador & Enquadrador Pro · Remover Barra Branca
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Elimine a parte branca e transforme seu vídeo em um Reels Profissional
        </h2>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          O seu vídeo original continha a animação na parte superior e um bloco branco vazio embaixo.
          Aqui você pode cortar a parte branca ou envelopar o vídeo com a capa oficial e o passo a passo da mentoria!
        </p>
      </div>

      {/* Upload Zone & Quick Sample Button */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="border-2 border-dashed border-white/20 hover:border-[#E0B45B]/60 transition-colors rounded-xl p-5 sm:p-6 bg-[#0E121B] flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#E0B45B]/20 text-[#E0B45B] flex items-center justify-center shrink-0">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {fileName ? fileName : 'Arraste o vídeo com a barra branca aqui'}
            </p>
            <p className="text-xs text-[#94A3B8]">
              Formatos MP4, WEBM ou MOV · Duração de 40s a 65s
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Escolher Meu Vídeo
          </button>
          <button
            type="button"
            onClick={() => {
              setVideoSrc('/public/assets/aistudio/video2_com_legendas_32eab659.mp4');
              setFileName('demo-mentoria-celular.mp4');
              setCropActivePercent(47);
            }}
            className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Usar Vídeo Modelo
          </button>
        </div>
      </div>

      {/* Mode Selectors */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">
          Escolha como deseja corrigir o vídeo:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setFramingMode('framed-reels')}
            className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
              framingMode === 'framed-reels'
                ? 'bg-[#E0B45B]/10 border-[#E0B45B] text-white shadow-lg shadow-[#E0B45B]/10'
                : 'bg-[#0E121B] border-white/10 text-[#94A3B8] hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-[#E0B45B]" />
              <span className="text-xs font-bold text-white uppercase">Opção 1 · Enquadramento Pro 9:16</span>
            </div>
            <p className="text-xs leading-relaxed text-[#CBD5E1]">
              Corta a barra branca e adiciona a capa neon escura, títulos impactantes e o card do passo a passo 1 ao 4.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFramingMode('crop-16-9')}
            className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
              framingMode === 'crop-16-9'
                ? 'bg-[#E0B45B]/10 border-[#E0B45B] text-white shadow-lg shadow-[#E0B45B]/10'
                : 'bg-[#0E121B] border-white/10 text-[#94A3B8] hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Crop className="w-4 h-4 text-[#E0B45B]" />
              <span className="text-xs font-bold text-white uppercase">Opção 2 · Corte Puro 16:9</span>
            </div>
            <p className="text-xs leading-relaxed text-[#CBD5E1]">
              Elimina 100% da barra branca inferior, exportando apenas a animação limpa em alta definição horizontal.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFramingMode('fill-9-16')}
            className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
              framingMode === 'fill-9-16'
                ? 'bg-[#E0B45B]/10 border-[#E0B45B] text-white shadow-lg shadow-[#E0B45B]/10'
                : 'bg-[#0E121B] border-white/10 text-[#94A3B8] hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Maximize2 className="w-4 h-4 text-[#E0B45B]" />
              <span className="text-xs font-bold text-white uppercase">Opção 3 · Zoom Vertical 9:16</span>
            </div>
            <p className="text-xs leading-relaxed text-[#CBD5E1]">
              Amplia a animação para preencher toda a tela vertical do Reels, sem bordas nem barras.
            </p>
          </button>
        </div>
      </div>

      {/* Slider for Fine-Tuning the Cut Above the White Bar */}
      <div className="bg-[#0E121B] border border-white/10 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <label className="text-xs font-semibold text-white flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-[#E0B45B]" />
            Ajuste da altura do corte (onde a barra branca começa):
          </label>
          <span className="text-xs font-mono font-bold text-[#E0B45B] bg-[#E0B45B]/10 px-2.5 py-1 rounded-md">
            Cortando {100 - cropActivePercent}% inferior (barra branca)
          </span>
        </div>

        <input
          type="range"
          min="30"
          max="80"
          step="1"
          value={cropActivePercent}
          onChange={(e) => setCropActivePercent(Number(e.target.value))}
          className="w-full accent-[#E0B45B] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono text-[#64748B]">
          <span>Corte mais alto (30%)</span>
          <span className="text-emerald-400 font-semibold">Ponto ideal do vídeo (~47%)</span>
          <span>Corte mais baixo (80%)</span>
        </div>
      </div>

      {/* Main Studio Viewport & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Customization Options if in Framed Mode */}
        <div className="lg:col-span-5 space-y-4">
          {framingMode === 'framed-reels' ? (
            <div className="bg-[#0E121B] border border-white/10 rounded-xl p-5 space-y-4">
              <p className="text-xs font-bold text-[#E0B45B] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Textos da Capa e do Enquadramento
              </p>

              <label className="block space-y-1">
                <span className="text-xs text-[#94A3B8]">Etiqueta Superior (Badge)</span>
                <input
                  type="text"
                  value={topBadge}
                  onChange={(e) => setTopBadge(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090E] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-[#94A3B8]">Título Principal de Alta Atenção</span>
                <input
                  type="text"
                  value={headlineTop}
                  onChange={(e) => setHeadlineTop(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090E] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-[#94A3B8]">Subtítulo Explicativo</span>
                <input
                  type="text"
                  value={headlineSub}
                  onChange={(e) => setHeadlineSub(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090E] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-[#94A3B8]">Botão de Chamada para Ação (CTA)</span>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07090E] border border-white/15 text-xs text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </label>
            </div>
          ) : (
            <div className="bg-[#0E121B] border border-white/10 rounded-xl p-5 space-y-3 text-xs text-[#94A3B8]">
              <p className="font-semibold text-white">Visualização em Tempo Real</p>
              <p>
                O recorte está configurado para descartar a barra branca vazia e focar exclusivamente
                nos gráficos dinâmicos do celular, bots e código.
              </p>
            </div>
          )}

          {/* Transport & Record Card */}
          <div className="bg-[#0E121B] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-[#94A3B8]">
                {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? 'Desmutar' : 'Mutar áudio'}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  title="Reiniciar vídeo"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                disabled={isExporting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Pausar Prévia' : 'Tocar Prévia'}
              </button>

              {isExporting ? (
                <button
                  type="button"
                  onClick={cancelExport}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Cancelar ({exportProgress}%)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Gravar & Baixar Vídeo Sem Barra Branca
                </button>
              )}
            </div>

            {isExporting && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs text-[#E0B45B] font-mono">
                  <span>Renderizando quadro a quadro com áudio...</span>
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

            {exportedUrl && !isExporting && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-between gap-3 text-xs">
                <span className="text-emerald-400 font-medium inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  Vídeo pronto para download!
                </span>
                <a
                  href={exportedUrl}
                  download="video-sem-barra-branca-reels.webm"
                  className="px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-600 text-[#090B10] font-bold transition-colors shrink-0"
                >
                  Baixar Arquivo
                </a>
              </div>
            )}

            {exportError && <p className="text-xs text-rose-300">{exportError}</p>}
          </div>
        </div>

        {/* Right: Canvas Preview Container */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div
            className={`w-full rounded-2xl overflow-hidden border border-white/20 bg-[#000000] shadow-2xl relative ${
              framingMode === 'crop-16-9' ? 'aspect-video max-w-2xl' : 'max-w-[380px] aspect-[9/16]'
            }`}
          >
            <canvas ref={canvasRef} className="w-full h-full block object-contain" />
          </div>
          <p className="mt-3 text-xs text-[#94A3B8] text-center flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#E0B45B]" />
            Prévia fiel em tempo real · Formato {framingMode === 'crop-16-9' ? '16:9 Widescreen' : '9:16 Instagram Reels'}
          </p>
        </div>
      </div>

      {/* Viral Caption & Hashtags Kit */}
      <div className="bg-[#0E121B] border border-white/10 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E0B45B]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Descrição Viral com Hashtags Pronta para o Reels
              </h3>
            </div>
            <p className="text-xs text-[#94A3B8]">
              Copywriting de alta retenção com quebra de objeção, os 4 passos e chamada para comentários (*Comente EU QUERO*).
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyCaption}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto shadow-md"
          >
            {copiedCaption ? <Check className="w-4 h-4 text-emerald-950" /> : <Copy className="w-4 h-4" />}
            {copiedCaption ? 'Copiado para colar no Instagram!' : 'Copiar Descrição e #Tags'}
          </button>
        </div>

        <pre className="text-xs text-[#CBD5E1] leading-relaxed whitespace-pre-wrap font-sans bg-[#07090E] p-4 sm:p-5 rounded-lg border border-white/10 select-all">
          {VIRAL_REELS_CAPTION}
        </pre>
      </div>
    </div>
  );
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
