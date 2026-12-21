import { useState } from 'react';
import {
  Check,
  Copy,
  Landmark,
  Link2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  PIX_KEY_TYPE_LABELS,
  RECEIVING_ACCOUNT_TYPE_LABELS,
  RECEIVING_INSTITUTIONS,
} from '../lib/constants';
import { ReceivingAccountInput } from '../lib/firestoreService';
import {
  PixKeyType,
  ReceivingAccountRecord,
  ReceivingAccountType,
} from '../types';

interface ReceivingAccountsCardProps {
  accounts: ReceivingAccountRecord[];
  onCreate: (input: ReceivingAccountInput) => Promise<void>;
  onUpdate: (id: string, input: ReceivingAccountInput) => Promise<void>;
  onSetDefault: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ReceivingAccountsCard({
  accounts,
  onCreate,
  onUpdate,
  onSetDefault,
  onDelete,
}: ReceivingAccountsCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ReceivingAccountRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [institutionChoice, setInstitutionChoice] = useState(RECEIVING_INSTITUTIONS[0]);
  const [customInstitution, setCustomInstitution] = useState('');
  const [accountType, setAccountType] = useState<ReceivingAccountType>('pix');
  const [holderName, setHolderName] = useState('');
  const [document, setDocument] = useState('');
  const [pixKeyType, setPixKeyType] = useState<PixKeyType>('cpf');
  const [pixKey, setPixKey] = useState('');
  const [branch, setBranch] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  const sortedAccounts = [...accounts].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  const openCreateModal = () => {
    setEditing(null);
    setInstitutionChoice('Nubank');
    setCustomInstitution('');
    setAccountType('pix');
    setHolderName('');
    setDocument('');
    setPixKeyType('cpf');
    setPixKey('');
    setBranch('');
    setAccountNumber('');
    setNotes('');
    setIsDefault(accounts.length === 0);
    setModalOpen(true);
  };

  const openEditModal = (acc: ReceivingAccountRecord) => {
    setEditing(acc);
    if (RECEIVING_INSTITUTIONS.includes(acc.institutionName) && acc.institutionName !== 'Outro') {
      setInstitutionChoice(acc.institutionName);
      setCustomInstitution('');
    } else {
      setInstitutionChoice('Outro');
      setCustomInstitution(acc.institutionName);
    }
    setAccountType(acc.accountType);
    setHolderName(acc.holderName);
    setDocument(acc.document);
    setPixKeyType(acc.pixKeyType);
    setPixKey(acc.pixKey);
    setBranch(acc.branch);
    setAccountNumber(acc.accountNumber);
    setNotes(acc.notes);
    setIsDefault(acc.isDefault);
    setModalOpen(true);
  };

  const handleCopyKey = async (acc: ReceivingAccountRecord) => {
    if (!acc.pixKey) return;
    try {
      await navigator.clipboard.writeText(acc.pixKey);
      setCopiedId(acc.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === acc.id ? null : prev)), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const institutionName =
      institutionChoice === 'Outro' ? customInstitution.trim() : institutionChoice;
    if (!institutionName || !holderName.trim()) return;

    setSaving(true);
    try {
      const payload: ReceivingAccountInput = {
        institutionName,
        accountType,
        holderName: holderName.trim(),
        document: document.trim(),
        pixKeyType: accountType === 'link_pagamento' ? 'nenhuma' : pixKeyType,
        pixKey: pixKey.trim(),
        branch: branch.trim(),
        accountNumber: accountNumber.trim(),
        notes: notes.trim(),
        isDefault: accounts.length === 0 ? true : isDefault,
      };
      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onCreate(payload);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600';
  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Instituições de recebimento
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Cadastre bancos, chaves Pix ou links de pagamento. A conta principal é incluída
              automaticamente nos lembretes de cobrança pelo WhatsApp.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar instituição
        </button>
      </div>

      {sortedAccounts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
            Nenhuma instituição configurada ainda
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Adicione Nubank, Mercado Pago, Inter, Asaas ou outro banco para receber dos seus clientes.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-950 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Configurar primeira conta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedAccounts.map((acc) => {
            const isLink = acc.accountType === 'link_pagamento';
            return (
              <div
                key={acc.id}
                className={`rounded-xl border p-4 flex flex-col gap-3 transition-colors ${
                  acc.isDefault
                    ? 'border-blue-300 dark:border-blue-700 bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {acc.institutionName}
                      </p>
                      {acc.isDefault && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 dark:text-blue-400">
                          <Star className="w-3 h-3 fill-current" />
                          Principal
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {RECEIVING_ACCOUNT_TYPE_LABELS[acc.accountType]}
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      {acc.holderName}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {!acc.isDefault && (
                      <button
                        type="button"
                        onClick={() => onSetDefault(acc.id)}
                        title="Definir como conta principal"
                        className="px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-white dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        Tornar principal
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditModal(acc)}
                      title="Editar instituição"
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === acc.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDelete(acc.id);
                        }}
                        className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer whitespace-nowrap"
                      >
                        Confirmar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(acc.id)}
                        title="Remover instituição"
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {acc.pixKey && (
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-lg px-3 py-2">
                    <div className="min-w-0 flex items-center gap-2">
                      {isLink && <Link2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                          {isLink ? 'Link de pagamento' : `Pix · ${PIX_KEY_TYPE_LABELS[acc.pixKeyType]}`}
                        </p>
                        <p className="font-mono text-xs text-slate-900 dark:text-slate-100 truncate">
                          {acc.pixKey}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyKey(acc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === acc.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copiar
                        </>
                      )}
                    </button>
                  </div>
                )}

                {(acc.document || acc.branch || acc.accountNumber || acc.notes) && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                    {(acc.branch || acc.accountNumber) && (
                      <p className="font-mono tabular-nums">
                        {acc.branch ? `Agência ${acc.branch}` : ''}
                        {acc.branch && acc.accountNumber ? ' · ' : ''}
                        {acc.accountNumber ? `Conta ${acc.accountNumber}` : ''}
                      </p>
                    )}
                    {acc.document && <p className="font-mono tabular-nums">Doc: {acc.document}</p>}
                    {acc.notes && <p>{acc.notes}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-900 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {editing ? 'Editar instituição de recebimento' : 'Adicionar instituição de recebimento'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Instituição *</label>
                  <select
                    value={institutionChoice}
                    onChange={(e) => setInstitutionChoice(e.target.value)}
                    className={inputClass}
                  >
                    {RECEIVING_INSTITUTIONS.map((inst) => (
                      <option key={inst} value={inst}>
                        {inst}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Modalidade</label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value as ReceivingAccountType)}
                    className={inputClass}
                  >
                    <option value="pix">Chave Pix</option>
                    <option value="conta_corrente">Conta corrente</option>
                    <option value="conta_pagamento">Conta de pagamento</option>
                    <option value="link_pagamento">Link de pagamento</option>
                  </select>
                </div>
              </div>

              {institutionChoice === 'Outro' && (
                <div>
                  <label className={labelClass}>Nome do banco ou instituição *</label>
                  <input
                    type="text"
                    required
                    value={customInstitution}
                    onChange={(e) => setCustomInstitution(e.target.value)}
                    placeholder="Ex: Cora, Efí Bank, Ton..."
                    className={inputClass}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Nome do titular *</label>
                  <input
                    type="text"
                    required
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder="Seu nome ou razão social"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>CPF ou CNPJ (opcional)</label>
                  <input
                    type="text"
                    value={document}
                    onChange={(e) => setDocument(e.target.value)}
                    placeholder="000.000.000-00"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {accountType === 'link_pagamento' ? (
                <div>
                  <label className={labelClass}>URL do link de pagamento *</label>
                  <input
                    type="url"
                    required
                    value={pixKey}
                    onChange={(e) => setPixKey(e.target.value)}
                    placeholder="https://link.mercadopago.com.br/..."
                    className={`${inputClass} font-mono`}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Tipo de chave Pix</label>
                    <select
                      value={pixKeyType}
                      onChange={(e) => setPixKeyType(e.target.value as PixKeyType)}
                      className={inputClass}
                    >
                      <option value="cpf">CPF</option>
                      <option value="cnpj">CNPJ</option>
                      <option value="email">E-mail</option>
                      <option value="telefone">Telefone</option>
                      <option value="aleatoria">Chave aleatória</option>
                      <option value="nenhuma">Sem chave</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Chave Pix</label>
                    <input
                      type="text"
                      value={pixKey}
                      onChange={(e) => setPixKey(e.target.value)}
                      placeholder="Digite sua chave Pix"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              )}

              {accountType !== 'link_pagamento' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Agência (opcional)</label>
                    <input
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="0001"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Conta (opcional)</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="1234567-8"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className={labelClass}>Observação interna (opcional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Usar para mensalidades via Pix ou recebimento D+1"
                  className={inputClass}
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accounts.length === 0 ? true : isDefault}
                  disabled={accounts.length === 0}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                Definir como instituição principal para cobranças
              </label>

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
                  {saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Adicionar conta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
