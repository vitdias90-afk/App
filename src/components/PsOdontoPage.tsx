import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import hero3dImg from '../assets/images/ps_odonto_hero_3d_1798567726420.jpg';
import protese3dImg from '../assets/images/ps_odonto_protese_3d_1798567725618.jpg';
import implante3dImg from '../assets/images/ps_odonto_implante_3d_1798567724933.jpg';
import ortodontia3dImg from '../assets/images/ps_odonto_ortodontia_3d_1798567726206.jpg';
import endodontia3dImg from '../assets/images/ps_odonto_endodontia_3d_1798567726716.jpg';
import clinicaRealImg from '../assets/images/ps_odonto_clinica_real_1798567726702.jpg';
import drArrheniusLogoImg from '../assets/images/dr_arrhenius_logo_3d_1798580488110.jpg';
import skinbooster3dImg from '../assets/images/skinbooster_3d_treatment_1798580489890.jpg';
import harmonizacao3dImg from '../assets/images/harmonizacao_orofacial_3d_1798580520295.jpg';

const SKINBOOSTER_CASE_IMG = '/assets/aistudio/AISelect_20261229_183653_WhatsApp_00def48c.jpg';
const WHATSAPP_URL =
  'https://wa.me/557399948193?text=Ol%C3%A1%2C%20gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o%20com%20o%20Dr.%20Arrhenius%20Lima.';
const INSTAGRAM_URL = 'https://www.instagram.com/psodonto.oficial/';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Travessa+Princesa+Isabel,+133,+Centro,+Teixeira+de+Freitas+-+BA,+45985-184,+Brasil';

type SpecialtyId =
  | 'protese'
  | 'implantes'
  | 'ortodontia'
  | 'endodontia'
  | 'harmonizacao'
  | 'odontopediatria'
  | 'dentistica';

interface SpecialtyStep {
  num: string;
  title: string;
  text: string;
}

interface SpecialtyItem {
  id: SpecialtyId;
  number: string;
  title: string;
  short: string;
  detail: string;
  visualCaption: string;
  image?: string;
  svgVariant?: 'kids' | 'aesthetics';
  steps: SpecialtyStep[];
  benefits: string[];
}

const SPECIALTIES: SpecialtyItem[] = [
  {
    id: 'protese',
    number: '01',
    title: 'Prótese',
    short: 'Reabilitação estética e funcional para repor dentes perdidos com encaixe natural.',
    detail:
      'Planejamos próteses fixas, removíveis ou sobre implantes com leitura digital para devolver mastigação firme, fala confortável e harmonia facial.',
    visualCaption: 'Visual 3D: encaixe preciso da prótese e restauração da mastigação',
    image: protese3dImg,
    steps: [
      {
        num: '01',
        title: 'Avaliação e Moldagem Digital',
        text: 'Mapeamos sua arcada para garantir adaptação exata à gengiva e aos dentes vizinhos.',
      },
      {
        num: '02',
        title: 'Design Estético da Porcelana',
        text: 'Cor, brilho e anatomia são escolhidos em harmonia com o seu sorriso natural.',
      },
      {
        num: '03',
        title: 'Encaixe e Ajuste Oclusal',
        text: 'Fixação segura com checagem de mordida para máximo conforto no dia a dia.',
      },
    ],
    benefits: [
      'Próteses fixas, parciais e sobre implantes',
      'Acabamento natural com alta durabilidade',
      'Acompanhamento de adaptação pós-entrega',
    ],
  },
  {
    id: 'implantes',
    number: '02',
    title: 'Implantes',
    short: 'Pinos de titânio e coroas personalizadas para devolver a firmeza ao mastigar.',
    detail:
      'Os implantes substituem a raiz dental com segurança e previsibilidade, preservando a estrutura óssea e devolvendo estabilidade próxima ao dente natural.',
    visualCaption: 'Visual 3D: osseointegração do pino de titânio e fixação da coroa',
    image: implante3dImg,
    steps: [
      {
        num: '01',
        title: 'Planejamento Integrado',
        text: 'Análise clínica e de imagem para definir posição e angulação ideais do pino.',
      },
      {
        num: '02',
        title: 'Osseointegração',
        text: 'O pino de titânio biocompatível se une firmemente ao osso de maneira segura.',
      },
      {
        num: '03',
        title: 'Pilar e Coroa Personalizada',
        text: 'A coroa definitiva é instalada sobre o pilar para restaurar força e estética.',
      },
    ],
    benefits: [
      'Estabilidade real ao sorrir e mastigar',
      'Preservação dos dentes vizinhos saudáveis',
      'Protocolos modernos com foco em conforto',
    ],
  },
  {
    id: 'ortodontia',
    number: '03',
    title: 'Ortodontia',
    short: 'Alinhamento dental e correção de distúrbios oclusais para todas as idades.',
    detail:
      'Movimentação dentária gradual e planejada para corrigir mordida cruzada, aberta, profunda e apinhamentos, elevando a saúde gengival e a estética do rosto.',
    visualCaption: 'Visual 3D: movimentação gradual dos dentes com alinhador e braquetes',
    image: ortodontia3dImg,
    steps: [
      {
        num: '01',
        title: 'Diagnóstico Oclusal',
        text: 'Avaliamos o encaixe da mordida e traçamos a previsão de cada fase do movimento.',
      },
      {
        num: '02',
        title: 'Alinhamento Progressivo',
        text: 'Forças leves e contínuas reposicionam os dentes de forma segura e confortável.',
      },
      {
        num: '03',
        title: 'Manutenção e Contenção',
        text: 'Acompanhamento mensal e contenção final para preservar o novo sorriso.',
      },
    ],
    benefits: [
      'Opções estéticas, fixas e alinhadores',
      'Melhora da mastigação e da higienização',
      'Prevenção de desgastes e dores articulares',
    ],
  },
  {
    id: 'endodontia',
    number: '04',
    title: 'Endodontia',
    short: 'Tratamento de canal moderno, preciso e indolor para preservar o dente natural.',
    detail:
      'Corte anatômico ilustrativo do cuidado interno do dente: limpeza delicada dos canais, desinfecção completa e selamento biocompatível para encerrar a dor.',
    visualCaption: 'Corte 3D: limpeza de precisão e selamento biocompatível do canal',
    image: endodontia3dImg,
    steps: [
      {
        num: '01',
        title: 'Acesso e Anestesia Local',
        text: 'Conforto absoluto antes de iniciar o cuidado interno do elemento dental.',
      },
      {
        num: '02',
        title: 'Limpeza de Precisão',
        text: 'Instrumentação cuidadosa que remove o tecido inflamado preservando a raiz.',
      },
      {
        num: '03',
        title: 'Selamento e Proteção',
        text: 'Vedação hermética do canal para impedir novas infecções e salvar o dente.',
      },
    ],
    benefits: [
      'Alívio rápido da dor e sensibilidade',
      'Preservação da estrutura dental original',
      'Ambiente calmo com técnicas atualizadas',
    ],
  },
  {
    id: 'harmonizacao',
    number: '05',
    title: 'Harmonização Orofacial',
    short: 'Equilíbrio estético facial, Skinbooster e bioestímulo de colágeno com naturalidade.',
    detail:
      'Planejamento facial tridimensional focado em valorizar seus traços naturais, promover hidratação profunda, suavizar linhas finas e estimular colágeno com segurança e sutileza.',
    visualCaption: 'Visual 3D: mapeamento das proporções faciais e pontos de equilíbrio',
    image: harmonizacao3dImg,
    steps: [
      {
        num: '01',
        title: 'Mapeamento Facial e Proporções',
        text: 'Análise detalhada da face, da pele e das expectativas para um plano individualizado.',
      },
      {
        num: '02',
        title: 'Protocolos de Hidratação e Colágeno',
        text: 'Aplicações precisas, como o Skinbooster, que recuperam viço, firmeza e textura suave.',
      },
      {
        num: '03',
        title: 'Naturalidade e Acompanhamento',
        text: 'Resultados progressivos que rejuvenescem sem alterar a identidade do seu rosto.',
      },
    ],
    benefits: [
      'Realce sutil respeitando seus traços naturais',
      'Skinbooster para hidratação profunda e glow',
      'Plano 100% personalizado pelo Dr. Arrhenius Lima',
    ],
  },
  {
    id: 'odontopediatria',
    number: '06',
    title: 'Odontopediatria',
    short: 'Atendimento acolhedor, lúdico e preventivo para cuidar das crianças desde cedo.',
    detail:
      'Criamos uma experiência leve e segura para bebês, crianças e adolescentes, acompanhando cada fase da troca dentária e orientando pais com carinho.',
    visualCaption: 'Visual 3D ilustrativo: cuidado lúdico, gentil e preventivo infantil',
    svgVariant: 'kids',
    steps: [
      {
        num: '01',
        title: 'Acolhimento Sem Pressa',
        text: 'Apresentamos o consultório de forma lúdica para conquistar a confiança da criança.',
      },
      {
        num: '02',
        title: 'Prevenção Ativa',
        text: 'Aplicação preventiva, orientação de escovação e acompanhamento do crescimento.',
      },
      {
        num: '03',
        title: 'Parceria com a Família',
        text: 'Dicas práticas de alimentação e higiene para manter sorrisos saudáveis em casa.',
      },
    ],
    benefits: [
      'Atendimento paciente e adaptado à idade',
      'Prevenção de cáries desde o primeiro dente',
      'Construção de bons hábitos para a vida toda',
    ],
  },
  {
    id: 'dentistica',
    number: '07',
    title: 'Dentística',
    short: 'Restaurações estéticas, limpeza profunda (check-up) e clareamento dental.',
    detail:
      'Valorizamos a naturalidade do seu sorriso com resinas de alta estética, check-up preventivo completo e protocolos seguros de clareamento supervisionado.',
    visualCaption: 'Visual 3D ilustrativo: restauração estética e brilho natural do esmalte',
    svgVariant: 'aesthetics',
    steps: [
      {
        num: '01',
        title: 'Check-up e Profilaxia',
        text: 'Limpeza profunda que remove placas e prepara os dentes com total saúde.',
      },
      {
        num: '02',
        title: 'Restauração Imperceptível',
        text: 'Resinas estratificadas que reproduzem cor e translucidez do esmalte natural.',
      },
      {
        num: '03',
        title: 'Clareamento Supervisionado',
        text: 'Protocolo gradual com acompanhamento clínico para realçar o brilho sem sensibilidade excessiva.',
      },
    ],
    benefits: [
      'Resultados harmônicos e sem artificialidade',
      'Proteção do esmalte durante o clareamento',
      'Check-up preventivo integrado às demais áreas',
    ],
  },
];

const ORTHO_GUIDE_CARDS = [
  {
    idx: '01',
    kicker: 'Capa · Guia Educativo',
    title: '5 Curiosidades sobre o Tratamento Ortodôntico',
    body: 'Entenda como o aparelho transforma seu sorriso com segurança — da melhora na escovação até o alívio de sobrecargas na mordida, em qualquer idade.',
    highlights: [
      'Não existe idade limite para alinhar o sorriso',
      'Dentes alinhados facilitam a limpeza diária',
      'Movimentação gradual e planejada',
    ],
    featured: true,
  },
  {
    idx: '02',
    kicker: 'Indicações',
    title: 'Principais Indicações',
    body: 'O tratamento ortodôntico atua na função e na estética ao mesmo tempo, trazendo equilíbrio duradouro para toda a boca.',
    highlights: [
      '1. Corrigir distúrbios oclusais',
      '2. Alinhar os dentes',
      '3. Melhorar a saúde bucal',
    ],
    featured: false,
  },
  {
    idx: '03',
    kicker: 'Manutenção',
    title: 'Importância da Manutenção Periódica',
    body: 'Essas consultas permitem ajustes necessários e garantem que tudo esteja progredindo como planejado. Não pule suas consultas — elas são a chave para alcançar o sorriso dos seus sonhos!',
    highlights: [
      'Ajustes precisos em cada etapa',
      'Avaliação contínua da saúde da gengiva',
      'Previsibilidade no tempo total de tratamento',
    ],
    featured: false,
  },
  {
    idx: '04',
    kicker: 'Cuidados Diários',
    title: 'Cuidados com o Aparelho e com os Dentes',
    body: 'Evite alimentos duros ou pegajosos que podem danificar as estruturas e faça uma higiene bucal caprichada após cada refeição com escova interdental para evitar cáries e gengivite.',
    highlights: [
      'Higiene completa após cada refeição',
      'Uso diário de escova interdental',
      'Atenção redobrada com alimentos duros',
    ],
    featured: false,
  },
  {
    idx: '05',
    kicker: 'Dica Extra',
    title: 'Prevenção & Check-up',
    body: 'Acompanhamento preventivo contínuo para manter gengivas saudáveis durante todo o tratamento ortodôntico e preservar o resultado após a remoção.',
    highlights: [
      'Profilaxias regulares durante o uso do aparelho',
      'Monitoramento da saúde do esmalte',
      'Uso correto da contenção final',
    ],
    featured: false,
  },
];

const QUALITY_PILLARS = [
  {
    title: 'Equipe Multidisciplinar Integrada',
    desc: 'Especialistas atuando em conjunto para diagnósticos completos e planos unificados no mesmo lugar.',
    tag: '7 Áreas Integradas',
    icon: Users,
  },
  {
    title: 'Protocolo de Biossegurança Rigoroso',
    desc: 'Ambiente esterilizado e equipamentos modernos com padrão hospitalar em cada atendimento.',
    tag: 'Padrão Hospitalar',
    icon: ShieldCheck,
  },
  {
    title: 'Aceitamos Convênios',
    desc: 'Facilidade e cobertura de planos odontológicos para cuidar de você e de toda a sua família.',
    tag: 'Cobertura Ágil',
    icon: CheckCircle2,
  },
  {
    title: 'Atendimento Humanizado (Adulto e Infantil)',
    desc: 'Cuidado focado no bem-estar, escuta atenta e conforto do paciente em todas as etapas.',
    tag: 'Cuidado Acolhedor',
    icon: Sparkles,
  },
];

function PsLogoMark({ compact = false, size }: { compact?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg'
      ? 'w-16 h-16'
      : size === 'md'
        ? 'w-12 h-12'
        : compact
          ? 'w-9 h-9'
          : 'w-10 h-10';
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-[#0F1117] ring-1 ring-[#D4AF37]/65 shadow-sm overflow-hidden shrink-0 ${dims}`}
    >
      <img
        src={drArrheniusLogoImg}
        alt="Emblema circular dourado Dr. Arrhenius Lima"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </span>
  );
}

function SpecialtySvgArt({ variant }: { variant: 'kids' | 'aesthetics' }) {
  if (variant === 'kids') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#F0FAFA] via-[#DDF4F1] to-[#BFE8E4] flex items-center justify-center p-6">
        <svg viewBox="0 0 320 220" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <defs>
            <radialGradient id="psKidsGlow" cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#BFE8E4" stopOpacity="0.2" />
            </radialGradient>
            <linearGradient id="psKidsTooth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E6F5F3" />
            </linearGradient>
          </defs>
          <circle cx="160" cy="110" r="88" fill="url(#psKidsGlow)" />
          <ellipse cx="160" cy="186" rx="58" ry="12" fill="#10A896" opacity="0.16" />
          <path
            d="M160 44C132 44 114 57 107 76C100 96 103 120 110 144C116 164 123 182 135 182C145 182 149 160 160 160C171 160 175 182 185 182C197 182 204 164 210 144C217 120 220 96 213 76C206 57 188 44 160 44Z"
            fill="url(#psKidsTooth)"
            stroke="#10A896"
            strokeWidth="3.5"
          />
          <circle cx="141" cy="100" r="5" fill="#1E1656" />
          <circle cx="179" cy="100" r="5" fill="#1E1656" />
          <circle cx="142.5" cy="98" r="1.8" fill="#FFFFFF" />
          <circle cx="180.5" cy="98" r="1.8" fill="#FFFFFF" />
          <ellipse cx="129" cy="112" rx="7" ry="4" fill="#BFE8E4" />
          <ellipse cx="191" cy="112" rx="7" ry="4" fill="#BFE8E4" />
          <path
            d="M142 117C147 127 153 131 160 131C167 131 173 127 178 117"
            stroke="#10A896"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M236 62L240 72L250 76L240 80L236 90L232 80L222 76L232 72L236 62Z"
            fill="#10A896"
          />
          <path
            d="M84 52L87 59L94 62L87 65L84 72L81 65L74 62L81 59L84 52Z"
            fill="#1E1656"
            opacity="0.7"
          />
          <circle cx="242" cy="136" r="6" fill="#10A896" opacity="0.55" />
          <circle cx="76" cy="132" r="5" fill="#FFFFFF" stroke="#10A896" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#F8FAFA] via-[#E1F5F3] to-[#BFE8E4] flex items-center justify-center p-6">
      <svg viewBox="0 0 320 220" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <defs>
          <linearGradient id="psFacet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F2FCFB" />
            <stop offset="100%" stopColor="#D7F2EE" />
          </linearGradient>
        </defs>
        <ellipse cx="160" cy="184" rx="76" ry="12" fill="#1E1656" opacity="0.09" />
        <path
          d="M90 120C90 74 118 46 160 46C202 46 230 74 230 120"
          stroke="#10A896"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
          opacity="0.6"
        />
        <g transform="translate(96, 62)">
          <rect
            x="0"
            y="18"
            width="38"
            height="86"
            rx="16"
            fill="url(#psFacet)"
            stroke="#10A896"
            strokeWidth="2.4"
          />
          <rect
            x="45"
            y="4"
            width="38"
            height="108"
            rx="17"
            fill="url(#psFacet)"
            stroke="#1E1656"
            strokeWidth="2.6"
          />
          <rect
            x="90"
            y="18"
            width="38"
            height="86"
            rx="16"
            fill="url(#psFacet)"
            stroke="#10A896"
            strokeWidth="2.4"
          />
          <path d="M56 26C56 20 62 18 68 18" stroke="#10A896" strokeWidth="3" strokeLinecap="round" />
          <path d="M14 40C14 34 19 32 24 32" stroke="#BFE8E4" strokeWidth="3" strokeLinecap="round" />
          <path d="M104 40C104 34 109 32 114 32" stroke="#BFE8E4" strokeWidth="3" strokeLinecap="round" />
        </g>
        <path
          d="M236 48L241 61L254 66L241 71L236 84L231 71L218 66L231 61L236 48Z"
          fill="#10A896"
        />
        <path
          d="M78 72L82 81L91 85L82 89L78 98L74 89L65 85L74 81L78 72Z"
          fill="#1E1656"
          opacity="0.75"
        />
      </svg>
    </div>
  );
}

function Tilt3DCard({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 5.5, ry: x * 6.5 });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.rx === 0 && tilt.ry === 0 ? 'transform 0.35s ease' : 'transform 0.08s linear',
      }}
      className={className}
    >
      {children}
    </button>
  );
}

export function PsOdontoPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedSpec, setSelectedSpec] = useState<SpecialtyItem | null>(null);
  const [activeShowcaseId, setActiveShowcaseId] = useState<SpecialtyId>('implantes');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string; caption: string } | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'Dr. Arrhenius Lima — Cirurgião-Dentista · Harmonização Orofacial';
    const desc =
      'Dr. Arrhenius Lima — Cirurgião-Dentista com atuação em Harmonização Orofacial, Skinbooster e Odontologia Integrada em Teixeira de Freitas - BA.';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', document.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute('content', `${window.location.origin}/og-dr-arrhenius-3d.jpg`);
    const iconLink = document.querySelector('link[rel="icon"]');
    if (iconLink) {
      iconLink.setAttribute('type', 'image/jpeg');
      iconLink.setAttribute('href', '/icon-dr-arrhenius-3d.jpg');
    }
  }, []);

  const activeShowcase = useMemo(
    () => SPECIALTIES.find((s) => s.id === activeShowcaseId) || SPECIALTIES[4],
    [activeShowcaseId],
  );

  const scrollCarousel = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const handleCopySpecMessage = async (title: string) => {
    const text = `Olá, equipe do Dr. Arrhenius Lima! Gostaria de agendar uma avaliação para ${title}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2400);
    } catch {
      setCopiedMsg(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFA] text-[#1E1656] overflow-x-hidden">
      {/* Top Bar Contract: [Brand Wordmark] — [5 Nav Links] — [1 Primary CTA] */}
      <header className="sticky top-0 z-40 bg-[#0F1117]/95 backdrop-blur-md border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a href="#topo" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <PsLogoMark compact />
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
              Dr. Arrhenius Lima
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-white/80">
            <a
              href="#especialidades"
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Especialidades
            </a>
            <a
              href="#skinbooster"
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Skinbooster
            </a>
            <a
              href="#como-funciona"
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Como Funciona
            </a>
            <a
              href="#qualidade"
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Qualidade
            </a>
            <a
              href="#estrutura"
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Estrutura
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Agendar Consulta
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="lg:hidden w-11 h-11 rounded-xl border border-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0F1117] border-t border-[#D4AF37]/20 px-4 py-4 space-y-2 shadow-lg">
            {[
              ['Especialidades', '#especialidades'],
              ['Skinbooster', '#skinbooster'],
              ['Como Funciona', '#como-funciona'],
              ['Qualidade', '#qualidade'],
              ['Estrutura', '#estrutura'],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
              >
                {label}
              </a>
            ))}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#10A896] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Agendar Consulta no WhatsApp
            </a>
          </div>
        )}
      </header>

      <main id="topo">
        {/* 1. HERO BANNER PANORÂMICO 16:9 */}
        <section className="relative bg-[#0F1117] overflow-hidden">
          <div className="relative max-w-[1600px] mx-auto min-h-[540px] lg:min-h-[640px] flex items-center">
            <img
              src={hero3dImg}
              alt="Consultório moderno do Dr. Arrhenius Lima em Teixeira de Freitas com planejamento 3D"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg, rgba(15,17,23,0.95) 0%, rgba(15,17,23,0.84) 48%, rgba(16,168,150,0.22) 100%)',
              }}
            />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-8 max-w-2xl">
                <p className="text-xs sm:text-sm font-semibold text-[#E5C975] tracking-wide mb-4">
                  Cirurgião-Dentista · Harmonização Orofacial · Teixeira de Freitas - BA
                </p>
                <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-bold text-white leading-[1.08] tracking-tight [text-wrap:balance]">
                  Dr. Arrhenius Lima — Odontologia Integrada e Harmonização Orofacial
                </h1>
                <p className="mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
                  Atendimento humanizado, planejamento digital 3D, Skinbooster e aceitação de
                  convênios no Centro de Teixeira de Freitas - BA.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm sm:text-base font-bold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Agendar Consulta no WhatsApp
                  </a>
                  <a
                    href="#skinbooster"
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-[#D4AF37]/45 bg-[#0F1117]/60 backdrop-blur-sm text-[#F4E3AD] text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    Ver Caso Skinbooster
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Owner 3D Circular Monogram Card */}
              <div className="lg:col-span-4 flex lg:justify-end">
                <div className="w-full max-w-[300px] rounded-3xl bg-[#0F1117]/88 backdrop-blur-md border border-[#D4AF37]/35 p-7 text-center shadow-2xl">
                  <div className="mx-auto w-36 h-36 sm:w-40 sm:h-40 rounded-full overflow-hidden ring-2 ring-[#D4AF37]/70 shadow-lg bg-[#0F1117]">
                    <img
                      src={drArrheniusLogoImg}
                      alt="Logotipo circular 3D dourado de Dr. Arrhenius Lima — Cirurgião-Dentista e Harmonização Orofacial"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="mt-5 font-display text-xl font-bold text-[#F3DA8D] tracking-tight">
                    Dr. Arrhenius Lima
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-white/75 tracking-wide">
                    Cirurgião-Dentista · Harmonização Orofacial
                  </p>
                  <p className="mt-3 pt-3 border-t border-[#D4AF37]/20 text-[11px] text-white/60">
                    Centro · Teixeira de Freitas - BA · 45985-184
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet full-width strip below hero */}
          <div className="bg-white border-b border-[#1E1656]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#10A896] shrink-0" />
                <span className="text-[#1E1656]/85 font-medium">
                  Tv. Princesa Isabel, 133 · Centro, Teixeira de Freitas
                </span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#10A896] shrink-0" />
                <span className="text-[#1E1656]/85 font-medium">
                  Biossegurança com padrão hospitalar
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#10A896] shrink-0" />
                <span className="text-[#1E1656]/85 font-medium">
                  Aceitamos convênios odontológicos
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-[#10A896] shrink-0" />
                <span className="text-[#1E1656]/85 font-medium">
                  Atendimento adulto e infantil integrado
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ESPECIALIDADES COM MODELOS 3D INTERATIVOS */}
        <section id="especialidades" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#10A896] tracking-wide mb-2">
                Conheça as nossas especialidades
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1656] leading-tight [text-wrap:balance]">
                7 áreas integradas com visualização 3D educativa
              </h2>
            </div>
            <p className="text-sm text-[#1E1656]/70 max-w-md leading-relaxed">
              Passe o cursor sobre os cards para inclinação 3D e toque em qualquer especialidade para
              entender o passo a passo do tratamento antes de agendar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SPECIALTIES.map((item) => (
              <Tilt3DCard
                key={item.id}
                onClick={() => {
                  setSelectedSpec(item);
                  setCopiedMsg(false);
                }}
                className="group text-left bg-white border border-[#1E1656]/10 hover:border-[#10A896]/60 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-colors"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAF6F4]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={`${item.title} — ${item.visualCaption}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <SpecialtySvgArt variant={item.svgVariant || 'kids'} />
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#10A896] font-semibold mb-1.5 tabular-nums">
                      <span>{item.number}.</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#1E1656]/60 font-medium">Modelo explicativo</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#1E1656]">{item.title}</h3>
                    <p className="mt-2 text-sm text-[#1E1656]/75 leading-relaxed">{item.short}</p>
                    <p className="mt-3 text-xs text-[#1E1656]/55 leading-relaxed">
                      {item.visualCaption}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#1E1656]/8 flex items-center justify-between gap-2 text-sm font-semibold text-[#10A896]">
                    <span>Ver como funciona</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </section>

        {/* 2.5 CASO REAL & MODELO 3D: SKINBOOSTER (HARMONIZAÇÃO OROFACIAL) */}
        <section
          id="skinbooster"
          className="py-20 lg:py-24 bg-[#0F1117] text-white border-y border-[#D4AF37]/20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-[#E5C975] tracking-wide mb-2">
                Harmonização Orofacial · Dr. Arrhenius Lima
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
                Skinbooster: hidratação profunda e colágeno natural
              </h2>
            </div>

            {/* Real Attached Before/After Comparison + Description */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: SKINBOOSTER_CASE_IMG,
                    title: 'Skinbooster — Caso Real · Dr. Arrhenius Lima',
                    caption:
                      'Melhora significativa da textura, hidratação profunda e aparência das linhas finas, preservando os traços naturais da paciente.',
                  })
                }
                className="lg:col-span-6 group relative rounded-3xl overflow-hidden border border-[#D4AF37]/30 bg-[#181B24] min-h-[340px] text-left cursor-pointer"
              >
                <img
                  src={SKINBOOSTER_CASE_IMG}
                  alt="Resultado clínico real antes e depois de tratamento Skinbooster realizado pelo Dr. Arrhenius Lima"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-[#0F1117]/92 via-[#0F1117]/50 to-transparent">
                  <p className="text-xs font-medium text-[#E5C975]">
                    Caso Clínico Real · Antes e Depois
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-white mt-1">
                    Melhora da textura e linhas finas sem mudar os traços da paciente
                  </p>
                </div>
              </button>

              <div className="lg:col-span-6 rounded-3xl bg-white/[0.04] border border-white/10 p-7 sm:p-10 flex flex-col justify-between gap-7">
                <div>
                  <p className="text-xs font-semibold text-[#E5C975] mb-3">
                    Sobre o tratamento
                  </p>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    O Skinbooster é um tratamento injetável que promove uma hidratação profunda,
                    melhora a qualidade da pele e estimula a produção de colágeno, deixando a pele
                    mais firme, luminosa e saudável.
                  </p>
                  <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed">
                    Neste caso, observamos uma melhora significativa da textura, da hidratação e da
                    aparência das linhas finas, proporcionando um aspecto mais jovem e natural, sem
                    mudar os traços da paciente.
                  </p>

                  <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-[#F3DA8D]">
                    <span>Pele mais viçosa</span>
                    <span className="text-white/35" aria-hidden="true">·</span>
                    <span>Mais elasticidade</span>
                    <span className="text-white/35" aria-hidden="true">·</span>
                    <span>Glow natural e duradouro</span>
                  </div>

                  <p className="mt-4 text-xs sm:text-sm text-white/65 leading-relaxed">
                    Cada tratamento é personalizado de acordo com as necessidades de cada paciente.
                  </p>
                </div>

                <div>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Agendar avaliação de Skinbooster
                  </a>
                </div>
              </div>
            </div>

            {/* 3D Generated Illustration & Treatment Summary */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-3xl bg-white/[0.03] border border-[#D4AF37]/20 overflow-hidden">
              <div className="lg:col-span-5 min-h-[260px] bg-[#161922]">
                <img
                  src={skinbooster3dImg}
                  alt="Ilustração 3D da ação do Skinbooster na hidratação profunda da derme e estímulo de colágeno"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#E5C975] mb-2">
                  Resumo 3D do Tratamento
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Como o Skinbooster age nas camadas da pele
                </h3>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="pt-4 border-t border-[#D4AF37]/30">
                    <p className="text-xs font-bold text-[#E5C975] tabular-nums">01.</p>
                    <p className="mt-1.5 text-sm font-bold text-white">Hidratação Dérmica</p>
                    <p className="mt-1 text-xs text-white/70 leading-relaxed">
                      Microgotas de ácido hialurônico atraem e retêm água nas camadas profundas da
                      pele.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#D4AF37]/30">
                    <p className="text-xs font-bold text-[#E5C975] tabular-nums">02.</p>
                    <p className="mt-1.5 text-sm font-bold text-white">Estímulo de Colágeno</p>
                    <p className="mt-1 text-xs text-white/70 leading-relaxed">
                      Reativa fibras de sustentação para devolver firmeza, elasticidade e maciez.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#D4AF37]/30">
                    <p className="text-xs font-bold text-[#E5C975] tabular-nums">03.</p>
                    <p className="mt-1.5 text-sm font-bold text-white">Naturalidade Total</p>
                    <p className="mt-1 text-xs text-white/70 leading-relaxed">
                      Suaviza linhas finas e renova o brilho sem criar volume excessivo nem mudar
                      seus traços.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE 3D "COMO FUNCIONA CADA TRATAMENTO" EXPLORER */}
        <section
          id="como-funciona"
          className="py-20 bg-[#F0FAFA] border-y border-[#10A896]/15"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-[#10A896] tracking-wide mb-2">
                Transparência clínica em cada etapa
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1656] leading-tight">
                Como funciona na prática
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {SPECIALTIES.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveShowcaseId(s.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeShowcaseId === s.id
                      ? 'bg-[#1E1656] text-white'
                      : 'bg-white text-[#1E1656]/80 border border-[#1E1656]/12 hover:border-[#10A896]'
                  }`}
                >
                  {s.number}. {s.title}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#1E1656]/10 rounded-3xl overflow-hidden">
              <div className="lg:col-span-6 bg-[#EAF6F4] min-h-[280px]">
                {activeShowcase.image ? (
                  <img
                    src={activeShowcase.image}
                    alt={`Explicação visual 3D de ${activeShowcase.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <SpecialtySvgArt variant={activeShowcase.svgVariant || 'kids'} />
                )}
              </div>
              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-8">
                <div>
                  <p className="text-xs font-semibold text-[#10A896] mb-1">
                    {activeShowcase.visualCaption}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1656]">
                    {activeShowcase.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#1E1656]/75 leading-relaxed">
                    {activeShowcase.detail}
                  </p>

                  <div className="mt-7 space-y-5">
                    {activeShowcase.steps.map((step) => (
                      <div
                        key={step.num}
                        className="flex items-start gap-4 pb-4 border-b border-[#1E1656]/8 last:border-b-0 last:pb-0"
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#BFE8E4]/70 text-[#1E1656] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {step.num}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-[#1E1656]">{step.title}</h4>
                          <p className="text-sm text-[#1E1656]/70 mt-0.5 leading-relaxed">
                            {step.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4" />
                    Agendar avaliação de {activeShowcase.title}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. GUIA ORTODÔNTICO INTERATIVO (CARROSSEL HORIZONTAL) */}
        <section id="guia-ortodontico" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#10A896] tracking-wide mb-2">
                Conteúdo educativo · Dr. Arrhenius Lima
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1656] leading-tight">
                Guia Ortodôntico Interativo
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Card anterior"
                className="w-11 h-11 rounded-xl border border-[#1E1656]/15 bg-white text-[#1E1656] hover:border-[#10A896] hover:text-[#10A896] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Próximo card"
                className="w-11 h-11 rounded-xl border border-[#1E1656]/15 bg-white text-[#1E1656] hover:border-[#10A896] hover:text-[#10A896] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {ORTHO_GUIDE_CARDS.map((card) => (
              <article
                key={card.idx}
                className={`snap-start shrink-0 w-[86%] sm:w-[340px] lg:w-[370px] rounded-2xl p-7 flex flex-col justify-between ${
                  card.featured
                    ? 'bg-[#1E1656] text-white'
                    : 'bg-white border border-[#1E1656]/10 text-[#1E1656]'
                }`}
              >
                <div>
                  <div
                    className={`flex items-center justify-between text-xs font-semibold mb-5 tabular-nums ${
                      card.featured ? 'text-[#BFE8E4]' : 'text-[#10A896]'
                    }`}
                  >
                    <span>{card.kicker}</span>
                    <span>{card.idx} / 05</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold leading-snug">{card.title}</h3>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      card.featured ? 'text-white/85' : 'text-[#1E1656]/75'
                    }`}
                  >
                    {card.body}
                  </p>
                  <ul
                    className={`mt-5 pt-4 border-t space-y-2.5 text-sm ${
                      card.featured
                        ? 'border-white/15 text-white/90'
                        : 'border-[#1E1656]/10 text-[#1E1656]/85'
                    }`}
                  >
                    {card.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            card.featured ? 'text-[#BFE8E4]' : 'text-[#10A896]'
                          }`}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {card.featured ? (
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-semibold transition-colors"
                  >
                    Agendar avaliação ortodôntica
                  </a>
                ) : (
                  <p className="mt-7 text-xs font-medium text-[#1E1656]/55">
                    Dr. Arrhenius Lima · Centro, Teixeira de Freitas - BA
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* 4. VERIFICAÇÃO DE QUALIDADE & SELO DE EXCELÊNCIA */}
        <section id="qualidade" className="py-20 bg-[#1E1656] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#10A896]/20 border border-[#10A896]/50 text-[#BFE8E4] mb-6">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                  Verificação de qualidade e excelência clínica
                </h2>
                <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed">
                  Cada consulta com o Dr. Arrhenius Lima segue padrões rigorosos de acolhimento,
                  higiene e planejamento integrado para proteger a sua saúde em todas as idades.
                </p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-bold transition-colors whitespace-nowrap"
                >
                  Falar com nossa equipe
                </a>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {QUALITY_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="bg-white/6 border border-white/12 rounded-2xl p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="w-11 h-11 rounded-xl bg-[#10A896]/20 text-[#BFE8E4] flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="text-xs font-medium text-[#BFE8E4]">{pillar.tag}</span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{pillar.title}</h3>
                        <p className="mt-2 text-sm text-white/75 leading-relaxed">{pillar.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. PORTFÓLIO, ESTRUTURA & PACIENTES REAIS */}
        <section id="estrutura" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#10A896] tracking-wide mb-2">
                Estrutura, equipe e cuidado real
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1656] leading-tight">
                Nosso espaço e compromisso com cada sorriso
              </h2>
            </div>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#1E1656]/15 bg-white hover:border-[#10A896] text-sm font-semibold text-[#1E1656] transition-colors whitespace-nowrap shrink-0"
            >
              <Instagram className="w-4 h-4 text-[#10A896]" />
              Instagram Oficial
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <button
              type="button"
              onClick={() =>
                setLightboxImage({
                  src: clinicaRealImg,
                  title: 'Atendimento humanizado — Dr. Arrhenius Lima',
                  caption: 'Acolhimento próximo, escuta atenta e equipe dedicada em cada consulta.',
                })
              }
              className="lg:col-span-7 group relative rounded-2xl overflow-hidden border border-[#1E1656]/10 min-h-[320px] text-left cursor-pointer"
            >
              <img
                src={clinicaRealImg}
                alt="Atendimento odontológico humanizado e acolhimento de paciente"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#1E1656]/90 via-[#1E1656]/45 to-transparent text-white">
                <p className="text-xs font-medium text-[#BFE8E4]">Atendimento Clínico</p>
                <p className="text-lg font-bold mt-1">
                  Acolhimento de pacientes em ambiente calmo e luminoso
                </p>
              </div>
            </button>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex-1 rounded-2xl bg-[#0F1117] border border-[#D4AF37]/30 p-8 flex flex-col justify-center text-white">
                <div className="flex items-center gap-3.5">
                  <PsLogoMark size="md" />
                  <div>
                    <p className="font-display text-lg font-bold text-[#F3DA8D]">
                      Dr. Arrhenius Lima
                    </p>
                    <p className="text-xs text-white/65">
                      Cirurgião-Dentista · Harmonização Orofacial
                    </p>
                  </div>
                </div>
                <blockquote className="mt-5 font-display text-2xl font-bold text-white leading-snug">
                  “Seu trabalho transforma sorrisos, vocês são verdadeiros artistas!”
                </blockquote>
                <p className="mt-4 text-sm text-white/70">
                  Reconhecimento que inspira nossa equipe integrada todos os dias no Centro de
                  Teixeira de Freitas.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: hero3dImg,
                    title: 'Tecnologia e estrutura em Teixeira de Freitas',
                    caption:
                      'Travessa Princesa Isabel, 133 — preparada para unir precisão digital e conforto.',
                  })
                }
                className="group relative rounded-2xl overflow-hidden border border-[#1E1656]/10 h-52 text-left cursor-pointer"
              >
                <img
                  src={hero3dImg}
                  alt="Ambiente amplo e tecnologia digital da clínica"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1E1656]/90 via-[#1E1656]/40 to-transparent text-white">
                  <p className="text-xs text-[#BFE8E4] font-medium">
                    Tv. Princesa Isabel, 133 · Centro
                  </p>
                  <p className="text-sm font-bold mt-0.5">Ambiente moderno com odontologia digital</p>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* 6. LOCALIZAÇÃO & CONTATO */}
        <section className="py-16 bg-[#F0FAFA] border-t border-[#10A896]/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 bg-white border border-[#1E1656]/10 rounded-2xl p-8 flex flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-semibold text-[#10A896] tracking-wide mb-2">
                  Visite a clínica
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1656]">
                  Travessa Princesa Isabel, 133
                </h2>
                <p className="mt-2 text-sm text-[#1E1656]/75 leading-relaxed">
                  Centro, Teixeira de Freitas - BA · CEP 45985-184, Brasil. Fácil acesso, ambiente
                  acolhedor e atendimento por convênio ou particular.
                </p>
                <p className="mt-4 text-xs font-semibold text-[#1E1656]/70">
                  Aceitamos Convênios · Equipe Integrada
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-bold transition-colors whitespace-nowrap"
                >
                  Falar com a Clínica no WhatsApp
                </a>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border border-[#1E1656]/15 text-[#1E1656] text-sm font-semibold hover:bg-[#F0FAFA] transition-colors whitespace-nowrap"
                >
                  Ver Rota
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#1E1656]/10 min-h-[300px] bg-white">
              <iframe
                title="Mapa Travessa Princesa Isabel 133 Centro Teixeira de Freitas BA"
                src="https://maps.google.com/maps?q=Travessa+Princesa+Isabel,+133,+Centro,+Teixeira+de+Freitas+-+BA,+45985-184,+Brasil&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full min-h-[300px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#0F1117] border-t border-[#D4AF37]/20 text-white/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <PsLogoMark size="md" />
            <div>
              <p className="text-sm font-bold text-[#F3DA8D]">
                Dr. Arrhenius Lima — Cirurgião-Dentista · Harmonização Orofacial
              </p>
              <p className="text-xs text-white/65">
                Travessa Princesa Isabel, 133 · Centro, Teixeira de Freitas - BA · 45985-184
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F3DA8D] transition-colors"
            >
              Instagram Oficial
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F3DA8D] transition-colors"
            >
              WhatsApp: +55 73 9994-8193
            </a>
            <span className="text-white/50">
              © {new Date().getFullYear()} Dr. Arrhenius Lima
            </span>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Agendar consulta pelo WhatsApp oficial de Dr. Arrhenius Lima"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#10A896] hover:bg-[#0D8E7F] text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* Specialty 3D Detail Modal */}
      {selectedSpec && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1656]/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSpec(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#1E1656]/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#EAF6F4] overflow-hidden">
              {selectedSpec.image ? (
                <img
                  src={selectedSpec.image}
                  alt={selectedSpec.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <SpecialtySvgArt variant={selectedSpec.svgVariant || 'kids'} />
              )}
              <button
                type="button"
                onClick={() => setSelectedSpec(null)}
                aria-label="Fechar detalhes"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#1E1656] flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold text-[#10A896] mb-1">
                {selectedSpec.number}. · {selectedSpec.visualCaption}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1656]">
                {selectedSpec.title}
              </h3>
              <p className="mt-3 text-sm text-[#1E1656]/75 leading-relaxed">
                {selectedSpec.detail}
              </p>

              <div className="mt-6 space-y-3">
                {selectedSpec.steps.map((s) => (
                  <div
                    key={s.num}
                    className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F0FAFA]"
                  >
                    <span className="text-xs font-bold text-[#10A896] mt-0.5 tabular-nums">
                      {s.num}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#1E1656]">{s.title}</p>
                      <p className="text-xs text-[#1E1656]/70 mt-0.5 leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#10A896] hover:bg-[#0D8E7F] text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Agendar {selectedSpec.title}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopySpecMessage(selectedSpec.title)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border border-[#1E1656]/15 text-[#1E1656] text-sm font-semibold hover:bg-[#F0FAFA] transition-colors cursor-pointer"
                >
                  {copiedMsg ? (
                    <>
                      <Check className="w-4 h-4 text-[#10A896]" />
                      Mensagem copiada
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copiar mensagem pronta
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1656]/90 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div className="max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white mb-3">
              <p className="text-sm font-semibold">{lightboxImage.title}</p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Fechar imagem"
                className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-cover rounded-2xl"
            />
            <p className="text-xs sm:text-sm text-white/80 mt-3 text-center">
              {lightboxImage.caption}
            </p>
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="inline-flex items-center gap-2 text-xs text-[#BFE8E4] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar para o site
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
