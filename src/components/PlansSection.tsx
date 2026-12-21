import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { PlanInput } from '../lib/firestoreService';
import { formatCurrency } from '../lib/formatters';
import { PlanRecord, SiteRecord } from '../types';

interface PlansSectionProps {
  plans: PlanRecord[];
  sites: SiteRecord[];
  onCreatePlan: (input: PlanInput) => Promise<void>;
  onUpdatePlan: (id: string, input: PlanInput) => Promise<void>;
  onDeletePlan: (id: string) => Promise<void>;
}

export function PlansSection({
  plans,
  sites,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
}: PlansSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlanRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [audience, setAudience] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('149');
  const [setupFee, setSetupFee] = useState('690');
  const [maxPages, setMaxPages] = useState('1');
  const [description, setDescription] = useState('');
  const [includesDomain, setIncludesDomain] = useState(false);
  const [includesWhatsapp, setIncludesWhatsapp] = useState(true);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(null);
    setName('');
    setAudience('Para revendedores locais');
    setMonthlyPrice('149');
    setSetupFee('690');
    setMaxPages('1');
    setDescription('');
    setIncludesDomain(false);
    setIncludesWhatsapp(true);
    setModalOpen(true);
  };

  const openEdit = (p: PlanRecord) => {
    setEditing(p);
    setName(p.name);
    setAudience(p.audience);
    setMonthlyPrice(String(p.monthlyPrice));
    setSetupFee(String(p.setupFee));
    setMaxPages(String(p.maxPages));
    setDescription(p.description);
    setIncludesDomain(p.includesDomain);
    setIncludesWhatsapp(p.includesWhatsapp);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: PlanInput = {
        name: name.trim(),
        audience: audience.trim(),
        monthlyPrice: Math.max(0, Number(monthlyPrice.replace(',', '.')) || 0),
        setupFee: Math.max(0, Number(setupFee.replace(',', '.')) || 0),
        maxPages: Math.max(1, Math.min(50, Math.round(Number(maxPages) || 1))),
        description: description.trim(),
        includesDomain,
        includesWhatsapp,
      };
      if (editing) {
        await onUpdatePlan(editing.id, payload);
      } else {
        await onCreatePlan(payload);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Pacotes comerciais que você oferece para lojas de aparelhos Apple (iOS).
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Novo plano
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
            Nenhum plano cadastrado
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Crie pacotes com mensalidade e taxa de implantação para agilizar o cadastro de novos sites.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Criar primeiro plano
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((p) => {
            const activeCount = sites.filter((s) => s.planId === p.id).length;
            return (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">
                      {p.audience}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      aria-label="Editar plano"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === p.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeletePlan(p.id);
                        }}
                        className="px-2 py-0.5 text-[11px] font-medium text-white bg-red-600 rounded-lg cursor-pointer"
                      >
                        Excluir
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        aria-label="Excluir plano"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(p.monthlyPrice)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">/mês</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    Implantação: {formatCurrency(p.setupFee)}
                  </p>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 flex-1">
                  {p.description || 'Pacote comercial personalizado.'}
                </p>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Limite de páginas</span>
                    <span className="font-mono font-medium text-slate-900 dark:text-white tabular-nums">
                      {p.maxPages}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Domínio próprio</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {p.includesDomain ? 'Incluso' : 'Opcional'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pedido via WhatsApp</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {p.includesWhatsapp ? 'Incluso' : 'Não incluso'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Sites neste plano</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {activeCount}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {editing ? 'Editar plano' : 'Novo plano comercial'}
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
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Nome do plano *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Loja Profissional"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Indicado para *
                  </label>
                  <input
                    required
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="Para lojas físicas"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Mensalidade (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Implantação (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={setupFee}
                    onChange={(e) => setSetupFee(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Máximo de páginas
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={maxPages}
                    onChange={(e) => setMaxPages(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Descrição
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-wrap gap-6 text-sm text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includesDomain}
                    onChange={(e) => setIncludesDomain(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700"
                  />
                  Inclui domínio próprio
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includesWhatsapp}
                    onChange={(e) => setIncludesWhatsapp(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700"
                  />
                  Inclui botão WhatsApp
                </label>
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
                  {saving ? 'Salvando...' : 'Salvar plano'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
