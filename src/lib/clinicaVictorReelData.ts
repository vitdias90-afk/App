import cena1Img from '../assets/images/vd_reel_clinica_1_pt.jpg';
import cena2Img from '../assets/images/vd_reel_clinica_2_pt.jpg';
import cena3Img from '../assets/images/vd_reel_clinica_3_pt.jpg';
import cena4Img from '../assets/images/vd_reel_clinica_4_pt.jpg';
import cena5Img from '../assets/images/vd_reel_clinica_5_pt.jpg';
import cena6Img from '../assets/images/vd_reel_clinica_6_pt.jpg';

export interface ClinicaVictorScene {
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

export const CLINICA_VICTOR_REEL = {
  id: 'video-clinica-victor-dias-9x16',
  title: 'Sites & Atendimento 24h para Clínicas (Com Marca Victor Dias · Sem Direitos Autorais)',
  shortTitle: 'Clínicas · Victor Dias',
  subtitle:
    'Reels 9:16 100% autoral para sua marca (Victor Dias · Engenharia Web): visuais originais em 6 cenas com movimento suave, legendas dinâmicas em PT-BR e locução Gemini Puck sincronizada.',
  durationSec: 36,
  fps: 30,
  aspect: '9:16' as const,
  resolutionLabel: '1080 × 1920 (9:16) · 30fps',
  mp4Url: '/video-clinica-victor-dias-9x16.mp4',
  downloadUrl: '/api/video/download/video-clinica-victor-dias-9x16.mp4',
  filename: 'video-clinica-victor-dias-9x16.mp4',
  sizeLabel: '12.6 MB',
  coverUrl: '/capa-clinica-victor-dias-9x16.jpg',
  coverDownloadUrl: '/api/video/download/capa-clinica-victor-dias-9x16.jpg',
  coverFilename: 'capa-clinica-victor-dias-9x16.jpg',
  scenes: [
    {
      id: 'cena-1',
      cueId: 'clinica36-cena-1',
      index: 0,
      startSec: 0,
      endSec: 6,
      voiceStartSec: 0.25,
      voiceEndSec: 4.95,
      timeRange: '00:00 – 00:06',
      stageTag: 'GANCHO',
      cameraLabel: 'CENA 1 · SÓ INSTAGRAM?',
      onScreenText: 'SÓ INSTAGRAM NA SUA CLÍNICA?',
      narrationText:
        'Se a sua clínica só tem Instagram, presta atenção. Ele funciona pra quem já te segue...',
      imageUrl: cena1Img,
      audioUrl: '/assets/audio/victor-clinica-36s/cena-1.wav',
    },
    {
      id: 'cena-2',
      cueId: 'clinica36-cena-2',
      index: 1,
      startSec: 6,
      endSec: 12,
      voiceStartSec: 6.2,
      voiceEndSec: 11.67,
      timeRange: '00:06 – 00:12',
      stageTag: 'REVELAÇÃO',
      cameraLabel: 'CENA 2 · BUSCA ÀS 22:59',
      onScreenText: 'QUEM SENTE DOR ÀS 23H PESQUISA NO GOOGLE',
      narrationText:
        '...mas quem tá com dor às onze da noite pesquisa no Google por três respostas:',
      imageUrl: cena2Img,
      audioUrl: '/assets/audio/victor-clinica-36s/cena-2.wav',
    },
    {
      id: 'cena-3',
      cueId: 'clinica36-cena-3',
      index: 2,
      startSec: 12,
      endSec: 18,
      voiceStartSec: 12.2,
      voiceEndSec: 17.65,
      timeRange: '00:12 – 00:18',
      stageTag: 'IMPACTO',
      cameraLabel: 'CENA 3 · AS 3 RESPOSTAS',
      onScreenText: '1. QUEM ATENDE | 2. SE RESOLVE | 3. COMO AGENDAR',
      narrationText:
        'Quem vai atender, se o tratamento resolve e como agendar. Sem site, vai pro concorrente.',
      imageUrl: cena3Img,
      audioUrl: '/assets/audio/victor-clinica-36s/cena-3.wav',
    },
    {
      id: 'cena-4',
      cueId: 'clinica36-cena-4',
      index: 3,
      startSec: 18,
      endSec: 24,
      voiceStartSec: 18.25,
      voiceEndSec: 22.85,
      timeRange: '00:18 – 00:24',
      stageTag: 'VIRADA',
      cameraLabel: 'CENA 4 · SITE OFICIAL VICTOR DIAS',
      onScreenText: 'SITE OFICIAL + WHATSAPP EM APENAS 1 TOQUE',
      narrationText:
        'Com o site oficial da Victor Dias, o paciente vê tudo e chama em um toque.',
      imageUrl: cena4Img,
      audioUrl: '/assets/audio/victor-clinica-36s/cena-4.wav',
    },
    {
      id: 'cena-5',
      cueId: 'clinica36-cena-5',
      index: 4,
      startSec: 24,
      endSec: 30,
      voiceStartSec: 24.2,
      voiceEndSec: 29.64,
      timeRange: '00:24 – 00:30',
      stageTag: 'IMPACTO',
      cameraLabel: 'CENA 5 · AGENDA CHEIA 07:10',
      onScreenText: 'ATENDIMENTO 24H ENCHE SUA AGENDA ANTES DO CAFÉ',
      narrationText:
        'Seu atendimento automático responde vinte e quatro horas e enche sua agenda antes do café.',
      imageUrl: cena5Img,
      audioUrl: '/assets/audio/victor-clinica-36s/cena-5.wav',
    },
    {
      id: 'cena-6',
      cueId: 'clinica36-cena-6',
      index: 5,
      startSec: 30,
      endSec: 36,
      voiceStartSec: 30.25,
      voiceEndSec: 35.18,
      timeRange: '00:30 – 00:36',
      stageTag: 'CHAMADA',
      cameraLabel: 'CENA 6 · MARCA VICTOR DIAS',
      onScreenText: 'VICTOR DIAS · COMENTE CLÍNICA OU CHAME AGORA',
      narrationText:
        'Fazemos uma prévia com o nome da sua clínica. Comente CLÍNICA ou chame agora.',
      imageUrl: cena6Img,
      audioUrl: '/assets/audio/victor-clinica-36s/cena-6.wav',
    },
  ] satisfies ClinicaVictorScene[],
};
