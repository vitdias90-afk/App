import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  ACCENT_COLORS,
  ASSET_IMAGES,
  COVER_PRESETS,
  SITE_CATEGORIES,
  SITE_STATUS_LABELS,
  STORAGE_OPTIONS,
} from '../lib/constants';
import { SiteInput } from '../lib/firestoreService';
import { addDaysIso, slugify } from '../lib/formatters';
import {
  ClientRecord,
  DeviceCondition,
  DeviceItem,
  PlanRecord,
  SiteRecord,
  SiteStatus,
} from '../types';

interface SiteEditorModalProps {
  site: SiteRecord | null;
  clients: ClientRecord[];
  plans: PlanRecord[];
  onClose: () => void;
  onSave: (input: SiteInput, editing?: SiteRecord) => Promise<void>;
  onQuickCreateClient: () => void;
}

export function SiteEditorModal({
  site,
  clients,
  plans,
  onClose,
  onSave,
  onQuickCreateClient,
}: SiteEditorModalProps) {
  const defaultClient = clients[0];
  const defaultPlan = plans[0];

  const initialSlugLower = (site?.slug ?? '').toLowerCase();
  const isInitialFashionSlug =
    initialSlugLower.includes('doceflor') ||
    initialSlugLower.includes('nanna') ||
    initialSlugLower.includes('shana');
  const initialCategory =
    site && isInitialFashionSlug && site.category.toLowerCase().includes('ios')
      ? 'Roupas femininas'
      : (site?.category ?? 'Apple (iOS) e iPhones');

  const [name, setName] = useState(site?.name ?? '');
  const [slug, setSlug] = useState(site?.slug ?? '');
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState(site?.city ?? defaultClient?.city ?? '');
  const [neighborhood, setNeighborhood] = useState(site?.neighborhood ?? '');
  const [clientId, setClientId] = useState(site?.clientId ?? defaultClient?.id ?? '');
  const [planId, setPlanId] = useState(site?.planId ?? defaultPlan?.id ?? '');
  const [status, setStatus] = useState<SiteStatus>(site?.status ?? 'active');
  const [monthlyPrice, setMonthlyPrice] = useState(
    String(site?.monthlyPrice ?? defaultPlan?.monthlyPrice ?? 149),
  );
  const [setupFee, setSetupFee] = useState(
    String(site?.setupFee ?? defaultPlan?.setupFee ?? 690),
  );
  const [nextDueDate, setNextDueDate] = useState(site?.nextDueDate ?? addDaysIso(30));
  const isInitialBielcellSlug = initialSlugLower.includes('bielcell');
  const [domain, setDomain] = useState(
    site?.domain &&
      site.domain.toLowerCase() !== 'lojananna.vercel.app' &&
      site.domain.toLowerCase() !== 'nexus-prime-store.vercel.app'
      ? site.domain
      : isInitialFashionSlug
        ? 'doceflorloja.vercel.app'
        : isInitialBielcellSlug
          ? 'bielcell-oficial.vercel.app'
          : '',
  );
  const [whatsapp, setWhatsapp] = useState(site?.whatsapp ?? defaultClient?.phone ?? '');
  const [address, setAddress] = useState(site?.address ?? '');
  const [hours, setHours] = useState(site?.hours ?? 'Seg a Sáb · 09h às 19h');
  const [description, setDescription] = useState(
    site?.description ??
      'Especialistas em smartphones Apple (iOS). Aparelhos originais com garantia, nota fiscal e parcelamento em até 12x.',
  );
  const [accentColor, setAccentColor] = useState(site?.accentColor ?? ACCENT_COLORS[0].value);
  const [coverImage, setCoverImage] = useState(site?.coverImage ?? ASSET_IMAGES.electronicsHero);
  const [notes, setNotes] = useState(site?.notes ?? '');
  const [devices, setDevices] = useState<DeviceItem[]>(
    site?.devices
      ? site.devices.filter((d) => d.brand === 'iOS')
      : [
          { name: 'iPhone 16 Pro', price: 6890, brand: 'iOS', storage: '256GB', condition: 'Lacrado' },
          { name: 'iPhone 15', price: 4290, brand: 'iOS', storage: '128GB', condition: 'Lacrado' },
        ],
  );

  const isFashionCategory =
    category.toLowerCase().includes('roupa') ||
    category.toLowerCase().includes('moda') ||
    category.toLowerCase().includes('vestido');

  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDevicePrice, setNewDevicePrice] = useState('');
  const [newDeviceStorage, setNewDeviceStorage] = useState('256GB');
  const [newDeviceCondition, setNewDeviceCondition] = useState<DeviceCondition>('Lacrado');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!site && (!slug || slug === slugify(name))) {
      setSlug(slugify(value));
    }
  };

  const handlePlanChange = (selectedId: string) => {
    setPlanId(selectedId);
    const found = plans.find((p) => p.id === selectedId);
    if (found) {
      setMonthlyPrice(String(found.monthlyPrice));
      setSetupFee(String(found.setupFee));
    }
  };

  const handleAddDevice = () => {
    const trimmed = newDeviceName.trim();
    const priceNum = Number(newDevicePrice.replace(',', '.'));
    if (!trimmed || !Number.isFinite(priceNum) || priceNum < 0) return;
    if (devices.length >= 10) {
      setError('O catálogo permite até 10 aparelhos em destaque por site.');
      return;
    }
    setDevices([
      ...devices,
      {
        name: trimmed.slice(0, 80),
        price: priceNum,
        brand: 'iOS',
        storage: newDeviceStorage,
        condition: newDeviceCondition,
      },
    ]);
    setNewDeviceName('');
    setNewDevicePrice('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError('Selecione ou cadastre um cliente antes de salvar o site.');
      return;
    }
    if (!name.trim()) {
      setError('Informe o nome da loja.');
      return;
    }

    const clientObj = clients.find((c) => c.id === clientId);
    const planObj = plans.find((p) => p.id === planId);

    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          slug: slugify(slug || name) || `loja-${Date.now().toString(36).slice(-4)}`,
          category,
          city: city.trim() || 'Cidade',
          neighborhood: neighborhood.trim(),
          clientId,
          clientName: clientObj?.name ?? site?.clientName ?? 'Cliente',
          planId,
          planName: planObj?.name ?? '',
          status,
          monthlyPrice: Math.max(0, Number(monthlyPrice.replace(',', '.')) || 0),
          setupFee: Math.max(0, Number(setupFee.replace(',', '.')) || 0),
          nextDueDate,
          domain: domain.trim(),
          whatsapp: whatsapp.trim(),
          address: address.trim(),
          hours: hours.trim(),
          description: description.trim(),
          accentColor,
          coverImage: isFashionCategory ? ASSET_IMAGES.shanaVestido : coverImage,
          devices: isFashionCategory ? [] : devices,
          notes: notes.trim(),
        },
        site ?? undefined,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar site.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600';
  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 overflow-y-auto p-4 sm:p-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl my-6 shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {site ? 'Editar loja' : 'Novo site de loja'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ao marcar como Ativo, a vitrine pública fica acessível pelo link exclusivo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {clients.length === 0 && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-4">
              <span>Você precisa ter pelo menos um cliente cadastrado para vincular este site.</span>
              <button
                type="button"
                onClick={onQuickCreateClient}
                className="font-medium underline whitespace-nowrap cursor-pointer"
              >
                Cadastrar cliente
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nome da loja *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex: PrimeCell Importados"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Endereço (slug) *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="primecell-importados"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className={labelClass}>Cliente proprietário *</label>
              <select
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className={inputClass}
              >
                <option value="">Selecione um cliente</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.businessName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Especialidade</label>
              <select
                value={category}
                onChange={(e) => {
                  const next = e.target.value;
                  setCategory(next);
                  const nextIsFashion =
                    next.toLowerCase().includes('roupa') ||
                    next.toLowerCase().includes('moda') ||
                    next.toLowerCase().includes('vestido');
                  if (nextIsFashion) {
                    setCoverImage(ASSET_IMAGES.shanaVestido);
                    if (description.includes('smartphones Apple')) {
                      setDescription(
                        'Moda feminina com vestidos, conjuntos e macaquinhos nos tamanhos P, M, G e GG.',
                      );
                    }
                  }
                }}
                className={inputClass}
              >
                {SITE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Plano comercial</label>
              <select
                value={planId}
                onChange={(e) => handlePlanChange(e.target.value)}
                className={inputClass}
              >
                <option value="">Personalizado</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (R$ {p.monthlyPrice}/mês)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Situação</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SiteStatus)}
                className={inputClass}
              >
                {(Object.keys(SITE_STATUS_LABELS) as SiteStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {SITE_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Mensalidade (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className={labelClass}>Próximo vencimento</label>
              <input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className={labelClass}>Cidade *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Bairro</label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>WhatsApp da loja</label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(11) 99999-9999"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className={labelClass}>Domínio próprio (opcional)</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="minhaloja.com.br"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Endereço</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Horário de atendimento</label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Apresentação da loja (exibida no topo da vitrine)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={600}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className={labelClass}>Foto de capa da vitrine</label>
              <div className="flex flex-wrap gap-2">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      coverImage === preset.url
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Cor de destaque da vitrine</label>
              <div className="flex items-center gap-2">
                {ACCENT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setAccentColor(c.value)}
                    title={c.name}
                    style={{ backgroundColor: c.value }}
                    className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                      accentColor === c.value
                        ? 'ring-2 ring-offset-2 ring-blue-600 dark:ring-offset-slate-900 scale-105'
                        : ''
                    }`}
                    aria-label={c.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {isFashionCategory ? (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 p-4">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-1">
                  Catálogo de Roupas Femininas (P, M, G e GG)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Esta vitrine exibe automaticamente a coleção feminina (vestidos, conjuntos,
                  trijuntos e macaquinhos) com seleção de tamanhos <strong>P, M, G e GG</strong>,
                  cores e sacola de compras — sem nenhum aparelho Apple/iPhone.
                </p>
              </div>
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Catálogo de aparelhos Apple (iOS)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {devices.length}/10 aparelhos cadastrados para esta vitrine.
                </p>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {devices.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                    Nenhum aparelho adicionado ainda.
                  </p>
                ) : (
                  devices.map((dev, idx) => (
                    <div
                      key={`${dev.name}-${idx}`}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {dev.name}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 ml-2">
                          {dev.brand} · {dev.storage} · {dev.condition}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          R$ {dev.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDevices(devices.filter((_, i) => i !== idx))}
                          className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                          aria-label="Remover aparelho"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="Ex: iPhone 15 Pro"
                  className="col-span-2 sm:col-span-5 px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl"
                />
                <select
                  value={newDeviceStorage}
                  onChange={(e) => setNewDeviceStorage(e.target.value)}
                  className="col-span-1 sm:col-span-2 px-2 py-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl"
                >
                  {STORAGE_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select
                  value={newDeviceCondition}
                  onChange={(e) => setNewDeviceCondition(e.target.value as DeviceCondition)}
                  className="col-span-1 sm:col-span-3 px-2 py-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl"
                >
                  <option value="Lacrado">Lacrado</option>
                  <option value="Seminovo">Seminovo</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={newDevicePrice}
                  onChange={(e) => setNewDevicePrice(e.target.value)}
                  placeholder="Preço"
                  className="col-span-2 sm:col-span-2 px-2.5 py-2 text-xs font-mono bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <button
                type="button"
                onClick={handleAddDevice}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar aparelho ao catálogo
              </button>
            </div>
          )}

          <div>
            <label className={labelClass}>
              Observações internas (visíveis apenas para você)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              className={inputClass}
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Salvando...' : site ? 'Salvar alterações' : 'Publicar site'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
