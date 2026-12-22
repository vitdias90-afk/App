import { LogIn, ShieldCheck, Store } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/constants';
import { ImageWithFallback } from './ImageWithFallback';

interface LoginViewProps {
  onSignIn: () => void;
  loading: boolean;
  error: string | null;
  onOpenStorefront?: () => void;
}

export function LoginView({ onSignIn, loading, error, onOpenStorefront }: LoginViewProps) {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-5 flex flex-col justify-between px-8 py-10 sm:px-14 lg:px-16">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            VitrineGestor
          </span>
          {onOpenStorefront && (
            <button
              type="button"
              onClick={onOpenStorefront}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              Ver vitrine
            </button>
          )}
        </div>

        <div className="my-12 max-w-md">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-3">
            Painel administrativo · Apple (iOS)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] [text-wrap:balance] mb-4">
            Gerencie as lojas de iPhones que você vende na região.
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400 mb-8">
            Centralize lojas parceiras, catálogos exclusivos de aparelhos Apple (iOS), mensalidades,
            vencimentos e links públicos em um único painel seguro.
          </p>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={onSignIn}
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Conectando...' : 'Entrar com Google'}
          </button>

          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Acesso restrito ao administrador autorizado. Os dados de clientes e cobranças ficam
              protegidos no banco de dados na nuvem.
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-400 dark:text-slate-500">
          VitrineGestor · Gestão de vitrines digitais locais
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-7 relative bg-slate-100 dark:bg-slate-900 overflow-hidden">
        <ImageWithFallback
          src={ASSET_IMAGES.electronicsHero}
          alt="Interior minimalista de loja de smartphones Apple (iOS)"
          className="w-full h-full object-cover"
          fallbackLabel="VitrineGestor · Lojas Apple (iOS)"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 max-w-xl text-white">
          <p className="text-xs font-medium text-white/80 mb-2">
            Vitrines prontas para vender
          </p>
          <p className="font-display text-2xl font-semibold leading-snug [text-wrap:balance]">
            Publique lojas exclusivas de iPhone com catálogo atualizado e pedido direto
            no WhatsApp do lojista.
          </p>
        </div>
      </div>
    </div>
  );
}
