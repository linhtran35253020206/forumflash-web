import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Play,
  Shield,
  Terminal,
  User,
  UserPlus,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { tText } from '../data/i18n'
import type { AuthUser, Language } from '../types'
import { apiForgotPassword, apiLogin, apiRegister, apiResetPassword } from '../utils/api'
import { AVATAR_CHOICES, AvatarBadge, LexiArenaLogo } from './BrandIcons'

interface AuthModalProps {
  lang: Language
  initialMode?: 'login' | 'register' | 'forgot'
  onClose: () => void
  onAuthenticated: (user: AuthUser) => void
}

const TARGET_BANDS = ['6.5', '7.0', '7.5', '8.0', '8.5', '9.0']

const BOOT_LOG_LINES = [
  '> init secure_channel…',
  '> loading lexicon_core [A1→C2]',
  '> arena_matchmaker: online',
  '> encryption: AES-256 / JWT HS256',
  '> awaiting credentials_',
]

function computePasswordStrength(pw: string): number {
  if (!pw) return 0
  let score = 0
  if (pw.length >= 8) score++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return Math.max(1, score)
}

export function AuthModal({
  lang,
  initialMode = 'login',
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [infoMsg, setInfoMsg] = useState<string | null>(null)

  // Login fields
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showLoginPw, setShowLoginPw] = useState(false)

  // Register fields
  const [regUsername, setRegUsername] = useState('')
  const [regFullName, setRegFullName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [showRegPw, setShowRegPw] = useState(false)
  const [regAvatar, setRegAvatar] = useState<string>('OWL')
  const [regTargetBand, setRegTargetBand] = useState('7.5')

  // Forgot password fields
  const [forgotEmail, setForgotEmail] = useState('')
  const [otpStep, setOtpStep] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null)
  const [resetNewPass, setResetNewPass] = useState('')
  const [showResetPw, setShowResetPw] = useState(false)

  // Cyber UX states
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [visibleLogs, setVisibleLogs] = useState(1)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setVisibleLogs((prev) => {
        if (prev >= BOOT_LOG_LINES.length) {
          window.clearInterval(timer)
          return prev
        }
        return prev + 1
      })
    }, 350)
    return () => window.clearInterval(timer)
  }, [])

  const handleCapsLockEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'))
    }
  }

  const performLogin = async (idf: string, pw: string) => {
    setError(null)
    setLoading(true)
    try {
      const res = await apiLogin({ identifier: idf, password: pw })
      onAuthenticated(res.user)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tText(lang, 'Đăng nhập thất bại', 'Sign in failed'),
      )
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    await performLogin(identifier, password)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await apiRegister({
        username: regUsername,
        email: regEmail,
        password: regPassword,
        fullName: regFullName,
        targetBand: regTargetBand,
        avatarEmoji: regAvatar,
      })
      onAuthenticated(res.user)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tText(lang, 'Đăng ký thất bại', 'Registration failed'),
      )
    } finally {
      setLoading(false)
    }
  }

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoMsg(null)
    setLoading(true)
    try {
      const res = await apiForgotPassword(forgotEmail)
      setOtpStep(true)
      setInfoMsg(res.message)
      if (res.devOtpCode) {
        setDevOtpHint(res.devOtpCode)
        setOtpCode(res.devOtpCode)
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tText(lang, 'Không thể gửi mã OTP', 'Failed to send OTP'),
      )
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await apiResetPassword({
        email: forgotEmail,
        otpCode,
        newPassword: resetNewPass,
      })
      setInfoMsg(res.message)
      setDevOtpHint(null)
      setOtpStep(false)
      setIdentifier(forgotEmail)
      setPassword(resetNewPass)
      setMode('login')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tText(lang, 'Đặt lại mật khẩu thất bại', 'Password reset failed'),
      )
    } finally {
      setLoading(false)
    }
  }

  const modeTabs = [
    { id: 'login' as const, vi: 'Đăng nhập', en: 'Sign In' },
    { id: 'register' as const, vi: 'Đăng ký', en: 'Register' },
    { id: 'forgot' as const, vi: 'Quên MK', en: 'Reset PW' },
  ]
  const activeTabIndex = modeTabs.findIndex((tb) => tb.id === mode)

  const pwStrength = computePasswordStrength(regPassword)
  const strengthMeta = [
    { labelVi: 'Chưa nhập', labelEn: 'Empty', barClass: 'bg-slate-700', textClass: 'text-slate-400' },
    { labelVi: 'Yếu', labelEn: 'Weak', barClass: 'bg-rose-500', textClass: 'text-rose-400' },
    { labelVi: 'Trung bình', labelEn: 'Fair', barClass: 'bg-amber-400', textClass: 'text-amber-300' },
    { labelVi: 'Mạnh', labelEn: 'Strong', barClass: 'bg-cyan-400', textClass: 'text-cyan-300' },
    { labelVi: 'Rất mạnh', labelEn: 'Very strong', barClass: 'bg-emerald-400', textClass: 'text-emerald-300' },
  ][pwStrength]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#030712]/90 p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cyber-auth-heading"
    >
      {/* Animated Panning Cyber Grid Layer */}
      <div
        aria-hidden="true"
        className="animate-grid-pan pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(rgba(34,211,238,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.12) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      {/* Blurred Neon Glow Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-cyan-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-purple-600/25 blur-3xl"
      />

      {/* Main Split Cyber Auth Container (Always Dark-Styled) */}
      <div className="hud-corners neon-ring relative z-10 grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-cyan-400/25 bg-[#070c1d]/95 text-slate-100 shadow-2xl md:grid-cols-[1fr_1.1fr] md:overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={tText(lang, 'Đóng cổng đăng nhập', 'Close authentication modal')}
          className="absolute top-3.5 right-3.5 z-20 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-cyan-400/20 bg-slate-900/80 text-slate-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* LEFT PANEL — Neural Terminal Showcase (Desktop) */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-cyan-400/15 bg-gradient-to-b from-[#0a132c] via-[#070d20] to-[#0c0a24] p-7 md:flex">
          {/* Subtle decorative hex/radar vector */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 220"
            className="animate-radar-spin pointer-events-none absolute -right-14 -bottom-14 h-64 w-64 text-cyan-400/15"
            fill="none"
          >
            <polygon
              points="110,12 195,61 195,159 110,208 25,159 25,61"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <polygon
              points="110,36 174,73 174,147 110,184 46,147 46,73"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="110" cy="110" r="36" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 5" />
            <line x1="110" y1="110" x2="184" y2="66" stroke="rgba(34,211,238,0.55)" strokeWidth="1.8" />
            <circle cx="110" cy="110" r="4" fill="rgba(34,211,238,0.8)" />
          </svg>

          <div className="relative z-10 space-y-6">
            {/* Brand Header */}
            <div className="flex items-center gap-3.5">
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-1.5 shadow-lg shadow-cyan-500/20">
                <LexiArenaLogo size={42} />
              </div>
              <div>
                <div className="neon-text font-hud text-sm font-extrabold tracking-widest uppercase">
                  LEXIARENA // NEURAL LINK
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-cyan-300/80">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#1de9c6]" />
                  <span>SECURE GATEWAY v4.0</span>
                </div>
              </div>
            </div>

            {/* Typed Terminal Boot Log */}
            <div className="rounded-2xl border border-cyan-400/20 bg-[#040814]/90 p-4 shadow-inner">
              <div className="mb-3 flex items-center justify-between border-b border-cyan-400/15 pb-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-cyan-300">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>auth_uplink.sh</span>
                </div>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-rose-500/80" />
                  <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                </div>
              </div>
              <div className="min-h-[124px] space-y-1.5 font-mono text-xs leading-relaxed">
                {BOOT_LOG_LINES.slice(0, visibleLogs).map((line, idx) => {
                  const isLast = idx === visibleLogs - 1
                  return (
                    <div
                      key={line}
                      className={
                        idx === BOOT_LOG_LINES.length - 1
                          ? 'font-semibold text-emerald-300'
                          : 'text-cyan-200/85'
                      }
                    >
                      {line}
                      {isLast && (
                        <span
                          aria-hidden="true"
                          className="animate-caret-blink ml-1 inline-block h-3.5 w-2 bg-cyan-400 align-middle"
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Bottom Stat Chips & Security Footer */}
          <div className="relative z-10 mt-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                {tText(lang, '7 Chặng IELTS', '7 IELTS Stages')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/25 bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-200">
                <Shield className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                {tText(lang, '4 Kỹ năng', '4 Skills')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/30 bg-purple-500/15 px-3 py-1.5 text-xs font-bold text-purple-200">
                <span>{tText(lang, 'Đấu 1v1', '1v1 Arena')}</span>
                <span className="font-hud text-sm leading-none text-cyan-300">∞</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              {tText(
                lang,
                'Đồng bộ tiến độ đám mây tức thì, kích hoạt Lò Rèn Đề vô hạn và ghi danh bảng xếp hạng ELO toàn cầu.',
                'Instant cloud progress sync, Infinite Question Forge access, and ranked global ELO leaderboards.',
              )}
            </p>
          </div>
        </div>

        {/* RIGHT PANEL — Auth Forms */}
        <div className="flex flex-col justify-center p-5 sm:p-7 md:max-h-[92vh] md:overflow-y-auto">
          {/* Mobile Brand Strip */}
          <div className="mb-4 flex items-center gap-2.5 pr-10 md:hidden">
            <LexiArenaLogo size={36} />
            <span className="neon-text font-hud text-xs font-extrabold tracking-wider uppercase">
              LEXIARENA // NEURAL LINK
            </span>
          </div>

          {/* Mode Heading */}
          <div className="pr-10">
            <div className="font-hud text-[10px] font-bold tracking-[0.2em] text-cyan-400 uppercase">
              {mode === 'login' && 'NODE :: AUTH_SIGNIN'}
              {mode === 'register' && 'NODE :: AUTH_PROVISION'}
              {mode === 'forgot' && 'NODE :: AUTH_RECOVERY'}
            </div>
            <h2
              id="cyber-auth-heading"
              className="mt-1 text-xl font-extrabold tracking-tight text-white"
            >
              {mode === 'login' && tText(lang, 'TRUY CẬP HỆ THỐNG', 'SYSTEM ACCESS')}
              {mode === 'register' && tText(lang, 'KHỞI TẠO TÀI KHOẢN', 'INITIALIZE ACCOUNT')}
              {mode === 'forgot' && tText(lang, 'KHÔI PHỤC MẬT KHẨU', 'PASSWORD RECOVERY')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {tText(
                lang,
                'Đồng bộ tiến độ đám mây & Đua hạng Đấu trường 1v1',
                'Cloud Progress Sync & Ranked 1v1 Arena',
              )}
            </p>
          </div>

          {/* Mode Switcher Tabs with Sliding Neon Indicator */}
          <div
            role="tablist"
            aria-label={tText(lang, 'Chế độ xác thực', 'Authentication mode')}
            className="relative mt-5 grid grid-cols-3 rounded-2xl border border-cyan-400/20 bg-[#040814]/90 p-1"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 w-[calc(33.333%-4px)] rounded-xl bg-gradient-to-r from-cyan-500/25 via-blue-500/25 to-purple-500/25 ring-1 ring-cyan-400/50 shadow-[0_0_16px_-4px_rgba(34,211,238,0.65)] transition-all duration-200 ease-out"
              style={{ left: `calc(${activeTabIndex * 33.333}% + 4px)` }}
            />
            {modeTabs.map((tb) => {
              const selected = mode === tb.id
              return (
                <button
                  key={tb.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setMode(tb.id)
                    setError(null)
                  }}
                  className={`relative z-10 min-h-[44px] rounded-xl text-xs font-extrabold transition ${
                    selected ? 'text-cyan-200' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tText(lang, tb.vi, tb.en)}
                </button>
              )
            })}
          </div>

          {/* Alerts */}
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mt-4 flex items-center gap-2.5 rounded-2xl border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200 shadow-[0_0_16px_-6px_rgba(244,63,94,0.6)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-200 shadow-[0_0_16px_-6px_rgba(29,233,198,0.5)]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* === LOGIN FORM === */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="cyber-login-identifier"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  {tText(lang, 'Email hoặc Tên đăng nhập', 'Email or Username')}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75"
                    aria-hidden="true"
                  />
                  <input
                    id="cyber-login-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="ban@email.com"
                    className="cyber-input min-h-[44px] w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cyber-login-password"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  {tText(lang, 'Mật khẩu', 'Password')}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75"
                    aria-hidden="true"
                  />
                  <input
                    id="cyber-login-password"
                    type={showLoginPw ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={handleCapsLockEvent}
                    onKeyDown={handleCapsLockEvent}
                    placeholder="••••••••"
                    className="cyber-input min-h-[44px] w-full rounded-xl py-2.5 pr-12 pl-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    aria-label={
                      showLoginPw
                        ? tText(lang, 'Ẩn mật khẩu', 'Hide password')
                        : tText(lang, 'Hiện mật khẩu', 'Show password')
                    }
                    className="absolute top-0 right-0 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-r-xl text-slate-400 transition hover:text-cyan-300"
                  >
                    {showLoginPw ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {capsLockOn && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {tText(
                        lang,
                        'Cảnh báo: Phím Caps Lock đang bật',
                        'Warning: Caps Lock is ON',
                      )}
                    </span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-neon flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{tText(lang, 'ĐANG XÁC THỰC…', 'AUTHENTICATING…')}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{tText(lang, 'Đăng nhập ngay', 'Sign In')}</span>
                  </>
                )}
              </button>

              {/* Safe Learner Demo Quick Experience */}
              <div className="rounded-2xl border border-cyan-400/15 bg-slate-900/60 p-3.5">
                <div className="text-[11px] font-semibold text-slate-400">
                  {tText(
                    lang,
                    'Muốn thử ngay Phòng đấu PIN & Đồng bộ đám mây mà chưa cần tạo tài khoản?',
                    'Want to test Cloud Sync & 1v1 PIN rooms right away without registering?',
                  )}
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setIdentifier('demo@lexiarena.app')
                    setPassword('Demo@2026')
                    void performLogin('demo@lexiarena.app', 'Demo@2026')
                  }}
                  className="btn-tactile mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>
                    {tText(
                      lang,
                      'Vào nhanh bằng Tài khoản Học viên Trải nghiệm',
                      'Instant Sign-In with Demo Learner Account',
                    )}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* === REGISTER FORM === */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cyber-reg-username"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    {tText(lang, 'Tên đăng nhập', 'Username')}
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-cyan-400/75"
                      aria-hidden="true"
                    />
                    <input
                      id="cyber-reg-username"
                      type="text"
                      required
                      minLength={3}
                      autoComplete="username"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="linh_ielts90"
                      className="cyber-input min-h-[44px] w-full rounded-xl py-2 pr-3 pl-9 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="cyber-reg-fullname"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    {tText(lang, 'Họ và tên', 'Full Name')}
                  </label>
                  <input
                    id="cyber-reg-fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="Trần Khánh Linh"
                    className="cyber-input min-h-[44px] w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cyber-reg-email"
                  className="mb-1 block text-xs font-bold text-slate-300"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75"
                    aria-hidden="true"
                  />
                  <input
                    id="cyber-reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ban@email.com"
                    className="cyber-input min-h-[44px] w-full rounded-xl py-2 pr-3.5 pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cyber-reg-password"
                  className="mb-1 block text-xs font-bold text-slate-300"
                >
                  {tText(lang, 'Mật khẩu (tối thiểu 6 ký tự)', 'Password (min 6 chars)')}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75"
                    aria-hidden="true"
                  />
                  <input
                    id="cyber-reg-password"
                    type={showRegPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    onKeyUp={handleCapsLockEvent}
                    onKeyDown={handleCapsLockEvent}
                    placeholder="••••••••"
                    className="cyber-input min-h-[44px] w-full rounded-xl py-2 pr-12 pl-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw((v) => !v)}
                    aria-label={
                      showRegPw
                        ? tText(lang, 'Ẩn mật khẩu', 'Hide password')
                        : tText(lang, 'Hiện mật khẩu', 'Show password')
                    }
                    className="absolute top-0 right-0 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-r-xl text-slate-400 transition hover:text-cyan-300"
                  >
                    {showRegPw ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* 4-Segment Password Strength Meter */}
                {regPassword.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={`h-1.5 rounded-full transition-colors ${
                            pwStrength >= seg ? strengthMeta.barClass : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-400">
                        {tText(lang, 'Độ mạnh mật khẩu:', 'Password strength:')}
                      </span>
                      <span className={strengthMeta.textClass}>
                        {tText(lang, strengthMeta.labelVi, strengthMeta.labelEn)}
                      </span>
                    </div>
                  </div>
                )}

                {capsLockOn && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {tText(
                        lang,
                        'Cảnh báo: Phím Caps Lock đang bật',
                        'Warning: Caps Lock is ON',
                      )}
                    </span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="cyber-reg-band"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    {tText(lang, 'Mục tiêu IELTS', 'Target IELTS Band')}
                  </label>
                  <select
                    id="cyber-reg-band"
                    value={regTargetBand}
                    onChange={(e) => setRegTargetBand(e.target.value)}
                    className="cyber-input min-h-[44px] w-full rounded-xl px-3 py-2 text-sm font-bold"
                  >
                    {TARGET_BANDS.map((b) => (
                      <option key={b} value={b} className="bg-slate-900 text-white">
                        IELTS {b}+
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="mb-1 block text-xs font-bold text-slate-300">
                    {tText(lang, 'Huy hiệu đại diện', 'Emblem')}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_CHOICES.slice(0, 4).map((av) => (
                      <button
                        key={av.code}
                        type="button"
                        onClick={() => setRegAvatar(av.code)}
                        aria-label={tText(lang, av.labelVi, av.labelEn)}
                        title={tText(lang, av.labelVi, av.labelEn)}
                        className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition ${
                          regAvatar === av.code
                            ? 'bg-cyan-500/15 ring-2 ring-cyan-400'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        <AvatarBadge avatar={av.code} size="sm" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-neon flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{tText(lang, 'ĐANG XÁC THỰC…', 'AUTHENTICATING…')}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>{tText(lang, 'Đăng ký tài khoản', 'Create Account')}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* === FORGOT PASSWORD & OTP RESET FORM === */}
          {mode === 'forgot' && (
            <div className="mt-4 space-y-3.5">
              {!otpStep ? (
                <form onSubmit={handleRequestOtp} className="space-y-3.5">
                  <p className="text-xs leading-relaxed text-slate-400">
                    {tText(
                      lang,
                      'Nhập email đã đăng ký để nhận mã xác thực OTP 6 chữ số (có hiệu lực trong 15 phút).',
                      'Enter your registered email to receive a 6-digit OTP recovery code (valid for 15 minutes).',
                    )}
                  </p>
                  <div>
                    <label
                      htmlFor="cyber-forgot-email"
                      className="mb-1.5 block text-xs font-bold text-slate-300"
                    >
                      {tText(lang, 'Email tài khoản', 'Registered Email')}
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75"
                        aria-hidden="true"
                      />
                      <input
                        id="cyber-forgot-email"
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="ban@email.com"
                        className="cyber-input min-h-[44px] w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-neon flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{tText(lang, 'ĐANG XÁC THỰC…', 'AUTHENTICATING…')}</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <span>{tText(lang, 'Nhận mã khôi phục OTP', 'Send 6-Digit OTP')}</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3.5">
                  {devOtpHint && (
                    <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 p-3.5 text-xs text-amber-200">
                      <div className="font-extrabold">
                        {tText(lang, 'Mã OTP xác thực của bạn:', 'Your verification OTP code:')}
                      </div>
                      <div className="font-hud mt-1 text-lg font-black tracking-widest tabular-nums text-amber-300">
                        {devOtpHint}
                      </div>
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="cyber-otp-code"
                      className="mb-1.5 block text-xs font-bold text-slate-300"
                    >
                      {tText(lang, 'Mã OTP 6 chữ số', '6-Digit OTP Code')}
                    </label>
                    <input
                      id="cyber-otp-code"
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="cyber-input min-h-[44px] w-full rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold tracking-widest"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cyber-reset-password"
                      className="mb-1.5 block text-xs font-bold text-slate-300"
                    >
                      {tText(lang, 'Mật khẩu mới (tối thiểu 6 ký tự)', 'New Password (min 6 chars)')}
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75"
                        aria-hidden="true"
                      />
                      <input
                        id="cyber-reset-password"
                        type={showResetPw ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        onKeyUp={handleCapsLockEvent}
                        onKeyDown={handleCapsLockEvent}
                        placeholder="••••••••"
                        className="cyber-input min-h-[44px] w-full rounded-xl py-2.5 pr-12 pl-10 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPw((v) => !v)}
                        aria-label={
                          showResetPw
                            ? tText(lang, 'Ẩn mật khẩu', 'Hide password')
                            : tText(lang, 'Hiện mật khẩu', 'Show password')
                        }
                        className="absolute top-0 right-0 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-r-xl text-slate-400 transition hover:text-cyan-300"
                      >
                        {showResetPw ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setOtpStep(false)}
                      className="min-h-[46px] rounded-2xl border border-cyan-400/25 bg-slate-900/70 px-4 py-2.5 text-xs font-bold text-slate-300 hover:border-cyan-400/50 hover:text-white"
                    >
                      {tText(lang, 'Quay lại', 'Back')}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-neon flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-extrabold disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>{tText(lang, 'ĐANG XÁC THỰC…', 'AUTHENTICATING…')}</span>
                        </>
                      ) : (
                        <span>{tText(lang, 'Xác nhận đặt lại mật khẩu', 'Confirm Password Reset')}</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
