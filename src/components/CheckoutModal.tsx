import { FormEvent, useEffect, useState } from 'react';
import {
  Barcode,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { createOrder } from '../lib/firestoreService';
import {
  buildWhatsappUrl,
  formatCep,
  formatCpfCnpj,
  formatCurrency,
  formatOrderAddress,
  formatPhoneBR,
  isValidCpfOrCnpj,
} from '../lib/formatters';
import {
  CheckoutPaymentMethod,
  DeliveryType,
  PublicSiteRecord,
  StoreCheckoutRecord,
} from '../types';
import { ImageWithFallback } from './ImageWithFallback';

export interface CheckoutProductSelection {
  name: string;
  category: string;
  color: string;
  variantLabel?: string;
  imageUrl: string;
  pix: number;
  payments: Record<'10' | '12' | '18' | '24', number>;
  hasInstallments: boolean;
}

interface CheckoutModalProps {
  store: PublicSiteRecord;
  product: CheckoutProductSelection;
  checkoutConfig: StoreCheckoutRecord | null;
  onClose: () => void;
}

interface CreatedOrderSummary {
  orderCode: string;
  paymentMethod: CheckoutPaymentMethod;
  installments: number;
  installmentAmount: number;
  amount: number;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
  customerDocument: string;
}

const INSTALLMENT_OPTIONS = ['10', '12', '18', '24'] as const;

export function CheckoutModal({
  store,
  product,
  checkoutConfig,
  onClose,
}: CheckoutModalProps) {
  const availableInstallments = product.hasInstallments
    ? INSTALLMENT_OPTIONS.map((m) => ({
        months: Number(m),
        value: product.payments[m],
      })).filter((item) => item.value > 0)
    : [];

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerDocument, setCustomerDocument] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
  const [deliveryCep, setDeliveryCep] = useState('');
  const [deliveryStreet, setDeliveryStreet] = useState('');
  const [deliveryNumber, setDeliveryNumber] = useState('');
  const [deliveryComplement, setDeliveryComplement] = useState('');
  const [deliveryNeighborhood, setDeliveryNeighborhood] = useState('');
  const [deliveryCity, setDeliveryCity] = useState(store.city || '');
  const [deliveryState, setDeliveryState] = useState('');
  const [deliveryReference, setDeliveryReference] = useState('');
  const [cepLoading, setCepLoading] = useState(false);
  const [cepFeedback, setCepFeedback] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('pix');
  const [selectedInstallments, setSelectedInstallments] = useState<number>(
    availableInstallments[1]?.months ?? availableInstallments[0]?.months ?? 12,
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderSummary | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Prevent background scroll while open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleSelectDeliveryType = (nextType: DeliveryType) => {
    setDeliveryType(nextType);
    // Pickup in store accepts Pix only
    if (nextType === 'pickup' && paymentMethod !== 'pix') {
      setPaymentMethod('pix');
    }
  };

  // Automatic ViaCEP lookup when user finishes typing 8 digits
  const handleCepChange = async (rawValue: string) => {
    const formatted = formatCep(rawValue);
    setDeliveryCep(formatted);
    setCepFeedback(null);

    const digits = formatted.replace(/\D/g, '');
    if (digits.length !== 8) return;

    setCepLoading(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      if (!response.ok) {
        setCepFeedback('Não foi possível consultar o CEP agora. Preencha manualmente.');
        return;
      }
      const data = (await response.json()) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      };
      if (data.erro) {
        setCepFeedback('CEP não encontrado. Confira os números ou preencha manualmente.');
        return;
      }
      if (data.logradouro) setDeliveryStreet(data.logradouro);
      if (data.bairro) setDeliveryNeighborhood(data.bairro);
      if (data.localidade) setDeliveryCity(data.localidade);
      if (data.uf) setDeliveryState(data.uf.toUpperCase());
      setCepFeedback('Endereço preenchido automaticamente. Informe o número.');
    } catch {
      setCepFeedback('Sem conexão para buscar CEP. Preencha o endereço manualmente.');
    } finally {
      setCepLoading(false);
    }
  };

  const effectivePaymentMethod: CheckoutPaymentMethod =
    deliveryType === 'pickup' ? 'pix' : paymentMethod;

  const activeInstallmentEntry =
    availableInstallments.find((i) => i.months === selectedInstallments) ??
    availableInstallments[0] ??
    null;

  const computedAmount =
    effectivePaymentMethod === 'card' && activeInstallmentEntry
      ? Number((activeInstallmentEntry.value * activeInstallmentEntry.months).toFixed(2))
      : product.pix;

  const computedInstallments =
    effectivePaymentMethod === 'card' && activeInstallmentEntry
      ? activeInstallmentEntry.months
      : 1;

  const computedInstallmentAmount =
    effectivePaymentMethod === 'card' && activeInstallmentEntry
      ? activeInstallmentEntry.value
      : product.pix;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = customerName.trim();
    const phoneDigits = customerPhone.replace(/\D/g, '');
    const docDigits = customerDocument.replace(/\D/g, '');
    const cepDigits = deliveryCep.replace(/\D/g, '');

    if (cleanName.length < 3) {
      setError('Informe seu nome completo.');
      return;
    }
    if (phoneDigits.length < 10) {
      setError('Informe um telefone / WhatsApp válido com DDD.');
      return;
    }
    if (docDigits.length === 0) {
      setError(
        effectivePaymentMethod === 'boleto'
          ? 'Informe seu CPF ou CNPJ para emissão do boleto.'
          : deliveryType === 'delivery'
            ? 'Informe seu CPF ou CNPJ para a entrega.'
            : 'Informe seu CPF ou CNPJ para reservar a retirada.',
      );
      return;
    }
    if (!isValidCpfOrCnpj(customerDocument)) {
      setError('CPF ou CNPJ inválido. Confira os dígitos digitados.');
      return;
    }

    if (deliveryType === 'delivery') {
      if (cepDigits.length !== 8) {
        setError('Informe um CEP válido com 8 dígitos.');
        return;
      }
      if (!deliveryStreet.trim()) {
        setError('Informe a rua ou avenida para entrega.');
        return;
      }
      if (!deliveryNumber.trim()) {
        setError('Informe o número do endereço (ou S/N).');
        return;
      }
      if (!deliveryNeighborhood.trim()) {
        setError('Informe o bairro para entrega.');
        return;
      }
      if (!deliveryCity.trim()) {
        setError('Informe a cidade para entrega.');
        return;
      }
      if (deliveryState.trim().length !== 2) {
        setError('Informe a sigla do estado (UF), ex.: SP.');
        return;
      }
    }

    const formattedAddress =
      deliveryType === 'delivery'
        ? formatOrderAddress({
            street: deliveryStreet,
            number: deliveryNumber,
            complement: deliveryComplement,
            neighborhood: deliveryNeighborhood,
            city: deliveryCity,
            state: deliveryState,
            cep: deliveryCep,
            reference: deliveryReference,
          })
        : '';

    setSubmitting(true);
    try {
      const result = await createOrder({
        siteSlug: store.slug,
        siteName: store.name,
        productName: product.name,
        productCategory: product.category,
        productColor: product.color,
        customerName: cleanName,
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        customerDocument: customerDocument.trim(),
        deliveryType,
        deliveryCep: deliveryType === 'delivery' ? deliveryCep.trim() : '',
        deliveryStreet: deliveryType === 'delivery' ? deliveryStreet.trim() : '',
        deliveryNumber: deliveryType === 'delivery' ? deliveryNumber.trim() : '',
        deliveryComplement: deliveryType === 'delivery' ? deliveryComplement.trim() : '',
        deliveryNeighborhood: deliveryType === 'delivery' ? deliveryNeighborhood.trim() : '',
        deliveryCity: deliveryType === 'delivery' ? deliveryCity.trim() : '',
        deliveryState: deliveryType === 'delivery' ? deliveryState.trim().toUpperCase() : '',
        deliveryReference: deliveryType === 'delivery' ? deliveryReference.trim() : '',
        deliveryAddress: formattedAddress,
        paymentMethod: effectivePaymentMethod,
        installments: computedInstallments,
        installmentAmount: computedInstallmentAmount,
        amount: computedAmount,
        ownerId: store.ownerId,
      });

      setCreatedOrder({
        orderCode: result.orderCode,
        paymentMethod: effectivePaymentMethod,
        installments: computedInstallments,
        installmentAmount: computedInstallmentAmount,
        amount: computedAmount,
        deliveryType,
        deliveryAddress: formattedAddress,
        customerName: cleanName,
        customerPhone: customerPhone.trim(),
        customerDocument: customerDocument.trim(),
      });
    } catch {
      setError('Não foi possível registrar o pedido agora. Verifique sua conexão e tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyText = async (text: string, type: 'pix' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'pix') {
        setCopiedPix(true);
        setTimeout(() => setCopiedPix(false), 2000);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
    } catch {
      // clipboard blocked
    }
  };

  const buildOrderWhatsappMessage = (summary: CreatedOrderSummary) => {
    const paymentDesc =
      summary.paymentMethod === 'pix'
        ? summary.deliveryType === 'pickup'
          ? `Pix antecipado — retirada liberada após confirmação (${formatCurrency(summary.amount)})`
          : `Pix (${formatCurrency(summary.amount)})`
        : summary.paymentMethod === 'card'
          ? summary.installments > 1
            ? `Cartão ${summary.installments}x de ${formatCurrency(summary.installmentAmount)} (total ${formatCurrency(summary.amount)})`
            : `Cartão à vista (${formatCurrency(summary.amount)})`
          : `Boleto bancário (${formatCurrency(summary.amount)})`;

    const lines = [
      `Olá, ${store.name}! Acabei de fazer um pedido pelo site:`,
      `• Pedido: #${summary.orderCode}`,
      `• Modelo: ${product.name} (${product.color})`,
      `• Pagamento: ${paymentDesc}`,
      `• Cliente: ${summary.customerName}`,
      `• Telefone: ${summary.customerPhone}`,
      summary.customerDocument ? `• CPF/CNPJ: ${summary.customerDocument}` : '',
      summary.deliveryType === 'delivery'
        ? `• Entrega: ${summary.deliveryAddress}`
        : `• Recebimento: Retirar na loja`,
    ].filter(Boolean);

    return lines.join('\n');
  };

  const storeLocation =
    store.address || `${store.neighborhood ? `${store.neighborhood} · ` : ''}${store.city}`;

  const hasSafeCardUrl = Boolean(
    checkoutConfig?.cardPaymentUrl && /^https:\/\/.+/i.test(checkoutConfig.cardPaymentUrl),
  );
  const hasSafeBoletoUrl = Boolean(
    checkoutConfig?.boletoPaymentUrl && /^https:\/\/.+/i.test(checkoutConfig.boletoPaymentUrl),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[94vh] bg-[#0F0F0D] border border-[#2C2820] sm:rounded-2xl rounded-t-2xl text-zinc-100 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#26231C] flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#D8C28B] font-medium">
              {createdOrder ? 'Pedido registrado' : 'Finalizar pedido'}
            </p>
            <h2
              id="checkout-modal-title"
              className="font-display text-lg font-bold text-white leading-tight"
            >
              {createdOrder ? `Pedido #${createdOrder.orderCode}` : store.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar checkout"
            className="p-2 text-zinc-400 hover:text-white hover:bg-[#1C1A15] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Selected product summary */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#161511] border border-[#2A261E]">
            <div className="w-16 h-16 rounded-lg bg-[#F3F2EE] p-1 shrink-0 flex items-center justify-center overflow-hidden">
              <ImageWithFallback
                src={product.imageUrl}
                alt={`${product.name} ${product.color}`}
                className={
                  product.variantLabel
                    ? 'w-full h-full object-cover rounded'
                    : 'w-full h-full object-contain'
                }
                fallbackLabel={product.name}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-[#E4CD92] font-medium truncate">
                {product.category}
              </p>
              <p className="text-sm font-bold text-white truncate">{product.name}</p>
              <p className="text-xs text-zinc-400 truncate">
                {product.variantLabel || 'Cor'}: {product.color}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] uppercase text-zinc-400">
                {effectivePaymentMethod === 'card' && computedInstallments > 1
                  ? 'Parcelado'
                  : deliveryType === 'pickup'
                    ? 'Pix · Retirada'
                    : 'À vista'}
              </p>
              <p className="text-base font-bold text-[#EAD69F] tabular-nums leading-tight">
                {effectivePaymentMethod === 'card' && computedInstallments > 1
                  ? `${computedInstallments}x ${formatCurrency(computedInstallmentAmount)}`
                  : formatCurrency(computedAmount)}
              </p>
            </div>
          </div>

          {!createdOrder ? (
            <form id="store-checkout-form" onSubmit={handleSubmit} className="space-y-5">
              {/* Step 1: Buyer Data */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#D8C28B]">
                  1. Seus dados
                </h3>

                <div>
                  <label htmlFor="ck-name" className="block text-xs text-zinc-300 mb-1">
                    Nome completo *
                  </label>
                  <input
                    id="ck-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex.: Maria Oliveira"
                    className="w-full h-11 px-3.5 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ck-phone" className="block text-xs text-zinc-300 mb-1">
                      Telefone / WhatsApp *
                    </label>
                    <input
                      id="ck-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(formatPhoneBR(e.target.value))}
                      placeholder="(11) 99999-9999"
                      className="w-full h-11 px-3.5 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none tabular-nums transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="ck-doc" className="block text-xs text-zinc-300 mb-1">
                      CPF / CNPJ *
                    </label>
                    <input
                      id="ck-doc"
                      type="text"
                      inputMode="numeric"
                      required
                      value={customerDocument}
                      onChange={(e) => setCustomerDocument(formatCpfCnpj(e.target.value))}
                      placeholder="000.000.000-00"
                      className="w-full h-11 px-3.5 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none tabular-nums transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ck-email" className="block text-xs text-zinc-300 mb-1">
                    E-mail (opcional, para recibo e link de pagamento)
                  </label>
                  <input
                    id="ck-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="w-full h-11 px-3.5 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Step 2: Delivery or Pickup */}
              <div className="space-y-3 pt-1 border-t border-[#23201A]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#D8C28B] pt-3">
                  2. Entrega ou retirada
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectDeliveryType('delivery')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      deliveryType === 'delivery'
                        ? 'bg-[#201B11] border-[#9E844A] text-[#EAD69F]'
                        : 'bg-[#141411] border-[#2C2820] text-zinc-400 hover:border-[#4A4130] hover:text-zinc-200'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" />
                    Entrega no endereço
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDeliveryType('pickup')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      deliveryType === 'pickup'
                        ? 'bg-[#201B11] border-[#9E844A] text-[#EAD69F]'
                        : 'bg-[#141411] border-[#2C2820] text-zinc-400 hover:border-[#4A4130] hover:text-zinc-200'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    Retirar na loja
                  </button>
                </div>

                {deliveryType === 'pickup' ? (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#141411] border border-[#2A261E] text-xs text-zinc-300">
                    <MapPin className="w-4 h-4 text-[#EAD69F] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-white">{storeLocation}</p>
                      {store.hours && <p className="text-zinc-400 mt-0.5">{store.hours}</p>}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-5 sm:col-span-4">
                        <label htmlFor="ck-cep" className="block text-xs text-zinc-300 mb-1">
                          CEP *
                        </label>
                        <div className="relative">
                          <input
                            id="ck-cep"
                            type="text"
                            inputMode="numeric"
                            required
                            value={deliveryCep}
                            onChange={(e) => handleCepChange(e.target.value)}
                            placeholder="00000-000"
                            className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none tabular-nums transition-colors"
                          />
                          {cepLoading && (
                            <Loader2 className="w-4 h-4 text-[#EAD69F] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                          )}
                        </div>
                      </div>
                      <div className="col-span-7 sm:col-span-8">
                        <label htmlFor="ck-street" className="block text-xs text-zinc-300 mb-1">
                          Rua / Avenida *
                        </label>
                        <input
                          id="ck-street"
                          type="text"
                          required
                          value={deliveryStreet}
                          onChange={(e) => setDeliveryStreet(e.target.value)}
                          placeholder="Ex.: Av. Paulista"
                          className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {cepFeedback && (
                      <p className="text-[11px] text-[#D8C28B] -mt-1">{cepFeedback}</p>
                    )}

                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-4 sm:col-span-3">
                        <label htmlFor="ck-number" className="block text-xs text-zinc-300 mb-1">
                          Número *
                        </label>
                        <input
                          id="ck-number"
                          type="text"
                          required
                          value={deliveryNumber}
                          onChange={(e) => setDeliveryNumber(e.target.value)}
                          placeholder="123"
                          className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="col-span-8 sm:col-span-4">
                        <label htmlFor="ck-comp" className="block text-xs text-zinc-300 mb-1">
                          Complemento
                        </label>
                        <input
                          id="ck-comp"
                          type="text"
                          value={deliveryComplement}
                          onChange={(e) => setDeliveryComplement(e.target.value)}
                          placeholder="Apto, bloco..."
                          className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="col-span-12 sm:col-span-5">
                        <label htmlFor="ck-neigh" className="block text-xs text-zinc-300 mb-1">
                          Bairro *
                        </label>
                        <input
                          id="ck-neigh"
                          type="text"
                          required
                          value={deliveryNeighborhood}
                          onChange={(e) => setDeliveryNeighborhood(e.target.value)}
                          placeholder="Ex.: Centro"
                          className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-9">
                        <label htmlFor="ck-city" className="block text-xs text-zinc-300 mb-1">
                          Cidade *
                        </label>
                        <input
                          id="ck-city"
                          type="text"
                          required
                          value={deliveryCity}
                          onChange={(e) => setDeliveryCity(e.target.value)}
                          placeholder="Sua cidade"
                          className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="col-span-3">
                        <label htmlFor="ck-state" className="block text-xs text-zinc-300 mb-1">
                          UF *
                        </label>
                        <input
                          id="ck-state"
                          type="text"
                          required
                          maxLength={2}
                          value={deliveryState}
                          onChange={(e) =>
                            setDeliveryState(
                              e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2),
                            )
                          }
                          placeholder="SP"
                          className="w-full h-11 px-3 text-sm uppercase text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none text-center transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="ck-ref" className="block text-xs text-zinc-300 mb-1">
                        Ponto de referência / observação (opcional)
                      </label>
                      <input
                        id="ck-ref"
                        type="text"
                        value={deliveryReference}
                        onChange={(e) => setDeliveryReference(e.target.value)}
                        placeholder="Ex.: Portão preto, próximo ao mercado"
                        className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#141411] border border-[#322F28] focus:border-[#9E844A] rounded-xl focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Step 3: Payment Method (Delivery: Pix/Card/Boleto | Pickup: Pix ONLY) */}
              <div className="space-y-3 pt-1 border-t border-[#23201A]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#D8C28B] pt-3">
                  3. Forma de pagamento
                </h3>

                {deliveryType === 'pickup' ? (
                  <div className="p-3.5 rounded-xl bg-[#201B11] border border-[#7A663B] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                        <QrCode className="w-4 h-4 text-[#EAD69F]" />
                        Pagamento via Pix
                      </span>
                      <span className="text-sm font-bold text-[#EAD69F] tabular-nums">
                        {formatCurrency(product.pix)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      Para retirada na loja, o pagamento é <strong>somente via Pix</strong>. Assim
                      que o pagamento for confirmado, sua <strong>retirada é liberada</strong>.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'pix' as const,
                            label: 'Pix',
                            sub: formatCurrency(product.pix),
                            icon: QrCode,
                          },
                          {
                            id: 'card' as const,
                            label: 'Cartão',
                            sub:
                              availableInstallments.length > 0
                                ? `até ${availableInstallments[availableInstallments.length - 1].months}x`
                                : 'crédito',
                            icon: CreditCard,
                          },
                          {
                            id: 'boleto' as const,
                            label: 'Boleto',
                            sub: formatCurrency(product.pix),
                            icon: Barcode,
                          },
                        ] as const
                      ).map((option) => {
                        const Icon = option.icon;
                        const active = effectivePaymentMethod === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setPaymentMethod(option.id)}
                            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#201B11] border-[#9E844A] text-white'
                                : 'bg-[#141411] border-[#2C2820] text-zinc-400 hover:border-[#4A4130]'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 mb-1.5 ${
                                active ? 'text-[#EAD69F]' : 'text-zinc-400'
                              }`}
                            />
                            <p className="text-xs font-semibold leading-tight">{option.label}</p>
                            <p className="text-[10px] text-zinc-400 mt-0.5 tabular-nums truncate">
                              {option.sub}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {effectivePaymentMethod === 'pix' && (
                      <p className="text-xs text-zinc-300 bg-[#141411] border border-[#2A261E] rounded-xl p-3">
                        Ao confirmar o pedido, exibiremos a chave Pix da loja para pagamento de{' '}
                        <strong className="text-[#EAD69F] tabular-nums">
                          {formatCurrency(product.pix)}
                        </strong>
                        .
                      </p>
                    )}

                    {effectivePaymentMethod === 'card' && (
                      <div className="space-y-2.5 bg-[#141411] border border-[#2A261E] rounded-xl p-3">
                        {availableInstallments.length > 0 ? (
                          <>
                            <p className="text-xs text-zinc-300">Escolha o número de parcelas:</p>
                            <div className="grid grid-cols-2 gap-2">
                              {availableInstallments.map((inst) => {
                                const selected = activeInstallmentEntry?.months === inst.months;
                                return (
                                  <button
                                    key={inst.months}
                                    type="button"
                                    onClick={() => setSelectedInstallments(inst.months)}
                                    className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-[#252014] border-[#9E844A] text-white'
                                        : 'bg-[#0F0F0D] border-[#2C2820] text-zinc-300 hover:border-[#4A4130]'
                                    }`}
                                  >
                                    <p className="text-[11px] font-bold tabular-nums">
                                      {inst.months}x de {formatCurrency(inst.value)}
                                    </p>
                                    <p className="text-[10px] text-zinc-400 tabular-nums">
                                      Total: {formatCurrency(inst.value * inst.months)}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-zinc-300">
                            Pagamento no cartão de crédito sob consulta de parcelas com a loja.
                          </p>
                        )}
                        <p className="text-[11px] text-zinc-400 flex items-start gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#22D366] shrink-0 mt-0.5" />
                          Por segurança, nunca pedimos número ou CVV do cartão nesta tela. O
                          pagamento é concluído no link oficial do banco/operadora da loja.
                        </p>
                      </div>
                    )}

                    {effectivePaymentMethod === 'boleto' && (
                      <p className="text-xs text-zinc-300 bg-[#141411] border border-[#2A261E] rounded-xl p-3">
                        Ao confirmar, o pedido fica reservado e exibiremos o link ou orientação para
                        emissão do boleto registrado no valor de{' '}
                        <strong className="text-[#EAD69F] tabular-nums">
                          {formatCurrency(product.pix)}
                        </strong>
                        .
                      </p>
                    )}
                  </>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-200">
                  {error}
                </div>
              )}
            </form>
          ) : (
            /* Confirmation View */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0D2115] border border-[#1E5232] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#22D366] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white">Pedido enviado com sucesso!</p>
                  <p className="text-xs text-zinc-300 mt-0.5">
                    Status: <strong className="text-[#22D366]">Aguardando pagamento</strong>. Guarde
                    seu código para acompanhar com a loja.
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#EAD69F] bg-[#0B0B09] border border-[#2C2820] px-2.5 py-1 rounded-lg">
                      #{createdOrder.orderCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(createdOrder.orderCode, 'code')}
                      className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white cursor-pointer"
                    >
                      {copiedCode ? (
                        <Check className="w-3.5 h-3.5 text-[#22D366]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedCode ? 'Copiado' : 'Copiar código'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Payment Instructions */}
              {createdOrder.paymentMethod === 'pix' && (
                <div className="p-4 rounded-xl bg-[#161511] border border-[#3A3222] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#EAD69F]">
                      {createdOrder.deliveryType === 'pickup'
                        ? 'Pague via Pix para liberar a retirada'
                        : 'Pagamento via Pix'}
                    </p>
                    <p className="text-sm font-bold text-white tabular-nums">
                      {formatCurrency(createdOrder.amount)}
                    </p>
                  </div>

                  {createdOrder.deliveryType === 'pickup' && (
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="rounded-lg bg-[#201B11] border border-[#7A663B] px-2.5 py-2 text-[#EAD69F] font-medium">
                        1. Aguardando confirmação do Pix
                      </div>
                      <div className="rounded-lg bg-[#0B0B09] border border-[#2C2820] px-2.5 py-2 text-zinc-400">
                        2. Retirada liberada na loja
                      </div>
                    </div>
                  )}

                  {checkoutConfig?.pixKey ? (
                    <>
                      <div className="p-3 rounded-lg bg-[#0B0B09] border border-[#2C2820] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] text-zinc-400">Chave Pix</p>
                          <p className="text-sm font-mono text-white break-all">
                            {checkoutConfig.pixKey}
                          </p>
                          {checkoutConfig.pixHolder && (
                            <p className="text-[11px] text-zinc-400 mt-0.5">
                              Titular: {checkoutConfig.pixHolder}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText(checkoutConfig.pixKey, 'pix')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#EAD69F] text-[#090907] rounded-lg hover:bg-[#DFC682] shrink-0 cursor-pointer"
                        >
                          {copiedPix ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedPix ? 'Copiada' : 'Copiar'}
                        </button>
                      </div>
                      <p className="text-xs text-zinc-400">
                        {checkoutConfig.instructions ||
                          (createdOrder.deliveryType === 'pickup'
                            ? 'Envie o comprovante do Pix pelo WhatsApp abaixo. Assim que o pagamento for confirmado, liberamos a retirada na loja.'
                            : 'Após realizar o Pix, envie o comprovante no WhatsApp com o código do pedido para liberação rápida.')}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-zinc-300">
                      {createdOrder.deliveryType === 'pickup'
                        ? `Envie o código #${createdOrder.orderCode} no WhatsApp abaixo para receber a chave Pix da ${store.name}. Assim que o pagamento for confirmado, sua retirada é liberada.`
                        : `A loja ainda está finalizando o cadastro da chave Pix aqui na vitrine. Clique abaixo para enviar o código do seu pedido e receber a chave oficial da ${store.name}.`}
                    </p>
                  )}
                </div>
              )}

              {createdOrder.paymentMethod === 'card' && (
                <div className="p-4 rounded-xl bg-[#161511] border border-[#3A3222] space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#EAD69F]">
                    Pagamento no cartão de crédito
                  </p>
                  <p className="text-xs text-zinc-300 tabular-nums">
                    Opção escolhida:{' '}
                    <strong className="text-white">
                      {createdOrder.installments > 1
                        ? `${createdOrder.installments}x de ${formatCurrency(createdOrder.installmentAmount)} (total ${formatCurrency(createdOrder.amount)})`
                        : formatCurrency(createdOrder.amount)}
                    </strong>
                  </p>
                  {hasSafeCardUrl ? (
                    <a
                      href={checkoutConfig!.cardPaymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#EAD69F] hover:bg-[#DFC682] text-[#090907] text-sm font-semibold transition-colors"
                    >
                      Pagar com cartão agora
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <p className="text-xs text-zinc-300">
                      Seu pedido já está registrado no painel da {store.name}. Envie o resumo abaixo
                      pelo WhatsApp para receber o link seguro de pagamento no cartão.
                    </p>
                  )}
                </div>
              )}

              {createdOrder.paymentMethod === 'boleto' && (
                <div className="p-4 rounded-xl bg-[#161511] border border-[#3A3222] space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#EAD69F]">
                    Pagamento via boleto bancário
                  </p>
                  <p className="text-xs text-zinc-300 tabular-nums">
                    Valor total:{' '}
                    <strong className="text-white">{formatCurrency(createdOrder.amount)}</strong>
                  </p>
                  {hasSafeBoletoUrl ? (
                    <a
                      href={checkoutConfig!.boletoPaymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#EAD69F] hover:bg-[#DFC682] text-[#090907] text-sm font-semibold transition-colors"
                    >
                      Abrir link do boleto
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <p className="text-xs text-zinc-300">
                      Seu pedido e CPF foram registrados. A {store.name} emitirá o boleto registrado
                      para os dados informados — você pode acelerar o envio pelo WhatsApp abaixo.
                    </p>
                  )}
                </div>
              )}

              {/* Buyer & Delivery Summary */}
              <div className="p-3.5 rounded-xl bg-[#141411] border border-[#26231C] text-xs text-zinc-300 space-y-1">
                <p>
                  <span className="text-zinc-500">Cliente:</span> {createdOrder.customerName}
                </p>
                <p>
                  <span className="text-zinc-500">Telefone:</span> {createdOrder.customerPhone}
                </p>
                <p>
                  <span className="text-zinc-500">CPF/CNPJ:</span> {createdOrder.customerDocument}
                </p>
                <p>
                  <span className="text-zinc-500">Recebimento:</span>{' '}
                  {createdOrder.deliveryType === 'delivery'
                    ? createdOrder.deliveryAddress
                    : `Retirar na loja — ${storeLocation}`}
                </p>
              </div>

              <a
                href={buildWhatsappUrl(store.whatsapp, buildOrderWhatsappMessage(createdOrder))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#22D366] hover:bg-[#1EC15D] text-[#052310] text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar resumo / comprovante no WhatsApp
              </a>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="px-5 py-4 border-t border-[#26231C] bg-[#0B0B09] shrink-0">
          {!createdOrder ? (
            <button
              type="submit"
              form="store-checkout-form"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#22D366] hover:bg-[#1EC15D] disabled:opacity-60 text-[#052310] text-sm font-bold transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registrando pedido...
                </>
              ) : (
                <>
                  Confirmar pedido ·{' '}
                  <span className="tabular-nums">
                    {effectivePaymentMethod === 'card' && computedInstallments > 1
                      ? `${computedInstallments}x ${formatCurrency(computedInstallmentAmount)}`
                      : formatCurrency(computedAmount)}
                  </span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl border border-[#353026] hover:border-[#6B5A37] text-sm font-medium text-zinc-200 transition-colors cursor-pointer"
            >
              Voltar ao catálogo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
