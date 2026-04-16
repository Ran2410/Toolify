import { useEffect, useState } from "react";
import { getFines, markFinePaid } from "../../api/finesApi";
import Pagination from "../../components/common/Pagination";

const ITEMS_PER_PAGE = 10;

const API_BASE =
  import.meta.env.VITE_API_URL?.replace("/api", "") ?? "http://localhost:5000";

function imgUrl(path) {
  if (!path) return null;
  return `${API_BASE}/${path.replace(/^\//, "")}`;
}

function fmtDate(d) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtRupiah(n) {
  return Number(n).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
}

function StatusBadge({ status }) {
  if (status === "dibayar")
    return (
      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-green-200 dark:bg-green-900/20 dark:text-green-300 dark:ring-green-800">
        Lunas
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-900/20 dark:text-red-300 dark:ring-red-800">
      Belum Lunas
    </span>
  );
}

function ConfirmModal({ fine, onConfirm, onCancel, loading }) {
  const itemName =
    fine?.borrowing?.borrowing_details?.[0]?.detailItem?.item?.name ?? "-";
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-2">
          Tandai Lunas
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Konfirmasi pelunasan denda untuk <strong>{fine?.user?.name}</strong>:
        </p>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 my-4 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Alat</span>
            <span className="font-medium text-gray-800 dark:text-gray-200">{itemName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Terlambat</span>
            <span className="font-medium text-red-600 dark:text-red-400">{fine?.days_late} hari</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Nominal</span>
            <span className="font-bold text-gray-900 dark:text-white">{fmtRupiah(fine?.amount)}</span>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {loading && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {loading ? "Memproses..." : "Tandai Lunas"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Fines() {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState(null);

  const load = () => {
    setLoading(true);
    getFines()
      .then((res) => setFines(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePay = async () => {
    if (!confirmTarget) return;
    setPaying(true);
    try {
      await markFinePaid(confirmTarget.id);
      showToast("Denda berhasil ditandai lunas");
      setConfirmTarget(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message ?? "Gagal memperbarui denda", "error");
    } finally {
      setPaying(false);
    }
  };

  const getItemName = (f) =>
    f.borrowing?.borrowing_details?.[0]?.detailItem?.item?.name ?? "-";
  const getItemImg = (f) =>
    f.borrowing?.borrowing_details?.[0]?.detailItem?.item?.image ?? null;
  const getCodeUnit = (f) =>
    f.borrowing?.borrowing_details?.[0]?.detailItem?.code_unit ?? "-";

  const filtered = fines.filter((f) => {
    const matchSearch =
      !search ||
      f.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      f.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      getItemName(f).toLowerCase().includes(search.toLowerCase()) ||
      getCodeUnit(f).toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === "semua" || f.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  // Summary stats
  const totalUnpaid = fines
    .filter((f) => f.status === "belum_dibayar")
    .reduce((s, f) => s + Number(f.amount), 0);
  const totalPaid = fines
    .filter((f) => f.status === "dibayar")
    .reduce((s, f) => s + Number(f.amount), 0);
  const unpaidCount = fines.filter((f) => f.status === "belum_dibayar").length;

  return (
    <div className="p-6 space-y-5">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[10000] px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
            toast.type === "error" ? "bg-red-500" : "bg-green-500"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Denda</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
          Kelola denda keterlambatan pengembalian alat
        </p>
      </div>

      {/* Summary */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Total Denda</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{fines.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">{unpaidCount} belum lunas</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Belum Dibayar</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{fmtRupiah(totalUnpaid)}</p>
            <p className="text-xs text-gray-400 mt-0.5">{unpaidCount} transaksi</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Sudah Dibayar</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{fmtRupiah(totalPaid)}</p>
            <p className="text-xs text-gray-400 mt-0.5">{fines.length - unpaidCount} transaksi</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          {[
            { key: "semua", label: "Semua" },
            { key: "belum_dibayar", label: "Belum Lunas" },
            { key: "dibayar", label: "Lunas" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { setFilterStatus(key); setPage(1); }}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                filterStatus === key
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              {label}
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${filterStatus === key ? "bg-white/20" : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"}`}>
                {key === "semua" ? fines.length : fines.filter((f) => f.status === key).length}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari nama, email, alat..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <svg className="w-8 h-8 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : paginated.length === 0 ? (
          <div className="p-12 text-center text-gray-400 dark:text-gray-500 text-sm">
            Tidak ada data denda
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left w-8">No</th>
                  <th className="px-5 py-3 text-left">Peminjam</th>
                  <th className="px-5 py-3 text-left">Alat</th>
                  <th className="px-5 py-3 text-left">Kode Unit</th>
                  <th className="px-5 py-3 text-left">Tgl Denda</th>
                  <th className="px-5 py-3 text-right">Terlambat</th>
                  <th className="px-5 py-3 text-right">Nominal</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {paginated.map((fine, i) => (
                  <tr key={fine.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-5 py-3.5 text-gray-400 dark:text-gray-600 text-xs">
                      {(page - 1) * ITEMS_PER_PAGE + i + 1}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800 dark:text-gray-200">{fine.user?.name ?? "-"}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{fine.user?.email ?? ""}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {getItemImg(fine) ? (
                          <img src={imgUrl(getItemImg(fine))} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-300 shrink-0">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
                      <span className="text-gray-400 ml-1 text-xs">hari</span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-gray-900 dark:text-white">
                      {fmtRupiah(fine.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={fine.status} />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {fine.status === "belum_dibayar" ? (
                        <button
                          onClick={() => setConfirmTarget(fine)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 text-green-700 dark:text-green-400 text-xs font-semibold transition-colors border border-green-200 dark:border-green-800"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          Tandai Lunas
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Confirm modal */}
      {confirmTarget && (
        <ConfirmModal
          fine={confirmTarget}
          onConfirm={handlePay}
          onCancel={() => setConfirmTarget(null)}
          loading={paying}
        />
      )}
    </div>
  );
}
