import { useState, useEffect, useRef } from 'react'
import api, { imgUrl } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    : '-'

const getItemName = (b) => b.borrowing_details?.[0]?.detailItem?.item?.name ?? '-'
const getCodeUnit = (b) => b.borrowing_details?.[0]?.detailItem?.code_unit ?? '-'
const getItemImg = (b) => {
  const img = b.borrowing_details?.[0]?.detailItem?.item?.image
  return imgUrl(img)
}

function ReturnModal({ borrowing, onClose, onSuccess }) {
  const { addToast } = useAuth()
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!photo) { setError('Foto kondisi alat wajib diunggah'); return }
    setSubmitting(true)
    setError('')

    const fd = new FormData()
    fd.append('id_borrowing', borrowing.id)
    fd.append('photo', photo)
    if (note.trim()) fd.append('note', note.trim())

    try {
      await api.post('/returning', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      addToast('Pengembalian berhasil diajukan!')
      onSuccess()
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Gagal mengajukan pengembalian'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-900 z-10">
          <h3 className="font-semibold text-gray-900 dark:text-white">Ajukan Pengembalian</h3>
        </div>

        {/* Item info */}
        <div className="px-6 py-4 flex gap-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
          {getItemImg(borrowing) ? (
            <img src={getItemImg(borrowing)} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-500 shrink-0">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
              </svg>
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{getItemName(borrowing)}</p>
            <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-0.5">{getCodeUnit(borrowing)}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Dipinjam: {fmtDate(borrowing.borrowed_at)} · Batas: {fmtDate(borrowing.due_date)}
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          {/* Photo upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Foto Pengembalian <span className="text-red-500">*</span>
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            {preview ? (
              <div className="relative">
                <img src={preview} alt="preview" className="w-full h-40 object-cover rounded-xl" />
                <button
                  type="button"
                  onClick={() => { setPhoto(null); setPreview(null); fileRef.current.value = '' }}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="w-full h-32 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all flex flex-col items-center justify-center gap-2 text-gray-400 dark:text-gray-500 hover:text-violet-500"
              >
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-sm font-medium">Unggah Foto</span>
                <span className="text-xs">JPG, PNG, WEBP</span>
              </button>
            )}
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Catatan <span className="text-gray-400 dark:text-gray-500 text-xs font-normal">(opsional)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tuliskan catatan kondisi alat jika diperlukan..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {submitting && (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {submitting ? 'Mengajukan...' : 'Ajukan Pengembalian'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Return() {
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)
  const [returnTarget, setReturnTarget] = useState(null)
  const [tab, setTab] = useState('aktif')

  const fetchBorrowings = () => {
    setLoading(true)
    api
      .get('/borrowings/me')
      .then((res) => setBorrowings(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchBorrowings() }, [])

  // "aktif" = disetujui (can be returned or waiting verification)
  // "riwayat" = selesai (already returned & verified)
  const aktif = borrowings.filter((b) => b.status === 'disetujui')
  const riwayat = borrowings.filter((b) => b.status === 'selesai')
  const displayed = tab === 'aktif' ? aktif : riwayat

  // b.returned != null means user already submitted a return, waiting admin approval
  const hasPendingReturn = (b) => b.returned != null

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pengembalian</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Ajukan pengembalian untuk alat yang sedang Anda pinjam</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab('aktif')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
            tab === 'aktif' ? 'bg-violet-600 text-white shadow-sm' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          Sedang Dipinjam
          <span className={`inline-flex items-center justify-center w-5 h-5 text-xs rounded-full ${tab === 'aktif' ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
            {aktif.filter((b) => !hasPendingReturn(b)).length}
          </span>
        </button>
        <button
          onClick={() => setTab('riwayat')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
            tab === 'riwayat' ? 'bg-violet-600 text-white shadow-sm' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          Sudah Dikembalikan
          <span className={`inline-flex items-center justify-center w-5 h-5 text-xs rounded-full ${tab === 'riwayat' ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
            {riwayat.length}
          </span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner />
      ) : displayed.length === 0 ? (
        <EmptyState
          title={tab === 'aktif' ? 'Tidak ada alat yang dipinjam' : 'Belum ada pengembalian selesai'}
          desc={
            tab === 'aktif'
              ? 'Semua alat sudah dikembalikan atau belum ada peminjaman yang disetujui.'
              : undefined
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Alat</th>
                  <th className="px-5 py-3 text-left">Kode Unit</th>
                  <th className="px-5 py-3 text-left">Tgl Pinjam</th>
                  <th className="px-5 py-3 text-left">Batas Kembali</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  {tab === 'aktif' && <th className="px-5 py-3 text-left">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {displayed.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {getItemImg(b) ? (
                          <img src={getItemImg(b)} alt="" className="w-9 h-9 rounded-lg object-cover" />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 dark:text-gray-600">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                            </svg>
                          </div>
                        )}
                        <span className="font-medium text-gray-800 dark:text-gray-200">{getItemName(b)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-600 dark:text-gray-400">{getCodeUnit(b)}</td>
                    <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400">{fmtDate(b.borrowed_at)}</td>
                    <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400">{fmtDate(b.due_date)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={b.status} />
                    </td>
                    {tab === 'aktif' && (
                      <td className="px-5 py-3.5">
                        {hasPendingReturn(b) ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-lg">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Menunggu Verifikasi
                          </span>
                        ) : (
                          <button
                            onClick={() => setReturnTarget(b)}
                            className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                            </svg>
                            Kembalikan
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {displayed.map((b) => (
              <div key={b.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4">
                <div className="flex gap-3">
                  {getItemImg(b) ? (
                    <img src={getItemImg(b)} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 dark:text-gray-600 shrink-0">
                      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                      </svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-800 dark:text-gray-200 leading-tight">{getItemName(b)}</p>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-xs font-mono text-gray-400 dark:text-gray-500 mt-0.5">{getCodeUnit(b)}</p>
                    <div className="flex gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                      <span>Pinjam: {fmtDate(b.borrowed_at)}</span>
                      <span>Batas: {fmtDate(b.due_date)}</span>
                    </div>
                  </div>
                </div>
                {tab === 'aktif' && (
                  hasPendingReturn(b) ? (
                    <div className="w-full mt-3 py-2.5 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-semibold rounded-xl flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Menunggu Verifikasi
                    </div>
                  ) : (
                    <button
                      onClick={() => setReturnTarget(b)}
                      className="w-full mt-3 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                      </svg>
                      Kembalikan Alat
                    </button>
                  )
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Return modal */}
      {returnTarget && (
        <ReturnModal
          borrowing={returnTarget}
          onClose={() => setReturnTarget(null)}
          onSuccess={() => { setReturnTarget(null); fetchBorrowings() }}
        />
      )}
    </div>
  )
}
