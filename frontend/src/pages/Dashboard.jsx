import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { imgUrl } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-')

const StatCard = ({ label, value, color, icon }) => (
  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 flex items-center gap-4 shadow-sm">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
    <div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  </div>
)

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/borrowings/me')
      .then((res) => setBorrowings(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const total = borrowings.length
  const active = borrowings.filter((b) => b.status === 'disetujui').length
  const pending = borrowings.filter((b) => b.status === 'menunggu').length
  const done = borrowings.filter((b) => b.status === 'selesai').length
  const recent = borrowings.slice(0, 5)

  const getItemName = (b) => b.borrowing_details?.[0]?.detailItem?.item?.name ?? '-'
  const getCodeUnit = (b) => b.borrowing_details?.[0]?.detailItem?.code_unit ?? '-'
  const getItemImg = (b) => {
    const img = b.borrowing_details?.[0]?.detailItem?.item?.image
    return imgUrl(img)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Selamat datang, {user?.name?.split(' ')[0] ?? 'Peminjam'} 
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Pantau status peminjaman alat Anda di sini.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Peminjaman"
          value={total}
          color="bg-violet-100"
          icon={
            <svg className="w-6 h-6 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
            </svg>
          }
        />
        <StatCard
          label="Sedang Dipinjam"
          value={active}
          color="bg-emerald-100"
          icon={
            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          }
        />
        <StatCard
          label="Menunggu Approval"
          value={pending}
          color="bg-amber-100"
          icon={
            <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Selesai"
          value={done}
          color="bg-blue-100"
          icon={
            <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Recent borrowings */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 dark:text-white">Peminjaman Terbaru</h2>
          <button
            onClick={() => navigate('/borrowings')}
            className="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 font-medium"
          >
            Lihat semua →
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : recent.length === 0 ? (
          <EmptyState
            title="Belum ada peminjaman"
            desc="Mulai pinjam alat dengan menekan tombol Pinjam di halaman Daftar Alat."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="px-5 py-3 text-left">Alat</th>
                    <th className="px-5 py-3 text-left">Kode Unit</th>
                    <th className="px-5 py-3 text-left">Tgl Pinjam</th>
                    <th className="px-5 py-3 text-left">Batas Kembali</th>
                    <th className="px-5 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {recent.map((b) => (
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
                      <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400 font-mono text-xs">{getCodeUnit(b)}</td>
                      <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400">{fmtDate(b.borrowed_at)}</td>
                      <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400">{fmtDate(b.due_date)}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {recent.map((b) => (
                <div key={b.id} className="px-4 py-4 flex gap-3">
                  {getItemImg(b) ? (
                    <img src={getItemImg(b)} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 dark:text-gray-600 shrink-0">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                      </svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm truncate">{getItemName(b)}</p>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-mono">{getCodeUnit(b)}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {fmtDate(b.borrowed_at)} → {fmtDate(b.due_date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => navigate('/items')}
          className="bg-violet-600 hover:bg-violet-700 text-white rounded-2xl p-5 text-left transition-colors shadow-sm shadow-violet-200 group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
              </svg>
            </div>
            <div>
              <p className="font-semibold">Pinjam Alat</p>
              <p className="text-xs text-violet-200 mt-0.5">Lihat daftar alat tersedia</p>
            </div>
          </div>
        </button>
        <button
          onClick={() => navigate('/returns')}
          className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-2xl p-5 text-left transition-colors shadow-sm group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
              <svg className="w-6 h-6 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </div>
            <div>
              <p className="font-semibold">Kembalikan Alat</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Ajukan pengembalian alat</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  )
}
