import { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';

interface MiranteFooterProps {
  onSelectCategory?: (category: 'Todas' | 'Masculina' | 'Feminina') => void;
  onSelectPoloPreta?: () => void;
}

const INFO_TOPICS: Record<string, { title: string; body: string }> = {
  Empresa: {
    title: 'Sobre a Mirante',
    body: 'Com mais de 700 mil clientes atendidos em todo o Brasil, a Mirante é referência nacional em camisas Polo Piquet Fio 30.1, básicos premium e fardamentos corporativos direto de fábrica.',
  },
  Depoimentos: {
    title: 'Avaliação 5,0 de Clientes',
    body: 'Mais de 4.248 avaliações verificadas com média 5,0 estrelas e selo máximo RA 1000 no ReclameAQUI.',
  },
  Blog: {
    title: 'Blog Mirante',
    body: 'Confira dicas de cuidados com malha Piquet 50% Algodão / 50% Poliéster, combinações de uniformes e novidades da coleção Natal Mirante.',
  },
  Contato: {
    title: 'Atendimento Mirante',
    body: 'Atendimento personalizado de segunda a sábado para pedidos no varejo e atacado a partir de 10 peças. Utilize o cupom NATALMIRANTE para garantir 10% OFF.',
  },
  'Como Comprar': {
    title: 'Como Comprar na Mirante',
    body: 'Escolha os modelos no catálogo, selecione as quantidades por tamanho (P ao XGG) e finalize no carrinho. A partir de 10 peças combinadas você libera automaticamente o preço de atacado.',
  },
  'Comprando na Mirante': {
    title: 'Compra 100% Segura',
    body: 'Ambiente criptografado com Certificado SSL e compra protegida. Frete grátis para pedidos a partir de R$ 250,00 em todo o site.',
  },
  'Formas de Pagamento': {
    title: 'Formas de Pagamento',
    body: 'Aceitamos Pix com desconto especial, cartões de crédito Visa, Mastercard, American Express, Elo e Hipercard em até 5x sem juros, Boleto Bancário e Pagaleve Pix parcelado.',
  },
  'Frete e Entrega': {
    title: 'Frete e Entrega',
    body: 'Envio rápido para todo o Brasil com código de rastreio por e-mail. Frete grátis garantido em compras acima de R$ 250,00.',
  },
  'Mensagens do sistema': {
    title: 'Notificações de Pedido',
    body: 'Todas as etapas do seu pedido, faturamento e código de rastreamento são enviadas automaticamente após a confirmação.',
  },
  'Meu Cadastro': {
    title: 'Cadastro de Cliente & Atacado',
    body: 'Pessoas físicas e empresas (CNPJ) compram com as mesmas condições especiais progressivas para 10+, 30+, 50+ e 100+ peças.',
  },
  Personalização: {
    title: 'Personalização de Uniformes',
    body: 'Nossas polos Piquet têm gramatura encorpada (195g/m²) e estabilidade térmica ideais para bordado empresarial ou estampa em silk.',
  },
  'Quero montar o meu kit': {
    title: 'Monte Seu Kit Atacado',
    body: 'Misture livremente modelos masculinos, femininos, cores e tamanhos P, M, G, GG e XGG até completar 10 peças ou mais no carrinho.',
  },
  'Serviços e Promoções': {
    title: 'Promoções Natal Mirante',
    body: 'Aproveite até 61% OFF direto nos modelos selecionados e aplique o cupom NATALMIRANTE para ganhar 10% OFF extra.',
  },
  'Trocas e Devoluções': {
    title: 'Troca Fácil Garantida',
    body: 'Você tem 7 dias corridos a partir do recebimento para solicitar troca gratuita ou devolução sem burocracia.',
  },
};

export function MiranteFooter({ onSelectCategory, onSelectPoloPreta }: MiranteFooterProps) {
  const [activeInfo, setActiveInfo] = useState<{ title: string; body: string } | null>(null);

  const openInfoModal = (key: string) => {
    const found = INFO_TOPICS[key] || {
      title: key,
      body: `Confira nossa linha completa de ${key} com qualidade garantida Mirante e condições especiais no atacado a partir de 10 peças.`,
    };
    setActiveInfo(found);
  };

  const scrollToCatalog = (cat?: 'Todas' | 'Masculina' | 'Feminina') => {
    if (cat && onSelectCategory) {
      onSelectCategory(cat);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#f3f4f6] border-t border-slate-200 mt-14 text-slate-700">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-8">
        {/* 4 Columns matching Mirante Institutional Structure */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
          {/* Institucional */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Institucional</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <button type="button" onClick={() => openInfoModal('Empresa')} className="hover:text-[#081b33] cursor-pointer">
                  Empresa
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToCatalog('Todas')} className="hover:text-[#081b33] cursor-pointer">
                  Produtos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoModal('Depoimentos')} className="hover:text-[#081b33] cursor-pointer">
                  Depoimentos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoModal('Blog')} className="hover:text-[#081b33] cursor-pointer">
                  Blog
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openInfoModal('Contato')} className="hover:text-[#081b33] cursor-pointer">
                  Contato
                </button>
              </li>
            </ul>
          </div>

          {/* Top 5 + Vendidos */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Top 5 + Vendidos</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => openInfoModal('Camiseta de Algodão Egípcio Preta')}
                  className="hover:text-[#081b33] cursor-pointer text-left"
                >
                  Camiseta de Algodão Egípcio Preta
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openInfoModal('Camiseta de Algodão Premium Preta')}
                  className="hover:text-[#081b33] cursor-pointer text-left"
                >
                  Camiseta de Algodão Premium Preta
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openInfoModal('Camiseta de Algodão Egípcio Branca')}
                  className="hover:text-[#081b33] cursor-pointer text-left"
                >
                  Camiseta de Algodão Egípcio Branca
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onSelectPoloPreta ? onSelectPoloPreta() : scrollToCatalog('Masculina'))}
                  className="hover:text-[#081b33] font-medium text-slate-800 cursor-pointer text-left"
                >
                  Camisa Polo Piquet Masculina Preta
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openInfoModal('Camiseta de Algodão Egípcio Marrom Café')}
                  className="hover:text-[#081b33] cursor-pointer text-left"
                >
                  Camiseta de Algodão Egípcio Marrom Café
                </button>
              </li>
            </ul>
          </div>

          {/* Dúvidas */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Dúvidas</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {[
                'Como Comprar',
                'Comprando na Mirante',
                'Formas de Pagamento',
                'Frete e Entrega',
                'Mensagens do sistema',
                'Meu Cadastro',
                'Personalização',
                'Quero montar o meu kit',
                'Serviços e Promoções',
                'Trocas e Devoluções',
              ].map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => openInfoModal(item)}
                    className="hover:text-[#081b33] cursor-pointer text-left"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categorias */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Categorias</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {[
                'Jaquetas e Casacos',
                'Calças',
                'Algodão',
                'Polo',
                'Moletom',
                'Tech Modal',
                'PV / Malha Fria',
                'DryFit',
                'Camisetas Oversized',
                'Poliamida',
                'Fitness',
                'Poliéster',
                'Meia',
              ].map((catName) => (
                <li key={catName}>
                  <button
                    type="button"
                    onClick={() => (catName === 'Polo' ? scrollToCatalog('Todas') : openInfoModal(catName))}
                    className={`hover:text-[#081b33] cursor-pointer text-left ${
                      catName === 'Polo' ? 'font-semibold text-slate-900' : ''
                    }`}
                  >
                    {catName}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Social + Payment + Security Seals */}
        <div className="pt-8 space-y-6 flex flex-col items-center">
          {/* Social Icons Row */}
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            {/* Instagram */}
            <a
              href="#instagram"
              onClick={(e) => {
                e.preventDefault();
                openInfoModal('Empresa');
              }}
              aria-label="Instagram Mirante"
              className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            >
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            {/* Facebook */}
            <a
              href="#facebook"
              onClick={(e) => {
                e.preventDefault();
                openInfoModal('Empresa');
              }}
              aria-label="Facebook Mirante"
              className="w-8 h-8 rounded-lg bg-[#1877f2] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform font-black text-base"
            >
              f
            </a>

            {/* LinkedIn */}
            <a
              href="#linkedin"
              onClick={(e) => {
                e.preventDefault();
                openInfoModal('Empresa');
              }}
              aria-label="LinkedIn Mirante"
              className="w-8 h-8 rounded-lg bg-[#0a66c2] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform font-extrabold text-xs"
            >
              in
            </a>

            {/* Pinterest */}
            <a
              href="#pinterest"
              onClick={(e) => {
                e.preventDefault();
                openInfoModal('Empresa');
              }}
              aria-label="Pinterest Mirante"
              className="w-8 h-8 rounded-full bg-[#e60023] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform font-serif font-black text-sm"
            >
              P
            </a>

            {/* TikTok */}
            <a
              href="#tiktok"
              onClick={(e) => {
                e.preventDefault();
                openInfoModal('Empresa');
              }}
              aria-label="TikTok Mirante"
              className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
              </svg>
            </a>

            {/* YouTube */}
            <a
              href="#youtube"
              onClick={(e) => {
                e.preventDefault();
                openInfoModal('Empresa');
              }}
              aria-label="YouTube Mirante"
              className="w-9 h-7 rounded-lg bg-[#ff0000] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            >
              <svg className="w-3.5 h-3.5 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </a>
          </div>

          {/* Payment Method Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {/* Visa */}
            <div className="h-8 px-2.5 rounded-md bg-[#1a1f71] text-white flex items-center justify-center font-black italic text-[11px] tracking-wider shadow-xs border border-slate-300/40">
              VISA
            </div>

            {/* Mastercard */}
            <div className="h-8 px-2.5 rounded-md bg-white border border-slate-200 flex items-center justify-center shadow-xs">
              <div className="flex items-center -space-x-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-[#eb001b]" />
                <span className="w-3.5 h-3.5 rounded-full bg-[#f79e1b]/90" />
              </div>
            </div>

            {/* Amex */}
            <div className="h-8 px-2.5 rounded-md bg-[#006fcf] text-white flex items-center justify-center font-black text-[10px] tracking-tight shadow-xs">
              AMEX
            </div>

            {/* Elo */}
            <div className="h-8 px-2.5 rounded-md bg-slate-900 text-white flex items-center justify-center gap-1 font-bold text-[11px] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-[#ffcb05] via-[#ef4123] to-[#00a4e0]" />
              <span>elo</span>
            </div>

            {/* Hipercard */}
            <div className="h-8 px-2.5 rounded-md bg-[#b3131b] text-white flex items-center justify-center font-bold italic text-[10px] shadow-xs">
              Hipercard
            </div>

            {/* Boleto */}
            <div
              title="Boleto Bancário"
              className="h-8 px-2.5 rounded-md bg-white border border-slate-200 flex items-center justify-center gap-[2px] shadow-xs"
            >
              <span className="w-[2px] h-4 bg-slate-800" />
              <span className="w-[1px] h-4 bg-slate-800" />
              <span className="w-[3px] h-4 bg-slate-800" />
              <span className="w-[1px] h-4 bg-slate-800" />
              <span className="w-[2px] h-4 bg-slate-800" />
              <span className="w-[2px] h-4 bg-slate-800" />
            </div>

            {/* Pix */}
            <div className="h-8 px-2.5 rounded-md bg-white border border-slate-200 flex items-center justify-center gap-1 text-[#00bda8] font-black text-[11px] shadow-xs">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2 6.5 7.5 12 13l5.5-5.5L12 2Zm-7.5 7.5L2 12l2.5 2.5L10 9 4.5 9.5Zm15 0L14 9l5.5 5.5L22 12l-2.5-2.5ZM12 11l-5.5 5.5L12 22l5.5-5.5L12 11Z" />
              </svg>
              <span className="text-slate-700">pix</span>
            </div>

            {/* Pagaleve */}
            <div className="h-8 px-2.5 rounded-md bg-white border border-slate-200 flex items-center justify-center gap-1 text-[10px] font-bold text-slate-700 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span>pagaleve</span>
            </div>
          </div>

          {/* Trust & Security Seals Row */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {/* Seal 1: SITE SEGURO COMPRA PROTEGIDA https:// */}
            <div className="h-14 px-4 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-2.5">
              <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-[#65a30d]">
                <Lock className="w-4 h-4" />
              </div>
              <div className="leading-tight text-left">
                <p className="text-[11px] font-black tracking-tight text-slate-800">SITE SEGURO</p>
                <p className="text-[8.5px] font-semibold uppercase tracking-wide text-slate-500">
                  COMPRA PROTEGIDA
                </p>
                <p className="text-[9px] font-bold text-[#65a30d] flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  <span>https://</span>
                </p>
              </div>
            </div>

            {/* Seal 2: Site Seguro Certificado SSL (exact asset) */}
            <div className="h-14 px-2.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden">
              <img
                src="/assets/mirante/selo-ssl.jpg"
                alt="Site Seguro Certificado SSL"
                className="h-11 w-auto object-contain"
              />
            </div>

            {/* Seal 3: RA 1000 ReclameAQUI (exact asset) */}
            <div className="h-14 px-2.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden">
              <img
                src="/assets/mirante/selo-ra1000.jpg"
                alt="Selo RA 1000 ReclameAQUI"
                className="h-10 w-auto object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#081b33] text-slate-300 text-[11px] py-3.5 px-4 text-center">
        <p className="font-medium">
          MIRANTE Oficial · Polos Piquet Fio 30.1 · Varejo e Atacado a partir de 10 peças · Todos os direitos reservados
        </p>
      </div>

      {/* Info Modal for Institutional / Dúvidas links */}
      {activeInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeInfo.title}
          onClick={() => setActiveInfo(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-3 border border-slate-200"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h5 className="text-sm font-black text-[#081b33]">{activeInfo.title}</h5>
              <button
                type="button"
                aria-label="Fechar informações"
                onClick={() => setActiveInfo(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{activeInfo.body}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveInfo(null)}
                className="px-4 py-2 rounded-lg bg-[#081b33] text-white text-xs font-bold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
