import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, FileText, Terminal } from 'lucide-react';

type GuideLang = 'pt' | 'es';

interface GuideStep {
  num: string;
  groupIndex: number;
  title: string;
  description: string;
  command: string;
}

interface PdfCollectionGroup {
  group: string;
  items: { title: string; file: string; download: string }[];
}

interface GuideCopy {
  docTitle: string;
  backLabel: string;
  headerDownloadLabel: string;
  eyebrow: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  unifiedBadge: string;
  unifiedTitle: string;
  unifiedSubtitle: string;
  unifiedDownloadLabel: string;
  unifiedFile: string;
  unifiedDownloadName: string;
  libraryHeading: string;
  stepsCompleted: (done: number, total: number) => string;
  warningTitle: string;
  warningTextBefore: string;
  warningTextStrong: string;
  warningTextAfter: string;
  shortcutTitle: string;
  copyLabel: string;
  copiedLabel: string;
  copiedShortLabel: string;
  groups: string[];
  steps: GuideStep[];
  pdfLibrary: PdfCollectionGroup[];
}

const ALL_IN_ONE_CMD =
  'termux-setup-storage && pkg update -y && pkg upgrade -y && pkg install -y git nodejs-lts nano curl';

const GUIDE_CONTENT: Record<GuideLang, GuideCopy> = {
  pt: {
    docTitle: 'Guia Completo: Termux & Apps na Play Store — Código Zero Mentoria',
    backLabel: 'Voltar para mentoria',
    headerDownloadLabel: 'Baixar PDF Completo',
    eyebrow: 'Código Zero Mentoria · Guia Unificado PT / ES',
    heroTitleStart: 'Guia Completo: ',
    heroTitleHighlight: 'Termux + Apps',
    heroSubtitle:
      'Os dois guias reunidos em um só lugar: crie e publique sites pelo celular com Termux e empacote aplicativos Android até a Play Store — em Português ou Espanhol.',
    unifiedBadge: 'PDF Unificado · 8 páginas (Termux + Play Store)',
    unifiedTitle: 'Termux, Sites & Apps na Play Store em 1 PDF',
    unifiedSubtitle:
      'Inclui todo o passo a passo de configuração do Termux, criação de sites React/Vite, GitHub/Vercel, build na nuvem (.apk/.aab) e checklist da Play Store.',
    unifiedDownloadLabel: 'Baixar PDF Unificado (PT)',
    unifiedFile: '/guia-completo-termux-e-apps-codigo-zero.pdf',
    unifiedDownloadName: 'Guia-Completo-Termux-e-Apps-Codigo-Zero.pdf',
    libraryHeading: 'PDFs individuais dos 2 guias',
    stepsCompleted: (done, total) => `${done} de ${total} etapas concluídas`,
    warningTitle: 'Aviso importante antes de começar',
    warningTextBefore: 'Baixe o Termux pelo ',
    warningTextStrong: 'F-Droid ou GitHub oficial',
    warningTextAfter:
      ' — não use a versão antiga da Play Store, porque ela dá erro ao atualizar os pacotes.',
    shortcutTitle: 'Atalho: instalar tudo de uma vez',
    copyLabel: 'Copiar comando',
    copiedLabel: 'Copiado!',
    copiedShortLabel: 'Copiado',
    groups: [
      'Preparando o celular',
      'Criando e rodando o site',
      'Publicando no ar (GitHub + Vercel)',
      'Apps Android & Play Store (Capacitor + Nuvem)',
    ],
    steps: [
      {
        num: '01',
        groupIndex: 0,
        title: 'Liberar acesso às pastas do celular',
        description:
          'Permite que o Termux leia e salve arquivos no Android. Toque em "Permitir" na janela que abrir.',
        command: 'termux-setup-storage',
      },
      {
        num: '02',
        groupIndex: 0,
        title: 'Atualizar os pacotes do Termux',
        description:
          'Garante que os repositórios estejam atualizados antes de instalar Node.js e Git.',
        command: 'pkg update && pkg upgrade -y',
      },
      {
        num: '03',
        groupIndex: 0,
        title: 'Instalar todas as ferramentas essenciais',
        description:
          'Instala Git (GitHub), Node.js LTS (React/Vite), Nano (editor) e Curl (testes/downloads).',
        command: 'pkg install -y git nodejs-lts nano curl',
      },
      {
        num: '04',
        groupIndex: 0,
        title: 'Conferir se tudo foi instalado',
        description:
          'Se aparecerem os números de versão na tela, seu ambiente está pronto.',
        command: 'node -v && npm -v && git --version',
      },
      {
        num: '05',
        groupIndex: 1,
        title: 'Criar o projeto React + Vite do zero',
        description:
          'Cria a pasta "meu-site" com toda a estrutura moderna pronta e instala as bibliotecas.',
        command: 'npm create vite@latest meu-site -- --template react\ncd meu-site\nnpm install',
      },
      {
        num: '06',
        groupIndex: 1,
        title: 'Colocar o site para rodar no navegador',
        description:
          'Mantenha o Termux aberto, abra o Chrome e acesse http://localhost:5173. Use --host para abrir em outro celular no mesmo Wi-Fi.',
        command: 'npm run dev',
      },
      {
        num: '07',
        groupIndex: 1,
        title: 'Editar textos ou cores direto no celular',
        description:
          'Abra o arquivo principal com Nano. Para salvar use CTRL+O e Enter; para sair use CTRL+X.',
        command: 'nano src/App.jsx',
      },
      {
        num: '08',
        groupIndex: 1,
        title: 'Gerar a versão final de produção',
        description:
          'Valida o código e cria a pasta "dist" pronta para subir na internet ou virar aplicativo.',
        command: 'npm run build',
      },
      {
        num: '09',
        groupIndex: 2,
        title: 'Configurar seu Git (apenas na primeira vez)',
        description:
          'Use seu nome e o mesmo e-mail da sua conta gratuita do GitHub.',
        command:
          'git config --global user.name "Seu Nome"\ngit config --global user.email "seuemail@gmail.com"',
      },
      {
        num: '10',
        groupIndex: 2,
        title: 'Enviar os arquivos para o GitHub',
        description:
          'Crie o repositório vazio em github.com, troque SEU-USUARIO e, quando pedir senha, cole seu Personal Access Token.',
        command:
          'git init\ngit add .\ngit commit -m "Primeiro site no ar"\ngit branch -M main\ngit remote add origin https://github.com/SEU-USUARIO/meu-site.git\ngit push -u origin main',
      },
      {
        num: '11',
        groupIndex: 2,
        title: 'Atualizar o site depois que já está no ar',
        description:
          'Depois de conectar o repositório em vercel.com (Add New > Project > Import > Deploy), sempre que mudar algo rode:',
        command: 'git add .\ngit commit -m "Atualizei o site"\ngit push',
      },
      {
        num: '12',
        groupIndex: 3,
        title: 'Instalar o Capacitor para virar app Android',
        description:
          'Dentro da pasta do seu projeto no Termux, instale as bibliotecas que transformam o site em aplicativo Android nativo.',
        command: 'npm install @capacitor/core @capacitor/android\nnpm install -D @capacitor/cli',
      },
      {
        num: '13',
        groupIndex: 3,
        title: 'Configurar nome e pacote único (appId)',
        description:
          'Troque "Meu App" e "com.seuprojeto.app" pelo nome e ID definitivo do aplicativo (não pode mudar depois de publicar na Play Store).',
        command: 'npx cap init "Meu App" "com.seuprojeto.app" --web-dir dist\nnpm run build',
      },
      {
        num: '14',
        groupIndex: 3,
        title: 'Gerar a pasta Android nativa do app',
        description:
          'Cria toda a estrutura Android (Gradle, AndroidManifest e ícones) pronta para compilar APK ou AAB.',
        command: 'npx cap add android\nnpx cap sync android',
      },
      {
        num: '15',
        groupIndex: 3,
        title: 'Criar robô do GitHub Actions para compilar na nuvem',
        description:
          'Gere a pasta de workflow e cole o script oficial (veja os detalhes completos no PDF unificado, página 6) para gerar o APK grátis sem PC.',
        command: 'mkdir -p .github/workflows\nnano .github/workflows/android.yml',
      },
      {
        num: '16',
        groupIndex: 3,
        title: 'Gerar chave de assinatura (.keystore) para Play Store',
        description:
          'A Play Store exige arquivo .aab assinado com sua chave exclusiva. Guarde o arquivo e a senha para sempre.',
        command:
          'keytool -genkey -v -keystore release.keystore -alias minha-chave -keyalg RSA -keysize 2048 -validity 10000\nbase64 -w 0 release.keystore > keystore.txt && cat keystore.txt',
      },
    ],
    pdfLibrary: [
      {
        group: 'Baixar separadamente',
        items: [
          { title: 'Termux & Sites do Zero', file: '/guia-termux-codigo-zero.pdf', download: 'Guia-Termux-Codigo-Zero.pdf' },
          { title: 'Apps Android na Play Store', file: '/guia-app-playstore-codigo-zero.pdf', download: 'Guia-Apps-PlayStore-Codigo-Zero.pdf' },
        ],
      },
    ],
  },
  es: {
    docTitle: 'Guía Completa: Termux & Apps en Play Store — Código Zero Mentoría',
    backLabel: 'Volver a mentoría',
    headerDownloadLabel: 'Descargar PDF Completo',
    eyebrow: 'Código Zero Mentoría · Guía Unificada PT / ES',
    heroTitleStart: 'Guía Completa: ',
    heroTitleHighlight: 'Termux + Apps',
    heroSubtitle:
      'Las dos guías reunidas en un solo lugar: crea y publica sitios web desde tu celular con Termux y empaqueta aplicaciones Android hasta Play Store — en Portugués o Español.',
    unifiedBadge: 'PDF Unificado · 8 páginas (Termux + Play Store)',
    unifiedTitle: 'Termux, Sitios & Apps en Play Store en 1 PDF',
    unifiedSubtitle:
      'Incluye todo el paso a paso de configuración de Termux, creación de sitios React/Vite, GitHub/Vercel, build en la nube (.apk/.aab) y checklist de Play Store.',
    unifiedDownloadLabel: 'Descargar PDF Unificado (ES)',
    unifiedFile: '/guia-completo-termux-e-apps-codigo-zero-es.pdf',
    unifiedDownloadName: 'Guia-Completa-Termux-y-Apps-Codigo-Zero-ES.pdf',
    libraryHeading: 'PDFs individuales de las 2 guías',
    stepsCompleted: (done, total) => `${done} de ${total} pasos completados`,
    warningTitle: 'Aviso importante antes de empezar',
    warningTextBefore: 'Descarga Termux desde ',
    warningTextStrong: 'F-Droid o el GitHub oficial',
    warningTextAfter:
      ' — no uses la versión antigua de Play Store porque falla al actualizar los paquetes.',
    shortcutTitle: 'Atajo: instalar todo de una vez',
    copyLabel: 'Copiar comando',
    copiedLabel: '¡Copiado!',
    copiedShortLabel: 'Copiado',
    groups: [
      'Preparando tu celular',
      'Creando y ejecutando el sitio',
      'Publicando en línea (GitHub + Vercel)',
      'Apps Android & Play Store (Capacitor + Nube)',
    ],
    steps: [
      {
        num: '01',
        groupIndex: 0,
        title: 'Permitir acceso a las carpetas del celular',
        description:
          'Autoriza a Termux a leer y guardar archivos en Android. Pulsa "Permitir" en la ventana que se abra.',
        command: 'termux-setup-storage',
      },
      {
        num: '02',
        groupIndex: 0,
        title: 'Actualizar todos los paquetes de Termux',
        description:
          'Garantiza repositorios actualizados antes de instalar Node.js y Git.',
        command: 'pkg update && pkg upgrade -y',
      },
      {
        num: '03',
        groupIndex: 0,
        title: 'Instalar todas las herramientas esenciales',
        description:
          'Instala Git (GitHub), Node.js LTS (React/Vite), Nano (editor) y Curl (pruebas/descargas).',
        command: 'pkg install -y git nodejs-lts nano curl',
      },
      {
        num: '04',
        groupIndex: 0,
        title: 'Comprobar que todo quedó instalado',
        description:
          'Si aparecen los números de versión en pantalla, tu entorno ya está listo.',
        command: 'node -v && npm -v && git --version',
      },
      {
        num: '05',
        groupIndex: 1,
        title: 'Crear el proyecto React + Vite desde cero',
        description:
          'Crea la carpeta "mi-sitio" con toda la estructura moderna lista e instala las librerías.',
        command: 'npm create vite@latest mi-sitio -- --template react\ncd mi-sitio\nnpm install',
      },
      {
        num: '06',
        groupIndex: 1,
        title: 'Poner el sitio en marcha en el navegador',
        description:
          'Deja Termux abierto, abre Chrome y entra en http://localhost:5173. Usa --host para probar en otro teléfono en el mismo Wi-Fi.',
        command: 'npm run dev',
      },
      {
        num: '07',
        groupIndex: 1,
        title: 'Editar textos o colores directo desde el celular',
        description:
          'Abre el archivo principal con Nano. Para guardar usa CTRL+O y Enter; para salir usa CTRL+X.',
        command: 'nano src/App.jsx',
      },
      {
        num: '08',
        groupIndex: 1,
        title: 'Generar la versión final de producción',
        description:
          'Valida todo el código y crea la carpeta "dist" lista para subir a internet o convertir en aplicación.',
        command: 'npm run build',
      },
      {
        num: '09',
        groupIndex: 2,
        title: 'Configurar tu Git (solo la primera vez)',
        description:
          'Usa tu nombre y el mismo correo de tu cuenta gratuita de GitHub.',
        command:
          'git config --global user.name "Tu Nombre"\ngit config --global user.email "tucorreo@gmail.com"',
      },
      {
        num: '10',
        groupIndex: 2,
        title: 'Enviar los archivos a GitHub',
        description:
          'Crea el repositorio vacío en github.com, cambia TU-USUARIO y, cuando pida contraseña, pega tu Personal Access Token.',
        command:
          'git init\ngit add .\ngit commit -m "Primer sitio publicado"\ngit branch -M main\ngit remote add origin https://github.com/TU-USUARIO/mi-sitio.git\ngit push -u origin main',
      },
      {
        num: '11',
        groupIndex: 2,
        title: 'Actualizar tu sitio ya publicado',
        description:
          'Después de conectar el repositorio en vercel.com (Add New > Project > Import > Deploy), cada vez que cambies algo ejecuta:',
        command: 'git add .\ngit commit -m "Actualicé el sitio"\ngit push',
      },
      {
        num: '12',
        groupIndex: 3,
        title: 'Instalar Capacitor para convertirlo en app Android',
        description:
          'Dentro de la carpeta de tu proyecto en Termux, instala las librerías que empaquetan el sitio como app Android nativa.',
        command: 'npm install @capacitor/core @capacitor/android\nnpm install -D @capacitor/cli',
      },
      {
        num: '13',
        groupIndex: 3,
        title: 'Configurar nombre e identificador único (appId)',
        description:
          'Cambia "Mi App" y "com.tuproyecto.app" por tu nombre e ID definitivo (no se puede cambiar tras subir a Play Store).',
        command: 'npx cap init "Mi App" "com.tuproyecto.app" --web-dir dist\nnpm run build',
      },
      {
        num: '14',
        groupIndex: 3,
        title: 'Generar la carpeta nativa Android del aplicativo',
        description:
          'Crea toda la estructura oficial Android (Gradle, AndroidManifest e íconos) lista para compilar APK o AAB.',
        command: 'npx cap add android\nnpx cap sync android',
      },
      {
        num: '15',
        groupIndex: 3,
        title: 'Crear flujo de GitHub Actions para compilar en la nube',
        description:
          'Crea la carpeta de workflow y pega el script oficial (tienes el bloque completo en el PDF unificado, página 6) para generar el APK gratis sin PC.',
        command: 'mkdir -p .github/workflows\nnano .github/workflows/android.yml',
      },
      {
        num: '16',
        groupIndex: 3,
        title: 'Generar llave de firma (.keystore) para Play Store',
        description:
          'Google Play exige un archivo .aab firmado con tu llave exclusiva. Guarda el archivo y su contraseña para siempre.',
        command:
          'keytool -genkey -v -keystore release.keystore -alias mi-llave -keyalg RSA -keysize 2048 -validity 10000\nbase64 -w 0 release.keystore > keystore.txt && cat keystore.txt',
      },
    ],
    pdfLibrary: [
      {
        group: 'Descargar por separado',
        items: [
          { title: 'Termux y Sitios desde Cero', file: '/guia-termux-codigo-zero-es.pdf', download: 'Guia-Termux-Codigo-Zero-ES.pdf' },
          { title: 'Apps Android en Play Store', file: '/guia-app-playstore-codigo-zero-es.pdf', download: 'Guia-Apps-PlayStore-Codigo-Zero-ES.pdf' },
        ],
      },
    ],
  },
};

export function TermuxGuidePage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [lang, setLang] = useState<GuideLang>('pt');

  const content = GUIDE_CONTENT[lang];

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.title = content.docTitle;
  }, [content.docTitle]);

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
            {content.backLabel}
          </a>

          <a
            href={content.unifiedFile}
            download={content.unifiedDownloadName}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {content.headerDownloadLabel}
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-10">
          {/* Top language switcher right at the start of the page */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.06em]">
              {content.eyebrow}
            </p>

            <div
              role="group"
              aria-label="Idioma do guia e dos PDFs"
              className="inline-flex items-center p-1 rounded-[4px] bg-[#161922] border border-[#2D323E]"
            >
              <button
                type="button"
                onClick={() => setLang('pt')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'pt'
                    ? 'bg-[#D8B45A] text-[#14151A]'
                    : 'text-[#A3A8B5] hover:text-white'
                }`}
              >
                Português
              </button>
              <button
                type="button"
                onClick={() => setLang('es')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'es'
                    ? 'bg-[#D8B45A] text-[#14151A]'
                    : 'text-[#A3A8B5] hover:text-white'
                }`}
              >
                Español
              </button>
            </div>
          </div>

          <h1
            className="text-3xl sm:text-5xl font-semibold text-white leading-[1.08] mb-4"
            style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
          >
            {content.heroTitleStart}
            <span className="text-[#D8B45A]">{content.heroTitleHighlight}</span>
          </h1>
          <p className="text-base text-[#A3A8B5] leading-relaxed max-w-2xl mb-7">
            {content.heroSubtitle}
          </p>

          {/* Featured Unified PDF Card (Termux + Apps Play Store in 1 file) */}
          <section className="mb-7 p-5 sm:p-6 rounded-[6px] bg-[#161922] border border-[#D8B45A]/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <p className="text-xs font-semibold text-[#D8B45A] mb-1.5">
                  {content.unifiedBadge}
                </p>
                <h2
                  className="text-xl sm:text-2xl font-semibold text-white mb-1.5"
                  style={{ fontFamily: 'var(--font-mentoria-display)' }}
                >
                  {content.unifiedTitle}
                </h2>
                <p className="text-sm text-[#A3A8B5] leading-relaxed max-w-xl">
                  {content.unifiedSubtitle}
                </p>
              </div>
              <a
                href={content.unifiedFile}
                download={content.unifiedDownloadName}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" />
                {content.unifiedDownloadLabel}
              </a>
            </div>
          </section>

          {/* Complete 7-PDF individual collection */}
          <div className="space-y-4 mb-6">
            <p className="text-xs font-semibold text-[#D1D5DB]">{content.libraryHeading}</p>
            {content.pdfLibrary.map((section) => (
              <div key={section.group}>
                <p className="text-xs text-[#9CA3AF] mb-2">{section.group}</p>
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
            {content.stepsCompleted(completedCount, content.steps.length)}
          </span>
        </div>

        {/* Warning */}
        <div className="mb-8 p-5 rounded-[6px] bg-[#211C13] border border-[#D8B45A]/50">
          <p className="text-xs font-semibold text-[#D8B45A] mb-1">{content.warningTitle}</p>
          <p className="text-sm text-[#E5E7EB] leading-relaxed">
            {content.warningTextBefore}
            <strong>{content.warningTextStrong}</strong>
            {content.warningTextAfter}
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
                {content.shortcutTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => copyCommand('all', ALL_IN_ONE_CMD)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[4px] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedId === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'all' ? content.copiedLabel : content.copyLabel}
            </button>
          </div>
          <pre className="p-4 rounded-[4px] bg-[#0D0F14] border border-[#282D38] text-xs font-mono text-[#F3F4F6] overflow-x-auto leading-relaxed">
            <code>{ALL_IN_ONE_CMD}</code>
          </pre>
        </section>

        {/* Grouped steps */}
        <div className="space-y-12">
          {content.groups.map((groupTitle, groupIdx) => (
            <section key={groupTitle}>
              <h2
                className="text-2xl font-semibold text-white mb-5 pb-3 border-b border-[#282D38]"
                style={{ fontFamily: 'var(--font-mentoria-display)' }}
              >
                {groupTitle}
              </h2>

              <div className="space-y-4">
                {content.steps
                  .filter((s) => s.groupIndex === groupIdx)
                  .map((step) => {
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
                            {copiedId === step.num
                              ? content.copiedShortLabel
                              : content.copyLabel.split(' ')[0]}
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
