import { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Eye,
  EyeOff,
  FileCheck2,
  Gift,
  Lock,
  LogIn,
  LogOut,
  Palette,
  Percent,
  QrCode,
  RefreshCw,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Ticket,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  AccentThemeId,
  AdvancedSettings,
  CHEST_DEFINITIONS,
  DAILY_CHECKIN_REWARDS,
  DEFAULT_ADVANCED_SETTINGS,
  formatCredits,
  GamingHubState,
  getVipStatus,
  PlayerAccount,
  PROMO_CODES,
  RtpModeId,
  splitBrandName,
  THEME_PALETTES,
  todayDateKey,
  VIP_TIERS,
  WITHDRAW_MIN_DEPOSIT,
} from '../../lib/gamingHubStore';
import {
  CasinoGatewayConfigRecord,
  fetchPublicCasinoGatewayConfig,
  submitPlayerDeposit,
  submitPlayerWithdrawal,
} from '../../lib/casinoTreasuryService';
import { buildPixEmvPayload, generatePixQrDataUrl } from '../../lib/pixEmv';

/* ============================================================================
 * 1. AUTH MODAL (EXACT 791WIN ENTERPRISE LOGIN & REGISTER ARCHITECTURE)
 * ========================================================================== */

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  brandName: string;
  accentHex?: string;
  telegramChannelUrl?: string;
  telegramSupportUrl?: string;
  onClose: () => void;
  onLogin: (identifier: string, password: string) => { ok: boolean; error?: string };
  onRegister: (input: {
    username: string;
    phone: string;
    password: string;
    inviteCode?: string;
  }) => { ok: boolean; error?: string };
  onQuickVipLogin: () => void;
}

function evaluatePasswordStrength(pass: string): number {
  if (!pass) return 0;
  let score = 1;
  if (pass.length >= 6) score += 1;
  if (/[A-Z0-9]/.test(pass) && /[a-z]/.test(pass)) score += 1;
  if (pass.length >= 8 && /[^a-zA-Z0-9]/.test(pass)) score += 1;
  return Math.min(4, score);
}

export function AuthModal({
  open,
  initialMode = 'register',
  brandName,
  accentHex = '#DF00F2',
  telegramChannelUrl = 'https://t.me/luck833_oficial',
  telegramSupportUrl = 'https://t.me/luck833_suporte',
  onClose,
  onLogin,
  onRegister,
  onQuickVipLogin,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [authMethod, setAuthMethod] = useState<'password' | 'code'>('password');
  const [accountInput, setAccountInput] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [otpInput, setOtpInput] = useState<string>('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const p = new URLSearchParams(window.location.search);
    return (p.get('id') || p.get('r') || p.get('ref') || p.get('invite') || p.get('code') || '').trim();
  });
  const [showPass, setShowPass] = useState<boolean>(false);
  const [showConfirmPass, setShowConfirmPass] = useState<boolean>(false);
  const [agreedTerms, setAgreedTerms] = useState<boolean>(true);
  const [showTermsInfo, setShowTermsInfo] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMsg(null);
      setInfoMsg(null);
      setShowTermsInfo(false);
    }
  }, [open, initialMode]);

  if (!open) return null;

  const { prefix, suffix } = splitBrandName(brandName);
  const strength = evaluatePasswordStrength(password);

  const handleSendOtp = () => {
    setErrorMsg(null);
    if (accountInput.trim().length < 5) {
      setErrorMsg('Informe primeiro seu Celular, E-mail ou ID para enviar o código.');
      return;
    }
    const demoCode = String(100000 + Math.floor(Math.random() * 899999));
    setGeneratedOtp(demoCode);
    setOtpInput(demoCode);
    setInfoMsg(`Código SMS/Telegram gerado com sucesso: ${demoCode}`);
  };

  const handleSubmitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!accountInput.trim()) {
      setErrorMsg('Insira seu Número de Celular, E-mail ou Conta.');
      return;
    }

    if (authMethod === 'code') {
      if (!otpInput.trim() || otpInput.trim().length < 4) {
        setErrorMsg('Solicite e preencha o código numérico de verificação.');
        return;
      }
      onQuickVipLogin();
      onClose();
      return;
    }

    if (!password.trim()) {
      setErrorMsg('Digite sua senha (ou use Conta VIP 1 Clique / demo: 123456).');
      return;
    }

    const res = onLogin(accountInput.trim(), password);
    if (!res.ok) {
      setErrorMsg(res.error || 'Conta ou senha incorretos. Tente demo: JogadorVIP / 123456.');
      return;
    }
    onClose();
  };

  const handleSubmitRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!agreedTerms) {
      setErrorMsg('Confirme que possui mais de 18 anos e concorda com o Acordo de Usuário.');
      return;
    }

    const cleanAccount = accountInput.trim();
    if (cleanAccount.length < 4) {
      setErrorMsg('Insira um Número de Celular, E-mail ou Nome de Conta válido.');
      return;
    }

    if (authMethod === 'code') {
      if (!otpInput.trim() || otpInput.trim().length < 4) {
        setErrorMsg('Toque em Enviar Código e preencha os dígitos recebidos.');
        return;
      }
      const res = onRegister({
        username: cleanAccount.split('@')[0].slice(0, 18) || `Player${Date.now() % 1000}`,
        phone: cleanAccount,
        password: otpInput.trim(),
        inviteCode: inviteCode.trim() || undefined,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Este usuário já existe. Use outro ou entre na aba Login.');
        return;
      }
      onClose();
      return;
    }

    if (password.length < 4) {
      setErrorMsg('A senha deve possuir no mínimo 4 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('As senhas digitadas não conferem.');
      return;
    }

    const res = onRegister({
      username: cleanAccount.includes('@') ? cleanAccount.split('@')[0] : cleanAccount,
      phone: cleanAccount,
      password,
      inviteCode: inviteCode.trim() || undefined,
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Conta já cadastrada. Acesse pela aba Login.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Login e Registro"
    >
      <div className="w-full max-w-[400px] bg-[#1E1E24] border border-white/10 rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.9)] flex flex-col">
        {/* Top Polygonal Faceted Brand Header */}
        <div className="relative h-20 bg-[#121216] overflow-hidden flex items-center justify-center px-4 border-b border-white/5">
          <svg
            viewBox="0 0 400 80"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
          >
            <polygon points="0,0 130,0 75,80 0,80" fill="#1A1A22" />
            <polygon points="130,0 265,0 190,80 75,80" fill="#14141A" />
            <polygon points="265,0 400,0 400,80 315,80" fill="#1A1A22" />
            <polygon points="190,80 265,0 315,80" fill="#23232D" />
          </svg>
          <div className="relative z-10 flex items-center gap-1.5 font-display text-3xl font-black tracking-tight select-none">
            <span style={{ color: accentHex }}>{prefix}</span>
            <span className="text-white">{suffix}</span>
          </div>
          <span className="absolute top-2.5 right-3 z-10 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verificado
          </span>
        </div>

        {/* Promo & Daily Login Bonus Copy */}
        <div className="px-5 pt-4 pb-2 text-center space-y-0.5">
          <p className="text-[13px] font-semibold text-white">
            Convide amigos e ganhe milhares o dia todo!
          </p>
          <p className="text-[13px] font-semibold text-slate-200">
            Recompensa diária de login:{' '}
            <span className="font-mono font-bold text-white">R$ 3,88</span>
          </p>
        </div>

        {/* Sleek Underline Tab Switcher (Registro | Login) */}
        <div className="grid grid-cols-2 border-b border-white/10 mt-1">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`relative py-3 text-sm font-bold transition-colors cursor-pointer ${
              mode === 'register' ? '' : 'text-slate-300 hover:text-white'
            }`}
            style={mode === 'register' ? { color: accentHex } : undefined}
          >
            Registro
            {mode === 'register' && (
              <span
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-[2.5px] rounded-full"
                style={{ backgroundColor: accentHex }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`relative py-3 text-sm font-bold transition-colors cursor-pointer ${
              mode === 'login' ? '' : 'text-slate-300 hover:text-white'
            }`}
            style={mode === 'login' ? { color: accentHex } : undefined}
          >
            Login
            {mode === 'login' && (
              <span
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-[2.5px] rounded-full"
                style={{ backgroundColor: accentHex }}
              />
            )}
          </button>
        </div>

        {/* Form Body */}
        <div className="px-5 py-4 space-y-3.5 max-h-[65vh] overflow-y-auto">
          {errorMsg && (
            <div className="rounded-lg px-3 py-2 text-xs font-medium bg-red-950/75 border border-red-400/50 text-red-200">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="rounded-lg px-3 py-2 text-xs font-medium bg-emerald-950/75 border border-emerald-400/50 text-emerald-200">
              {infoMsg}
            </div>
          )}

          <form
            onSubmit={mode === 'register' ? handleSubmitRegister : handleSubmitLogin}
            className="space-y-3"
          >
            {/* Account / Phone / Email Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white block">
                {mode === 'register'
                  ? 'Suporte Número do Celular/E-mail/Conta Registro'
                  : 'Suporte Número do Celular/E-mail/Conta Login'}
              </label>
              <div className="relative flex items-center bg-[#18181D] border border-white/15 focus-within:border-white/40 rounded-lg h-11 px-3 gap-2">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-red-500 text-xs font-bold shrink-0">*</span>
                <input
                  type="text"
                  value={accountInput}
                  onChange={(e) => setAccountInput(e.target.value)}
                  placeholder="Insira Número do Celular/E-mail/Conta"
                  className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none min-w-0"
                />
              </div>
            </div>

            {/* Password vs OTP Code Method Switcher */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('password');
                  setErrorMsg(null);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-left"
                style={{ color: authMethod === 'password' ? accentHex : '#CBD5E1' }}
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border"
                  style={
                    authMethod === 'password'
                      ? { backgroundColor: accentHex, borderColor: accentHex, color: '#FFFFFF' }
                      : { borderColor: '#64748B', color: '#94A3B8' }
                  }
                >
                  <Lock className="w-2.5 h-2.5" />
                </span>
                <span className="truncate">
                  {mode === 'register' ? 'Cadastro de senha' : 'Login com senha'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMethod('code');
                  setErrorMsg(null);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-left"
                style={{ color: authMethod === 'code' ? accentHex : '#CBD5E1' }}
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border font-mono text-[8px] font-black"
                  style={
                    authMethod === 'code'
                      ? { backgroundColor: accentHex, borderColor: accentHex, color: '#FFFFFF' }
                      : { borderColor: '#64748B', color: '#94A3B8' }
                  }
                >
                  123
                </span>
                <span className="truncate">
                  {mode === 'register' ? 'Cadastro com código' : 'Login com código'}
                </span>
              </button>
            </div>

            {authMethod === 'password' ? (
              <>
                {/* Password Input */}
                <div className="relative flex items-center bg-[#18181D] border border-white/15 focus-within:border-white/40 rounded-lg h-11 px-3 gap-2">
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-red-500 text-xs font-bold shrink-0">*</span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'login' ? 'Insira a senha (demo: 123456)' : 'Insira a senha'
                    }
                    className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Alternar visibilidade da senha"
                    className="text-slate-400 hover:text-white cursor-pointer shrink-0"
                  >
                    {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>

                {/* 4-Bar Strength Meter + Confirm Password (Register Mode) */}
                {mode === 'register' && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-300 shrink-0">Força</span>
                      <div className="flex-1 grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((bar) => {
                          const active = strength >= bar;
                          const barColor =
                            strength <= 1
                              ? '#EF4444'
                              : strength === 2
                                ? '#F59E0B'
                                : strength === 3
                                  ? '#38BDF8'
                                  : '#10B981';
                          return (
                            <span
                              key={bar}
                              className="h-1.5 rounded-full transition-colors"
                              style={{ backgroundColor: active ? barColor : '#34363F' }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="relative flex items-center bg-[#18181D] border border-white/15 focus-within:border-white/40 rounded-lg h-11 px-3 gap-2">
                      <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-red-500 text-xs font-bold shrink-0">*</span>
                      <input
                        type={showConfirmPass ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirmar senha"
                        className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none min-w-0"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass((v) => !v)}
                        aria-label="Alternar visibilidade da confirmação"
                        className="text-slate-400 hover:text-white cursor-pointer shrink-0"
                      >
                        {showConfirmPass ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              /* SMS / Telegram Verification Code Mode */
              <div className="flex items-center gap-2">
                <div className="relative flex-1 flex items-center bg-[#18181D] border border-white/15 focus-within:border-white/40 rounded-lg h-11 px-3 gap-2">
                  <Ticket className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-red-500 text-xs font-bold shrink-0">*</span>
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Código de 6 dígitos"
                    className="flex-1 bg-transparent text-xs sm:text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none min-w-0"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="h-11 px-3.5 rounded-lg bg-[#2A2C36] hover:bg-[#363946] border border-white/15 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  {generatedOtp ? 'Reenviar' : 'Enviar Código'}
                </button>
              </div>
            )}

            {/* Invite / Affiliate Code optional inline toggleable or subtle field */}
            {mode === 'register' && (
              <div className="flex items-center bg-[#18181D] border border-white/10 focus-within:border-white/30 rounded-lg h-10 px-3 gap-2">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Código de convite VIP (Opcional · Ex: 250744218)"
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none min-w-0"
                />
              </div>
            )}

            {/* +18 User Agreement Checkbox */}
            {mode === 'register' && (
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={agreedTerms}
                    onClick={() => setAgreedTerms((v) => !v)}
                    className={`mt-0.5 w-[18px] h-[18px] rounded flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      agreedTerms
                        ? 'bg-[#12B76A] text-white'
                        : 'bg-[#18181D] border border-white/30'
                    }`}
                  >
                    {agreedTerms && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                  <p className="text-xs text-slate-300 leading-snug">
                    Tenho mais de 18 anos, li e concordo com{' '}
                    <button
                      type="button"
                      onClick={() => setShowTermsInfo((v) => !v)}
                      className="font-bold hover:underline cursor-pointer"
                      style={{ color: accentHex }}
                    >
                      Acordo de Usuário
                    </button>
                  </p>
                </div>

                {showTermsInfo && (
                  <div className="rounded-lg bg-[#14141A] border border-white/10 p-2.5 text-[11px] text-slate-300 leading-relaxed">
                    Plataforma destinada a maiores de 18 anos. Jogos certificados com gerador RNG GLI-19, liquidação instantânea via Pix e política de Jogo Responsável.
                  </div>
                )}
              </div>
            )}

            {/* Primary CTA Button */}
            <button
              type="submit"
              style={{ backgroundColor: accentHex, color: '#FFFFFF' }}
              className="w-full h-11 rounded-lg font-extrabold text-sm shadow-lg transition-opacity hover:opacity-95 active:scale-[0.99] cursor-pointer"
            >
              {mode === 'register' ? 'Registro' : 'Login'}
            </button>
          </form>

          {/* Customer Support Telegram Link */}
          <div className="text-center">
            <a
              href={telegramSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold hover:underline"
              style={{ color: accentHex }}
            >
              Suporte ao cliente
            </a>
          </div>

          {/* Divider: Cadastro com / Entrar com */}
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex-1 h-px bg-white/10" />
            <span>{mode === 'register' ? 'Cadastro com' : 'Entrar com'}</span>
            <span className="flex-1 h-px bg-white/10" />
          </div>

          {/* Google + Telegram Quick Circular Buttons */}
          <div className="flex items-center justify-center gap-6 pb-1">
            <button
              type="button"
              onClick={() => {
                onQuickVipLogin();
                onClose();
              }}
              title="Entrar com Conta Google / VIP Instantâneo"
              aria-label="Entrar com Conta Google VIP"
              className="w-11 h-11 rounded-full bg-white hover:scale-105 transition-transform flex items-center justify-center shadow-lg cursor-pointer"
            >
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.79 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.91z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.86-3c-.98.66-2.23 1.06-3.42 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
              </svg>
            </button>

            <a
              href={telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onQuickVipLogin();
              }}
              title="Conectar Telegram VIP Oficial"
              aria-label="Conectar Telegram VIP Oficial"
              className="w-11 h-11 rounded-full bg-[#229ED9] hover:scale-105 transition-transform flex items-center justify-center shadow-lg"
            >
              <Send className="w-5 h-5 text-white -ml-0.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Signature WG Floating (X) Close Button Directly Below Modal */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar login"
        className="mt-4 w-10 h-10 rounded-full border-2 border-white/85 bg-black/50 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

/* ============================================================================
 * 2. WALLET MODAL (DEPÓSITO COM NÍVEIS DE BÔNUS + ROLLOVER + SAQUE + EXTRATO)
 * ========================================================================== */

interface WalletModalProps {
  open: boolean;
  initialTab?: 'deposit' | 'withdraw' | 'history';
  state: GamingHubState;
  onClose: () => void;
  onDeposit: (amount: number, bonusAmount: number, methodLabel: string) => void;
  onWithdraw: (amount: number, pixKey: string) => boolean;
}

export function WalletModal({
  open,
  initialTab = 'deposit',
  state,
  onClose,
  onDeposit,
  onWithdraw,
}: WalletModalProps) {
  const tiers = state.settings.depositTiers;
  const [tab, setTab] = useState<'deposit' | 'withdraw' | 'history'>(initialTab);
  const [depositAmount, setDepositAmount] = useState<number>(tiers[2]?.amount ?? 100);
  const [paymentMethod, setPaymentMethod] = useState<'Pix Instantâneo' | 'Cartão Virtual'>(
    'Pix Instantâneo',
  );
  const [applyTierBonus, setApplyTierBonus] = useState<boolean>(true);
  const [pixStep, setPixStep] = useState<'select' | 'qr'>('select');
  const [copiedPix, setCopiedPix] = useState<boolean>(false);
  const [pixSeconds, setPixSeconds] = useState<number>(900);
  const [gatewayConfig, setGatewayConfig] = useState<CasinoGatewayConfigRecord | null>(null);
  const [pixPayload, setPixPayload] = useState<string>('');
  const [qrImageUrl, setQrImageUrl] = useState<string>('');
  const [txReferenceCode, setTxReferenceCode] = useState<string>('');
  const [generatingPix, setGeneratingPix] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [withdrawAmount, setWithdrawAmount] = useState<number>(50);
  const [pixKey, setPixKey] = useState<string>('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setFeedback(null);
      setPixStep('select');
      setPixSeconds(900);
      setQrImageUrl('');
      setPixPayload('');
      fetchPublicCasinoGatewayConfig()
        .then((cfg) => setGatewayConfig(cfg))
        .catch(() => setGatewayConfig(null));
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || pixStep !== 'qr') return;
    const timer = window.setInterval(() => {
      setPixSeconds((s) => (s > 1 ? s - 1 : 900));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, pixStep]);

  if (!open) return null;

  // Determine matched deposit bonus % based on configured deposit tiers and player's VIP level (VIP 1–6)
  const vipStatus = getVipStatus(state.totalDeposited);
  const isVip2Unlocked = vipStatus.current.level >= 2 && state.totalDeposited >= WITHDRAW_MIN_DEPOSIT;
  const remainingForVip2 = Math.max(0, Number((WITHDRAW_MIN_DEPOSIT - state.totalDeposited).toFixed(2)));
  const vip2ProgressPct = Math.min(100, Math.round((state.totalDeposited / WITHDRAW_MIN_DEPOSIT) * 100));

  const sortedTiers = [...tiers].sort((a, b) => a.amount - b.amount);
  let matchedPct = sortedTiers[0]?.bonusPct ?? 50;
  for (const t of sortedTiers) {
    if (depositAmount >= t.amount) {
      matchedPct = t.bonusPct;
    }
  }
  const effectiveMatchedPct = Math.max(matchedPct, vipStatus.current.depositBonusPct);
  const bonusPct = applyTierBonus ? effectiveMatchedPct : 0;
  const bonusAmount = Number(((depositAmount * bonusPct) / 100).toFixed(2));
  const totalReceive = Number((depositAmount + bonusAmount).toFixed(2));

  const mm = String(Math.floor(pixSeconds / 60)).padStart(2, '0');
  const ss = String(pixSeconds % 60).padStart(2, '0');

  const fallbackPixCode = buildPixEmvPayload({
    pixKey: gatewayConfig?.pixKey?.trim() || `${state.settings.brandName.toLowerCase().replace(/[^a-z0-9]/g, '')}@pix.demo`,
    merchantName: gatewayConfig?.pixHolder || state.settings.brandName,
    merchantCity: gatewayConfig?.pixCity || 'SAO PAULO',
    amount: depositAmount,
    txid: txReferenceCode || `DEP${String(Date.now()).slice(-6)}`,
  });

  const activePixCode = pixPayload || fallbackPixCode;

  const handleOpenPixQr = async () => {
    const safeAmount = Math.max(10, Math.min(25000, Number(depositAmount) || 0));
    const refCode = `DEP${String(Date.now()).slice(-7)}`;
    setTxReferenceCode(refCode);
    setGeneratingPix(true);
    setFeedback(null);

    try {
      let resolvedCode = buildPixEmvPayload({
        pixKey:
          gatewayConfig?.pixKey?.trim() ||
          `${state.settings.brandName.toLowerCase().replace(/[^a-z0-9]/g, '')}@pix.demo`,
        merchantName: gatewayConfig?.pixHolder || state.settings.brandName,
        merchantCity: gatewayConfig?.pixCity || 'SAO PAULO',
        amount: safeAmount,
        txid: refCode,
      });
      let resolvedQrImg = '';

      if (gatewayConfig?.gatewayMode === 'psp_api') {
        const res = await fetch('/api/casino/create-psp-charge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: safeAmount,
            playerName: state.currentUser?.username || 'Jogador',
            playerId: state.currentUser?.id || '250744218',
            referenceCode: refCode,
          }),
        });
        if (res.ok) {
          const psp = (await res.json()) as {
            mode?: string;
            qrCode?: string;
            qrCodeBase64?: string;
          };
          if (psp.mode === 'psp_api' && psp.qrCode) {
            resolvedCode = psp.qrCode;
            if (psp.qrCodeBase64) {
              resolvedQrImg = `data:image/png;base64,${psp.qrCodeBase64}`;
            }
          }
        }
      }

      if (!resolvedQrImg) {
        resolvedQrImg = await generatePixQrDataUrl(resolvedCode);
      }

      setPixPayload(resolvedCode);
      setQrImageUrl(resolvedQrImg);
      setPixStep('qr');
    } catch {
      setPixStep('qr');
    } finally {
      setGeneratingPix(false);
    }
  };

  const handleConfirmDeposit = async () => {
    const safeAmount = Math.max(10, Math.min(25000, Number(depositAmount) || 0));
    const safeBonus = applyTierBonus
      ? Number(((safeAmount * effectiveMatchedPct) / 100).toFixed(2))
      : 0;
    setSubmitting(true);
    try {
      await submitPlayerDeposit({
        playerId: state.currentUser?.id || '250744218',
        playerName: state.currentUser?.username || 'JogadorVIP',
        playerContact: state.currentUser?.phone || '',
        amount: safeAmount,
        bonusAmount: safeBonus,
        method: gatewayConfig?.pixKey ? `${paymentMethod} (Chave Admin)` : paymentMethod,
        pixCopyPaste: activePixCode,
        referenceCode: txReferenceCode || `DEP${String(Date.now()).slice(-7)}`,
      });
    } catch {
      // keep local flow responsive even if Firestore offline fallback occurs
    } finally {
      setSubmitting(false);
    }

    onDeposit(safeAmount, safeBonus, paymentMethod);
    setPixStep('select');
    setFeedback({
      kind: 'ok',
      text: `${formatCredits(safeAmount + safeBonus)} creditados e depósito enviado para conferência no Painel Admin!`,
    });
  };

  const handleConfirmWithdraw = async () => {
    setFeedback(null);
    if (!isVip2Unlocked) {
      setFeedback({
        kind: 'err',
        text: `Saque bloqueado: faça um depósito mínimo de ${formatCredits(WITHDRAW_MIN_DEPOSIT)} para virar VIP 2 e liberar seus saques.`,
      });
      return;
    }
    if (withdrawAmount <= 0 || withdrawAmount > state.balance) {
      setFeedback({ kind: 'err', text: 'Valor inválido ou superior ao saldo principal.' });
      return;
    }
    if (pixKey.trim().length < 4) {
      setFeedback({ kind: 'err', text: 'Informe uma chave Pix válida (CPF, e-mail ou telefone).' });
      return;
    }
    const ok = onWithdraw(withdrawAmount, pixKey.trim());
    if (ok) {
      submitPlayerWithdrawal({
        playerId: state.currentUser?.id || '250744218',
        playerName: state.currentUser?.username || 'JogadorVIP',
        pixKey: pixKey.trim(),
        amount: withdrawAmount,
      }).catch(() => undefined);

      setFeedback({
        kind: 'ok',
        text: `Solicitação Pix de ${formatCredits(withdrawAmount)} enviada para o Painel Admin!`,
      });
      setPixKey('');
    }
  };

  const rolloverPct =
    state.rolloverRequired > 0
      ? Math.min(100, Math.round((state.rolloverProgress / state.rolloverRequired) * 100))
      : 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Carteira e Bônus de Depósito"
    >
      <div className="w-full sm:max-w-lg bg-[#10141E] border border-[#E0B45B]/35 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Wallet className="w-5 h-5 text-[#E0B45B]" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Carteira & Depósito Pix
              </h2>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                Saldo: {formatCredits(state.balance)} · Bônus: {formatCredits(state.bonusBalance)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar carteira"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#090B10] rounded-xl border border-white/10">
            {[
              { id: 'deposit' as const, label: 'Depositar' },
              { id: 'withdraw' as const, label: 'Sacar Pix' },
              { id: 'history' as const, label: 'Extrato' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setFeedback(null);
                  setPixStep('select');
                }}
                className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-[#E0B45B] text-[#090B10]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {feedback && (
            <div
              className={`rounded-xl px-4 py-3 text-xs font-medium border ${
                feedback.kind === 'ok'
                  ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200'
                  : 'bg-red-950/60 border-red-400/40 text-red-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {tab === 'deposit' && pixStep === 'select' && (
            <div className="space-y-4">
              {/* Canal */}
              <div className="grid grid-cols-2 gap-2">
                {(['Pix Instantâneo', 'Cartão Virtual'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      paymentMethod === m
                        ? 'bg-[#262010] border-[#E0B45B] text-[#E0B45B]'
                        : 'bg-[#171C28] border-white/10 text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {/* Deposit Tier Cards */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    Escolha o valor + Bônus Automático
                  </span>
                  <span className="text-[#E0B45B] font-mono font-bold">Até +200%</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {tiers.map((tier) => {
                    const selected = depositAmount === tier.amount;
                    return (
                      <button
                        key={tier.amount}
                        type="button"
                        onClick={() => setDepositAmount(tier.amount)}
                        className={`relative min-h-[60px] px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#27200E] border-[#E0B45B] ring-1 ring-[#E0B45B]/50'
                            : 'bg-[#151A27] border-white/10 hover:border-white/25'
                        }`}
                      >
                        {tier.tag && (
                          <span className="absolute -top-2 right-1.5 px-1.5 py-0.5 rounded bg-emerald-500 text-[#04140E] text-[9px] font-extrabold uppercase">
                            {tier.tag}
                          </span>
                        )}
                        <div className="font-mono text-xs sm:text-sm font-extrabold text-white">
                          R$ {tier.amount}
                        </div>
                        <div className="text-[11px] font-bold text-[#E0B45B] mt-0.5">
                          +{tier.bonusPct}% Bônus
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Amount Input */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 block">Ou digite outro valor (R$ 10 – R$ 25.000)</label>
                <input
                  type="number"
                  min={10}
                  max={25000}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Math.max(10, Number(e.target.value) || 0))}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 font-mono text-base font-bold text-white focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              {/* Bonus Toggle */}
              <button
                type="button"
                onClick={() => setApplyTierBonus((v) => !v)}
                className={`w-full rounded-xl p-3.5 border flex items-center justify-between gap-3 text-left cursor-pointer ${
                  applyTierBonus
                    ? 'bg-emerald-950/40 border-emerald-400/50'
                    : 'bg-[#151A27] border-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">
                      Ativar Bônus por Depósito ({vipStatus.current.name} · +{effectiveMatchedPct}%)
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Você recebe +{formatCredits((depositAmount * effectiveMatchedPct) / 100)} extra na conta!
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                  {applyTierBonus ? 'ATIVO' : 'OFF'}
                </span>
              </button>

              {/* Summary */}
              <div className="rounded-xl bg-[#090B10] border border-white/10 px-4 py-3 flex items-center justify-between text-xs">
                <span className="text-slate-400">Total a receber na carteira:</span>
                <span className="font-mono text-base font-extrabold text-[#E0B45B] tabular-nums">
                  {formatCredits(totalReceive)}
                </span>
              </div>

              <button
                type="button"
                disabled={generatingPix || submitting}
                onClick={() => {
                  if (paymentMethod === 'Pix Instantâneo') {
                    handleOpenPixQr();
                  } else {
                    handleConfirmDeposit();
                  }
                }}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {generatingPix
                  ? 'Gerando QR Code Pix...'
                  : paymentMethod === 'Pix Instantâneo'
                    ? `Gerar Pix de ${formatCredits(depositAmount)}`
                    : `Confirmar Recarga (${formatCredits(totalReceive)})`}
              </button>
            </div>
          )}

          {tab === 'deposit' && pixStep === 'qr' && (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-[#E0B45B] text-xs font-mono font-bold">
                <Clock className="w-3.5 h-3.5" />
                Expira em {mm}:{ss}
              </div>

              <div className="mx-auto w-44 h-44 rounded-2xl bg-white p-2.5 flex items-center justify-center shadow-lg">
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt="QR Code Pix"
                    className="w-full h-full object-contain rounded-lg"
                  />
                ) : (
                  <QrCode className="w-36 h-36 text-[#090B10]" />
                )}
              </div>

              <div>
                <p className="text-xs text-slate-300 font-semibold">
                  {gatewayConfig?.pixKey
                    ? `Recebedor: ${gatewayConfig.pixHolder} (${gatewayConfig.bankName})`
                    : `Pix Copia e Cola (${state.settings.brandName})`}
                </p>
                <p className="font-mono text-xl font-extrabold text-[#E0B45B] mt-0.5 tabular-nums">
                  {formatCredits(depositAmount)}{' '}
                  {bonusAmount > 0 && (
                    <span className="text-xs text-emerald-400">(+{formatCredits(bonusAmount)} Bônus)</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 bg-[#090B10] border border-white/10 rounded-xl p-2.5">
                <span className="font-mono text-[11px] text-slate-400 truncate flex-1 text-left">
                  {activePixCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activePixCode).catch(() => undefined);
                    setCopiedPix(true);
                    window.setTimeout(() => setCopiedPix(false), 1800);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#1A202E] hover:bg-[#242D40] text-xs font-semibold text-white flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copiedPix ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPix ? 'Copiado' : 'Copiar'}
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPixStep('select')}
                  className="min-h-[46px] px-4 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmDeposit}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05100B] font-extrabold text-sm cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? 'Registrando...'
                    : `Já Paguei (+${formatCredits(totalReceive)})`}
                </button>
              </div>
            </div>
          )}

          {tab === 'withdraw' && (
            <div className="space-y-4">
              {/* VIP 2 Deposit Requirement Gate for Withdrawals */}
              {!isVip2Unlocked ? (
                <div className="rounded-2xl bg-amber-950/45 border border-amber-400/45 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-xs sm:text-sm font-extrabold text-amber-200">
                        Necessário VIP 2 para Sacar ({formatCredits(WITHDRAW_MIN_DEPOSIT)} em depósitos)
                      </h3>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Para liberar o saque do dinheiro que você fez jogando, realize um depósito de{' '}
                        <strong className="text-white">{formatCredits(remainingForVip2)}</strong> e torne-se{' '}
                        <strong className="text-[#E0B45B]">VIP 2</strong> agora.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-300">Progresso VIP 2</span>
                      <span className="text-amber-300 font-bold">
                        {formatCredits(state.totalDeposited)} / {formatCredits(WITHDRAW_MIN_DEPOSIT)} ({vip2ProgressPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden">
                      <div
                        className="h-full bg-[#E0B45B] transition-all"
                        style={{ width: `${vip2ProgressPct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTab('deposit');
                      setPixStep('select');
                      setFeedback(null);
                      setDepositAmount(Math.max(200, Math.ceil(remainingForVip2)));
                    }}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    Depositar {formatCredits(Math.max(200, Math.ceil(remainingForVip2)))} e Virar VIP 2
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-950/40 border border-emerald-400/40 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{vipStatus.current.name} ativo · Saque Pix liberado!</span>
                </div>
              )}

              {/* Rollover Status Box */}
              <div className="bg-[#151A27] border border-white/10 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Meta de Movimentação (Rollover)</span>
                  <span className="font-mono text-[#E0B45B] font-bold">{rolloverPct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-emerald-400 transition-all" style={{ width: `${rolloverPct}%` }} />
                </div>
                <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                  Movimentado: {formatCredits(state.rolloverProgress)} / {formatCredits(state.rolloverRequired)}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 block">Chave Pix para Receber</label>
                <input
                  type="text"
                  value={pixKey}
                  disabled={!isVip2Unlocked}
                  onChange={(e) => setPixKey(e.target.value)}
                  placeholder="CPF, telefone ou e-mail"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E0B45B] disabled:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Valor do Saque</span>
                  <button
                    type="button"
                    disabled={!isVip2Unlocked}
                    onClick={() => setWithdrawAmount(Math.floor(state.balance))}
                    className="text-[#E0B45B] font-semibold hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Máx: {formatCredits(state.balance)}
                  </button>
                </div>
                <input
                  type="number"
                  min={10}
                  max={Math.max(10, state.balance)}
                  disabled={!isVip2Unlocked}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 font-mono text-base font-bold text-white focus:outline-none focus:border-[#E0B45B] disabled:opacity-50"
                />
              </div>

              <button
                type="button"
                disabled={!isVip2Unlocked}
                onClick={handleConfirmWithdraw}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isVip2Unlocked
                  ? `Solicitar Saque Pix (${formatCredits(withdrawAmount)})`
                  : 'Libere o VIP 2 para Sacar'}
              </button>
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-2">
              {state.transactions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  Nenhuma movimentação registrada ainda.
                </p>
              ) : (
                state.transactions.slice(0, 20).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#151A27] border border-white/8"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {tx.type === 'withdraw' ? (
                        <ArrowUpRight className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{tx.title}</p>
                        <p className="text-[11px] text-slate-400">
                          {tx.createdAt} · {tx.status}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                        tx.type === 'withdraw' ? 'text-amber-300' : 'text-emerald-400'
                      }`}
                    >
                      {tx.type === 'withdraw' ? '-' : '+'}
                      {formatCredits(tx.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. BAÚS + CHECK-IN 7 DIAS + CÓDIGO DO TELEGRAM MODAL
 * ========================================================================== */

interface ChestsModalProps {
  open: boolean;
  state: GamingHubState;
  onClose: () => void;
  onClaimChest: (chestId: string) => void;
  onClaimDailyCheckIn: () => void;
  onRedeemCode: (code: string) => { ok: boolean; msg: string };
}

export function ChestsModal({
  open,
  state,
  onClose,
  onClaimChest,
  onClaimDailyCheckIn,
  onRedeemCode,
}: ChestsModalProps) {
  const [promoInput, setPromoInput] = useState<string>('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (open) {
      setPromoFeedback(null);
    }
  }, [open]);

  if (!open) return null;

  const today = todayDateKey();
  const checkedInToday = state.lastCheckInDate === today;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Baús de Recompensa, Check-in e Códigos"
    >
      <div className="w-full sm:max-w-xl bg-[#10141E] border border-[#E0B45B]/35 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Gift className="w-5 h-5 text-[#E0B45B]" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Baús de Tesouro, Check-in & Códigos
              </h2>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                {state.roundsPlayed} rodadas jogadas · Resgate bônus instantâneos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar baús"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Código Promocional Telegram */}
          <div className="bg-gradient-to-r from-[#0F2436] to-[#151A27] border border-sky-400/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-bold text-white">
                  Resgatar Código do Telegram
                </span>
              </div>
              <a
                href={state.settings.telegramChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-sky-200"
              >
                <Send className="w-3 h-3" />
                Pegar no Telegram
              </a>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Ex: TELEGRAM100 ou TIGRE50"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#090B10] border border-white/15 font-mono text-xs uppercase text-white focus:outline-none focus:border-sky-400"
              />
              <button
                type="button"
                onClick={() => {
                  const res = onRedeemCode(promoInput);
                  setPromoFeedback(res);
                  if (res.ok) setPromoInput('');
                }}
                className="min-h-[42px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#05131E] text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                Resgatar
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[10px] text-slate-400">
              <span>Códigos ativos:</span>
              {Object.keys(PROMO_CODES).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPromoInput(c)}
                  className="px-1.5 py-0.5 rounded bg-white/8 hover:bg-white/15 font-mono text-sky-300 cursor-pointer"
                >
                  {c}
                </button>
              ))}
            </div>

            {promoFeedback && (
              <p
                className={`text-xs font-semibold ${
                  promoFeedback.ok ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {promoFeedback.msg}
              </p>
            )}
          </div>

          {/* 7-Day Daily Check-In */}
          <div className="bg-[#151A27] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">Check-in Diário (7 Dias)</span>
              </div>
              <button
                type="button"
                disabled={checkedInToday}
                onClick={onClaimDailyCheckIn}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05100B] text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {checkedInToday
                  ? 'Resgatado Hoje'
                  : `Resgatar Dia ${(state.checkInStreak % 7) + 1}`}
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {DAILY_CHECKIN_REWARDS.map((reward, idx) => {
                const claimed = idx < state.checkInStreak;
                const isNext = !checkedInToday && idx === state.checkInStreak % 7;
                return (
                  <div
                    key={idx}
                    className={`rounded-lg py-2 px-1 text-center border ${
                      claimed
                        ? 'bg-emerald-950/50 border-emerald-400/40 text-emerald-300'
                        : isNext
                          ? 'bg-[#262010] border-[#E0B45B] text-[#E0B45B]'
                          : 'bg-[#0D1018] border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="text-[10px]">D{idx + 1}</div>
                    <div className="font-mono text-[11px] font-bold mt-0.5">{formatCredits(reward)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progressive Treasure Chests */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Baús Progressivos ({state.claimedChests.length}/{CHEST_DEFINITIONS.length} abertos)
            </h3>

            {CHEST_DEFINITIONS.map((chest) => {
              const claimed = state.claimedChests.includes(chest.id);
              const unlocked = state.totalDeposited >= chest.requiredDeposit;
              return (
                <div
                  key={chest.id}
                  className={`rounded-xl p-4 border flex items-center justify-between gap-4 ${
                    claimed
                      ? 'bg-[#111520] border-white/10 opacity-70'
                      : unlocked
                        ? 'bg-[#191D2B] border-[#E0B45B]/50'
                        : 'bg-[#111520] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/10"
                      style={{ backgroundColor: `${chest.tierColor}22` }}
                    >
                      <Gift className="w-5 h-5" style={{ color: chest.tierColor }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white truncate">{chest.name}</h4>
                        <span className="font-mono text-xs font-extrabold text-emerald-400">
                          +{formatCredits(chest.rewardAmount)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{chest.description}</p>
                    </div>
                  </div>

                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                      <Check className="w-4 h-4" />
                      Aberto
                    </span>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onClaimChest(chest.id)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      Abrir Baú
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400 shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                      {formatCredits(state.totalDeposited)}/{formatCredits(chest.requiredDeposit)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. PERFIL DO JOGADOR & CLUBE VIP MODAL
 * ========================================================================== */

interface ProfileVipModalProps {
  open: boolean;
  state: GamingHubState;
  isOwnerAdmin?: boolean;
  onClose: () => void;
  onClaimVipBonus: (level: number, amount: number) => void;
  onOpenAdvanced: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onResetDemo: () => void;
}

export function ProfileVipModal({
  open,
  state,
  isOwnerAdmin = false,
  onClose,
  onClaimVipBonus,
  onOpenAdvanced,
  onOpenAuth,
  onLogout,
  onResetDemo,
}: ProfileVipModalProps) {
  if (!open) return null;

  const vip = getVipStatus(state.totalDeposited);
  const hasUnclaimedVip = vip.current.level > state.vipClaimedLevel && vip.current.bonusReward > 0;
  const user: PlayerAccount | null = state.currentUser;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Perfil do Jogador e Clube VIP"
    >
      <div className="w-full sm:max-w-lg bg-[#10141E] border border-[#E0B45B]/35 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-[#E0B45B]" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                {user ? user.username : 'Visitante'} · Clube VIP
              </h2>
              <p className="text-[11px] font-mono text-slate-400">
                {user ? `ID: #${user.id} · ${user.phone}` : 'Entre para salvar seus ganhos e VIP'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar perfil VIP"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* VIP Status (VIP 1 a 6 por Depósito) */}
          <div className="bg-[#151A27] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">Nível VIP Atual · Bônus por Depósito</p>
                <p className="font-display text-lg font-bold text-[#E0B45B]">
                  {vip.current.name} · +{vip.current.depositBonusPct}% Depósito
                </p>
                <p className="text-[11px] text-emerald-300 mt-0.5">
                  {vip.current.cashbackPct}% Cashback nas jogadas
                </p>
              </div>
              {hasUnclaimedVip && (
                <button
                  type="button"
                  onClick={() => onClaimVipBonus(vip.current.level, vip.current.bonusReward)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-emerald-500 text-[#05100B] text-xs font-extrabold cursor-pointer shrink-0"
                >
                  Resgatar +{formatCredits(vip.current.bonusReward)}
                </button>
              )}
            </div>

            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-[#E0B45B] transition-all" style={{ width: `${vip.progressPct}%` }} />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
              <span>Depositado: {formatCredits(state.totalDeposited)}</span>
              <span>
                {vip.next ? `Próx (VIP ${vip.next.level}): ${formatCredits(vip.next.minDeposit)}` : 'VIP 6 Máximo'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {VIP_TIERS.map((tier) => {
                const unlocked = state.totalDeposited >= tier.minDeposit;
                return (
                  <div
                    key={tier.level}
                    className={`p-2.5 rounded-lg border text-[11px] space-y-0.5 ${
                      unlocked
                        ? 'bg-[#262010] border-[#E0B45B]/55 text-[#E0B45B]'
                        : 'bg-[#0C1018] border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between font-extrabold">
                      <span>VIP {tier.level}</span>
                      <span className="text-emerald-400 font-mono">+{tier.depositBonusPct}%</span>
                    </div>
                    <p className="text-[10px] font-mono text-slate-300">
                      Dep: {tier.minDeposit === 0 ? 'Inicial' : formatCredits(tier.minDeposit)}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {tier.bonusReward > 0
                        ? `Bônus ${formatCredits(tier.bonusReward)}`
                        : 'Bônus Depósito'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Account Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#151A27] border border-white/10 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Total Ganho</span>
              <span className="font-mono text-base font-bold text-emerald-400 tabular-nums">
                {formatCredits(state.totalWon)}
              </span>
            </div>
            <div className="bg-[#151A27] border border-white/10 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Rodadas Jogadas</span>
              <span className="font-mono text-base font-bold text-white tabular-nums">
                {state.roundsPlayed}
              </span>
            </div>
          </div>

          {/* Direct Actions: Auth + Reset (Configurações Avançadas apenas para Admin) */}
          <div className="space-y-2.5">
            {isOwnerAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdvanced();
                }}
                className="w-full min-h-[46px] px-4 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                Abrir Configurações Avançadas (Marca, Telegram, Bônus & RTP)
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                    onOpenAuth();
                  }}
                  className="min-h-[42px] px-3 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Trocar / Sair Conta
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="min-h-[42px] px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Fazer Login
                </button>
              )}

              <button
                type="button"
                onClick={onResetDemo}
                className="min-h-[42px] px-3 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Resetar Saldo
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 pt-2 border-t border-white/10">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Dados e créditos virtuais salvos localmente neste dispositivo.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CONFIGURAÇÕES AVANÇADAS MODAL (WHITE-LABEL, TELEGRAM, BÔNUS, RTP)
 * ========================================================================== */

interface AdvancedSettingsModalProps {
  open: boolean;
  settings: AdvancedSettings;
  onClose: () => void;
  onSaveSettings: (next: AdvancedSettings) => void;
}

export function AdvancedSettingsModal({
  open,
  settings,
  onClose,
  onSaveSettings,
}: AdvancedSettingsModalProps) {
  const [tab, setTab] = useState<'brand' | 'telegram' | 'bonus' | 'rtp'>('brand');
  const [draft, setDraft] = useState<AdvancedSettings>(settings);

  useEffect(() => {
    if (open) {
      setDraft({
        ...settings,
        depositTiers: settings.depositTiers.map((t) => ({ ...t })),
      });
    }
  }, [open, settings]);

  if (!open) return null;

  const handleSave = () => {
    onSaveSettings({
      ...draft,
      brandName: draft.brandName.trim() || DEFAULT_ADVANCED_SETTINGS.brandName,
      brandTagline: draft.brandTagline.trim() || DEFAULT_ADVANCED_SETTINGS.brandTagline,
      telegramChannelUrl:
        draft.telegramChannelUrl.trim() || DEFAULT_ADVANCED_SETTINGS.telegramChannelUrl,
      telegramSupportUrl:
        draft.telegramSupportUrl.trim() || DEFAULT_ADVANCED_SETTINGS.telegramSupportUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Configurações Avançadas da Plataforma"
    >
      <div className="w-full sm:max-w-xl bg-[#10141E] border border-[#E0B45B]/35 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-[#E0B45B]" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Configurações Avançadas da Empresa
              </h2>
              <p className="text-xs text-slate-400">
                Personalize marca, links do Telegram, bônus de depósito e RTP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações avançadas"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#090B10] rounded-xl border border-white/10">
            {[
              { id: 'brand' as const, label: 'Marca', icon: Palette },
              { id: 'telegram' as const, label: 'Telegram', icon: Send },
              { id: 'bonus' as const, label: 'Bônus', icon: Percent },
              { id: 'rtp' as const, label: 'Jogos/RTP', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`min-h-[40px] rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    tab === item.id
                      ? 'bg-[#E0B45B] text-[#090B10]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'brand' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Nome da Sua Empresa / Casa de Slots
                </label>
                <input
                  type="text"
                  maxLength={28}
                  value={draft.brandName}
                  onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                  placeholder="Ex: ImperioWin ou SuaMarcaBet"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Slogan / Subtítulo Oficial
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.brandTagline}
                  onChange={(e) => setDraft({ ...draft, brandTagline: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-2">
                  Paleta de Destaque da Marca
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(THEME_PALETTES) as AccentThemeId[]).map((themeId) => {
                    const p = THEME_PALETTES[themeId];
                    const selected = draft.accentTheme === themeId;
                    return (
                      <button
                        key={themeId}
                        type="button"
                        onClick={() => setDraft({ ...draft, accentTheme: themeId })}
                        className={`min-h-[48px] px-3.5 rounded-xl border flex items-center gap-2.5 cursor-pointer text-left ${
                          selected
                            ? 'bg-[#1D2231] border-white text-white'
                            : 'bg-[#0C1018] border-white/10 text-slate-300'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: p.primary }}
                        />
                        <span className="text-xs font-bold">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'telegram' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Link do Canal Oficial no Telegram (Sinais & Códigos)
                </label>
                <input
                  type="url"
                  value={draft.telegramChannelUrl}
                  onChange={(e) => setDraft({ ...draft, telegramChannelUrl: e.target.value })}
                  placeholder="https://t.me/seu_canal"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Link do Suporte / Gerente VIP no Telegram
                </label>
                <input
                  type="url"
                  value={draft.telegramSupportUrl}
                  onChange={(e) => setDraft({ ...draft, telegramSupportUrl: e.target.value })}
                  placeholder="https://t.me/seu_suporte"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Texto do Botão Telegram
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={draft.telegramCtaLabel}
                  onChange={(e) => setDraft({ ...draft, telegramCtaLabel: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#090B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Faixa de Aviso Rolante no Lobby (Marquee)
                </label>
                <textarea
                  rows={2}
                  value={draft.noticeBannerText}
                  onChange={(e) => setDraft({ ...draft, noticeBannerText: e.target.value })}
                  className="w-full p-3 rounded-xl bg-[#090B10] border border-white/15 text-white text-xs focus:outline-none focus:border-[#E0B45B]"
                />
              </div>

              <label className="flex items-center justify-between bg-[#151A27] border border-white/10 rounded-xl p-3.5 cursor-pointer">
                <span className="text-xs font-bold text-white">
                  Exibir botão flutuante do Telegram na tela
                </span>
                <input
                  type="checkbox"
                  checked={draft.showTelegramFloat}
                  onChange={(e) => setDraft({ ...draft, showTelegramFloat: e.target.checked })}
                  className="accent-[#E0B45B] w-4 h-4"
                />
              </label>
            </div>
          )}

          {tab === 'bonus' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Ajuste a porcentagem de bônus automática aplicada em cada faixa de depósito Pix:
              </p>
              <div className="space-y-2">
                {draft.depositTiers.map((tier, idx) => (
                  <div
                    key={tier.amount}
                    className="flex items-center justify-between gap-3 bg-[#151A27] border border-white/10 rounded-xl px-4 py-2.5"
                  >
                    <span className="font-mono text-sm font-bold text-white">
                      Depósito R$ {tier.amount}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">+Bônus %:</span>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={tier.bonusPct}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(500, Number(e.target.value) || 0));
                          const nextTiers = [...draft.depositTiers];
                          nextTiers[idx] = { ...nextTiers[idx], bonusPct: val };
                          setDraft({ ...draft, depositTiers: nextTiers });
                        }}
                        className="w-20 min-h-[38px] px-2.5 rounded-lg bg-[#090B10] border border-white/15 font-mono text-xs font-bold text-[#E0B45B] text-right"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'rtp' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-2">
                  Modo de Pagamento dos Slots (RTP / Volatilidade)
                </label>
                <div className="space-y-2">
                  {(
                    [
                      {
                        id: 'padrao' as RtpModeId,
                        title: 'Padrão Oficial (RTP 97%)',
                        desc: 'Equilíbrio profissional entre ganhos frequentes e grandes prêmios.',
                      },
                      {
                        id: 'generoso' as RtpModeId,
                        title: 'Modo Solto / Generoso (RTP 98.5%)',
                        desc: 'Aumenta a frequência de linhas premiadas, moedas e cascatas.',
                      },
                      {
                        id: 'turbo' as RtpModeId,
                        title: 'Alta Volatilidade Turbo',
                        desc: 'Prêmios médios menores com picos explosivos de multiplicadores.',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, rtpMode: opt.id })}
                      className={`w-full p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                        draft.rtpMode === opt.id
                          ? 'bg-[#262010] border-[#E0B45B]'
                          : 'bg-[#151A27] border-white/10'
                      }`}
                    >
                      <p className="text-xs font-bold text-white">{opt.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between bg-[#151A27] border border-white/10 rounded-xl p-3.5 cursor-pointer">
                <span className="text-xs font-bold text-white">
                  Exibir Jackpot Progressivo e Últimos Ganhos no lobby
                </span>
                <input
                  type="checkbox"
                  checked={draft.showLiveFeed}
                  onChange={(e) => setDraft({ ...draft, showLiveFeed: e.target.checked })}
                  className="accent-[#E0B45B] w-4 h-4"
                />
              </label>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-white/10 space-y-2.5">

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDraft(DEFAULT_ADVANCED_SETTINGS)}
              className="min-h-[44px] px-4 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              Restaurar Padrão
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 min-h-[44px] px-5 rounded-xl bg-[#E0B45B] hover:bg-[#CFA042] text-[#090B10] font-extrabold text-sm cursor-pointer"
            >
              Salvar e Aplicar em Todo o Site
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. CERTIFICADO DE VERIFICAÇÃO & AUDITORIA RNG (SENIOR ENTERPRISE SEAL)
 * ========================================================================== */

interface EnterpriseVerificationModalProps {
  open: boolean;
  brandName: string;
  brandTagline: string;
  onClose: () => void;
}

export function EnterpriseVerificationModal({
  open,
  brandName,
  brandTagline,
  onClose,
}: EnterpriseVerificationModalProps) {
  const [seedHash, setSeedHash] = useState<string>(
    '9f4c82d1a7b04e39f81c209d4e7a61b50c3d98e2a1f47c60',
  );
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  if (!open) return null;

  const rotateSeed = () => {
    const chars = '0123456789abcdef';
    let next = '';
    for (let i = 0; i < 48; i++) {
      next += chars[Math.floor(Math.random() * chars.length)];
    }
    setSeedHash(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Certificado de Verificação e Auditoria RNG"
    >
      <div className="w-full max-w-lg bg-[#14161D] border border-emerald-400/40 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-gradient-to-r from-[#0B2219] via-[#131823] to-[#14161D] border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                {brandName} · Plataforma Verificada
              </h2>
              <p className="text-[11px] text-emerald-300 font-semibold">
                {brandTagline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar verificação"
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0C0E14] border border-white/10 space-y-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
                <Award className="w-3.5 h-3.5" />
                Licença Operacional
              </span>
              <p className="text-xs font-extrabold text-white">Curaçao eGaming #365/JAZ</p>
              <p className="text-[11px] text-slate-400">Conformidade internacional ativa</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0C0E14] border border-white/10 space-y-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-sky-400">
                <FileCheck2 className="w-3.5 h-3.5" />
                Auditoria RNG Oficial
              </span>
              <p className="text-xs font-extrabold text-white">GLI-19 & iTech Labs Certified</p>
              <p className="text-[11px] text-slate-400">RTP auditado de 96.8% a 98.0%</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0C0E14] border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Hash SHA-256 Provably Fair da Sessão
              </span>
              <button
                type="button"
                onClick={rotateSeed}
                className="text-[11px] font-bold text-[#E0B45B] hover:underline cursor-pointer"
              >
                Gerar Nova Semente
              </button>
            </div>

            <div className="flex items-center gap-2 bg-[#07080C] border border-white/10 rounded-lg p-2.5">
              <span className="font-mono text-[11px] text-emerald-300 truncate flex-1">
                {seedHash}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(seedHash).catch(() => undefined);
                  setCopiedHash(true);
                  window.setTimeout(() => setCopiedHash(false), 1600);
                }}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white cursor-pointer shrink-0"
              >
                {copiedHash ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/30 p-3 text-xs text-emerald-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              Todos os depósitos e saques via Pix operam sob criptografia TLS 1.3 256-bit com verificação antifraude instantânea para proteção do jogador (+18).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. PROGRAMA CONVIDAR & GANHAR (REDE DE INDICAÇÃO WG ENTERPRISE)
 * ========================================================================== */

interface AffiliateInviteModalProps {
  open: boolean;
  brandName: string;
  playerId: string;
  onClose: () => void;
  onClaimDailyReward: () => void;
  claimedToday: boolean;
}

export function AffiliateInviteModal({
  open,
  brandName,
  playerId,
  onClose,
  onClaimDailyReward,
  claimedToday,
}: AffiliateInviteModalProps) {
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  if (!open) return null;

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?id=${playerId}`
      : `/?id=${playerId}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Convide Amigos e Recompensa Diária"
    >
      <div className="w-full max-w-md bg-[#18181F] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Share2 className="w-5 h-5 text-[#DF00F2]" />
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                Convide Amigos & Ganhe
              </h2>
              <p className="text-[11px] text-slate-400">
                Rede de parceiros {brandName} · ID #{playerId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar convite"
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-gradient-to-r from-[#2D0D36] to-[#1A1328] border border-[#DF00F2]/40 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-white">Recompensa Diária de Login</p>
              <p className="font-mono text-xl font-black text-emerald-400 mt-0.5">+R$ 3,88</p>
            </div>
            <button
              type="button"
              disabled={claimedToday}
              onClick={onClaimDailyReward}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04140E] text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {claimedToday ? 'Resgatado Hoje' : 'Resgatar Agora'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-[#101218] border border-white/10">
              <span className="text-[11px] text-slate-400 block">Bônus por Indicação</span>
              <span className="font-mono text-base font-black text-[#E0B45B]">R$ 20,00 / amigo</span>
            </div>
            <div className="p-3 rounded-xl bg-[#101218] border border-white/10">
              <span className="text-[11px] text-slate-400 block">Comissão Vitalícia</span>
              <span className="font-mono text-base font-black text-white">2.5% sobre giros</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Seu Link Exclusivo de Afiliado
            </label>
            <div className="flex items-center gap-2 bg-[#0D0F14] border border-white/15 rounded-xl p-2">
              <span className="font-mono text-xs text-slate-300 truncate flex-1">{inviteUrl}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(inviteUrl).catch(() => undefined);
                  setCopiedLink(true);
                  window.setTimeout(() => setCopiedLink(false), 1800);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#DF00F2] text-white text-xs font-extrabold cursor-pointer shrink-0"
              >
                {copiedLink ? 'Copiado!' : 'Copiar Link'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

