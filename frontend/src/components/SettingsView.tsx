import {
  Database,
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

const AVATARS = ['🍡', '🦉', '🦅', '🐱', '🦊', '🌱', '🎓', '🐼', '🚀']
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
    }, 3400)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = nameInput.trim() || 'Học viên Mochi'
    onUpdateProfile({
      name: cleanName,
      currentBand: currentBandInput,
      targetBand: targetBandInput,
    })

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
            'Đã đồng bộ hồ sơ học viên lên SQL Server thành công!',
            'Learner profile synced to SQL Server!',
          ),
        )
        return
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Lỗi cập nhật SQL Server', true)
        return
      }
    }

    notify(tText(lang, 'Đã lưu hồ sơ học viên trên thiết bị!', 'Profile saved locally!'))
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
      notify(err instanceof Error ? err.message : 'Đổi mật khẩu thất bại', true)
    } finally {
      setChangingPass(false)
    }
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `forumflash-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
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
      {feedbackMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          ✅ {feedbackMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* === SQL SERVER ACCOUNT STATUS & AUTH ACTIONS === */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {authUser
                  ? `${authUser.fullName} (@${authUser.username})`
                  : tText(lang, 'Tài khoản Đồng bộ SQL Server', 'SQL Server Cloud Account')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {authUser
                  ? `${authUser.email} • Quyền: ${authUser.role} • ${authUser.eloRating} ELO`
                  : tText(
                      lang,
                      'Đăng nhập để lưu trữ tiến độ vào SQL Server, tham gia Đấu trường PvP 1v1 và Bảng xếp hạng!',
                      'Sign in to persist progress in SQL Server and compete in 1v1 PvP & Leaderboards!',
                    )}
              </p>
            </div>
          </div>

          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              {tText(lang, 'Đăng xuất', 'Sign Out')}
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenAuthModal('login')}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500"
              >
                <LogIn className="h-4 w-4" />
                {tText(lang, 'Đăng nhập', 'Login')}
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal('register')}
                className="rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                {tText(lang, 'Đăng ký', 'Register')}
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal('forgot')}
                className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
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
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-amber-500" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {tText(lang, 'Đổi Mật Khẩu Tài Khoản (SQL Server BCrypt)', 'Change Account Password')}
            </h3>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              type="password"
              required
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              placeholder={tText(lang, 'Mật khẩu hiện tại', 'Current password')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder={tText(lang, 'Mật khẩu mới (>= 6 ký tự)', 'New password')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="password"
              required
              minLength={6}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder={tText(lang, 'Nhập lại mật khẩu mới', 'Confirm new password')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={changingPass}
              className="rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-amber-500 dark:text-slate-950"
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
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {tText(lang, 'Hồ sơ Học viên & Mục tiêu Band IELTS', 'Learner Profile & IELTS Goals')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tText(
                  lang,
                  'Tùy chỉnh tên hiển thị, biểu tượng Mochi, chặng Band hiện tại và mục tiêu ngày.',
                  'Customize your display name, avatar, current IELTS band, and daily flashcard target.',
                )}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {authUser ? 'SQL Server Synced' : 'Local Mode'}
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              {tText(lang, 'Chọn biểu tượng đại diện', 'Choose Avatar')}
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => onUpdateProfile({ avatarEmoji: em })}
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl border text-xl transition ${
                    state.profile.avatarEmoji === em
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30 dark:bg-emerald-500/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  {em}
                </button>
              ))}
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
                {tText(lang, 'Cấp độ CEFR tương ứng', 'Focus CEFR Level')}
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
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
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
                className="mt-2 w-full accent-emerald-600"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500"
          >
            {tText(lang, 'Lưu & Đồng bộ Hồ sơ', 'Save & Sync Profile')}
          </button>
        </div>
      </form>

      {/* Appearance, Language, Font Size & Voice */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          {tText(lang, 'Tùy chỉnh Giao diện & Giọng đọc', 'Display, Language & Voice Preferences')}
        </h3>

        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Ngôn ngữ giao diện', 'Interface Language')}
                </div>
                <div className="text-xs text-slate-500">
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
                      : 'text-slate-500'
                  }`}
                >
                  {l === 'vi' ? '🇻🇳 Tiếng Việt' : '🇬🇧 English'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {state.settings.theme === 'dark' ? (
                <Moon className="h-5 w-5 text-indigo-400" />
              ) : (
                <Sun className="h-5 w-5 text-amber-500" />
              )}
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Chế độ Sáng / Tối', 'Light / Dark Theme')}
                </div>
                <div className="text-xs text-slate-500">
                  {tText(lang, 'Dịu mắt khi ôn từ vựng vào buổi tối', 'Comfortable on your eyes during night study')}
                </div>
              </div>
            </div>
            <div className="flex gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              {(['light', 'dark'] as ThemeMode[]).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: th })}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                    state.settings.theme === th
                      ? 'bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-300'
                      : 'text-slate-500'
                  }`}
                >
                  {th === 'light'
                    ? tText(lang, '☀️ Sáng', '☀️ Light')
                    : tText(lang, '🌙 Tối', '🌙 Dark')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Type className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Cỡ chữ hiển thị', 'Reading Font Size')}
                </div>
              </div>
            </div>
            <div className="flex gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  { id: 'sm', vi: 'Nhỏ', en: 'Compact' },
                  { id: 'md', vi: 'Vừa', en: 'Standard' },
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
                      : 'text-slate-500'
                  }`}
                >
                  {tText(lang, fs.vi, fs.en)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {tText(lang, 'Giọng phát âm tiếng Anh (Flashcard & PvP Listening)', 'Voice Accent')}
                </div>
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
                        : 'text-slate-500'
                    }`}
                  >
                    {acc === 'en-US' ? '🇺🇸 US' : '🇬🇧 UK'}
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
                    : 'border-slate-200 text-slate-500 dark:border-slate-700'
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
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          {tText(lang, 'Sao lưu & Khôi phục tệp (.json)', 'Backup & Restore (.json)')}
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 dark:bg-emerald-600"
          >
            <Download className="h-4 w-4" />
            {tText(lang, 'Tải tệp sao lưu (.json)', 'Export Backup (.json)')}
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
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <Upload className="h-4 w-4" />
            {tText(lang, 'Khôi phục từ tệp (.json)', 'Import Backup (.json)')}
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm(tText(lang, 'Đặt lại tiến độ trên trình duyệt?', 'Reset local data?'))) {
                onResetState()
              }
            }}
            className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
          >
            <RotateCcw className="h-4 w-4" />
            {tText(lang, 'Đặt lại dữ liệu gốc', 'Reset Progress')}
          </button>
        </div>
      </div>
    </div>
  )
}
