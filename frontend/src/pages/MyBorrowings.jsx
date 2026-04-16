import { useState, useEffect } from 'react'
import api, { imgUrl } from '../api/axios'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    : '-'

const fmtRupiah = (n) =>
  Number(n).toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

const getItemName = (b) => b.borrowing_details?.[0]?.detailItem?.item?.name ?? '-'
const getCodeUnit = (b) => b.borrowing_details?.[0]?.detailItem?.code_unit ?? '-'
const getItemImg = (b) => {
  const img = b.borrowing_details?.[0]?.detailItem?.item?.image
  return imgUrl(img)
}

const TABS = ['Semua', 'Menunggu', 'Disetujui', 'Ditolak', 'Selesai']
const TAB_STATUS = { Semua: null, Menunggu: 'menunggu', Disetujui: 'disetujui', Ditolak: 'ditolak', Selesai: 'selesai' }

const KONDISI_LABEL = { baik: 'Baik', rusak: 'Rusak', hilang: 'Hilang' }
const KONDISI_COLOR = {
  baik: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20',
  rusak: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20',
  hilang: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20',
}

function DetailModal({ borrowingId, onClose }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get(`/borrowings/me/${borrowingId}`)
      .then((res) => setDetail(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [borrowingId])

  const itemImg = detail ? getItemImg(detail) : null
  const ret = detail?.returned
  const fine = detail?.fine
  const returnPhoto = ret?.photo ? imgUrl(ret.photo) : null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg shadow-2xl my-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">Detail Peminjaman</h3>
        </div>

        {loading ? (
          <div className="p-10 flex justify-center"><LoadingSpinner /></div>
        ) : !detail ? (
          <div className="p-8 text-center text-gray-400 dark:text-gray-500 text-sm">Data tidak ditemukan</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[75vh] overflow-y-auto">
            {/* Alat info */}
            <div className="px-6 py-4 flex gap-4">
              {itemImg ? (
                <img src={itemImg} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 shrink-0">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                  </svg>
                </div>
              )}
              <div className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white">{getItemName(detail)}</p>
                <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-0.5">Kode: {getCodeUnit(detail)}</p>
                <div className="mt-2">
                  <StatusBadge status={detail.status} />
                </div>
              </div>
            </div>

            {/* Peminjaman info */}
            <div className="px-6 py-4 space-y-2.5">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Info Peminjaman</p>
              <Row label="Tgl Pinjam" value={fmtDate(detail.borrowed_at)} />
              <Row label="Batas Kembali" value={fmtDate(detail.due_date)} />
              {detail.returned_at && <Row label="Tgl Kembali" value={fmtDate(detail.returned_at)} />}
              {detail.reject_reason && (
                <Row label="Alasan Ditolak" value={detail.reject_reason} valueClass="text-red-600 dark:text-red-400" />
              )}
            </div>

            {/* Return info */}
            {ret && (
              <div className="px-6 py-4 space-y-2.5">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Info Pengembalian</p>
                <Row label="Status Pengembalian" value={<StatusBadge status={ret.status} />} />
                {ret.return_details?.[0]?.reported_status && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Kondisi Alat</span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${KONDISI_COLOR[ret.return_details[0].reported_status] ?? ''}`}>
                      {KONDISI_LABEL[ret.return_details[0].reported_status] ?? ret.return_details[0].reported_status}
                    </span>
                  </div>
                )}
                {ret.note && <Row label="Catatan" value={ret.note} />}
                {returnPhoto && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Foto Pengembalian</p>
                    <img src={returnPhoto} alt="Foto pengembalian" className="w-full max-h-48 object-cover rounded-xl border border-gray-200 dark:border-gray-700" />
                  </div>
                )}
              </div>
            )}

            {/* Fine info */}
            {fine && (
              <div className="px-6 py-4 space-y-2.5">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Info Denda</p>
                <Row label="Hari Terlambat" value={`${fine.days_late} hari`} valueClass="text-red-600 dark:text-red-400 font-semibold" />
                <Row label="Nominal Denda" value={fmtRupiah(fine.amount)} valueClass="text-red-600 dark:text-red-400 font-bold" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Status Denda</span>
                  {fine.status === 'dibayar' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Lunas
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />Belum Lunas
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, valueClass = '' }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">{label}</span>
      <span className={`text-sm text-gray-800 dark:text-gray-200 text-right ${valueClass}`}>{value}</span>
    </div>
  )
}

export default function MyBorrowings() {
  const [borrowings, setBorrowings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('Semua')
  const [detailId, setDetailId] = useState(null)

  useEffect(() => {
    api
      .get('/borrowings/me')
      .then((res) => setBorrowings(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = TAB_STATUS[tab]
    ? borrowings.filter((b) => b.status === TAB_STATUS[tab])
    : borrowings

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Peminjaman Saya</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Riwayat dan status semua permintaan peminjaman Anda</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
        {TABS.map((t) => {
          const count = TAB_STATUS[t] ? borrowings.filter((b) => b.status === TAB_STATUS[t]).length : borrowings.length
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                tab === t
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-200'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t}
              <span className={`inline-flex items-center justify-center w-5 h-5 text-xs rounded-full ${tab === t ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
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
          title={tab === 'Semua' ? 'Belum ada peminjaman' : `Tidak ada peminjaman ${tab.toLowerCase()}`}
          desc={tab === 'Semua' ? 'Belum ada riwayat peminjaman. Mulai dari halaman Daftar Alat.' : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="px-5 py-3 text-left w-8">No</th>
                    <th className="px-5 py-3 text-left">Alat</th>
                    <th className="px-5 py-3 text-left">Kode Unit</th>
                    <th className="px-5 py-3 text-left">Tgl Pinjam</th>
                    <th className="px-5 py-3 text-left">Batas Kembali</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 w-6"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map((b, i) => (
                    <tr key={b.id} onClick={() => setDetailId(b.id)} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                      <td className="px-5 py-3.5 text-gray-400 dark:text-gray-600 text-xs">{i + 1}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {getItemImg(b) ? (
                            <img src={getItemImg(b)} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 dark:text-gray-600 shrink-0">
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
                      <td className="px-5 py-3.5">
                        <svg className="w-4 h-4 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((b) => (
              <div key={b.id} onClick={() => setDetailId(b.id)} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-4 flex gap-3 cursor-pointer hover:border-violet-200 dark:hover:border-violet-800 transition-colors">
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
                  <div className="flex gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>📅 Pinjam: {fmtDate(b.borrowed_at)}</span>
                    <span>🔔 Batas: {fmtDate(b.due_date)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {detailId && <DetailModal borrowingId={detailId} onClose={() => setDetailId(null)} />}
    </div>
  )
}
