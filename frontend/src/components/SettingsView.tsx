import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Download,
  Globe,
  KeyRound,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Type,
  Upload,
  UserCheck,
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
import { apiChangePassword, apiUpdateProfile } from '../utils/api'
import { AVATAR_CHOICES, AvatarBadge } from './BrandIcons'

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

export function SettingsView({
  state,
  authUser,
  onOpenAuthModal,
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

  // Change password fields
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
      notify(err instanceof Error ? err.message : tText(lang, 'Đổi mật khẩu thất bại', 'Password update failed'), true)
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Floating Viewport Toast — Always Visible Regardless of Scroll Position */}
      {(feedbackMsg || errorMsg) && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 bottom-20 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-xl lg:bottom-6 ${
            errorMsg
              ? 'border-rose-300 bg-rose-600 text-white'
              : 'border-emerald-300 bg-emerald-600 text-white'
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

      {/* === CLOUD ACCOUNT STATUS & AUTH ACTIONS === */}
      <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {authUser ? (
              <AvatarBadge avatar={authUser.avatarEmoji} size="lg" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <Cloud className="h-6 w-6" aria-hidden="true" />
              </div>
            )}
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {authUser
                  ? `${authUser.fullName} (@${authUser.username})`
                  : tText(lang, 'Tài khoản Đồng bộ Đám mây LexiArena', 'LexiArena Cloud Account')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {authUser
                  ? `${authUser.email} • ${authUser.eloRating} ELO`
                  : tText(
                      lang,
                      'Đăng nhập để đồng bộ tiến độ đa thiết bị, mở phòng PIN 1v1 và lưu hạng ELO!',
                      'Sign in to sync across devices, host 1v1 PIN rooms, and climb ranked ELO!',
                    )}
              </p>
            </div>
          </div>

          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="btn-tactile inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{tText(lang, 'Đăng xuất', 'Sign Out')}</span>
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenAuthModal('login')}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{tText(lang, 'Đăng nhập', 'Sign In')}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal('register')}
                className="btn-tactile rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {tText(lang, 'Đăng ký', 'Register')}
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal('forgot')}
                className="btn-tactile rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
              >
                {tText(lang, 'Quên mật khẩu?', 'Forgot Password?')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* === CHANGE PASSWORD SECTION (WHEN LOGGED IN) === */}
      {authUser && (
        <form
          onSubmit={handleChangePassword}
          className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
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
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder={tText(lang, 'Mật khẩu mới (≥ 6 ký tự)', 'New password (6+ chars)')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
            />
            <input
              type="password"
              required
              minLength={6}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder={tText(lang, 'Nhập lại mật khẩu mới', 'Confirm new password')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
            />
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={changingPass}
              className="btn-tactile rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-amber-500 dark:text-slate-950"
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
        className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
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
            className="btn-tactile rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500"
          >
            {tText(lang, 'Lưu & Đồng bộ Hồ sơ', 'Save & Sync Profile')}
          </button>
        </div>
      </form>

      {/* Appearance, Language, Font Size & Voice */}
      <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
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
                <Moon className="h-5 w-5 text-indigo-400" aria-hidden="true" />
              ) : (
                <Sun className="h-5 w-5 text-amber-500" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Chế độ Sáng / Tối', 'Light / Dark Theme')}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {tText(lang, 'Dịu mắt khi ôn từ vựng vào buổi tối', 'Comfortable contrast during night study')}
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
                      <span>{tText(lang, 'Tối', 'Dark')}</span>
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
                {tText(lang, 'Giọng phát âm tiếng Anh (Flashcard & Listening)', 'English Voice Accent')}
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
                onClick={() =>
                  onUpdateSettings({ autoPlayAudio: !state.settings.autoPlayAudio })
                }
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
      <div className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          {tText(lang, 'Sao lưu & Khôi phục tệp dữ liệu (.json)', 'Backup & Restore (.json)')}
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="btn-tactile inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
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
              if (window.confirm(tText(lang, 'Đặt lại tiến độ trên thiết bị này?', 'Reset local progress on this device?'))) {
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
