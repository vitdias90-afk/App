import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Compass,
  GitBranch,
  Globe,
  LayoutDashboard,
  Lock,
  Menu,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Terminal,
  TrendingUp,
  Workflow,
  X,
} from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

const HERO_IMAGE = '/src/assets/images/mentoria_hero_mobile_1798009335387.jpg';
const TERMUX_LAB_IMAGE = '/src/assets/images/mentoria_termux_lab_1798009334268.jpg';
const APPS_SHOWCASE_IMAGE = '/src/assets/images/mentoria_apps_showcase_1798009334266.jpg';

const WHATSAPP_NUMBER = '5521997857815';
const INSTAGRAM_HANDLE = '@segredodosdevs';
const ESSENCIAL_97_CHECKOUT_URL =
  'https://pay.cakto.com.br/595d8tr_1537181?sck=pagina-de-vendas';
const MENTORIA_297_CHECKOUT_URL =
  'https://pay.cakto.com.br/cr5z3tj_1535772?sck=pagina-de-vendas';

function waUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

type TerminalTab = 'termux' | 'github' | 'deploy';

const TERMINAL_DEMOS: Record<
  TerminalTab,
  {
    label: string;
    caption: string;
    lines: { prompt?: string; text: string; muted?: boolean }[];
  }
> = {
  termux: {
    label: 'Termux',
    caption: 'Prepare seu ambiente Linux e servidor local diretamente no celular em poucos comandos.',
    lines: [
      { prompt: '$', text: 'pkg update && pkg upgrade -y' },
      { prompt: '$', text: 'pkg install git nodejs python -y' },
      { text: 'Node.js v22, Git e Python instalados com sucesso.', muted: true },
      { prompt: '$', text: 'mkdir meu-projeto && cd meu-projeto' },
      { prompt: '$', text: 'npm create vite@latest vitrine -- --template react-ts' },
      { text: 'Projeto pronto para rodar localmente em http://localhost:5173', muted: true },
    ],
  },
  github: {
    label: 'GitHub',
    caption: 'Versione código, salve projetos profissionais e crie um portfólio real acessível de qualquer lugar.',
    lines: [
      { prompt: '$', text: 'git init && git add .' },
      { prompt: '$', text: 'git commit -m "Primeira versao da vitrine"' },
      { text: '[main (root-commit)] 18 arquivos gravados', muted: true },
      { prompt: '$', text: 'git branch -M main' },
      { prompt: '$', text: 'git remote add origin https://github.com/sua-conta/vitrine.git' },
      { prompt: '$', text: 'git push -u origin main' },
      { text: 'Repositorio sincronizado no GitHub com seguranca.', muted: true },
    ],
  },
  deploy: {
    label: 'Deploy & App',
    caption: 'Publique seu site gratuitamente e prepare o empacotamento para instalação e Play Store.',
    lines: [
      { prompt: '$', text: 'npm run build' },
      { text: 'Build otimizado concluido em 2.1s -> /dist', muted: true },
      { prompt: '$', text: 'npx vercel --prod' },
      { text: 'Producao online: https://sua-loja.vercel.app', muted: true },
      { prompt: '$', text: 'npx cap add android && npx cap sync' },
      { text: 'Pacote Android estruturado para testes e envio a Play Store.', muted: true },
    ],
  },
};

const METHOD_PILLARS = [
  {
    number: '01',
    title: 'Dominar',
    subtitle: 'Termux e base prática.',
    description:
      'Configure um ambiente real de desenvolvimento direto no celular, entendendo terminal, pacotes, Git e lógica sem depender de computador caro.',
    Icon: Terminal,
  },
  {
    number: '02',
    title: 'Construir',
    subtitle: 'Sites, painéis e apps.',
    description:
      'Tire do papel vitrines comerciais, painéis de administração com banco de dados e aplicativos móveis estruturados até a publicação na Play Store.',
    Icon: Smartphone,
  },
  {
    number: '03',
    title: 'Blindar',
    subtitle: 'Segurança ética e testes.',
    description:
      'Aprenda a pensar como auditor: entenda anatomia de phishing em laboratório controlado para testar, conscientizar equipes e proteger seus projetos.',
    Icon: ShieldCheck,
  },
  {
    number: '04',
    title: 'Vender',
    subtitle: 'Marketing com tecnologia.',
    description:
      'Transforme habilidade técnica em receita real usando GitHub, automação, páginas rápidas e posicionamento digital para fechar clientes locais e online.',
    Icon: TrendingUp,
  },
];

const TRACKS = [
  {
    index: '01',
    title: 'Termux do Zero',
    description:
      'Instalação, comandos essenciais, Node.js, Python e organização de projetos direto no Android sem burocracia.',
    Icon: Terminal,
  },
  {
    index: '02',
    title: 'GitHub e Vercel Grátis',
    description:
      'Versionamento profissional, repositórios públicos e privados e deploy automático em domínio próprio sem mensalidade.',
    Icon: GitBranch,
  },
  {
    index: '03',
    title: 'Sites e Vitrines Reais',
    description:
      'Páginas rápidas, responsivas e prontas para vender no WhatsApp com SEO e compartilhamento otimizado.',
    Icon: Globe,
  },
  {
    index: '04',
    title: 'Painéis de Administração',
    description:
      'Sistemas internos para gerenciar clientes, pedidos, planos e cobranças com autenticação segura e banco em nuvem.',
    Icon: LayoutDashboard,
  },
  {
    index: '05',
    title: 'Apps e Play Store',
    description:
      'Converta projetos web em aplicativos móveis (PWA e Capacitor) e entenda os requisitos oficiais para publicar na Play Store.',
    Icon: Smartphone,
  },
  {
    index: '06',
    title: 'Automação e Ferramentas',
    description:
      'Fluxos práticos com scripts, webhooks e integrações para economizar horas de trabalho operacional no dia a dia.',
    Icon: Workflow,
  },
  {
    index: '07',
    title: 'Phishing Ético & Defesa',
    description:
      'Estudo defensivo em ambiente autorizado: análise de páginas falsas, prevenção contra golpes e checklist de proteção.',
    Icon: Lock,
  },
  {
    index: '08',
    title: 'Marketing Digital Tech',
    description:
      'Roteiros virais, estrutura de oferta, funil no Instagram e abordagem comercial para vender sites e sistemas todos os meses.',
    Icon: Compass,
  },
];

const PROFILES = [
  {
    id: 'iniciante',
    title: 'Está começando só com o celular?',
    description:
      'Você não precisa esperar comprar um notebook para aprender computação de verdade e publicar seu primeiro site.',
    recommendation:
      'Comece pela Trilha 01 (Termux do Zero) + Trilha 02 (GitHub e Vercel) e coloque sua primeira vitrine no ar em poucos dias.',
    highlights: [
      {
        label: 'Comandos guiados no Termux',
        detail:
          'Instalação completa (Node.js, Git, SSH, nano), criação de projeto React/Vite, preview local e deploy automático no GitHub e Vercel.',
      },
      {
        label: 'Aplicativos para Play Store',
        detail:
          'Transforme sites em apps Android reais com Capacitor, gere APK de teste e arquivo .aab assinado na nuvem via GitHub Actions.',
      },
      {
        label: 'Painéis de vendas e admin',
        detail:
          'Monte lojas com carrinho no WhatsApp e painel com login para gerenciar produtos, pedidos, clientes, planos e cobranças.',
      },
    ],
  },
  {
    id: 'travado',
    title: 'Assiste tutoriais, mas não sai do lugar?',
    description:
      'Conteúdo solto ensina comandos desconexos. Aqui cada módulo termina em um projeto real rodando em link público.',
    recommendation:
      'Avance direto para a Trilha 03 (Sites e Vitrines Reais) e Trilha 04 (Painéis Admin) seguindo um roteiro passo a passo.',
    highlights: [
      {
        label: 'Fluxo completo de comandos',
        detail:
          'Entenda para que serve cada comando (git branch, merge, build, rules e DNS) em vez de copiar sem saber corrigir erros.',
      },
      {
        label: 'Do site ao app publicado',
        detail:
          'Empacote seu catálogo como PWA instalável ou aplicativo Android nativo com checklist de aprovação da Google Play Store.',
      },
      {
        label: 'Painéis de gestão prontos',
        detail:
          'Integração com Firebase Auth e Firestore em tempo real para cadastrar itens, acompanhar vendas e controlar clientes.',
      },
    ],
  },
  {
    id: 'marketing',
    title: 'Já trabalha com marketing digital?',
    description:
      'Pare de depender de terceiros e ferramentas caras. Domine a parte técnica para lançar páginas e vender soluções completas.',
    recommendation:
      'Combine a Trilha 06 (Automação) com a Trilha 08 (Marketing Digital Tech) para aumentar sua margem e fechar contratos maiores.',
    highlights: [
      {
        label: 'Páginas e SEO sob controle',
        detail:
          'Comandos para domínio próprio, HTTPS, prévia OpenGraph no WhatsApp/Instagram, sitemap e carregamento rápido no 4G.',
      },
      {
        label: 'Apps próprios para clientes',
        detail:
          'Ofereça catálogo em formato de aplicativo Android pronto para publicar na Play Store e aumente o ticket de cada contrato.',
      },
      {
        label: 'Painéis de vendas recorrentes',
        detail:
          'Entregue vitrines com checkout no WhatsApp e painel administrativo completo para o lojista atualizar preços e acompanhar pedidos.',
      },
    ],
  },
  {
    id: 'seguranca',
    title: 'Quer entender segurança e testes éticos?',
    description:
      'Entenda como falhas e engenharia social funcionam na prática para proteger seus próprios clientes e sistemas com responsabilidade.',
    recommendation:
      'Foque na Trilha 07 (Phishing Ético & Defesa) em laboratório controlado e integre auditoria de segurança em toda entrega.',
    highlights: [
      {
        label: 'Comandos de auditoria defensiva',
        detail:
          'Verificação de pacotes (npm audit), proteção de arquivos .env fora do Git, cabeçalhos HTTP na Vercel e checagem DNS.',
      },
      {
        label: 'Publicação segura na Play Store',
        detail:
          'Assinatura digital (.keystore) protegida em GitHub Secrets, build isolado na nuvem e checklist de privacidade e dados.',
      },
      {
        label: 'Painéis admin blindados',
        detail:
          'Controle de acesso com autenticação, regras fechadas no Firestore, SPF/DMARC contra falsificação de e-mail e 2FA nas contas.',
      },
    ],
  },
];

const TRUTH_ITEMS = [
  {
    title: 'Achar que precisa de PC caro te atrasa.',
    detail: 'Com Termux e ferramentas em nuvem, seu celular já vira um laboratório real.',
  },
  {
    title: 'Copiar código sem entender te deixa perdido.',
    detail: 'Não é falta de capacidade. É falta de um método organizado do zero ao ar.',
  },
  {
    title: 'Criar projeto e não saber vender te deixa estagnado.',
    detail: 'Quando tecnologia encontra marketing digital, cada projeto vira oportunidade real.',
  },
];

const DELIVERABLES = [
  {
    title: 'Passo a passo em vídeo direto na tela',
    detail: 'Aulas curtas, diretas ao ponto e fáceis de acompanhar pelo próprio celular enquanto pratica.',
  },
  {
    title: 'Projetos prontos para adaptar e publicar',
    detail: 'Estruturas reais de vitrines comerciais, landing pages e painéis administrativos prontas para customizar.',
  },
  {
    title: 'Laboratório ético em ambiente controlado',
    detail: 'Guias de cibersegurança defensiva e conscientização contra phishing para testes estritamente autorizados.',
  },
  {
    title: 'Roteiro comercial para captar clientes',
    detail: 'Modelos de posicionamento, oferta e abordagem no WhatsApp e Instagram para monetizar suas habilidades.',
  },
];

const PLANS = [
  {
    id: 'essencial',
    name: 'Acesso Essencial',
    kicker: 'Formação gravada · 12 meses de acesso',
    price: '97',
    installment: 'ou 12x de R$ 10,03 no cartão',
    summary:
      'Para quem quer dominar Termux, GitHub, Vercel, sites, apps e defesa cibernética no próprio ritmo.',
    features: [
      'Termux completo direto no celular',
      'GitHub, Vercel e domínio próprio gratuito',
      'Criação de sites, vitrines e painéis admin',
      'Guia prático de empacotamento para Play Store',
      'Módulo de Phishing Ético & Defesa (laboratório autorizado)',
      'Atualizações inclusas durante 12 meses',
    ],
    cta: 'Garantir Acesso Essencial',
    featured: false,
    checkoutUrl: ESSENCIAL_97_CHECKOUT_URL,
  },
  {
    id: 'mentoria',
    name: 'Mentoria Completa',
    kicker: 'Formação + acompanhamento direto · Recomendado',
    price: '297',
    installment: 'ou 12x de R$ 30,72 no cartão',
    summary:
      'Para quem quer acelerar resultados, estruturar entregas profissionais e aprender a vender projetos com suporte próximo.',
    features: [
      'Tudo o que está incluso no Acesso Essencial',
      'Acompanhamento direto para tirar dúvidas no WhatsApp',
      'Revisão prática do seu primeiro site ou painel publicado',
      'Playbook de marketing digital e prospecção de lojas locais',
      'Modelos de scripts de venda e entrega para clientes',
      'Bônus: Checklist de segurança e auditoria antes de publicar',
    ],
    cta: 'Entrar na Mentoria Completa',
    featured: true,
    checkoutUrl: MENTORIA_297_CHECKOUT_URL,
  },
];

const FAQ_ITEMS = [
  {
    question: 'Preciso ter computador ou notebook para acompanhar?',
    answer:
      'Não. Todo o caminho principal foi estruturado para rodar diretamente no celular usando Termux, GitHub e Vercel. Caso você tenha um computador no futuro, os mesmos conhecimentos funcionam igualmente nele.',
  },
  {
    question: 'Dá mesmo para desenvolver e publicar aplicativos na Play Store pelo celular?',
    answer:
      'Sim. Mostramos como estruturar projetos web responsivos em PWA e empacotá-los com ferramentas modernas (como Capacitor e pipelines em nuvem no GitHub Actions), preparando o pacote Android para testes e envio à Play Store seguindo as diretrizes oficiais do Google.',
  },
  {
    question: 'Como funciona o módulo de estudos de phishing para teste?',
    answer:
      'O módulo é 100% educativo e defensivo, realizado exclusivamente em ambiente controlado e autorizado. Você aprende a reconhecer a estrutura técnica de páginas falsas, analisar vulnerabilidades comuns e orientar clientes e equipes a se protegerem contra golpes.',
  },
  {
    question: 'É verdade que não preciso pagar hospedagem para colocar meus sites no ar?',
    answer:
      'Sim. Os planos gratuitos do GitHub e da Vercel permitem hospedar sites comerciais, vitrines e portfólios com certificado de segurança (HTTPS) e carregamento rápido sem mensalidade inicial.',
  },
  {
    question: 'Nunca programei antes. Vou conseguir acompanhar?',
    answer:
      'Com certeza. A ordem das trilhas foi desenhada do nível zero absoluto até a publicação e venda — explicando cada comando, pasta e botão sem jargão desnecessário.',
  },
  {
    question: 'Como funciona a parte de marketing digital e vendas?',
    answer:
      'Além de aprender a parte técnica, você aprende a transformar seus projetos em oferta comercial: posicionamento no Instagram, roteiros de vídeos curtos para gerar curiosidade e atendimento no WhatsApp para fechar clientes reais.',
  },
];

export function TechMentorshipPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [terminalTab, setTerminalTab] = useState<TerminalTab>('termux');
  const [activeProfileId, setActiveProfileId] = useState<string>(PROFILES[0].id);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const [leadName, setLeadName] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [leadGoal, setLeadGoal] = useState('Criar e vender sites');
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.title = 'Código Zero Mentoria — Sites, Apps e Tecnologia pelo Celular';
  }, []);

  const activeProfile = PROFILES.find((p) => p.id === activeProfileId) || PROFILES[0];
  const activeTerminal = TERMINAL_DEMOS[terminalTab];

  const handleOpenEnrollment = (planName: string) => {
    setSelectedPlan(planName);
    setLeadError(null);
    setLeadSubmitted(false);
  };

  const handleCloseEnrollment = () => {
    setSelectedPlan(null);
    setLeadError(null);
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = leadName.trim();
    const cleanContact = leadContact.trim();
    const digits = cleanContact.replace(/\D/g, '');
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);

    if (cleanName.length < 2) {
      setLeadError('Informe seu nome para continuar.');
      return;
    }
    if (!isEmail && digits.length < 10) {
      setLeadError('Informe um WhatsApp válido com DDD ou seu melhor e-mail.');
      return;
    }

    setLeadError(null);
    setLeadSubmitted(true);
  };

  const navLinks = [
    { href: '#metodo', label: 'O método' },
    { href: '#trilhas', label: 'Trilhas' },
    { href: '#pratica', label: 'Projetos' },
    { href: '#planos', label: 'Planos' },
    { href: '#duvidas', label: 'Dúvidas' },
  ];

  return (
    <div
      className="min-h-screen bg-[#12141A] text-[#F5F4F0] antialiased selection:bg-[#D8B45A]/30 selection:text-white"
      style={{ fontFamily: 'var(--font-mentoria-sans)' }}
    >
      {/* Top announcement strip */}
      <div className="bg-[#D8B45A] text-[#14151A] text-center px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase">
        Desenvolvimento mobile · Termux · GitHub · Segurança ética
      </div>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#282D38] bg-[#12141A]/95 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-16 md:h-[76px] flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="text-xl font-semibold tracking-wide text-[#F5F4F0] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-mentoria-display)' }}
          >
            CÓDIGO <span className="text-[#D8B45A]">ZERO</span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A3A8B5]"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#D8B45A] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#planos"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
            >
              Garantir vaga
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[4px] border border-[#2D323E] text-[#F5F4F0] hover:border-[#D8B45A] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Menu mobile"
            className="md:hidden border-t border-[#282D38] bg-[#161922] px-4 py-4 space-y-1"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-[#D1D5DB] hover:text-[#D8B45A] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#planos"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-semibold text-[#14151A] bg-[#D8B45A] rounded-[4px]"
            >
              Garantir vaga
              <ArrowRight className="w-4 h-4" />
            </a>
          </nav>
        )}
      </header>

      <main>
        {/* 1. Hero Section */}
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-[#242833] bg-[#0E1015]"
        >
          <div className="absolute inset-0">
            <ImageWithFallback
              src={HERO_IMAGE}
              alt="Smartphone sobre mesa escura iluminado em dourado para desenvolvimento mobile"
              className="w-full h-full object-cover object-right opacity-55"
              fallbackLabel="Desenvolvimento Mobile"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0E1015] via-[#0E1015]/92 to-[#0E1015]/40"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#12141A] via-transparent to-[#0E1015]/30"
              aria-hidden="true"
            />
          </div>

          <div className="relative max-w-[1160px] mx-auto px-4 sm:px-8 py-20 sm:py-28 lg:py-32">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-[13px] font-medium text-[#D8B45A] tracking-[0.06em] mb-5">
                Formação prática pelo celular
                <span className="mx-2 text-[#5A6070]" aria-hidden="true">
                  ·
                </span>
                Do zero à publicação real
              </p>

              <h1
                className="text-[clamp(2.4rem,5vw,4.1rem)] font-semibold leading-[1.06] tracking-tight text-white mb-6"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Crie sites, painéis e apps direto do{' '}
                <span className="text-[#D8B45A]">seu celular.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#C7CBD6] leading-relaxed max-w-[60ch] mb-9">
                Ninguém te conta que, sem computador caro e sem burocracia, dá para dominar o{' '}
                <strong className="text-white font-semibold">Termux</strong>, publicar projetos no{' '}
                <strong className="text-white font-semibold">GitHub e Vercel</strong>, preparar
                aplicativos até a <strong className="text-white font-semibold">Play Store</strong>,
                estudar segurança ética contra phishing e vender suas soluções com marketing digital.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#planos"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
                >
                  Quero aprender pelo celular
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#metodo"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-[#E5E7EB] border border-[#343A48] hover:border-[#D8B45A] hover:text-[#D8B45A] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
                >
                  Conhecer o método
                </a>
              </div>

              <p className="mt-8 text-xs text-[#9CA3AF]">
                100% online
                <span className="mx-2 text-[#4B5563]" aria-hidden="true">
                  ·
                </span>
                Aulas direto na tela do celular
                <span className="mx-2 text-[#4B5563]" aria-hidden="true">
                  ·
                </span>
                Conteúdo técnico e ético
              </p>
            </div>
          </div>
        </section>

        {/* 2. Pillars Strip */}
        <section className="border-b border-[#242833] bg-[#161922]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-[13px] font-medium text-[#D1D5DB]">
              <div className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4 text-[#D8B45A] shrink-0" />
                <span>Termux dominado na prática</span>
              </div>
              <div className="flex items-center gap-2.5">
                <GitBranch className="w-4 h-4 text-[#D8B45A] shrink-0" />
                <span>GitHub e Vercel sem custo inicial</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#D8B45A] shrink-0" />
                <span>Apps estruturados até a Play Store</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#D8B45A] shrink-0" />
                <span>Estudos éticos e defesa contra phishing</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. A Verdade Que Ninguém Te Conta */}
        <section className="py-20 sm:py-24 border-b border-[#242833] bg-[#12141A]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                A verdade que precisa ser dita
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-5"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Saber que existe não basta.{' '}
                <span className="text-[#D8B45A]">É preciso executar do jeito certo.</span>
              </h2>
              <p className="text-[15px] sm:text-base text-[#A3A8B5] leading-relaxed mb-8">
                A Código Zero nasceu para quem cansou de depender de terceiros ou de esperar o
                equipamento perfeito. Você aprende a construir projetos reais e transformar
                conhecimento técnico em resultado concreto.
              </p>
              <a
                href="#trilhas"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap"
              >
                Ver o passo a passo
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#282D38] border-t border-b border-[#282D38]">
              {TRUTH_ITEMS.map((item) => (
                <div key={item.title} className="flex items-start gap-4 py-6">
                  <div className="w-8 h-8 rounded-[4px] border border-[#3A3022] bg-[#1C1A16] flex items-center justify-center shrink-0 mt-0.5">
                    <X className="w-4 h-4 text-[#D8B45A]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-medium text-white mb-1">{item.title}</p>
                    <p className="text-sm text-[#A3A8B5] leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Método 4D da Execução Mobile */}
        <section id="metodo" className="py-20 sm:py-24 border-b border-[#242833] bg-[#161922]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                Método Código Zero 4D
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Quatro etapas. <span className="text-[#D8B45A]">Do terminal ao faturamento.</span>
              </h2>
              <p className="text-[15px] sm:text-base text-[#A3A8B5] leading-relaxed">
                Uma sequência profissional para sair do zero absoluto, colocar projetos reais no ar e
                monetizar suas entregas com segurança.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {METHOD_PILLARS.map((pillar) => {
                const Icon = pillar.Icon;
                return (
                  <article
                    key={pillar.number}
                    className="flex flex-col p-6 rounded-[6px] bg-[#1C202B] border border-[#2D323E] hover:border-[#D8B45A]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <span
                        className="text-2xl font-semibold text-[#D8B45A] tabular-nums"
                        style={{ fontFamily: 'var(--font-mentoria-display)' }}
                      >
                        {pillar.number}
                      </span>
                      <Icon className="w-5 h-5 text-[#9CA3AF]" />
                    </div>
                    <h3
                      className="text-xl font-semibold text-white mb-1.5"
                      style={{ fontFamily: 'var(--font-mentoria-display)' }}
                    >
                      {pillar.title}
                    </h3>
                    <p className="text-xs font-medium text-[#D8B45A] mb-3">{pillar.subtitle}</p>
                    <p className="text-sm text-[#A3A8B5] leading-relaxed">{pillar.description}</p>
                  </article>
                );
              })}
            </div>

            <p className="mt-10 text-center text-xs sm:text-sm text-[#9CA3AF]">
              Cada etapa termina com uma entrega prática funcionando no seu celular e publicada em
              link real.
            </p>
          </div>
        </section>

        {/* 5. Trilhas de Formação (8 módulos) */}
        <section id="trilhas" className="py-20 sm:py-24 border-b border-[#242833] bg-[#12141A]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                Grade completa em ordem prática
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Oito trilhas. <span className="text-[#D8B45A]">Um caminho sem atalhos furados.</span>
              </h2>
              <p className="text-[15px] sm:text-base text-[#A3A8B5] leading-relaxed">
                Organizadas da configuração do celular até publicação de apps, segurança defensiva e
                venda de projetos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TRACKS.map((track) => {
                const Icon = track.Icon;
                return (
                  <article
                    key={track.index}
                    className="p-6 rounded-[6px] bg-[#171A23] border border-[#282D38] hover:border-[#D8B45A]/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <Icon className="w-5 h-5 text-[#D8B45A]" />
                      <span className="text-xs text-[#6B7280] font-mono tabular-nums">
                        {track.index}
                      </span>
                    </div>
                    <h3
                      className="text-lg font-semibold text-white mb-2"
                      style={{ fontFamily: 'var(--font-mentoria-display)' }}
                    >
                      {track.title}
                    </h3>
                    <p className="text-sm text-[#A3A8B5] leading-relaxed">{track.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Na Prática: Terminal + Projetos Reais */}
        <section id="pratica" className="py-20 sm:py-24 border-b border-[#242833] bg-[#161922]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8 space-y-20">
            {/* Row A: Interactive Terminal Preview + Termux Photo */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                  Laboratório real no bolso
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                  style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
                >
                  Do comando no Termux ao{' '}
                  <span className="text-[#D8B45A]">site rodando em minutos.</span>
                </h2>
                <p className="text-sm sm:text-[15px] text-[#A3A8B5] leading-relaxed mb-6">
                  Selecione uma etapa abaixo para ver o fluxo exato que você vai dominar na prática,
                  direto na tela do celular.
                </p>

                {/* Interactive Segmented Control */}
                <div className="inline-flex items-center gap-1 p-1 bg-[#101218] border border-[#282D38] rounded-[4px] mb-4 self-start">
                  {(['termux', 'github', 'deploy'] as TerminalTab[]).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTerminalTab(tab)}
                      className={`px-4 py-2 text-xs font-semibold rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        terminalTab === tab
                          ? 'bg-[#D8B45A] text-[#14151A]'
                          : 'text-[#A3A8B5] hover:text-white'
                      }`}
                    >
                      {TERMINAL_DEMOS[tab].label}
                    </button>
                  ))}
                </div>

                <div className="rounded-[6px] bg-[#0D0F14] border border-[#282D38] p-5 overflow-x-auto">
                  <div className="font-mono text-xs sm:text-[13px] space-y-2 leading-relaxed">
                    {activeTerminal.lines.map((line, i) => (
                      <div
                        key={i}
                        className={line.muted ? 'text-[#8B93A7]' : 'text-[#F3F4F6]'}
                      >
                        {line.prompt && (
                          <span className="text-[#D8B45A] mr-2 select-none">{line.prompt}</span>
                        )}
                        <span>{line.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#9CA3AF]">{activeTerminal.caption}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium">
                  <a
                    href="/guia-termux-codigo-zero.pdf"
                    download="Guia-Termux-Codigo-Zero.pdf"
                    className="text-[#D8B45A] hover:text-[#E5C978] underline underline-offset-4 transition-colors"
                  >
                    PDF Termux & Sites
                  </a>
                  <a
                    href="/guia-app-playstore-codigo-zero.pdf"
                    download="Guia-Apps-PlayStore-Codigo-Zero.pdf"
                    className="text-[#D8B45A] hover:text-[#E5C978] underline underline-offset-4 transition-colors"
                  >
                    PDF Apps & Play Store
                  </a>
                  <a
                    href="/guia-termux"
                    className="text-[#A3A8B5] hover:text-white underline underline-offset-4 transition-colors"
                  >
                    Guia unificado + comandos (PT / ES)
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] rounded-[6px] overflow-hidden border border-[#282D38] bg-[#0E1015]">
                  <ImageWithFallback
                    src={TERMUX_LAB_IMAGE}
                    alt="Desenvolvedor utilizando terminal no smartphone em ambiente de estudo"
                    className="w-full h-full object-cover"
                    fallbackLabel="Ambiente Termux"
                  />
                </div>
              </div>
            </div>

            {/* Row B: Apps, Admin Panels & Ethical Security */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <div className="h-full min-h-[280px] rounded-[6px] overflow-hidden border border-[#282D38] bg-[#0E1015]">
                  <ImageWithFallback
                    src={APPS_SHOWCASE_IMAGE}
                    alt="Dois smartphones exibindo interfaces profissionais de aplicativos e painéis"
                    className="w-full h-full object-cover"
                    fallbackLabel="Aplicativos e Painéis"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                  Muito além de um site simples
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                  style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
                >
                  Painéis admin, apps e{' '}
                  <span className="text-[#D8B45A]">consciência de segurança.</span>
                </h2>
                <p className="text-sm sm:text-[15px] text-[#A3A8B5] leading-relaxed mb-6">
                  Você sai preparado tanto para atender clientes comerciais quanto para auditar os
                  próprios projetos em laboratório ético antes de colocá-los em produção.
                </p>

                <ul className="space-y-3.5 text-sm text-[#D1D5DB]">
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#D8B45A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Aplicativos prontos para Play Store:</strong>{' '}
                      estrutura PWA e empacotamento Android com checklists de publicação.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#D8B45A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Painéis administrativos reais:</strong> gestão
                      de pedidos, clientes, catálogos e planos com banco em nuvem.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#D8B45A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Estudo ético de phishing:</strong> simulação
                      defensiva em ambiente autorizado para identificar riscos e blindar projetos.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#D8B45A] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Marketing digital na prática:</strong> funil de
                      Instagram e automação para gerar leads e fechar vendas recorrentes.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Não importa de onde você parte */}
        <section className="py-20 sm:py-24 border-b border-[#242833] bg-[#12141A]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-12">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                Para quem é
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Não importa de onde você parte.{' '}
                <span className="text-[#D8B45A]">Escolha seu ponto de entrada.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {PROFILES.map((profile) => {
                const isActive = profile.id === activeProfileId;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => setActiveProfileId(profile.id)}
                    className={`text-left p-6 rounded-[6px] border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1C202B] border-[#D8B45A]'
                        : 'bg-[#171A23] border-[#282D38] hover:border-[#3E4554]'
                    }`}
                  >
                    <h3
                      className={`text-lg font-semibold mb-2 ${
                        isActive ? 'text-[#D8B45A]' : 'text-white'
                      }`}
                      style={{ fontFamily: 'var(--font-mentoria-display)' }}
                    >
                      {profile.title}
                    </h3>
                    <p className="text-sm text-[#A3A8B5] leading-relaxed">{profile.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="p-6 sm:p-7 rounded-[6px] bg-[#161922] border border-[#2D323E] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#252A36]">
                <div>
                  <p className="text-xs font-semibold text-[#D8B45A] mb-1">
                    Caminho recomendado para o seu perfil
                  </p>
                  <p className="text-sm sm:text-[15px] text-[#E5E7EB]">
                    {activeProfile.recommendation}
                  </p>
                </div>
                <a
                  href="#planos"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] whitespace-nowrap shrink-0 transition-colors"
                >
                  Ver planos
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {activeProfile.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-[4px] bg-[#12141A] border border-[#262B37]"
                  >
                    <div className="flex items-start gap-2.5 mb-1.5">
                      <Check className="w-4 h-4 text-[#D8B45A] shrink-0 mt-0.5" />
                      <h3
                        className="text-sm font-semibold text-white leading-snug"
                        style={{ fontFamily: 'var(--font-mentoria-display)' }}
                      >
                        {item.label}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#A3A8B5] leading-relaxed pl-6">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. O que você recebe (Deliverables) */}
        <section className="py-20 sm:py-24 border-b border-[#242833] bg-[#161922]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                Menos estudo no escuro
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Seu tempo não pode ser perdido com{' '}
                <span className="text-[#D8B45A]">teoria solta.</span>
              </h2>
              <p className="text-[15px] text-[#A3A8B5] leading-relaxed">
                Tudo foi enxugado para você executar rápido, publicar projetos reais e saber
                exatamente como oferecer cada solução para clientes e empresas.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {DELIVERABLES.map((item) => (
                <div
                  key={item.title}
                  className="p-6 rounded-[6px] bg-[#1C202B] border border-[#2D323E]"
                >
                  <Code2 className="w-5 h-5 text-[#D8B45A] mb-3" />
                  <h3
                    className="text-lg font-semibold text-white mb-2"
                    style={{ fontFamily: 'var(--font-mentoria-display)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#A3A8B5] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Planos */}
        <section id="planos" className="py-20 sm:py-24 border-b border-[#242833] bg-[#12141A]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                Investimento transparente
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold leading-[1.12] text-white mb-4"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Essencial ou Mentoria.{' '}
                <span className="text-[#D8B45A]">Escolha como quer começar.</span>
              </h2>
              <p className="text-[15px] text-[#A3A8B5] leading-relaxed">
                Acesso imediato após confirmação, garantia legal de 7 dias e suporte direto.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {PLANS.map((plan) => (
                <article
                  key={plan.id}
                  className={`flex flex-col p-8 rounded-[6px] border ${
                    plan.featured
                      ? 'bg-[#1C202B] border-[#D8B45A]'
                      : 'bg-[#171A23] border-[#282D38]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#D8B45A] mb-2">{plan.kicker}</p>
                  <h3
                    className="text-2xl font-semibold text-white mb-3"
                    style={{ fontFamily: 'var(--font-mentoria-display)' }}
                  >
                    {plan.name}
                  </h3>
                  <p className="text-sm text-[#A3A8B5] leading-relaxed mb-6">{plan.summary}</p>

                  <div className="pb-6 mb-6 border-b border-[#2D323E]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm text-[#9CA3AF]">R$</span>
                      <span
                        className="text-5xl font-semibold text-white tabular-nums"
                        style={{ fontFamily: 'var(--font-mentoria-display)' }}
                      >
                        {plan.price}
                      </span>
                      <span className="text-sm text-[#9CA3AF]">à vista</span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] mt-1.5 tabular-nums">{plan.installment}</p>
                  </div>

                  <ul className="space-y-3 text-sm text-[#D1D5DB] mb-8 flex-1">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#D8B45A] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.checkoutUrl ? (
                    <a
                      href={plan.checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-[4px] transition-colors whitespace-nowrap ${
                        plan.featured
                          ? 'bg-[#D8B45A] text-[#14151A] hover:bg-[#E5C978]'
                          : 'bg-transparent text-white border border-[#3B4252] hover:border-[#D8B45A] hover:text-[#D8B45A]'
                      }`}
                    >
                      {plan.cta}
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenEnrollment(plan.name)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                        plan.featured
                          ? 'bg-[#D8B45A] text-[#14151A] hover:bg-[#E5C978]'
                          : 'bg-transparent text-white border border-[#3B4252] hover:border-[#D8B45A] hover:text-[#D8B45A]'
                      }`}
                    >
                      {plan.cta}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Perguntas Frequentes */}
        <section id="duvidas" className="py-20 sm:py-24 border-b border-[#242833] bg-[#161922]">
          <div className="max-w-3xl mx-auto px-4 sm:px-8">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
                Perguntas frequentes
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold text-white"
                style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
              >
                Tire suas dúvidas <span className="text-[#D8B45A]">antes de começar.</span>
              </h2>
            </div>

            <div className="divide-y divide-[#282D38] border-t border-b border-[#282D38]">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaqIndex === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-base font-medium text-white group-hover:text-[#D8B45A] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#D8B45A] shrink-0 transition-transform duration-200 ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && (
                      <p className="pb-5 text-sm text-[#A3A8B5] leading-relaxed max-w-[68ch]">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. Final CTA */}
        <section className="py-20 sm:py-24 bg-[#12141A]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8 text-center">
            <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
              Seu próximo passo
            </p>
            <h2
              className="text-3xl sm:text-5xl font-semibold text-white max-w-2xl mx-auto mb-5 leading-[1.08]"
              style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
            >
              Seu celular já pode colocar seu próximo projeto{' '}
              <span className="text-[#D8B45A]">no ar hoje.</span>
            </h2>
            <p className="text-base text-[#A3A8B5] max-w-xl mx-auto mb-9 leading-relaxed">
              Escolha seu plano ou fale direto no WhatsApp para tirar qualquer dúvida sobre as
              trilhas, Termux, publicação de apps e laboratório ético.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={MENTORIA_297_CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap"
              >
                Quero começar agora
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={waUrl(
                  'Olá! Vi a página da Código Zero Mentoria e quero tirar dúvidas sobre o passo a passo pelo celular.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-medium text-[#E5E7EB] border border-[#343A48] hover:border-[#D8B45A] hover:text-[#D8B45A] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Falar no WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#242833] bg-[#0E1015]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#242833]">
            <div className="md:col-span-5">
              <p
                className="text-xl font-semibold text-white mb-2"
                style={{ fontFamily: 'var(--font-mentoria-display)' }}
              >
                CÓDIGO <span className="text-[#D8B45A]">ZERO</span>
              </p>
              <p className="text-sm text-[#9CA3AF] leading-relaxed max-w-sm">
                Formação prática em desenvolvimento mobile com Termux, GitHub, apps, marketing
                digital e estudos defensivos de cibersegurança em ambiente autorizado.
              </p>
            </div>
            <div className="md:col-span-3">
              <p className="text-xs font-semibold text-[#D8B45A] mb-3">Navegação</p>
              <ul className="space-y-2 text-sm text-[#A3A8B5]">
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/guia-termux" className="hover:text-white transition-colors">
                    Guia Termux (PDF)
                  </a>
                </li>
              </ul>
            </div>
            <div className="md:col-span-4">
              <p className="text-xs font-semibold text-[#D8B45A] mb-3">Contato e aviso ético</p>
              <p className="text-sm text-[#A3A8B5] mb-2">Instagram: {INSTAGRAM_HANDLE}</p>
              <p className="text-xs text-[#7D8596] leading-relaxed">
                Todo o conteúdo sobre phishing e testes de segurança tem finalidade estritamente
                educativa e defensiva, devendo ser aplicado apenas em ambientes próprios ou
                formalmente autorizados.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B7280]">
            <span>© {new Date().getFullYear()} Código Zero Mentoria. Todos os direitos reservados.</span>
            <span>Educação prática em tecnologia</span>
          </div>
        </div>
      </footer>

      {/* Enrollment / Lead Capture Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enrollment-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={handleCloseEnrollment}
        >
          <div
            className="w-full max-w-md rounded-[6px] bg-[#161922] border border-[#2D323E] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-semibold text-[#D8B45A] mb-1">Garantir vaga</p>
                <h2
                  id="enrollment-title"
                  className="text-2xl font-semibold text-white"
                  style={{ fontFamily: 'var(--font-mentoria-display)' }}
                >
                  {selectedPlan}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseEnrollment}
                aria-label="Fechar janela"
                className="p-1.5 text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {leadSubmitted ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[4px] bg-[#1C241E] border border-[#2F4A37] text-sm text-[#D1FAE5]">
                  Pré-inscrição registrada para <strong>{leadName.trim()}</strong>. Clique abaixo
                  para finalizar o acesso direto no WhatsApp.
                </div>
                <a
                  href={waUrl(
                    `Olá! Quero entrar no plano "${selectedPlan}" da Código Zero Mentoria.\nNome: ${leadName.trim()}\nContato: ${leadContact.trim()}\nObjetivo: ${leadGoal}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Finalizar no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCloseEnrollment}
                  className="w-full py-2.5 text-xs font-medium text-[#9CA3AF] hover:text-white cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="lead-name" className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                    Seu nome
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Como prefere ser chamado"
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-[#0E1015] border border-[#2D323E] rounded-[4px] focus:border-[#D8B45A] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lead-contact"
                    className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                  >
                    WhatsApp (com DDD) ou e-mail
                  </label>
                  <input
                    id="lead-contact"
                    type="text"
                    value={leadContact}
                    onChange={(e) => setLeadContact(e.target.value)}
                    placeholder="(21) 99999-9999 ou seu@email.com"
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-[#0E1015] border border-[#2D323E] rounded-[4px] focus:border-[#D8B45A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lead-goal" className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                    Qual seu principal objetivo hoje?
                  </label>
                  <select
                    id="lead-goal"
                    value={leadGoal}
                    onChange={(e) => setLeadGoal(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-[#0E1015] border border-[#2D323E] rounded-[4px] focus:border-[#D8B45A] focus:outline-none"
                  >
                    <option value="Criar e vender sites">Criar e vender sites</option>
                    <option value="Dominar Termux pelo celular">Dominar Termux pelo celular</option>
                    <option value="Criar apps e publicar na Play Store">
                      Criar apps e publicar na Play Store
                    </option>
                    <option value="Aprender segurança ética e testes">
                      Aprender segurança ética e testes
                    </option>
                    <option value="Marketing digital com tecnologia">
                      Marketing digital com tecnologia
                    </option>
                  </select>
                </div>

                {leadError && (
                  <p role="alert" className="text-xs text-[#F87171]">
                    {leadError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors cursor-pointer"
                >
                  Continuar inscrição
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-[11px] text-[#7D8596] text-center">
                  Sem cobrança automática aqui. Você confirma tudo direto com atendimento humano.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
