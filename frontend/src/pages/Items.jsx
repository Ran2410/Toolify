import { useState, useEffect } from 'react'
import api, { imgUrl } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    : '-'

// Minimum due date = tomorrow
const minDate = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

function BorrowModal({ item, onClose, onSuccess }) {
  const { addToast } = useAuth()
  const [dueDate, setDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!dueDate) { setError('Tanggal kembali wajib diisi'); return }
    if (new Date(dueDate) <= new Date()) { setError('Tanggal kembali harus lebih dari hari ini'); return }
    setSubmitting(true)
    setError('')
    try {
      await api.post('/borrowings', { id_item: item.id, due_date: dueDate })
      addToast('Permohonan peminjaman berhasil diajukan!')
      onSuccess()
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Gagal mengajukan peminjaman'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">Ajukan Peminjaman</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Item info */}
        <div className="px-6 py-4 flex gap-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
          {item.image ? (
            <img
              src={imgUrl(item.image)}
              alt={item.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-500">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
              </svg>
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.category?.name ?? 'Tanpa Kategori'}</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">{item.total_quantity} unit tersedia</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Tanggal Kembali <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={dueDate}
              min={minDate()}
              onChange={(e) => { setDueDate(e.target.value); setError('') }}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Pilih tanggal kapan Anda akan mengembalikan alat</p>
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
              {submitting ? 'Mengajukan...' : 'Ajukan Pinjam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ItemCard({ item, onBorrow }) {
  const [imgErr, setImgErr] = useState(false)
  const imgSrc = item.image && !imgErr ? imgUrl(item.image) : null
  const available = Number(item.total_quantity) > 0

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={item.name}
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-600">
            <svg className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
        )}
        {/* Stock badge */}
        <div className={`absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-semibold ${available ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {available ? `${item.total_quantity} tersedia` : 'Habis'}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="mb-3">
          {item.category?.name && (
            <span className="inline-block px-2 py-0.5 rounded-md bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-xs font-medium mb-1.5">
              {item.category.name}
            </span>
          )}
          <h3 className="font-semibold text-gray-900 dark:text-white leading-tight">{item.name}</h3>
          {item.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">{item.description}</p>
          )}
        </div>

        {/* Borrow button */}
        <div className="mt-auto pt-2">
          <button
            onClick={() => available && onBorrow(item)}
            disabled={!available}
            className="w-full py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2
              bg-violet-600 hover:bg-violet-700 text-white disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            {available ? 'Pinjam' : 'Tidak Tersedia'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Items() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState(null)
  const [borrowTarget, setBorrowTarget] = useState(null)

  const fetchItems = () => {
    setLoading(true)
    api
      .get('/admin/items')
      .then((res) => setItems(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchItems()
    api.get('/admin/categories').then((res) => setCategories(res.data.data ?? [])).catch(() => {})
  }, [])

  const filtered = items.filter((item) => {
    const matchSearch =
      !search ||
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.category?.name?.toLowerCase().includes(search.toLowerCase())
    const matchCat = !categoryId || item.id_category === categoryId
    return matchSearch && matchCat
  })

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Daftar Alat</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Pilih alat yang ingin Anda pinjam</p>
        </div>
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari alat atau kategori..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-600"
          />
        </div>
      </div>

      {/* Category filter pills */}
      {categories.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setCategoryId(null)}
            className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors ${
              categoryId === null
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryId(cat.id === categoryId ? null : cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                categoryId === cat.id
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search || categoryId ? 'Alat tidak ditemukan' : 'Belum ada alat'}
          desc={search || categoryId ? 'Tidak ada alat yang cocok dengan filter yang dipilih.' : 'Belum ada alat yang terdaftar.'}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} onBorrow={setBorrowTarget} />
          ))}
        </div>
      )}

      {/* Borrow modal */}
      {borrowTarget && (
        <BorrowModal
          item={borrowTarget}
          onClose={() => setBorrowTarget(null)}
          onSuccess={() => { setBorrowTarget(null); fetchItems() }}
        />
      )}
    </div>
  )
}
