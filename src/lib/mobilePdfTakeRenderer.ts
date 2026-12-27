export interface MobilePdfSceneCue {
  id: string;
  index: number;
  startSec: number;
  endSec: number;
  voiceStartSec: number;
  voiceEndSec: number;
  timeRange: string;
  chapterTag: string;
  cameraLabel: string;
  imageUrl: string;
  text: string;
  subtitleChunks: [string, string];
}

export interface MobilePdfVideoTake {
  id: string;
  title: string;
  subtitle: string;
  durationSec: number;
  fps: number;
  aspect: '9:16';
  resolutionLabel: string;
  plateUrls: string[];
  scenes: MobilePdfSceneCue[];
}

export const MOBILE_PDF_PLATE_URLS: string[] = [
  '/assets/mobilepdf/scene-1.jpg',
  '/assets/mobilepdf/scene-2.jpg',
  '/assets/mobilepdf/scene-3.jpg',
  '/assets/mobilepdf/scene-4.jpg',
  '/assets/mobilepdf/scene-5.jpg',
];

export const MOBILE_PDF_TAKE: MobilePdfVideoTake = {
  id: 'dev-celular-pdf-40s',
  title: 'Dev no Celular · Guias PDF 40s',
  subtitle:
    'Cinematografia vertical 9:16 fotorrealista mostrando como rodar ferramentas profissionais de desenvolvimento direto no celular usando guias PDF passo a passo, com narração PT-BR sincronizada.',
  durationSec: 40,
  fps: 30,
  aspect: '9:16',
  resolutionLabel: '1080 × 1920 · 9:16 Cinema',
  plateUrls: MOBILE_PDF_PLATE_URLS,
  scenes: [
    {
      id: 'scene-1',
      index: 0,
      startSec: 0,
      endSec: 8,
      voiceStartSec: 0.2,
      voiceEndSec: 7.35,
      timeRange: '00:00 – 00:08',
      chapterTag: 'OPORTUNIDADE',
      cameraLabel: 'WIDE TRACKING · 24MM',
      imageUrl: '/assets/mobilepdf/scene-1.jpg',
      text: 'Você sabia que as mesmas ferramentas usadas por desenvolvedores profissionais para criar sistemas e sites funcionam direto no seu celular?',
      subtitleChunks: [
        'Você sabia que as ferramentas usadas por devs profissionais',
        'para criar sistemas e sites funcionam direto no seu celular?',
      ],
    },
    {
      id: 'scene-2',
      index: 1,
      startSec: 8,
      endSec: 16,
      voiceStartSec: 8.2,
      voiceEndSec: 15.35,
      timeRange: '00:08 – 00:16',
      chapterTag: 'AUTOMAÇÃO',
      cameraLabel: 'MACRO PUSH-IN · TERMINAL',
      imageUrl: '/assets/mobilepdf/scene-2.jpg',
      text: 'Elas automatizam toda a parte pesada do código: instalam pacotes, configuram servidores e estruturam projetos inteiros em segundos.',
      subtitleChunks: [
        'Elas automatizam toda a parte pesada do código:',
        'instalam pacotes, servidores e projetos inteiros em segundos.',
      ],
    },
    {
      id: 'scene-3',
      index: 2,
      startSec: 16,
      endSec: 24,
      voiceStartSec: 16.2,
      voiceEndSec: 23.35,
      timeRange: '00:16 – 00:24',
      chapterTag: 'GUIAS EM PDF',
      cameraLabel: 'HANDHELD SPLIT · PASSO 1–3',
      imageUrl: '/assets/mobilepdf/scene-3.jpg',
      text: 'Para facilitar para todo mundo, eu reuni e disponibilizei todos esses comandos prontos em guias PDF, organizados do passo um até o passo final.',
      subtitleChunks: [
        'Reuni e disponibilizei todos os comandos em guias PDF,',
        'organizados do passo um até o passo final.',
      ],
    },
    {
      id: 'scene-4',
      index: 3,
      startSec: 24,
      endSec: 32,
      voiceStartSec: 24.2,
      voiceEndSec: 31.35,
      timeRange: '00:24 – 00:32',
      chapterTag: 'COPIAR & COLAR',
      cameraLabel: 'OTS ZOOM · CHECKLIST LIVE',
      imageUrl: '/assets/mobilepdf/scene-4.jpg',
      text: 'Você não precisa decorar nada difícil: é só abrir o PDF no seu celular, copiar cada comando na ordem certa e colar no terminal.',
      subtitleChunks: [
        'Você não precisa decorar nada difícil: abra o PDF no celular,',
        'copie cada comando na ordem certa e cole no terminal.',
      ],
    },
    {
      id: 'scene-5',
      index: 4,
      startSec: 32,
      endSec: 40,
      voiceStartSec: 32.2,
      voiceEndSec: 39.35,
      timeRange: '00:32 – 00:40',
      chapterTag: 'LINK DA BIO',
      cameraLabel: 'PULL-BACK · GOLDEN HOUR',
      imageUrl: '/assets/mobilepdf/scene-5.jpg',
      text: 'Tudo mastigado para você rodar onde estiver e colocar seus projetos no ar. Acesse os PDFs completos agora no link da bio.',
      subtitleChunks: [
        'Tudo mastigado para rodar onde estiver e pôr projetos no ar.',
        'Acesse os PDFs completos agora no link da bio.',
      ],
    },
  ],
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutSine(t: number): number {
  const c = clamp01(t);
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface DrawableImageLike {
  width: number;
  height: number;
}

interface ShotSpec {
  plateIndex: number;
  startSec: number;
  endSec: number;
  scaleFrom: number;
  scaleTo: number;
  txFrom: number;
  txTo: number;
  tyFrom: number;
  tyTo: number;
  dissolveInSec: number;
  handheldShake?: boolean;
}

const SHOT_LIST: ShotSpec[] = [
  {
    plateIndex: 0,
    startSec: 0,
    endSec: 8,
    scaleFrom: 1.02,
    scaleTo: 1.13,
    txFrom: -18,
    txTo: 20,
    tyFrom: 12,
    tyTo: -14,
    dissolveInSec: 0,
  },
  {
    plateIndex: 1,
    startSec: 8,
    endSec: 16,
    scaleFrom: 1.04,
    scaleTo: 1.18,
    txFrom: 14,
    txTo: -12,
    tyFrom: 18,
    tyTo: -16,
    dissolveInSec: 0.75,
  },
  {
    plateIndex: 2,
    startSec: 16,
    endSec: 24,
    scaleFrom: 1.05,
    scaleTo: 1.15,
    txFrom: -24,
    txTo: 18,
    tyFrom: -6,
    tyTo: 10,
    dissolveInSec: 0.7,
    handheldShake: true,
  },
  {
    plateIndex: 3,
    startSec: 24,
    endSec: 32,
    scaleFrom: 1.03,
    scaleTo: 1.2,
    txFrom: 8,
    txTo: 26,
    tyFrom: 12,
    tyTo: -10,
    dissolveInSec: 0.75,
  },
  {
    plateIndex: 4,
    startSec: 32,
    endSec: 40,
    scaleFrom: 1.16,
    scaleTo: 1.02,
    txFrom: -20,
    txTo: 6,
    tyFrom: -12,
    tyTo: 8,
    dissolveInSec: 0.95,
  },
];

function drawShotPlate(
  ctx: CanvasRenderingContext2D,
  img: DrawableImageLike,
  w: number,
  h: number,
  shot: ShotSpec,
  localP: number,
  globalT: number,
  alpha: number,
) {
  if (alpha <= 0.004) return;
  const k = easeInOutSine(localP);

  const scale = lerp(shot.scaleFrom, shot.scaleTo, k);
  let tx = lerp(shot.txFrom, shot.txTo, k);
  let ty = lerp(shot.tyFrom, shot.tyTo, k);

  if (shot.handheldShake) {
    tx += Math.sin(globalT * 7.2) * 3.4 + Math.cos(globalT * 11.4) * 1.7;
    ty += Math.cos(globalT * 6.5) * 2.8 + Math.sin(globalT * 9.8) * 1.4;
  }

  const imgAspect = img.width / Math.max(1, img.height);
  const canvasAspect = w / Math.max(1, h);
  let baseW = w;
  let baseH = h;
  if (imgAspect > canvasAspect) {
    baseH = h;
    baseW = h * imgAspect;
  } else {
    baseW = w;
    baseH = w / imgAspect;
  }

  const drawW = baseW * scale;
  const drawH = baseH * scale;
  const drawX = (w - drawW) / 2 + tx;
  const drawY = (h - drawH) / 2 + ty;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.drawImage(img as unknown as CanvasImageSource, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawAtmosphere(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.save();

  // Gentle cool emerald/cyan screen glow breath across Scenes 1–4
  const goldenAlpha = clamp01((t - 31.2) / 2.2);
  const glowPulse = (0.03 + 0.02 * Math.sin(t * 2.2)) * (1 - goldenAlpha * 0.8);
  if (glowPulse > 0.004) {
    const g = ctx.createRadialGradient(w * 0.48, h * 0.52, 40, w * 0.48, h * 0.52, w * 0.65);
    g.addColorStop(0, `rgba(16, 185, 129, ${glowPulse})`);
    g.addColorStop(0.6, `rgba(34, 211, 238, ${glowPulse * 0.5})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Golden morning sunlight bloom & floating dust motes on Scene 5 (31.2s–40s)
  if (goldenAlpha > 0.02) {
    const sunGrad = ctx.createRadialGradient(
      w * 0.16,
      h * 0.25,
      20,
      w * 0.22,
      h * 0.34,
      w * 0.9,
    );
    sunGrad.addColorStop(0, `rgba(253, 224, 71, ${0.18 * goldenAlpha})`);
    sunGrad.addColorStop(0.5, `rgba(245, 158, 11, ${0.07 * goldenAlpha})`);
    sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = `rgba(254, 243, 199, ${0.44 * goldenAlpha})`;
    for (let i = 0; i < 22; i += 1) {
      const mx = (i * 151.3 + t * (12 + (i % 4) * 5)) % w;
      const my = (((i * 217.9 - t * (9 + (i % 3) * 4)) % h) + h) % h;
      const r = 1.6 + (i % 3) * 1.2;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle bottom cinema scrim so frameless white subtitles stay ultra-legible
  const scrim = ctx.createLinearGradient(0, 0, 0, h);
  scrim.addColorStop(0, 'rgba(3, 6, 12, 0.28)');
  scrim.addColorStop(0.14, 'rgba(3, 6, 12, 0.0)');
  scrim.addColorStop(0.7, 'rgba(3, 6, 12, 0.0)');
  scrim.addColorStop(1, 'rgba(3, 6, 12, 0.74)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

function drawSyncedCinemaSubtitles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  take: MobilePdfVideoTake,
) {
  ctx.save();

  // Ultra-minimal top cinema progress hairline
  const barX = 48;
  const barY = 52;
  const barW = w - 96;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(barX, barY, barW, 3);
  const progGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  progGrad.addColorStop(0, '#22d3ee');
  progGrad.addColorStop(1, '#10b981');
  ctx.fillStyle = progGrad;
  ctx.fillRect(barX, barY, Math.max(8, barW * clamp01(t / take.durationSec)), 3);

  // Show subtitles EXACTLY during measured voice windows (clean hide during silent gaps!)
  const cue = take.scenes.find((s) => t >= s.voiceStartSec && t <= s.voiceEndSec);
  if (!cue) {
    ctx.restore();
    return;
  }

  const speechDur = Math.max(1, cue.voiceEndSec - cue.voiceStartSec);
  const localT = t - cue.voiceStartSec;
  const midPoint = speechDur * 0.5;
  const chunkIdx = localT < midPoint ? 0 : 1;
  const chunkStart = chunkIdx * midPoint;
  const chunkLocal = localT - chunkStart;
  const activeText = cue.subtitleChunks[chunkIdx];

  const fadeIn = clamp01(chunkLocal / 0.18);
  const fadeOut = clamp01((midPoint - chunkLocal) / 0.16);
  ctx.globalAlpha = Math.min(fadeIn, fadeOut) * 0.99;

  ctx.font = '800 42px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = w - 116;
  const lines = wrapTextLines(ctx, activeText, maxW).slice(0, 3);
  const lineH = 56;
  const centerY = h - 290 - ((lines.length - 1) * lineH) / 2;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;

  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(2, 6, 14, 0.88)';
  ctx.fillStyle = '#f8fafc';

  lines.forEach((line, idx) => {
    const ly = centerY + idx * lineH;
    ctx.strokeText(line, w / 2, ly);
    ctx.fillText(line, w / 2, ly);
  });

  ctx.restore();
}

export function renderMobilePdfFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsedSec: number,
  images: (DrawableImageLike | null | undefined)[],
  take: MobilePdfVideoTake = MOBILE_PDF_TAKE,
) {
  const t = ((elapsedSec % take.durationSec) + take.durationSec) % take.durationSec;

  ctx.fillStyle = '#03060c';
  ctx.fillRect(0, 0, width, height);

  let shotIdx = SHOT_LIST.findIndex((s) => t >= s.startSec && t < s.endSec);
  if (shotIdx < 0) shotIdx = SHOT_LIST.length - 1;
  const shot = SHOT_LIST[shotIdx];
  const localT = t - shot.startSec;
  const localP = clamp01(localT / Math.max(0.1, shot.endSec - shot.startSec));
  const currentImg = images[shot.plateIndex];

  if (shotIdx > 0 && shot.dissolveInSec > 0 && localT < shot.dissolveInSec) {
    const prevShot = SHOT_LIST[shotIdx - 1];
    const prevImg = images[prevShot.plateIndex];
    const blend = easeInOutSine(localT / shot.dissolveInSec);
    if (prevImg) {
      drawShotPlate(ctx, prevImg, width, height, prevShot, 1.0, t, 1.0);
    }
    if (currentImg) {
      drawShotPlate(ctx, currentImg, width, height, shot, localP, t, blend);
    }
  } else if (currentImg) {
    drawShotPlate(ctx, currentImg, width, height, shot, localP, t, 1.0);
  }

  drawAtmosphere(ctx, width, height, t);
  drawSyncedCinemaSubtitles(ctx, width, height, t, take);
}
