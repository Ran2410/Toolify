import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { getBorrowings } from "../../api/borrowingsApi";
import { getReturns } from "../../api/returnsApi";

const formatDate = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDateTime = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
};

const STATUS_BORROWING = {
  menunggu:  { label: "Menunggu",  cls: "bg-yellow-50 text-yellow-700 ring-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:ring-yellow-800" },
  disetujui: { label: "Disetujui", cls: "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:ring-blue-800" },
  ditolak:   { label: "Ditolak",   cls: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-900/20 dark:text-red-300 dark:ring-red-800" },
  selesai:   { label: "Selesai",   cls: "bg-green-50 text-green-700 ring-green-200 dark:bg-green-900/20 dark:text-green-300 dark:ring-green-800" },
};
const STATUS_RETURN = {
  menunggu: { label: "Menunggu", cls: "bg-yellow-50 text-yellow-700 ring-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:ring-yellow-800" },
  diterima: { label: "Diterima", cls: "bg-green-50 text-green-700 ring-green-200 dark:bg-green-900/20 dark:text-green-300 dark:ring-green-800" },
  ditolak:  { label: "Ditolak",  cls: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-900/20 dark:text-red-300 dark:ring-red-800" },
};

function Badge({ label, cls }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${cls}`}>
      {label}
    </span>
  );
}

const mapUnitCodes = (row) => {
  const codes = row?.borrowing_details?.map((d) => d?.detailItem?.code_unit).filter(Boolean) ?? [];
  return codes.length ? codes.join(", ") : "-";
};

const mapReturnUnits = (row) => {
  const codes = row?.return_details?.map((d) => d?.detailItem?.code_unit).filter(Boolean) ?? [];
  return codes.length ? codes.join(", ") : "-";
};

function inRange(dateStr, from, to) {
  if (!from && !to) return true;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return true;
  if (from && d < new Date(from)) return false;
  if (to) {
    const toEnd = new Date(to);
    toEnd.setHours(23, 59, 59, 999);
    if (d > toEnd) return false;
  }
  return true;
}

export default function Reports() {
  const [borrowings, setBorrowings] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [tab, setTab] = useState("borrowings"); // "borrowings" | "returns"
  const [exporting, setExporting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bRes, rRes] = await Promise.all([getBorrowings(), getReturns()]);
      setBorrowings(bRes.data?.data ?? []);
      setReturns(rRes.data?.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredBorrowings = borrowings.filter((r) =>
    inRange(r.borrowed_at, dateFrom, dateTo)
  );
  const filteredReturns = returns.filter((r) =>
    inRange(r.returned_at, dateFrom, dateTo)
  );

  const handleExport = () => {
    setExporting(true);
    try {
      const wb = XLSX.utils.book_new();

      // --- Sheet 1: Peminjaman ---
      const borrowingRows = filteredBorrowings.map((r, i) => ({
        "No": i + 1,
        "Nama Peminjam": r.user?.name ?? "-",
        "Kode Unit": mapUnitCodes(r),
        "Tanggal Pinjam": formatDate(r.borrowed_at),
        "Batas Kembali": formatDate(r.due_date),
        "Status": STATUS_BORROWING[r.status]?.label ?? r.status,
      }));
      const wsBorrowing = XLSX.utils.json_to_sheet(
        borrowingRows.length ? borrowingRows : [{ "No": "", "Nama Peminjam": "Tidak ada data", "Kode Unit": "", "Tanggal Pinjam": "", "Batas Kembali": "", "Status": "" }]
      );
      // Column widths
      wsBorrowing["!cols"] = [
        { wch: 5 }, { wch: 25 }, { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 12 },
      ];
      XLSX.utils.book_append_sheet(wb, wsBorrowing, "Peminjaman");

      // --- Sheet 2: Pengembalian ---
      const returnRows = filteredReturns.map((r, i) => ({
        "No": i + 1,
        "Nama Peminjam": r.user?.name ?? "-",
        "Kode Unit": mapReturnUnits(r),
        "Tanggal Pinjam": formatDate(r.borrowing?.borrowed_at),
        "Tanggal Kembali": formatDate(r.returned_at),
        "Tanggal Diverifikasi": formatDateTime(r.verified_at),
        "Status": STATUS_RETURN[r.status]?.label ?? r.status,
        "Catatan": r.note ?? "-",
      }));
      const wsReturn = XLSX.utils.json_to_sheet(
        returnRows.length ? returnRows : [{ "No": "", "Nama Peminjam": "Tidak ada data", "Kode Unit": "", "Tanggal Pinjam": "", "Tanggal Kembali": "", "Tanggal Diverifikasi": "", "Status": "", "Catatan": "" }]
      );
      wsReturn["!cols"] = [
        { wch: 5 }, { wch: 25 }, { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 22 }, { wch: 12 }, { wch: 30 },
      ];
      XLSX.utils.book_append_sheet(wb, wsReturn, "Pengembalian");

      const now = new Date();
      const fileName = `Laporan_Peminjaman_${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}.xlsx`;
      XLSX.writeFile(wb, fileName);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const dateRangeLabel = dateFrom || dateTo
    ? `${dateFrom ? formatDate(dateFrom) : "..."} – ${dateTo ? formatDate(dateTo) : "..."}`
    : "Semua tanggal";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Laporan</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Ekspor laporan peminjaman dan pengembalian ke Excel.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={exporting || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:scale-95 disabled:opacity-60"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          {exporting ? "Mengekspor..." : "Export Excel"}
        </button>
      </div>

      {/* Filter & Tab Card */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
        {/* Filter bar */}
        <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Dari</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Sampai</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(""); setDateTo(""); }}
              className="text-xs text-blue-600 hover:underline dark:text-blue-400"
            >
              Reset
            </button>
          )}
          <span className="text-xs text-gray-400 dark:text-gray-500 sm:ml-auto">{dateRangeLabel}</span>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-5 dark:border-gray-700">
          <button
            onClick={() => setTab("borrowings")}
            className={`relative py-3 pr-5 text-sm font-semibold transition ${
              tab === "borrowings"
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            Peminjaman
            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              {filteredBorrowings.length}
            </span>
            {tab === "borrowings" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
          <button
            onClick={() => setTab("returns")}
            className={`relative py-3 pr-5 text-sm font-semibold transition ${
              tab === "returns"
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            Pengembalian
            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              {filteredReturns.length}
            </span>
            {tab === "returns" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {tab === "borrowings" ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">No</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Peminjam</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kode Unit</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tgl Pinjam</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Batas Kembali</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                      <svg className="mx-auto mb-3 h-6 w-6 animate-spin text-blue-400" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      Memuat data...
                    </td>
                  </tr>
                ) : filteredBorrowings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                      Tidak ada data peminjaman pada rentang tanggal ini.
                    </td>
                  </tr>
                ) : (
                  filteredBorrowings.map((row, idx) => {
                    const s = STATUS_BORROWING[row.status];
                    return (
                      <tr key={row.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                        <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500">{idx + 1}</td>
                        <td className="px-5 py-3.5 font-semibold text-gray-800 dark:text-gray-100">
                          {row.user?.name ?? "-"}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-gray-600 dark:text-gray-300">
                          {mapUnitCodes(row)}
                        </td>
                        <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">{formatDate(row.borrowed_at)}</td>
                        <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">{formatDate(row.due_date)}</td>
                        <td className="px-5 py-3.5">
                          {s ? <Badge label={s.label} cls={s.cls} /> : row.status}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">No</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Peminjam</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kode Unit</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tgl Pinjam</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tgl Kembali</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                      <svg className="mx-auto mb-3 h-6 w-6 animate-spin text-blue-400" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      Memuat data...
                    </td>
                  </tr>
                ) : filteredReturns.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
                      Tidak ada data pengembalian pada rentang tanggal ini.
                    </td>
                  </tr>
                ) : (
                  filteredReturns.map((row, idx) => {
                    const s = STATUS_RETURN[row.status];
                    return (
                      <tr key={row.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                        <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-gray-500">{idx + 1}</td>
                        <td className="px-5 py-3.5 font-semibold text-gray-800 dark:text-gray-100">
                          {row.user?.name ?? "-"}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-gray-600 dark:text-gray-300">
                          {mapReturnUnits(row)}
                        </td>
                        <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">
                          {formatDate(row.borrowing?.borrowed_at)}
                        </td>
                        <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">{formatDate(row.returned_at)}</td>
                        <td className="px-5 py-3.5">
                          {s ? <Badge label={s.label} cls={s.cls} /> : row.status}
                        </td>
                        <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400 max-w-[180px] truncate">
                          {row.note ?? "-"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
