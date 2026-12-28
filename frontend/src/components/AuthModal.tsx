import { KeyRound, Lock, LogIn, Mail, ShieldCheck, Sparkles, UserPlus, X } from 'lucide-react'
import { useState } from 'react'
import { tText } from '../data/i18n'
import type { AuthUser, Language } from '../types'
import { apiForgotPassword, apiLogin, apiRegister, apiResetPassword } from '../utils/api'
import { MochiSvg } from './MochiMascot'

interface AuthModalProps {
  lang: Language
  initialMode?: 'login' | 'register' | 'forgot'
  onClose: () => void
  onAuthenticated: (user: AuthUser) => void
}

const AVATARS = ['🍡', '🦉', '🦅', '🦊', '🐼', '🌱', '🎓', '🚀']
const TARGET_BANDS = ['6.5', '7.0', '7.5', '8.0', '8.5', '9.0']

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

  // Register fields
  const [regUsername, setRegUsername] = useState('')
  const [regFullName, setRegFullName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regAvatar, setRegAvatar] = useState('🍡')
  const [regTargetBand, setRegTargetBand] = useState('7.5')

  // Forgot password fields
  const [forgotEmail, setForgotEmail] = useState('')
  const [otpStep, setOtpStep] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null)
  const [resetNewPass, setResetNewPass] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await apiLogin({ identifier, password })
      onAuthenticated(res.user)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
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
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại')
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
      setError(err instanceof Error ? err.message : 'Không thể gửi mã OTP')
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
      setError(err instanceof Error ? err.message : 'Đặt lại mật khẩu thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm">
            <MochiSvg mood="excited" size={40} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {mode === 'login' && tText(lang, 'Đăng nhập ForumFlash', 'Sign In to ForumFlash')}
              {mode === 'register' && tText(lang, 'Tạo tài khoản Học viên', 'Create Learner Account')}
              {mode === 'forgot' && tText(lang, 'Khôi phục mật khẩu (OTP)', 'Password Recovery (OTP)')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tText(
                lang,
                'Đồng bộ SQL Server • Đấu trường PvP 1v1 • Bảng xếp hạng',
                'SQL Server Sync • 1v1 PvP Arena • Live Leaderboards',
              )}
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 text-xs font-extrabold dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={`rounded-xl py-2 transition ${
              mode === 'login'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                : 'text-slate-500'
            }`}
          >
            {tText(lang, 'Đăng nhập', 'Login')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
            }}
            className={`rounded-xl py-2 transition ${
              mode === 'register'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                : 'text-slate-500'
            }`}
          >
            {tText(lang, 'Đăng ký', 'Register')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('forgot')
              setError(null)
            }}
            className={`rounded-xl py-2 transition ${
              mode === 'forgot'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                : 'text-slate-500'
            }`}
          >
            {tText(lang, 'Quên MK', 'Forgot PW')}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
            ⚠️ {error}
          </div>
        )}

        {infoMsg && (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            ✅ {infoMsg}
          </div>
        )}

        {/* === LOGIN FORM === */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Email hoặc Tên đăng nhập', 'Email or Username')}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="hocvien@forumflash.vn"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Mật khẩu', 'Password')}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              {loading
                ? tText(lang, 'Đang xác thực SQL Server...', 'Signing in...')
                : tText(lang, 'Đăng nhập ngay', 'Sign In')}
            </button>

            {/* Quick Fill Demo Accounts */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                {tText(lang, 'Điền nhanh tài khoản có sẵn trong SQL Server:', 'Quick-fill seeded SQL Server accounts:')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('admin@forumflash.vn')
                    setPassword('Admin@123')
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin (Quản trị)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('hocvien@forumflash.vn')
                    setPassword('User@123')
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  🍡 Học viên mẫu
                </button>
              </div>
            </div>
          </form>
        )}

        {/* === REGISTER FORM === */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="linh_ielts90"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  {tText(lang, 'Họ và tên', 'Full Name')}
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="Trần Khánh Linh"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="ban@ueh.edu.vn"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Mật khẩu (tối thiểu 6 ký tự)', 'Password (min 6 chars)')}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  {tText(lang, 'Mục tiêu IELTS', 'Target IELTS Band')}
                </label>
                <select
                  value={regTargetBand}
                  onChange={(e) => setRegTargetBand(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {TARGET_BANDS.map((b) => (
                    <option key={b} value={b}>
                      IELTS {b}+
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Avatar
                </label>
                <div className="flex flex-wrap gap-1">
                  {AVATARS.slice(0, 5).map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setRegAvatar(em)}
                      className={`h-8 w-8 rounded-lg border text-base ${
                        regAvatar === em
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {loading
                ? tText(lang, 'Đang lưu vào SQL Server...', 'Creating account...')
                : tText(lang, 'Đăng ký tài khoản', 'Create Account')}
            </button>
          </form>
        )}

        {/* === FORGOT PASSWORD & OTP RESET FORM === */}
        {mode === 'forgot' && (
          <div className="mt-4 space-y-3.5">
            {!otpStep ? (
              <form onSubmit={handleRequestOtp} className="space-y-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tText(
                    lang,
                    'Nhập email đã đăng ký để hệ thống tạo mã xác thực OTP 6 chữ số trong SQL Server (hiệu lực 15 phút).',
                    'Enter your registered email to generate a 6-digit OTP recovery code in SQL Server.',
                  )}
                </p>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    {tText(lang, 'Email tài khoản', 'Registered Email')}
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="hocvien@forumflash.vn"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <KeyRound className="h-4 w-4" />
                  {loading
                    ? tText(lang, 'Đang tạo mã OTP...', 'Generating OTP...')
                    : tText(lang, 'Nhận mã khôi phục OTP', 'Send 6-Digit OTP')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3.5">
                {devOtpHint && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200">
                    <div className="font-extrabold">🔑 Mã OTP khôi phục (Local Dev Mode):</div>
                    <div className="mt-1 font-mono text-lg font-black tracking-widest text-amber-700 dark:text-amber-300">
                      {devOtpHint}
                    </div>
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    {tText(lang, 'Mã OTP 6 chữ số', '6-Digit OTP Code')}
                  </label>
                  <input
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold tracking-widest text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    {tText(lang, 'Mật khẩu mới (tối thiểu 6 ký tự)', 'New Password (min 6 chars)')}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpStep(false)}
                    className="rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    {tText(lang, 'Quay lại', 'Back')}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 rounded-2xl bg-emerald-600 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {loading
                      ? tText(lang, 'Đang cập nhật...', 'Resetting...')
                      : tText(lang, 'Xác nhận đặt lại mật khẩu', 'Confirm Password Reset')}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
