import { useMemo, useState } from 'react';
import { ArrowDownToLine, Check, Copy, Trash2, Wallet, X } from 'lucide-react';
import { WithdrawalInput } from '../lib/firestoreService';
import { formatCurrency, formatDateBR, todayIso } from '../lib/formatters';
import { ReceivingAccountRecord, WithdrawalRecord, WithdrawalStatus } from '../types';

interface WithdrawalsCardProps {
  availableBalance: number;
  paymentsReceived?: number;
  salesConfirmed?: number;
  salesAwaiting?: number;
  totalWithdrawn: number;
  totalPendingWithdrawals: number;
  accounts: ReceivingAccountRecord[];
  withdrawals: WithdrawalRecord[];
  onCreateWithdrawal: (input: WithdrawalInput) => Promise<void>;
  onCompleteWithdrawal: (id: string, notes: string) => Promise<void>;
  onDeleteWithdrawal: (id: string) => Promise<void>;
}

export function WithdrawalsCard({
  availableBalance,
  paymentsReceived = 0,
  salesConfirmed = 0,
  salesAwaiting = 0,
  totalWithdrawn,
  totalPendingWithdrawals,
  accounts,
  withdrawals,
  onCreateWithdrawal,
  onCompleteWithdrawal,
  onDeleteWithdrawal,
}: WithdrawalsCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const defaultAccount = useMemo(
    () => accounts.find((a) => a.isDefault) ?? accounts[0] ?? null,
    [accounts],
  );

  const [accountId, setAccountId] = useState(defaultAccount?.id ?? '');
  const [amount, setAmount] = useState('');
  const [requestedDate, setRequestedDate] = useState(todayIso());
  const [status, setStatus] = useState<WithdrawalStatus>('pending');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const sortedWithdrawals = useMemo(
    () => [...withdrawals].sort((a, b) => b.requestedDate.localeCompare(a.requestedDate)),
    [withdrawals],
  );

  const canWithdraw = accounts.length > 0 && availableBalance > 0;

  const openModal = () => {
    setAccountId(defaultAccount?.id ?? '');
    setAmount(availableBalance > 0 ? availableBalance.toFixed(2) : '');
    setRequestedDate(todayIso());
    setStatus('pending');
    setNotes('');
    setFormError(null);
    setModalOpen(true);
  };

  const handleCopyKey = async (id: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const account = accounts.find((a) => a.id === accountId);
    if (!account) {
      setFormError('Selecione uma conta ou plataforma de destino.');
      return;
    }
    const parsedAmount = Number(amount.replace(',', '.'));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Informe um valor maior que zero.');
      return;
    }
    if (parsedAmount > availableBalance + 0.001) {
      setFormError(`O valor não pode ultrapassar o saldo disponível (${formatCurrency(availableBalance)}).`);
      return;
    }

    setSaving(true);
    try {
      await onCreateWithdrawal({
        accountId: account.id,
        institutionName: account.institutionName,
        pixKey: account.pixKey,
        amount: Math.round(parsedAmount * 100) / 100,
        status,
        requestedDate,
        completedDate: status === 'completed' ? todayIso() : '',
        notes: notes.trim(),
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600';
  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Saldo consolidado no painel
            </p>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums leading-tight mt-0.5">
              {formatCurrency(availableBalance)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Vendas: {formatCurrency(salesConfirmed)}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              Mensalidades: {formatCurrency(paymentsReceived)}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              Já sacado: {formatCurrency(totalWithdrawn)}
              {totalPendingWithdrawals > 0 && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  Em processamento: {formatCurrency(totalPendingWithdrawals)}
                </>
              )}
              {salesAwaiting > 0 && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  Aguardando confirmação: {formatCurrency(salesAwaiting)}
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openModal}
          disabled={!canWithdraw}
          title={
            accounts.length === 0
              ? 'Cadastre uma plataforma de link ou conta de recebimento primeiro'
              : availableBalance <= 0
                ? 'Sem saldo disponível para saque'
                : 'Solicitar ou registrar saque'
          }
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowDownToLine className="w-4 h-4" />
          Solicitar saque
        </button>
      </div>

      {accounts.length === 0 && (
        <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-xl px-3.5 py-2.5">
          Cadastre uma plataforma de link de pagamento ou conta abaixo para habilitar o registro de saques.
        </p>
      )}

      {sortedWithdrawals.length > 0 && (
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">
            Histórico de saques
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Destino</th>
                  <th className="py-2 pr-4">Data</th>
                  <th className="py-2 pr-4">Situação</th>
                  <th className="py-2 pr-4 text-right">Valor</th>
                  <th className="py-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedWithdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 pr-4">
                      <p className="font-medium text-slate-900 dark:text-white text-xs sm:text-sm">
                        {w.institutionName}
                      </p>
                      {w.pixKey && (
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                          {w.pixKey}
                        </p>
                      )}
                      {w.notes && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[220px]">
                          {w.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDateBR(w.status === 'completed' && w.completedDate ? w.completedDate : w.requestedDate)}
                    </td>
                    <td
                      className={`py-2.5 pr-4 text-xs font-medium whitespace-nowrap ${
                        w.status === 'completed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {w.status === 'completed' ? 'Concluído' : 'Em processamento'}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      {formatCurrency(w.amount)}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        {w.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => onCompleteWithdrawal(w.id, w.notes)}
                            title="Confirmar que o saque foi concluído"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer whitespace-nowrap"
                          >
                            <Check className="w-3 h-3" />
                            Confirmar
                          </button>
                        )}
                        {w.pixKey && (
                          <button
                            type="button"
                            onClick={() => handleCopyKey(w.id, w.pixKey)}
                            title="Copiar chave Pix de destino"
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                          >
                            {copiedId === w.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        {confirmDeleteId === w.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              onDeleteWithdrawal(w.id);
                            }}
                            className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer whitespace-nowrap"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(w.id)}
                            title="Excluir registro de saque"
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Este painel soma as vendas marcadas como pagas na aba <strong>Pedidos</strong> com as
        mensalidades recebidas para controle em um só lugar. O dinheiro real cai na sua conta
        bancária ou gateway (Pix, cartão ou boleto) e a transferência de saque é concluída
        diretamente na instituição.
      </p>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Solicitar saque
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
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Saldo disponível
                </span>
                <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {formatCurrency(availableBalance)}
                </span>
              </div>

              <div>
                <label className={labelClass}>Plataforma ou conta de destino *</label>
                <select
                  required
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className={inputClass}
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.institutionName}
                      {acc.pixKey ? ` · ${acc.pixKey}` : ` · ${acc.holderName}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Valor do saque (R$) *
                  </label>
                  <button
                    type="button"
                    onClick={() => setAmount(availableBalance.toFixed(2))}
                    className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Sacar tudo
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={availableBalance}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Data</label>
                  <input
                    type="date"
                    required
                    value={requestedDate}
                    onChange={(e) => setRequestedDate(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Situação</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WithdrawalStatus)}
                    className={inputClass}
                  >
                    <option value="pending">Em processamento</option>
                    <option value="completed">Já transferido</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Observação (opcional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Saque referente às mensalidades do mês"
                  className={inputClass}
                />
              </div>

              {formError && (
                <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>
              )}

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
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Registrando...' : 'Confirmar saque'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
