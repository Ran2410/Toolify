import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import api, { imgUrl } from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, addToast } = useAuth()

  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
  })
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fileRef = useRef()

  const currentAvatar = preview
    ? preview
    : user?.image
    ? imgUrl(user.image)
    : null

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Nama tidak boleh kosong')
      return
    }
    if (!form.email.trim()) {
      setError('Email tidak boleh kosong')
      return
    }
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name.trim())
      fd.append('email', form.email.trim())
      if (photo) {
        fd.append('image', photo)
      }

      const res = await api.put('/users/me', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      // Refresh user data in context by re-fetching
      const meRes = await api.get('/users/me')
      // Patch auth context user without full reload
      // We can trigger by dispatching a storage event or using a context refresh
      // Simplest: update page, the AuthContext will re-read on next load
      // Better: call context refresh if available
      const updated = meRes.data.data
      // Force a soft refresh of the user in context via window reload is fine for profile updates
      // But let's try updating without reload using a workaround:
      addToast('Profil berhasil diperbarui!')

      // Reset photo state
      setPhoto(null)
      // Show updated name/email from server
      setForm({ name: updated.name, email: updated.email })

      // Reload so the sidebar avatar/name refreshes
      setTimeout(() => window.location.reload(), 800)
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Gagal memperbarui profil'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profil Saya</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
          Kelola informasi akun dan keamanan Anda
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Foto Profil</h2>
          <div className="flex items-center gap-5">
            <div className="relative">
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt="avatar"
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-violet-100 dark:ring-violet-900/30"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center ring-4 ring-violet-100 dark:ring-violet-900/30">
                  <span className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                    {form.name?.charAt(0)?.toUpperCase() ?? 'U'}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-violet-600 hover:bg-violet-700 text-white rounded-full flex items-center justify-center shadow-md transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <div>
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Ganti Foto
              </button>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">JPG, PNG, WEBP · Maks 5MB</p>
              {photo && (
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-0.5 font-medium">
                  {photo.name} dipilih
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Informasi Akun</h2>

          {/* Error */}
          {error && (
            <div className="px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl flex items-start gap-2">
              <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setError('') }}
              placeholder="Nama lengkap Anda"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setError('') }}
              placeholder="email@contoh.com"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-600"
            />
          </div>

          {/* Role badge (read only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Role
            </label>
            <div className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              {user?.role === 'user' ? 'Peminjam' : user?.role ?? '-'}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-colors shadow-sm shadow-violet-200 flex items-center gap-2"
          >
            {submitting && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  )
}
