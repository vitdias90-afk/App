import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Mic,
  Play,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Store,
  Terminal,
  X,
} from 'lucide-react';

import heroImg from '../assets/images/demo_fashion_hero_1798046184523.jpg';
import jacketImg from '../assets/images/demo_fashion_jacket_1798046185726.jpg';
import dressImg from '../assets/images/demo_fashion_dress_1798046185755.jpg';
import knitImg from '../assets/images/demo_fashion_knit_1798046186949.jpg';
import setImg from '../assets/images/demo_fashion_set_1798046186063.jpg';

interface DemoProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  sizes: string[];
  description: string;
}

interface DemoOrder {
  id: string;
  customer: string;
  item: string;
  size: string;
  total: number;
  time: string;
  status: 'Pago' | 'Aguardando';
  isNew?: boolean;
}

const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: 'bomber',
    name: 'Jaqueta Bomber Preta',
    category: 'Casacos',
    price: 249,
    image: jacketImg,
    sizes: ['P', 'M', 'G', 'GG'],
    description: 'Modelagem estruturada com acabamento fosco e forro acetinado leve.',
  },
  {
    id: 'vestido',
    name: 'Vestido Midi Cetim',
    category: 'Vestidos',
    price: 289,
    image: dressImg,
    sizes: ['P', 'M', 'G'],
    description: 'Caimento fluido com drapeado lateral em cetim toque de seda.',
  },
  {
    id: 'tricot',
    name: 'Suéter Tricot Camelo',
    category: 'Malhas',
    price: 189,
    image: knitImg,
    sizes: ['P', 'M', 'G', 'GG'],
    description: 'Malha canelada encorpada de toque macio para o dia a dia.',
  },
  {
    id: 'conjunto',
    name: 'Conjunto Alfaiataria',
    category: 'Conjuntos',
    price: 329,
    image: setImg,
    sizes: ['P', 'M', 'G'],
    description: 'Blazer reto e calça pantalona em linho leve cor chumbo.',
  },
];

const INITIAL_ORDERS: DemoOrder[] = [
  { id: '1048', customer: 'Mariana Costa', item: 'Vestido Midi Cetim', size: 'M', total: 289, time: '14:18', status: 'Pago' },
  { id: '1047', customer: 'Rafael Lima', item: 'Suéter Tricot Camelo', size: 'G', total: 189, time: '13:42', status: 'Pago' },
  { id: '1046', customer: 'Beatriz Alves', item: 'Conjunto Alfaiataria', size: 'P', total: 329, time: '12:05', status: 'Pago' },
  { id: '1045', customer: 'Lucas Ferreira', item: 'Jaqueta Bomber Preta', size: 'G', total: 249, time: '10:51', status: 'Pago' },
];

const BASE_WEEK_SALES = [
  { day: 'Seg', value: 780 },
  { day: 'Ter', value: 940 },
  { day: 'Qua', value: 690 },
  { day: 'Qui', value: 1120 },
  { day: 'Sex', value: 1380 },
  { day: 'Sáb', value: 1640 },
  { day: 'Dom', value: 1599 },
];

const BASE_TODAY_REVENUE = 1598.9;
const BASE_TODAY_COUNT = 8;

const TERMINAL_STEPS = [
  { start: 0.01, kind: 'cmd', text: 'pkg install -y git nodejs-lts' },
  { start: 0.045, kind: 'out', text: 'Ambiente pronto no celular (Node 22)' },
  { start: 0.075, kind: 'cmd', text: 'npm create vite@latest atelier-velo' },
  { start: 0.11, kind: 'cmd', text: 'npm install tailwindcss lucide-react' },
  { start: 0.145, kind: 'out', text: 'Loja de roupas + Painel Admin criados' },
  { start: 0.175, kind: 'cmd', text: 'npm run build && git push origin main' },
  { start: 0.21, kind: 'ok', text: 'Publicado: https://ateliervelo.vercel.app' },
];

const NARRATION_LINES = [
  {
    time: '00–08s',
    text: 'Olha só: esse passo a passo inteiro foi feito somente copiando e colando comandos já prontos no celular — os mesmos comandos que eu disponibilizo para criar sites, painéis e até aplicativos.',
  },
  {
    time: '08–15s',
    text: 'Em segundos a loja já abre no navegador com link HTTPS real, fotos profissionais, categorias, preços e escolha de tamanho.',
  },
  {
    time: '15–21s',
    text: 'O cliente escolhe a peça, seleciona o tamanho, coloca na sacola e finaliza o pedido na hora direto pela tela.',
  },
  {
    time: '21–28s',
    text: 'E no painel de administrador separado, o pedido já cai com valor, gráfico da semana atualizado e status de pagamento.',
  },
  {
    time: '28–34s',
    text: 'Se você tem interesse em ter essa ferramenta para criar sites e aplicativos passo a passo, só copiando e colando sem burocracia, comenta LOJA aqui embaixo!',
  },
];

type Mode = 'idle' | 'countdown' | 'playing' | 'done';
type Pacing = '34s' | '48s';
type ScreenView = 'terminal' | 'store' | 'admin' | 'outro';

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function StoreDemoSimulatorPage() {
  const [pacing, setPacing] = useState<Pacing>('34s');
  const [mode, setMode] = useState<Mode>('idle');
  const [countdown, setCountdown] = useState(3);
  const [progress, setProgress] = useState(0); // 0..1 across full automated flow
  const [controlsVisible, setControlsVisible] = useState(true);
  const [copiedScript, setCopiedScript] = useState(false);

  // Interactive manual state (also drives idle/explore experience)
  const [manualView, setManualView] = useState<ScreenView>('store');
  const [manualCategory, setManualCategory] = useState<string>('Todos');
  const [manualProduct, setManualProduct] = useState<DemoProduct | null>(null);
  const [manualSize, setManualSize] = useState<string>('M');
  const [manualCart, setManualCart] = useState<{ product: DemoProduct; size: string; qty: number }[]>([]);
  const [manualCartOpen, setManualCartOpen] = useState(false);
  const [manualOrders, setManualOrders] = useState<DemoOrder[]>(INITIAL_ORDERS);
  const [manualToast, setManualToast] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const totalDurationMs = pacing === '34s' ? 34000 : 48000;

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.title = 'Simulação Loja de Roupas + Painel Admin — Código Zero';
  }, []);

  useEffect(() => {
    if (mode !== 'countdown') return;
    if (countdown <= 0) {
      setMode('playing');
      setProgress(0);
      startRef.current = performance.now();
      return;
    }
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [mode, countdown]);

  useEffect(() => {
    if (mode !== 'playing') return;
    const tick = (now: number) => {
      const next = (now - startRef.current) / totalDurationMs;
      if (next >= 1) {
        setProgress(1);
        setMode('done');
        setControlsVisible(true);
        return;
      }
      setProgress(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [mode, totalDurationMs]);

  const startSimulation = () => {
    setManualProduct(null);
    setManualCartOpen(false);
    setControlsVisible(false);
    setProgress(0);
    setCountdown(3);
    setMode('countdown');
  };

  const resetSimulation = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setMode('idle');
    setProgress(0);
    setCountdown(3);
    setControlsVisible(true);
    setManualView('store');
    setManualProduct(null);
    setManualCartOpen(false);
    setManualCart([]);
    setManualOrders(INITIAL_ORDERS);
    setManualToast(null);
  };

  const jumpToStage = (stage: 'terminal' | 'store' | 'admin' | 'outro') => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setMode('idle');
    setManualProduct(null);
    setManualCartOpen(false);
    if (stage === 'terminal') {
      setProgress(0.2);
      setManualView('terminal');
    } else if (stage === 'store') {
      setProgress(0.35);
      setManualView('store');
    } else if (stage === 'admin') {
      setProgress(0.75);
      setManualView('admin');
    } else {
      setProgress(0.95);
      setManualView('outro');
    }
  };

  // Timeline choreography when playing or done
  const isAutomated = mode === 'playing' || mode === 'done';

  const activeView: ScreenView = isAutomated
    ? progress < 0.22
      ? 'terminal'
      : progress < 0.62
        ? 'store'
        : progress < 0.84
          ? 'admin'
          : 'outro'
    : manualView;

  const autoProductModalOpen = isAutomated && progress >= 0.37 && progress < 0.48;
  const autoSizeSelected = progress >= 0.42 ? 'M' : 'P';
  const autoCartCount = isAutomated ? (progress >= 0.47 && progress < 0.59 ? 1 : 0) : manualCart.reduce((s, i) => s + i.qty, 0);
  const autoCartOpen = isAutomated && progress >= 0.50 && progress < 0.58;
  const autoSaleConfirmed = isAutomated && progress >= 0.58;
  const autoOrderPaid = isAutomated && progress >= 0.77;

  // Store reveal stagger inside Phase 2
  const storeBuildStep = isAutomated ? Math.min(4, Math.max(0, Math.floor(((progress - 0.23) / 0.12) * 4) + 1)) : 4;

  // Simulated tap cursor coordinates (% inside phone screen)
  const tapCursor = useMemo(() => {
    if (mode !== 'playing') return null;
    if (progress >= 0.355 && progress < 0.38) return { x: 28, y: 58, press: progress > 0.368 }; // Tap Jaqueta Bomber
    if (progress >= 0.405 && progress < 0.43) return { x: 34, y: 74, press: progress > 0.418 }; // Tap Size M
    if (progress >= 0.45 && progress < 0.475) return { x: 50, y: 88, press: progress > 0.462 }; // Tap Adicionar à sacola
    if (progress >= 0.48 && progress < 0.505) return { x: 89, y: 11, press: progress > 0.492 }; // Tap Bag icon
    if (progress >= 0.555 && progress < 0.58) return { x: 50, y: 88, press: progress > 0.568 }; // Tap Confirmar pedido
    if (progress >= 0.75 && progress < 0.775) return { x: 84, y: 58, press: progress > 0.762 }; // Tap status Aguardando -> Pago
    return null;
  }, [mode, progress]);

  // Orders & metrics displayed in Admin view
  const displayedOrders: DemoOrder[] = useMemo(() => {
    if (isAutomated && autoSaleConfirmed) {
      return [
        {
          id: '1049',
          customer: 'Camila Souza',
          item: 'Jaqueta Bomber Preta',
          size: 'M',
          total: 249,
          time: 'Agora',
          status: autoOrderPaid ? 'Pago' : 'Aguardando',
          isNew: true,
        },
        ...INITIAL_ORDERS,
      ];
    }
    return isAutomated ? INITIAL_ORDERS : manualOrders;
  }, [isAutomated, autoSaleConfirmed, autoOrderPaid, manualOrders]);

  const manualAddedCount = manualOrders.length - INITIAL_ORDERS.length;
  const manualAddedRevenue = manualOrders
    .slice(0, manualAddedCount)
    .reduce((sum, order) => sum + order.total, 0);

  const displayedRevenue = isAutomated
    ? BASE_TODAY_REVENUE + (autoSaleConfirmed ? 249 : 0)
    : BASE_TODAY_REVENUE + manualAddedRevenue;

  const displayedCount = isAutomated
    ? BASE_TODAY_COUNT + (autoSaleConfirmed ? 1 : 0)
    : BASE_TODAY_COUNT + manualAddedCount;

  const displayedTicket = displayedCount > 0 ? displayedRevenue / displayedCount : 0;

  const chartData = useMemo(() => {
    const extra = isAutomated ? (autoSaleConfirmed ? 249 : 0) : manualAddedRevenue;
    return BASE_WEEK_SALES.map((entry, idx) =>
      idx === BASE_WEEK_SALES.length - 1 ? { ...entry, value: entry.value + extra } : entry,
    );
  }, [isAutomated, autoSaleConfirmed, manualAddedRevenue]);

  const maxChartVal = Math.max(...chartData.map((d) => d.value), 1);

  const filteredProducts = useMemo(() => {
    if (isAutomated || manualCategory === 'Todos') return DEMO_PRODUCTS;
    return DEMO_PRODUCTS.filter((p) => p.category === manualCategory);
  }, [isAutomated, manualCategory]);

  const handleManualAddToCart = (product: DemoProduct, size: string) => {
    setManualCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id && i.size === size);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && i.size === size ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { product, size, qty: 1 }];
    });
    setManualProduct(null);
    setManualCartOpen(true);
  };

  const handleManualCheckout = () => {
    if (manualCart.length === 0) return;
    const total = manualCart.reduce((sum, i) => sum + i.product.price * i.qty, 0);
    const first = manualCart[0];
    const nextNum = 1049 + (manualOrders.length - INITIAL_ORDERS.length);
    const newOrder: DemoOrder = {
      id: String(nextNum),
      customer: 'Cliente Loja',
      item: manualCart.length > 1 ? `${first.product.name} +${manualCart.length - 1}` : first.product.name,
      size: first.size,
      total,
      time: 'Agora',
      status: 'Aguardando',
      isNew: true,
    };
    setManualOrders((prev) => [newOrder, ...prev]);
    setManualCart([]);
    setManualCartOpen(false);
    setManualToast(`Pedido #${newOrder.id} · ${formatBRL(total)}`);
    window.setTimeout(() => setManualToast(null), 2600);
  };

  const toggleManualOrderStatus = (id: string) => {
    if (isAutomated) return;
    setManualOrders((prev) =>
      prev.map((order) =>
        order.id === id
          ? { ...order, status: order.status === 'Pago' ? 'Aguardando' : 'Pago' }
          : order,
      ),
    );
  };

  const activeModalProduct = isAutomated
    ? autoProductModalOpen
      ? DEMO_PRODUCTS[0]
      : null
    : manualProduct;

  const activeModalSize = isAutomated ? autoSizeSelected : manualSize;
  const activeCartDrawerOpen = isAutomated ? autoCartOpen : manualCartOpen;
  const cartItems = isAutomated
    ? autoCartCount > 0
      ? [{ product: DEMO_PRODUCTS[0], size: 'M', qty: 1 }]
      : []
    : manualCart;
  const cartTotal = cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  return (
    <div
      className="min-h-screen w-full bg-[#090A0D] text-[#F5F4F0] flex flex-col items-center justify-center sm:py-6"
      style={{ fontFamily: 'var(--font-mentoria-sans)' }}
    >
      {/* Top toolbar outside 9:16 frame */}
      {controlsVisible && (
        <div className="w-full max-w-[420px] px-4 py-3 flex items-center justify-between gap-2">
          <a
            href="/mentoria"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A8B5] hover:text-[#D8B45A] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </a>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#D8B45A] font-medium whitespace-nowrap shrink-0">
            <Smartphone className="w-3.5 h-3.5" />
            Simulação contínua 9:16
          </div>
        </div>
      )}

      {/* 9:16 Phone Recording Canvas */}
      <div
        onClick={() => {
          if (mode === 'playing' || mode === 'countdown') {
            setControlsVisible((v) => !v);
          }
        }}
        className="relative w-full h-screen sm:h-[712px] sm:w-[400px] bg-[#0D0F14] sm:rounded-[18px] overflow-hidden sm:border sm:border-[#2A2F3B] flex flex-col select-none shadow-2xl"
      >
        {/* Realistic mobile browser address bar + progress (hidden on full-screen closing CTA) */}
        {activeView !== 'outro' && (
          <div className="shrink-0 bg-[#10131A] border-b border-[#232734] px-3 pt-2.5 pb-2 space-y-2 z-20">
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0 flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#181C26] border border-[#282E3D] text-[11px] font-mono">
                {activeView === 'terminal' ? (
                  <>
                    <Terminal className="w-3 h-3 text-[#D8B45A] shrink-0" />
                    <span className="text-[#D8B45A] truncate">termux · ~/atelier-velo</span>
                  </>
                ) : activeView === 'admin' ? (
                  <>
                    <Lock className="w-3 h-3 text-[#4ADE80] shrink-0" />
                    <span className="text-[#9CA3AF] shrink-0">https://</span>
                    <span className="text-[#F5F4F0] truncate">ateliervelo.vercel.app</span>
                    <span className="text-[#D8B45A] shrink-0">/admin</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-[#4ADE80] shrink-0" />
                    <span className="text-[#9CA3AF] shrink-0">https://</span>
                    <span className="text-[#F5F4F0] truncate">ateliervelo.vercel.app</span>
                  </>
                )}
              </div>
              <span className="text-[10px] text-[#9CA3AF] whitespace-nowrap shrink-0 tabular-nums">
                {activeView === 'terminal' ? '01/04' : activeView === 'store' ? '02/04' : '03/04'}
              </span>
            </div>
            <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#D8B45A] transition-[width] duration-75"
                style={{
                  width: `${isAutomated ? progress * 100 : activeView === 'terminal' ? 22 : activeView === 'store' ? 54 : 82}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Inner Viewport Content */}
        <div className="relative flex-1 overflow-hidden">
          {/* 1. TERMINAL BUILD STAGE */}
          {activeView === 'terminal' && (
            <div className="h-full w-full bg-[#0A0C10] p-5 flex flex-col justify-center gap-6">
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-[#D8B45A] tracking-[0.06em]">
                  Código Zero · @segredodosdev
                </p>
                <h1
                  className="text-3xl font-semibold text-white leading-[1.1]"
                  style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
                >
                  Criando uma loja de roupas <span className="text-[#D8B45A]">pelo celular</span>
                </h1>
              </div>

              <div className="rounded-[10px] bg-[#11141C] border border-[#272D3B] overflow-hidden">
                <div className="h-8 px-3.5 bg-[#171B25] border-b border-[#252A36] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#9CA3AF]">
                    <Terminal className="w-3.5 h-3.5 text-[#D8B45A]" />
                    Termux
                  </div>
                  <span className="text-[10px] font-mono text-[#7D8597]">main</span>
                </div>
                <div className="p-4 font-mono text-[11.5px] leading-relaxed min-h-[250px] space-y-2.5">
                  {TERMINAL_STEPS.map((line, i) => {
                    const visible =
                      !isAutomated || progress >= line.start;
                    if (!visible) return null;
                    const cls =
                      line.kind === 'cmd'
                        ? 'text-[#F3F4F6]'
                        : line.kind === 'ok'
                          ? 'text-[#4ADE80] font-semibold'
                          : 'text-[#E5C978]';
                    return (
                      <div key={i} className={`${cls} break-words`}>
                        {line.kind === 'cmd' && (
                          <span className="text-[#D8B45A] mr-2">$</span>
                        )}
                        {line.text}
                      </div>
                    );
                  })}
                  {mode === 'playing' && (
                    <span className="inline-block w-2 h-4 bg-[#D8B45A] align-middle animate-pulse" />
                  )}
                </div>
              </div>

              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Copiando e colando os comandos na ordem certa — sem computador caro.
              </p>
            </div>
          )}

          {/* 2. CLOTHING STOREFRONT STAGE */}
          {activeView === 'store' && (
            <div className="h-full w-full bg-[#F8F7F4] text-[#171717] flex flex-col">
              {/* Slim storefront announcement bar */}
              <div className="shrink-0 bg-[#171717] text-[#F5F4F0] text-[10px] font-medium text-center py-1 px-2 tracking-[0.02em]">
                Frete grátis acima de R$ 299 · Até 3x sem juros
              </div>
              {/* Store top navigation */}
              <div className="shrink-0 h-11 px-4 bg-[#F8F7F4]/95 border-b border-[#E7E4DD] flex items-center justify-between gap-2">
                <span
                  className="text-base font-semibold tracking-tight text-[#141414] whitespace-nowrap shrink-0"
                  style={{ fontFamily: 'var(--font-mentoria-display)' }}
                >
                  Atelier Vélo
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAutomated) setManualView('admin');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#3F3F46] bg-[#ECEAE4] hover:bg-[#E1DDD4] rounded-[5px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BarChart3 className="w-3 h-3" />
                    Painel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAutomated) setManualCartOpen(true);
                    }}
                    className="relative inline-flex items-center justify-center w-8 h-8 rounded-[5px] bg-[#171717] text-[#F8F7F4] cursor-pointer"
                    aria-label="Abrir sacola"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {autoCartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D8B45A] text-[#14151A] text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {autoCartCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Scrollable catalog */}
              <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3.5">
                {/* Editorial Storefront Hero */}
                <div className="relative h-36 rounded-[10px] overflow-hidden bg-[#1D1C1A]">
                  <img
                    src={heroImg}
                    alt="Coleção Atelier Vélo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
                  <div className="absolute inset-y-0 left-0 p-4 flex flex-col justify-end max-w-[240px]">
                    <p className="text-[10px] font-medium text-[#E5C978] tracking-[0.08em]">
                      Nova coleção · Outono
                    </p>
                    <h2
                      className="text-xl font-semibold text-white leading-[1.08] mt-1"
                      style={{ fontFamily: 'var(--font-mentoria-display)' }}
                    >
                      Essenciais em alfaiataria leve
                    </h2>
                  </div>
                </div>

                {/* Category filter tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {['Todos', 'Casacos', 'Vestidos', 'Malhas', 'Conjuntos'].map((cat) => {
                    const active = (isAutomated ? 'Todos' : manualCategory) === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          if (!isAutomated) setManualCategory(cat);
                        }}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#171717] text-[#F8F7F4]'
                            : 'bg-[#ECEAE4] text-[#52525B] hover:text-[#171717]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* 2-Column Fashion Product Grid */}
                <div className="grid grid-cols-2 gap-3 pb-4">
                  {filteredProducts.map((product, index) => {
                    const visible = index < storeBuildStep;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          if (!isAutomated) {
                            setManualProduct(product);
                            setManualSize(product.sizes[1] || product.sizes[0]);
                          }
                        }}
                        className={`text-left transition-all duration-300 cursor-pointer ${
                          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                        }`}
                      >
                        <div className="aspect-[3/4] w-full rounded-[8px] overflow-hidden bg-[#EAE7E0] mb-2">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-[10px] text-[#71717A] leading-tight">{product.category}</p>
                        <p className="text-[12.5px] font-semibold text-[#171717] leading-snug mt-0.5 truncate">
                          {product.name}
                        </p>
                        <p className="text-[12.5px] font-medium text-[#3F3F46] tabular-nums mt-0.5">
                          {formatBRL(product.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Product Detail Bottom Sheet */}
              {activeModalProduct && (
                <div className="absolute inset-0 z-30 bg-black/45 flex flex-col justify-end">
                  <div className="bg-[#F8F7F4] text-[#171717] rounded-t-[16px] p-4 space-y-3.5 shadow-2xl">
                    <div className="flex items-start gap-3">
                      <div className="w-20 h-24 rounded-[8px] overflow-hidden bg-[#EAE7E0] shrink-0">
                        <img
                          src={activeModalProduct.image}
                          alt={activeModalProduct.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            className="text-base font-semibold leading-tight"
                            style={{ fontFamily: 'var(--font-mentoria-display)' }}
                          >
                            {activeModalProduct.name}
                          </h3>
                          {!isAutomated && (
                            <button
                              type="button"
                              onClick={() => setManualProduct(null)}
                              className="p-1 text-[#52525B] cursor-pointer"
                              aria-label="Fechar"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-[#171717] tabular-nums mt-1">
                          {formatBRL(activeModalProduct.price)}
                        </p>
                        <p className="text-[11px] text-[#52525B] leading-snug mt-1">
                          {activeModalProduct.description}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-medium text-[#52525B] mb-1.5">Tamanho</p>
                      <div className="flex items-center gap-2">
                        {activeModalProduct.sizes.map((size) => {
                          const selected = activeModalSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => {
                                if (!isAutomated) setManualSize(size);
                              }}
                              className={`h-9 min-w-[44px] px-3 text-xs font-semibold rounded-[6px] border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#171717] border-[#171717] text-[#F8F7F4]'
                                  : 'bg-white border-[#D6D3CB] text-[#27272A]'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isAutomated) handleManualAddToCart(activeModalProduct, activeModalSize);
                      }}
                      className="w-full py-3 rounded-[8px] bg-[#171717] text-[#F8F7F4] text-xs font-semibold hover:bg-[#2A2A2A] transition-colors cursor-pointer"
                    >
                      Adicionar à sacola · {formatBRL(activeModalProduct.price)}
                    </button>
                  </div>
                </div>
              )}

              {/* Cart Drawer */}
              {activeCartDrawerOpen && (
                <div className="absolute inset-0 z-30 bg-black/45 flex flex-col justify-end">
                  <div className="bg-[#F8F7F4] text-[#171717] rounded-t-[16px] p-4 space-y-3.5 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-2.5">
                      <h3 className="text-sm font-semibold">Sua sacola</h3>
                      {!isAutomated && (
                        <button
                          type="button"
                          onClick={() => setManualCartOpen(false)}
                          className="p-1 text-[#52525B] cursor-pointer"
                          aria-label="Fechar sacola"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {cartItems.length === 0 ? (
                      <p className="text-xs text-[#71717A] py-5 text-center">
                        Sua sacola está vazia. Toque em uma peça para testar.
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-40 overflow-y-auto">
                        {cartItems.map((item) => (
                          <div
                            key={`${item.product.id}-${item.size}`}
                            className="flex items-center gap-3"
                          >
                            <div className="w-12 h-14 rounded-[6px] overflow-hidden bg-[#EAE7E0] shrink-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold truncate">{item.product.name}</p>
                              <p className="text-[11px] text-[#71717A]">
                                Tamanho {item.size} · Qtd {item.qty}
                              </p>
                            </div>
                            <span className="text-xs font-semibold tabular-nums">
                              {formatBRL(item.product.price * item.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="border-t border-[#E5E2DA] pt-3 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#52525B]">Total</span>
                        <span className="text-sm font-semibold tabular-nums">{formatBRL(cartTotal)}</span>
                      </div>
                      <button
                        type="button"
                        disabled={cartItems.length === 0}
                        onClick={() => {
                          if (!isAutomated) handleManualCheckout();
                        }}
                        className="w-full py-3 rounded-[8px] bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors disabled:opacity-40 cursor-pointer"
                      >
                        Finalizar pedido (WhatsApp + Painel)
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Live order confirmation toast */}
              {(autoSaleConfirmed || manualToast) && (
                <div className="absolute top-14 inset-x-3.5 z-40 rounded-[8px] bg-[#141720] border border-[#D8B45A]/70 px-3.5 py-2.5 flex items-center gap-2.5 shadow-xl">
                  <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-white">Novo pedido registrado</p>
                    <p className="text-[11px] text-[#E5C978] tabular-nums truncate">
                      {manualToast || 'Pedido #1049 · Camila Souza · R$ 249,00'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. STANDALONE ADMIN SALES DASHBOARD STAGE (/admin) */}
          {activeView === 'admin' && (
            <div className="h-full w-full bg-[#0C0F16] text-[#F5F4F0] flex flex-col">
              {/* Standalone admin workspace header */}
              <div className="shrink-0 bg-[#111520] border-b border-[#232938] px-3.5 pt-2.5 pb-2 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-[#D8B45A] tracking-[0.04em]">
                      Painel administrativo
                    </p>
                    <p className="text-sm font-semibold text-white leading-tight truncate">
                      Atelier Vélo · Gestão de Vendas
                    </p>
                  </div>
                  {!isAutomated && (
                    <button
                      type="button"
                      onClick={() => setManualView('store')}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium text-[#E5C978] bg-[#1C2130] hover:bg-[#272D40] rounded-[5px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Store className="w-3 h-3" />
                      Loja
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-4 text-[10.5px] font-medium border-t border-[#1E2432] pt-2">
                  <span className="text-[#E5C978] border-b border-[#D8B45A] pb-1 -mb-[9px]">Resumo</span>
                  <span className="text-[#8B93A7]">Pedidos</span>
                  <span className="text-[#8B93A7]">Produtos</span>
                  <span className="text-[#8B93A7]">Clientes</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-3.5 pt-3 pb-3 space-y-2.5">
                {/* KPI Row right at top */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-[8px] bg-[#131824] border border-[#232A3A]">
                    <p className="text-[9.5px] text-[#9CA3AF]">Vendas hoje</p>
                    <p className="text-[12.5px] font-semibold text-[#E5C978] tabular-nums mt-0.5">
                      {formatBRL(displayedRevenue)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-[8px] bg-[#131824] border border-[#232A3A]">
                    <p className="text-[9.5px] text-[#9CA3AF]">Pedidos</p>
                    <p className="text-[12.5px] font-semibold text-white tabular-nums mt-0.5">
                      {displayedCount}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-[8px] bg-[#131824] border border-[#232A3A]">
                    <p className="text-[9.5px] text-[#9CA3AF]">Ticket médio</p>
                    <p className="text-[12.5px] font-semibold text-white tabular-nums mt-0.5">
                      {formatBRL(displayedTicket)}
                    </p>
                  </div>
                </div>

                {/* 7-Day Revenue Bar Chart */}
                <div className="p-3 rounded-[8px] bg-[#131824] border border-[#232A3A] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-white">Faturamento semanal</span>
                    <span className="text-[#4ADE80] tabular-nums">+18,4%</span>
                  </div>
                  <div className="h-[88px] flex items-end justify-between gap-2 pt-1">
                    {chartData.map((entry, idx) => {
                      const heightPct = Math.max(14, (entry.value / maxChartVal) * 100);
                      const isToday = idx === chartData.length - 1;
                      return (
                        <div key={entry.day} className="flex-1 h-full flex flex-col items-center justify-end gap-1">
                          <div className="w-full flex-1 flex items-end">
                            <div
                              className={`w-full rounded-t-[4px] transition-all duration-500 ${
                                isToday ? 'bg-[#D8B45A]' : 'bg-[#2C3446]'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className={`text-[9.5px] ${isToday ? 'text-[#E5C978] font-semibold' : 'text-[#8B93A7]'}`}>
                            {entry.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Orders List */}
                <div className="rounded-[8px] bg-[#131824] border border-[#232A3A] overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-[#232A3A] flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-white">Últimos pedidos</span>
                    <span className="text-[10px] text-[#9CA3AF]">Tempo real</span>
                  </div>
                  <div className="divide-y divide-[#1E2432]">
                    {displayedOrders.slice(0, 4).map((order) => (
                      <div
                        key={order.id}
                        className={`px-3.5 py-2 flex items-center justify-between gap-2 transition-colors ${
                          order.isNew ? 'bg-[#1D1B14]' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-white truncate">
                            #{order.id} · {order.customer}
                          </p>
                          <p className="text-[10px] text-[#9CA3AF] truncate">
                            {order.item} ({order.size}) · {order.time}
                          </p>
                        </div>
                        <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                          <span className="text-[11px] font-semibold text-white tabular-nums">
                            {formatBRL(order.total)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleManualOrderStatus(order.id)}
                            className={`text-[10px] font-medium cursor-pointer ${
                              order.status === 'Pago' ? 'text-[#4ADE80]' : 'text-[#E5C978]'
                            }`}
                          >
                            {order.status}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary strip confirming mobile publishing */}
                <div className="px-3 py-2 rounded-[6px] bg-[#111520] border border-[#1E2432] flex items-center justify-between text-[10px] text-[#9CA3AF]">
                  <span>Sincronizado em nuvem</span>
                  <span className="font-mono text-[#D8B45A]">/admin</span>
                </div>
              </div>
            </div>
          )}

          {/* 4. ATTRACTIVE FULL-SCREEN CLOSING CTA STAGE */}
          {activeView === 'outro' && (
            <div className="relative h-full w-full bg-[#0A0C10] text-[#F5F4F0] flex flex-col justify-between p-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-25"
                style={{ background: 'radial-gradient(circle, #D8B45A 0%, transparent 70%)' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full opacity-15"
                style={{ background: 'radial-gradient(circle, #D8B45A 0%, transparent 70%)' }}
              />

              {/* Top bar */}
              <div className="relative z-10 space-y-3">
                <div className="h-[3px] w-full bg-[#D8B45A] rounded-full" />
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#E5C978] tracking-[0.06em]">CÓDIGO ZERO</span>
                  <span className="text-[#9CA3AF] tabular-nums">04/04</span>
                </div>
              </div>

              {/* Center conversion message */}
              <div className="relative z-10 space-y-5">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold text-[#D8B45A] tracking-[0.08em]">
                    Passo a passo pelo celular
                  </p>
                  <h2
                    className="text-[32px] font-semibold text-white leading-[1.08]"
                    style={{ fontFamily: 'var(--font-mentoria-display)', textWrap: 'balance' }}
                  >
                    Quer criar sites e apps{' '}
                    <span className="text-[#D8B45A]">sem burocracia?</span>
                  </h2>
                </div>

                <p className="text-[14.5px] text-[#D1D5DB] leading-relaxed">
                  Tenha acesso à ferramenta e aos{' '}
                  <strong className="font-semibold text-white">comandos prontos</strong> para
                  desenvolver sites, painéis e aplicativos passo a passo — só{' '}
                  <strong className="font-semibold text-[#E5C978]">copiando e colando</strong>.
                </p>

                <div className="p-5 rounded-[12px] bg-[#D8B45A] text-[#111318] text-center shadow-2xl space-y-1">
                  <p className="text-[11px] font-semibold tracking-[0.06em] opacity-80">
                    Quer receber o acesso na DM?
                  </p>
                  <p
                    className="text-3xl font-bold tracking-wide"
                    style={{ fontFamily: 'var(--font-mentoria-display)' }}
                  >
                    COMENTA: LOJA
                  </p>
                </div>

                <div className="flex items-center justify-center gap-4 text-[11.5px] text-[#A3A8B5]">
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-[#D8B45A]" />
                    Sites & painéis
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-[#D8B45A]" />
                    Apps Android
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="relative z-10 flex items-center justify-between text-[11px] text-[#8B93A7] border-t border-white/10 pt-3">
                <span className="font-mono">@segredodosdev</span>
                <span className="text-[#D8B45A] font-medium">Direto do celular</span>
              </div>
            </div>
          )}

          {/* Simulated touch indicator dot */}
          {tapCursor && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
              style={{ left: `${tapCursor.x}%`, top: `${tapCursor.y}%` }}
            >
              <div
                className={`rounded-full border-2 border-[#D8B45A] bg-[#D8B45A]/30 transition-transform duration-150 ${
                  tapCursor.press ? 'w-8 h-8 scale-90' : 'w-11 h-11 scale-100'
                }`}
              />
            </div>
          )}
        </div>

        {/* Countdown Overlay */}
        {mode === 'countdown' && (
          <div className="absolute inset-0 z-50 bg-[#090A0D]/85 flex flex-col items-center justify-center gap-2">
            <p className="text-xs font-semibold text-[#D8B45A] tracking-[0.06em]">
              Inicie a gravação de tela
            </p>
            <div
              className="text-8xl font-bold text-white leading-none tabular-nums"
              style={{ fontFamily: 'var(--font-mentoria-display)' }}
            >
              {countdown}
            </div>
          </div>
        )}
      </div>

      {/* Recording Controls outside frame */}
      {controlsVisible && (
        <div className="w-full max-w-[420px] px-4 py-4 space-y-3">
          {/* Quick stage selector */}
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { key: 'terminal', label: '1. Terminal' },
                { key: 'store', label: '2. Loja' },
                { key: 'admin', label: '3. Painel' },
                { key: 'outro', label: '4. Final' },
              ] as const
            ).map((stage) => {
              const active = activeView === stage.key;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => jumpToStage(stage.key)}
                  className={`px-2 py-2 rounded-[6px] text-[10.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#211C13] border-[#D8B45A] text-[#D8B45A]'
                      : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>

          {/* Pacing toggle */}
          <div className="grid grid-cols-2 gap-2">
            {(['34s', '48s'] as Pacing[]).map((p) => {
              const active = pacing === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
                    setPacing(p);
                    setMode('idle');
                    setProgress(0);
                  }}
                  className={`px-3 py-2 rounded-[6px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D8B45A]/15 border-[#D8B45A] text-[#D8B45A]'
                      : 'bg-[#141720] border-[#2B303D] text-[#A3A8B5] hover:text-white'
                  }`}
                >
                  {p === '34s' ? '34s · Direto' : '48s · Ritmo narrado'}
                </button>
              );
            })}
          </div>

          {/* Start / Reset buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startSimulation}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#14151A] bg-[#D8B45A] hover:bg-[#E5C978] rounded-[6px] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {mode === 'done'
                ? `Gravar novamente (${pacing})`
                : `Iniciar simulação (${pacing})`}
            </button>
            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center justify-center p-3 text-[#E5E7EB] bg-[#141720] border border-[#2B303D] hover:border-[#D8B45A] rounded-[6px] cursor-pointer"
              aria-label="Reiniciar simulação"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Narration Script */}
          <div className="p-4 rounded-[8px] bg-[#12141A] border border-[#2B303D] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D8B45A]">
                <Mic className="w-3.5 h-3.5" />
                Roteiro sincronizado ({pacing})
              </div>
              <button
                type="button"
                onClick={async () => {
                  const fullText = NARRATION_LINES.map((l) => l.text).join('\n\n');
                  try {
                    await navigator.clipboard.writeText(fullText);
                  } catch {
                    const ta = document.createElement('textarea');
                    ta.value = fullText;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                  }
                  setCopiedScript(true);
                  window.setTimeout(() => setCopiedScript(false), 2000);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#E5E7EB] border border-[#343A48] hover:border-[#D8B45A] hover:text-[#D8B45A] rounded-[4px] cursor-pointer whitespace-nowrap"
              >
                {copiedScript ? <Check className="w-3 h-3 text-[#D8B45A]" /> : <Copy className="w-3 h-3" />}
                {copiedScript ? 'Copiado!' : 'Copiar roteiro'}
              </button>
            </div>
            <div className="space-y-2 text-xs leading-relaxed text-[#D1D5DB]">
              {NARRATION_LINES.map((line) => (
                <p key={line.time}>
                  <span className="font-mono text-[10px] text-[#D8B45A] mr-2 tabular-nums">
                    {line.time}
                  </span>
                  {line.text}
                </p>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-center text-[#8B93A7]">
            Os botões somem durante a gravação. Fora do play, você pode navegar e testar a loja e o painel manualmente.
          </p>
        </div>
      )}
    </div>
  );
}
