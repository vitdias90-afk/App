import cena1Img from '../assets/images/reel_cena_1_smartphone_terminal_1798344612729.jpg';
import cena2Img from '../assets/images/reel_cena_2_codigo_copiar_colar_1798344613314.jpg';
import cena3Img from '../assets/images/reel_cena_3_montagem_automatica_1798344613293.jpg';
import cena4Img from '../assets/images/reel_cena_4_site_app_pronto_1798344614207.jpg';
import cena5Img from '../assets/images/reel_cena_5_online_publicado_1798344614322.jpg';

export interface Reel25sScene {
  id: string;
  cueId: string;
  index: number;
  startSec: number;
  endSec: number;
  voiceStartSec: number;
  voiceEndSec: number;
  timeRange: string;
  stageTag: string;
  cameraLabel: string;
  onScreenText: string;
  narrationText: string;
  imageUrl: string;
  audioUrl: string;
}

export const REEL_25S_VIDEO = {
  id: 'crie-site-app-celular-25s',
  title: 'Crie Qualquer Site ou Aplicativo no Celular em 25 Segundos (Copiando e Colando)',
  shortTitle: 'Site & App em 25s',
  subtitle:
    'Vídeo vertical 9:16 em 5 cenas de 5 segundos com lente grande-angular panorâmica, iluminação dramática de estúdio e narração Gemini Puck sincronizada em PT-BR.',
  durationSec: 25,
  fps: 30,
  aspect: '9:16' as const,
  resolutionLabel: '1080 × 1920 (9:16) · 30fps',
  mp4Url: '/crie-site-app-celular-25s.mp4',
  downloadUrl: '/api/video/download/crie-site-app-celular-25s.mp4',
  filename: 'crie-site-app-celular-25s.mp4',
  sizeLabel: '9.1 MB',
  coverUrl: '/capa-crie-site-app-25s.jpg',
  coverDownloadUrl: '/api/video/download/capa-crie-site-app-25s.jpg',
  coverFilename: 'capa-crie-site-app-25s.jpg',
  scenes: [
    {
      id: 'cena-1',
      cueId: 'reel25-cena-1',
      index: 0,
      startSec: 0,
      endSec: 5,
      voiceStartSec: 0.18,
      voiceEndSec: 4.62,
      timeRange: '00:00 – 00:05',
      stageTag: 'GANCHO',
      cameraLabel: 'CENA 1 · GRANDE-ANGULAR 35MM',
      onScreenText: 'AINDA ACHA QUE PRECISA PROGRAMAR?',
      narrationText:
        'Você ainda acha que precisa saber programar para criar sites e aplicativos profissionais?',
      imageUrl: cena1Img,
      audioUrl: '/assets/audio/puck-25s/cena-1.wav',
    },
    {
      id: 'cena-2',
      cueId: 'reel25-cena-2',
      index: 1,
      startSec: 5,
      endSec: 10,
      voiceStartSec: 5.14,
      voiceEndSec: 9.83,
      timeRange: '00:05 – 00:10',
      stageTag: 'REVELAÇÃO',
      cameraLabel: 'CENA 2 · TERMINAL & DOCUMENTO',
      onScreenText: 'TUDO PELO CELULAR COPIANDO E COLANDO',
      narrationText:
        'Hoje você cria qualquer sistema completo direto do seu celular, apenas copiando e colando comandos prontos.',
      imageUrl: cena2Img,
      audioUrl: '/assets/audio/puck-25s/cena-2.wav',
    },
    {
      id: 'cena-3',
      cueId: 'reel25-cena-3',
      index: 2,
      startSec: 10,
      endSec: 15,
      voiceStartSec: 10.12,
      voiceEndSec: 14.84,
      timeRange: '00:10 – 00:15',
      stageTag: 'IMPACTO',
      cameraLabel: 'CENA 3 · MONTAGEM AUTOMÁTICA',
      onScreenText: '1. COPIA  |  2. COLA  |  3. PRONTO',
      narrationText:
        'Passo um: você copia a estrutura. Passo dois: cola no terminal. Em segundos, toda a base é montada sozinha.',
      imageUrl: cena3Img,
      audioUrl: '/assets/audio/puck-25s/cena-3.wav',
    },
    {
      id: 'cena-4',
      cueId: 'reel25-cena-4',
      index: 3,
      startSec: 15,
      endSec: 20,
      voiceStartSec: 15.12,
      voiceEndSec: 19.85,
      timeRange: '00:15 – 00:20',
      stageTag: 'VIRADA',
      cameraLabel: 'CENA 4 · SITE & APP PRONTOS',
      onScreenText: 'SITE E APP PRONTOS SEM MENSALIDADE',
      narrationText:
        'Sem mensalidade cara e sem escrever uma linha de código do zero. Seu site ou aplicativo sai pronto para rodar.',
      imageUrl: cena4Img,
      audioUrl: '/assets/audio/puck-25s/cena-4.wav',
    },
    {
      id: 'cena-5',
      cueId: 'reel25-cena-5',
      index: 4,
      startSec: 20,
      endSec: 25,
      voiceStartSec: 20.22,
      voiceEndSec: 24.46,
      timeRange: '00:20 – 00:25',
      stageTag: 'CHAMADA',
      cameraLabel: 'CENA 5 · DEPLOYED / ONLINE',
      onScreenText: 'ACESSE O PASSO A PASSO NO LINK DA BIO',
      narrationText:
        'Quer o passo a passo completo para copiar e colar hoje mesmo? Clique no link da bio agora.',
      imageUrl: cena5Img,
      audioUrl: '/assets/audio/puck-25s/cena-5.wav',
    },
  ] satisfies Reel25sScene[],
};
