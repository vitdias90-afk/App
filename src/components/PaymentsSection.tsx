import { useMemo, useState } from 'react';
import { Check, MessageCircle, Plus, Trash2, X } from 'lucide-react';
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  PIX_KEY_TYPE_LABELS,
} from '../lib/constants';
import { PaymentInput, ReceivingAccountInput, StoreCheckoutInput, WithdrawalInput } from '../lib/firestoreService';
import { buildWhatsappUrl, formatCurrency, formatDateBR, todayIso } from '../lib/formatters';
import {
  ClientRecord,
  OrderRecord,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  PaymentType,
  ReceivingAccountRecord,
  SiteRecord,
  StoreCheckoutRecord,
  WithdrawalRecord,
} from '../types';
import { ReceivingAccountsCard } from './ReceivingAccountsCard';
import { WithdrawalsCard } from './WithdrawalsCard';

interface PaymentsSectionProps {
  payments: PaymentRecord[];
  orders: OrderRecord[];
  sites: SiteRecord[];
  clients: ClientRecord[];
  receivingAccounts: ReceivingAccountRecord[];
  withdrawals: WithdrawalRecord[];
  storeCheckouts: StoreCheckoutRecord[];
  onCreatePayment: (input: PaymentInput) => Promise<void>;
  onUpdatePayment: (id: string, input: PaymentInput) => Promise<void>;
  onDeletePayment: (id: string) => Promise<void>;
  onCreateReceivingAccount: (input: ReceivingAccountInput) => Promise<void>;
  onUpdateReceivingAccount: (id: string, input: ReceivingAccountInput) => Promise<void>;
  onSetDefaultReceivingAccount: (id: string) => Promise<void>;
  onDeleteReceivingAccount: (id: string) => Promise<void>;
  onCreateWithdrawal: (input: WithdrawalInput) => Promise<void>;
  onCompleteWithdrawal: (id: string, notes: string) => Promise<void>;
  onDeleteWithdrawal: (id: string) => Promise<void>;
  onSaveStoreCheckout: (input: StoreCheckoutInput) => Promise<void>;
}

const PAY_STATUS_COLOR: Record<PaymentStatus, string> = {
  paid: 'text-emerald-700 dark:text-emerald-400',
  pending: 'text-amber-700 dark:text-amber-400',
  overdue: 'text-red-700 dark:text-red-400',
};

export function PaymentsSection({
  payments,
  orders,
  sites,
  clients,
  receivingAccounts,
  withdrawals,
  storeCheckouts,
  onCreatePayment,
  onUpdatePayment,
  onDeletePayment,
  onCreateReceivingAccount,
  onUpdateReceivingAccount,
  onSetDefaultReceivingAccount,
  onDeleteReceivingAccount,
  onCreateWithdrawal,
  onCompleteWithdrawal,
  onDeleteWithdrawal,
  onSaveStoreCheckout,
}: PaymentsSectionProps) {
  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [siteId, setSiteId] = useState(sites[0]?.id ?? '');
  const [type, setType] = useState<PaymentType>('monthly');
  const [amount, setAmount] = useState(String(sites[0]?.monthlyPrice ?? 149));
  const [dueDate, setDueDate] = useState(todayIso());
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [method, setMethod] = useState<PaymentMethod>('pix');
  const [saving, setSaving] = useState(false);

  const totals = useMemo(() => {
    return payments.reduce(
      (acc, p) => {
        if (p.status === 'paid') acc.paid += p.amount;
        if (p.status === 'pending') acc.pending += p.amount;
        if (p.status === 'overdue') acc.overdue += p.amount;
        return acc;
      },
      { paid: 0, pending: 0, overdue: 0 },
    );
  }, [payments]);

  const filtered = useMemo(() => {
    return [...payments]
      .filter((p) => filter === 'all' || p.status === filter)
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  }, [payments, filter]);

  const openModal = () => {
    const first = sites[0];
    setSiteId(first?.id ?? '');
    setAmount(String(first?.monthlyPrice ?? 149));
    setType('monthly');
    setDueDate(todayIso());
    setStatus('pending');
    setMethod('pix');
    setModalOpen(true);
  };

  const handleSiteChange = (id: string) => {
    setSiteId(id);
    const s = sites.find((x) => x.id === id);
    if (s) {
      setAmount(String(type === 'setup' ? s.setupFee : s.monthlyPrice));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = sites.find((x) => x.id === siteId);
    if (!s) return;
    setSaving(true);
    try {
      await onCreatePayment({
        siteId: s.id,
        siteName: s.name,
        clientId: s.clientId,
        clientName: s.clientName,
        type,
        amount: Math.max(0, Number(amount.replace(',', '.')) || 0),
        dueDate,
        paidDate: status === 'paid' ? todayIso() : '',
        status,
        method,
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const markAsPaid = async (p: PaymentRecord) => {
    await onUpdatePayment(p.id, {
      siteId: p.siteId,
      siteName: p.siteName,
      clientId: p.clientId,
      clientName: p.clientName,
      type: p.type,
      amount: p.amount,
      dueDate: p.dueDate,
      paidDate: todayIso(),
      status: 'paid',
      method: p.method,
    });
  };

  const findPhone = (clientId: string) => clients.find((c) => c.id === clientId)?.phone ?? '';
  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600';

  const defaultAccount = useMemo(
    () => receivingAccounts.find((a) => a.isDefault) ?? receivingAccounts[0] ?? null,
    [receivingAccounts],
  );

  const buildReminderMessage = (p: PaymentRecord): string => {
    const base = `Olá ${p.clientName}! Lembramos que a ${PAYMENT_TYPE_LABELS[p.type].toLowerCase()} do site ${p.siteName} no valor de ${formatCurrency(p.amount)} vence em ${formatDateBR(p.dueDate)}.`;
    if (!defaultAccount) return base;
    if (defaultAccount.accountType === 'link_pagamento' && defaultAccount.pixKey) {
      return `${base}\n\nLink para pagamento (${defaultAccount.institutionName}): ${defaultAccount.pixKey}`;
    }
    if (defaultAccount.pixKey) {
      return `${base}\n\nDados para pagamento:\nInstituição: ${defaultAccount.institutionName}\nTitular: ${defaultAccount.holderName}\nChave Pix (${PIX_KEY_TYPE_LABELS[defaultAccount.pixKeyType]}): ${defaultAccount.pixKey}`;
    }
    if (defaultAccount.branch || defaultAccount.accountNumber) {
      return `${base}\n\nDados para transferência:\nInstituição: ${defaultAccount.institutionName}\nTitular: ${defaultAccount.holderName}\nAgência: ${defaultAccount.branch || '—'} · Conta: ${defaultAccount.accountNumber || '—'}`;
    }
    return base;
  };

  const withdrawalTotals = useMemo(() => {
    return withdrawals.reduce(
      (acc, w) => {
        if (w.status === 'completed') acc.completed += w.amount;
        else acc.pending += w.amount;
        return acc;
      },
      { completed: 0, pending: 0 },
    );
  }, [withdrawals]);

  const salesTotals = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        if (order.status === 'paid' || order.status === 'shipping' || order.status === 'completed') {
          acc.confirmed += Number(order.amount || 0);
          acc.confirmedCount += 1;
        } else if (order.status === 'awaiting_payment') {
          acc.awaiting += Number(order.amount || 0);
        }
        return acc;
      },
      { confirmed: 0, confirmedCount: 0, awaiting: 0 },
    );
  }, [orders]);

  const availableBalance = Math.max(
    0,
    Math.round(
      (totals.paid + salesTotals.confirmed - withdrawalTotals.completed - withdrawalTotals.pending) *
        100,
    ) / 100,
  );

  return (
    <div className="space-y-6">
      <WithdrawalsCard
        availableBalance={availableBalance}
        paymentsReceived={totals.paid}
        salesConfirmed={salesTotals.confirmed}
        salesAwaiting={salesTotals.awaiting}
        totalWithdrawn={withdrawalTotals.completed}
        totalPendingWithdrawals={withdrawalTotals.pending}
        accounts={receivingAccounts}
        withdrawals={withdrawals}
        onCreateWithdrawal={onCreateWithdrawal}
        onCompleteWithdrawal={onCompleteWithdrawal}
        onDeleteWithdrawal={onDeleteWithdrawal}
      />

      <ReceivingAccountsCard
        accounts={receivingAccounts}
        sites={sites}
        storeCheckouts={storeCheckouts}
        onCreate={onCreateReceivingAccount}
        onUpdate={onUpdateReceivingAccount}
        onSetDefault={onSetDefaultReceivingAccount}
        onDelete={onDeleteReceivingAccount}
        onSaveStoreCheckout={onSaveStoreCheckout}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Vendas das vitrines
          </p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {formatCurrency(salesTotals.confirmed)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {salesTotals.confirmedCount}{' '}
            {salesTotals.confirmedCount === 1 ? 'venda paga' : 'vendas pagas'}
            {salesTotals.awaiting > 0 && ` · Aguardando: ${formatCurrency(salesTotals.awaiting)}`}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Mensalidades recebidas
          </p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {formatCurrency(totals.paid)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Pendente (planos)
          </p>
          <p className="font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
            {formatCurrency(totals.pending)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Em atraso (planos)
          </p>
          <p className="font-mono text-2xl font-semibold text-red-700 dark:text-red-400 tabular-nums">
            {formatCurrency(totals.overdue)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'pending', label: 'Pendentes' },
              { id: 'paid', label: 'Pagos' },
              { id: 'overdue', label: 'Atrasados' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openModal}
          disabled={sites.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Registrar cobrança
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Loja</th>
                <th className="px-5 py-3.5">Cliente</th>
                <th className="px-5 py-3.5">Tipo</th>
                <th className="px-5 py-3.5">Forma</th>
                <th className="px-5 py-3.5">Vencimento</th>
                <th className="px-5 py-3.5">Situação</th>
                <th className="px-5 py-3.5 text-right">Valor</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    Nenhuma cobrança registrada neste filtro.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const phone = findPhone(p.clientId);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                        {p.siteName}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {p.clientName}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {PAYMENT_TYPE_LABELS[p.type]}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {PAYMENT_METHOD_LABELS[p.method]}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatDateBR(p.dueDate)}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-xs font-medium whitespace-nowrap ${PAY_STATUS_COLOR[p.status]}`}
                      >
                        {PAYMENT_STATUS_LABELS[p.status]}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {p.status !== 'paid' && (
                            <button
                              type="button"
                              onClick={() => markAsPaid(p)}
                              title="Marcar como pago"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer whitespace-nowrap"
                            >
                              <Check className="w-3 h-3" />
                              Dar baixa
                            </button>
                          )}
                          {phone && p.status !== 'paid' && (
                            <a
                              href={buildWhatsappUrl(phone, buildReminderMessage(p))}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Enviar lembrete no WhatsApp com dados de pagamento"
                              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          )}
                          {confirmDeleteId === p.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDeletePayment(p.id);
                              }}
                              className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              title="Excluir lançamento"
                              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Registrar cobrança
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Loja *
                </label>
                <select
                  required
                  value={siteId}
                  onChange={(e) => handleSiteChange(e.target.value)}
                  className={inputClass}
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.clientName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Tipo
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as PaymentType)}
                    className={inputClass}
                  >
                    <option value="monthly">Mensalidade</option>
                    <option value="setup">Implantação</option>
                    <option value="renewal">Renovação</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Vencimento
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Pagamento
                  </label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className={inputClass}
                  >
                    <option value="pix">Pix</option>
                    <option value="card">Cartão</option>
                    <option value="transfer">Transferência</option>
                    <option value="cash">Dinheiro</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Situação
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PaymentStatus)}
                  className={inputClass}
                >
                  <option value="pending">Pendente</option>
                  <option value="paid">Pago</option>
                  <option value="overdue">Atrasado</option>
                </select>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Salvando...' : 'Salvar cobrança'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
