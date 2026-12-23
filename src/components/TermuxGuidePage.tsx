import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Terminal } from 'lucide-react';

interface GuideStep {
  num: string;
  title: string;
  description: string;
  command: string;
  group: 'Preparando o celular' | 'Criando e rodando o site' | 'Publicando no ar (GitHub + Vercel)';
}

const ALL_IN_ONE_CMD =
  'termux-setup-storage && pkg update -y && pkg upgrade -y && pkg install -y git nodejs-lts nano curl';

const STEPS: GuideStep[] = [
  {
    num: '01',
    group: 'Preparando o celular',
    title: 'Liberar acesso às pastas do celular',
    description:
      'Permite que o Termux leia e salve arquivos no Android. Toque em "Permitir" na janela que abrir.',
    command: 'termux-setup-storage',
  },
  {
    num: '02',
    group: 'Preparando o celular',
    title: 'Atualizar os pacotes do Termux',
    description:
      'Garante que os repositórios estejam atualizados antes de instalar Node.js e Git.',
    command: 'pkg update && pkg upgrade -y',
  },
  {
    num: '03',
    group: 'Preparando o celular',
    title: 'Instalar todas as ferramentas essenciais',
    description:
      'Instala Git (GitHub), Node.js LTS (React/Vite), Nano (editor) e Curl (testes/downloads).',
    command: 'pkg install -y git nodejs-lts nano curl',
  },
  {
    num: '04',
    group: 'Preparando o celular',
    title: 'Conferir se tudo foi instalado',
    description:
      'Se aparecerem os números de versão na tela, seu ambiente está pronto.',
    command: 'node -v && npm -v && git --version',
  },
  {
    num: '05',
    group: 'Criando e rodando o site',
    title: 'Criar o projeto React + Vite do zero',
    description:
      'Cria a pasta "meu-site" com toda a estrutura moderna pronta e instala as bibliotecas.',
    command: 'npm create vite@latest meu-site -- --template react\ncd meu-site\nnpm install',
  },
  {
    num: '06',
    group: 'Criando e rodando o site',
    title: 'Colocar o site para rodar no navegador',
    description:
      'Mantenha o Termux aberto, abra o Chrome e acesse http://localhost:5173. Use --host para abrir em outro celular no mesmo Wi-Fi.',
    command: 'npm run dev',
  },
  {
    num: '07',
    group: 'Criando e rodando o site',
    title: 'Editar textos ou cores direto no celular',
    description:
      'Abra o arquivo principal com Nano. Para salvar use CTRL+O e Enter; para sair use CTRL+X.',
    command: 'nano src/App.jsx',
  },
  {
    num: '08',
    group: 'Criando e rodando o site',
    title: 'Gerar a versão final de produção',
    description:
      'Valida o código e cria a pasta "dist" pronta para subir na internet.',
    command: 'npm run build',
  },
  {
    num: '09',
    group: 'Publicando no ar (GitHub + Vercel)',
    title: 'Configurar seu Git (apenas na primeira vez)',
    description:
      'Use seu nome e o mesmo e-mail da sua conta gratuita do GitHub.',
    command:
      'git config --global user.name "Seu Nome"\ngit config --global user.email "seuemail@gmail.com"',
  },
  {
    num: '10',
    group: 'Publicando no ar (GitHub + Vercel)',
    title: 'Enviar os arquivos para o GitHub',
    description:
      'Crie o repositório vazio em github.com, troque SEU-USUARIO pelo seu usuário e, quando pedir senha, cole seu Personal Access Token.',
    command:
      'git init\ngit add .\ngit commit -m "Primeiro site no ar"\ngit branch -M main\ngit remote add origin https://github.com/SEU-USUARIO/meu-site.git\ngit push -u origin main',
  },
  {
    num: '11',
    group: 'Publicando no ar (GitHub + Vercel)',
    title: 'Atualizar o site depois que já está no ar',
    description:
      'Depois de conectar o repositório em vercel.com (Add New > Project > Import > Deploy), sempre que mudar algo rode:',
    command: 'git add .\ngit commit -m "Atualizei o site"\ngit push',
  },
];

const GROUPS: GuideStep['group'][] = [
  'Preparando o celular',
  'Criando e rodando o site',
  'Publicando no ar (GitHub + Vercel)',
];

const PDF_LIBRARY_PT = [
  {
    group: 'Trilha 1 · Base e Projetos para Vender',
    items: [
      { title: 'Termux & Sites do Zero', file: '/guia-termux-codigo-zero.pdf', download: 'Guia-Termux-Codigo-Zero.pdf' },
      { title: 'Apps Android na Play Store', file: '/guia-app-playstore-codigo-zero.pdf', download: 'Guia-Apps-PlayStore-Codigo-Zero.pdf' },
      { title: 'Git & GitHub Profissional', file: '/guia-git-github-codigo-zero.pdf', download: 'Guia-Git-GitHub-Codigo-Zero.pdf' },
      { title: 'Loja WhatsApp + PWA', file: '/guia-loja-whatsapp-codigo-zero.pdf', download: 'Guia-Loja-WhatsApp-Codigo-Zero.pdf' },
      { title: 'Painel Admin + Firebase', file: '/guia-painel-admin-firebase-codigo-zero.pdf', download: 'Guia-Painel-Admin-Firebase-Codigo-Zero.pdf' },
    ],
  },
  {
    group: 'Trilha 2 · Domínio, SEO e Segurança Defensiva',
    items: [
      { title: 'Domínio, DNS & SEO Técnico', file: '/guia-dominio-seo-codigo-zero.pdf', download: 'Guia-Dominio-SEO-Codigo-Zero.pdf' },
      { title: 'Segurança Defensiva Web', file: '/guia-seguranca-defensiva-codigo-zero.pdf', download: 'Guia-Seguranca-Defensiva-Codigo-Zero.pdf' },
    ],
  },
];

const PDF_LIBRARY_ES = [
  {
    group: 'Ruta 1 · Base y Proyectos para Vender',
    items: [
      { title: 'Termux y Sitios desde Cero', file: '/guia-termux-codigo-zero-es.pdf', download: 'Guia-Termux-Codigo-Zero-ES.pdf' },
      { title: 'Apps Android en Play Store', file: '/guia-app-playstore-codigo-zero-es.pdf', download: 'Guia-Apps-PlayStore-Codigo-Zero-ES.pdf' },
      { title: 'Git & GitHub Profesional', file: '/guia-git-github-codigo-zero-es.pdf', download: 'Guia-Git-GitHub-Codigo-Zero-ES.pdf' },
      { title: 'Tienda WhatsApp + PWA', file: '/guia-loja-whatsapp-codigo-zero-es.pdf', download: 'Guia-Tienda-WhatsApp-Codigo-Zero-ES.pdf' },
      { title: 'Panel Admin + Firebase', file: '/guia-painel-admin-firebase-codigo-zero-es.pdf', download: 'Guia-Panel-Admin-Firebase-Codigo-Zero-ES.pdf' },
    ],
  },
  {
    group: 'Ruta 2 · Dominio, SEO y Seguridad Defensiva',
    items: [
      { title: 'Dominio, DNS & SEO Técnico', file: '/guia-dominio-seo-codigo-zero-es.pdf', download: 'Guia-Dominio-SEO-Codigo-Zero-ES.pdf' },
      { title: 'Seguridad Defensiva Web', file: '/guia-seguranca-defensiva-codigo-zero-es.pdf', download: 'Guia-Seguridad-Defensiva-Codigo-Zero-ES.pdf' },
    ],
  },
];

export function TermuxGuidePage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [pdfLang, setPdfLang] = useState<'pt' | 'es'>('pt');

  const activeLibrary = pdfLang === 'pt' ? PDF_LIBRARY_PT : PDF_LIBRARY_ES;
  const activeHeaderPdf = activeLibrary[0].items[0];

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.title = 'Guia Completo Termux do Zero — Código Zero Mentoria';
  }, []);

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const toggleStep = (num: string) => {
    setChecked((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div
      className="min-h-screen bg-[#12141A] text-[#F5F4F0] antialiased"
      style={{ fontFamily: 'var(--font-mentoria-sans)' }}
    >
      <header className="sticky top-0 z-30 border-b border-[#282D38] bg-[#12141A]/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="/mentoria"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A3A8B5] hover:text-[#D8B45A] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para mentoria
          </a>

          <a
            href={activeHeaderPdf.file}
            download={activeHeaderPdf.download}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {pdfLang === 'pt' ? 'Baixar PDF' : 'Descargar PDF'}
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-10">
          <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.08em] mb-3">
            Código Zero Mentoria · Biblioteca de PDFs
          </p>
          <h1
            className="text-3xl sm:text-5xl font-semibold text-white leading-[1.08] mb-4"
            style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
          >
            Guia Completo: <span className="text-[#D8B45A]">Termux do Zero</span>
          </h1>
          <p className="text-base text-[#A3A8B5] leading-relaxed max-w-2xl mb-6">
            Todos os comandos prontos para copiar com 1 toque, além da coleção completa de 7 PDFs
            passo a passo da mentoria Código Zero — disponível em Português e Español.
          </p>

          <div className="inline-flex items-center p-1 mb-5 rounded-[4px] bg-[#161922] border border-[#2D323E]">
            <button
              type="button"
              onClick={() => setPdfLang('pt')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                pdfLang === 'pt'
                  ? 'bg-[#D8B45A] text-[#14151A]'
                  : 'text-[#A3A8B5] hover:text-white'
              }`}
            >
              Português (7 PDFs)
            </button>
            <button
              type="button"
              onClick={() => setPdfLang('es')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                pdfLang === 'es'
                  ? 'bg-[#D8B45A] text-[#14151A]'
                  : 'text-[#A3A8B5] hover:text-white'
              }`}
            >
              Español (7 PDFs)
            </button>
          </div>

          <div className="space-y-4 mb-6">
            {activeLibrary.map((section) => (
              <div key={section.group}>
                <p className="text-xs font-semibold text-[#A3A8B5] mb-2">{section.group}</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {section.items.map((pdf) => (
                    <a
                      key={pdf.file}
                      href={pdf.file}
                      download={pdf.download}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#E5E7EB] bg-[#161922] border border-[#2D323E] hover:border-[#D8B45A] hover:text-[#D8B45A] rounded-[4px] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D8B45A]" />
                      {pdf.title}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <span className="text-xs text-[#9CA3AF] tabular-nums">
            {completedCount} de {STEPS.length} etapas concluídas
          </span>
        </div>

        {/* Warning */}
        <div className="mb-8 p-5 rounded-[6px] bg-[#211C13] border border-[#D8B45A]/50">
          <p className="text-xs font-semibold text-[#D8B45A] mb-1">
            Aviso importante antes de começar
          </p>
          <p className="text-sm text-[#E5E7EB] leading-relaxed">
            Baixe o Termux pelo <strong>F-Droid</strong> ou GitHub oficial — não use a versão
            antiga da Play Store, porque ela dá erro ao atualizar os pacotes.
          </p>
        </div>

        {/* All in one shortcut */}
        <section className="mb-12 p-6 rounded-[6px] bg-[#161922] border border-[#2D323E]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#D8B45A]" />
              <h2
                className="text-lg font-semibold text-white"
                style={{ fontFamily: 'var(--font-mentoria-display)' }}
              >
                Atalho: instalar tudo de uma vez
              </h2>
            </div>
            <button
              type="button"
              onClick={() => copyCommand('all', ALL_IN_ONE_CMD)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedId === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'all' ? 'Copiado!' : 'Copiar comando'}
            </button>
          </div>
          <pre className="p-4 rounded-[4px] bg-[#0D0F14] border border-[#282D38] text-xs font-mono text-[#F3F4F6] overflow-x-auto leading-relaxed">
            <code>{ALL_IN_ONE_CMD}</code>
          </pre>
        </section>

        {/* Grouped steps */}
        <div className="space-y-12">
          {GROUPS.map((group) => (
            <section key={group}>
              <h2
                className="text-2xl font-semibold text-white mb-5 pb-3 border-b border-[#282D38]"
                style={{ fontFamily: 'var(--font-mentoria-display)' }}
              >
                {group}
              </h2>

              <div className="space-y-4">
                {STEPS.filter((s) => s.group === group).map((step) => {
                  const isDone = Boolean(checked[step.num]);
                  return (
                    <article
                      key={step.num}
                      className={`p-5 rounded-[6px] border transition-colors ${
                        isDone
                          ? 'bg-[#171F1A] border-[#355A42]'
                          : 'bg-[#161922] border-[#2D323E]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <button
                          type="button"
                          onClick={() => toggleStep(step.num)}
                          className="flex items-start gap-3 text-left cursor-pointer"
                        >
                          <span
                            className={`mt-0.5 w-6 h-6 rounded-[3px] flex items-center justify-center shrink-0 text-xs font-semibold tabular-nums border ${
                              isDone
                                ? 'bg-[#22C55E] border-[#22C55E] text-[#052310]'
                                : 'bg-[#0D0F14] border-[#D8B45A]/70 text-[#D8B45A]'
                            }`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5" /> : step.num}
                          </span>
                          <div>
                            <h3
                              className="text-lg font-semibold text-white leading-snug"
                              style={{ fontFamily: 'var(--font-mentoria-display)' }}
                            >
                              {step.title}
                            </h3>
                            <p className="text-sm text-[#A3A8B5] leading-relaxed mt-1">
                              {step.description}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => copyCommand(step.num, step.command)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E5E7EB] border border-[#343A48] hover:border-[#D8B45A] hover:text-[#D8B45A] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {copiedId === step.num ? (
                            <Check className="w-3.5 h-3.5 text-[#D8B45A]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedId === step.num ? 'Copiado' : 'Copiar'}
                        </button>
                      </div>

                      <pre className="p-4 rounded-[4px] bg-[#0D0F14] border border-[#282D38] text-xs sm:text-[13px] font-mono text-[#F3F4F6] overflow-x-auto leading-relaxed">
                        <code>{step.command}</code>
                      </pre>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
