import { useState, useEffect } from 'react'
import api, { imgUrl } from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const fmtRupiah = (n) =>
  Number(n).toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

function StatusDenda({ status }) {
  if (status === 'dibayar')
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Lunas
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      Belum Lunas
    </span>
  )
}

export default function Fines() {
  const [fines, setFines] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('semua') // semua | belum_dibayar | dibayar

  useEffect(() => {
    api
      .get('/borrowings/me/fines')
      .then((res) => setFines(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered =
    filter === 'semua' ? fines : fines.filter((f) => f.status === filter)

  const totalUnpaid = fines
    .filter((f) => f.status === 'belum_dibayar')
    .reduce((sum, f) => sum + Number(f.amount), 0)

  const totalAll = fines.reduce((sum, f) => sum + Number(f.amount), 0)

  const getItemName = (fine) =>
    fine.borrowing?.borrowing_details?.[0]?.detailItem?.item?.name ?? '-'
  const getItemImg = (fine) =>
    fine.borrowing?.borrowing_details?.[0]?.detailItem?.item?.image ?? null
  const getCodeUnit = (fine) =>
    fine.borrowing?.borrowing_details?.[0]?.detailItem?.code_unit ?? '-'

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Riwayat Denda</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
          Daftar denda keterlambatan pengembalian alat
        </p>
      </div>

      {/* Summary cards */}
      {!loading && fines.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Total Denda</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{fines.length}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">kejadian</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Belum Dibayar</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{fmtRupiah(totalUnpaid)}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {fines.filter((f) => f.status === 'belum_dibayar').length} transaksi
            </p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Total Nominal</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{fmtRupiah(totalAll)}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">semua denda</p>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2">
        {[
          { key: 'semua', label: 'Semua' },
          { key: 'belum_dibayar', label: 'Belum Lunas' },
          { key: 'dibayar', label: 'Lunas' },
        ].map(({ key, label }) => {
          const count =
            key === 'semua' ? fines.length : fines.filter((f) => f.status === key).length
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {label}
              <span
                className={`inline-flex items-center justify-center w-5 h-5 text-xs rounded-full ${
                  filter === key
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={filter === 'semua' ? 'Tidak ada denda' : filter === 'belum_dibayar' ? 'Tidak ada denda belum lunas' : 'Tidak ada denda lunas'}
          desc={filter === 'semua' ? 'Anda belum pernah dikenakan denda keterlambatan.' : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="px-5 py-3 text-left">Alat</th>
                    <th className="px-5 py-3 text-left">Kode Unit</th>
                    <th className="px-5 py-3 text-left">Tgl Denda</th>
                    <th className="px-5 py-3 text-right">Hari Terlambat</th>
                    <th className="px-5 py-3 text-right">Nominal</th>
                    <th className="px-5 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map((fine) => (
                    <tr key={fine.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {getItemImg(fine) ? (
                            <img src={imgUrl(getItemImg(fine))} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 shrink-0">
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                              </svg>
                            </div>
                          )}
                          <span className="font-medium text-gray-800 dark:text-gray-200">{getItemName(fine)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500 dark:text-gray-400">{getCodeUnit(fine)}</td>
                      <td className="px-5 py-3.5 text-gray-600 dark:text-gray-400">{fmtDate(fine.createdAt)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="font-semibold text-red-600 dark:text-red-400">{fine.days_late}</span>
                        <span className="text-gray-400 dark:text-gray-500 ml-1 text-xs">hari</span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-gray-900 dark:text-white">
                        {fmtRupiah(fine.amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusDenda status={fine.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((fine) => (
              <div
                key={fine.id}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  {getItemImg(fine) ? (
                    <img src={imgUrl(getItemImg(fine))} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 shrink-0">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                      </svg>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 dark:text-gray-200 truncate">{getItemName(fine)}</p>
                    <p className="text-xs font-mono text-gray-400 dark:text-gray-500">{getCodeUnit(fine)}</p>
                  </div>
                  <StatusDenda status={fine.status} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-2 py-2">
                    <p className="text-xs text-gray-400 dark:text-gray-500">Tgl Denda</p>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mt-0.5">{fmtDate(fine.createdAt)}</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-xl px-2 py-2">
                    <p className="text-xs text-red-400 dark:text-red-500">Terlambat</p>
                    <p className="text-xs font-bold text-red-700 dark:text-red-400 mt-0.5">{fine.days_late} hari</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-2 py-2">
                    <p className="text-xs text-gray-400 dark:text-gray-500">Nominal</p>
                    <p className="text-xs font-bold text-gray-900 dark:text-white mt-0.5">{fmtRupiah(fine.amount)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
