import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  Copy,
  GitBranch,
  Globe,
  LayoutDashboard,
  Lock,
  Menu,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Terminal,
  Workflow,
  X,
} from 'lucide-react';
import labMobileHeroImg from '../assets/images/lab_mobile_hero_1798117583423.jpg';
import labAppPipelineImg from '../assets/images/lab_app_pipeline_1798117583608.jpg';
import labSecurityAuditImg from '../assets/images/lab_security_audit_1798117583927.jpg';
import { ImageWithFallback } from './ImageWithFallback';

const WHATSAPP_NUMBER = '5521997857815';
const ESSENCIAL_CHECKOUT_URL =
  'https://pay.cakto.com.br/595d8tr_1537181?sck=pagina-de-vendas';
const MENTORIA_CHECKOUT_URL =
  'https://pay.cakto.com.br/cr5z3tj_1535772?sck=pagina-de-vendas';

function waUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

interface OfferTier {
  id: 'vitrine' | 'loja' | 'sistema';
  label: string;
  unitPrice: number;
  deliveryDays: string;
  stackSummary: string;
}

const INCOME_OFFERS: OfferTier[] = [
  {
    id: 'vitrine',
    label: 'Site + Bot de Atendimento que Gera Pagamento',
    unitPrice: 950,
    deliveryDays: '3 a 5 dias pelo celular',
    stackSummary:
      'Página rápida + robô automático que responde 24h e já gera cobrança Pix ou cartão pro cliente',
  },
  {
    id: 'loja',
    label: 'Loja Completa + Painel Admin + Bot Pix',
    unitPrice: 1650,
    deliveryDays: '7 a 10 dias',
    stackSummary:
      'Catálogo filtrável + banco Firebase em nuvem + atendimento automático com geração de pagamento',
  },
  {
    id: 'sistema',
    label: 'Sistema Web + App Android Play Store',
    unitPrice: 2400,
    deliveryDays: '12 a 15 dias',
    stackSummary: 'Aplicação completa publicada na Vercel + pacote Android (.aab) na Play Store',
  },
];

const CLIENT_COUNTS = [1, 2, 4, 6];

interface RoadmapWeek {
  id: string;
  weekLabel: string;
  title: string;
  milestone: string;
  objective: string;
  artifact: string;
  tasks: string[];
  commandPreview: string;
}

const ROADMAP_WEEKS: RoadmapWeek[] = [
  {
    id: 'w1',
    weekLabel: 'Semana 01',
    title: 'Termux Profissional & GitHub sem PC',
    milestone: 'Seu ambiente Linux rodando liso direto no Android',
    objective:
      'Configurar Node.js, Git, chaves SSH e editor de código no celular para rodar projetos reais sem travar e subir cada versão para o GitHub.',
    artifact: 'Primeiro repositório versionado + servidor local no celular',
    tasks: [
      'Instalação limpa do Termux fora da versão defasada e pacotes base',
      'Atalhos de produtividade no teclado e comandos essenciais sem decoreba',
      'Push direto para GitHub com branches seguras e proteção de credenciais',
    ],
    commandPreview: 'setup-termux --pacotes=[oculto] && git-sync [repositorio-privado]',
  },
  {
    id: 'w2',
    weekLabel: 'Semana 02',
    title: 'Vitrines, Bots 24h & Geração de Pagamento',
    milestone: 'Site no ar com bot que atende e gera Pix/link para o cliente',
    objective:
      'Construir uma vitrine rápida pensada para celular, programar atendimento automático que responde dúvidas 24h e gera cobrança Pix ou link de pagamento na hora, salvando tudo no painel admin.',
    artifact: 'Site publicado na Vercel com bot automático de vendas e painel em nuvem',
    tasks: [
      'Bot de atendimento automático que qualifica o pedido e responde preços na hora',
      'Geração automática de código Pix e link de cartão direto no fechamento do cliente',
      'Painel admin em nuvem (Firebase) para acompanhar pagamentos e alterar catálogo',
    ],
    commandPreview: 'deploy-web --bot-pix=[fluxo-exclusivo] --host=[nuvem-gratuita]',
  },
  {
    id: 'w3',
    weekLabel: 'Semana 03',
    title: 'Apps Android, Play Store & Blindagem Ética',
    milestone: 'Transformação do projeto em aplicativo + auditoria defensiva',
    objective:
      'Empacotar o sistema web em PWA e Android (.apk / .aab) assinado na nuvem via GitHub Actions, além de testar vulnerabilidades e phishing em laboratório autorizado.',
    artifact: 'Pacote Android testado + checklist de segurança aplicado em produção',
    tasks: [
      'Pipeline automatizado na nuvem para gerar .aab sem precisar de PC pesado',
      'Análise defensiva de phishing e engenharia social em ambiente controlado',
      'Auditoria de dependências, .env fora do Git e headers HTTP de proteção',
    ],
    commandPreview: 'build-android --assinatura=[secret-keystore] && audit-seguranca',
  },
  {
    id: 'w4',
    weekLabel: 'Semana 04',
    title: 'Posicionamento, Vídeos & Primeiro Contrato',
    milestone: 'Transformar habilidade técnica em clientes pagando todos os meses',
    objective:
      'Estruturar portfólio de demonstração, prospectar negócios locais pelo Google Maps e publicar vídeos curtos magnéticos que geram pedidos no seu WhatsApp.',
    artifact: 'Oferta comercial pronta + abordagem validada para lojas e clínicas',
    tasks: [
      'Como encontrar empresas sem site profissional no Google Maps da sua cidade',
      'Scripts prontos de abordagem curta no WhatsApp sem parecer spam',
      'Precificação entre R$ 950 e R$ 2.400 + modelo de manutenção mensal recorrente',
    ],
    commandPreview: 'funil-comercial · scripts-whatsapp · entrega-pro-cliente [liberado no curso]',
  },
];

type LabStageId = 'termux' | 'painel' | 'playstore' | 'blindagem';

const LAB_STAGES: Record<
  LabStageId,
  {
    tab: string;
    title: string;
    caption: string;
    antiFrustration: string;
    lines: { prompt?: string; text: string; masked?: boolean; accent?: boolean; muted?: boolean }[];
  }
> = {
  termux: {
    tab: '01 · Termux Real',
    title: 'Seu celular rodando o mesmo fluxo de agências profissionais',
    caption: 'Sem emulador lento nem editor limitado de browser.',
    antiFrustration: 'Você entende cada pasta e comando do terminal para corrigir qualquer erro sozinho.',
    lines: [
      { prompt: '$', text: 'instalar-ambiente [pacotes-linux-arm64] --modo=celular', masked: true },
      { text: 'Runtime moderno e versionamento Git ativos no armazenamento local.', muted: true },
      { prompt: '$', text: 'iniciar-servidor --projeto=[vitrine] --porta=[privada]', masked: true },
      { text: 'Preview ao vivo ativo no celular em poucos segundos.', accent: true },
    ],
  },
  painel: {
    tab: '02 · Bot & Pagamento',
    title: 'Atendimento automático que fecha o pedido e gera o pagamento',
    caption: 'O recurso que empresas mais pagam para ter funcionando no WhatsApp e no site.',
    antiFrustration:
      'O bot tira dúvidas 24h, calcula parcelas e entrega o Pix ou link de pagamento pronto para o cliente pagar sem esperar atendente.',
    lines: [
      { prompt: 'bot>', text: 'executar-funil [fluxo-whatsapp] --gerar-cobranca=[pix-cartao]', masked: true },
      { text: 'Cobrança automática gerada e vinculada ao número do pedido.', muted: true },
      { prompt: 'db>', text: 'sincronizar-painel --colecao=[pedidos] --token=[protegido]', masked: true },
      { text: 'Pedido salvo no painel admin + resumo enviado ao WhatsApp.', accent: true },
    ],
  },
  playstore: {
    tab: '03 · App & Play Store',
    title: 'Do site responsivo ao aplicativo Android instalável',
    caption: 'Empacotamento e assinatura na nuvem mesmo sem computador.',
    antiFrustration: 'Seu telefone não trava compilando Java pesado — o fluxo na nuvem gera o pacote.',
    lines: [
      { prompt: '$', text: 'preparar-pacote-mobile --plataforma=[android] --config=[oculta]', masked: true },
      { prompt: '$', text: 'disparar-build-nuvem --assinatura=[keystore-protegida]', masked: true },
      { text: 'Compilação remota concluída sem sobrecarregar seu aparelho.', muted: true },
      { text: 'Arquivo .aab assinado pronto para verificação na Play Store.', accent: true },
    ],
  },
  blindagem: {
    tab: '04 · Blindagem Ética',
    title: 'Segurança aplicada para proteger clientes e evitar golpes',
    caption: 'Estudo defensivo em laboratório controlado e estritamente autorizado.',
    antiFrustration: 'Você identifica links maliciosos, protege chaves e blinda formulários antes de entregar.',
    lines: [
      { prompt: 'sec>', text: 'auditar-chaves [variaveis-ambiente] && travar-regras-banco', masked: true },
      { text: 'Proteção default-deny ativa: acesso público apenas a vitrines liberadas.', muted: true },
      { prompt: 'sec>', text: 'checar-cabecalhos-https && validar-checklist-antiphishing', masked: true },
      { text: 'Aplicação aprovada na auditoria defensiva antes de ir ao ar.', accent: true },
    ],
  },
};

const TRACK_CARDS = [
  {
    code: 'TRILHA 01',
    title: 'Termux & Terminal na Prática',
    detail: 'Domine Linux no Android, pacotes, Node.js, editor rápido e fluxos de trabalho limpos.',
    Icon: Terminal,
  },
  {
    code: 'TRILHA 02',
    title: 'GitHub & Deploy Grátis na Vercel',
    detail: 'Versione todo código e publique sites profissionais com HTTPS em segundos sem mensalidade.',
    Icon: GitBranch,
  },
  {
    code: 'TRILHA 03',
    title: 'Vitrines Comerciais & SEO Local',
    detail: 'Interfaces rápidas focadas em conversão no WhatsApp, OpenGraph rico e carregamento no 4G.',
    Icon: Globe,
  },
  {
    code: 'TRILHA 04',
    title: 'Painéis Admin & Banco Firebase',
    detail: 'Login seguro, pedidos em tempo real, catálogo editável e controle financeiro para empresas.',
    Icon: LayoutDashboard,
  },
  {
    code: 'TRILHA 05',
    title: 'PWA & Apps para Play Store',
    detail: 'Transforme projetos web em aplicativos móveis e gere pacotes assinados na nuvem.',
    Icon: Smartphone,
  },
  {
    code: 'TRILHA 06',
    title: 'Bots & Geração de Pagamento',
    detail:
      'Crie robôs de atendimento automático 24h que qualificam o cliente e geram Pix ou link de pagamento na hora.',
    Icon: Workflow,
  },
  {
    code: 'TRILHA 07',
    title: 'Phishing Ético & Defesa Web',
    detail: 'Laboratório controlado para analisar golpes, validar domínios e proteger aplicações reais.',
    Icon: Lock,
  },
  {
    code: 'TRILHA 08',
    title: 'Prospecção & Vendas Tech',
    detail: 'Roteiros de Reels/TikTok, abordagem no Google Maps e precificação para fechar contratos.',
    Icon: Compass,
  },
];

const FAQ_ITEMS = [
  {
    q: 'Funciona mesmo usando apenas um celular Android?',
    a: 'Sim. Toda a trilha inicial e os deploys usam Termux, GitHub e Vercel diretamente no celular, e builds Android pesados rodam na nuvem via GitHub Actions sem exigir computador caro.',
  },
  {
    q: 'Quanto dá para faturar aplicando o que a academia ensina?',
    a: 'Sites comerciais simples com botão de WhatsApp são vendidos entre R$ 600 e R$ 1.200 na média do mercado local, enquanto lojas com painel admin chegam facilmente a R$ 1.500–R$ 2.500 por entrega.',
  },
  {
    q: 'Qual a diferença entre o Acesso Essencial e a Mentoria Completa?',
    a: 'No Acesso Essencial (R$ 97) você recebe toda a formação gravada e atualizações por 12 meses. Na Mentoria Completa (R$ 297) você também ganha acompanhamento direto no WhatsApp, revisão do seu primeiro projeto publicado e os scripts comerciais de prospecção.',
  },
  {
    q: 'Vou precisar pagar hospedagem mensal para testar meus sites?',
    a: 'Não. Você aprende a usar os planos gratuitos do GitHub, Vercel e Firebase, podendo colocar portfólio, vitrines de clientes e painéis de teste no ar pagando zero de servidor.',
  },
  {
    q: 'Como é abordado o conteúdo de phishing e segurança?',
    a: 'De forma 100% educativa e defensiva em ambiente controlado. O foco é entender como golpes funcionam tecnicamente para criar defesas, auditorias e sistemas blindados para seus clientes.',
  },
];

export function AcademyMentorshipPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Income Simulator
  const [selectedOfferId, setSelectedOfferId] = useState<OfferTier['id']>('loja');
  const [monthlyClients, setMonthlyClients] = useState<number>(2);

  // Interactive 30-Day Roadmap
  const [activeWeekId, setActiveWeekId] = useState<string>('w1');

  // Interactive Lab Terminal
  const [labStage, setLabStage] = useState<LabStageId>('termux');

  // Quick Fit Recommender before plans
  const [goalChoice, setGoalChoice] = useState<'aprender' | 'vender'>('vender');
  const [supportChoice, setSupportChoice] = useState<'sozinho' | 'acompanhado'>('acompanhado');

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showGuidePreview, setShowGuidePreview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/formacao-pro`
      : 'https://segredodosdevs.vercel.app/formacao-pro';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevTitle = document.title;
    const pageTitle = 'Código Zero Pro — Sites, Bots Pix e Apps pelo Celular';
    const pageDescription =
      'Aprenda em 30 dias pelo celular: Termux, sites comerciais, bots de atendimento que geram pagamento Pix e aplicativos Android para Play Store.';
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const ogImageUrl = `${window.location.origin}/og-academia.jpg`;

    document.title = pageTitle;

    const upsertMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      const created = !el;
      const previous = el?.content ?? '';
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
      return () => {
        if (created) el?.remove();
        else if (el) el.content = previous;
      };
    };

    const cleanups = [
      upsertMeta('name', 'description', pageDescription),
      upsertMeta('name', 'theme-color', '#090B10'),
      upsertMeta('property', 'og:site_name', 'Código Zero · Academia Pro'),
      upsertMeta('property', 'og:title', pageTitle),
      upsertMeta('property', 'og:description', pageDescription),
      upsertMeta('property', 'og:url', canonicalUrl),
      upsertMeta('property', 'og:image', ogImageUrl),
      upsertMeta('property', 'og:image:width', '1200'),
      upsertMeta('property', 'og:image:height', '630'),
      upsertMeta('name', 'twitter:title', pageTitle),
      upsertMeta('name', 'twitter:description', pageDescription),
      upsertMeta('name', 'twitter:image', ogImageUrl),
    ];

    const canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    const prevCanonical = canonicalEl?.href ?? '';
    if (canonicalEl) canonicalEl.href = canonicalUrl;

    const ldId = 'academy-jsonld';
    document.getElementById(ldId)?.remove();
    const ldScript = document.createElement('script');
    ldScript.id = ldId;
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Código Zero Academia Pro',
      url: canonicalUrl,
      image: ogImageUrl,
      description: pageDescription,
    });
    document.head.appendChild(ldScript);

    return () => {
      document.title = prevTitle;
      if (canonicalEl && prevCanonical) canonicalEl.href = prevCanonical;
      cleanups.forEach((fn) => fn());
      document.getElementById(ldId)?.remove();
    };
  }, []);

  const activeOffer = INCOME_OFFERS.find((o) => o.id === selectedOfferId) ?? INCOME_OFFERS[1];
  const projectedMonthlyRevenue = activeOffer.unitPrice * monthlyClients;
  const roiMultiplier = Math.round(activeOffer.unitPrice / 297);

  const activeWeek = ROADMAP_WEEKS.find((w) => w.id === activeWeekId) ?? ROADMAP_WEEKS[0];
  const activeLab = LAB_STAGES[labStage];

  const recommendedPlanId =
    goalChoice === 'vender' || supportChoice === 'acompanhado' ? 'mentoria' : 'essencial';

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F1F5F9] antialiased selection:bg-[#E0B45B] selection:text-[#090B10]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#090B10]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#E0B45B] text-[#090B10] flex items-center justify-center">
              <Terminal className="w-4 h-4 stroke-[2.4]" />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-white whitespace-nowrap">
              Código Zero <span className="text-[#94A3B8] font-normal">· Academia Pro</span>
            </span>
          </a>

          <nav
            aria-label="Navegação da academia"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#94A3B8]"
          >
            <button
              type="button"
              onClick={() => scrollTo('simulador')}
              className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Simulador de Renda
            </button>
            <button
              type="button"
              onClick={() => scrollTo('roteiro')}
              className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Roteiro 30 Dias
            </button>
            <button
              type="button"
              onClick={() => scrollTo('trilhas')}
              className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Trilhas Técnicas
            </button>
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Planos e Acesso
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              Garantir minha vaga
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="lg:hidden p-2 rounded-lg border border-white/15 text-white hover:bg-white/10 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0F131C] border-t border-white/10 px-5 py-4 space-y-2">
            {[
              { id: 'simulador', label: 'Simulador de Renda' },
              { id: 'roteiro', label: 'Roteiro de 30 Dias' },
              { id: 'trilhas', label: 'Trilhas Técnicas' },
              { id: 'planos', label: 'Planos e Acesso' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#E0B45B] text-[#090B10] text-sm font-bold cursor-pointer"
            >
              Garantir minha vaga
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* Panoramic Hero */}
      <section id="inicio" className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={labMobileHeroImg}
            alt="Celular rodando ambiente de programação Linux Termux sobre mesa escura executiva"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(9,11,16,0.97) 0%, rgba(9,11,16,0.88) 50%, rgba(9,11,16,0.52) 100%)',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#E0B45B] mb-4">
              FORMAÇÃO PRÁTICA DE ENGENHARIA MOBILE · ZERO DEPENDÊNCIA DE PC
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.07] text-white mb-6">
              Transforme seu celular em uma fábrica de sites, sistemas e aplicativos lucrativos.
            </h1>

            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-[62ch] mb-8">
              Um plano passo a passo de 30 dias para sair do zero no Termux, criar sites com
              painel em nuvem e bots de atendimento automático que geram Pix e pagamento pro
              cliente, além de empacotar apps para a Play Store.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10">
              <button
                type="button"
                onClick={() => scrollTo('simulador')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-bold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Simular quanto posso cobrar
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('roteiro')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/20 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Ver roteiro de 30 dias
              </button>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#CBD5E1]">
              <span className="inline-flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#E0B45B]" />
                Termux + Node.js no Android
              </span>
              <span className="text-white/25">·</span>
              <span className="inline-flex items-center gap-2">
                <Workflow className="w-4 h-4 text-[#E0B45B]" />
                Bots 24h + Cobrança Pix
              </span>
              <span className="text-white/25">·</span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#E0B45B]" />
                Segurança Ética & Play Store
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Proof Bar */}
      <section className="bg-[#0F131C] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="lg:border-r lg:border-white/10 lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#E0B45B] tabular-nums">
              R$ 0
            </p>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
              Custo mensal inicial de servidor usando GitHub, Vercel e plano gratuito em nuvem
            </p>
          </div>
          <div className="lg:border-r lg:border-white/10 lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
              30 dias
            </p>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
              Roteiro guiado por semana do primeiro comando no Termux até a oferta comercial
            </p>
          </div>
          <div className="lg:border-r lg:border-white/10 lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
              8 Trilhas
            </p>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
              Sites, painéis admin, aplicativos Android, automação, segurança defensiva e vendas
            </p>
          </div>
          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
              100%
            </p>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
              Projetos reais que ficam no seu portfólio para demonstrar e vender para empresas
            </p>
          </div>
        </div>
      </section>

      {/* IDEA 1: Interactive Financial & Project Income Simulator */}
      <section id="simulador" className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#E0B45B] mb-2.5">
            SIMULADOR DE RETORNO PRÁTICO · MERCADO REAL
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white mb-3">
            Por que aprender pelo celular se paga já no primeiro cliente
          </h2>
          <p className="text-base text-[#94A3B8] max-w-[64ch]">
            Escolha abaixo o tipo de solução que você vai entregar e quantos negócios atender por
            mês para visualizar seu potencial realista de faturamento.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Controls */}
          <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#11151E] p-6 sm:p-8 flex flex-col justify-between space-y-7">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#94A3B8] mb-3">
                1. ESCOLHA O TIPO DE PROJETO QUE VAI ENTREGAR
              </p>
              <div className="space-y-2.5">
                {INCOME_OFFERS.map((offer) => {
                  const selected = offer.id === selectedOfferId;
                  return (
                    <button
                      key={offer.id}
                      type="button"
                      onClick={() => setSelectedOfferId(offer.id)}
                      className={`w-full text-left p-4 rounded-lg border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? 'bg-[#171D2B] border-[#E0B45B] text-white'
                          : 'bg-[#0C1017] border-white/10 text-[#CBD5E1] hover:border-white/25'
                      }`}
                    >
                      <div>
                        <p className="font-display font-semibold text-sm sm:text-base text-white">
                          {offer.label}
                        </p>
                        <p className="text-xs text-[#94A3B8] mt-0.5">{offer.stackSummary}</p>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#E0B45B] shrink-0 tabular-nums">
                        R$ {offer.unitPrice.toLocaleString('pt-BR')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#94A3B8] mb-3">
                2. QUANTOS CLIENTES POR MÊS VOCÊ QUER ATENDER
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {CLIENT_COUNTS.map((count) => {
                  const active = count === monthlyClients;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setMonthlyClients(count)}
                      className={`py-3 rounded-lg border font-mono text-sm font-bold transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#E0B45B] border-[#E0B45B] text-[#090B10]'
                          : 'bg-[#0C1017] border-white/10 text-[#CBD5E1] hover:border-white/25'
                      }`}
                    >
                      {count} {count === 1 ? 'cliente' : 'clientes'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Calculated Output Card */}
          <div className="lg:col-span-5 rounded-xl border border-[#E0B45B]/40 bg-[#121621] p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#E0B45B] mb-2">
                PROJEÇÃO MENSAL ESTIMADA
              </p>
              <p className="font-display text-4xl sm:text-5xl font-bold text-white tabular-nums">
                R$ {projectedMonthlyRevenue.toLocaleString('pt-BR')}
                <span className="text-base font-normal text-[#94A3B8]"> /mês</span>
              </p>
              <p className="text-sm text-[#CBD5E1] mt-3 leading-relaxed">
                Entregando{' '}
                <strong className="text-white">
                  {monthlyClients} {monthlyClients === 1 ? 'projeto' : 'projetos'}
                </strong>{' '}
                de <strong className="text-white">{activeOffer.label}</strong> com tempo médio de{' '}
                {activeOffer.deliveryDays}.
              </p>

              <div className="mt-6 pt-6 border-t border-white/10 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">Custo de hospedagem & código</span>
                  <span className="font-mono font-semibold text-emerald-400">R$ 0 / mês</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">Retorno com 1 único cliente</span>
                  <span className="font-mono font-semibold text-[#E0B45B] tabular-nums">
                    {roiMultiplier}x o valor da Mentoria
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={() => scrollTo('planos')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-bold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Quero dominar essa entrega
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* IDEA 2: Interactive 30-Day Execution Roadmap + Panoramic App Pipeline Photo */}
      <section id="roteiro" className="py-16 sm:py-24 bg-[#0D1017] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#E0B45B] mb-2.5">
                METODOLOGIA DE EXECUÇÃO · SEM AULAS ENROLADAS
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Seu roteiro de 30 dias do zero absoluto ao projeto publicado
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#94A3B8] max-w-md">
              Em vez de acumular teoria sem aplicação, cada semana termina com um entregável real
              rodando no ar.
            </p>
          </div>

          {/* 4-Week Selector Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {ROADMAP_WEEKS.map((week) => {
              const active = week.id === activeWeekId;
              return (
                <button
                  key={week.id}
                  type="button"
                  onClick={() => setActiveWeekId(week.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#171C28] border-[#E0B45B] text-white'
                      : 'bg-[#11151E] border-white/10 text-[#94A3B8] hover:text-white hover:border-white/25'
                  }`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E0B45B] mb-1">
                    {week.weekLabel}
                  </p>
                  <p className="font-display font-semibold text-sm sm:text-base leading-snug text-white">
                    {week.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Week Detail Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#11151E] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#E0B45B] mb-2">
                  {activeWeek.weekLabel} · {activeWeek.milestone}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4">
                  {activeWeek.title}
                </h3>
                <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed mb-6">
                  {activeWeek.objective}
                </p>

                <ul className="space-y-3 mb-7">
                  {activeWeek.tasks.map((task) => (
                    <li
                      key={task}
                      className="flex items-start gap-2.5 text-sm text-[#F1F5F9]"
                    >
                      <Check className="w-4 h-4 text-[#E0B45B] shrink-0 mt-0.5" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-5 border-t border-white/10">
                <div className="rounded-lg bg-[#090B10] border border-white/10 px-4 py-3 font-mono text-xs flex items-center justify-between gap-3 select-none">
                  <span className="text-emerald-400/80 blur-[2.5px] truncate">
                    $ {activeWeek.commandPreview}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#E0B45B] shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    Área de alunos
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#94A3B8]">
                  <strong className="text-white">Entregável da semana:</strong> {activeWeek.artifact}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#11151E] overflow-hidden flex flex-col justify-between">
              <div className="aspect-[16/10] lg:aspect-[16/11] w-full overflow-hidden">
                <ImageWithFallback
                  src={labAppPipelineImg}
                  alt="Celular com vitrine comercial rodando em produção junto a teclado compacto"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E0B45B] mb-1.5">
                  MATERIAL EXCLUSIVO PARA ALUNOS
                </p>
                <p className="font-display text-lg font-bold text-white mb-2">
                  Guia Unificado Termux + Play Store (8 Páginas · PT / ES)
                </p>
                <p className="text-sm text-[#94A3B8] mb-4">
                  Todos os comandos completos, scripts e checklists organizados em PDF para consultar
                  no celular após liberar sua inscrição.
                </p>

                <button
                  type="button"
                  onClick={() => setShowGuidePreview((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#E0B45B] hover:text-white transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  {showGuidePreview ? 'Ocultar conteúdo do guia' : 'Ver sumário bloqueado do guia'}
                </button>

                {showGuidePreview && (
                  <div className="mt-4 rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-2.5 select-none">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#E0B45B] border-b border-white/10 pb-2">
                      <span>CONTEÚDO DO PDF (8 PÁGINAS)</span>
                      <span>BLOQUEADO</span>
                    </div>
                    {[
                      'Pág. 1–2 · Instalação correta do Termux e ambiente Node/Git',
                      'Pág. 3–4 · Comandos de criação, build e publicação na Vercel',
                      'Pág. 5–6 · Empacotamento Android (.aab) + chave secreta segura',
                      'Pág. 7–8 · Fluxo de bot automático + checklist Play Console',
                    ].map((line) => (
                      <div
                        key={line}
                        className="flex items-center justify-between gap-2 text-xs text-[#CBD5E1]"
                      >
                        <span className="truncate">{line}</span>
                        <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      </div>
                    ))}
                    <div className="pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => scrollTo('planos')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E0B45B] hover:text-white cursor-pointer"
                      >
                        Liberar guia completo nos planos abaixo
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IDEA 3: Interactive Pipeline Terminal + Defensive Security Lab */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#E0B45B] mb-2.5">
              LABORATÓRIO INTERATIVO · PRÁTICA REAL
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white mb-4">
              Veja os bastidores do que você vai executar direto na tela
            </h2>
            <p className="text-base text-[#94A3B8] mb-6 leading-relaxed">
              Alterne entre as etapas abaixo para enxergar exatamente como saímos do terminal no
              celular até sistemas completos, aplicativos Android e auditoria defensiva.
            </p>

            <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/10">
              <ImageWithFallback
                src={labSecurityAuditImg}
                alt="Estação escura com tablet e smartphone exibindo diagramas de nuvem e blindagem de segurança"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-white/15 bg-[#11151E] overflow-hidden">
              <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-white/10 bg-[#0C1017]">
                {(Object.keys(LAB_STAGES) as LabStageId[]).map((stageId) => {
                  const active = stageId === labStage;
                  return (
                    <button
                      key={stageId}
                      type="button"
                      onClick={() => setLabStage(stageId)}
                      className={`px-3 py-3 text-xs font-mono transition-colors border-b-2 cursor-pointer ${
                        active
                          ? 'border-[#E0B45B] text-white bg-[#171C28]'
                          : 'border-transparent text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {LAB_STAGES[stageId].tab}
                    </button>
                  );
                })}
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-white mb-1">
                    {activeLab.title}
                  </h3>
                  <p className="text-sm text-[#94A3B8]">{activeLab.caption}</p>
                </div>

                <div className="rounded-lg bg-[#07090D] border border-white/10 p-4 sm:p-5 font-mono text-xs sm:text-sm space-y-2.5 select-none">
                  {activeLab.lines.map((line, i) => (
                    <div
                      key={`${labStage}-${i}`}
                      className={
                        line.accent
                          ? 'text-emerald-400 font-semibold'
                          : line.muted
                            ? 'text-[#64748B]'
                            : 'text-[#F1F5F9]'
                      }
                    >
                      {line.prompt && (
                        <span className="text-[#E0B45B] mr-2 select-none">{line.prompt}</span>
                      )}
                      <span className={line.masked ? 'blur-[3px] opacity-85 inline-block' : ''}>
                        {line.text}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2.5 mt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#E0B45B]" />
                      Comandos completos e copiáveis liberados para alunos
                    </span>
                    <button
                      type="button"
                      onClick={() => scrollTo('planos')}
                      className="text-[#E0B45B] hover:text-white font-semibold cursor-pointer"
                    >
                      Desbloquear
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#0C1017] border border-white/10 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#E0B45B] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#CBD5E1]">{activeLab.antiFrustration}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Curriculum Tracks */}
      <section id="trilhas" className="py-16 sm:py-24 bg-[#0D1017] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#E0B45B] mb-2.5">
              GRADE COMPLETA DA FORMAÇÃO
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
              As 8 trilhas técnicas do zero ao mercado
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRACK_CARDS.map((track) => {
              const Icon = track.Icon;
              return (
                <article
                  key={track.code}
                  className="rounded-xl border border-white/10 bg-[#11151E] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <span className="font-mono text-xs text-[#E0B45B] font-semibold">
                        {track.code}
                      </span>
                      <Icon className="w-5 h-5 text-[#94A3B8]" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-2">
                      {track.title}
                    </h3>
                    <p className="text-sm text-[#94A3B8] leading-relaxed">{track.detail}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* IDEA 4: Interactive Fit Qualifier + Dual Checkout Plans */}
      <section id="planos" className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#E0B45B] mb-2.5">
            INVESTIMENTO INTELIGENTE · ACESSO IMEDIATO
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white mb-3">
            Escolha seu nível de entrada na Academia Código Zero
          </h2>
          <p className="text-base text-[#94A3B8]">
            Responda rápido abaixo para destacar automaticamente a opção ideal para o seu momento.
          </p>
        </div>

        {/* Interactive Qualifier Bar */}
        <div className="rounded-xl border border-white/10 bg-[#11151E] p-5 sm:p-6 mb-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#94A3B8] mb-2.5">
              SEU OBJETIVO PRINCIPAL:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGoalChoice('aprender')}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  goalChoice === 'aprender'
                    ? 'bg-[#171D2B] border-[#E0B45B] text-white'
                    : 'bg-[#090B10] border-white/10 text-[#94A3B8]'
                }`}
              >
                Aprender no meu ritmo
              </button>
              <button
                type="button"
                onClick={() => setGoalChoice('vender')}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  goalChoice === 'vender'
                    ? 'bg-[#171D2B] border-[#E0B45B] text-white'
                    : 'bg-[#090B10] border-white/10 text-[#94A3B8]'
                }`}
              >
                Faturar rápido vendendo
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#94A3B8] mb-2.5">
              PREFERÊNCIA DE SUPORTE:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSupportChoice('sozinho')}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  supportChoice === 'sozinho'
                    ? 'bg-[#171D2B] border-[#E0B45B] text-white'
                    : 'bg-[#090B10] border-white/10 text-[#94A3B8]'
                }`}
              >
                Prefiro estudar sozinho
              </button>
              <button
                type="button"
                onClick={() => setSupportChoice('acompanhado')}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  supportChoice === 'acompanhado'
                    ? 'bg-[#171D2B] border-[#E0B45B] text-white'
                    : 'bg-[#090B10] border-white/10 text-[#94A3B8]'
                }`}
              >
                Quero suporte no WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Two Clean Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {/* Acesso Essencial */}
          <div
            className={`rounded-xl border p-7 sm:p-9 flex flex-col justify-between transition-colors ${
              recommendedPlanId === 'essencial'
                ? 'bg-[#131823] border-[#E0B45B]'
                : 'bg-[#11151E] border-white/10'
            }`}
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#94A3B8] mb-2">
                {recommendedPlanId === 'essencial'
                  ? 'IDEAL PARA SEU PERFIL · FORMAÇÃO GRAVADA'
                  : 'FORMAÇÃO GRAVADA · 12 MESES DE ACESSO'}
              </p>
              <h3 className="font-display text-2xl font-bold text-white mb-2">Acesso Essencial</h3>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm text-[#94A3B8]">R$</span>
                <span className="font-display text-4xl font-bold text-white tabular-nums">97</span>
                <span className="text-xs text-[#94A3B8]">à vista</span>
              </div>
              <p className="text-xs text-[#94A3B8] mb-6">ou 12x de R$ 10,03 no cartão</p>

              <ul className="space-y-3 border-t border-white/10 pt-6 mb-8">
                {[
                  'Termux completo direto no celular Android',
                  'GitHub, Vercel e publicação sem custo mensal',
                  'Sites comerciais, vitrines e painéis admin Firebase',
                  'Bots de atendimento automático que geram Pix e pagamento',
                  'Guia prático de empacotamento Android para Play Store',
                  'Módulo de Phishing Ético & Defesa (laboratório autorizado)',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-[#E2E8F0]">
                    <Check className="w-4 h-4 text-[#E0B45B] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={ESSENCIAL_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-lg border border-white/25 hover:border-[#E0B45B] hover:text-[#E0B45B] text-white font-bold text-sm sm:text-base transition-colors"
            >
              Garantir Acesso Essencial
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          {/* Mentoria Completa */}
          <div
            className={`rounded-xl border p-7 sm:p-9 flex flex-col justify-between transition-colors ${
              recommendedPlanId === 'mentoria'
                ? 'bg-[#151B28] border-[#E0B45B]'
                : 'bg-[#11151E] border-white/20'
            }`}
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#E0B45B] mb-2">
                {recommendedPlanId === 'mentoria'
                  ? 'RECOMENDADO PARA SEU OBJETIVO · COM SUPORTE'
                  : 'FORMAÇÃO + ACOMPANHAMENTO DIRETO'}
              </p>
              <h3 className="font-display text-2xl font-bold text-white mb-2">
                Mentoria Completa
              </h3>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm text-[#94A3B8]">R$</span>
                <span className="font-display text-4xl font-bold text-[#E0B45B] tabular-nums">
                  297
                </span>
                <span className="text-xs text-[#94A3B8]">à vista</span>
              </div>
              <p className="text-xs text-[#94A3B8] mb-6">ou 12x de R$ 30,72 no cartão</p>

              <ul className="space-y-3 border-t border-white/10 pt-6 mb-8">
                {[
                  'Todo o conteúdo do Acesso Essencial incluso',
                  'Acompanhamento direto para tirar dúvidas no WhatsApp',
                  'Revisão do seu site, painel admin e fluxo de bot com pagamento',
                  'Playbook comercial para fechar clientes no Google Maps e Instagram',
                  'Scripts prontos de abordagem, proposta e fechamento',
                  'Bônus: Checklist completo de segurança antes de entregar',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-white">
                    <Check className="w-4 h-4 text-[#E0B45B] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={MENTORIA_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-lg bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-bold text-sm sm:text-base transition-colors"
            >
              Entrar na Mentoria Completa
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Crisp FAQ Accordion */}
      <section className="py-14 sm:py-20 border-t border-white/10 bg-[#0D1017]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#E0B45B] mb-2">
              DÚVIDAS FREQUENTES
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Respostas diretas antes de começar
            </h2>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-semibold text-base text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#E0B45B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-xl border border-white/10 bg-[#11151E] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold text-white">
                Ainda ficou com alguma dúvida sobre seu celular ou nível atual?
              </p>
              <p className="text-sm text-[#94A3B8] mt-1">
                Fale direto no WhatsApp antes de garantir sua inscrição.
              </p>
            </div>
            <a
              href={waUrl('Olá! Vi a página da Academia Código Zero e queria tirar uma dúvida rápida.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold shrink-0 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Tirar dúvida no WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#090B10] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#64748B]">
          <p>
            <strong className="text-white font-semibold">Código Zero · Academia Pro</strong> —
            Termux, sites comerciais, aplicativos Android e segurança defensiva.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/15 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Link copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#E0B45B]" />
                  Copiar link /formacao-pro
                </>
              )}
            </button>
            <span>·</span>
            <a
              href="/mentoria"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Versão Clássica
            </a>
            <span>·</span>
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Planos e Acesso
            </button>
            <span>·</span>
            <a
              href="/victor-dias"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Portfólio Dev
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
