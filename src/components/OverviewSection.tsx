import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CreditCard,
  FolderKanban,
  Globe,
  Plus,
  Smartphone,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  PAYMENT_STATUS_LABELS,
  SITE_STATUS_LABELS,
} from '../lib/constants';
import { formatCurrency, formatDateBR } from '../lib/formatters';
import { ClientRecord, OrderRecord, PaymentRecord, SiteRecord } from '../types';

interface OverviewSectionProps {
  sites: SiteRecord[];
  clients: ClientRecord[];
  payments: PaymentRecord[];
  orders: OrderRecord[];
  alreadySeeded: boolean;
  seeding: boolean;
  isDark: boolean;
  onSeedDemo: () => void;
  onCreateSite: () => void;
  onNavigateSites: () => void;
  onNavigatePayments: () => void;
  onPreviewSite: (site: SiteRecord) => void;
  onOpenMySitesHub?: () => void;
}

const SITE_STATUS_COLOR_DARK: Record<SiteRecord['status'], string> = {
  active: 'text-emerald-700 dark:text-emerald-400',
  building: 'text-amber-700 dark:text-amber-400',
  pending: 'text-orange-700 dark:text-orange-400',
  paused: 'text-red-700 dark:text-red-400',
};

const PAYMENT_STATUS_COLOR_DARK: Record<PaymentRecord['status'], string> = {
  paid: 'text-emerald-700 dark:text-emerald-400',
  pending: 'text-amber-700 dark:text-amber-400',
  overdue: 'text-red-700 dark:text-red-400',
};

export function OverviewSection({
  sites,
  clients,
  payments,
  orders,
  alreadySeeded,
  seeding,
  isDark,
  onSeedDemo,
  onCreateSite,
  onNavigateSites,
  onNavigatePayments,
  onPreviewSite,
  onOpenMySitesHub,
}: OverviewSectionProps) {
  const stats = useMemo(() => {
    const activeSites = sites.filter((s) => s.status === 'active');
    const mrr = activeSites.reduce((acc, s) => acc + s.monthlyPrice, 0);
    const pendingTotal = payments
      .filter((p) => p.status === 'pending' || p.status === 'overdue')
      .reduce((acc, p) => acc + p.amount, 0);
    const receivedTotal = payments
      .filter((p) => p.status === 'paid')
      .reduce((acc, p) => acc + p.amount, 0);
    const salesConfirmedTotal = orders
      .filter((o) => o.status === 'paid' || o.status === 'shipping' || o.status === 'completed')
      .reduce((acc, o) => acc + Number(o.amount || 0), 0);
    const iosDevicesList = sites.flatMap((s) => s.devices.filter((d) => d.brand === 'iOS'));
    const totalDevices = iosDevicesList.length;
    const sealedCount = iosDevicesList.filter((d) => d.condition === 'Lacrado').length;
    const usedCount = iosDevicesList.filter((d) => d.condition === 'Seminovo').length;

    return {
      mrr,
      activeCount: activeSites.length,
      totalSites: sites.length,
      clientsCount: clients.length,
      pendingTotal,
      receivedTotal,
      salesConfirmedTotal,
      totalDevices,
      sealedCount,
      usedCount,
    };
  }, [sites, clients, payments, orders]);

  const chartData = useMemo(() => {
    const byMonth = new Map<string, { month: string; recebido: number; pendente: number }>();
    payments.forEach((p) => {
      const key = p.dueDate.slice(0, 7);
      const [y, m] = key.split('-');
      const label = `${m}/${y.slice(2)}`;
      const entry = byMonth.get(key) || { month: label, recebido: 0, pendente: 0 };
      if (p.status === 'paid') {
        entry.recebido += p.amount;
      } else {
        entry.pendente += p.amount;
      }
      byMonth.set(key, entry);
    });
    return Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([, v]) => v);
  }, [payments]);

  const conditionMixData = useMemo(() => {
    return [
      { name: 'Lacrado', value: stats.sealedCount, color: '#2563eb' },
      { name: 'Seminovo', value: stats.usedCount, color: '#0f172a' },
    ].filter((d) => d.value > 0);
  }, [stats.sealedCount, stats.usedCount]);

  const upcomingSites = useMemo(() => {
    return [...sites]
      .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
      .slice(0, 5);
  }, [sites]);

  const recentPayments = useMemo(() => {
    return [...payments]
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
      .slice(0, 5);
  }, [payments]);

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickFill = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    borderRadius: '10px',
    border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  if (sites.length === 0 && clients.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center max-w-2xl mx-auto mt-6">
        <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
          <Smartphone className="w-6 h-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Seu painel está pronto para começar
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
          Cadastre a primeira loja de aparelhos Apple (iOS) para gerar a vitrine pública,
          controlar mensalidades e acompanhar vencimentos em tempo real.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onCreateSite}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Cadastrar primeiro site
          </button>
          {!alreadySeeded && (
            <button
              type="button"
              onClick={onSeedDemo}
              disabled={seeding}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {seeding ? 'Carregando exemplos...' : 'Carregar 2 lojas de exemplo'}
            </button>
          )}
        </div>
      </div>
    );
  }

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
                Central Organizada de Sites Criados
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Acesse /jogos, /admin-cassino, lojas, mentorias, portais e seus links salvos na nuvem sem se perder.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMySitesHub}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            Abrir Meus Sites (/meus-sites)
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 SkillPath-style KPI summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Receita mensal (MRR)
            </p>
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {formatCurrency(stats.mrr)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              {stats.activeCount} {stats.activeCount === 1 ? 'site ativo' : 'sites ativos'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Lojas gerenciadas
            </p>
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {stats.totalSites}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
              {stats.totalDevices} aparelhos no catálogo
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Clientes locais
            </p>
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {stats.clientsCount}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              Vendedores parceiros
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Total recebido (painel)
            </p>
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {formatCurrency(stats.receivedTotal + stats.salesConfirmedTotal)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
              Vendas: {formatCurrency(stats.salesConfirmedTotal)} · Planos pend.:{' '}
              {formatCurrency(stats.pendingTotal)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Analytics Row: Smooth Area Chart + Brand Distribution Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Desempenho de receita
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Evolução de valores pagos e pendentes por vencimento
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigatePayments}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Ver financeiro
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Registre cobranças na aba Financeiro para visualizar o gráfico.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillRecebido" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillPendente" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: tickFill }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: tickFill }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `R$${v}`}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={tooltipStyle}
                  />
                  <Area
                    type="monotone"
                    dataKey="recebido"
                    name="Recebido"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#fillRecebido)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pendente"
                    name="Pendente"
                    stroke="#f97316"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#fillPendente)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Distribuição do catálogo
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Proporção de iPhones lacrados e seminovos publicados
          </p>

          {conditionMixData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Adicione aparelhos às lojas para ver o comparativo.
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={conditionMixData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {conditionMixData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    iPhones lacrados
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {stats.sealedCount} aparelhos
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    iPhones seminovos
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {stats.usedCount} aparelhos
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Data Row: Upcoming renewals + Recent transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Próximos vencimentos
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Renovações por data mais próxima
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateSites}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Ver todos
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingSites.map((site) => (
              <div
                key={site.id}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onPreviewSite(site)}
                    className="font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block text-left cursor-pointer"
                  >
                    {site.name}
                  </button>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {site.city} ·{' '}
                    <span className={SITE_STATUS_COLOR_DARK[site.status]}>
                      {SITE_STATUS_LABELS[site.status]}
                    </span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(site.monthlyPrice)}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatDateBR(site.nextDueDate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Lançamentos recentes
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Últimas mensalidades e implantações
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigatePayments}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Gerenciar
            </button>
          </div>

          {recentPayments.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Nenhuma cobrança registrada ainda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Loja</th>
                    <th className="px-6 py-3">Cliente</th>
                    <th className="px-6 py-3">Vencimento</th>
                    <th className="px-6 py-3">Situação</th>
                    <th className="px-6 py-3 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentPayments.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                        {p.siteName}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300 text-xs">
                        {p.clientName}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        {formatDateBR(p.dueDate)}
                      </td>
                      <td
                        className={`px-6 py-3.5 text-xs font-medium ${PAYMENT_STATUS_COLOR_DARK[p.status]}`}
                      >
                        {PAYMENT_STATUS_LABELS[p.status]}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
