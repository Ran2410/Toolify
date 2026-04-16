import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  getUnits,
  createUnit,
  updateUnit,
  deleteUnit,
  generateUnits,
} from "../../api/detailItemsApi";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";

const defaultPrefixFromName = (name) => {
  const cleaned = String(name ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .trim();
  if (!cleaned) return "UNIT";
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 3) return `${words[0][0]}${words[1][0]}${words[2][0]}`;
  return words.join("").slice(0, 3) || "UNIT";
};

// ─── Badge helpers ────────────────────────────────────────────────────────────
function ConditionBadge({ value }) {
  const styles =
    value === "baik"
      ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
      : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles}`}>
      {value === "baik" ? "Baik" : "Rusak"}
    </span>
  );
}

function StatusBadge({ value }) {
  const map = {
    tersedia: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    dipinjam: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    hilang: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    rusak: "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  };
  const label = { tersedia: "Tersedia", dipinjam: "Dipinjam", hilang: "Hilang", rusak: "Rusak" };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${map[value] ?? ""}`}>
      {label[value] ?? value}
    </span>
  );
}

// ─── Row Actions ──────────────────────────────────────────────────────────────
function RowActions({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const handleOpen = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.right - 144 });
    }
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        btnRef.current && !btnRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        onClick={handleOpen}
        className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="12" cy="19" r="1.5" />
        </svg>
      </button>
      {open && (
        <div
          ref={menuRef}
          style={{ position: "fixed", top: pos.top, left: pos.left, zIndex: 9999 }}
          className="w-36 rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          <button
            onClick={() => { setOpen(false); onEdit(); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4C3.47 4 2.96 4.21 2.59 4.59C2.21 4.96 2 5.47 2 6V20C2 20.53 2.21 21.04 2.59 21.41C2.96 21.79 3.47 22 4 22H18C18.53 22 19.04 21.79 19.41 21.41C19.79 21.04 20 20.53 20 20V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M18.5 2.5C18.9 2.1 19.44 1.88 20 1.88C20.56 1.88 21.1 2.1 21.5 2.5C21.9 2.9 22.12 3.44 22.12 4C22.12 4.56 21.9 5.1 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => { setOpen(false); onDelete(); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M3 6H5H21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M19 6V20C19 20.53 18.79 21.04 18.41 21.41C18.04 21.79 17.53 22 17 22H7C6.47 22 5.96 21.79 5.59 21.41C5.21 21.04 5 20.53 5 20V6M8 6V4C8 3.47 8.21 2.96 8.59 2.59C8.96 2.21 9.47 2 10 2H14C14.53 2 15.04 2.21 15.41 2.59C15.79 2.96 16 3.47 16 4V6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Hapus
          </button>
        </div>
      )}
    </>
  );
}

// ─── Unit Modal (Add / Edit) ──────────────────────────────────────────────────
function UnitModal({ mode, initial, itemId, onClose, onSaved }) {
  useBodyScrollLock();
  const [form, setForm] = useState({
    code_unit: initial?.code_unit ?? "",
    condition: initial?.condition ?? "baik",
    status: initial?.status ?? "tersedia",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.code_unit.trim()) return setError("Kode unit wajib diisi.");
    setLoading(true);
    try {
      if (mode === "add") {
        await createUnit({ id_item: itemId, code_unit: form.code_unit.trim(), condition: form.condition });
      } else {
        await updateUnit(initial.id, { code_unit: form.code_unit.trim(), condition: form.condition, status: form.status });
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message ?? "Terjadi kesalahan, coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            {mode === "add" ? "Tambah Unit" : "Edit Unit"}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Kode Unit */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Kode Unit
            </label>
            <input
              type="text"
              name="code_unit"
              value={form.code_unit}
              onChange={handleChange}
              placeholder="Contoh: UNIT-001"
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {/* Kondisi */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Kondisi
            </label>
            <select
              name="condition"
              value={form.condition}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="baik">Baik</option>
              <option value="rusak">Rusak</option>
            </select>
          </div>

          {/* Status — hanya saat edit */}
          {mode === "edit" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="tersedia">Tersedia</option>
                <option value="dipinjam">Dipinjam</option>
                <option value="hilang">Hilang</option>
                <option value="rusak">Rusak (perlu perbaikan)</option>
              </select>
            </div>
          )}

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Confirm Delete Modal ─────────────────────────────────────────────────────
function ConfirmDeleteModal({ unit, onClose, onDeleted }) {
  useBodyScrollLock();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteUnit(unit.id);
      onDeleted();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <h2 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white">Hapus Unit</h2>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Yakin ingin menghapus unit{" "}
          <span className="font-medium text-gray-800 dark:text-white">{unit.code_unit}</span>?
          Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Batal
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

function GenerateUnitsModal({ itemId, itemName, onClose, onGenerated }) {
  useBodyScrollLock();
  const [prefix, setPrefix] = useState(defaultPrefixFromName(itemName));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const cleanedPrefix = prefix.trim().toUpperCase();
    if (!cleanedPrefix) return setError("Prefix kode wajib diisi.");
    setLoading(true);
    try {
      await generateUnits({ id_item: itemId, prefix: cleanedPrefix });
      onGenerated();
    } catch (err) {
      setError(err.response?.data?.message ?? "Terjadi kesalahan, coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl dark:bg-gray-900">
        <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Generate Unit Otomatis</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Sistem akan membuat kode unit berurutan seperti {" "}
            <span className="font-medium">{defaultPrefixFromName(itemName)}-1</span>.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Prefix Kode Unit
            </label>
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              placeholder="Contoh: PRY"
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-400">
              Hasil kode: {prefix.trim() ? prefix.trim().toUpperCase() : "PREFIX"}-1, -2, dst.
            </p>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Generate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Units() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const item = location.state?.item ?? null;

  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const fetchUnits = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getUnits(id);
      setUnits(res.data?.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  const handleSaved = () => {
    setModal(null);
    fetchUnits();
  };

  const totalQty = item?.total_quantity ?? "—";
  const unitCount = units.length;
  const isFull = typeof item?.total_quantity === "number" && unitCount >= item.total_quantity;

  return (
    <div>
      {/* Breadcrumb + Back */}
      <div className="mb-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <button
          onClick={() => navigate("/items")}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          Barang
        </button>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-gray-700 dark:text-gray-300 font-medium">
          {item?.name ?? `Item #${id}`}
        </span>
      </div>

      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Unit — {item?.name ?? `Item #${id}`}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {unitCount} dari {totalQty} unit terdaftar
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/items")}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Kembali
          </button>
          <button
            onClick={() => setModal({ type: "generate" })}
            disabled={isFull}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/30"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            Generate Otomatis
          </button>
          <button
            onClick={() => setModal({ type: "add" })}
            disabled={isFull}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            Tambah Unit
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {/* Counter */}
        <div className="flex items-center border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <span className="text-xs text-gray-400 ml-auto">{unitCount} unit</span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 w-12">No</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kode Unit</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kondisi</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-400">Memuat data...</td>
                </tr>
              ) : units.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-400">Belum ada unit terdaftar.</td>
                </tr>
              ) : (
                units.map((unit, idx) => (
                  <tr key={unit.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{idx + 1}</td>
                    <td className="px-5 py-3.5 font-medium text-gray-800 dark:text-white">{unit.code_unit}</td>
                    <td className="px-5 py-3.5"><ConditionBadge value={unit.condition} /></td>
                    <td className="px-5 py-3.5"><StatusBadge value={unit.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end">
                        <RowActions
                          onEdit={() => setModal({ type: "edit", unit })}
                          onDelete={() => setModal({ type: "delete", unit })}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {modal?.type === "add" && (
        <UnitModal mode="add" itemId={Number(id)} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
      {modal?.type === "edit" && (
        <UnitModal mode="edit" initial={modal.unit} itemId={Number(id)} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
      {modal?.type === "delete" && (
        <ConfirmDeleteModal unit={modal.unit} onClose={() => setModal(null)} onDeleted={handleSaved} />
      )}
      {modal?.type === "generate" && (
        <GenerateUnitsModal
          itemId={Number(id)}
          itemName={item?.name ?? ""}
          onClose={() => setModal(null)}
          onGenerated={handleSaved}
        />
      )}
    </div>
  );
}
