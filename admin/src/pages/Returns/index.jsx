import { useEffect, useState } from "react";
import {
  getReturns,
  approveReturn,
  rejectReturn,
  resolveCompensation,
} from "../../api/returnsApi";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import Pagination from "../../components/common/Pagination";

const ITEMS_PER_PAGE = 10;

const API_BASE =
  import.meta.env.VITE_API_URL?.replace("/api", "") ?? "http://localhost:5000";

function StatusBadge({ value }) {
  const map = {
    menunggu: {
      label: "Menunggu",
      cls: "bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:ring-yellow-800",
    },
    diterima: {
      label: "Diterima",
      cls: "bg-green-50 text-green-700 ring-1 ring-green-200 dark:bg-green-900/20 dark:text-green-300 dark:ring-green-800",
    },
    ditolak: {
      label: "Ditolak",
      cls: "bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-900/20 dark:text-red-300 dark:ring-red-800",
    },
  };
  const s = map[value];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        s?.cls ?? "bg-gray-100 text-gray-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700"
      }`}
    >
      {s?.label ?? value}
    </span>
  );
}

function PhotoModal({ url, onClose }) {
  useBodyScrollLock();
  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] max-w-3xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -right-3 -top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg transition hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700"
        >
          <svg className="h-4 w-4 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
        <img
          src={url}
          alt="Bukti Pengembalian"
          className="max-h-[85vh] w-full rounded-2xl object-contain shadow-2xl"
        />
      </div>
    </div>
  );
}

function RejectReturnModal({ loading, onClose, onConfirm }) {
  useBodyScrollLock();
  const [reason, setReason] = useState("");

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 dark:ring-1 dark:ring-gray-700">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
          </svg>
        </div>
        <h2 className="mb-1 text-base font-semibold text-gray-800 dark:text-white">Tolak Pengembalian</h2>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Berikan alasan penolakan untuk pengembalian ini (opsional).
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="Contoh: Foto bukti tidak jelas..."
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-400/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-red-500 dark:focus:bg-gray-800"
        />
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Batal
          </button>
          <button
            onClick={() => onConfirm(reason)}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Ya, Tolak"}
          </button>
        </div>
      </div>
    </div>
  );
}

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

const KONDISI_OPTIONS = [
  { value: "baik", label: "Baik", cls: "border-green-400 bg-green-50 text-green-700 dark:border-green-600 dark:bg-green-900/20 dark:text-green-400" },
  { value: "rusak", label: "Rusak", cls: "border-orange-400 bg-orange-50 text-orange-700 dark:border-orange-600 dark:bg-orange-900/20 dark:text-orange-400" },
  { value: "hilang", label: "Hilang", cls: "border-red-400 bg-red-50 text-red-700 dark:border-red-600 dark:bg-red-900/20 dark:text-red-400" },
];

function ApproveModal({ row, onClose, onDone }) {
  useBodyScrollLock();
  const units = row.return_details ?? [];
  const [kondisi, setKondisi] = useState(() =>
    Object.fromEntries(units.map((d) => [d.id_detail_item, d.reported_status ?? "baik"]))
  );
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const return_items = units.map((d) => ({
        id_detail_item: d.id_detail_item,
        reported_status: kondisi[d.id_detail_item] ?? "baik",
      }));
      await approveReturn(row.id, { return_items });
      onDone();
    } catch (err) {
      alert(err.response?.data?.message ?? "Gagal menyetujui pengembalian");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl dark:bg-gray-900 dark:ring-1 dark:ring-gray-700">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-gray-800 dark:text-white">Periksa &amp; Terima Pengembalian</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{row.user?.name ?? "-"}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-4 space-y-1 max-h-80 overflow-y-auto">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Tentukan kondisi fisik setiap unit setelah diperiksa.</p>
          {units.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
              <span className="font-mono text-sm font-medium text-gray-700 dark:text-gray-300">
                {d.detailItem?.code_unit ?? `#${d.id_detail_item}`}
              </span>
              <div className="flex gap-1.5">
                {KONDISI_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setKondisi((prev) => ({ ...prev, [d.id_detail_item]: opt.value }))}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                      kondisi[d.id_detail_item] === opt.value
                        ? opt.cls
                        : "border-gray-200 text-gray-400 hover:border-gray-300 dark:border-gray-700 dark:text-gray-500 dark:hover:border-gray-600"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 dark:border-gray-700 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2"
          >
            {loading && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            )}
            {loading ? "Memproses..." : "Terima Pengembalian"}
          </button>
        </div>
      </div>
    </div>
  );
}

const fmtRupiah = (n) =>
  Number(n).toLocaleString("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

const getPendingComp = (row) =>
  row?.return_details?.filter((d) => d.compensation_status === "menunggu") ?? [];

const getResolvedComp = (row) =>
  row?.return_details?.filter((d) => d.compensation_status === "selesai") ?? [];

function CompensationModal({ row, onClose, onDone }) {
  useBodyScrollLock();
  const pending = getPendingComp(row);
  const [types, setTypes] = useState(() =>
    Object.fromEntries(pending.map((d) => [d.id, "ganti_uang"]))
  );
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      for (const d of pending) {
        await resolveCompensation(row.id, d.id, { compensation_type: types[d.id] });
      }
      onDone();
    } catch (err) {
      alert(err.response?.data?.message ?? "Gagal menyelesaikan kompensasi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl dark:bg-gray-900 dark:ring-1 dark:ring-gray-700">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-gray-800 dark:text-white">Selesaikan Kompensasi</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{row.user?.name ?? "-"}</p>
          </div>
        </div>
        <div className="px-6 py-4 space-y-4 max-h-96 overflow-y-auto">
          {pending.map((d) => (
            <div key={d.id} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-600 dark:text-gray-400">
                    {d.detailItem?.code_unit ?? `#${d.id_detail_item}`}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    d.reported_status === "hilang"
                      ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                      : "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400"
                  }`}>
                    {d.reported_status === "hilang" ? "Hilang" : "Rusak"}
                  </span>
                </div>
                <span className="font-bold text-gray-800 dark:text-white text-sm">{fmtRupiah(d.compensation_amount ?? 0)}</span>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Jenis penggantian:</p>
                <div className="flex gap-2">
                  {[{value: "ganti_uang", label: "Ganti Uang"}, {value: "ganti_barang", label: "Ganti Barang"}].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2 text-sm cursor-pointer transition-colors ${
                        types[d.id] === opt.value
                          ? "border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                          : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`type-${d.id}`}
                        value={opt.value}
                        checked={types[d.id] === opt.value}
                        onChange={() => setTypes((prev) => ({ ...prev, [d.id]: opt.value }))}
                        className="hidden"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 dark:border-gray-700 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2"
          >
            {loading && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            )}
            {loading ? "Memproses..." : "Konfirmasi"}
          </button>
        </div>
      </div>
    </div>
  );
}

const mapReturnedUnits = (row) => {
  const units =
    row?.return_details
      ?.map((d) => {
        const code = d?.detailItem?.code_unit ?? `#${d?.id_detail_item}`;
        return d?.reported_status ? `${code} (${d.reported_status})` : code;
      })
      .filter(Boolean) ?? [];

  if (units.length === 0) return "-";
  if (units.length <= 2) return units.join(", ");
  return `${units.slice(0, 2).join(", ")} +${units.length - 2}`;
};

export default function Returns() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [approveModal, setApproveModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [compensationModal, setCompensationModal] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getReturns();
      setRows(res.data?.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const filtered = rows.filter((r) => {
    const q = search.toLowerCase();
    return (
      String(r.id).includes(q) ||
      String(r.user?.name ?? r.id_user).toLowerCase().includes(q) ||
      String(r.borrowing?.borrowed_at ?? r.id_borrowing).toLowerCase().includes(q) ||
      String(r.status ?? "").toLowerCase().includes(q) ||
      mapReturnedUnits(r).toLowerCase().includes(q)
    );
  });
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const doApproveConfirmed = () => {
    setApproveModal(null);
    fetchData();
  };

  const doReject = async (row, reason) => {
    setActionLoading(true);
    try {
      await rejectReturn(row.id, { reject_reason: reason?.trim() || null });
      setRejectModal(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message ?? "Gagal menolak pengembalian");
    } finally {
      setActionLoading(false);
    }
  };

  const doResolveComp = () => {
    setCompensationModal(null);
    fetchData();
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pengembalian</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Kelola dan verifikasi pengembalian barang.
          </p>
        </div>
      </div>

      {/* Card */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">

        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, status, kode unit..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-blue-500 dark:focus:bg-gray-800"
            />
          </div>
          <span className="text-xs font-medium text-gray-400 dark:text-gray-500 sm:ml-auto">
            {filtered.length} data
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">No</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Peminjam</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tgl Peminjaman</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Unit Dikembalikan</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Bukti</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kompensasi</th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                    <svg className="mx-auto mb-3 h-6 w-6 animate-spin text-blue-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Memuat data...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                    <svg className="mx-auto mb-3 h-8 w-8 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
                    </svg>
                    Data pengembalian tidak ditemukan.
                  </td>
                </tr>
              ) : (
                paginated.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-blue-50/40 dark:hover:bg-blue-900/10"
                  >
                    <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500">{(currentPage - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-gray-800 dark:text-gray-100">
                        {row.user?.name ?? `#${row.id_user}`}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">
                      {formatDate(row.borrowing?.borrowed_at) ?? "-"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs text-gray-600 dark:text-gray-300">
                        {mapReturnedUnits(row)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {row.photo ? (
                        <button
                          onClick={() => setPhotoUrl(`${API_BASE}${row.photo}`)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                        >
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                          </svg>
                          Lihat
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300 dark:text-gray-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={row.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      {(() => {
                        const pending = getPendingComp(row);
                        const resolved = getResolvedComp(row);
                        if (pending.length > 0) {
                          return (
                            <button
                              onClick={() => setCompensationModal(row)}
                              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-orange-50 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:ring-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors"
                            >
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                              </span>
                              {pending.length} menunggu
                            </button>
                          );
                        }
                        if (resolved.length > 0) {
                          return (
                            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-green-200 dark:bg-green-900/20 dark:text-green-300 dark:ring-green-800">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                              Selesai
                            </span>
                          );
                        }
                        return <span className="text-xs text-gray-300 dark:text-gray-600">—</span>;
                      })()}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {row.status === "menunggu" ? (
                          <>
                            <button
                              onClick={() => setApproveModal(row)}
                              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
                            >
                              Periksa &amp; Terima
                            </button>
                            <button
                              onClick={() => setRejectModal(row)}
                              disabled={actionLoading}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 shadow-sm transition hover:bg-red-100 active:scale-95 disabled:opacity-60 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40"
                            >
                              Tolak
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {formatDate(row.verified_at)}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>

      {approveModal && (
        <ApproveModal
          row={approveModal}
          onClose={() => setApproveModal(null)}
          onDone={doApproveConfirmed}
        />
      )}

      {rejectModal && (
        <RejectReturnModal
          row={rejectModal}
          loading={actionLoading}
          onClose={() => setRejectModal(null)}
          onConfirm={(reason) => doReject(rejectModal, reason)}
        />
      )}

      {compensationModal && (
        <CompensationModal
          row={compensationModal}
          onClose={() => setCompensationModal(null)}
          onDone={doResolveComp}
        />
      )}

      {photoUrl && (
        <PhotoModal url={photoUrl} onClose={() => setPhotoUrl(null)} />
      )}
    </div>
  );
}
