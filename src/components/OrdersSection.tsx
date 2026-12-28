import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  Search,
  Settings2,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { CHECKOUT_PAYMENT_LABELS, ORDER_STATUS_LABELS } from '../lib/constants';
import { StoreCheckoutInput } from '../lib/firestoreService';
import { buildWhatsappUrl, formatCurrency } from '../lib/formatters';
import { OrderRecord, OrderStatus, SiteRecord, StoreCheckoutRecord } from '../types';

interface OrdersSectionProps {
  orders: OrderRecord[];
  sites: SiteRecord[];
  storeCheckouts: StoreCheckoutRecord[];
  onUpdateOrderStatus: (id: string, status: OrderStatus, notes: string) => Promise<void>;
  onDeleteOrder: (id: string) => Promise<void>;
  onSaveStoreCheckout: (input: StoreCheckoutInput) => Promise<void>;
}

type StatusFilter = 'all' | OrderStatus;

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  awaiting_payment:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  paid:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  shipping:
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
  completed:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  cancelled:
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
};

function formatOrderTimestamp(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return '—';
  const maybeTs = raw as { seconds?: number; toDate?: () => Date };
  const date = typeof maybeTs.toDate === 'function'
    ? maybeTs.toDate()
    : typeof maybeTs.seconds === 'number'
      ? new Date(maybeTs.seconds * 1000)
      : null;
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function OrdersSection({
  orders,
  sites,
  storeCheckouts,
  onUpdateOrderStatus,
  onDeleteOrder,
  onSaveStoreCheckout,
}: OrdersSectionProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Store Checkout Settings Panel (always includes Mirante alongside Firestore sites)
  const configurableSites = useMemo(() => {
    const base = sites.map((s) => ({ id: s.id, slug: s.slug, name: s.name }));
    const hasMirante = base.some((s) => s.slug.toLowerCase() === 'mirante');
    if (!hasMirante) {
      base.unshift({ id: 'builtin-mirante', slug: 'mirante', name: 'Mirante Oficial' });
    }
    return base;
  }, [sites]);

  const initialRequestedStore =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('store')?.trim().toLowerCase() || ''
      : '';

  const [configOpen, setConfigOpen] = useState(
    () => storeCheckouts.length === 0 || Boolean(initialRequestedStore),
  );
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    if (initialRequestedStore) {
      const match = configurableSites.find((s) => s.slug.toLowerCase() === initialRequestedStore);
      if (match) return match.slug;
    }
    return configurableSites[0]?.slug ?? '';
  });
  const activeSite =
    configurableSites.find((s) => s.slug === selectedSlug) ?? configurableSites[0] ?? null;
  const activeConfig = storeCheckouts.find((c) => c.slug === activeSite?.slug) ?? null;

  const [pixKey, setPixKey] = useState(activeConfig?.pixKey ?? '');
  const [pixHolder, setPixHolder] = useState(activeConfig?.pixHolder ?? '');
  const [cardPaymentUrl, setCardPaymentUrl] = useState(activeConfig?.cardPaymentUrl ?? '');
  const [boletoPaymentUrl, setBoletoPaymentUrl] = useState(activeConfig?.boletoPaymentUrl ?? '');
  const [instructions, setInstructions] = useState(activeConfig?.instructions ?? '');
  const [enabled, setEnabled] = useState(activeConfig?.enabled ?? true);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);

  useEffect(() => {
    setPixKey(activeConfig?.pixKey ?? '');
    setPixHolder(activeConfig?.pixHolder ?? '');
    setCardPaymentUrl(activeConfig?.cardPaymentUrl ?? '');
    setBoletoPaymentUrl(activeConfig?.boletoPaymentUrl ?? '');
    setInstructions(activeConfig?.instructions ?? '');
    setEnabled(activeConfig?.enabled ?? true);
  }, [activeConfig, activeSite?.slug]);

  const handleSelectConfigSite = (slug: string) => {
    setSelectedSlug(slug);
    setConfigError(null);
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeSite) return;
    setConfigError(null);

    if (cardPaymentUrl.trim() && !/^https:\/\/.+/i.test(cardPaymentUrl.trim())) {
      setConfigError('O link de pagamento no cartão deve começar com https://');
      return;
    }
    if (boletoPaymentUrl.trim() && !/^https:\/\/.+/i.test(boletoPaymentUrl.trim())) {
      setConfigError('O link do boleto deve começar com https://');
      return;
    }

    setSavingConfig(true);
    try {
      await onSaveStoreCheckout({
        slug: activeSite.slug,
        siteName: activeSite.name,
        pixKey: pixKey.trim(),
        pixHolder: pixHolder.trim(),
        cardPaymentUrl: cardPaymentUrl.trim(),
        boletoPaymentUrl: boletoPaymentUrl.trim(),
        instructions: instructions.trim(),
        enabled,
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return tb - ta;
    });
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedOrders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return [
        order.orderCode,
        order.customerName,
        order.customerPhone,
        order.customerDocument,
        order.productName,
        order.siteName,
        order.deliveryCep,
        order.deliveryCity,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sortedOrders, statusFilter, searchQuery]);

  const kpis = useMemo(() => {
    const awaiting = orders.filter((o) => o.status === 'awaiting_payment');
    const paid = orders.filter(
      (o) => o.status === 'paid' || o.status === 'shipping' || o.status === 'completed',
    );
    return {
      total: orders.length,
      awaitingCount: awaiting.length,
      paidCount: paid.length,
      openAmount: awaiting.reduce((sum, o) => sum + Number(o.amount || 0), 0),
    };
  }, [orders]);

  const handleCopyAddress = async (order: OrderRecord) => {
    const fullText = [
      `${order.customerName} · ${order.customerPhone}`,
      order.customerDocument ? `CPF/CNPJ: ${order.customerDocument}` : '',
      order.deliveryType === 'delivery' ? order.deliveryAddress : 'Retirar na loja',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedOrderId(order.id);
      setTimeout(() => setCopiedOrderId((prev) => (prev === order.id ? null : prev)), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const handleStatusChange = async (order: OrderRecord, status: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      await onUpdateOrderStatus(order.id, status, order.notes || '');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Pedidos das vitrines
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Entrega com <strong>Pix, cartão e boleto</strong> · Retirada na loja{' '}
            <strong>somente Pix</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfigOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <Settings2 className="w-4 h-4" />
          {configOpen ? 'Ocultar config. de pagamento' : 'Configurar Pix / links'}
        </button>
      </div>

      {/* Store Checkout Configuration Card */}
      {configOpen && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Pagamento no checkout da vitrine
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Exibe chave Pix (entrega e retirada) e links HTTPS de cartão/boleto (somente
                  entrega).
                </p>
              </div>
            </div>

            {configurableSites.length > 0 && (
              <select
                value={activeSite?.slug ?? ''}
                onChange={(e) => handleSelectConfigSite(e.target.value)}
                aria-label="Selecionar loja para configurar checkout"
                className="h-10 px-3 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                {configurableSites.map((site) => (
                  <option key={site.id} value={site.slug}>
                    {site.name} (/{site.slug})
                  </option>
                ))}
              </select>
            )}
          </div>

          {!activeSite ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Crie uma vitrine em <strong>Meus sites</strong> primeiro para configurar o checkout.
            </p>
          ) : (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Chave Pix da loja
                  </label>
                  <input
                    type="text"
                    value={pixKey}
                    onChange={(e) => setPixKey(e.target.value)}
                    placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória"
                    className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Nome do titular (Pix)
                  </label>
                  <input
                    type="text"
                    value={pixHolder}
                    onChange={(e) => setPixHolder(e.target.value)}
                    placeholder="Ex.: Nexus Prime Ltda"
                    className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Link de pagamento no cartão (HTTPS · entrega)
                  </label>
                  <input
                    type="url"
                    value={cardPaymentUrl}
                    onChange={(e) => setCardPaymentUrl(e.target.value)}
                    placeholder="https://link.mercadopago.com.br/..."
                    className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Link de boleto bancário (HTTPS · entrega)
                  </label>
                  <input
                    type="url"
                    value={boletoPaymentUrl}
                    onChange={(e) => setBoletoPaymentUrl(e.target.value)}
                    placeholder="https://www.asaas.com/c/..."
                    className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Instruções extras ao comprador (opcional)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Ex.: Pague via Pix para liberar a retirada. Entregas saem após confirmação."
                  className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {configError && (
                <p className="text-xs text-red-600 dark:text-red-400">{configError}</p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Exibir chave Pix e links automaticamente após o pedido
                </label>
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {savingConfig ? 'Salvando...' : `Salvar pagamento de ${activeSite.name}`}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total de pedidos</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {kpis.total}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Aguardando pagamento</p>
          <p className="font-display text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
            {kpis.awaitingCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pagos / Confirmados</p>
          <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {kpis.paidCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Valor em aberto</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {formatCurrency(kpis.openAmount)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por código, cliente, CPF, telefone, CEP ou modelo..."
            className="w-full h-10 pl-10 pr-4 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'awaiting_payment', label: 'Aguardando' },
              { id: 'paid', label: 'Pago' },
              { id: 'shipping', label: 'Entrega' },
              { id: 'completed', label: 'Concluído' },
              { id: 'cancelled', label: 'Cancelado' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <ShoppingBag className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Nenhum pedido encontrado
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Quando um comprador clicar em <strong>Comprar agora</strong> na vitrine e finalizar o
            pedido, ele aparece completo aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const buyerWaUrl = buildWhatsappUrl(
              order.customerPhone,
              `Olá, ${order.customerName}! Recebemos seu pedido #${order.orderCode} (${order.productName} - ${order.productColor}) na ${order.siteName}.`,
            );
            return (
              <article
                key={order.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4"
              >
                {/* Top Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                      #{order.orderCode}
                    </span>
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[order.status]}`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span className="text-xs text-slate-400">
                      {order.siteName} · {formatOrderTimestamp(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order, e.target.value as OrderStatus)}
                      aria-label={`Alterar status do pedido ${order.orderCode}`}
                      className="h-9 px-2.5 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white cursor-pointer"
                    >
                      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buyerWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>

                    {confirmDeleteId === order.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteOrder(order.id);
                            setConfirmDeleteId(null);
                          }}
                          className="h-9 px-2.5 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-9 px-2 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(order.id)}
                        title="Excluir pedido"
                        className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  {/* Product & Payment */}
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">
                      {order.productName}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {order.productCategory} · Cor: <strong className="text-slate-700 dark:text-slate-200">{order.productColor}</strong>
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 tabular-nums pt-1">
                      <span className="font-semibold">
                        {CHECKOUT_PAYMENT_LABELS[order.paymentMethod]}
                      </span>
                      {order.paymentMethod === 'card' && order.installments > 1
                        ? ` · ${order.installments}x de ${formatCurrency(order.installmentAmount)} (${formatCurrency(order.amount)})`
                        : ` · ${formatCurrency(order.amount)}`}
                    </p>
                  </div>

                  {/* Buyer Info */}
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      {order.customerName}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                      Tel.: {order.customerPhone}
                    </p>
                    {order.customerDocument && (
                      <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                        CPF/CNPJ: {order.customerDocument}
                      </p>
                    )}
                    {order.customerEmail && (
                      <p className="text-slate-500 dark:text-slate-400 truncate">
                        {order.customerEmail}
                      </p>
                    )}
                  </div>

                  {/* Delivery Info */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
                        {order.deliveryType === 'delivery' ? (
                          <>
                            <Truck className="w-3.5 h-3.5 text-blue-500" />
                            Entrega no endereço
                          </>
                        ) : (
                          <>
                            <Store className="w-3.5 h-3.5 text-emerald-500" />
                            Retirar na loja
                          </>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(order)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {copiedOrderId === order.id ? (
                          <>
                            <Check className="w-3 h-3" /> Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copiar
                          </>
                        )}
                      </button>
                    </div>
                    {order.deliveryType === 'delivery' ? (
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                        <span>{order.deliveryAddress}</span>
                      </p>
                    ) : order.status === 'paid' ||
                      order.status === 'shipping' ||
                      order.status === 'completed' ? (
                      <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                        Pix confirmado · retirada liberada na loja.
                      </p>
                    ) : (
                      <p className="text-amber-700 dark:text-amber-400">
                        Aguardando pagamento Pix para liberar a retirada.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
