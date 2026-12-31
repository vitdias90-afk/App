import 'dotenv/config';
import crypto from 'crypto';
import { execFile } from 'child_process';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
const EXPORTS_DIR = '/tmp/studio-exports';
const MAX_TTS_CACHE_ITEMS = 120;

fs.mkdirSync(EXPORTS_DIR, { recursive: true });

// Cleanup temporary export files older than 45 minutes
setInterval(() => {
  try {
    const now = Date.now();
    for (const entry of fs.readdirSync(EXPORTS_DIR)) {
      const full = path.join(EXPORTS_DIR, entry);
      const stat = fs.statSync(full);
      if (now - stat.mtimeMs > 45 * 60 * 1000) {
        fs.rmSync(full, { recursive: true, force: true });
      }
    }
  } catch {
    // Ignore cleanup errors
  }
}, 10 * 60 * 1000).unref();

// TTS requires v1beta; SDK defaults to v1 where gemini-3.8-flash-lite-tts returns 404.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new Map<string, Buffer>();

interface TtsCueBody {
  text?: unknown;
  voice?: unknown;
  stageTag?: unknown;
}

interface ExportCueInput {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  stageTag: string;
}

interface ExportSession {
  id: string;
  voice: string;
  durationSec: number;
  cues: ExportCueInput[];
  dirPath: string;
  frameCount: number;
  createdAt: number;
}

const exportSessions = new Map<string, ExportSession>();

function buildDeliveryStyle(stageTag: string): string {
  const normalized = stageTag.trim().toUpperCase();
  switch (normalized) {
    case 'GANCHO':
      return 'Engaging Brazilian Portuguese short-form tech creator, crisp high-retention opening hook, curious and confident pace';
    case 'CURIOSIDADE':
    case 'REVELAÇÃO':
      return 'Natural Brazilian Portuguese tech presenter, clear articulation, intriguing conversational tone without rushing';
    case 'VIRADA':
    case 'IMPACTO':
      return 'Energetic Brazilian Portuguese creator, dynamic emphasis on key breakthroughs, clean studio narration';
    case 'CHAMADA':
      return 'Warm, persuasive Brazilian Portuguese creator closing call-to-action, clear and inviting';
    default:
      return 'Clear, natural Brazilian Portuguese developer narrator for Reels, crisp pacing and studio clarity';
  }
}

function getCacheKey(voice: string, stageTag: string, text: string): string {
  return crypto
    .createHash('sha256')
    .update(`${voice}|${stageTag}|${text}`)
    .digest('hex');
}

function getWavDurationSec(wavBuf: Buffer): number {
  if (wavBuf.length <= 44) return 0;
  // Standard RIFF WAVE header stores byteRate at offset 28 (little-endian uint32)
  const byteRate = wavBuf.readUInt32LE(28);
  const safeByteRate = byteRate > 0 ? byteRate : 48000;
  return (wavBuf.length - 44) / safeByteRate;
}

async function synthesizeCueWav(
  text: string,
  voice: string,
  stageTag: string,
  cueId?: string,
): Promise<Buffer> {
  // If voice is Puck and we have the calibrated audio on disk, serve it immediately with 0ms latency
  if (voice === 'Puck') {
    const cueName = cueId || '';
    if (/^clinica36[-_]?/i.test(cueName)) {
      const match36 = cueName.match(/cena-(\d+)/i) || cueName.match(/(\d+)$/);
      if (match36) {
        const local36Path = path.resolve(
          __dirname,
          'public/assets/audio/victor-clinica-36s',
          `cena-${match36[1]}.wav`,
        );
        if (fs.existsSync(local36Path)) {
          return fs.readFileSync(local36Path);
        }
      }
    }
    if (/^reel25[-_]?/i.test(cueName)) {
      const match25 = cueName.match(/\d+/);
      if (match25) {
        const local25Path = path.resolve(
          __dirname,
          'public/assets/audio/puck-25s',
          `cena-${match25[0]}.wav`,
        );
        if (fs.existsSync(local25Path)) {
          return fs.readFileSync(local25Path);
        }
      }
    }
    const match = cueName.match(/\d+/);
    const candidateFiles = [
      cueName ? `${cueName}.wav` : null,
      match ? `cue-${match[0]}.wav` : null,
    ].filter(Boolean) as string[];

    for (const f of candidateFiles) {
      const localPath = path.resolve(__dirname, 'public/assets/audio/puck', f);
      if (fs.existsSync(localPath)) {
        return fs.readFileSync(localPath);
      }
    }
  }

  const key = getCacheKey(voice, stageTag, text);
  const cached = ttsCache.get(key);
  if (cached) return cached;

  if (!process.env.GEMINI_API_KEY) {
    const err = new Error('GEMINI_API_KEY não está configurada no servidor.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  const modelsToTry = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    try {
      const interaction = await audioAi.interactions.create({
        model,
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: buildDeliveryStyle(stageTag),
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'pt-BR',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (audio?.data) {
        const wavBuf = Buffer.from(audio.data, 'base64');
        if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
          const oldestKey = ttsCache.keys().next().value;
          if (oldestKey) ttsCache.delete(oldestKey);
        }
        ttsCache.set(key, wavBuf);
        return wavBuf;
      }
    } catch (err: unknown) {
      lastError = err as Error;
    }
  }

  throw lastError || new Error('O modelo de voz não retornou áudio para este trecho.');
}

async function muxVideoWithTimedNarration(options: {
  videoArgs: string[];
  videoFilter?: string;
  durationSec: number;
  voice: string;
  cues: ExportCueInput[];
  sessionDir: string;
  outputMp4Path: string;
}) {
  const { videoArgs, videoFilter, durationSec, voice, cues, sessionDir, outputMp4Path } = options;

  const cueFiles: { filePath: string; startSec: number; endSec: number; durationSec: number }[] = [];

  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const wavBuf = await synthesizeCueWav(cue.text, voice, cue.stageTag, cue.id);
    const wavPath = path.join(sessionDir, `cue_${i}.wav`);
    fs.writeFileSync(wavPath, wavBuf);
    const dur = getWavDurationSec(wavBuf);
    cueFiles.push({
      filePath: wavPath,
      startSec: cue.startSec,
      endSec: cue.endSec,
      durationSec: dur,
    });
  }

  const args: string[] = ['-y', ...videoArgs];

  // Input index for base silent stereo audio track
  const baseAudioInputIdx = 1;
  args.push('-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${durationSec.toFixed(2)}`);

  cueFiles.forEach((cf) => {
    args.push('-i', cf.filePath);
  });

  const filterParts: string[] = [];
  if (videoFilter) {
    filterParts.push(`[0:v]${videoFilter}[vout]`);
  }

  const mixInputs: string[] = [`[${baseAudioInputIdx}:a]`];
  cueFiles.forEach((cf, idx) => {
    const inputIdx = baseAudioInputIdx + 1 + idx;
    const slotDuration = Math.max(0.8, cf.endSec - cf.startSec - 0.12);
    const rate =
      cf.durationSec > slotDuration
        ? Math.min(1.28, cf.durationSec / slotDuration)
        : 1.0;
    const delayMs = Math.max(0, Math.round(cf.startSec * 1000));
    const label = `c${idx}`;
    filterParts.push(
      `[${inputIdx}:a]aresample=44100,aformat=channel_layouts=stereo,atempo=${rate.toFixed(4)},adelay=${delayMs}:all=1[${label}]`,
    );
    mixInputs.push(`[${label}]`);
  });

  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:normalize=0,volume=1.0[aout]`,
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    videoFilter ? '[vout]' : '0:v',
    '-map',
    '[aout]',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-t',
    durationSec.toFixed(2),
    '-movflags',
    '+faststart',
    outputMp4Path,
  );

  await execFileAsync('ffmpeg', args, { timeout: 120_000, maxBuffer: 10 * 1024 * 1024 });
}

const GCM_PORTAL_ROUTE_RE =
  /^\/(gcmemfoco|gcm-em-foco|noticias|portal|jornal|diario)(\/([^/]+))?\/?$/i;

const GCM_ARTICLE_SEO_META: Record<
  string,
  { title: string; description: string; category: string }
> = {
  'congresso-avanca-nova-lei-geral-guardas-civis-porte-federal': {
    category: 'Legislação',
    title: 'Congresso avança em projeto que consolida porte funcional nacional para Guardas',
    description:
      'Nova redação unifica regras para atuação ostensiva em todo o território nacional, garantindo segurança jurídica.',
  },
  'guardas-civis-recebem-novos-equipamentos-e-calibres-em-operacoes': {
    category: 'Armamento',
    title: 'Prefeituras equipam efetivos com armamento especializado e tiro avançado',
    description:
      'Programas de requalificação anual utilizam simuladores balísticos e técnicas modernas de intervenção urbana.',
  },
  'concursos-publicos-gcm-2027-oferecem-milhares-vagas-salarios': {
    category: 'Concursos',
    title: 'Editais de Concursos públicos para Guardas Civis em 2027 projetam mais de 4.500 vagas',
    description:
      'Com exigência de ensino médio e CNH, certames atraem candidatos interessados em estabilidade.',
  },
  'operacoes-integradas-gcm-policia-militar-reduzem-furtos-comercio': {
    category: 'Operações',
    title: 'Operações integradas entre Guarda Civil e PM reduzem criminalidade',
    description:
      'Rondas conjuntas a pé e com viaturas caracterizadas ampliam a sensação de segurança.',
  },
  'ronda-escolar-gcm-amplia-cobertura-e-protege-milhares-de-alunos': {
    category: 'Cidadania',
    title: 'Programa Ronda Escolar protege mais de um milhão de alunos na rede municipal',
    description:
      'Agentes especializados realizam visitas diárias, palestras e apoio preventivo no trânsito.',
  },
  'centros-comando-operacional-gcm-usam-ia-reconhecimento-veicular': {
    category: 'Tecnologia',
    title: 'Centros de Comando Operacional adotam inteligência artificial para cercas digitais',
    description:
      'Leitores automáticos de placas e câmeras térmicas integradas permitem recuperar veículos furtados.',
  },
  'patrulha-maria-penha-gcm-realiza-milhares-atendimentos-protetivos': {
    category: 'Cidadania',
    title: 'Patrulha Maria da Penha realiza mais de 15 mil fiscalizações protetivas',
    description:
      'Equipes especializadas prestam apoio e acompanhamento contínuo a mulheres em vulnerabilidade.',
  },
  'evolucao-historica-das-guardas-civis-municipalizacao-seguranca': {
    category: 'Legislação',
    title: 'Da guarda patrimonial à polícia municipal de proximidade: evolução histórica',
    description:
      'Compreenda os marcos legais da Constituição de 1988 e do Estatuto Geral das Guardas.',
  },
  'campeonato-nacional-futebol-guardas-civis-reune-equipes-pais': {
    category: 'Cidadania',
    title: 'Jogos Nacionais das Guardas Civis promovem integração esportiva',
    description:
      'Competição reúne equipes de diversos estados em modalidades como futebol, atletismo e tiro.',
  },
  'escola-superior-formacao-gcm-lanca-cursos-especializados-ead': {
    category: 'Tecnologia',
    title: 'Escola Superior de Formação lança plataforma EAD com cursos gratuitos',
    description:
      'Conteúdos abordam gerenciamento de crises, negociação e inteligência cibernética.',
  },
};

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getRequestOrigin(req: Request): string {
  const host = req.get('host') || `127.0.0.1:${PORT}`;
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim();
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
  const proto = forwardedProto || (isLocal ? req.protocol : 'https');
  return `${proto}://${host}`;
}

function injectSyncedPortalMeta(html: string, req: Request): string {
  const host = (req.headers.host || '').toLowerCase();
  const isPortalHost = /(gcmemfoco|gcm-em-foco)/.test(host);
  const reqPath = (req.path || '/').replace(/\/+$/, '') || '/';
  const match = reqPath.match(GCM_PORTAL_ROUTE_RE);
  const isPortalRequest = (reqPath === '/' && isPortalHost) || Boolean(match);
  const origin = getRequestOrigin(req);

  if (!isPortalRequest) {
    const slotsUrl = escapeHtmlAttr(`${origin}${reqPath}`);
    const slotsImage = escapeHtmlAttr(`${origin}/og-luck833-banner.jpg`);
    return html
      .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, `<link rel="canonical" href="${slotsUrl}" />`)
      .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/, `<meta property="og:url" content="${slotsUrl}" />`)
      .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/, `<meta property="og:image" content="${slotsImage}" />`)
      .replace(/<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/>/, `<meta property="og:image:secure_url" content="${slotsImage}" />`)
      .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${slotsImage}" />`);
  }

  const articleSlug = match?.[3] ? decodeURIComponent(match[3]).trim() : '';
  const articleMeta = articleSlug ? GCM_ARTICLE_SEO_META[articleSlug] : undefined;

  const rawEditoria = typeof req.query.editoria === 'string' ? req.query.editoria.trim() : '';
  const editoriaLabel = rawEditoria
    ? rawEditoria.charAt(0).toUpperCase() + rawEditoria.slice(1)
    : '';

  const title = articleMeta
    ? `${articleMeta.title} | GCM em Foco`
    : editoriaLabel
      ? `${editoriaLabel} — GCM em Foco | Notícias da Guarda Civil`
      : 'GCM em Foco — Portal de Notícias da Guarda Civil e Segurança Pública';

  const description = articleMeta
    ? articleMeta.description
    : 'Acompanhe notícias em tempo real sobre operações, armamento, legislação, concursos e segurança pública municipal no GCM em Foco.';

  const canonicalPath = articleMeta
    ? `/noticias/${encodeURIComponent(articleSlug)}`
    : rawEditoria
      ? `/?editoria=${encodeURIComponent(rawEditoria)}`
      : '/';

  const canonicalUrl = `${origin}${canonicalPath}`;
  const ogImageUrl = `${origin}/og-gcmemfoco.jpg`;

  const safeTitle = escapeHtmlAttr(title);
  const safeDescription = escapeHtmlAttr(description);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeImage = escapeHtmlAttr(ogImageUrl);

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${safeDescription}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${safeCanonical}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${safeCanonical}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${safeDescription}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:image" content="${safeImage}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${safeDescription}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:image" content="${safeImage}" />`,
    );
}

function resolveProductionHtml(req: Request, distDir: string): string {
  const host = (req.headers.host || '').toLowerCase();
  const reqPath = (req.path || '/').toLowerCase();

  const pickFile = (name: string) => {
    const candidate = path.resolve(distDir, name);
    return fs.existsSync(candidate) ? candidate : path.resolve(distDir, 'index.html');
  };

  if (/(gcmemfoco|gcm-em-foco)/.test(host)) {
    return pickFile('index-noticias.html');
  }
  if (/(academiapro|formacaopro|codigozeropro|metodopro|devmobile)/.test(host)) {
    return pickFile('index-academia.html');
  }
  if (/(codigozero|segredodosdevs|mentoria)/.test(host)) {
    return pickFile('index-mentoria.html');
  }
  if (/(victorcreator|victor-creator|victordias|victor-dias|victordev|criacaodesites)/.test(host)) {
    return pickFile('index-servicos.html');
  }
  if (/(doceflor|nanna|shana)/.test(host)) {
    return pickFile('index-fashion.html');
  }
  if (/bielcell/.test(host)) {
    return pickFile('index-bielcell.html');
  }
  if (/(mirante|lojamirante|camiseta)/.test(host)) {
    return pickFile('index-mirante.html');
  }
  if (/^\/(doceflorloja|doce-flor-loja|lojashana|lojananna|loja-shana|loja-nanna)\/?$/.test(reqPath)) {
    return pickFile('index-fashion.html');
  }
  if (/^\/(bielcell|bielcell-oficial)\/?$/.test(reqPath)) {
    return pickFile('index-bielcell.html');
  }
  if (/^\/(servicos|victor-dias|victordias|victorcreator|victor-creator|solucoes|criacao-de-sites|desenvolvedor|dev|portfolio|agencia|automacao|studio)\/?$/.test(reqPath)) {
    return pickFile('index-servicos.html');
  }
  if (/^\/(formacaopro|formacao-pro|codigo-zero-pro|academia|academia-pro|metodo-pro|metodo|plano-30-dias|dev-mobile|demonstracao|estudio-video|video-demo|criador-video|video)\/?$/.test(reqPath)) {
    return pickFile('index-academia.html');
  }
  if (/^\/(mentoria|codigozero|codigo-zero|segredodosdevs|segredo-dos-devs|curso)\/?$/.test(reqPath)) {
    return pickFile('index-mentoria.html');
  }
  if (/^\/(mirante|lojamirante|loja-mirante|camisetas|camiseta)\/?$/.test(reqPath)) {
    return pickFile('index-mirante.html');
  }
  if (/(larissapereira|larissa-pereira|larissacilios|larissacylios|cilioslarissa|cilios-larissa|larissaacademy|larissa-academy|studiolarissa)/.test(host)) {
    return pickFile('larissa-pereira.html');
  }
  if (/^\/(larissa|larissapereira|larissa-pereira|larissa-academy|cilios-larissa)\/?$/.test(reqPath)) {
    return pickFile('larissa-pereira.html');
  }
  if (/(carolinemaira|caroline-maira|dracaroline|dra-caroline|consultoriodentistas|consultorio-dentistas|consultorio-caroline)/.test(host)) {
    return pickFile('dra-caroline-maira.html');
  }
  if (/^\/(dra-caroline-maira|dra-caroline|caroline-maira|dracarolinemaira|consultorio-caroline|consultorio-dentistas)\/?$/.test(reqPath)) {
    return pickFile('dra-caroline-maira.html');
  }
  if (/(anakelly|anakellymartins|anakelly-martins|espacokelly|espaco-kelly|kellybeauty|kelly-beauty)/.test(host)) {
    return pickFile('anakelly-martins.html');
  }
  if (/^\/(anakelly|anakellymartins|anakelly-martins|espaco-kelly-beauty|espacokellybeauty|kellybeauty|kelly-beauty)\/?$/.test(reqPath)) {
    return pickFile('anakelly-martins.html');
  }
  if (/(celestial|celestialstudio|celestial-studio|flaviasanguinete|flavia-lash|flavialash|flavia|flavia-designer|flaviadesigner)/.test(host)) {
    return pickFile('flavia-designer.html');
  }
  if (/^\/(celestial-studio|celestial|flavia|flavia-lash|flavialash|flaviasanguinete|flavia-designer|flaviadesigner)\/?$/.test(reqPath)) {
    return pickFile('flavia-designer.html');
  }
  if (/(lanceprime|lance-prime|lanceprimeleiloes|lanceprime-leiloes|leiloeslanceprime|grupolanceprime|lanceprimeoficial|lanceprimebrasil)/.test(host)) {
    return pickFile('lanceprime.html');
  }
  if (/^\/(lanceprime|lance-prime|lanceprimeleiloes|leilao|leiloes|cadastro-leilao)\/?$/.test(reqPath)) {
    return pickFile('lanceprime.html');
  }
  if (/(g4store|g4-store|lojag4|g4oficial)/.test(host)) {
    return pickFile('g4-store.html');
  }
  if (/^\/(g4-store|g4store|g4|loja-g4)\/?$/.test(reqPath)) {
    return pickFile('g4-store.html');
  }
  if (/(vhmultimarcas|vh-multimarcas|lojavh|vhstore|vh-store|vhcampos|vh-campos|vhoficial|vh-oficial)/.test(host)) {
    return pickFile('vh-multimarcas.html');
  }
  if (/^\/(vh-multimarcas|vhmultimarcas|vh|loja-vh)\/?$/.test(reqPath)) {
    return pickFile('vh-multimarcas.html');
  }
  if (/(vtstore|vt-store|lojavtstore|lojavt|vtstorecabofrio|vtstoreoficial)/.test(host)) {
    return pickFile('vt-store.html');
  }
  if (/^\/(vt-store|vtstore|vt|loja-vt|lojavtstore|lojavt)\/?$/.test(reqPath)) {
    return pickFile('vt-store.html');
  }
  if (/^\/(gcmemfoco|gcm-em-foco|noticias|portal|jornal|diario)(\/[^/]+)?\/?$/.test(reqPath)) {
    return pickFile('index-noticias.html');
  }

  return path.resolve(distDir, 'index.html');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Gaming Treasury: Safe server-side PSP gateway capability check (never exposes tokens)
  app.get('/api/casino/gateway-status', (req: Request, res: Response) => {
    const provider = (process.env.PIX_PSP_PROVIDER || 'manual_pix').trim().toLowerCase();
    const pspConfigured = Boolean(process.env.PIX_PSP_ACCESS_TOKEN?.trim());
    const hasWebhookSecret = Boolean(process.env.PIX_PSP_WEBHOOK_SECRET?.trim());
    const origin = getRequestOrigin(req);

    res.json({
      provider,
      pspConfigured,
      hasWebhookSecret,
      webhookUrl: `${origin}/api/casino/pix-webhook`,
    });
  });

  // Gaming Treasury: Optional Mercado Pago real Pix charge creation (server-side secret only)
  app.post('/api/casino/create-psp-charge', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      amount?: unknown;
      playerName?: unknown;
      playerId?: unknown;
      referenceCode?: unknown;
    };

    const rawAmount = Number(body.amount);
    if (!Number.isFinite(rawAmount) || rawAmount < 5 || rawAmount > 50000) {
      res.status(400).json({ error: 'Valor de depósito inválido (mínimo R$ 5,00).' });
      return;
    }

    const token = process.env.PIX_PSP_ACCESS_TOKEN?.trim() || '';
    const provider = (process.env.PIX_PSP_PROVIDER || 'manual_pix').trim().toLowerCase();
    if (!token || provider !== 'mercadopago') {
      res.json({
        mode: 'manual_pix',
        pspConfigured: false,
      });
      return;
    }

    const amount = Number(rawAmount.toFixed(2));
    const playerName =
      typeof body.playerName === 'string' && body.playerName.trim()
        ? body.playerName.trim().slice(0, 60)
        : 'Jogador';
    const referenceCode =
      typeof body.referenceCode === 'string' && body.referenceCode.trim()
        ? body.referenceCode.trim().slice(0, 32)
        : `DEP${Date.now()}`;

    try {
      const origin = getRequestOrigin(req);
      const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': referenceCode,
        },
        body: JSON.stringify({
          transaction_amount: amount,
          description: `Recarga ${referenceCode} - ${playerName}`,
          payment_method_id: 'pix',
          external_reference: referenceCode,
          notification_url: `${origin}/api/casino/pix-webhook`,
          payer: {
            email: 'pagamentos@imperiowin.app',
            first_name: playerName,
          },
        }),
      });

      const data = (await mpRes.json()) as {
        id?: number | string;
        status?: string;
        point_of_interaction?: {
          transaction_data?: {
            qr_code?: string;
            qr_code_base64?: string;
          };
        };
        message?: string;
      };

      if (!mpRes.ok || !data.point_of_interaction?.transaction_data?.qr_code) {
        res.status(502).json({
          mode: 'manual_pix',
          pspConfigured: true,
          error: data.message || 'Falha ao gerar cobrança Pix no gateway.',
        });
        return;
      }

      res.json({
        mode: 'psp_api',
        pspConfigured: true,
        externalId: String(data.id ?? referenceCode),
        status: data.status || 'pending',
        qrCode: data.point_of_interaction.transaction_data.qr_code,
        qrCodeBase64: data.point_of_interaction.transaction_data.qr_code_base64 || '',
      });
    } catch (err) {
      res.status(502).json({
        mode: 'manual_pix',
        pspConfigured: true,
        error: err instanceof Error ? err.message : 'Erro ao conectar com o gateway Pix.',
      });
    }
  });

  // Gaming Treasury: Authenticated webhook receiver for real PSP settlement notifications
  app.post('/api/casino/pix-webhook', (req: Request, res: Response) => {
    const expectedSecret = process.env.PIX_PSP_WEBHOOK_SECRET?.trim() || '';
    if (!expectedSecret) {
      res.status(503).json({ error: 'PIX_PSP_WEBHOOK_SECRET não configurado no servidor.' });
      return;
    }

    const providedSecret = String(req.headers['x-webhook-secret'] || '').trim();
    const expectedBuf = Buffer.from(expectedSecret);
    const providedBuf = Buffer.from(providedSecret);
    const isValid =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!isValid) {
      res.status(401).json({ error: 'Assinatura de webhook inválida.' });
      return;
    }

    res.status(200).json({ received: true });
  });

  // Mirante Store: Automatic Mercado Pago Checkout Pro status check (never exposes tokens)
  app.get('/api/mirante/mercadopago-status', (_req: Request, res: Response) => {
    const token = (
      process.env.MERCADO_PAGO_ACCESS_TOKEN ||
      process.env.PIX_PSP_ACCESS_TOKEN ||
      ''
    ).trim();
    res.json({ configured: Boolean(token) });
  });

  // Mirante Store: Create automatic Mercado Pago Checkout Pro preference (cards up to 12x, Pix, boleto)
  app.post('/api/mirante/mercadopago-checkout', async (req: Request, res: Response) => {
    const token = (
      process.env.MERCADO_PAGO_ACCESS_TOKEN ||
      process.env.PIX_PSP_ACCESS_TOKEN ||
      ''
    ).trim();

    if (!token) {
      res.status(503).json({
        configured: false,
        error:
          'Configure MERCADO_PAGO_ACCESS_TOKEN no servidor para ativar o checkout automático no cartão.',
      });
      return;
    }

    const rawBody = (req.body ?? {}) as {
      items?: unknown;
      shippingCost?: unknown;
      orderCode?: unknown;
      customer?: { name?: unknown; email?: unknown };
    };
    const rawItems = Array.isArray(rawBody.items) ? rawBody.items : [];
    if (rawItems.length === 0 || rawItems.length > 50) {
      res.status(400).json({ error: 'Carrinho inválido para gerar pagamento.' });
      return;
    }

    const sanitizedItems: {
      title: string;
      quantity: number;
      currency_id: 'BRL';
      unit_price: number;
    }[] = [];

    for (const rawItem of rawItems) {
      const item = (rawItem ?? {}) as {
        name?: unknown;
        size?: unknown;
        qty?: unknown;
        unitPrice?: unknown;
      };
      const qty = Math.floor(Number(item.qty));
      const unitPrice = Number(Number(item.unitPrice).toFixed(2));
      if (!Number.isFinite(qty) || qty < 1 || qty > 500) {
        res.status(400).json({ error: 'Quantidade inválida no carrinho.' });
        return;
      }
      if (!Number.isFinite(unitPrice) || unitPrice < 15 || unitPrice > 500) {
        res.status(400).json({ error: 'Valor de produto inválido.' });
        return;
      }
      const baseName = String(item.name || 'Polo Mirante').trim().slice(0, 80);
      const size = String(item.size || '').trim().slice(0, 12);
      sanitizedItems.push({
        title: size ? `${baseName} (${size})` : baseName,
        quantity: qty,
        currency_id: 'BRL',
        unit_price: unitPrice,
      });
    }

    const shippingCost = Number(Number(rawBody.shippingCost ?? 0).toFixed(2));
    if (Number.isFinite(shippingCost) && shippingCost > 0 && shippingCost <= 500) {
      sanitizedItems.push({
        title: 'Frete Mirante',
        quantity: 1,
        currency_id: 'BRL',
        unit_price: shippingCost,
      });
    }

    const rawOrderCode = String(rawBody.orderCode || `MIR-${Date.now()}`).trim();
    const orderCode = /^[A-Z0-9-]{4,32}$/i.test(rawOrderCode) ? rawOrderCode : `MIR-${Date.now()}`;
    const payerName = String(rawBody.customer?.name || 'Cliente Mirante').trim().slice(0, 80);
    const rawEmail = String(rawBody.customer?.email || '').trim().slice(0, 120);
    const payerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : undefined;
    const origin = getRequestOrigin(req);
    const backUrlBase = `${origin}/mirante`;

    try {
      const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': orderCode,
        },
        body: JSON.stringify({
          items: sanitizedItems,
          external_reference: orderCode,
          statement_descriptor: 'MIRANTE OFICIAL',
          payer: payerEmail ? { name: payerName, email: payerEmail } : { name: payerName },
          payment_methods: {
            installments: 12,
          },
          back_urls: {
            success: `${backUrlBase}?pagamento=aprovado&pedido=${encodeURIComponent(orderCode)}`,
            failure: `${backUrlBase}?pagamento=falha&pedido=${encodeURIComponent(orderCode)}`,
            pending: `${backUrlBase}?pagamento=pendente&pedido=${encodeURIComponent(orderCode)}`,
          },
          auto_return: 'approved',
        }),
      });

      const data = (await mpRes.json()) as {
        id?: string;
        init_point?: string;
        message?: string;
      };

      const initPoint = String(data.init_point || '').trim();
      const isSafeMpUrl =
        /^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//i.test(initPoint);

      if (!mpRes.ok || !isSafeMpUrl) {
        res.status(502).json({
          configured: true,
          error: data.message || 'Não foi possível criar a sessão no Mercado Pago.',
        });
        return;
      }

      res.json({
        configured: true,
        preferenceId: String(data.id || ''),
        initPoint,
      });
    } catch (err) {
      res.status(502).json({
        configured: true,
        error: err instanceof Error ? err.message : 'Falha ao conectar com o Mercado Pago.',
      });
    }
  });

  app.post('/api/tts/cue', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as TtsCueBody & { cueId?: unknown };
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    const rawVoice = typeof body.voice === 'string' ? body.voice.trim() : 'Puck';
    const stageTag = typeof body.stageTag === 'string' ? body.stageTag : '';
    const cueId = typeof body.cueId === 'string' ? body.cueId.trim() : '';

    if (!rawText || rawText.length > 600) {
      res.status(400).json({ error: 'Texto inválido para síntese de voz.' });
      return;
    }

    const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Puck';

    try {
      const wavBuf = await synthesizeCueWav(rawText, voice, stageTag, cueId);
      const durationSec = getWavDurationSec(wavBuf);
      res.json({
        audioBase64: wavBuf.toString('base64'),
        durationSec,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha na geração de áudio.';
      const status = (err as { status?: number }).status || 500;
      res.status(status).json({ error: msg });
    }
  });

  // 2. Video Export Session & Muxing Endpoints
  app.post('/api/video/session', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      voice?: unknown;
      durationSec?: unknown;
      cues?: unknown;
    };
    const voice = typeof body.voice === 'string' && ALLOWED_VOICES.has(body.voice) ? body.voice : 'Puck';
    const durationSec = typeof body.durationSec === 'number' && body.durationSec > 0 ? body.durationSec : 40;
    const rawCues = Array.isArray(body.cues) ? body.cues : [];
    const cues: ExportCueInput[] = rawCues.map((c: any, idx: number) => ({
      id: String(c.id || `cue_${idx}`),
      startSec: Number(c.startSec) || 0,
      endSec: Number(c.endSec) || 5,
      text: String(c.text || ''),
      stageTag: String(c.stageTag || ''),
    }));

    const id = crypto.randomUUID();
    const dirPath = path.join(EXPORTS_DIR, id);
    fs.mkdirSync(dirPath, { recursive: true });

    exportSessions.set(id, {
      id,
      voice,
      durationSec,
      cues,
      dirPath,
      frameCount: 0,
      createdAt: Date.now(),
    });

    res.json({ sessionId: id });
  });

  // 2A. Direct Video Mux endpoint (for streams with pre-rendered assets or client canvas)
  app.post(
    '/api/video/export',
    async (
      req: Request<{}, {}, { voice?: string; durationSec?: number; cues?: ExportCueInput[]; videoUrl?: string }>,
      res: Response,
    ) => {
      const { voice = 'Puck', durationSec = 40, cues = [], videoUrl } = req.body || {};
      const id = crypto.randomUUID();
      const outputMp4Path = path.join(EXPORTS_DIR, `${id}.mp4`);
      const sessionDir = path.join(EXPORTS_DIR, `${id}_session`);
      fs.mkdirSync(sessionDir, { recursive: true });

      try {
        let inputVideo = path.resolve(__dirname, 'public/dev-celular-pdf-40s.mp4');
        if (videoUrl && videoUrl.includes('loja')) {
          inputVideo = path.resolve(__dirname, 'public/video-loja-limpo-9x16.mp4');
        } else if (videoUrl && videoUrl.includes('termux')) {
          inputVideo = path.resolve(__dirname, 'public/video-termux-limpo-9x16.mp4');
        } else if (videoUrl && videoUrl.includes('apk')) {
          inputVideo = path.resolve(__dirname, 'public/video-apk-limpo-9x16.mp4');
        }

        await muxVideoWithTimedNarration({
          videoArgs: ['-stream_loop', '-1', '-i', inputVideo],
          videoFilter: 'scale=1080:1920:flags=lanczos,fps=60',
          durationSec,
          voice,
          cues,
          sessionDir,
          outputMp4Path,
        });

        const stat = fs.statSync(outputMp4Path);
        fs.rmSync(sessionDir, { recursive: true, force: true });

        res.json({
          id,
          mp4Url: `/api/video/stream/${id}.mp4`,
          downloadUrl: `/api/video/download/${id}.mp4`,
          filename: 'demonstracao-9x16-60fps.mp4',
          sizeBytes: stat.size,
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Falha ao converter vídeo para MP4.';
        console.error('[Video MP4 mux error]', msg);
        res.status(500).json({ error: msg });
      }
    },
  );

  // 2B. Fallback for Safari / iOS / WebViews without MediaRecorder canvas capture: JPEG frames batch
  app.post('/api/video/session/:id/frames', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const session = exportSessions.get(id);
    if (!session) {
      res.status(404).json({ error: 'Sessão de vídeo expirada.' });
      return;
    }

    const body = (req.body ?? {}) as { frames?: unknown };
    const frames = Array.isArray(body.frames) ? body.frames : [];
    for (const item of frames) {
      if (typeof item !== 'string') continue;
      const base64Data = item.replace(/^data:image\/\w+;base64,/, '');
      const fileName = `frame_${String(session.frameCount).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(session.dirPath, fileName), Buffer.from(base64Data, 'base64'));
      session.frameCount += 1;
    }

    res.json({ received: session.frameCount });
  });

  app.post('/api/video/session/:id/finalize-frames', async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const session = exportSessions.get(id);
    if (!session) {
      res.status(404).json({ error: 'Sessão de vídeo expirada.' });
      return;
    }

    const body = (req.body ?? {}) as { fps?: unknown };
    const fps = typeof body.fps === 'number' && body.fps >= 10 && body.fps <= 60 ? body.fps : 24;
    const outputMp4Path = path.join(EXPORTS_DIR, `${id}.mp4`);

    try {
      await muxVideoWithTimedNarration({
        videoArgs: ['-framerate', String(fps), '-i', path.join(session.dirPath, 'frame_%05d.jpg')],
        videoFilter: 'scale=1080:1920:flags=lanczos,fps=60',
        durationSec: session.durationSec,
        voice: session.voice,
        cues: session.cues,
        sessionDir: session.dirPath,
        outputMp4Path,
      });

      const stat = fs.statSync(outputMp4Path);
      fs.rmSync(session.dirPath, { recursive: true, force: true });
      exportSessions.delete(id);

      res.json({
        id,
        mp4Url: `/api/video/stream/${id}.mp4`,
        downloadUrl: `/api/video/download/${id}.mp4`,
        filename: 'demonstracao-9x16-60fps.mp4',
        sizeBytes: stat.size,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao montar vídeo MP4.';
      console.error('[Video frames mux error]', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 3. Direct MP4 Download (Attachment) & Streaming (Inline Range)
  app.get('/api/video/download/:file', (req: Request, res: Response) => {
    const rawFile = String(req.params.file || '');
    if (rawFile === 'video-cortado.mp4' || rawFile === 'video-cortado') {
      const publicCortado = path.resolve(__dirname, 'public/video-cortado.mp4');
      if (fs.existsSync(publicCortado)) {
        res.download(publicCortado, 'video-cortado.mp4');
        return;
      }
    }
    if (rawFile === 'capa-video-cortado.jpg') {
      const publicCortadoCover = path.resolve(__dirname, 'public/capa-video-cortado.jpg');
      if (fs.existsSync(publicCortadoCover)) {
        res.download(publicCortadoCover, 'capa-video-cortado.jpg');
        return;
      }
    }
    if (rawFile === 'video-clinica-victor-dias-9x16.mp4') {
      const publicClinica = path.resolve(__dirname, 'public/video-clinica-victor-dias-9x16.mp4');
      if (fs.existsSync(publicClinica)) {
        res.download(publicClinica, 'video-clinica-victor-dias-9x16.mp4');
        return;
      }
    }
    if (rawFile === 'capa-clinica-victor-dias-9x16.jpg') {
      const publicClinicaCover = path.resolve(__dirname, 'public/capa-clinica-victor-dias-9x16.jpg');
      if (fs.existsSync(publicClinicaCover)) {
        res.download(publicClinicaCover, 'capa-clinica-victor-dias-9x16.jpg');
        return;
      }
    }
    if (rawFile === 'crie-site-app-celular-25s.mp4' || rawFile === 'reel25s.mp4') {
      const publicReel25 = path.resolve(__dirname, 'public/crie-site-app-celular-25s.mp4');
      if (fs.existsSync(publicReel25)) {
        res.download(publicReel25, 'crie-site-app-celular-25s.mp4');
        return;
      }
    }
    if (rawFile === 'capa-crie-site-app-25s.jpg') {
      const publicCover25 = path.resolve(__dirname, 'public/capa-crie-site-app-25s.jpg');
      if (fs.existsSync(publicCover25)) {
        res.download(publicCover25, 'capa-crie-site-app-25s.jpg');
        return;
      }
    }
    if (rawFile === 'dev-celular-pdf-40s.mp4' || rawFile === 'mobilepdf.mp4') {
      const publicMobilePdf = path.resolve(__dirname, 'public/dev-celular-pdf-40s.mp4');
      if (fs.existsSync(publicMobilePdf)) {
        res.download(publicMobilePdf, 'dev-celular-pdf-40s.mp4');
        return;
      }
    }
    if (rawFile === 'capa-dev-celular-pdf-9x16.jpg') {
      const publicCover = path.resolve(__dirname, 'public/capa-dev-celular-pdf-9x16.jpg');
      if (fs.existsSync(publicCover)) {
        res.download(publicCover, 'capa-dev-celular-pdf-9x16.jpg');
        return;
      }
    }
    if (!/^[a-f0-9-]{8,40}\.mp4$/i.test(rawFile)) {
      res.status(400).send('Invalid video ID');
      return;
    }
    const filePath = path.join(EXPORTS_DIR, rawFile);
    if (!fs.existsSync(filePath)) {
      res.status(404).send('Vídeo expirado ou não encontrado. Gere novamente no estúdio.');
      return;
    }
    res.download(filePath, 'demonstracao-9x16-60fps.mp4');
  });

  app.get('/api/video/stream/:file', (req: Request, res: Response) => {
    const rawFile = String(req.params.file || '');
    if (!/^[a-f0-9-]{8,40}\.mp4$/i.test(rawFile)) {
      res.status(400).send('Invalid video ID');
      return;
    }
    const filePath = path.join(EXPORTS_DIR, rawFile);
    if (!fs.existsSync(filePath)) {
      res.status(404).send('Vídeo expirado ou não encontrado. Gere novamente no estúdio.');
      return;
    }
    res.sendFile(filePath, {
      headers: {
        'Content-Type': 'video/mp4',
        'Cache-Control': 'public, max-age=1800',
      },
    });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found' });
  });

  const publicDir = path.resolve(__dirname, 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  app.get(
    [
      '/larissa',
      '/larissapereira',
      '/larissa-pereira',
      '/larissa-academy',
      '/cilios-larissa',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'larissa-pereira.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(
    [
      '/anakelly',
      '/anakellymartins',
      '/anakelly-martins',
      '/espaco-kelly-beauty',
      '/espacokellybeauty',
      '/kellybeauty',
      '/kelly-beauty',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'anakelly-martins.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(['/video-player', '/player', '/ver-video'], (_req: Request, res: Response) => {
    const target = path.resolve(publicDir, 'video-player.html');
    if (fs.existsSync(target)) {
      res.sendFile(target);
      return;
    }
    res.status(404).send('Not found');
  });

  app.get(
    [
      '/dra-caroline-maira',
      '/dra-caroline',
      '/caroline-maira',
      '/dracarolinemaira',
      '/consultorio-caroline',
      '/consultorio-dentistas',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'dra-caroline-maira.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(
    [
      '/flavia-designer',
      '/flaviadesigner',
      '/flavia',
      '/flavia-lash',
      '/flavialash',
      '/flaviasanguinete',
      '/flavia-lash-designer',
      '/lash-designer',
      '/celestial-studio',
      '/celestial',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'flavia-designer.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(
    [
      '/lanceprime',
      '/lance-prime',
      '/lanceprimeleiloes',
      '/leilao',
      '/leiloes',
      '/cadastro-leilao',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'lanceprime.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(
    [
      '/g4-store',
      '/g4store',
      '/g4',
      '/loja-g4',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'g4-store.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(
    [
      '/vh-multimarcas',
      '/vhmultimarcas',
      '/vh',
      '/loja-vh',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'vh-multimarcas.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  app.get(
    [
      '/vt-store',
      '/vtstore',
      '/vt',
      '/loja-vt',
      '/lojavtstore',
      '/lojavt',
    ],
    (_req: Request, res: Response) => {
      const target = path.resolve(publicDir, 'vt-store.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      res.status(404).send('Not found');
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    app.get('/', (_req: Request, res: Response, next) => {
      const target = path.resolve(publicDir, 'flavia-designer.html');
      if (fs.existsSync(target)) {
        res.sendFile(target);
        return;
      }
      next();
    });

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get('*', async (req: Request, res: Response, next) => {
      const accept = String(req.headers.accept || '');
      const cleanPath = (req.path || '/').replace(/\/+$/, '') || '/';
      const wantsCustomMetaHtml =
        accept.includes('text/html') &&
        !cleanPath.includes('.') &&
        (cleanPath === '/' ||
          /^\/(luck833|slots|slot|pgslots|cassino|jogos|lobby)(\/[^/]+)?$/i.test(cleanPath) ||
          GCM_PORTAL_ROUTE_RE.test(cleanPath));

      if (!wantsCustomMetaHtml) {
        next();
        return;
      }

      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const syncedHtml = injectSyncedPortalMeta(rawHtml, req);
        const transformed = await vite.transformIndexHtml(req.originalUrl, syncedHtml);
        res.status(200).set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      const htmlPath = resolveProductionHtml(req, distDir);
      if (htmlPath.endsWith('index-noticias.html') || htmlPath.endsWith('index.html')) {
        const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
        const syncedHtml = injectSyncedPortalMeta(rawHtml, req);
        res.status(200).set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' }).end(syncedHtml);
        return;
      }
      res.sendFile(htmlPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
