import { useEffect, useState } from "react";
import { getDashboardStats } from "../../api/dashboardApi";

const API_BASE =
  import.meta.env.VITE_API_URL?.replace("/api", "") ?? "http://localhost:5000";

function imgUrl(p) {
  if (!p) return null;
  return `${API_BASE}/${p.replace(/^\//, "")}`;
}

function fmtRupiah(n) {
  return Number(n).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
}

function StatCard({ title, value, sub, icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</span>
        <span className={`flex items-center justify-center w-10 h-10 rounded-full ${color}`}>
          {icon}
        </span>
      </div>
      <p className="text-3xl font-bold text-gray-800 dark:text-white">
        {value ?? <span className="text-lg text-gray-400">...</span>}
      </p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const W = 700;
  const H = 200;
  const padTop = 24;
  const padBot = 36;
  const padL = 8;
  const padR = 8;
  const chartH = H - padTop - padBot;
  const chartW = W - padL - padR;
  const slotW = chartW / data.length;
  const barW = Math.max(slotW * 0.55, 4);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      aria-label="Grafik peminjaman per bulan"
    >
      {/* Horizontal guide lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = padTop + chartH * (1 - f);
        return (
          <line
            key={f}
            x1={padL}
            x2={W - padR}
            y1={y}
            y2={y}
            stroke="currentColor"
            strokeWidth="0.5"
            className="text-gray-200 dark:text-gray-700"
          />
        );
      })}

      {/* Bars */}
      {data.map((d, i) => {
        const cx = padL + (i + 0.5) * slotW;
        const bh = Math.max((d.count / max) * chartH, d.count > 0 ? 3 : 1);
        const by = padTop + chartH - bh;

        return (
          <g key={d.month}>
            <rect
              x={cx - barW / 2}
              y={by}
              width={barW}
              height={bh}
              rx={3}
              className="fill-blue-500 dark:fill-blue-400"
            />
            {d.count > 0 && (
              <text
                x={cx}
                y={by - 5}
                textAnchor="middle"
                fontSize="9"
                className="fill-gray-600 dark:fill-gray-300"
              >
                {d.count}
              </text>
            )}
            <text
              x={cx}
              y={H - 8}
              textAnchor="middle"
              fontSize="9"
              className="fill-gray-400 dark:fill-gray-500"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Home() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totals = stats?.totals ?? {};
  const fines = stats?.finesThisMonth ?? {};
  const chart = stats?.borrowingsPerMonth ?? Array.from({ length: 12 }, (_, i) => ({ month: i, label: "...", count: 0 }));
  const topItems = stats?.topItems ?? [];

  return (
    <div className="space-y-5 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Selamat datang di panel admin sistem peminjaman barang.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Barang"
          value={loading ? null : totals.items}
          color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M21 16V8C21 7.448 20.552 7 20 7H4C3.448 7 3 7.448 3 8V16C3 16.552 3.448 17 4 17H20C20.552 17 21 16.552 21 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 7V5C8 4.448 8.448 4 9 4H15C15.552 4 16 4.448 16 5V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        />
        <StatCard
          title="Total Peminjaman"
          value={loading ? null : totals.borrowings}
          color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M8 6H21M8 12H21M8 18H21M3 6H3.01M3 12H3.01M3 18H3.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        />
        <StatCard
          title="Denda Terkumpul Bulan Ini"
          value={loading ? null : fmtRupiah(fines.collected ?? 0)}
          sub={loading ? null : `${fines.collectedCount ?? 0} transaksi lunas`}
          color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M12 6v2m0 8v2M8.5 9.5a3.5 3.5 0 0 1 7 0c0 1.5-1 2.5-2.5 3.5-.5.3-1 .7-1 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          }
        />
        <StatCard
          title="Denda Belum Lunas"
          value={loading ? null : fmtRupiah(fines.pending ?? 0)}
          sub={loading ? null : `${fines.pendingCount ?? 0} peminjam`}
          color="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          }
        />
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-800 dark:text-white">Peminjaman per Bulan</h2>
            <p className="text-xs text-gray-400 mt-0.5">12 bulan terakhir</p>
          </div>
          {!loading && (
            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {chart.reduce((s, d) => s + d.count, 0)} total
            </span>
          )}
        </div>
        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <svg className="w-6 h-6 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : (
          <BarChart data={chart} />
        )}
      </div>

      {/* Bottom row: Top Items + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Items */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-800 dark:text-white mb-4">
            Alat Paling Sering Dipinjam
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-10 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : topItems.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Belum ada data</p>
          ) : (
            <ol className="space-y-2.5">
              {topItems.map((item, i) => (
                <li key={item.id} className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    i === 0 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" :
                    i === 1 ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" :
                    i === 2 ? "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" :
                    "bg-gray-50 text-gray-400 dark:bg-gray-800/50 dark:text-gray-500"
                  }`}>
                    {i + 1}
                  </span>
                  {imgUrl(item.image) ? (
                    <img src={imgUrl(item.image)} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 shrink-0" />
                  )}
                  <span className="flex-1 text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{item.name}</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400 shrink-0">{item.count}×</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Quick Links */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-800 dark:text-white mb-4">
            Akses Cepat
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "Peminjaman", path: "/borrowings", color: "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/40", count: totals.borrowings },
              { label: "Pengembalian", path: "/returns", color: "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40", count: totals.returns },
              { label: "Barang", path: "/items", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40", count: totals.items },
              { label: "Pengguna", path: "/users", color: "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/40", count: totals.users },
              { label: "Denda", path: "/fines", color: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40", count: fines.pendingCount ?? 0 },
              { label: "Tarif Denda", path: "/tariffs", color: "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/40" },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                className={`flex flex-col items-center justify-center rounded-xl px-3 py-4 text-sm font-medium transition-colors gap-1 ${item.color}`}
              >
                <span>{item.label}</span>
                {item.count != null && !loading && (
                  <span className="text-xs font-normal opacity-70">{item.count}</span>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
