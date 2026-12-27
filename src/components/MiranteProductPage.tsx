import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import {
  getAllSimulatedReviews,
  getPageSliceIndices,
  MiranteReview,
  TOTAL_REVIEW_COUNT,
  TOTAL_REVIEW_PAGES,
} from '../data/miranteReviews';
import { getMiranteUnitPrice, MiranteCheckoutPage } from './MiranteCheckoutPage';
import { MiranteFooter } from './MiranteFooter';

interface PoloItem {
  id: string;
  name: string;
  shortColor: string;
  swatchHex: string;
  price: number;
  originalPrice: number;
  discountPrice: number;
  discountPercent: string;
  ratingCount: number;
  image: string;
  gallery?: string[];
  category: 'Masculina' | 'Feminina';
  description: string;
}

const IMG_BANNER_NATAL = '/assets/mirante/banner-natal-mirante.jpg';
const IMG_GUIA_TAMANHOS = '/assets/mirante/guia-tamanhos.jpg';

const POLO_PRODUCTS: PoloItem[] = [
  {
    id: 'p1',
    name: 'Camisa Polo Piquet Masculina Preta',
    shortColor: 'Preta',
    swatchHex: '#18181b',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 578,
    image: '/assets/mirante/polo-masculina-preta.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina preta com modelagem confortável, gola estruturada e acabamento reforçado.',
  },
  {
    id: 'p2',
    name: 'Camisa Polo Piquet Masculina Azul Marinho',
    shortColor: 'Azul Marinho',
    swatchHex: '#1e2942',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 476,
    image: '/assets/mirante/polo-masculina-azul-marinho.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina azul marinho ideal para uniformes corporativos e uso diário.',
  },
  {
    id: 'p3',
    name: 'Camisa Polo Piquet Masculina Marrom',
    shortColor: 'Marrom',
    swatchHex: '#503d35',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 201,
    image: '/assets/mirante/polo-masculina-marrom.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina marrom em malha mista 50% poliéster e 50% algodão fio 30.1.',
  },
  {
    id: 'p4',
    name: 'Camisa Polo Piquet Masculina Branca',
    shortColor: 'Branca',
    swatchHex: '#f1f5f9',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 240,
    image: '/assets/mirante/polo-masculina-branca.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina branca com tecido respirável que não encolhe nem perde o caimento.',
  },
  {
    id: 'p5',
    name: 'Camisa Polo Piquet Masculina Cinza Chumbo',
    shortColor: 'Cinza Chumbo',
    swatchHex: '#4b5563',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 277,
    image: '/assets/mirante/polo-masculina-cinza-chumbo.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina cinza chumbo com excelente durabilidade para uso frequente.',
  },
  {
    id: 'p6',
    name: 'Camisa Polo Piquet Masculina Bordô',
    shortColor: 'Bordô',
    swatchHex: '#632631',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 269,
    image: '/assets/mirante/polo-masculina-bordo.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina bordô com peitilho com dois botões perolados.',
  },
  {
    id: 'p7',
    name: 'Camisa Polo Piquet Masculina Azul Royal',
    shortColor: 'Azul Royal',
    swatchHex: '#1d4ed8',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 220,
    image: '/assets/mirante/polo-masculina-azul-royal.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina azul royal com cor intensa e resistência a lavagens.',
  },
  {
    id: 'p8',
    name: 'Camisa Polo Piquet Feminina Preta',
    shortColor: 'Fem. Preta',
    swatchHex: '#111827',
    price: 40.13,
    originalPrice: 79.44,
    discountPrice: 47.61,
    discountPercent: '30% OFF',
    ratingCount: 117,
    image: '/assets/mirante/polo-feminina-preta.jpg',
    category: 'Feminina',
    description: 'Camisa polo piquet feminina preta com corte acinturado e toque macio.',
  },
  {
    id: 'p9',
    name: 'Camisa Polo Piquet Masculina Rosa Claro',
    shortColor: 'Rosa Claro',
    swatchHex: '#f3c1cd',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 73,
    image: '/assets/mirante/polo-masculina-rosa-claro.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina rosa claro versátil para eventos e uniformes.',
  },
  {
    id: 'p10',
    name: 'Camisa Polo Piquet Masculina Verde Bandeira',
    shortColor: 'Verde Bandeira',
    swatchHex: '#166534',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 110,
    image: '/assets/mirante/polo-masculina-verde-bandeira.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina verde bandeira em tecido piquet de alta gramatura.',
  },
  {
    id: 'p11',
    name: 'Camisa Polo Piquet Masculina Vermelha',
    shortColor: 'Vermelha',
    swatchHex: '#dc2626',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 98,
    image: '/assets/mirante/polo-masculina-vermelha.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina vermelha com costuras duplas reforçadas nos ombros.',
  },
  {
    id: 'p12',
    name: 'Camisa Polo Piquet Masculina Azul Claro',
    shortColor: 'Azul Claro',
    swatchHex: '#60a5fa',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 74,
    image: '/assets/mirante/polo-masculina-azul-claro.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina azul claro leve, fresca e fácil de passar.',
  },
  {
    id: 'p13',
    name: 'Camisa Polo Piquet Feminina Branca',
    shortColor: 'Fem. Branca',
    swatchHex: '#f8fafc',
    price: 40.13,
    originalPrice: 79.54,
    discountPrice: 47.61,
    discountPercent: '30% OFF',
    ratingCount: 79,
    image: '/assets/mirante/polo-feminina-branca.jpg',
    category: 'Feminina',
    description: 'Camisa polo piquet feminina branca elegante com ótimo caimento para trabalho ou lazer.',
  },
  {
    id: 'p14',
    name: 'Camisa Polo Piquet Masculina Amarelo Claro',
    shortColor: 'Amarelo Claro',
    swatchHex: '#e5dfa0',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 85,
    image: '/assets/mirante/polo-masculina-amarelo-claro.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina amarelo claro em fio 30.1 anti-pilling.',
  },
  {
    id: 'p15',
    name: 'Camisa Polo Piquet Masculina Roxa',
    shortColor: 'Roxa',
    swatchHex: '#6b2178',
    price: 31.95,
    originalPrice: 97.0,
    discountPrice: 37.54,
    discountPercent: '61% OFF',
    ratingCount: 64,
    image: '/assets/mirante/polo-masculina-roxa.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina roxa com gola e punhos em retilínea de alto padrão.',
  },
  {
    id: 'p16',
    name: 'Camisa Polo Piquet Masculina Salmão',
    shortColor: 'Salmão',
    swatchHex: '#d98377',
    price: 45.88,
    originalPrice: 97.0,
    discountPrice: 53.91,
    discountPercent: '35% OFF',
    ratingCount: 114,
    image: '/assets/mirante/polo-masculina-salmao.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina salmão confortável para o dia a dia.',
  },
  {
    id: 'p17',
    name: 'Camisa Polo Piquet Feminina Marrom',
    shortColor: 'Fem. Marrom',
    swatchHex: '#4b3832',
    price: 40.13,
    originalPrice: 78.44,
    discountPrice: 47.61,
    discountPercent: '29% OFF',
    ratingCount: 50,
    image: '/assets/mirante/polo-feminina-marrom.jpg',
    category: 'Feminina',
    description: 'Camisa polo piquet feminina marrom com modelagem pensada para o conforto feminino.',
  },
  {
    id: 'p18',
    name: 'Camisa Polo Piquet Masculina Rosa Pink',
    shortColor: 'Rosa Pink',
    swatchHex: '#d9386a',
    price: 45.88,
    originalPrice: 97.0,
    discountPrice: 53.91,
    discountPercent: '35% OFF',
    ratingCount: 4248,
    image: '/assets/mirante/polo-masculina-rosa-pink.jpg',
    gallery: [
      '/assets/mirante/polo-masculina-rosa-pink.jpg',
      '/assets/mirante/rosa-pink-lado.jpg',
      '/assets/mirante/rosa-pink-costas.jpg',
      IMG_GUIA_TAMANHOS,
    ],
    category: 'Masculina',
    description: 'Camisa polo piquet masculina rosa pink campeã de vendas, com 4.248 avaliações nota 5,0.',
  },
  {
    id: 'p19',
    name: 'Camisa Polo Piquet Masculina Verde Esmeralda',
    shortColor: 'Verde Esmeralda',
    swatchHex: '#047857',
    price: 45.88,
    originalPrice: 97.0,
    discountPrice: 53.91,
    discountPercent: '35% OFF',
    ratingCount: 75,
    image: '/assets/mirante/polo-masculina-verde-esmeralda.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina verde esmeralda com tecido macio e não desbota.',
  },
  {
    id: 'p20',
    name: 'Camisa Polo Piquet Feminina Cinza Mescla',
    shortColor: 'Fem. Mescla',
    swatchHex: '#94a3b8',
    price: 40.13,
    originalPrice: 79.44,
    discountPrice: 47.61,
    discountPercent: '30% OFF',
    ratingCount: 40,
    image: '/assets/mirante/polo-feminina-cinza-mescla.jpg',
    category: 'Feminina',
    description: 'Camisa polo piquet feminina cinza mescla perfeita para fardamentos e empresas.',
  },
  {
    id: 'p21',
    name: 'Camisa Polo Piquet Masculina Laranja',
    shortColor: 'Laranja',
    swatchHex: '#ea580c',
    price: 45.88,
    originalPrice: 97.0,
    discountPrice: 53.91,
    discountPercent: '35% OFF',
    ratingCount: 88,
    image: '/assets/mirante/polo-masculina-laranja.jpg',
    category: 'Masculina',
    description: 'Camisa polo piquet masculina laranja vibrante e resistente.',
  },
  {
    id: 'p22',
    name: 'Camisa Polo Piquet Feminina Azul Royal',
    shortColor: 'Fem. Azul Royal',
    swatchHex: '#1e40af',
    price: 40.13,
    originalPrice: 79.54,
    discountPrice: 47.61,
    discountPercent: '30% OFF',
    ratingCount: 46,
    image: '/assets/mirante/polo-feminina-azul-royal.jpg',
    category: 'Feminina',
    description: 'Camisa polo piquet feminina azul royal com modelagem alinhada e gola impecável.',
  },
  {
    id: 'p23',
    name: 'Camisa Polo Piquet Feminina Cinza Chumbo',
    shortColor: 'Fem. Chumbo',
    swatchHex: '#52525b',
    price: 40.13,
    originalPrice: 79.54,
    discountPrice: 47.61,
    discountPercent: '30% OFF',
    ratingCount: 33,
    image: '/assets/mirante/polo-feminina-cinza-chumbo.jpg',
    category: 'Feminina',
    description: 'Camisa polo piquet feminina cinza chumbo com acabamento premium Mirante.',
  },
];

const SIZES = ['P', 'M', 'G', 'GG', 'XGG'];

interface CartItem {
  product: PoloItem;
  size: string;
  qty: number;
}

const REVIEWS_PER_FILTERED_PAGE = 17;

function buildPaginationTokens(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, 'ellipsis', totalPages - 1, totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, 'ellipsis', totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages];
}

const RATING_BARS = [
  { stars: 5, percent: 96 },
  { stars: 4, percent: 3 },
  { stars: 3, percent: 0 },
  { stars: 2, percent: 0 },
  { stars: 1, percent: 0 },
];

const ACCORDION_ITEMS: { key: 'desc' | 'specs' | 'troca' | 'duvidas'; title: string; content: string }[] = [
  {
    key: 'desc',
    title: 'Descrição',
    content:
      'A Camisa Polo Piquet Mirante combina elegância, conforto e altíssima durabilidade. Desenvolvida em malha Piquet Fio 30.1, oferece toque macio, não encolhe e mantém a estrutura da gola mesmo após dezenas de lavagens.',
  },
  {
    key: 'specs',
    title: 'Especificações',
    content:
      'Composição: 50% Poliéster e 50% Algodão | Fio: 30.1 Penteado | Gramatura: 195g/m² | Peitilho com 2 botões perolados | Modelagem tradicional (Masculina) ou acinturada (Feminina).',
  },
  {
    key: 'troca',
    title: 'Troca Fácil',
    content:
      'Você tem até 7 dias corridos após o recebimento para solicitar troca gratuita ou devolução sem complicações em todo o Brasil.',
  },
  {
    key: 'duvidas',
    title: 'Dúvidas',
    content:
      'No atacado (mínimo de 10 peças), você pode misturar cores, modelos masculinos/femininos e tamanhos livremente no mesmo pedido garantindo o menor valor unitário automaticamente.',
  },
];

export function MiranteProductPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<PoloItem | null>(null);
  const [productQuantities, setProductQuantities] = useState<Record<string, Record<string, number>>>({});
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | 'Masculina' | 'Feminina'>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [checkoutModalOpen, setCheckoutModalOpen] = useState<boolean>(false);
  const [checkoutPageOpen, setCheckoutPageOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('etapa') === 'pagamento';
  });
  const [successOrder, setSuccessOrder] = useState<boolean>(false);
  const [openAccordion, setOpenAccordion] = useState<'desc' | 'specs' | 'troca' | 'duvidas' | null>('desc');
  const [reviewStarFilter, setReviewStarFilter] = useState<'all' | 5 | 4 | 3 | 2 | 1 | 'photos'>('all');
  const [reviewSort, setReviewSort] = useState<'featured' | 'recent' | 'highest' | 'lowest'>('featured');
  const [reviewPage, setReviewPage] = useState<number>(1);
  const [jumpPageInput, setJumpPageInput] = useState<string>('');
  const [customReviews, setCustomReviews] = useState<MiranteReview[]>([]);
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [newReviewName, setNewReviewName] = useState<string>('');
  const [newReviewText, setNewReviewText] = useState<string>('');
  const [cepInput, setCepInput] = useState<string>('');
  const [cepResult, setCepResult] = useState<string | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);

  useEffect(() => {
    const syncCheckoutFromUrl = () => {
      const isCheckout = new URLSearchParams(window.location.search).get('etapa') === 'pagamento';
      setCheckoutPageOpen(isCheckout);
    };
    window.addEventListener('popstate', syncCheckoutFromUrl);
    return () => window.removeEventListener('popstate', syncCheckoutFromUrl);
  }, []);

  const goToInSiteCheckout = () => {
    setCheckoutModalOpen(false);
    setSuccessOrder(false);
    setCheckoutPageOpen(true);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('etapa', 'pagamento');
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const leaveInSiteCheckout = () => {
    setCheckoutPageOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('etapa');
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSizeQtyChange = (productId: string, size: string, delta: number) => {
    setProductQuantities((prev) => {
      const prodMap = prev[productId] || {};
      const current = prodMap[size] || 0;
      const next = Math.max(0, current + delta);
      return {
        ...prev,
        [productId]: { ...prodMap, [size]: next },
      };
    });
  };

  const getSizeQty = (productId: string, size: string) => {
    return productQuantities[productId]?.[size] || 0;
  };

  const handleAddDetailToCart = (product: PoloItem, openBagModal = true) => {
    const prodSizes = productQuantities[product.id] || {};
    let addedAny = false;

    setCart((prev) => {
      const nextCart = [...prev];
      Object.entries(prodSizes).forEach(([size, qty]) => {
        if (qty > 0) {
          addedAny = true;
          const existingIdx = nextCart.findIndex((i) => i.product.id === product.id && i.size === size);
          if (existingIdx >= 0) {
            nextCart[existingIdx] = { ...nextCart[existingIdx], qty: nextCart[existingIdx].qty + qty };
          } else {
            nextCart.push({ product, size, qty });
          }
        }
      });
      return nextCart;
    });

    if (addedAny && openBagModal) {
      setCheckoutModalOpen(true);
    }
  };

  const handleQuickAddSingle = (product: PoloItem, size: string) => {
    setCart((prev) => {
      const nextCart = [...prev];
      const existingIdx = nextCart.findIndex((i) => i.product.id === product.id && i.size === size);
      if (existingIdx >= 0) {
        nextCart[existingIdx] = { ...nextCart[existingIdx], qty: nextCart[existingIdx].qty + 1 };
      } else {
        nextCart.push({ product, size, qty: 1 });
      }
      return nextCart;
    });
  };

  const updateCartItemQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const openProductDetail = (prod: PoloItem) => {
    setSelectedProduct(prod);
    setActivePhotoIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalItemsCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const minRequired = 10;
  const remainingNeeded = Math.max(0, minRequired - totalItemsCount);
  const isUnlocked = totalItemsCount >= minRequired;
  const totalPrice = cart.reduce(
    (acc, item) => acc + item.qty * getMiranteUnitPrice(item.product, totalItemsCount),
    0
  );

  const filteredProducts = POLO_PRODUCTS.filter((prod) => {
    const matchesCat = selectedCategory === 'Todas' || prod.category === selectedCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const allSimulatedReviews = useMemo(() => getAllSimulatedReviews(), []);

  const allCombinedReviews = useMemo(
    () => (customReviews.length > 0 ? [...customReviews, ...allSimulatedReviews] : allSimulatedReviews),
    [customReviews, allSimulatedReviews]
  );

  const isDefaultAllFeatured = reviewStarFilter === 'all' && reviewSort === 'featured' && customReviews.length === 0;

  const filteredReviewsPool = useMemo(() => {
    let list = allCombinedReviews;

    if (reviewStarFilter === 'photos') {
      list = list.filter((rev) => Boolean(rev.photo));
    } else if (reviewStarFilter !== 'all') {
      list = list.filter((rev) => rev.rating === reviewStarFilter);
    }

    if (reviewSort === 'recent') {
      list = [...list].sort((a, b) => b.timestamp - a.timestamp);
    } else if (reviewSort === 'highest') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (reviewSort === 'lowest') {
      list = [...list].sort((a, b) => a.rating - b.rating);
    }

    return list;
  }, [allCombinedReviews, reviewStarFilter, reviewSort]);

  const totalReviewPages = isDefaultAllFeatured
    ? TOTAL_REVIEW_PAGES
    : Math.max(1, Math.ceil(filteredReviewsPool.length / REVIEWS_PER_FILTERED_PAGE));

  const safeReviewPage = Math.min(Math.max(1, reviewPage), totalReviewPages);

  const visibleReviews = useMemo(() => {
    if (isDefaultAllFeatured) {
      const { start, end } = getPageSliceIndices(safeReviewPage);
      return allCombinedReviews.slice(start, end);
    }
    const start = (safeReviewPage - 1) * REVIEWS_PER_FILTERED_PAGE;
    return filteredReviewsPool.slice(start, start + REVIEWS_PER_FILTERED_PAGE);
  }, [isDefaultAllFeatured, safeReviewPage, allCombinedReviews, filteredReviewsPool]);

  const paginationTokens = useMemo(
    () => buildPaginationTokens(safeReviewPage, totalReviewPages),
    [safeReviewPage, totalReviewPages]
  );

  const goToReviewPage = (targetPage: number) => {
    const clamped = Math.min(Math.max(1, targetPage), totalReviewPages);
    setReviewPage(clamped);
    const el = document.getElementById('avaliacoes');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewText.trim()) return;
    setCustomReviews((prev) => [
      {
        id: `custom-${Date.now()}`,
        name: newReviewName.trim(),
        date: '25 de dezembro de 2026',
        timestamp: Date.now(),
        rating: 5,
        comment: newReviewText.trim(),
        verified: true,
      },
      ...prev,
    ]);
    setNewReviewName('');
    setNewReviewText('');
    setShowReviewForm(false);
    setReviewPage(1);
  };

  const renderCheckoutModal = () => {
    if (!checkoutModalOpen) return null;
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Resumo do pedido"
        className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
        onClick={() => setCheckoutModalOpen(false)}
      >
        <div
          className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-black text-slate-900">Sacola Atacado Mirante</h3>
              <p className="text-xs text-slate-500">Mínimo obrigatório para finalizar: 10 peças</p>
            </div>
            <button
              type="button"
              aria-label="Fechar resumo"
              onClick={() => setCheckoutModalOpen(false)}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {successOrder ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <Check className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-black text-slate-900">Pedido Realizado com Sucesso!</h4>
              <p className="text-xs text-slate-500">
                Recebemos seu pedido com {totalItemsCount} peças no valor total de R${' '}
                {totalPrice.toFixed(2).replace('.', ',')}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCart([]);
                  setSuccessOrder(false);
                  setCheckoutModalOpen(false);
                }}
                className="px-6 py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs cursor-pointer shadow-md"
              >
                Fazer Novo Pedido
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">Sua sacola está vazia</p>
              <p className="text-xs text-slate-500">
                Escolha suas camisas polo no catálogo (mínimo de 10 peças) para liberar o valor de atacado.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3 divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
                {cart.map((item, idx) => {
                  const unitPrice = getMiranteUnitPrice(item.product, totalItemsCount);
                  return (
                    <div key={`${item.product.id}-${item.size}`} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={item.product.image} alt={item.product.name} className="w-12 h-12 rounded-xl object-cover shadow-sm shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{item.product.name}</p>
                          <p className="text-slate-500">
                            Tam: <strong className="text-slate-900">{item.size}</strong> · R${' '}
                            {unitPrice.toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartItemQty(idx, -1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-black">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartItemQty(idx, 1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold cursor-pointer"
                        >
                          +
                        </button>
                        <span className="font-black text-slate-900 ml-2 w-16 text-right">
                          R$ {(item.qty * unitPrice).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Total de Peças:</span>
                  <strong className={`font-black ${isUnlocked ? 'text-emerald-600' : 'text-amber-700'}`}>
                    {totalItemsCount} / 10 peças (atacado)
                  </strong>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-slate-200 font-black text-slate-900">
                  <span>{isUnlocked ? 'Valor Total Atacado:' : 'Valor Total Varejo:'}</span>
                  <span>R$ {totalPrice.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              {!isUnlocked ? (
                <div className="space-y-3">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 font-semibold text-center">
                    Adicione mais {remainingNeeded} peça(s) para liberar o desconto de atacado (10+ uni).
                  </div>
                  <button
                    type="button"
                    onClick={goToInSiteCheckout}
                    className="w-full py-4 rounded-2xl bg-[#009ee3] hover:bg-[#007eb5] text-white font-black text-sm transition-all shadow-lg shadow-[#009ee3]/25 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>IR PARA PAGAMENTO MERCADO PAGO</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={goToInSiteCheckout}
                  className="w-full py-4 rounded-2xl bg-[#009ee3] hover:bg-[#007eb5] text-white font-black text-sm transition-all shadow-xl shadow-[#009ee3]/25 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>IR PARA PAGAMENTO MERCADO PAGO (ATACADO)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  // ==================== IN-SITE MERCADO PAGO CHECKOUT REDIRECT ====================
  if (checkoutPageOpen) {
    return (
      <MiranteCheckoutPage
        cart={cart}
        onUpdateCartQty={updateCartItemQty}
        onBackToStore={leaveInSiteCheckout}
        onOrderFinishedClearCart={() => setCart([])}
      />
    );
  }

  // ==================== DETAIL VIEW (WITH REVIEWS REDIRECT) ====================
  if (selectedProduct) {
    const prod = selectedProduct;
    const totalDetailQty = SIZES.reduce((acc, sz) => acc + getSizeQty(prod.id, sz), 0);
    const galleryImages = prod.gallery ?? [prod.image, IMG_GUIA_TAMANHOS];

    return (
      <div className="min-h-screen bg-white text-slate-900 antialiased font-sans">
        <div className="bg-[#081b33] text-white text-xs py-2 px-4 text-center tracking-wide font-medium flex items-center justify-center gap-2">
          <Truck className="w-3.5 h-3.5 text-amber-400" />
          <span>
            <strong>FRETE GRÁTIS</strong> a partir de R$ 250,00
          </span>
        </div>

        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-red-600 transition-colors cursor-pointer bg-slate-100 px-3 py-2 rounded-xl"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar ao Catálogo</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="text-2xl font-serif font-semibold tracking-tight text-[#081b33] cursor-pointer hidden sm:block"
              >
                MIRANTE
              </button>
            </div>

            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-700">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Masculina');
                  setSelectedProduct(null);
                }}
                className="hover:text-red-600 cursor-pointer"
              >
                Masculino
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Feminina');
                  setSelectedProduct(null);
                }}
                className="hover:text-red-600 cursor-pointer"
              >
                Feminino
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Todas');
                  setSelectedProduct(null);
                }}
                className="hover:text-red-600 cursor-pointer"
              >
                Uniforme
              </button>
              <span className="bg-amber-400 text-slate-900 font-bold px-2.5 py-1 rounded-md">Personalização</span>
            </nav>

            <button
              type="button"
              onClick={() => setCheckoutModalOpen(true)}
              className="relative px-3.5 py-2 rounded-xl bg-[#081b33] hover:bg-slate-800 text-white transition-all shadow cursor-pointer flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-black px-1.5 py-0.5 rounded bg-white text-[#081b33]">
                {totalItemsCount}
              </span>
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 text-xs text-slate-500 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          <button type="button" onClick={() => setSelectedProduct(null)} className="hover:text-slate-900 cursor-pointer">
            Home
          </button>
          <span>|</span>
          <button type="button" onClick={() => setSelectedProduct(null)} className="hover:text-slate-900 cursor-pointer">
            Produtos
          </button>
          <span>|</span>
          <span>Polo</span>
          <span>|</span>
          <span className="text-slate-900 font-semibold">{prod.name}</span>
        </div>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Gallery Grid 1:1 */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative aspect-square bg-slate-100 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                      activePhotoIndex === idx ? 'border-[#081b33] ring-2 ring-[#081b33]/20' : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${prod.name} - foto ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Details */}
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <a href="#avaliacoes" className="flex items-center gap-2 hover:underline">
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-700 underline">{prod.ratingCount} avaliações</span>
                    <span className="text-xs text-slate-400">· 5 de 5</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(prod.id)}
                    aria-label="Favoritar produto"
                    className="p-2 rounded-full border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${favorites[prod.id] ? 'fill-red-500 text-red-500' : 'text-slate-600'}`} />
                  </button>
                </div>

                <h1 className="text-2xl font-bold text-slate-900">{prod.name}</h1>

                <span className="inline-block px-2.5 py-0.5 rounded bg-red-100 text-red-600 text-xs font-bold">
                  {prod.discountPercent}
                </span>
              </div>

              <div className="space-y-1.5 pb-4 border-b border-slate-200">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-base text-slate-400 line-through">
                    R$ {prod.originalPrice.toFixed(2).replace('.', ',')}
                  </span>
                  <span className="text-2xl font-black text-emerald-600">
                    R$ {prod.discountPrice.toFixed(2).replace('.', ',')}{' '}
                    <span className="text-xs font-normal text-slate-700">no pix</span>
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  com o cupom <strong className="text-[#081b33]">NATALMIRANTE</strong>
                </p>
                <p className="text-xs text-slate-500">
                  Atacado (10+ uni): <strong className="text-emerald-700">R$ {prod.price.toFixed(2).replace('.', ',')}</strong> por peça
                </p>
                <div className="pt-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-slate-200 bg-slate-50 text-xs text-slate-700">
                    <strong>NATALMIRANTE</strong> para <strong>10% OFF</strong>
                  </span>
                </div>
              </div>

              {/* Quantity Table */}
              <div className="space-y-2">
                <p className="text-sm font-bold text-slate-900">Compre em quantidade e economize!</p>
                <div className="border border-slate-300 rounded-lg overflow-hidden text-xs">
                  <div className="grid grid-cols-2 bg-slate-100 font-bold text-slate-800 border-b border-slate-300">
                    <div className="py-2 px-3 text-center border-r border-slate-300">Quantidade</div>
                    <div className="py-2 px-3 text-center">Preço Unidade *</div>
                  </div>
                  {[
                    { qty: '10+', price: prod.price.toFixed(2).replace('.', ',') },
                    { qty: '30+', price: (prod.price - 2.4).toFixed(2).replace('.', ',') },
                    { qty: '50+', price: (prod.price - 4.1).toFixed(2).replace('.', ',') },
                    { qty: '100+', price: (prod.price - 5.9).toFixed(2).replace('.', ',') },
                  ].map((row, idx) => (
                    <div key={idx} className="grid grid-cols-2 border-b last:border-b-0 border-slate-200 text-slate-700">
                      <div className="py-1.5 px-3 text-center border-r border-slate-200 font-medium">{row.qty}</div>
                      <div className="py-1.5 px-3 text-center font-semibold">R$ {row.price}</div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] font-bold text-slate-700">* Desconto aplicado automaticamente no carrinho</p>
              </div>

              {/* Color Swatches */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800">
                  Cor: <span className="font-normal text-slate-600">{prod.shortColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {POLO_PRODUCTS.map((swatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      title={swatch.name}
                      onClick={() => openProductDetail(swatch)}
                      className={`w-7 h-7 rounded-full border cursor-pointer transition-transform ${
                        swatch.id === prod.id
                          ? 'ring-2 ring-offset-2 ring-red-600 border-white scale-110'
                          : 'border-slate-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.swatchHex }}
                    />
                  ))}
                </div>
              </div>

              {/* Size Selectors */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Tamanho (Atacado mín. 10 peças):</span>
                  <span className="text-xs font-bold text-emerald-700">Selecionadas: {totalDetailQty} uni</span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {SIZES.map((sz) => {
                    const qty = getSizeQty(prod.id, sz);
                    return (
                      <div key={sz} className="border border-slate-300 rounded-lg p-2 flex flex-col items-center gap-1.5 bg-slate-50">
                        <span className="text-xs font-black text-slate-900">{sz}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSizeQtyChange(prod.id, sz, -1)}
                            disabled={qty === 0}
                            className="w-6 h-6 rounded bg-white border border-slate-200 disabled:opacity-30 flex items-center justify-center font-bold cursor-pointer text-xs"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-4 text-center text-xs font-black">{qty}</span>
                          <button
                            type="button"
                            onClick={() => handleSizeQtyChange(prod.id, sz, 1)}
                            className="w-6 h-6 rounded bg-[#081b33] text-white flex items-center justify-center font-bold cursor-pointer text-xs"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAddDetailToCart(prod)}
                disabled={totalDetailQty === 0}
                className="w-full py-3.5 rounded-lg bg-[#2fa866] hover:bg-[#269357] disabled:opacity-50 text-white font-black text-sm transition-all shadow cursor-pointer flex items-center justify-center gap-2"
              >
                <span>ADICIONAR AO CARRINHO ({totalDetailQty})</span>
              </button>

              <div className="space-y-3 pt-2 text-xs text-slate-600 divide-y divide-slate-200">
                <div className="pt-2">
                  <p className="font-bold text-emerald-700">Chegará entre 8 de jan. e 14 de jan.</p>
                </div>
                <div className="pt-2">
                  <p className="font-bold text-emerald-700">Frete grátis</p>
                  <p>A partir de R$ 250,00</p>
                </div>
                <div className="pt-2">
                  <p className="font-bold text-emerald-700">Devolução grátis</p>
                  <p>Você tem 7 dias a partir da data de recebimento.</p>
                </div>
                <div className="pt-3 space-y-2">
                  <p className="font-bold text-slate-900">Calcular frete e prazo</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={cepInput}
                      onChange={(e) => setCepInput(e.target.value)}
                      placeholder="00000-000"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setCepResult('PAC Grátis em compras acima de R$ 250,00 · Entrega estimada em 5 dias úteis')}
                      className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded cursor-pointer"
                    >
                      CALCULAR
                    </button>
                  </div>
                  {cepResult && <p className="text-emerald-700 font-semibold">{cepResult}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Características */}
          <div className="py-8 border-t border-slate-200 text-center space-y-6">
            <h2 className="text-base font-black tracking-wide uppercase text-slate-900">CARACTERÍSTICAS</h2>
            <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto text-xs text-slate-700">
              <div className="flex flex-col items-center gap-2">
                <ShieldCheck className="w-8 h-8 text-slate-800 stroke-[1.5]" />
                <span>50% Poliéster e 50% Algodão</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Shirt className="w-8 h-8 text-slate-800 stroke-[1.5]" />
                <span>Conforto e Elegância</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Ruler className="w-8 h-8 text-slate-800 stroke-[1.5]" />
                <span>Fio 30.1</span>
              </div>
            </div>
          </div>

          {/* Accordions */}
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
            {ACCORDION_ITEMS.map((item) => {
              const isOpen = openAccordion === item.key;
              return (
                <div key={item.key}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? null : item.key)}
                    className="w-full px-5 py-4 flex items-center justify-between text-sm font-bold text-slate-900 cursor-pointer hover:bg-slate-50"
                  >
                    <span>{item.title}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed">{item.content}</div>}
                </div>
              );
            })}
          </div>

          {/* App Mirante Banner */}
          <div className="bg-[#0b1f3a] text-white rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
              <span className="tracking-wider">APP MIRANTE</span>
              <span className="text-slate-400">•</span>
              <span>20% OFF com o cupom</span>
              <span className="bg-white text-[#0b1f3a] px-3 py-1 rounded font-black text-xs">APPMIRANTE</span>
            </div>
            <span className="text-xs font-bold tracking-wider uppercase text-amber-300">BAIXAR O APP</span>
          </div>

          {/* REVIEWS SECTION (4.248 AVALIAÇÕES EM 254 ABAS) */}
          <section id="avaliacoes" className="space-y-6 pt-4 scroll-mt-20">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-black text-slate-900">5,0</span>
                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Baseando-se em {(TOTAL_REVIEW_COUNT + customReviews.length).toLocaleString('pt-BR')} avaliações
              </p>
            </div>

            <div className="space-y-2 max-w-xl">
              {RATING_BARS.map((bar) => (
                <div key={bar.stars} className="flex items-center gap-3 text-xs text-slate-600">
                  <span className="w-16 shrink-0">
                    {bar.stars} {bar.stars === 1 ? 'estrela' : 'estrelas'}
                  </span>
                  <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${bar.percent}%` }} />
                  </div>
                  <span className="w-8 text-right shrink-0">{bar.percent}%</span>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowReviewForm((prev) => !prev)}
                className="px-6 py-3 rounded-lg bg-[#0b1f3a] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                ADICIONAR UMA AVALIAÇÃO
              </button>
            </div>

            {showReviewForm && (
              <form onSubmit={handleAddReview} className="p-4 border border-slate-200 rounded-xl space-y-3 bg-slate-50 max-w-xl">
                <p className="text-xs font-bold text-slate-900">Escreva sua avaliação</p>
                <input
                  type="text"
                  required
                  value={newReviewName}
                  onChange={(e) => setNewReviewName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <textarea
                  required
                  rows={3}
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Conte o que achou da qualidade e do caimento..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Enviar Avaliação
                </button>
              </form>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReviewStarFilter('all');
                    setReviewPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    reviewStarFilter === 'all'
                      ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Todas
                </button>
                {[5, 4, 3, 2, 1].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setReviewStarFilter(st as 5 | 4 | 3 | 2 | 1);
                      setReviewPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      reviewStarFilter === st
                        ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {st} ★
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setReviewStarFilter('photos');
                    setReviewPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                    reviewStarFilter === 'photos'
                      ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Com fotos e vídeos</span>
                </button>
              </div>

              <select
                aria-label="Ordenar avaliações"
                value={reviewSort}
                onChange={(e) => {
                  setReviewSort(e.target.value as 'featured' | 'recent' | 'highest' | 'lowest');
                  setReviewPage(1);
                }}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-slate-300 bg-white text-slate-800 cursor-pointer self-start sm:self-auto"
              >
                <option value="featured">Em destaque</option>
                <option value="recent">Mais recentes</option>
                <option value="highest">Maior avaliação</option>
                <option value="lowest">Menor avaliação</option>
              </select>
            </div>

            <div className="space-y-6 divide-y divide-slate-200">
              {visibleReviews.map((rev) => (
                <div key={rev.id} className="pt-6 first:pt-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-sm text-slate-900">{rev.name}</span>
                      {rev.verified && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          ✓ VERIFICADO
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{rev.date}</span>
                  </div>

                  <div className="flex items-center text-amber-500">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>

                  {rev.comment && (
                    <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
                  )}

                  {rev.photo && (
                    <img
                      src={rev.photo}
                      alt={`Foto da avaliação de ${rev.name}`}
                      className="w-20 h-20 rounded-xl object-cover object-top border border-slate-200 shadow-sm mt-2"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* 254 Pages Pagination */}
            <div className="pt-6 pb-8 border-t border-slate-200 flex flex-col items-center gap-4">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  aria-label="Página anterior"
                  disabled={safeReviewPage <= 1}
                  onClick={() => goToReviewPage(safeReviewPage - 1)}
                  className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {paginationTokens.map((token, idx) =>
                  token === 'ellipsis' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-xs text-slate-500 select-none">
                      ...
                    </span>
                  ) : (
                    <button
                      key={token}
                      type="button"
                      onClick={() => goToReviewPage(token)}
                      className={`min-w-[36px] h-9 px-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        safeReviewPage === token
                          ? 'bg-[#0b1f3a] text-white border-[#0b1f3a]'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {token}
                    </button>
                  )
                )}

                <button
                  type="button"
                  aria-label="Próxima página"
                  disabled={safeReviewPage >= totalReviewPages}
                  onClick={() => goToReviewPage(safeReviewPage + 1)}
                  className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseInt(jumpPageInput, 10);
                  if (!Number.isNaN(parsed)) {
                    goToReviewPage(parsed);
                    setJumpPageInput('');
                  }
                }}
                className="flex items-center gap-2 text-xs text-slate-500"
              >
                <span>
                  Aba <strong>{safeReviewPage}</strong> de <strong>{totalReviewPages}</strong>
                </span>
                <span>·</span>
                <label htmlFor="jump-review-page" className="text-slate-600">
                  Ir para aba:
                </label>
                <input
                  id="jump-review-page"
                  type="number"
                  min={1}
                  max={totalReviewPages}
                  value={jumpPageInput}
                  onChange={(e) => setJumpPageInput(e.target.value)}
                  placeholder={`1-${totalReviewPages}`}
                  className="w-16 px-2 py-1 border border-slate-300 rounded text-xs text-center text-slate-900"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                >
                  Ir
                </button>
              </form>
            </div>
          </section>
        </main>

        <MiranteFooter
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setSelectedProduct(null);
          }}
          onSelectPoloPreta={() => openProductDetail(POLO_PRODUCTS[0])}
        />

        {/* Sticky Bottom Buy Bar */}
        <div className="sticky bottom-0 z-40 bg-white border-t border-slate-200 py-3 px-4 shadow-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src={prod.image} alt={prod.name} className="w-11 h-11 rounded-lg object-cover object-top shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{prod.name}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] text-slate-400 line-through">
                  R$ {prod.originalPrice.toFixed(2).replace('.', ',')}
                </span>
                <span className="text-sm font-black text-emerald-600">
                  R$ {prod.discountPrice.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (totalDetailQty > 0) {
                handleAddDetailToCart(prod, false);
              } else {
                handleQuickAddSingle(prod, 'M');
              }
              goToInSiteCheckout();
            }}
            className="px-6 py-3 rounded-lg bg-[#2fa866] hover:bg-[#269357] text-white font-black text-xs transition-all shadow cursor-pointer shrink-0"
          >
            COMPRAR
          </button>
        </div>

        {renderCheckoutModal()}
      </div>
    );
  }

  // ==================== CATALOG VIEW (23 POLOS 1x1) ====================
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased font-sans">
      <div className="bg-[#081b33] text-white text-xs py-2 px-4 text-center tracking-wide font-medium flex items-center justify-center gap-2">
        <Truck className="w-3.5 h-3.5 text-amber-400" />
        <span>
          <strong>FRETE GRÁTIS</strong> a partir de R$ 250,00 em todo o site
        </span>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <a href="/mirante" className="text-2xl font-serif font-semibold tracking-tight text-[#081b33]">
              MIRANTE
            </a>
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-700">
              <button
                type="button"
                onClick={() => setSelectedCategory('Masculina')}
                className={`cursor-pointer transition-colors ${
                  selectedCategory === 'Masculina' ? 'text-[#081b33] font-bold border-b-2 border-[#081b33] pb-1' : 'hover:text-red-600'
                }`}
              >
                Masculino
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('Feminina')}
                className={`cursor-pointer transition-colors ${
                  selectedCategory === 'Feminina' ? 'text-[#081b33] font-bold border-b-2 border-[#081b33] pb-1' : 'hover:text-red-600'
                }`}
              >
                Feminino
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('Todas')}
                className={`cursor-pointer transition-colors ${
                  selectedCategory === 'Todas' ? 'text-[#081b33] font-bold border-b-2 border-[#081b33] pb-1' : 'hover:text-red-600'
                }`}
              >
                Uniforme
              </button>
              <span className="bg-amber-400 text-slate-900 font-bold px-2.5 py-1 rounded-md">Personalização</span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden lg:block w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="O que você está procurando?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-100 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#081b33]"
              />
            </div>

            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-500 uppercase font-bold">Atacado 10+ uni</p>
              <p className="text-xs font-black text-slate-900">{totalItemsCount} / 10 peças</p>
            </div>

            <button
              type="button"
              onClick={() => setCheckoutModalOpen(true)}
              className="relative px-3.5 py-2 rounded-xl bg-[#081b33] hover:bg-slate-800 text-white transition-all cursor-pointer flex items-center gap-2 shadow"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-black px-1.5 py-0.5 rounded bg-white text-[#081b33]">
                {totalItemsCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Natal Mirante Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-[#0d3b26]">
          <img
            src={IMG_BANNER_NATAL}
            alt="Natal Mirante - Use o cupom NATALMIRANTE"
            className="w-full h-24 sm:h-36 object-cover"
          />
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Breadcrumb + Filters + Wholesale Status */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span>Home</span>
              <span>|</span>
              <span className="font-semibold text-slate-900">Produtos ({filteredProducts.length})</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['Todas', 'Masculina', 'Feminina'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#081b33] text-white border-[#081b33]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat === 'Todas' ? 'UNIFORME · TODAS (23)' : cat}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-3 ${
              isUnlocked
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              {isUnlocked
                ? `Pedido Atacado Liberado (${totalItemsCount} peças)`
                : `Atacado 10+ peças · Faltam ${remainingNeeded} peça(s)`}
            </span>
          </div>
        </div>

        {/* 1:1 Catalog Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id}
              onClick={() => openProductDetail(prod)}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div>
                {/* 1:1 Square Individual Shirt Photo */}
                <div className="relative aspect-square bg-slate-100 overflow-hidden">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />

                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase tracking-wider shadow">
                    {prod.discountPercent}
                  </span>

                  <button
                    type="button"
                    aria-label={`Favoritar ${prod.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(prod.id);
                    }}
                    className="absolute top-10 right-2.5 w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${favorites[prod.id] ? 'fill-red-500 text-red-500' : 'text-slate-600'}`}
                    />
                  </button>

                  <div className="absolute bottom-2.5 left-2.5 bg-[#081b33]/95 text-white px-2.5 py-1 rounded-md text-[11px] font-bold shadow flex items-center gap-1.5">
                    <span>R$ {prod.price.toFixed(2).replace('.', ',')}</span>
                    <span className="text-slate-400">|</span>
                    <span className="font-normal">10+ uni</span>
                  </div>
                </div>

                {/* Card Copy */}
                <div className="p-3.5 space-y-2">
                  <h3 className="text-xs sm:text-sm font-medium text-slate-900 line-clamp-2 min-h-[36px]">
                    {prod.name}
                  </h3>

                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                    <span className="text-[11px] text-slate-500 ml-1">({prod.ratingCount})</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-400 line-through">
                      R$ {prod.originalPrice.toFixed(2).replace('.', ',')}
                    </span>
                    <span className="text-xs font-black text-emerald-700">
                      R$ {prod.discountPrice.toFixed(2).replace('.', ',')}
                    </span>
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                      {prod.discountPercent}
                    </span>
                  </div>

                  <div className="pt-0.5">
                    <span className="inline-block text-[10px] font-semibold text-slate-700 border border-slate-200 rounded px-2 py-0.5 bg-slate-50">
                      <strong>NATALMIRANTE</strong> 10% OFF
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <MiranteFooter
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        onSelectPoloPreta={() => openProductDetail(POLO_PRODUCTS[0])}
      />

      <button
        type="button"
        onClick={() => setCheckoutModalOpen(true)}
        aria-label="Abrir sacola de compras"
        className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-2xl transition-all transform hover:scale-110 flex items-center justify-center cursor-pointer"
      >
        <MessageCircle className="w-7 h-7" />
      </button>

      {renderCheckoutModal()}
    </div>
  );
}
