import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bot,
  Check,
  CheckCheck,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Database,
  Globe,
  Layers,
  Lock,
  Menu,
  MessageSquare,
  Send,
  ShieldCheck,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import devStudioHeroImg from '../assets/images/dev_studio_panoramic_1798106067818.jpg';
import whatsappFlowImg from '../assets/images/whatsapp_flow_panoramic_1798106067761.jpg';
import portfolioDoceflorImg from '../assets/images/portfolio_doceflor_wide_1798106068513.jpg';
import portfolioAdminImg from '../assets/images/portfolio_admin_wide_1798106069374.jpg';
import { ImageWithFallback } from './ImageWithFallback';

const WHATSAPP_NUMBER = '5521997857815';

type BotScenarioId = 'varejo' | 'clinica' | 'servicos';

interface BotMessage {
  sender: 'client' | 'bot';
  text: string;
  time: string;
  meta?: string;
}

interface BotPromptOption {
  id: string;
  label: string;
  clientReply: string;
  botResponse: string;
  resultTag: string;
}

interface BotScenario {
  id: BotScenarioId;
  tabLabel: string;
  businessName: string;
  businessType: string;
  initialMessages: BotMessage[];
  prompts: BotPromptOption[];
}

const BOT_SCENARIOS: BotScenario[] = [
  {
    id: 'varejo',
    tabLabel: 'Loja e Catálogo',
    businessName: 'Atendimento Automático · Loja',
    businessType: 'Integração Site + WhatsApp',
    initialMessages: [
      {
        sender: 'client',
        text: 'Olá, vi um produto no site e quero saber preço e entrega.',
        time: '21:14',
      },
      {
        sender: 'bot',
        text: 'Boa noite! Sou o assistente virtual da loja. Já identifiquei seu acesso pelo catálogo oficial. O modelo está disponível hoje com 8% de desconto no Pix ou em até 12x no cartão.',
        time: '21:14',
        meta: 'Resposta em 2 segundos',
      },
    ],
    prompts: [
      {
        id: 'estoque',
        label: 'Consultar disponibilidade',
        clientReply: 'Tem pronta entrega para meu bairro ainda hoje?',
        botResponse:
          'Sim. Para pedidos confirmados até 17h entregamos no mesmo dia via motoboy. Posso gerar o link do pedido com seu endereço ou reservar para retirada na loja?',
        resultTag: 'Lead qualificado com intenção de compra imediata',
      },
      {
        id: 'parcela',
        label: 'Simular Pix e parcelas',
        clientReply: 'Como fica no Pix e em 10x sem juros?',
        botResponse:
          'À vista no Pix fica R$ 1.840,00 com garantia inclusa. No cartão fica 10x de R$ 199,00 sem acréscimo. Deseja que eu já envie o resumo direto para o vendedor finalizar?',
        resultTag: 'Simulação enviada sem ocupar atendente humano',
      },
      {
        id: 'fechar',
        label: 'Fechar pedido agora',
        clientReply: 'Quero fechar no Pix, pode mandar os dados!',
        botResponse:
          'Perfeito. Pedido #4092 registrado no painel da empresa. Encaminhei seu resumo completo com forma de pagamento para o atendente confirmar o envio agora mesmo.',
        resultTag: 'Pedido salvo no Painel Admin + notificação na hora',
      },
    ],
  },
  {
    id: 'clinica',
    tabLabel: 'Clínica e Agenda',
    businessName: 'Triagem Inteligente · Clínica',
    businessType: 'Agendamento Direto 24h',
    initialMessages: [
      {
        sender: 'client',
        text: 'Oi, gostaria de saber valores e horários de consulta.',
        time: '22:40',
      },
      {
        sender: 'bot',
        text: 'Olá! Seja bem-vindo. Atendemos de segunda a sábado com avaliação inicial completa. Escolha abaixo o tipo de atendimento para ver os horários livres desta semana.',
        time: '22:40',
        meta: 'Fora do horário comercial · Zero perda de lead',
      },
    ],
    prompts: [
      {
        id: 'horarios',
        label: 'Ver horários livres',
        clientReply: 'Quais horários têm para quinta-feira à tarde?',
        botResponse:
          'Temos horários confirmados nesta quinta às 14h30, 16h00 e 17h15. Qual desses fica melhor para você pré-reservar?',
        resultTag: 'Agenda consultada automaticamente em tempo real',
      },
      {
        id: 'convenio',
        label: 'Tirar dúvida de pagamento',
        clientReply: 'Vocês aceitam plano ou parcelam particular?',
        botResponse:
          'Trabalhamos com atendimento particular com nota fiscal para reembolso e parcelamento em até 6x. Já envie seu nome completo para confirmar a pré-reserva.',
        resultTag: 'Dúvida respondida em segundos sem fila de espera',
      },
      {
        id: 'confirmar',
        label: 'Confirmar agendamento',
        clientReply: 'Pode reservar quinta às 16h00, nome Marcos Silva.',
        botResponse:
          'Pré-reserva confirmada para Marcos Silva, quinta-feira às 16h00. Você receberá um lembrete automático 24h antes com a localização exata da clínica.',
        resultTag: 'Paciente agendado antes da recepção abrir no dia seguinte',
      },
    ],
  },
  {
    id: 'servicos',
    tabLabel: 'Serviços e Orçamento',
    businessName: 'Pré-Orçamento · Engenharia & Serviços',
    businessType: 'Filtro Automático de Cliente',
    initialMessages: [
      {
        sender: 'client',
        text: 'Preciso de um orçamento para minha empresa essa semana.',
        time: '08:05',
      },
      {
        sender: 'bot',
        text: 'Bom dia! Para entregar um orçamento preciso em poucos minutos, me informe por favor sua cidade e qual serviço você busca.',
        time: '08:05',
        meta: 'Triagem automática iniciada',
      },
    ],
    prompts: [
      {
        id: 'escopo',
        label: 'Informar cidade e demanda',
        clientReply: 'Sou do Centro e preciso de manutenção preventiva mensal.',
        botResponse:
          'Excelente, atendemos o Centro com equipe técnica própria. Nossos planos mensais incluem visita programada e atendimento prioritário. Quantos equipamentos ou unidades você possui?',
        resultTag: 'Dados essenciais coletados antes do vendedor ligar',
      },
      {
        id: 'visita',
        label: 'Solicitar visita técnica',
        clientReply: 'São 12 pontos, gostaria de uma avaliação presencial.',
        botResponse:
          'Anotado: manutenção mensal para 12 pontos no Centro. Nossa equipe já recebeu sua ficha completa e enviará a proposta formal ainda hoje.',
        resultTag: 'Orçamento estruturado pronto para fechamento comercial',
      },
    ],
  },
];

interface CertificationItem {
  id: string;
  code: string;
  title: string;
  issuer: string;
  year: string;
  focus: string;
  businessBenefit: string;
  deliverables: string[];
}

const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'fullstack',
    code: 'CERT-WEB-2026-841',
    title: 'Engenharia Web Full-Stack & TypeScript',
    issuer: 'Especialização em Arquitetura Web Moderna',
    year: '2026',
    focus: 'Interfaces rápidas em React, Vite e TypeScript com renderização otimizada para dispositivos móveis.',
    businessBenefit:
      'Seu site abre em menos de 1,5 segundo mesmo no 4G, evitando que clientes pagos via anúncio desistam antes da página carregar.',
    deliverables: [
      'Código limpo e escalável sem plugins pesados',
      'Design responsivo testado para tela de celular',
      'SEO técnico estruturado para ranqueamento no Google',
    ],
  },
  {
    id: 'whatsapp',
    code: 'CERT-BOT-2026-319',
    title: 'Arquitetura de Funis & Automação WhatsApp',
    issuer: 'Integração Comercial & Fluxos Conversacionais',
    year: '2026',
    focus: 'Conexão direta entre botões do catálogo web, captura de intenção do cliente e roteamento automático para WhatsApp.',
    businessBenefit:
      'Nenhum cliente fica no vácuo à noite ou no fim de semana. O robô responde preços, filtra dúvidas e entrega o pedido pronto para fechar.',
    deliverables: [
      'Respostas instantâneas 24 horas por dia',
      'Mensagens pré-preenchidas com produto, variação e pagamento',
      'Redução de até 70% no atendimento manual repetitivo',
    ],
  },
  {
    id: 'cloud',
    code: 'CERT-CLD-2026-507',
    title: 'Banco de Dados em Nuvem & Painéis Admin',
    issuer: 'Cloud Firestore, Autenticação & APIs Seguras',
    year: '2026',
    focus: 'Painéis administrativos privados com login seguro, gestão de pedidos, catálogo dinâmico e controle financeiro.',
    businessBenefit:
      'Você atualiza preços, produtos e banners em segundos pelo celular sem pagar mensalidade de agência para cada alteração simples.',
    deliverables: [
      'Painel gerencial protegido por autenticação individual',
      'Histórico de pedidos e clientes organizado na nuvem',
      'Hospedagem SSL (cadeado HTTPS) de alta disponibilidade',
    ],
  },
  {
    id: 'security',
    code: 'CERT-SEC-2026-192',
    title: 'Segurança Aplicada, Proteção de Dados & LGPD',
    issuer: 'Boas Práticas de Segurança & Blindagem Web',
    year: '2026',
    focus: 'Regras estritas de acesso no banco de dados, sanitização de formulários e proteção contra golpes de redirecionamento.',
    businessBenefit:
      'Protege os dados dos seus clientes e garante credibilidade máxima para quem compra no Pix ou informa dados no seu site.',
    deliverables: [
      'Regras de segurança validadas no servidor',
      'Certificado digital HTTPS e links confiáveis',
      'Blindagem contra spam e vazamento de cadastros',
    ],
  },
];

interface PortfolioProject {
  id: string;
  tag: string;
  title: string;
  clientType: string;
  summary: string;
  results: string[];
  image: string;
  imageAlt: string;
  livePath: string;
  externalUrl?: string;
}

const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'mentoria',
    tag: 'Plataforma Educacional · Em Produção',
    title: 'Código Zero Mentoria',
    clientType: 'Mentoria de Tecnologia & Desenvolvimento',
    summary:
      'Página de vendas e ecossistema educacional de alta conversão para ensinar criação de sites, painéis admin e aplicativos pelo celular, com checkout e guia técnico integrados.',
    results: [
      'Estrutura persuasiva focada em retenção e prova visual',
      'Checkouts integrados e material didático bilíngue (PT/ES)',
      'Performance otimizada para tráfego de Instagram e TikTok',
    ],
    image: '/og-mentoria.jpg',
    imageAlt: 'Código Zero Mentoria — plataforma de desenvolvimento e tecnologia pelo celular',
    livePath: '/mentoria',
    externalUrl: 'https://segredodosdevs.vercel.app',
  },
  {
    id: 'doceflor',
    tag: 'Moda & Catálogo · Em Produção',
    title: 'doceflorloja',
    clientType: 'Boutique de Moda Feminina',
    summary:
      'Loja editorial clara com foco em fotografias amplas, seleção rápida de numeração (P ao GG), destaque de desconto no Pix e envio automático do carrinho.',
    results: [
      'Visual leve inspirado em grandes marcas de moda',
      'Cálculo claro de desconto à vista e parcelas sem juros',
      'Conversão direta de visitantes do Instagram no WhatsApp',
    ],
    image: portfolioDoceflorImg,
    imageAlt: 'Vitrine editorial doceflorloja de moda feminina',
    livePath: '/doceflorloja',
    externalUrl: 'https://doceflorloja.vercel.app',
  },
  {
    id: 'nexusprime',
    tag: 'Loja + Painel Gerencial · Em Produção',
    title: 'Nexus Prime',
    clientType: 'Loja de iPhones & Sistema em Nuvem',
    summary:
      'Operação completa em produção unindo vitrine de alta conversão para aparelhos Apple (lacrados, vitrine e seminovos) com painel gerencial de pedidos e WhatsApp.',
    results: [
      'Catálogo conectado em tempo real ao painel administrativo',
      'Simulação de Pix, entrada e parcelas com envio ao WhatsApp',
      'Arquitetura em nuvem pronta para escalar estoque e vendas',
    ],
    image: portfolioAdminImg,
    imageAlt: 'Nexus Prime — loja de tecnologia integrada ao painel de vendas e pedidos em nuvem',
    livePath: '/nexusprime',
    externalUrl: 'https://nexus-prime-store.vercel.app',
  },
];

const SERVICE_BLOCKS = [
  {
    number: '01.',
    icon: Globe,
    title: 'Sites & Lojas de Alta Conversão',
    description:
      'Páginas institucionais, catálogos comerciais e lojas sob medida com carregamento instantâneo no celular e visual pensado para passar autoridade desde o primeiro segundo.',
    highlights: ['Domínio próprio e HTTPS', 'Layout exclusivo para seu nicho', 'Botões estratégicos de conversão'],
  },
  {
    number: '02.',
    icon: Bot,
    title: 'Robô no WhatsApp 24 Horas',
    description:
      'Chega de perder clientes porque ninguém respondeu na hora. Estruturamos o atendimento automático que acolhe, tira dúvidas de valor, agenda horários e filtra o pedido.',
    highlights: ['Resposta imediata em segundos', 'Qualificação antes do vendedor atender', 'Atende noites e fins de semana'],
  },
  {
    number: '03.',
    icon: Database,
    title: 'Painel Administrativo Próprio',
    description:
      'Sua empresa não fica refém de terceiros. Você recebe um painel simples para cadastrar produtos, alterar preços, acompanhar pedidos e gerenciar clientes de onde estiver.',
    highlights: ['Atualizações em tempo real', 'Controle de estoque e pedidos', 'Acesso seguro com login individual'],
  },
  {
    number: '04.',
    icon: TrendingUp,
    title: 'Performance Técnica & Google',
    description:
      'Cada linha de código é estruturada para pontuar alto em velocidade e leitura pelos buscadores, reduzindo seu custo por clique em anúncios no Instagram e Google Ads.',
    highlights: ['Estrutura pronta para tráfego pago', 'Metadados e prévia rica ao compartilhar', 'Monitoramento de velocidade mobile'],
  },
];

export function DeveloperStudioPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<BotScenarioId>('varejo');
  const [selectedPromptId, setSelectedPromptId] = useState<string>('estoque');
  const [activeCertId, setActiveCertId] = useState<string>('fullstack');

  // Quote Form state
  const [companyName, setCompanyName] = useState('');
  const [businessSegment, setBusinessSegment] = useState('Loja / E-commerce');
  const [solutionNeed, setSolutionNeed] = useState('Site Profissional + Robô WhatsApp');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedBrief, setSubmittedBrief] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const shareDisplayUrl =
    typeof window !== 'undefined' &&
    /(victorcreator|victor-creator|victordias|victor-dias)/i.test(window.location.hostname)
      ? window.location.origin
      : 'https://victorcreator.vercel.app';

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareDisplayUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const prevTitle = document.title;
    const pageTitle = 'Victor Dias — Criação de Sites e Robô WhatsApp 24h';
    const pageDescription =
      'Desenvolvedor certificado: sites rápidos para empresas integrados a robô no WhatsApp que responde valores, qualifica leads e gera vendas 24h.';
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const ogImageUrl = `${window.location.origin}/og-servicos.jpg`;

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
      upsertMeta('name', 'theme-color', '#0B1220'),
      upsertMeta('property', 'og:site_name', 'Victor Dias · Engenharia Web'),
      upsertMeta('property', 'og:title', pageTitle),
      upsertMeta('property', 'og:description', pageDescription),
      upsertMeta('property', 'og:url', canonicalUrl),
      upsertMeta('property', 'og:image', ogImageUrl),
      upsertMeta('property', 'og:image:width', '1200'),
      upsertMeta('property', 'og:image:height', '630'),
      upsertMeta(
        'property',
        'og:image:alt',
        'Victor Dias — Criação de sites empresariais com robô de atendimento no WhatsApp 24h',
      ),
      upsertMeta('name', 'twitter:title', pageTitle),
      upsertMeta('name', 'twitter:description', pageDescription),
      upsertMeta('name', 'twitter:image', ogImageUrl),
    ];

    const canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    const prevCanonical = canonicalEl?.href ?? '';
    if (canonicalEl) canonicalEl.href = canonicalUrl;

    const ldId = 'dev-studio-jsonld';
    document.getElementById(ldId)?.remove();
    const ldScript = document.createElement('script');
    ldScript.id = ldId;
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: 'Victor Dias — Engenharia Web & Automação WhatsApp',
      url: canonicalUrl,
      image: ogImageUrl,
      description: pageDescription,
      areaServed: 'BR',
      serviceType: ['Criação de Sites Empresariais', 'Automação WhatsApp 24h', 'Painéis Admin em Nuvem'],
    });
    document.head.appendChild(ldScript);

    return () => {
      document.title = prevTitle;
      if (canonicalEl && prevCanonical) canonicalEl.href = prevCanonical;
      cleanups.forEach((fn) => fn());
      document.getElementById(ldId)?.remove();
    };
  }, []);

  const activeScenario =
    BOT_SCENARIOS.find((s) => s.id === selectedScenario) ?? BOT_SCENARIOS[0];
  const activePrompt =
    activeScenario.prompts.find((p) => p.id === selectedPromptId) ??
    activeScenario.prompts[0];
  const activeCert =
    CERTIFICATIONS.find((c) => c.id === activeCertId) ?? CERTIFICATIONS[0];

  const handleSelectScenario = (scenarioId: BotScenarioId) => {
    setSelectedScenario(scenarioId);
    const nextScenario = BOT_SCENARIOS.find((s) => s.id === scenarioId);
    if (nextScenario && nextScenario.prompts.length > 0) {
      setSelectedPromptId(nextScenario.prompts[0].id);
    }
  };

  const buildWhatsappUrl = (customText: string) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(customText)}`;

  const handleQuoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = companyName.trim();
    const digitsPhone = clientWhatsapp.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Informe seu nome ou o nome da sua empresa para montar a proposta.');
      return;
    }
    if (digitsPhone.length < 10) {
      setFormError('Informe um WhatsApp válido com DDD (ex: 21 99999-9999).');
      return;
    }

    const briefLines = [
      `Olá! Gostaria de solicitar um orçamento profissional:`,
      `• Empresa / Nome: ${trimmedName}`,
      `• Segmento: ${businessSegment}`,
      `• Solução desejada: ${solutionNeed}`,
      `• Meu WhatsApp: ${clientWhatsapp.trim()}`,
      projectDetails.trim() ? `• Detalhes: ${projectDetails.trim()}` : null,
    ].filter(Boolean);

    setSubmittedBrief(briefLines.join('\n'));
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] antialiased selection:bg-[#1D4ED8] selection:text-white">
      {/* 3-Zone Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#topo"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0B1220] text-white flex items-center justify-center">
              <Code2 className="w-4 h-4 text-[#60A5FA]" />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-[#0F172A] whitespace-nowrap">
              Victor Dias <span className="text-[#475569] font-normal">· Engenharia Web</span>
            </span>
          </a>

          {/* Zone 2: Primary Navigation (4-5 items, single line) */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475569]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('robo')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Robô WhatsApp
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('servicos')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Serviços
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('portfolio')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Portfólio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('certificacoes')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Certificações
            </button>
          </nav>

          {/* Zone 3: Single Primary CTA */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('orcamento')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Solicitar orçamento
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E2E8F0] px-5 py-4 space-y-2">
            {[
              { id: 'robo', label: 'Robô no WhatsApp' },
              { id: 'servicos', label: 'Serviços Profissionais' },
              { id: 'portfolio', label: 'Sites em Produção' },
              { id: 'certificacoes', label: 'Certificações Técnicas' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollToSection('orcamento')}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
            >
              Solicitar orçamento
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* Hero Section — Panoramic Studio Backdrop with Crisp Editorial Typography */}
      <section id="topo" className="relative bg-[#0B1220] text-white overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={devStudioHeroImg}
            alt="Estúdio de engenharia web certificado com estação de trabalho panorâmica"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(11,18,32,0.96) 0%, rgba(11,18,32,0.88) 48%, rgba(11,18,32,0.48) 100%)',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#93C5FD] mb-4">
              DESENVOLVEDOR CERTIFICADO · SITES EMPRESARIAIS & AUTOMAÇÃO WHATSAPP
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.08] text-white mb-6">
              Sites profissionais com robô no WhatsApp que atende e vende pela sua empresa 24h.
            </h1>

            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-[62ch] mb-8">
              Sua empresa não perde mais vendas por demora no atendimento ou site amador. Projeto e
              entrego sistemas rápidos em nuvem conectados a um assistente inteligente no WhatsApp
              que responde valores, qualifica interessados e entrega o pedido pronto para fechar.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10">
              <button
                type="button"
                onClick={() => scrollToSection('robo')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Testar robô ao vivo agora
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('portfolio')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Ver sites já entregues
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#CBD5E1]">
              <span className="inline-flex items-center gap-2">
                <Award className="w-4 h-4 text-[#60A5FA]" />
                Engenharia Full-Stack Certificada
              </span>
              <span className="text-white/30">·</span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
                SSL Seguro + Painel em Nuvem
              </span>
              <span className="text-white/30">·</span>
              <span className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#60A5FA]" />
                Atendimento Automático 24/7
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics Strip — Business Performance Proof */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="lg:border-r lg:border-[#E2E8F0] lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
              &lt; 3 seg
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Tempo médio de resposta automática no WhatsApp a qualquer hora
            </p>
          </div>
          <div className="lg:border-r lg:border-[#E2E8F0] lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
              24 / 7
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Triagem de pedidos, dúvidas e agendamentos inclusive madrugadas e domingos
            </p>
          </div>
          <div className="lg:border-r lg:border-[#E2E8F0] lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#1D4ED8] tabular-nums">
              +3,4x
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Mais orçamentos concluídos em comparação a links soltos sem automação
            </p>
          </div>
          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
              100%
            </p>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Propriedade da sua empresa: domínio próprio, código otimizado e painel exclusivo
            </p>
          </div>
        </div>
      </section>

      {/* Interactive WhatsApp Robot Simulator + Panoramic Scene */}
      <section id="robo" className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#1D4ED8] mb-2.5">
            SIMULAÇÃO INTERATIVA · AUTOMAÇÃO DE ATENDIMENTO
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] mb-3">
            Veja como o site e o robô no WhatsApp trabalham juntos pelo seu faturamento
          </h2>
          <p className="text-base text-[#475569] max-w-[64ch]">
            Escolha um nicho abaixo e clique nas perguntas simuladas para testar como o cliente é
            atendido em segundos sem depender de ninguém online.
          </p>
        </div>

        {/* Panoramic Scene Banner */}
        <div className="mb-10 rounded-xl overflow-hidden border border-[#E2E8F0] bg-white">
          <div className="aspect-[16/7] sm:aspect-[16/6] w-full overflow-hidden relative">
            <ImageWithFallback
              src={whatsappFlowImg}
              alt="Recepção empresarial moderna integrada com pedidos via WhatsApp e painel digital"
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,18,32,0) 0%, rgba(11,18,32,0.88) 100%)',
              }}
            >
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.15em] text-[#93C5FD]">
                  FLUXO INTEGRADO DE VENDAS
                </p>
                <p className="font-display text-lg sm:text-xl font-semibold">
                  Visitante acessa seu site · Clica para comprar · Robô qualifica e envia o pedido
                  pronto
                </p>
              </div>
              <a
                href={buildWhatsappUrl(
                  'Olá Victor! Vi a demonstração do site com robô no WhatsApp e quero saber como aplicar na minha empresa.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#0F172A] hover:bg-[#F1F5F9] text-sm font-semibold shrink-0 transition-colors"
              >
                Quero esse fluxo na minha empresa
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Interactive Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-7">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#475569] mb-3">
              1. ESCOLHA UM MODELO DE NEGÓCIO
            </p>
            <div className="grid grid-cols-3 gap-2 border-b border-[#E2E8F0] pb-5 mb-6">
              {BOT_SCENARIOS.map((scenario) => {
                const isActive = scenario.id === selectedScenario;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => handleSelectScenario(scenario.id)}
                    className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer text-center ${
                      isActive
                        ? 'bg-[#0B1220] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {scenario.tabLabel}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#475569] mb-3">
              2. SIMULE A PERGUNTA DO SEU CLIENTE
            </p>
            <div className="space-y-2.5">
              {activeScenario.prompts.map((prompt) => {
                const isSelected = prompt.id === activePrompt.id;
                return (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => setSelectedPromptId(prompt.id)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    <span className="text-sm font-semibold">{prompt.label}</span>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#1D4ED8]' : 'text-[#94A3B8]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#15803D] mb-1.5">
                RESULTADO PARA SUA EMPRESA
              </p>
              <p className="text-sm font-medium text-[#0F172A]">{activePrompt.resultTag}</p>
            </div>
          </div>

          {/* Right Authentic WhatsApp Conversation Mock */}
          <div className="lg:col-span-7 bg-[#ECE5DD] border border-[#CBD5E1] rounded-xl overflow-hidden shadow-sm">
            {/* WhatsApp Header Bar */}
            <div className="bg-[#075E54] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">
                    {activeScenario.businessName}
                  </p>
                  <p className="text-xs text-[#D1FAE5]">{activeScenario.businessType} · Online</p>
                </div>
              </div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#D1FAE5]">
                Fluxo Oficial
              </span>
            </div>

            {/* Chat Thread */}
            <div className="p-5 sm:p-6 space-y-3.5 min-h-[360px]">
              {activeScenario.initialMessages.map((msg, idx) => (
                <div
                  key={`${activeScenario.id}-init-${idx}`}
                  className={`flex ${msg.sender === 'client' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm shadow-xs ${
                      msg.sender === 'client'
                        ? 'bg-[#DCF8C6] text-[#0F172A] rounded-tr-none'
                        : 'bg-white text-[#0F172A] rounded-tl-none'
                    }`}
                  >
                    {msg.meta && (
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#15803D] mb-1">
                        {msg.meta}
                      </p>
                    )}
                    <p className="leading-relaxed">{msg.text}</p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-[#64748B]">
                      <span>{msg.time}</span>
                      <CheckCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                    </div>
                  </div>
                </div>
              ))}

              {/* Active Prompt Interaction */}
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-xl rounded-tr-none px-4 py-2.5 text-sm bg-[#DCF8C6] text-[#0F172A] shadow-xs">
                  <p className="leading-relaxed">{activePrompt.clientReply}</p>
                  <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-[#64748B]">
                    <span>Agora</span>
                    <CheckCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                </div>
              </div>

              <div className="flex justify-start">
                <div className="max-w-[88%] rounded-xl rounded-tl-none px-4 py-3 text-sm bg-white text-[#0F172A] border border-[#BBF7D0] shadow-xs">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#15803D] mb-1">
                    RESPOSTA AUTOMÁTICA DO ROBÔ
                  </p>
                  <p className="leading-relaxed">{activePrompt.botResponse}</p>
                  <div className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-[#64748B]">
                    <span>Agora</span>
                    <CheckCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Simulated Bar */}
            <div className="bg-[#F0F2F5] px-5 py-3 border-t border-[#CBD5E1] flex items-center justify-between gap-3">
              <span className="text-xs text-[#475569]">
                Simulação ativa: o fluxo real é adaptado para os produtos e regras da sua empresa.
              </span>
              <a
                href={buildWhatsappUrl(
                  `Olá! Testei o simulador de robô para "${activeScenario.tabLabel}" e quero um orçamento para minha empresa.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#075E54] hover:bg-[#064E46] text-white text-xs font-semibold shrink-0 transition-colors"
              >
                Solicitar este robô
                <Send className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Services Bento Grid */}
      <section id="servicos" className="py-16 sm:py-24 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#1D4ED8] mb-2.5">
                SOLUÇÕES SOB MEDIDA PARA EMPRESAS
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
                Tudo o que seu negócio precisa para vender com estrutura profissional
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#475569] max-w-md">
              Não entrego páginas genéricas copiadas. Cada sistema é desenhado para acelerar o
              atendimento comercial e transmitir autoridade imediata.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICE_BLOCKS.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.number}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-7 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-5">
                      <span className="font-mono text-sm font-semibold text-[#1D4ED8]">
                        {service.number}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                      {service.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-6">
                      {service.description}
                    </p>
                  </div>

                  <ul className="pt-5 border-t border-[#E2E8F0] space-y-2.5">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm font-medium text-[#0F172A]"
                      >
                        <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Portfolio Showcase — Real Sites Delivered */}
      <section id="portfolio" className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#1D4ED8] mb-2.5">
              PORTFÓLIO EM PRODUÇÃO · PROVE NA PRÁTICA
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] mb-3">
              Demonstrações reais de sites desenvolvidos e operando agora
            </h2>
            <p className="text-base text-[#475569]">
              Em vez de apenas prometer qualidade, clique e navegue pelos sistemas reais que criei —
              com velocidade real no celular e fechamento conectado ao WhatsApp.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {PORTFOLIO_PROJECTS.map((project) => {
            const displayHost = project.externalUrl
              ? project.externalUrl.replace(/^https?:\/\//, '')
              : `app${project.livePath}`;

            return (
              <article
                key={project.id}
                className="group rounded-xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#1D4ED8]/45 hover:shadow-lg hover:shadow-slate-900/5"
              >
                <div>
                  {/* Clean Browser Link Bar */}
                  <a
                    href={project.livePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-[#0F172A] border-b border-white/10 flex items-center justify-between gap-2 text-xs font-mono text-[#CBD5E1] hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Lock className="w-3 h-3 text-[#60A5FA] shrink-0" />
                      <span className="truncate">{displayHost}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" />
                  </a>

                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B1220]">
                    <ImageWithFallback
                      src={project.image}
                      alt={project.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-6 sm:p-7">
                    <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#1D4ED8] mb-2">
                      {project.tag}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#0F172A] mb-1">
                      {project.title}
                    </h3>
                    <p className="text-xs font-medium text-[#64748B] mb-4">{project.clientType}</p>
                    <p className="text-sm text-[#475569] leading-relaxed mb-5">{project.summary}</p>

                    <ul className="space-y-2 border-t border-[#E2E8F0] pt-4">
                      {project.results.map((result) => (
                        <li
                          key={result}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#0F172A]"
                        >
                          <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                          <span>{result}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 pt-2 flex items-center gap-2.5">
                  <a
                    href={project.livePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 flex-1 px-4 py-2.5 rounded-lg bg-[#0B1220] group-hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                  >
                    Visitar site ao vivo
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Certifications & Authority Section — Dark Contrast Band */}
      <section id="certificacoes" className="py-16 sm:py-24 bg-[#0B1220] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#93C5FD] mb-2.5">
              CREDENCIAIS TÉCNICAS · POR QUE VALE A PENA INVESTIR
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white mb-4">
              Engenharia certificada contra a dor de cabeça de sites amadores
            </h2>
            <p className="text-base text-[#CBD5E1] max-w-[64ch]">
              Um site barato feito em construtor genérico sai caro quando trava no celular, cai do
              ar ou não converte tráfego pago. Veja as certificações por trás de cada entrega.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Credential Selector List */}
            <div className="lg:col-span-5 space-y-3">
              {CERTIFICATIONS.map((cert) => {
                const isActive = cert.id === activeCert.id;
                return (
                  <button
                    key={cert.id}
                    type="button"
                    onClick={() => setActiveCertId(cert.id)}
                    className={`w-full text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#162033] border-[#3B82F6] text-white'
                        : 'bg-[#0F172A] border-white/10 text-[#CBD5E1] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#93C5FD]">
                        {cert.code}
                      </span>
                      <span className="text-xs text-[#94A3B8] tabular-nums">{cert.year}</span>
                    </div>
                    <p className="font-display font-semibold text-base text-white">{cert.title}</p>
                  </button>
                );
              })}
            </div>

            {/* Credential Inspector Card */}
            <div className="lg:col-span-7 rounded-xl border border-white/15 bg-[#111A2E] p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-[#1D4ED8]/25 border border-[#3B82F6]/40 flex items-center justify-center text-[#93C5FD]">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#93C5FD]">
                      CERTIFICAÇÃO VERIFICADA · {activeCert.code}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {activeCert.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    ESCOPO TÉCNICO APLICADO
                  </p>
                  <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
                    {activeCert.focus}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-lg bg-[#0B1220] border border-white/10">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#60A5FA] mb-1.5">
                    GANHO REAL PARA O SEU NEGÓCIO
                  </p>
                  <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
                    {activeCert.businessBenefit}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-3">
                    O QUE VAI INCLUSO NO SEU PROJETO
                  </p>
                  <ul className="space-y-2.5">
                    {activeCert.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm text-[#E2E8F0]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#60A5FA] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Comparison Table */}
          <div className="mt-14 rounded-xl border border-white/15 bg-[#0F172A] overflow-hidden">
            <div className="px-6 py-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white">
                Comparativo prático: Solução Amadora vs. Projeto Certificado
              </h3>
              <span className="text-xs font-mono uppercase tracking-wider text-[#93C5FD]">
                RETORNO SOBRE INVESTIMENTO
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10">
              <div className="p-6 sm:p-8 space-y-3">
                <p className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-2">
                  SITES GENÉRICOS / TEMPLATES PRONTOS
                </p>
                {[
                  'Carregamento lento no 4G faz clientes abandonarem o link',
                  'Sem robô no WhatsApp: interessados esfriam esperando retorno',
                  'Visual igual ao de dezenas de concorrentes sem identidade',
                  'Dificuldade para alterar preços ou produtos sem depender de suporte',
                ].map((line) => (
                  <p key={line} className="flex items-start gap-2.5 text-sm text-[#94A3B8]">
                    <X className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </p>
                ))}
              </div>
              <div className="p-6 sm:p-8 space-y-3 bg-[#131F38]">
                <p className="text-xs font-mono uppercase tracking-wider text-[#93C5FD] mb-2">
                  ENGENHARIA CERTIFICADA VICTOR DIAS
                </p>
                {[
                  'Abertura rápida em qualquer celular e otimizado para anúncios',
                  'Robô no WhatsApp responde 24h, envia valores e organiza pedidos',
                  'Design exclusivo focado na autoridade e venda da sua empresa',
                  'Painel próprio em nuvem e suporte direto com o desenvolvedor',
                ].map((line) => (
                  <p key={line} className="flex items-start gap-2.5 text-sm text-white">
                    <Check className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Budget & Project Diagnosis Form */}
      <section id="orcamento" className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Pitch & Process */}
          <div className="lg:col-span-5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#1D4ED8] mb-2.5">
              ATENDIMENTO DIRETO COM O DESENVOLVEDOR
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] mb-4">
              Vamos estruturar o site e o robô da sua empresa
            </h2>
            <p className="text-base text-[#475569] leading-relaxed mb-8">
              Preencha seu resumo ao lado em menos de 1 minuto. Você recebe uma avaliação clara da
              melhor arquitetura para seu segmento, prazo de entrega e investimento exato — sem
              enrolação.
            </p>

            <div className="space-y-4 border-t border-[#E2E8F0] pt-6">
              {[
                {
                  step: '01.',
                  title: 'Diagnóstico do negócio',
                  desc: 'Analiso seu segmento, concorrentes e o fluxo ideal de perguntas no WhatsApp.',
                },
                {
                  step: '02.',
                  title: 'Criação + Painel + Robô',
                  desc: 'Desenvolvo o site completo com textos persuasivos, fotos e automação testada.',
                },
                {
                  step: '03.',
                  title: 'Entrega no ar com treinamento',
                  desc: 'Você recebe o link oficial publicado, acesso ao painel e acompanhamento pós-entrega.',
                },
              ].map((step) => (
                <div key={step.step} className="flex items-start gap-3.5">
                  <span className="font-mono text-sm font-bold text-[#1D4ED8] pt-0.5">
                    {step.step}
                  </span>
                  <div>
                    <p className="font-display font-semibold text-[#0F172A] text-sm sm:text-base">
                      {step.title}
                    </p>
                    <p className="text-sm text-[#475569]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-9">
            {submittedBrief ? (
              <div className="space-y-5">
                <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#1D4ED8]">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.15em] text-[#1D4ED8] mb-1">
                    SOLICITAÇÃO PREPARADA COM SUCESSO
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#0F172A] mb-2">
                    Seu briefing está pronto para envio no WhatsApp
                  </h3>
                  <p className="text-sm text-[#475569]">
                    Clique no botão abaixo para abrir o WhatsApp direto comigo já com os dados do
                    seu projeto preenchidos.
                  </p>
                </div>

                <pre className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm font-sans text-[#0F172A] whitespace-pre-wrap">
                  {submittedBrief}
                </pre>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={buildWhatsappUrl(submittedBrief)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm sm:text-base transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Enviar agora pelo WhatsApp
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedBrief(null)}
                    className="inline-flex items-center justify-center px-5 py-3.5 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    Editar dados
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                  <h3 className="font-display text-xl font-bold text-[#0F172A]">
                    Solicitar proposta personalizada
                  </h3>
                  <Layers className="w-5 h-5 text-[#1D4ED8]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                    >
                      Seu nome ou empresa *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Ex: Clínica Vida / Loja Alpha"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-whatsapp"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                    >
                      WhatsApp com DDD *
                    </label>
                    <input
                      id="quote-whatsapp"
                      type="tel"
                      value={clientWhatsapp}
                      onChange={(e) => setClientWhatsapp(e.target.value)}
                      placeholder="(21) 99999-9999"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-segment"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                    >
                      Segmento de atuação
                    </label>
                    <select
                      id="quote-segment"
                      value={businessSegment}
                      onChange={(e) => setBusinessSegment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                    >
                      <option>Loja / E-commerce</option>
                      <option>Clínica / Consultório / Estética</option>
                      <option>Prestação de Serviços / Engenharia</option>
                      <option>Restaurante / Delivery</option>
                      <option>Imobiliária / Corretor</option>
                      <option>Outro segmento empresarial</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="quote-need"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                    >
                      O que você deseja implantar
                    </label>
                    <select
                      id="quote-need"
                      value={solutionNeed}
                      onChange={(e) => setSolutionNeed(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                    >
                      <option>Site Profissional + Robô WhatsApp</option>
                      <option>Loja Completa + Painel Admin + Robô</option>
                      <option>Apenas Site Institucional / Landing Page</option>
                      <option>Apenas Automação no WhatsApp</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-details"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Conte brevemente seu objetivo (opcional)
                  </label>
                  <textarea
                    id="quote-details"
                    rows={3}
                    value={projectDetails}
                    onChange={(e) => setProjectDetails(e.target.value)}
                    placeholder="Ex: Preciso apresentar meus serviços, responder valores automaticamente no WhatsApp e captar mais orçamentos pelo Instagram."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                {formError && (
                  <p className="text-sm font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
                >
                  Gerar proposta e falar no WhatsApp
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Clean Corporate Footer */}
      <footer className="bg-[#0B1220] text-[#94A3B8] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm">
          <div>
            <p className="font-display font-semibold text-white">
              Victor Dias · Engenharia Web & Automação Comercial
            </p>
            <p className="mt-1">
              Criação de sites profissionais, painéis em nuvem e robôs de atendimento no WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Link copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#93C5FD]" />
                  Copiar link victorcreator.vercel.app
                </>
              )}
            </button>
            <span className="text-white/25">·</span>
            <a
              href="/video"
              className="text-emerald-300 hover:text-white transition-colors font-medium"
            >
              Vídeo Reels 9:16
            </a>
            <span className="text-white/25">·</span>
            <a
              href="/mentoria"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Mentoria Tech
            </a>
            <span className="text-white/25">·</span>
            <a
              href="/doceflorloja"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Demo Moda
            </a>
            <span className="text-white/25">·</span>
            <a
              href="/nexusprime"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Nexus Prime
            </a>
            <span className="text-white/25">·</span>
            <a
              href={buildWhatsappUrl('Olá! Vim pelo site oficial e gostaria de solicitar um orçamento.')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#93C5FD] hover:text-white font-medium transition-colors"
            >
              Contato WhatsApp
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
