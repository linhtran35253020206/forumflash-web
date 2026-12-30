import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Moon,
  Play,
  RotateCcw,
  ShieldCheck,
  Sun,
  Terminal,
  Type,
  Upload,
  User,
  UserCheck,
  UserPlus,
  Volume2,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { tText } from '../data/i18n'
import type {
  AuthUser,
  CefrLevel,
  FontSizeMode,
  Language,
  ThemeMode,
  UserState,
} from '../types'
import {
  apiChangePassword,
  apiForgotPassword,
  apiLogin,
  apiRegister,
  apiResetPassword,
  apiUpdateProfile,
} from '../utils/api'
import { AVATAR_CHOICES, AvatarBadge, LexiArenaLogo } from './BrandIcons'

interface SettingsViewProps {
  state: UserState
  authUser: AuthUser | null
  onOpenAuthModal: (mode: 'login' | 'register' | 'forgot') => void
  onLogout: () => void
  onRefreshAuthUser: (updated: AuthUser) => void
  onUpdateProfile: (patch: Partial<UserState['profile']>) => void
  onUpdateSettings: (patch: Partial<UserState['settings']>) => void
  onImportState: (imported: UserState) => void
  onResetState: () => void
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const BANDS = ['0-3.5', '3.5-4.5', '4.5-5.5', '6.0-6.5', '7.0-7.5', '8.0-8.5', '9.0+']
const TARGET_BANDS = ['6.5', '7.0', '7.5', '8.0', '8.5', '9.0']

function scorePassword(pw: string): number {
  if (!pw) return 0
  let s = 0
  if (pw.length >= 8) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.max(1, s)
}

export function SettingsView({
  state,
  authUser,
  onLogout,
  onRefreshAuthUser,
  onUpdateProfile,
  onUpdateSettings,
  onImportState,
  onResetState,
}: SettingsViewProps) {
  const lang = state.settings.language
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [nameInput, setNameInput] = useState(authUser?.fullName ?? state.profile.name)
  const [currentBandInput, setCurrentBandInput] = useState(
    authUser?.currentBand ?? state.profile.currentBand ?? '0-3.5',
  )
  const [targetBandInput, setTargetBandInput] = useState(
    authUser?.targetBand ?? state.profile.targetBand ?? '7.5',
  )
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [justSavedInline, setJustSavedInline] = useState(false)

  // Embedded Cyber Auth Hub State (when !authUser)
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot'>('login')
  const [authLoading, setAuthLoading] = useState(false)
  const [loginIdf, setLoginIdf] = useState('')
  const [loginPw, setLoginPw] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [capsOn, setCapsOn] = useState(false)

  const [regUsername, setRegUsername] = useState('')
  const [regFullName, setRegFullName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regTargetBand, setRegTargetBand] = useState('7.5')
  const [regAvatar, setRegAvatar] = useState('OWL')

  const [forgotEmail, setForgotEmail] = useState('')
  const [otpStep, setOtpStep] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null)
  const [resetNewPw, setResetNewPw] = useState('')

  // Change password fields (when authUser)
  const [currPass, setCurrPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [changingPass, setChangingPass] = useState(false)

  const notify = (msg: string, isErr = false) => {
    if (isErr) {
      setErrorMsg(msg)
      setFeedbackMsg(null)
    } else {
      setFeedbackMsg(msg)
      setErrorMsg(null)
    }
    setTimeout(() => {
      setFeedbackMsg(null)
      setErrorMsg(null)
    }, 3800)
  }

  const handleCaps = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsOn(e.getModifierState('CapsLock'))
    }
  }

  const executeInlineLogin = async (idf: string, pw: string) => {
    setAuthLoading(true)
    try {
      const res = await apiLogin({ identifier: idf, password: pw })
      onRefreshAuthUser(res.user)
      setNameInput(res.user.fullName)
      notify(tText(lang, 'Đăng nhập & kết nối Neural Cloud thành công!', 'Signed in & synced!'))
    } catch (err) {
      notify(
        err instanceof Error ? err.message : tText(lang, 'Đăng nhập thất bại', 'Sign in failed'),
        true,
      )
    } finally {
      setAuthLoading(false)
    }
  }

  const handleInlineRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    try {
      const res = await apiRegister({
        username: regUsername,
        email: regEmail,
        password: regPassword,
        fullName: regFullName,
        targetBand: regTargetBand,
        avatarEmoji: regAvatar,
      })
      onRefreshAuthUser(res.user)
      setNameInput(res.user.fullName)
      notify(tText(lang, 'Khởi tạo tài khoản Cyber thành công!', 'Account initialized!'))
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : tText(lang, 'Đăng ký thất bại', 'Registration failed'),
        true,
      )
    } finally {
      setAuthLoading(false)
    }
  }

  const handleInlineForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    try {
      const res = await apiForgotPassword(forgotEmail)
      setOtpStep(true)
      if (res.devOtpCode) {
        setDevOtpHint(res.devOtpCode)
        setOtpCode(res.devOtpCode)
      }
      notify(res.message)
    } catch (err) {
      notify(
        err instanceof Error ? err.message : tText(lang, 'Không thể gửi OTP', 'Failed to send OTP'),
        true,
      )
    } finally {
      setAuthLoading(false)
    }
  }

  const handleInlineResetPw = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    try {
      const res = await apiResetPassword({
        email: forgotEmail,
        otpCode,
        newPassword: resetNewPw,
      })
      setOtpStep(false)
      setDevOtpHint(null)
      setLoginIdf(forgotEmail)
      setLoginPw(resetNewPw)
      setAuthTab('login')
      notify(res.message)
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : tText(lang, 'Đặt lại mật khẩu thất bại', 'Reset failed'),
        true,
      )
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = nameInput.trim() || 'Học viên Mochi'
    onUpdateProfile({
      name: cleanName,
      currentBand: currentBandInput,
      targetBand: targetBandInput,
    })

    setJustSavedInline(true)
    setTimeout(() => setJustSavedInline(false), 3200)

    if (authUser) {
      try {
        const updated = await apiUpdateProfile({
          fullName: cleanName,
          avatarEmoji: state.profile.avatarEmoji,
          currentBand: currentBandInput,
          targetBand: targetBandInput,
          cefrLevel: state.profile.currentLevel,
          dailyGoalCards: state.profile.dailyGoalCards,
        })
        onRefreshAuthUser(updated)
        notify(
          tText(
            lang,
            'Đã lưu & đồng bộ hồ sơ học viên lên đám mây thành công!',
            'Learner profile saved & synced to Cloud!',
          ),
        )
        return
      } catch (err) {
        notify(
          err instanceof Error
            ? err.message
            : tText(lang, 'Lỗi đồng bộ đám mây', 'Cloud sync error'),
          true,
        )
        return
      }
    }

    notify(
      tText(
        lang,
        'Đã lưu hồ sơ & mục tiêu học tập trên thiết bị!',
        'Profile & IELTS targets saved on this device!',
      ),
    )
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPass !== confirmPass) {
      notify(tText(lang, 'Mật khẩu mới nhập lại chưa khớp!', 'Passwords do not match!'), true)
      return
    }
    setChangingPass(true)
    try {
      const res = await apiChangePassword({
        currentPassword: currPass,
        newPassword: newPass,
      })
      setCurrPass('')
      setNewPass('')
      setConfirmPass('')
      notify(res.message)
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : tText(lang, 'Đổi mật khẩu thất bại', 'Password update failed'),
        true,
      )
    } finally {
      setChangingPass(false)
    }
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lexiarena-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify(tText(lang, 'Đã tải xuống tệp sao lưu dữ liệu (.json)!', 'Backup (.json) downloaded!'))
  }

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as UserState
        if (parsed && parsed.profile && parsed.stats) {
          onImportState(parsed)
          setNameInput(parsed.profile.name)
          notify(
            tText(
              lang,
              'Khôi phục dữ liệu học tập thành công!',
              'Study backup restored successfully!',
            ),
          )
        }
      } catch {
        notify(tText(lang, 'Tệp JSON không hợp lệ.', 'Invalid JSON file.'), true)
      }
    }
    reader.readAsText(file)
  }

  const pwScore = scorePassword(regPassword)
  const strengthLabels = [
    { vi: 'Trống', en: 'Empty', cls: 'bg-slate-700', txt: 'text-slate-400' },
    { vi: 'Yếu', en: 'Weak', cls: 'bg-rose-500', txt: 'text-rose-400' },
    { vi: 'Trung bình', en: 'Fair', cls: 'bg-amber-400', txt: 'text-amber-300' },
    { vi: 'Mạnh', en: 'Strong', cls: 'bg-cyan-400', txt: 'text-cyan-300' },
    { vi: 'Rất mạnh', en: 'Very strong', cls: 'bg-emerald-400', txt: 'text-emerald-300' },
  ][pwScore]

  const tabIndex = authTab === 'login' ? 0 : authTab === 'register' ? 1 : 2

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Floating Viewport Toast */}
      {(feedbackMsg || errorMsg) && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 bottom-20 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-xl lg:bottom-6 ${
            errorMsg
              ? 'border-rose-400/50 bg-rose-600 text-white'
              : 'border-cyan-300/50 bg-emerald-600 text-white'
          }`}
        >
          {errorMsg ? (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{errorMsg ?? feedbackMsg}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* EMBEDDED CYBER NEURAL AUTH PORTAL (WHEN NOT LOGGED IN) OR ID PASS     */}
      {/* ===================================================================== */}
      {!authUser ? (
        <div className="hud-corners neon-ring grid overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#070c1d] text-slate-100 shadow-2xl md:grid-cols-[1fr_1.15fr]">
          {/* Left Neural Identity Card */}
          <div className="relative flex flex-col justify-between overflow-hidden border-b border-cyan-400/15 bg-gradient-to-br from-[#0a1430] via-[#070c1e] to-[#120a2a] p-6 md:border-r md:border-b-0 md:p-7">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-1.5">
                  <LexiArenaLogo size={40} />
                </div>
                <div>
                  <div className="neon-text font-hud text-xs font-extrabold tracking-widest uppercase">
                    LEXIARENA // NEURAL ID
                  </div>
                  <div className="font-mono text-[11px] text-cyan-300/80">
                    CLOUD SYNC & ELO RANKING GATEWAY
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-cyan-400/20 bg-[#040814]/90 p-4 font-mono text-xs leading-relaxed">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>neural_uplink_status</span>
                </div>
                <div className="text-cyan-200/85">&gt; local_progress: READY TO MERGE</div>
                <div className="text-cyan-200/85">&gt; pvp_pin_lobby: LOCKED (AUTH REQ)</div>
                <div className="text-emerald-300">
                  &gt; mode: {authTab.toUpperCase()}_TERMINAL_
                  <span className="animate-caret-blink ml-1 inline-block h-3 w-1.5 bg-cyan-400 align-middle" />
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-cyan-200">
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  {tText(lang, 'Đồng bộ đa thiết bị', 'Multi-device Sync')}
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl border border-purple-400/25 bg-purple-500/15 px-2.5 py-1 text-purple-200">
                  <span>{tText(lang, 'Đua Top ELO ∞', 'Ranked ELO ∞')}</span>
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                {tText(
                  lang,
                  'Đăng nhập hoặc khởi tạo định danh Cyber ngay bên cạnh để lưu toàn bộ từ vựng đã học lên đám mây và mở phòng đấu PIN.',
                  'Sign in or provision your Cyber ID to sync all studied vocabulary to the cloud and host live 1v1 PIN rooms.',
                )}
              </p>
            </div>
          </div>

          {/* Right Embedded Auth Form */}
          <div className="p-6 sm:p-7">
            <div className="font-hud text-[10px] font-bold tracking-[0.2em] text-cyan-400 uppercase">
              {authTab === 'login' && 'TERMINAL :: SIGN_IN'}
              {authTab === 'register' && 'TERMINAL :: REGISTER'}
              {authTab === 'forgot' && 'TERMINAL :: OTP_RECOVERY'}
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-white">
              {authTab === 'login' && tText(lang, 'TRUY CẬP TÀI KHOẢN CYBER', 'CYBER ACCOUNT ACCESS')}
              {authTab === 'register' && tText(lang, 'KHỞI TẠO ĐỊNH DANH MỚI', 'PROVISION NEW ACCOUNT')}
              {authTab === 'forgot' && tText(lang, 'KHÔI PHỤC KHÓA BẢO MẬT (OTP)', 'OTP PASSWORD RECOVERY')}
            </h2>

            {/* Sliding Neon Tab Bar */}
            <div
              role="tablist"
              className="relative mt-4 grid grid-cols-3 rounded-2xl border border-cyan-400/20 bg-[#040814] p-1"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 w-[calc(33.333%-4px)] rounded-xl bg-gradient-to-r from-cyan-500/25 via-blue-500/25 to-purple-500/25 ring-1 ring-cyan-400/50 transition-all duration-200"
                style={{ left: `calc(${tabIndex * 33.333}% + 4px)` }}
              />
              {(
                [
                  { id: 'login' as const, vi: 'Đăng nhập', en: 'Sign In' },
                  { id: 'register' as const, vi: 'Đăng ký', en: 'Register' },
                  { id: 'forgot' as const, vi: 'Quên MK', en: 'Reset PW' },
                ] as const
              ).map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  role="tab"
                  aria-selected={authTab === tb.id}
                  onClick={() => setAuthTab(tb.id)}
                  className={`relative z-10 min-h-[42px] rounded-xl text-xs font-extrabold transition ${
                    authTab === tb.id ? 'text-cyan-200' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tText(lang, tb.vi, tb.en)}
                </button>
              ))}
            </div>

            {authTab === 'login' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void executeInlineLogin(loginIdf, loginPw)
                }}
                className="mt-4 space-y-3.5"
              >
                <div>
                  <label htmlFor="hub-login-id" className="mb-1 block text-xs font-bold text-slate-300">
                    {tText(lang, 'Email hoặc Tên đăng nhập', 'Email or Username')}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75" />
                    <input
                      id="hub-login-id"
                      type="text"
                      required
                      value={loginIdf}
                      onChange={(e) => setLoginIdf(e.target.value)}
                      placeholder="ban@email.com"
                      className="cyber-input min-h-[44px] w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="hub-login-pw" className="mb-1 block text-xs font-bold text-slate-300">
                    {tText(lang, 'Mật khẩu', 'Password')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-cyan-400/75" />
                    <input
                      id="hub-login-pw"
                      type={showPw ? 'text' : 'password'}
                      required
                      value={loginPw}
                      onChange={(e) => setLoginPw(e.target.value)}
                      onKeyUp={handleCaps}
                      onKeyDown={handleCaps}
                      placeholder="••••••••"
                      className="cyber-input min-h-[44px] w-full rounded-xl py-2.5 pr-12 pl-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute top-0 right-0 flex min-h-[44px] min-w-[44px] items-center justify-center text-slate-400 hover:text-cyan-300"
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {capsOn && (
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>{tText(lang, 'Cảnh báo: Caps Lock đang bật', 'Caps Lock is ON')}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="btn-neon flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-50"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{tText(lang, 'ĐANG XÁC THỰC…', 'AUTHENTICATING…')}</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      <span>{tText(lang, 'Đăng nhập Hệ thống', 'Sign In')}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    setLoginIdf('demo@lexiarena.app')
                    setLoginPw('Demo@2026')
                    void executeInlineLogin('demo@lexiarena.app', 'Demo@2026')
                  }}
                  className="btn-tactile flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>
                    {tText(
                      lang,
                      'Trải nghiệm nhanh bằng Tài khoản Học viên Demo',
                      'Instant Sign-In with Demo Learner Account',
                    )}
                  </span>
                </button>
              </form>
            )}

            {authTab === 'register' && (
              <form onSubmit={handleInlineRegister} className="mt-4 space-y-3">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="hub-reg-user" className="mb-1 block text-xs font-bold text-slate-300">
                      {tText(lang, 'Tên đăng nhập', 'Username')}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-cyan-400/75" />
                      <input
                        id="hub-reg-user"
                        type="text"
                        required
                        minLength={3}
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="linh_cyber90"
                        className="cyber-input min-h-[42px] w-full rounded-xl py-2 pr-3 pl-9 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="hub-reg-name" className="mb-1 block text-xs font-bold text-slate-300">
                      {tText(lang, 'Họ và tên', 'Full Name')}
                    </label>
                    <input
                      id="hub-reg-name"
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="Trần Khánh Linh"
                      className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="hub-reg-email" className="mb-1 block text-xs font-bold text-slate-300">
                    Email
                  </label>
                  <input
                    id="hub-reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ban@email.com"
                    className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="hub-reg-pw" className="mb-1 block text-xs font-bold text-slate-300">
                    {tText(lang, 'Mật khẩu (≥ 6 ký tự)', 'Password (6+ chars)')}
                  </label>
                  <div className="relative">
                    <input
                      id="hub-reg-pw"
                      type={showPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="cyber-input min-h-[42px] w-full rounded-xl py-2 pr-12 pl-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute top-0 right-0 flex min-h-[42px] min-w-[42px] items-center justify-center text-slate-400 hover:text-cyan-300"
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {regPassword.length > 0 && (
                    <div className="mt-1.5 space-y-1">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((seg) => (
                          <div
                            key={seg}
                            className={`h-1.5 rounded-full ${
                              pwScore >= seg ? strengthLabels.cls : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                      <div className={`text-right text-[11px] font-bold ${strengthLabels.txt}`}>
                        {tText(lang, strengthLabels.vi, strengthLabels.en)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="hub-reg-band" className="mb-1 block text-xs font-bold text-slate-300">
                      {tText(lang, 'Mục tiêu IELTS', 'Target Band')}
                    </label>
                    <select
                      id="hub-reg-band"
                      value={regTargetBand}
                      onChange={(e) => setRegTargetBand(e.target.value)}
                      className="cyber-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-bold"
                    >
                      {TARGET_BANDS.map((b) => (
                        <option key={b} value={b} className="bg-slate-900">
                          IELTS {b}+
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="mb-1 block text-xs font-bold text-slate-300">
                      {tText(lang, 'Huy hiệu', 'Emblem')}
                    </span>
                    <div className="flex gap-1.5">
                      {AVATAR_CHOICES.slice(0, 4).map((av) => (
                        <button
                          key={av.code}
                          type="button"
                          onClick={() => setRegAvatar(av.code)}
                          className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl ${
                            regAvatar === av.code ? 'bg-cyan-500/20 ring-2 ring-cyan-400' : 'opacity-70'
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
                  disabled={authLoading}
                  className="btn-neon flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-50"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{tText(lang, 'Khởi tạo Tài khoản', 'Create Cyber Account')}</span>
                </button>
              </form>
            )}

            {authTab === 'forgot' && (
              <div className="mt-4">
                {!otpStep ? (
                  <form onSubmit={handleInlineForgot} className="space-y-3.5">
                    <p className="text-xs text-slate-400">
                      {tText(
                        lang,
                        'Nhập email đã đăng ký để nhận mã xác thực OTP 6 số khôi phục mật khẩu.',
                        'Enter your registered email to receive a 6-digit recovery OTP.',
                      )}
                    </p>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="ban@email.com"
                      className="cyber-input min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="btn-neon flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold"
                    >
                      <KeyRound className="h-4 w-4" />
                      <span>{tText(lang, 'Gửi mã OTP 6 số', 'Send 6-Digit OTP')}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleInlineResetPw} className="space-y-3">
                    {devOtpHint && (
                      <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs text-amber-200">
                        OTP: <strong className="font-hud text-base text-amber-300">{devOtpHint}</strong>
                      </div>
                    )}
                    <input
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Mã OTP 6 số"
                      className="cyber-input min-h-[44px] w-full rounded-xl px-3.5 py-2.5 font-mono text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={resetNewPw}
                      onChange={(e) => setResetNewPw(e.target.value)}
                      placeholder="Mật khẩu mới (≥ 6 ký tự)"
                      className="cyber-input min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="btn-neon min-h-[46px] w-full rounded-2xl py-3 text-sm font-extrabold"
                    >
                      {tText(lang, 'Xác nhận Đặt lại Mật khẩu', 'Confirm Password Reset')}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* HOLOGRAPHIC CYBER SCHOLAR ID PASS (WHEN LOGGED IN) */
        <div className="arena-stadium-mesh hud-corners scanline-overlay rounded-3xl border border-cyan-400/30 p-6 text-white shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl border border-cyan-400/40 bg-white/10 p-1.5">
                <AvatarBadge avatar={authUser.avatarEmoji} size="lg" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-hud text-[10px] font-extrabold text-emerald-300 uppercase">
                  <span>NEURAL LINK :: ACTIVE</span>
                </div>
                <h2 className="mt-1 text-lg font-black">
                  {authUser.fullName}{' '}
                  <span className="font-mono text-sm font-normal text-cyan-200">
                    (@{authUser.username})
                  </span>
                </h2>
                <p className="font-mono text-xs text-slate-300">
                  {authUser.email} •{' '}
                  <strong className="font-hud text-amber-300">{authUser.eloRating} ELO</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-500/20 px-4 py-2.5 text-xs font-extrabold text-rose-200 hover:bg-rose-500/30"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{tText(lang, 'Ngắt kết nối (Đăng xuất)', 'Disconnect (Sign Out)')}</span>
            </button>
          </div>
        </div>
      )}

      {/* === CHANGE PASSWORD SECTION (WHEN LOGGED IN) === */}
      {authUser && (
        <form
          onSubmit={handleChangePassword}
          className="card-elevated hud-corners rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Đổi mật khẩu bảo mật', 'Change Account Password')}
            </h3>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              type="password"
              required
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              placeholder={tText(lang, 'Mật khẩu hiện tại', 'Current password')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder={tText(lang, 'Mật khẩu mới (≥ 6 ký tự)', 'New password (6+ chars)')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="password"
              required
              minLength={6}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder={tText(lang, 'Nhập lại mật khẩu mới', 'Confirm new password')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={changingPass}
              className="btn-neon rounded-2xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-50"
            >
              {changingPass
                ? tText(lang, 'Đang cập nhật...', 'Updating...')
                : tText(lang, 'Cập nhật mật khẩu mới', 'Update Password')}
            </button>
          </div>
        </form>
      )}

      {/* === LEARNER PROFILE & IELTS BAND GOALS === */}
      <form
        onSubmit={handleSaveProfile}
        className="card-elevated hud-corners rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {tText(lang, 'Hồ sơ Học viên & Mục tiêu Band IELTS', 'Learner Profile & IELTS Goals')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tText(
                  lang,
                  'Tùy chỉnh tên hiển thị, huy hiệu đại diện, chặng Band hiện tại và mục tiêu ngày.',
                  'Customize your display name, emblem, current IELTS stage, and daily flashcard goal.',
                )}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {authUser
                ? tText(lang, 'Đã đồng bộ Đám mây', 'Cloud Synced')
                : tText(lang, 'Lưu trên thiết bị', 'Saved on Device')}
            </span>
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              {tText(lang, 'Chọn huy hiệu đại diện', 'Choose Scholar Emblem')}
            </label>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_CHOICES.map((av) => {
                const selected = state.profile.avatarEmoji === av.code
                return (
                  <button
                    key={av.code}
                    type="button"
                    title={tText(lang, av.labelVi, av.labelEn)}
                    onClick={() => onUpdateProfile({ avatarEmoji: av.code })}
                    className={`rounded-2xl p-1 transition ${
                      selected
                        ? 'bg-emerald-50 ring-2 ring-emerald-500 dark:bg-emerald-500/20'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <AvatarBadge avatar={av.code} size="md" />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Tên hiển thị', 'Display Name')}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Chặng IELTS hiện tại', 'Current IELTS Stage')}
              </label>
              <select
                value={currentBandInput}
                onChange={(e) => setCurrentBandInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {BANDS.map((b) => (
                  <option key={b} value={b}>
                    Band {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Mục tiêu IELTS', 'Target IELTS Band')}
              </label>
              <select
                value={targetBandInput}
                onChange={(e) => setTargetBandInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {TARGET_BANDS.map((b) => (
                  <option key={b} value={b}>
                    IELTS {b}+
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                {tText(lang, 'Cấp độ CEFR trọng tâm', 'Focus CEFR Level')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LEVELS.map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => onUpdateProfile({ currentLevel: lv })}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      state.profile.currentLevel === lv
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                {tText(
                  lang,
                  `Mục tiêu mỗi ngày: ${state.profile.dailyGoalCards} thẻ từ`,
                  `Daily Goal: ${state.profile.dailyGoalCards} flashcards`,
                )}
              </label>
              <input
                type="range"
                min={5}
                max={40}
                step={5}
                value={state.profile.dailyGoalCards}
                onChange={(e) => onUpdateProfile({ dailyGoalCards: Number(e.target.value) })}
                className="lexi-range mt-2.5 w-full"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          {justSavedInline && (
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {tText(lang, 'Đã lưu hồ sơ thành công!', 'Profile saved!')}
            </span>
          )}
          <button
            type="submit"
            className="btn-neon rounded-2xl px-5 py-2.5 text-xs font-extrabold"
          >
            {tText(lang, 'Lưu & Đồng bộ Hồ sơ', 'Save & Sync Profile')}
          </button>
        </div>
      </form>

      {/* Appearance, Language, Font Size & Voice */}
      <div className="card-elevated hud-corners rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          {tText(lang, 'Tùy chỉnh Giao diện & Giọng đọc', 'Display, Language & Voice Preferences')}
        </h3>

        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Ngôn ngữ giao diện', 'Interface Language')}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {tText(lang, 'Chuyển đổi song ngữ Việt / Anh tức thì', 'Switch bilingual UI instantly')}
                </div>
              </div>
            </div>
            <div className="flex gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              {(['vi', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onUpdateSettings({ language: l })}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                    state.settings.language === l
                      ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {l === 'vi' ? 'Tiếng Việt (VI)' : 'English (EN)'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {state.settings.theme === 'dark' ? (
                <Moon className="h-5 w-5 text-cyan-400" aria-hidden="true" />
              ) : (
                <Sun className="h-5 w-5 text-amber-500" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Chế độ Cyber Dark / Tech Light', 'Cyber Dark / Tech Light Theme')}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {tText(lang, 'Nền lưới công nghệ tối ưu cho mắt', 'High-contrast cyber grid palette')}
                </div>
              </div>
            </div>
            <div className="flex gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              {(['light', 'dark'] as ThemeMode[]).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: th })}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                    state.settings.theme === th
                      ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {th === 'light' ? (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{tText(lang, 'Sáng', 'Light')}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{tText(lang, 'Cyber Dark', 'Cyber Dark')}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Type className="h-5 w-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {tText(lang, 'Cỡ chữ hiển thị', 'Reading Font Size')}
              </div>
            </div>
            <div className="flex gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  { id: 'sm', vi: 'Nhỏ', en: 'Compact' },
                  { id: 'md', vi: 'Chuẩn', en: 'Standard' },
                  { id: 'lg', vi: 'Lớn', en: 'Large' },
                ] as { id: FontSizeMode; vi: string; en: string }[]
              ).map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() => onUpdateSettings({ fontSize: fs.id })}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                    state.settings.fontSize === fs.id
                      ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tText(lang, fs.vi, fs.en)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {tText(
                  lang,
                  'Giọng phát âm tiếng Anh (Flashcard & Listening)',
                  'English Voice Accent',
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
                {(['en-US', 'en-GB'] as const).map((acc) => (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => onUpdateSettings({ accentVoice: acc })}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      state.settings.accentVoice === acc
                        ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {acc === 'en-US' ? 'US Accent' : 'UK Accent'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ autoPlayAudio: !state.settings.autoPlayAudio })}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                  state.settings.autoPlayAudio
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {state.settings.autoPlayAudio
                  ? tText(lang, 'Tự phát âm: Bật', 'Auto-audio: ON')
                  : tText(lang, 'Tự phát âm: Tắt', 'Auto-audio: OFF')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Backup & Restore */}
      <div className="card-elevated hud-corners rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          {tText(lang, 'Sao lưu & Khôi phục tệp dữ liệu (.json)', 'Backup & Restore (.json)')}
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="btn-neon inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Tải tệp sao lưu (.json)', 'Export Backup (.json)')}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-tactile inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Khôi phục từ tệp (.json)', 'Import Backup (.json)')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  tText(
                    lang,
                    'Đặt lại tiến độ trên thiết bị này?',
                    'Reset local progress on this device?',
                  ),
                )
              ) {
                onResetState()
                notify(tText(lang, 'Đã đặt lại tiến độ học trên thiết bị!', 'Local progress reset!'))
              }
            }}
            className="btn-tactile inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{tText(lang, 'Đặt lại dữ liệu gốc', 'Reset Local Data')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
