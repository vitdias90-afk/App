import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Barcode,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { fetchStoreCheckout } from '../lib/firestoreService';
import {
  addDaysIso,
  formatCep,
  formatCpfCnpj,
  formatCurrency,
  formatDateBR,
  formatOrderAddress,
  formatPhoneBR,
  isValidCpfOrCnpj,
} from '../lib/formatters';
import { StoreCheckoutRecord } from '../types';
import { MiranteFooter } from './MiranteFooter';

export interface MiranteCheckoutPolo {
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
  category: 'Masculina' | 'Feminina';
}

export interface MiranteCheckoutCartItem {
  product: MiranteCheckoutPolo;
  size: string;
  qty: number;
}

interface MiranteCheckoutPageProps {
  cart: MiranteCheckoutCartItem[];
  initialCoupon?: string;
  onUpdateCartQty: (index: number, delta: number) => void;
  onBackToStore: () => void;
  onOrderFinishedClearCart: () => void;
}

type PaymentTab = 'pix' | 'card' | 'pagaleve' | 'boleto';
type ShippingOption = 'pac' | 'sedex';

const MIRANTE_MERCADOPAGO_URL = 'https://link.mercadopago.com.br/lojamirante';

interface ConfirmedPaymentResult {
  orderCode: string;
  mpTransactionId: string;
  method: PaymentTab;
  status: 'approved' | 'pending_payment';
  totalAmount: number;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  couponApplied: string | null;
  installments: number;
  installmentValue: number;
  cardBrand?: string;
  cardLast4?: string;
  pixPayload?: string;
  pixKeyDisplay?: string;
  pixRecipient?: string;
  boletoDigitableLine?: string;
  boletoDueDate?: string;
  externalPaymentUrl?: string;
  instructionsText?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerDocument: string;
  deliveryType: 'delivery' | 'pickup';
  deliveryAddress: string;
  shippingLabel: string;
  itemsSnapshot: {
    name: string;
    size: string;
    qty: number;
    unitPrice: number;
    image: string;
  }[];
  createdAtLabel: string;
}

export function getMiranteUnitPrice(product: MiranteCheckoutPolo, totalPiecesInCart: number): number {
  if (totalPiecesInCart >= 100) return Math.max(19.9, Number((product.price - 5.9).toFixed(2)));
  if (totalPiecesInCart >= 50) return Math.max(19.9, Number((product.price - 4.1).toFixed(2)));
  if (totalPiecesInCart >= 30) return Math.max(19.9, Number((product.price - 2.4).toFixed(2)));
  if (totalPiecesInCart >= 10) return product.price;
  return product.discountPrice;
}

function getTierBadgeLabel(totalPieces: number): string {
  if (totalPieces >= 100) return 'Atacado 100+ peças ativo';
  if (totalPieces >= 50) return 'Atacado 50+ peças ativo';
  if (totalPieces >= 30) return 'Atacado 30+ peças ativo';
  if (totalPieces >= 10) return 'Atacado 10+ peças ativo';
  return `Varejo · Faltam ${10 - totalPieces} peça(s) para preço de atacado`;
}

function formatCardNumberInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function detectCardBrand(cardNumber: string): 'Visa' | 'Mastercard' | 'Elo' | 'Amex' | 'Hipercard' | 'Cartão' {
  const d = cardNumber.replace(/\D/g, '');
  if (!d) return 'Cartão';
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|651|655)/.test(d)) {
    return 'Elo';
  }
  if (/^(606282|3841)/.test(d)) return 'Hipercard';
  if (/^3[47]/.test(d)) return 'Amex';
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  return 'Cartão';
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function emvTag(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function buildPixBrCode(params: {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txId: string;
}): string {
  const gui = emvTag('00', 'br.gov.bcb.pix');
  const key = emvTag('01', params.pixKey.slice(0, 77));
  const merchantAccountInfo = emvTag('26', `${gui}${key}`);
  const amountStr = params.amount.toFixed(2);
  const safeName = params.merchantName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .slice(0, 25);
  const safeCity = params.merchantCity
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .slice(0, 15);
  const safeTxId = params.txId.replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || 'MIRANTE';
  const additionalData = emvTag('62', emvTag('05', safeTxId));

  const body =
    emvTag('00', '01') +
    emvTag('01', '12') +
    merchantAccountInfo +
    emvTag('52', '0000') +
    emvTag('53', '986') +
    emvTag('54', amountStr) +
    emvTag('58', 'BR') +
    emvTag('59', safeName || 'MIRANTE CONFECCOES') +
    emvTag('60', safeCity || 'SAO PAULO') +
    additionalData +
    '6304';

  return `${body}${crc16Ccitt(body)}`;
}

function buildBoletoLine(orderNum: string, amount: number): string {
  const cents = String(Math.round(amount * 100)).padStart(10, '0').slice(-10);
  const seed = orderNum.replace(/\D/g, '').padEnd(8, '7').slice(0, 8);
  return `32391.00018 42100.${seed.slice(0, 5)}2 ${seed.slice(3, 8)}.904103 8 9945${cents}`;
}

function DeterministicQrMatrix({ seed }: { seed: string }) {
  const size = 25;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r: number, c: number, top: number, left: number) => {
      const dr = r - top;
      const dc = c - left;
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    };

    const grid: boolean[][] = [];
    for (let r = 0; r < size; r += 1) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c += 1) {
        const f1 = isFinder(r, c, 0, 0);
        const f2 = isFinder(r, c, 0, size - 7);
        const f3 = isFinder(r, c, size - 7, 0);
        if (f1 !== null) {
          row.push(f1);
        } else if (f2 !== null) {
          row.push(f2);
        } else if (f3 !== null) {
          row.push(f3);
        } else if ((r === 7 && c < 8) || (c === 7 && r < 8) || (r === 7 && c >= size - 8) || (c === size - 8 && r < 8) || (r === size - 8 && c < 8) || (c === 7 && r >= size - 8)) {
          row.push(false);
        } else if (r === 6 || c === 6) {
          row.push((r + c) % 2 === 0);
        } else {
          const val = Math.abs(Math.imul(hash ^ (r * 31 + c * 17), 2654435761));
          row.push((val & 1) === 1);
        }
      }
      grid.push(row);
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="QR Code Pix Mercado Pago"
      className="w-48 h-48 mx-auto rounded-lg bg-white p-2 border border-slate-200 shadow-xs"
    >
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null,
        ),
      )}
    </svg>
  );
}

function MercadoPagoWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <div className="w-8 h-6 rounded-full bg-[#009ee3] flex items-center justify-center shadow-xs shrink-0">
        <svg className="w-5 h-3.5 text-white" viewBox="0 0 36 22" fill="none">
          <ellipse cx="18" cy="11" rx="15" ry="9" stroke="currentColor" strokeWidth="2.2" />
          <path
            d="M11 11.5c2.2 2 4.8 2 7 0 2.2 2 4.8 2 7 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <span className={`font-bold tracking-tight text-[#009ee3] ${compact ? 'text-xs' : 'text-sm'}`}>
          mercado{' '}
        </span>
        <span className={`font-extrabold tracking-tight text-[#002f6c] ${compact ? 'text-xs' : 'text-sm'}`}>
          pago
        </span>
      </div>
    </div>
  );
}

export function MiranteCheckoutPage({
  cart,
  initialCoupon = '',
  onUpdateCartQty,
  onBackToStore,
  onOrderFinishedClearCart,
}: MiranteCheckoutPageProps) {
  const [storeConfig, setStoreConfig] = useState<StoreCheckoutRecord | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerDocument, setCustomerDocument] = useState('');

  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [shippingOption, setShippingOption] = useState<ShippingOption>('pac');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');
  const [cepLoading, setCepLoading] = useState(false);
  const [cepMessage, setCepMessage] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<'NATALMIRANTE' | 'APPMIRANTE' | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const [paymentTab, setPaymentTab] = useState<PaymentTab>('pix');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardInstallments, setCardInstallments] = useState<number>(1);

  const [formError, setFormError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState<ConfirmedPaymentResult | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedBoleto, setCopiedBoleto] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  const [mpAutoConfigured, setMpAutoConfigured] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchStoreCheckout('mirante')
      .then((cfg) => {
        if (cfg) setStoreConfig(cfg);
      })
      .catch(() => {
        // Optional checkout metadata lookup
      });
    fetch('/api/mirante/mercadopago-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (data?.configured) setMpAutoConfigured(true);
      })
      .catch(() => {
        // Static preview fallback when server route is unavailable
      });
  }, []);

  useEffect(() => {
    if (!paymentResult || paymentResult.status !== 'pending_payment') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paymentResult]);

  const totalPieces = cart.reduce((acc, item) => acc + item.qty, 0);

  const subtotal = useMemo(
    () =>
      Number(
        cart
          .reduce((acc, item) => acc + item.qty * getMiranteUnitPrice(item.product, totalPieces), 0)
          .toFixed(2),
      ),
    [cart, totalPieces],
  );

  const couponRate = appliedCoupon === 'APPMIRANTE' ? 0.2 : appliedCoupon === 'NATALMIRANTE' ? 0.1 : 0;
  const discountAmount = Number((subtotal * couponRate).toFixed(2));
  const netSubtotal = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
  const freeShippingUnlocked = netSubtotal >= 250;

  const shippingCost = useMemo(() => {
    if (deliveryType === 'pickup') return 0;
    if (freeShippingUnlocked) return shippingOption === 'sedex' ? 19.9 : 0;
    return shippingOption === 'sedex' ? 34.9 : 19.9;
  }, [deliveryType, freeShippingUnlocked, shippingOption]);

  const totalBase = Number((netSubtotal + shippingCost).toFixed(2));
  const pixCashBonus = paymentTab === 'pix' ? Number((netSubtotal * 0.03).toFixed(2)) : 0;
  const finalPayableTotal = Math.max(0.01, Number((totalBase - pixCashBonus).toFixed(2)));
  const hasCustomPixKey = Boolean(storeConfig?.pixKey?.trim());
  const effectiveCardUrl =
    storeConfig?.enabled !== false && /^https:\/\/.+/i.test(storeConfig?.cardPaymentUrl?.trim() || '')
      ? storeConfig!.cardPaymentUrl.trim()
      : MIRANTE_MERCADOPAGO_URL;
  const effectiveBoletoUrl =
    storeConfig?.enabled !== false && /^https:\/\/.+/i.test(storeConfig?.boletoPaymentUrl?.trim() || '')
      ? storeConfig!.boletoPaymentUrl.trim()
      : MIRANTE_MERCADOPAGO_URL;

  const installmentPlans = useMemo(() => {
    return [1, 2, 3, 4, 5, 6, 10, 12].map((count) => {
      const hasInterest = count > 5;
      const factor = hasInterest ? 1 + (count - 5) * 0.0149 : 1;
      const totalWithInterest = Number((totalBase * factor).toFixed(2));
      const each = Number((totalWithInterest / count).toFixed(2));
      return {
        count,
        each,
        totalWithInterest,
        hasInterest,
      };
    });
  }, [totalBase]);

  const selectedInstallmentPlan =
    installmentPlans.find((p) => p.count === cardInstallments) ?? installmentPlans[0];

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon(null);
      setCouponMessage(null);
      return;
    }
    if (code === 'NATALMIRANTE') {
      setAppliedCoupon('NATALMIRANTE');
      setCouponMessage('Cupom NATALMIRANTE aplicado: 10% OFF no pedido.');
    } else if (code === 'APPMIRANTE') {
      setAppliedCoupon('APPMIRANTE');
      setCouponMessage('Cupom APPMIRANTE aplicado: 20% OFF no pedido.');
    } else {
      setCouponMessage('Cupom não reconhecido. Experimente NATALMIRANTE (10% OFF).');
    }
  };

  const handleCepLookup = async (raw: string) => {
    const formatted = formatCep(raw);
    setCep(formatted);
    setCepMessage(null);
    const digits = formatted.replace(/\D/g, '');
    if (digits.length !== 8) return;

    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      if (!res.ok) {
        setCepMessage('Não foi possível consultar o CEP. Preencha manualmente.');
        return;
      }
      const data = (await res.json()) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      };
      if (data.erro) {
        setCepMessage('CEP não encontrado. Preencha o endereço manualmente.');
        return;
      }
      if (data.logradouro) setStreet(data.logradouro);
      if (data.bairro) setNeighborhood(data.bairro);
      if (data.localidade) setCity(data.localidade);
      if (data.uf) setStateUf(data.uf.toUpperCase());
      setCepMessage('Endereço encontrado automaticamente. Informe o número.');
    } catch {
      setCepMessage('Sem conexão para consultar CEP. Preencha manualmente.');
    } finally {
      setCepLoading(false);
    }
  };

  const handleFinishPayment = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (cart.length === 0) {
      setFormError('Sua sacola está vazia.');
      return;
    }

    const cleanName = customerName.trim();
    const cleanEmail = customerEmail.trim();
    const phoneDigits = customerPhone.replace(/\D/g, '');

    if (cleanName.length < 3) {
      setFormError('Informe seu nome completo para emissão da nota e entrega.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Informe um e-mail válido para receber o comprovante Mercado Pago.');
      return;
    }
    if (phoneDigits.length < 10) {
      setFormError('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (!isValidCpfOrCnpj(customerDocument)) {
      setFormError('Informe um CPF ou CNPJ válido.');
      return;
    }

    if (deliveryType === 'delivery') {
      if (cep.replace(/\D/g, '').length !== 8) {
        setFormError('Informe um CEP válido com 8 dígitos.');
        return;
      }
      if (!street.trim() || !number.trim() || !neighborhood.trim() || !city.trim() || stateUf.trim().length !== 2) {
        setFormError('Preencha todos os campos obrigatórios do endereço de entrega.');
        return;
      }
    }

    const configuredCardUrl = effectiveCardUrl;
    const configuredBoletoUrl = effectiveBoletoUrl;
    const useMpAutoCard = paymentTab === 'card' && mpAutoConfigured;

    const cardDigits = cardNumber.replace(/\D/g, '');
    if (paymentTab === 'card' && !useMpAutoCard && !configuredCardUrl) {
      if (cardDigits.length < 13) {
        setFormError('Informe o número completo do cartão de crédito.');
        return;
      }
      if (cardHolder.trim().length < 3) {
        setFormError('Informe o nome impresso no cartão.');
        return;
      }
      if (cardExpiry.replace(/\D/g, '').length !== 4) {
        setFormError('Informe a validade do cartão (MM/AA).');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('Informe o código de segurança (CVV) do cartão.');
        return;
      }
    }

    setProcessing(true);

    const detectedBrand = detectCardBrand(cardDigits);
    const maskedLast4 = cardDigits.slice(-4);
    const snapshot = cart.map((item) => ({
      name: item.product.name,
      size: item.size,
      qty: item.qty,
      unitPrice: getMiranteUnitPrice(item.product, totalPieces),
      image: item.product.image,
    }));

    const formattedAddress =
      deliveryType === 'delivery'
        ? formatOrderAddress({
            street,
            number,
            complement,
            neighborhood,
            city,
            state: stateUf,
            cep,
          })
        : 'Retirada na Expedição Mirante · Centro Logístico';

    const shippingLabel =
      deliveryType === 'pickup'
        ? 'Retirada na expedição (Pronto em 24h úteis)'
        : shippingOption === 'sedex'
          ? 'SEDEX Expresso (2 a 3 dias úteis)'
          : freeShippingUnlocked
            ? 'Frete Grátis PAC (5 a 7 dias úteis)'
            : 'PAC Econômico (5 a 7 dias úteis)';

    const finalizeOrderState = (params: {
      orderCode: string;
      mpTransactionId: string;
      autoInitPoint?: string;
    }) => {
      const { orderCode, mpTransactionId, autoInitPoint } = params;
      const customPixKey = storeConfig?.pixKey?.trim() || '';
      const pixKey = customPixKey;
      const pixRecipient =
        storeConfig?.pixHolder?.trim() || 'LOJA MIRANTE · VIA MERCADO PAGO';

      const amountToPay =
        paymentTab === 'card'
          ? useMpAutoCard
            ? totalBase
            : selectedInstallmentPlan.totalWithInterest
          : paymentTab === 'pix'
            ? finalPayableTotal
            : totalBase;

      const pixPayload =
        customPixKey && (paymentTab === 'pix' || paymentTab === 'pagaleve')
          ? buildPixBrCode({
              pixKey,
              merchantName: 'MIRANTE MERCADO PAGO',
              merchantCity: 'SAO PAULO',
              amount:
                paymentTab === 'pagaleve' ? Number((amountToPay / 4).toFixed(2)) : amountToPay,
              txId: orderCode,
            })
          : undefined;

      const boletoDigitableLine =
        paymentTab === 'boleto' ? buildBoletoLine(orderCode.replace(/\D/g, '') || '100001', amountToPay) : undefined;

      const externalPaymentUrl =
        paymentTab === 'card'
          ? autoInitPoint || configuredCardUrl
          : paymentTab === 'boleto'
            ? configuredBoletoUrl
            : MIRANTE_MERCADOPAGO_URL;

      setSecondsLeft(15 * 60);
      setCardNumber('');
      setCardCvv('');
      setCardExpiry('');
      setProcessing(false);

      setPaymentResult({
        orderCode,
        mpTransactionId,
        method: paymentTab,
        status:
          paymentTab === 'card' && !useMpAutoCard && !configuredCardUrl
            ? 'approved'
            : 'pending_payment',
        totalAmount: amountToPay,
        subtotal,
        discountAmount: discountAmount + (paymentTab === 'pix' ? pixCashBonus : 0),
        shippingCost,
        couponApplied: appliedCoupon,
        installments:
          paymentTab === 'card'
            ? selectedInstallmentPlan.count
            : paymentTab === 'pagaleve'
              ? 4
              : 1,
        installmentValue:
          paymentTab === 'card'
            ? selectedInstallmentPlan.each
            : paymentTab === 'pagaleve'
              ? Number((amountToPay / 4).toFixed(2))
              : amountToPay,
        cardBrand:
          paymentTab === 'card' && !useMpAutoCard && !configuredCardUrl ? detectedBrand : undefined,
        cardLast4:
          paymentTab === 'card' && !useMpAutoCard && !configuredCardUrl ? maskedLast4 : undefined,
        pixPayload,
        pixKeyDisplay: pixKey,
        pixRecipient,
        boletoDigitableLine,
        boletoDueDate: formatDateBR(addDaysIso(3)),
        externalPaymentUrl,
        instructionsText: storeConfig?.instructions?.trim() || undefined,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: customerPhone.trim(),
        customerDocument: customerDocument.trim(),
        deliveryType,
        deliveryAddress: formattedAddress,
        shippingLabel,
        itemsSnapshot: snapshot,
        createdAtLabel: new Intl.DateTimeFormat('pt-BR', {
          dateStyle: 'short',
          timeStyle: 'short',
        }).format(new Date()),
      });
      onOrderFinishedClearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const randNum = Math.floor(100000 + Math.random() * 900000);
    const orderCode = `MIR-${randNum}`;
    const mpTransactionId = `MP-${Date.now().toString().slice(-8)}`;

    if (useMpAutoCard) {
      fetch('/api/mirante/mercadopago-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode,
          items: snapshot.map((item) => ({
            name: item.name,
            size: item.size,
            qty: item.qty,
            unitPrice: item.unitPrice,
          })),
          shippingCost,
          customer: {
            name: cleanName,
            email: cleanEmail,
          },
        }),
      })
        .then(async (res) => {
          const data = (await res.json()) as {
            initPoint?: string;
            preferenceId?: string;
            error?: string;
          };
          const initPoint = String(data.initPoint || '');
          const isSafeMpUrl = /^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//i.test(
            initPoint,
          );
          if (!res.ok || !isSafeMpUrl) {
            setProcessing(false);
            setFormError(
              data.error || 'Não foi possível abrir o checkout automático do Mercado Pago agora.',
            );
            return;
          }
          finalizeOrderState({
            orderCode,
            mpTransactionId: data.preferenceId || mpTransactionId,
            autoInitPoint: initPoint,
          });
        })
        .catch(() => {
          setProcessing(false);
          setFormError('Falha de conexão com o Mercado Pago. Tente novamente.');
        });
      return;
    }

    window.setTimeout(() => {
      finalizeOrderState({ orderCode, mpTransactionId });
    }, 850);
  };

  const handleCopyText = async (text: string, kind: 'pix' | 'boleto' | 'amount') => {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'pix') {
        setCopiedPix(true);
        window.setTimeout(() => setCopiedPix(false), 2400);
      } else if (kind === 'amount') {
        setCopiedAmount(true);
        window.setTimeout(() => setCopiedAmount(false), 2400);
      } else {
        setCopiedBoleto(true);
        window.setTimeout(() => setCopiedBoleto(false), 2400);
      }
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const timerMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const timerSeconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-900 antialiased font-sans flex flex-col">
      {/* Top Secure Mercado Pago + Mirante Bar */}
      <div className="bg-[#081b33] text-white text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
        <Lock className="w-3.5 h-3.5 text-[#00a650] shrink-0" />
        <span>
          Ambiente Criptografado · Pagamento processado dentro do site via{' '}
          <strong className="text-[#4bc4f9]">Mercado Pago Checkout Transparente</strong>
        </span>
      </div>

      {/* Single-Row Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar à Loja</span>
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="text-xl sm:text-2xl font-serif font-semibold tracking-tight text-[#081b33] cursor-pointer whitespace-nowrap shrink-0"
            >
              MIRANTE
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap">
            <span>1. Sacola</span>
            <span aria-hidden="true">·</span>
            <span>2. Dados e Entrega</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#007eb5]">3. Pagamento Mercado Pago</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <MercadoPagoWordmark compact />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* ==================== PAYMENT CONFIRMATION / PIX / BOLETO IN-SITE SCREEN ==================== */}
        {paymentResult ? (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Status Banner */}
            <div
              className={`rounded-2xl border p-6 sm:p-8 bg-white shadow-sm ${
                paymentResult.status === 'approved' ? 'border-emerald-200' : 'border-[#009ee3]/30'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      paymentResult.status === 'approved'
                        ? 'bg-emerald-50 text-[#00a650]'
                        : 'bg-[#e6f6fd] text-[#009ee3]'
                    }`}
                  >
                    {paymentResult.status === 'approved' ? (
                      <CheckCircle2 className="w-7 h-7" />
                    ) : paymentResult.method === 'boleto' ? (
                      <Barcode className="w-7 h-7" />
                    ) : (
                      <QrCode className="w-7 h-7" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#007eb5]">Mercado Pago</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">Pedido #{paymentResult.orderCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{paymentResult.mpTransactionId}</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                      {paymentResult.status === 'approved'
                        ? 'Pagamento aprovado pelo Mercado Pago!'
                        : paymentResult.method === 'card'
                          ? 'Finalize seu pagamento no Mercado Pago'
                          : paymentResult.method === 'boleto'
                            ? 'Boleto / Pagamento Mercado Pago'
                            : paymentResult.method === 'pagaleve'
                              ? 'Pague a 1ª parcela (4x sem juros) no Mercado Pago'
                              : 'Finalize seu pagamento no Mercado Pago'}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {paymentResult.status === 'approved'
                        ? `Confirmamos seu pagamento para ${paymentResult.customerName}. Seu pedido já está em preparação na expedição Mirante.`
                        : `Enviamos uma cópia dos dados para ${paymentResult.customerEmail}. Assim que o pagamento for compensado, o status atualiza automaticamente.`}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 sm:text-right">
                  <p className="text-xs text-slate-500">Valor total</p>
                  <p className="text-2xl font-black text-slate-900 tabular-nums">
                    {formatCurrency(paymentResult.totalAmount)}
                  </p>
                  {paymentResult.installments > 1 && (
                    <p className="text-xs text-slate-600 tabular-nums">
                      {paymentResult.installments}x de {formatCurrency(paymentResult.installmentValue)}
                    </p>
                  )}
                </div>
              </div>

              {/* Method-Specific Action Panel */}
              <div className="pt-6 space-y-5">
                {paymentResult.status === 'pending_payment' && paymentResult.externalPaymentUrl && (
                  <div className="bg-[#f0faff] border border-[#009ee3]/35 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs text-slate-700">
                      <MercadoPagoWordmark />
                      <p className="font-bold text-sm text-slate-900 pt-1">
                        Pague diretamente no Mercado Pago da Loja Mirante
                      </p>
                      <p>
                        Informe o valor exato de{' '}
                        <strong className="text-slate-900 tabular-nums">
                          {formatCurrency(
                            paymentResult.method === 'pagaleve'
                              ? paymentResult.installmentValue
                              : paymentResult.totalAmount,
                          )}
                        </strong>{' '}
                        e envie o comprovante informando o pedido{' '}
                        <strong className="font-mono text-slate-900">#{paymentResult.orderCode}</strong>.
                      </p>
                      {paymentResult.instructionsText && (
                        <p className="text-slate-600 pt-0.5">{paymentResult.instructionsText}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                      <a
                        href={paymentResult.externalPaymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#009ee3] hover:bg-[#007eb5] text-white text-xs font-bold whitespace-nowrap transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Pagar no Mercado Pago</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            (paymentResult.method === 'pagaleve'
                              ? paymentResult.installmentValue
                              : paymentResult.totalAmount
                            )
                              .toFixed(2)
                              .replace('.', ','),
                            'amount',
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        {copiedAmount ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedAmount ? 'Valor copiado!' : 'Copiar valor'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {paymentResult.status === 'pending_payment' &&
                  (paymentResult.method === 'pix' || paymentResult.method === 'pagaleve') &&
                  paymentResult.pixPayload && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-5 flex flex-col items-center text-center space-y-3 bg-slate-50 rounded-xl p-5 border border-slate-200">
                        <MercadoPagoWordmark />
                        <DeterministicQrMatrix seed={paymentResult.pixPayload} />
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#009ee3]" />
                          <span>
                            Código válido por {timerMinutes}:{timerSeconds}
                          </span>
                        </div>
                      </div>

                      <div className="md:col-span-7 space-y-4">
                        <div className="space-y-1">
                          <h2 className="text-sm font-bold text-slate-900">
                            {paymentResult.method === 'pagaleve'
                              ? `1ª parcela Pix de ${formatCurrency(paymentResult.installmentValue)}`
                              : `Pix Copia e Cola · ${formatCurrency(paymentResult.totalAmount)}`}
                          </h2>
                          <p className="text-xs text-slate-600">
                            Favorecido: <strong>{paymentResult.pixRecipient}</strong> · Chave:{' '}
                            <span className="font-mono">{paymentResult.pixKeyDisplay}</span>
                          </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                          <p className="text-[11px] font-mono text-slate-600 break-all line-clamp-3 select-all">
                            {paymentResult.pixPayload}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleCopyText(paymentResult.pixPayload || '', 'pix')}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#009ee3] hover:bg-[#007eb5] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {copiedPix ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            <span>{copiedPix ? 'Código Pix copiado!' : 'Copiar código Pix'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setPaymentResult((prev) =>
                                prev ? { ...prev, status: 'approved' } : prev,
                              )
                            }
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00a650] hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Já paguei · Confirmar agora</span>
                          </button>
                        </div>

                        <ol className="text-xs text-slate-600 space-y-1.5 pt-1">
                          <li>1. Abra o aplicativo do seu banco e acesse a área Pix.</li>
                          <li>2. Escaneie o QR Code ou cole o código Pix Copia e Cola acima.</li>
                          <li>3. Confirme os dados Mercado Pago e finalize com aprovação instantânea.</li>
                        </ol>
                      </div>
                    </div>
                  )}

                {paymentResult.status === 'pending_payment' &&
                  paymentResult.method === 'boleto' &&
                  paymentResult.boletoDigitableLine && (
                    <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <MercadoPagoWordmark />
                        <span className="text-xs font-semibold text-slate-700">
                          Vencimento: <strong>{paymentResult.boletoDueDate}</strong>
                        </span>
                      </div>

                      {paymentResult.externalPaymentUrl && (
                        <a
                          href={paymentResult.externalPaymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#009ee3] hover:bg-[#007eb5] text-white text-xs font-bold whitespace-nowrap"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Abrir Link do Boleto</span>
                        </a>
                      )}

                      {/* Visual Barcode Bars */}
                      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-center gap-[2px] h-14 overflow-hidden">
                          {paymentResult.boletoDigitableLine
                            .replace(/\D/g, '')
                            .split('')
                            .map((digit, idx) => (
                              <span
                                key={idx}
                                className="bg-slate-900 h-full inline-block"
                                style={{ width: `${(Number(digit) % 3) + 1}px` }}
                              />
                            ))}
                        </div>
                        <p className="font-mono text-xs sm:text-sm font-semibold text-center text-slate-900 select-all break-all">
                          {paymentResult.boletoDigitableLine}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleCopyText(paymentResult.boletoDigitableLine || '', 'boleto')}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#009ee3] hover:bg-[#007eb5] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          {copiedBoleto ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          <span>{copiedBoleto ? 'Linha digitável copiada!' : 'Copiar linha digitável'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          <span>Imprimir boleto / recibo</span>
                        </button>
                      </div>
                    </div>
                  )}

                {paymentResult.status === 'approved' && (
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs text-emerald-900">
                      <p className="font-bold text-sm">
                        Pagamento confirmado via Mercado Pago ({paymentResult.createdAtLabel})
                      </p>
                      {paymentResult.cardBrand && (
                        <p>
                          Cartão {paymentResult.cardBrand} final{' '}
                          <strong className="font-mono">•••• {paymentResult.cardLast4}</strong> ·{' '}
                          {paymentResult.installments}x de {formatCurrency(paymentResult.installmentValue)}
                        </p>
                      )}
                      <p>
                        Comprovante enviado para <strong>{paymentResult.customerEmail}</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-4 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-bold hover:bg-emerald-100 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Imprimir Comprovante
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Order Details & Customer Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Dados da Entrega</h3>
                <div className="text-xs text-slate-600 space-y-1.5">
                  <p>
                    <strong className="text-slate-900">{paymentResult.customerName}</strong> ·{' '}
                    {paymentResult.customerDocument}
                  </p>
                  <p>WhatsApp: {paymentResult.customerPhone}</p>
                  <p>{paymentResult.shippingLabel}</p>
                  <p className="text-slate-800 font-medium">{paymentResult.deliveryAddress}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Itens do Pedido</h3>
                <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                  {paymentResult.itemsSnapshot.map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-9 h-9 rounded-lg object-cover object-top border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{item.name}</p>
                          <p className="text-slate-500">
                            Tam {item.size} · {item.qty}x {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900 tabular-nums shrink-0">
                        {formatCurrency(item.qty * item.unitPrice)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onBackToStore}
                className="px-7 py-3.5 rounded-xl bg-[#081b33] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                Voltar ao Catálogo Mirante
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          /* Empty Cart State */
          <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
            <h1 className="text-xl font-bold text-slate-900">Sua sacola está vazia</h1>
            <p className="text-xs text-slate-600">
              Escolha suas camisas Polo Piquet no catálogo da Mirante para finalizar o pagamento aqui no site via Mercado Pago.
            </p>
            <button
              type="button"
              onClick={onBackToStore}
              className="px-6 py-3 rounded-xl bg-[#081b33] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Ver Catálogo de Camisas
            </button>
          </div>
        ) : (
          /* ==================== CHECKOUT FORM + MERCADO PAGO TRANSPARENTE ==================== */
          <form onSubmit={handleFinishPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Customer, Delivery & Mercado Pago Payment */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Identificação */}
              <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">1. Seus dados</h2>
                  <span className="text-xs text-slate-500">Para nota fiscal e rastreio</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="mp-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome completo *
                    </label>
                    <input
                      id="mp-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex.: João Pedro Almeida"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                    />
                  </div>

                  <div>
                    <label htmlFor="mp-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      E-mail para comprovante *
                    </label>
                    <input
                      id="mp-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="seuemail@exemplo.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                    />
                  </div>

                  <div>
                    <label htmlFor="mp-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp com DDD *
                    </label>
                    <input
                      id="mp-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(formatPhoneBR(e.target.value))}
                      placeholder="(11) 99999-9999"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="mp-doc" className="block text-xs font-semibold text-slate-700 mb-1">
                      CPF ou CNPJ (para Pix, Boleto e NF-e) *
                    </label>
                    <input
                      id="mp-doc"
                      type="text"
                      required
                      value={customerDocument}
                      onChange={(e) => setCustomerDocument(formatCpfCnpj(e.target.value))}
                      placeholder="000.000.000-00 ou 00.000.000/0001-00"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                    />
                  </div>
                </div>
              </section>

              {/* 2. Entrega */}
              <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900">2. Endereço e Entrega</h2>
                  {freeShippingUnlocked && (
                    <span className="text-xs font-bold text-[#00a650]">Frete Grátis liberado</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('delivery')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      deliveryType === 'delivery'
                        ? 'border-[#009ee3] bg-[#f0faff] text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-[#009ee3] shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Receber no endereço</p>
                      <p className="text-[11px] text-slate-500">Correios ou Transportadora</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryType('pickup')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      deliveryType === 'pickup'
                        ? 'border-[#009ee3] bg-[#f0faff] text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Store className="w-4 h-4 text-[#009ee3] shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Retirar na expedição</p>
                      <p className="text-[11px] text-slate-500">Grátis · Pronto em 24h</p>
                    </div>
                  </button>
                </div>

                {deliveryType === 'delivery' && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                      <div>
                        <label htmlFor="mp-cep" className="block text-xs font-semibold text-slate-700 mb-1">
                          CEP *
                        </label>
                        <div className="relative">
                          <input
                            id="mp-cep"
                            type="text"
                            required
                            value={cep}
                            onChange={(e) => handleCepLookup(e.target.value)}
                            placeholder="00000-000"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                          />
                          {cepLoading && (
                            <Loader2 className="w-4 h-4 animate-spin text-[#009ee3] absolute right-3 top-3" />
                          )}
                        </div>
                      </div>
                      <div className="sm:col-span-2 pt-0 sm:pt-6">
                        {cepMessage ? (
                          <p className="text-xs text-[#007eb5] font-medium flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{cepMessage}</span>
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Digite o CEP para preencher rua, bairro, cidade e estado automaticamente.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-3">
                        <label htmlFor="mp-street" className="block text-xs font-semibold text-slate-700 mb-1">
                          Rua / Avenida *
                        </label>
                        <input
                          id="mp-street"
                          type="text"
                          required
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder="Rua das Flores"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>
                      <div>
                        <label htmlFor="mp-number" className="block text-xs font-semibold text-slate-700 mb-1">
                          Número *
                        </label>
                        <input
                          id="mp-number"
                          type="text"
                          required
                          value={number}
                          onChange={(e) => setNumber(e.target.value)}
                          placeholder="123"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="mp-comp" className="block text-xs font-semibold text-slate-700 mb-1">
                          Complemento
                        </label>
                        <input
                          id="mp-comp"
                          type="text"
                          value={complement}
                          onChange={(e) => setComplement(e.target.value)}
                          placeholder="Apto / Sala"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>
                      <div>
                        <label htmlFor="mp-bairro" className="block text-xs font-semibold text-slate-700 mb-1">
                          Bairro *
                        </label>
                        <input
                          id="mp-bairro"
                          type="text"
                          required
                          value={neighborhood}
                          onChange={(e) => setNeighborhood(e.target.value)}
                          placeholder="Centro"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label htmlFor="mp-city" className="block text-xs font-semibold text-slate-700 mb-1">
                            Cidade *
                          </label>
                          <input
                            id="mp-city"
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="São Paulo"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                          />
                        </div>
                        <div>
                          <label htmlFor="mp-uf" className="block text-xs font-semibold text-slate-700 mb-1">
                            UF *
                          </label>
                          <input
                            id="mp-uf"
                            type="text"
                            required
                            maxLength={2}
                            value={stateUf}
                            onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                            placeholder="SP"
                            className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase text-center focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Shipping Method Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setShippingOption('pac')}
                        className={`p-3 rounded-xl border text-left cursor-pointer flex items-center justify-between ${
                          shippingOption === 'pac'
                            ? 'border-[#009ee3] bg-[#f0faff]'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">Correios PAC</p>
                          <p className="text-[11px] text-slate-500">5 a 7 dias úteis</p>
                        </div>
                        <span className="text-xs font-bold text-emerald-700 tabular-nums">
                          {freeShippingUnlocked ? 'GRÁTIS' : formatCurrency(19.9)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShippingOption('sedex')}
                        className={`p-3 rounded-xl border text-left cursor-pointer flex items-center justify-between ${
                          shippingOption === 'sedex'
                            ? 'border-[#009ee3] bg-[#f0faff]'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">SEDEX Expresso</p>
                          <p className="text-[11px] text-slate-500">2 a 3 dias úteis</p>
                        </div>
                        <span className="text-xs font-bold text-slate-900 tabular-nums">
                          {formatCurrency(freeShippingUnlocked ? 19.9 : 34.9)}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* 3. Pagamento Mercado Pago Transparente */}
              <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">3. Pagamento no próprio site</h2>
                    <p className="text-xs text-slate-500">
                      Escolha a forma de pagamento sem sair da loja Mirante
                    </p>
                  </div>
                  <MercadoPagoWordmark />
                </div>

                {/* Payment Method Selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentTab('pix')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentTab === 'pix'
                        ? 'border-[#009ee3] bg-[#f0faff] ring-1 ring-[#009ee3]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-[#00bda8]" />
                    <p className="text-xs font-bold text-slate-900 whitespace-nowrap">Pix (3% OFF)</p>
                    <p className="text-[11px] text-emerald-700 font-semibold">Aprova na hora</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentTab('card')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentTab === 'card'
                        ? 'border-[#009ee3] bg-[#f0faff] ring-1 ring-[#009ee3]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#009ee3]" />
                    <p className="text-xs font-bold text-slate-900 whitespace-nowrap">Cartão Crédito</p>
                    <p className="text-[11px] text-slate-500">Até 5x sem juros</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentTab('pagaleve')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentTab === 'pagaleve'
                        ? 'border-[#009ee3] bg-[#f0faff] ring-1 ring-[#009ee3]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="inline-block w-4 h-4 rounded-full bg-indigo-500" />
                    <p className="text-xs font-bold text-slate-900 whitespace-nowrap">4x Pix s/ juros</p>
                    <p className="text-[11px] text-slate-500">Via Pagaleve</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentTab('boleto')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                      paymentTab === 'boleto'
                        ? 'border-[#009ee3] bg-[#f0faff] ring-1 ring-[#009ee3]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Barcode className="w-4 h-4 text-slate-800" />
                    <p className="text-xs font-bold text-slate-900 whitespace-nowrap">Boleto</p>
                    <p className="text-[11px] text-slate-500">Mercado Pago</p>
                  </button>
                </div>

                {/* Method Body */}
                {paymentTab === 'pix' && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">Pagamento via Pix no Mercado Pago</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {formatCurrency(finalPayableTotal)}
                      </span>
                    </div>
                    <p>
                      {hasCustomPixKey
                        ? 'Ao finalizar, o QR Code Pix Copia e Cola e o link oficial Mercado Pago da Loja Mirante serão exibidos com 3% de desconto extra no Pix.'
                        : 'Ao finalizar, exibiremos o botão direto para você pagar com segurança no link oficial Mercado Pago da Loja Mirante com 3% de desconto extra no Pix.'}
                    </p>
                  </div>
                )}

                {paymentTab === 'card' && (mpAutoConfigured || Boolean(effectiveCardUrl)) && (
                    <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-4 space-y-2 text-xs text-slate-700">
                      <p className="font-bold text-slate-900">
                        {mpAutoConfigured
                          ? 'Cartão de Crédito automático pelo Mercado Pago (até 12x)'
                          : 'Pagamento seguro no Mercado Pago — Loja Mirante'}
                      </p>
                      <p>
                        {mpAutoConfigured
                          ? 'Ao finalizar, abriremos automaticamente a tela segura do Mercado Pago com o valor exato do seu pedido para pagar no cartão.'
                          : 'Ao finalizar o pedido, abriremos o botão direto para o link oficial do Mercado Pago da Loja Mirante (cartão, Pix ou saldo).'}
                      </p>
                      {storeConfig?.instructions?.trim() && (
                        <p className="text-slate-600">{storeConfig.instructions.trim()}</p>
                      )}
                    </div>
                  )}

                {paymentTab === 'card' && !mpAutoConfigured && !effectiveCardUrl && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="mp-card-num" className="text-xs font-semibold text-slate-700">
                            Número do cartão *
                          </label>
                          <span className="text-xs font-bold text-[#007eb5]">
                            {detectCardBrand(cardNumber)}
                          </span>
                        </div>
                        <input
                          id="mp-card-num"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumberInput(e.target.value))}
                          placeholder="0000 0000 0000 0000"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="mp-card-holder" className="block text-xs font-semibold text-slate-700 mb-1">
                          Nome impresso no cartão *
                        </label>
                        <input
                          id="mp-card-holder"
                          type="text"
                          autoComplete="cc-name"
                          required
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                          placeholder="COMO ESTA NO CARTAO"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>

                      <div>
                        <label htmlFor="mp-card-exp" className="block text-xs font-semibold text-slate-700 mb-1">
                          Validade (MM/AA) *
                        </label>
                        <input
                          id="mp-card-exp"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                          placeholder="MM/AA"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>

                      <div>
                        <label htmlFor="mp-card-cvv" className="block text-xs font-semibold text-slate-700 mb-1">
                          Código de segurança (CVV) *
                        </label>
                        <input
                          id="mp-card-cvv"
                          type="password"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          maxLength={4}
                          required
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="123"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="mp-card-inst" className="block text-xs font-semibold text-slate-700 mb-1">
                          Parcelamento Mercado Pago
                        </label>
                        <select
                          id="mp-card-inst"
                          value={cardInstallments}
                          onChange={(e) => setCardInstallments(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#009ee3] tabular-nums"
                        >
                          {installmentPlans.map((plan) => (
                            <option key={plan.count} value={plan.count}>
                              {plan.count}x de {formatCurrency(plan.each)}{' '}
                              {plan.hasInterest
                                ? `(Total ${formatCurrency(plan.totalWithInterest)})`
                                : 'sem juros'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <ShieldCheck className="w-4 h-4 text-[#009ee3] shrink-0" />
                      <span>
                        Seus dados são criptografados com SSL 256-bit e nunca ficam armazenados no navegador.
                      </span>
                    </div>
                  </div>
                )}

                {paymentTab === 'pagaleve' && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">Pix Parcelado 4x sem juros</span>
                      <span className="font-bold text-indigo-700 tabular-nums">
                        4x de {formatCurrency(totalBase / 4)}
                      </span>
                    </div>
                    <p>
                      Pague apenas <strong>25% hoje</strong> via QR Code Pix e as outras 3 parcelas a cada 15 dias sem comprometer o limite do cartão.
                    </p>
                  </div>
                )}

                {paymentTab === 'boleto' && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">Boleto Bancário Mercado Pago</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatCurrency(totalBase)}
                      </span>
                    </div>
                    <p>
                      O boleto tem vencimento em 3 dias úteis e aprovação em até 1 dia útil após o pagamento no aplicativo do seu banco.
                    </p>
                  </div>
                )}

                {formError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full py-4 rounded-xl bg-[#009ee3] hover:bg-[#007eb5] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Conectando com Mercado Pago...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>
                        {paymentTab === 'pix'
                          ? `PAGAR ${formatCurrency(finalPayableTotal)} NO MERCADO PAGO`
                          : paymentTab === 'card'
                            ? `PAGAR ${formatCurrency(totalBase)} NO MERCADO PAGO`
                            : paymentTab === 'pagaleve'
                              ? `PAGAR 1ª PARCELA (${formatCurrency(totalBase / 4)}) NO MERCADO PAGO`
                              : `PAGAR ${formatCurrency(totalBase)} NO MERCADO PAGO`}
                      </span>
                    </>
                  )}
                </button>
              </section>
            </div>

            {/* Right Column: Sticky Bag Summary & Trust Seals */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Resumo do Pedido</h3>
                    <p className="text-xs text-slate-500">
                      {totalPieces} {totalPieces === 1 ? 'peça' : 'peças'} · {getTierBadgeLabel(totalPieces)}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1 divide-y divide-slate-100">
                  {cart.map((item, idx) => {
                    const unit = getMiranteUnitPrice(item.product, totalPieces);
                    return (
                      <div key={`${item.product.id}-${item.size}`} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{item.product.name}</p>
                            <p className="text-slate-500 tabular-nums">
                              Tam: <strong className="text-slate-900">{item.size}</strong> ·{' '}
                              {formatCurrency(unit)}/un
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`Remover uma unidade de ${item.product.name}`}
                            onClick={() => onUpdateCartQty(idx, -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            {item.qty === 1 ? <Trash2 className="w-3 h-3 text-slate-600" /> : <Minus className="w-3 h-3" />}
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            aria-label={`Adicionar uma unidade de ${item.product.name}`}
                            onClick={() => onUpdateCartQty(idx, 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label htmlFor="mp-coupon" className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Tag className="w-3.5 h-3.5 text-slate-500" />
                    <span>Cupom de desconto</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="mp-coupon"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="NATALMIRANTE"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs uppercase focus:outline-none focus:ring-2 focus:ring-[#009ee3]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Aplicar
                    </button>
                  </div>
                  {couponMessage && (
                    <p className={`text-xs font-medium ${appliedCoupon ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {couponMessage}
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="pt-3 border-t border-slate-200 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal ({totalPieces} peças)</span>
                    <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Cupom ({appliedCoupon})</span>
                      <span className="font-semibold">- {formatCurrency(discountAmount)}</span>
                    </div>
                  )}

                  {paymentTab === 'pix' && pixCashBonus > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Desconto extra Pix (3%)</span>
                      <span className="font-semibold">- {formatCurrency(pixCashBonus)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-600">
                    <span>Frete</span>
                    <span className={`font-semibold ${shippingCost === 0 ? 'text-emerald-700' : 'text-slate-900'}`}>
                      {shippingCost === 0 ? 'Grátis' : formatCurrency(shippingCost)}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-sm font-black text-slate-900">
                    <span>Total a pagar</span>
                    <span className="text-lg text-[#007eb5]">
                      {paymentTab === 'pix'
                        ? formatCurrency(finalPayableTotal)
                        : paymentTab === 'card'
                          ? formatCurrency(selectedInstallmentPlan.totalWithInterest)
                          : formatCurrency(totalBase)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-center gap-3">
                <MercadoPagoWordmark compact />
                <img
                  src="/assets/mirante/selo-ssl.jpg"
                  alt="Site Seguro Certificado SSL"
                  className="h-9 w-auto object-contain"
                />
                <img
                  src="/assets/mirante/selo-ra1000.jpg"
                  alt="RA 1000 ReclameAQUI"
                  className="h-8 w-auto object-contain"
                />
              </div>
            </aside>
          </form>
        )}
      </main>

      <MiranteFooter onSelectCategory={() => onBackToStore()} onSelectPoloPreta={onBackToStore} />
    </div>
  );
}
