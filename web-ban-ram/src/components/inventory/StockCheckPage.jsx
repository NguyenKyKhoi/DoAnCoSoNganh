import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardCheck, Plus, Search, Package, X, ChevronDown,
  Printer, Edit3, Trash2, AlertCircle, CheckCircle2,
  ArrowLeft
} from "lucide-react";
import { getStoredInventory, saveStoredInventory } from "../../utils/inventorySync";

// ─── Helpers ────────────────────────────────────────────────────────────────

const nextCheckId = (list) => {
  const nums = list.map(c => parseInt((c.id || "IAN00000").replace("IAN", ""), 10)).filter(n => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `IAN${String(max + 1).padStart(5, "0")}`;
};

const fmtDate = (d = new Date()) => `${d.getDate().toString().padStart(2,"0")}/${(d.getMonth()+1).toString().padStart(2,"0")}/${d.getFullYear()} ${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}`;

function getAllVariantRows() {
  const inv = getStoredInventory();
  const rows = [];
  inv.forEach(p => {
    if (p.variants && p.variants.length > 0) {
      p.variants.forEach(v => {
        rows.push({
          id: v.id,
          productId: p.id,
          sku: v.sku || p.sku || "",
          name: v.name || `${p.name} - ${v.variantName || ""}`,
          unit: v.unit || p.unit || "",
          stockQty: Number(v.stockQty) || 0,
        });
      });
    } else {
      rows.push({
        id: p.id,
        productId: p.id,
        sku: p.sku || "",
        name: p.name || "",
        unit: p.unit || "",
        stockQty: Number(p.stockQty) || 0,
      });
    }
  });
  return rows;
}

// ─── Stepper ─────────────────────────────────────────────────────────────────

function Stepper({ phase }) {
  // phase: "create"=0, "checking"=1, "checked"=2, "balancing"=2, "balanced"=3
  const phaseIndex = { create: 0, checking: 1, checked: 2, balancing: 2, balanced: 3 };
  const stepDone = phaseIndex[phase] ?? 0;
  const steps = ["Lên danh sách kiểm", "Kiểm hàng", "Thống kê", "Hoàn thành"];
  return (
    <div className="flex items-center">
      {steps.map((s, i) => {
        const done = i < stepDone;
        const active = i === stepDone;
        return (
          <div key={s} className="flex items-center">
            <div className="flex flex-col items-center min-w-[60px]">
              <span className={`text-xs mb-1.5 font-medium whitespace-nowrap ${done || active ? "text-blue-600" : "text-gray-400"}`}>{s}</span>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                done ? "bg-blue-600 border-blue-600" : active ? "bg-blue-600 border-blue-600" : "bg-white border-gray-300"
              }`}>
                {done
                  ? <CheckCircle2 className="w-4 h-4 text-white" />
                  : <span className={`text-xs font-bold ${active ? "text-white" : "text-gray-400"}`}>{i + 1}</span>
                }
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-16 h-0.5 mb-1 mx-1 ${i < stepDone ? "bg-blue-600" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function StockCheckPage() {
  const [stockChecks, setStockChecks] = useState(() => {
    try { const s = localStorage.getItem("ram_stock_checks"); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [view, setView] = useState("list");
  const [selectedCheck, setSelectedCheck] = useState(null);
  const [initialFormItems, setInitialFormItems] = useState([]);

  useEffect(() => {
    localStorage.setItem("ram_stock_checks", JSON.stringify(stockChecks));
  }, [stockChecks]);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("stock_check_preselected");
      if (stored) {
        const parsed = JSON.parse(stored);
        sessionStorage.removeItem("stock_check_preselected");
        if (Array.isArray(parsed) && parsed.length > 0) {
          const formatted = parsed.map(p => ({
            id: p.variantId || p.productId || p.id,
            productId: p.parentProductId || p.productId || p.id,
            sku: p.sku || "",
            name: p.parentName ? `${p.parentName} - ${p.variantName}` : (p.name || ""),
            unit: p.unit || "",
            stockQty: Number(p.stockQty) || 0,
          }));
          setInitialFormItems(formatted);
          setView("create");
        }
      }
    } catch {}
  }, []);

  const handleSaveCheck = (check) => {
    const id = nextCheckId(stockChecks);
    const newCheck = { ...check, id, status: "checking", createdAt: fmtDate() };
    setStockChecks(prev => [newCheck, ...prev]);
    setSelectedCheck(newCheck);
    setView("detail");
    setInitialFormItems([]);
  };

  const handleUpdateCheck = useCallback((updated) => {
    setStockChecks(prev => prev.map(c => c.id === updated.id ? updated : c));
    setSelectedCheck(updated);
  }, []);

  const handleDeleteCheck = (id) => {
    setStockChecks(prev => prev.filter(c => c.id !== id));
    setView("list");
    setSelectedCheck(null);
  };

  const handleBalance = (check) => {
    try {
      const inv = getStoredInventory();
      check.items.forEach(it => {
        const actual = it.actualQty === "" || it.actualQty == null ? it.stockQty : Number(it.actualQty);
        let found = false;
        for (const p of inv) {
          if (p.variants && p.variants.length > 0) {
            const v = p.variants.find(vr =>
              String(vr.id) === String(it.id) ||
              (it.sku && vr.sku && String(vr.sku).trim() === String(it.sku).trim()) ||
              (it.name && vr.name && vr.name === it.name)
            );
            if (v) {
              v.stockQty = actual;
              v.availableQty = actual;
              p.stockQty = p.variants.reduce((s, x) => s + (Number(x.stockQty) || 0), 0);
              p.availableQty = p.stockQty;
              found = true;
              break;
            }
          }
          if (
            String(p.id) === String(it.id) ||
            String(p.id) === String(it.productId) ||
            (it.sku && p.sku && String(p.sku).trim() === String(it.sku).trim()) ||
            (it.name && p.name && p.name === it.name)
          ) {
            p.stockQty = actual;
            p.availableQty = actual;
            if (p.variants && p.variants.length === 1) {
              p.variants[0].stockQty = actual;
              p.variants[0].availableQty = actual;
            }
            found = true;
            break;
          }
        }
      });
      saveStoredInventory(inv);
      window.dispatchEvent(new Event("inventory_updated"));
    } catch (e) {
      console.error("Lỗi cân bằng kho:", e);
    }
    const balanced = { ...check, status: "balanced" };
    handleUpdateCheck(balanced);
  };

  if (view === "create") {
    return (
      <CreateForm
        initialItems={initialFormItems}
        onSave={handleSaveCheck}
        onCancel={() => { setView("list"); setInitialFormItems([]); }}
      />
    );
  }

  if (view === "detail" && selectedCheck) {
    return (
      <DetailView
        check={selectedCheck}
        onBack={() => { setSelectedCheck(null); setView("list"); }}
        onUpdate={handleUpdateCheck}
        onDelete={handleDeleteCheck}
        onBalance={handleBalance}
      />
    );
  }

  // ── Danh sách phiếu kiểm ─────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/admin/kho" className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 mb-1">
              <ArrowLeft className="w-3.5 h-3.5" /><span>Quản lý kho</span>
            </Link>
            <h1 className="text-xl font-bold text-gray-800">Phiếu kiểm hàng</h1>
          </div>
          {stockChecks.length > 0 && (
            <button onClick={() => setView("create")} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow cursor-pointer">
              <Plus className="w-4 h-4" />Tạo phiếu kiểm hàng
            </button>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {stockChecks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-20 text-center">
            <div className="w-28 h-28 mb-6 opacity-80">
              <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="100" r="90" fill="#EFF6FF"/>
                <rect x="60" y="50" width="80" height="110" rx="10" fill="#BFDBFE"/>
                <rect x="70" y="70" width="60" height="8" rx="4" fill="#3B82F6"/>
                <rect x="70" y="88" width="45" height="6" rx="3" fill="#93C5FD"/>
                <rect x="70" y="104" width="50" height="6" rx="3" fill="#93C5FD"/>
                <rect x="70" y="120" width="38" height="6" rx="3" fill="#93C5FD"/>
                <circle cx="142" cy="142" r="20" fill="#3B82F6"/>
                <path d="M133 142 L139 148 L151 136" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="text-lg font-bold text-gray-700 mb-2">Cửa hàng của bạn chưa có đơn kiểm hàng nào</h2>
            <p className="text-sm text-gray-400 mb-6">Các đơn kiểm hàng sắp tới của bạn sẽ được hiển thị tại đây nhé!</p>
            <button onClick={() => setView("create")} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-md cursor-pointer">
              <Plus className="w-4 h-4" />Tạo đơn kiểm hàng đầu tiên
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {stockChecks.map(check => {
              const badge = check.status === "balanced"
                ? { text: "Đã cân bằng", cls: "bg-green-50 text-green-700 border-green-200" }
                : check.status === "checked"
                  ? { text: "Đã kiểm kho", cls: "bg-blue-50 text-blue-700 border-blue-200" }
                  : { text: "Đang kiểm hàng", cls: "bg-orange-50 text-orange-700 border-orange-200" };
              return (
                <div key={check.id} onClick={() => { setSelectedCheck(check); setView("detail"); }}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition cursor-pointer group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${check.status === "balanced" ? "bg-green-100" : "bg-blue-100"}`}>
                        {check.status === "balanced" ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <ClipboardCheck className="w-5 h-5 text-blue-600" />}
                      </div>
                      <div>
                        <div className="font-semibold text-blue-600 group-hover:underline">{check.id}</div>
                        <div className="text-xs text-gray-400 mt-0.5">Ngày tạo: {check.createdAt} · {check.items.length} sản phẩm</div>
                      </div>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${badge.cls}`}>{badge.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BƯỚC 1: Form tạo phiếu (Lên danh sách kiểm) ────────────────────────────

function CreateForm({ initialItems = [], onSave, onCancel }) {
  const [items, setItems] = useState(() => initialItems.map(it => ({ ...it })));
  const [search, setSearch] = useState("");
  const [showDrop, setShowDrop] = useState(false);
  const [note, setNote] = useState("");
  const [staff, setStaff] = useState("admin");
  const [errors, setErrors] = useState({});
  const [allVariants, setAllVariants] = useState(() => getAllVariantRows());
  const inputRef = useRef(null);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    setAllVariants(getAllVariantRows());
  }, []);

  useEffect(() => {
    if (initialItems.length > 0) setItems(initialItems.map(it => ({ ...it })));
  }, [initialItems]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowDrop(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = allVariants.filter(v =>
    (
      !search.trim() ||
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.sku.toLowerCase().includes(search.toLowerCase())
    ) &&
    !items.some(i => i.id === v.id || i.sku === v.sku)
  );

  const addProduct = (v) => {
    setItems(prev => [...prev, {
      id: v.id,
      productId: v.productId,
      sku: v.sku,
      name: v.name,
      unit: v.unit,
      stockQty: v.stockQty
    }]);
    setSearch("");
    setShowDrop(true);
    inputRef.current?.focus();
  };

  const removeItem = (id) => setItems(prev => prev.filter(i => i.id !== id));

  const handleSave = () => {
    const errs = {};
    if (items.length === 0) errs.items = "Vui lòng thêm ít nhất 1 sản phẩm để kiểm hàng";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ items: items.map(it => ({ ...it, actualQty: "", itemNote: "" })), note, createdBy: staff, checkedBy: staff });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Topbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center justify-between">
          <button onClick={onCancel} className="text-sm text-gray-500 hover:text-blue-600 cursor-pointer flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Kiểm hàng
          </button>
          <Stepper phase="create" />
          <div className="w-24" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">Tạo phiếu kiểm hàng</h2>

        {/* Thông tin phiếu */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Thông tin phiếu kiểm hàng</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Chi nhánh kiểm</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer">
                <option value="Chi nhánh Hà Nội">Chi nhánh Hà Nội</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Nhân viên kiểm</label>
              <select value={staff} onChange={e => setStaff(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
                <option value="admin">admin</option>
                <option value="Phạm">Phạm</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Ghi chú</label>
              <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        {/* Danh sách sản phẩm */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Danh sách sản phẩm</h3>

          {/* Search container */}
          <div className="relative mb-4" ref={searchContainerRef}>
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-text"
              placeholder="Nhập tên sản phẩm hoặc mã SKU để tìm kiếm sản phẩm trong danh sách... (F3)"
              value={search}
              onChange={e => { setSearch(e.target.value); setShowDrop(true); }}
              onFocus={() => setShowDrop(true)}
              onClick={() => setShowDrop(true)}
            />
            {showDrop && (
              <div className="absolute left-0 right-0 top-full mt-1 border border-gray-200 rounded-lg overflow-hidden max-h-72 overflow-y-auto shadow-xl bg-white z-30">
                <div className="px-3.5 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <span>
                    {search.trim() ? `Kết quả tìm kiếm cho "${search}"` : "Gợi ý các sản phẩm trong kho"} ({searchResults.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDrop(false)}
                    className="text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
                  >
                    Đóng ✕
                  </button>
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-400">
                    {search.trim() ? "Không tìm thấy sản phẩm phù hợp" : "Tất cả sản phẩm trong kho đã được thêm vào danh sách"}
                  </div>
                ) : (
                  searchResults.slice(0, 20).map(v => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => addProduct(v)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-blue-50 text-left text-sm transition cursor-pointer border-b border-gray-100 last:border-0 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Package className="w-6 h-6 text-gray-300 group-hover:text-blue-500 shrink-0 transition" />
                        <div className="min-w-0">
                          <div className="font-medium text-gray-800 truncate text-xs group-hover:text-blue-600 transition">{v.name}</div>
                          <div className="text-xs text-gray-400">
                            Mã: <span className="font-mono text-gray-600 font-semibold">{v.sku}</span> · Tồn kho: <span className="font-semibold text-blue-600">{v.stockQty}</span> {v.unit}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-blue-600 font-semibold shrink-0 bg-blue-50 group-hover:bg-blue-600 group-hover:text-white px-2.5 py-1 rounded-md transition">
                        + Chọn
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {errors.items && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5 mb-3">
              <AlertCircle className="w-4 h-4 shrink-0" />{errors.items}
            </div>
          )}

          {/* Bảng */}
          {items.length === 0 ? (
            <div className="border-2 border-dashed border-gray-200 rounded-xl py-14 text-center text-gray-400">
              <Package className="w-10 h-10 mx-auto mb-3 text-gray-200" />
              <p className="text-sm mb-3">Phiếu kiểm hàng của bạn chưa có sản phẩm nào</p>
              <button
                type="button"
                onClick={() => {
                  inputRef.current?.focus();
                  setShowDrop(true);
                }}
                className="text-sm text-blue-500 hover:underline cursor-pointer"
              >
                Thêm sản phẩm ngay
              </button>
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 font-semibold border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-2.5 w-10">STT</th>
                    <th className="text-left px-4 py-2.5 w-32">Mã SKU</th>
                    <th className="text-left px-4 py-2.5">Tên sản phẩm</th>
                    <th className="text-center px-4 py-2.5 w-24">Đơn vị</th>
                    <th className="text-center px-4 py-2.5 w-32">Tồn chi nhánh</th>
                    <th className="w-10 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-xs text-gray-400">{idx + 1}</td>
                      <td className="px-4 py-3 text-xs text-blue-600 font-mono font-semibold">{item.sku}</td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-800">{item.name}</td>
                      <td className="px-4 py-3 text-center text-xs text-gray-500">{item.unit || "—"}</td>
                      <td className="px-4 py-3 text-center text-sm text-gray-700 font-medium">{item.stockQty}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-red-500 cursor-pointer transition">
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex justify-end">
            <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow cursor-pointer">
              <ClipboardCheck className="w-4 h-4" />Tạo phiếu kiểm hàng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BƯỚC 2+: Chi tiết phiếu (kiểm → hoàn thành → cân bằng) ─────────────────

function DetailView({ check, onBack, onUpdate, onDelete, onBalance }) {
  // detailPhase: "checking" | "checked" | "balancing" | "balanced"
  const [detailPhase, setDetailPhase] = useState(check.status);
  const [editItems, setEditItems] = useState(() => check.items.map(it => ({ ...it })));
  const [showMenu, setShowMenu] = useState(false);
  const [showOnlyUnChecked, setShowOnlyUnChecked] = useState(false);
  const [detailSearch, setDetailSearch] = useState("");

  // Sync khi selectedCheck thay đổi từ ngoài
  useEffect(() => {
    setDetailPhase(check.status);
    setEditItems(check.items.map(it => ({ ...it })));
  }, [check.id, check.status]);

  const updateItem = (id, field, val) =>
    setEditItems(prev => prev.map(i => i.id === id ? { ...i, [field]: val } : i));

  // ── Hoàn thành kiểm ──────────────────────────────────────────────────────
  const handleFinishChecking = () => {
    const finalItems = editItems.map(it => {
      const actual = it.actualQty === "" || it.actualQty == null ? it.stockQty : Number(it.actualQty);
      return { ...it, actualQty: actual, diff: actual - it.stockQty };
    });
    const checkedAt = fmtDate();
    const updated = { ...check, status: "checked", items: finalItems, checkedAt };
    onUpdate(updated);
    setDetailPhase("checked");
    setEditItems(finalItems);
  };

  // ── Cân bằng kho ─────────────────────────────────────────────────────────
  const handleStartBalance = () => {
    setDetailPhase("balancing");
  };

  // ── Xác nhận cân bằng ────────────────────────────────────────────────────
  const handleConfirmBalance = () => {
    const balanced = { ...check, status: "balanced", items: editItems };
    onBalance(balanced);
    setDetailPhase("balanced");
  };

  const handleDelete = () => {
    if (window.confirm("Bạn có chắc muốn xoá phiếu kiểm hàng này không?")) onDelete(check.id);
  };

  const phase = detailPhase;
  const displayItems = editItems
    .filter(it => !showOnlyUnChecked || (it.actualQty === "" || it.actualQty == null))
    .filter(it => !detailSearch.trim() || it.name.toLowerCase().includes(detailSearch.toLowerCase()) || it.sku.toLowerCase().includes(detailSearch.toLowerCase()));

  const totalSystem = editItems.reduce((s, it) => s + (it.stockQty || 0), 0);
  const totalActual = editItems.reduce((s, it) => s + (Number(it.actualQty) || 0), 0);
  const totalDiff = totalActual - totalSystem;

  const stepperPhase = phase === "balanced" ? "balanced" : phase === "checked" || phase === "balancing" ? "checked" : "checking";

  const badge = phase === "balanced"
    ? { text: "Đã cân bằng", cls: "bg-green-100 text-green-700" }
    : phase === "checked" || phase === "balancing"
      ? { text: "Đã kiểm kho", cls: "bg-blue-100 text-blue-700" }
      : { text: "Đang kiểm kho", cls: "bg-orange-100 text-orange-700" };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Topbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="text-sm text-gray-500 hover:text-blue-600 cursor-pointer flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Phiếu kiểm hàng
          </button>
          <Stepper phase={stepperPhase} />
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer text-gray-600">
              <Printer className="w-4 h-4" /> In phiếu
            </button>
            <div className="relative">
              <button onClick={() => setShowMenu(v => !v)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer text-gray-600">
                Thêm thao tác <ChevronDown className="w-4 h-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
                  <button onClick={() => { handleDelete(); setShowMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer flex items-center gap-2">
                    <Trash2 className="w-3.5 h-3.5" /> Xóa
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-800">{check.id}</h2>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.cls}`}>{badge.text}</span>
        </div>

        {/* Thông tin phiếu */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Thông tin phiếu kiểm hàng</h3>
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Chi nhánh Hà Nội</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ml-1 ${badge.cls}`}>{badge.text}</span>
          </div>
          <div className="grid grid-cols-3 gap-y-1 gap-x-6 text-sm text-gray-500">
            <div>Nhân viên tạo <span className="text-gray-700 font-medium">: {check.createdBy || "admin"}</span></div>
            <div>Ngày tạo <span className="text-gray-700 font-medium">: {check.createdAt}</span></div>
            <div>Ghi chú <span className="text-gray-700 font-medium">: {check.note || "---"}</span></div>
            <div>Ngày kiểm <span className="text-gray-700 font-medium">: {check.checkedAt || "---"}</span></div>
          </div>
        </div>

        {/* Danh sách sản phẩm */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">Danh sách sản phẩm</h3>
            {phase === "checking" && (
              <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer select-none">
                <input type="checkbox" checked={showOnlyUnChecked} onChange={e => setShowOnlyUnChecked(e.target.checked)}
                  className="rounded border-gray-300" />
                Chỉ hiện sản phẩm chưa kiểm
              </label>
            )}
          </div>

          {/* Search trong detail phase "checking" */}
          {phase === "checking" && (
            <div className="px-5 py-3 border-b border-gray-100">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  className="w-full border border-gray-200 rounded-lg pl-9 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  placeholder="Nhập tên sản phẩm hoặc mã SKU để tìm kiếm sản phẩm trong danh sách...(F3)"
                  value={detailSearch}
                  onChange={e => setDetailSearch(e.target.value)}
                />
                {detailSearch && (
                  <button
                    type="button"
                    onClick={() => setDetailSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          )}

          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="text-left px-5 py-2.5 w-10">STT</th>
                <th className="text-left px-5 py-2.5 w-32">Mã SKU</th>
                <th className="text-left px-5 py-2.5">Tên sản phẩm</th>
                <th className="text-center px-5 py-2.5 w-20">Đơn vị</th>
                <th className="text-center px-5 py-2.5 w-32">Tồn chi nhánh</th>
                {/* Checking: input Tồn thực tế */}
                {phase === "checking" && <th className="text-center px-5 py-2.5 w-36">Tồn thực tế</th>}
                {/* Checked / balancing / balanced: show value */}
                {(phase === "checked" || phase === "balancing" || phase === "balanced") && (
                  <th className="text-center px-5 py-2.5 w-28">Tồn thực tế</th>
                )}
                {/* Balancing: extra cols */}
                {phase === "balancing" && <th className="text-center px-5 py-2.5 w-28">Số lượng lệch</th>}
                <th className="text-left px-5 py-2.5">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displayItems.map((item, idx) => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-3 text-xs text-gray-400">{idx + 1}</td>
                  <td className="px-5 py-3 text-xs text-blue-600 font-mono font-semibold truncate max-w-[120px]">{item.sku}</td>
                  <td className="px-5 py-3 text-xs font-medium text-gray-800">{item.name}</td>
                  <td className="px-5 py-3 text-center text-xs text-gray-500">{item.unit || "—"}</td>
                  <td className="px-5 py-3 text-center text-sm text-gray-700 font-medium">{item.stockQty}</td>

                  {/* Tồn thực tế - input khi đang kiểm */}
                  {phase === "checking" && (
                    <td className="px-5 py-3 text-center">
                      <input
                        type="number" min="0"
                        value={item.actualQty ?? ""}
                        onChange={e => updateItem(item.id, "actualQty", e.target.value)}
                        placeholder={String(item.stockQty)}
                        className="w-24 border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                  )}

                  {/* Tồn thực tế - read only sau khi kiểm xong */}
                  {(phase === "checked" || phase === "balancing" || phase === "balanced") && (
                    <td className="px-5 py-3 text-center text-sm font-semibold text-gray-800">{item.actualQty}</td>
                  )}

                  {/* Số lượng lệch - chỉ khi cân bằng */}
                  {phase === "balancing" && (
                    <td className="px-5 py-3 text-center">
                      <span className={`text-sm font-bold ${item.diff > 0 ? "text-green-600" : item.diff < 0 ? "text-red-500" : "text-gray-400"}`}>
                        {item.diff > 0 ? "+" : ""}{item.diff ?? 0}
                      </span>
                    </td>
                  )}

                  {/* Ghi chú */}
                  {(phase === "checking") && (
                    <td className="px-5 py-3">
                      <textarea
                        rows={1}
                        value={item.itemNote || ""}
                        onChange={e => updateItem(item.id, "itemNote", e.target.value)}
                        className="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                      />
                    </td>
                  )}
                  {(phase === "checked" || phase === "balanced") && (
                    <td className="px-5 py-3 text-xs text-gray-500">{item.itemNote || ""}</td>
                  )}
                  {phase === "balancing" && (
                    <td className="px-5 py-3">
                      <textarea rows={1} value={item.itemNote || ""} onChange={e => updateItem(item.id, "itemNote", e.target.value)}
                        className="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none" />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>

            {/* Tổng - chỉ khi balancing */}
            {phase === "balancing" && (
              <tfoot className="border-t-2 border-gray-300 bg-gray-50">
                <tr>
                  <td colSpan={4} className="px-5 py-2.5 text-sm font-bold text-gray-700">Tổng</td>
                  <td className="px-5 py-2.5 text-center text-sm font-bold text-gray-700">{totalSystem}</td>
                  <td className="px-5 py-2.5 text-center text-sm font-bold text-gray-700">{totalActual}</td>
                  <td className="px-5 py-2.5 text-center">
                    <span className={`text-sm font-bold ${totalDiff > 0 ? "text-green-600" : totalDiff < 0 ? "text-red-500" : "text-gray-500"}`}>
                      {totalDiff > 0 ? "+" : ""}{totalDiff}
                    </span>
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>

          <div className="bg-gray-50 border-t border-gray-100 px-5 py-2.5 text-xs text-gray-400">
            Hiển thị kết quả từ 1 - {displayItems.length} trên tổng {check.items.length}
          </div>
        </div>

        {/* Nút hành động */}
        {phase === "checking" && (
          <div className="flex justify-end">
            <button onClick={handleFinishChecking}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow cursor-pointer">
              <CheckCircle2 className="w-4 h-4" />Hoàn thành kiểm
            </button>
          </div>
        )}

        {phase === "checked" && (
          <div className="flex justify-end">
            <button onClick={handleStartBalance}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow cursor-pointer">
              Cân bằng kho
            </button>
          </div>
        )}

        {phase === "balancing" && (
          <div className="flex justify-end">
            <button onClick={handleConfirmBalance}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow cursor-pointer">
              Xác nhận cân bằng
            </button>
          </div>
        )}

        {phase === "balanced" && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 flex items-center gap-3 text-green-700">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">Kho đã được cân bằng thành công. Tồn kho thực tế đã được cập nhật.</span>
          </div>
        )}
      </div>
    </div>
  );
}
