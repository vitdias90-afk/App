import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, FolderKanban, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { SITE_STATUS_LABELS } from '../lib/constants';
import { formatCurrency, formatDateBR, getPublicSiteShareUrl } from '../lib/formatters';
import { SiteRecord, SiteStatus } from '../types';

interface SitesSectionProps {
  sites: SiteRecord[];
  onCreate: () => void;
  onEdit: (site: SiteRecord) => void;
  onPreview: (site: SiteRecord) => void;
  onDelete: (site: SiteRecord) => void;
  onOpenMySitesHub?: () => void;
}

const STATUS_STYLE: Record<SiteStatus, string> = {
  active: 'text-emerald-700 dark:text-emerald-400',
  building: 'text-amber-700 dark:text-amber-400',
  pending: 'text-orange-700 dark:text-orange-400',
  paused: 'text-red-700 dark:text-red-400',
};

export function SitesSection({ sites, onCreate, onEdit, onPreview, onDelete, onOpenMySitesHub }: SitesSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SiteStatus>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sites.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.clientName.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q)
      );
    });
  }, [sites, search, statusFilter]);

  const handleCopy = async (site: SiteRecord) => {
    try {
      await navigator.clipboard.writeText(getPublicSiteShareUrl(site.slug, site.domain));
      setCopiedId(site.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard refusal
    }
  };

  return (
    <div className="space-y-6">
      {onOpenMySitesHub && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <FolderKanban className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Bloco Completo: Todos os Sites & Páginas do Projeto
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Veja juntos seus jogos (/jogos), tesouraria (/admin-cassino), lojas, portais, mentorias e anotações salvas na nuvem.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMySitesHub}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            Abrir Central (/meus-sites)
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative w-full lg:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar loja, cidade ou cliente..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'active', label: 'Ativos' },
                { id: 'building', label: 'Em criação' },
                { id: 'pending', label: 'Aguardando' },
                { id: 'paused', label: 'Pausados' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {sites.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
            Nenhuma loja cadastrada ainda
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Adicione o primeiro site de eletrônicos Apple (iOS) para começar a gerenciar.
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Novo site
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Loja / Slug</th>
                  <th className="px-5 py-3.5">Especialidade</th>
                  <th className="px-5 py-3.5">Cliente</th>
                  <th className="px-5 py-3.5">Catálogo</th>
                  <th className="px-5 py-3.5">Situação</th>
                  <th className="px-5 py-3.5">Vencimento</th>
                  <th className="px-5 py-3.5 text-right">Mensalidade</th>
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
                      Nenhum site encontrado para os filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  filtered.map((site) => {
                    const lowerSlug = site.slug.toLowerCase();
                    const lowerCat = site.category.toLowerCase();
                    const isFashion =
                      lowerSlug.includes('doceflor') ||
                      lowerSlug.includes('nanna') ||
                      lowerSlug.includes('shana') ||
                      lowerCat.includes('roupa') ||
                      lowerCat.includes('moda') ||
                      lowerCat.includes('vestido');
                    const iosDevices = site.devices.filter((d) => d.brand === 'iOS');
                    const sealedCount = iosDevices.filter((d) => d.condition === 'Lacrado').length;
                    const usedCount = iosDevices.filter((d) => d.condition === 'Seminovo').length;
                    const displaySpecialty =
                      isFashion && lowerCat.includes('ios') ? 'Roupas femininas' : site.category;
                    return (
                      <tr
                        key={site.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => onPreview(site)}
                            className="font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-left block cursor-pointer"
                          >
                            {site.name}
                          </button>
                          <a
                            href={getPublicSiteShareUrl(site.slug, site.domain)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] text-blue-600 dark:text-blue-400 hover:underline truncate max-w-[230px] block"
                          >
                            {getPublicSiteShareUrl(site.slug, site.domain).replace(/^https?:\/\//, '')}
                          </a>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          <div>{displaySpecialty}</div>
                          <div className="text-slate-400 dark:text-slate-500">{site.city}</div>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                          {site.clientName}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {isFashion
                            ? 'Vestidos · Conjuntos · P ao GG'
                            : `${sealedCount} Lacrados · ${usedCount} Seminovos`}
                        </td>
                        <td
                          className={`px-5 py-3.5 text-xs font-medium whitespace-nowrap ${STATUS_STYLE[site.status]}`}
                        >
                          {SITE_STATUS_LABELS[site.status]}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDateBR(site.nextDueDate)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {formatCurrency(site.monthlyPrice)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onPreview(site)}
                              title="Visualizar vitrine"
                              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(site)}
                              title="Copiar link público"
                              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            >
                              {copiedId === site.id ? (
                                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onEdit(site)}
                              title="Editar site"
                              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteId === site.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDelete(site);
                                }}
                                className="px-2 py-1 text-[11px] font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 whitespace-nowrap cursor-pointer"
                              >
                                Confirmar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(site.id)}
                                title="Excluir site"
                                className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg cursor-pointer"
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
      )}
    </div>
  );
}
