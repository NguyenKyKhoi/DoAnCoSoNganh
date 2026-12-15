import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3, Download, Printer, Filter, Calendar,
  Search, Package, ArrowUpDown, TrendingUp, TrendingDown, ArrowLeft
} from "lucide-react";
import { initialProducts, PRODUCT_TYPES, PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "../../data/productsData";
import { formatPrice } from "../../utils/formatCurrency";
import { useAuth } from "../../context/AuthContext";
import { getStoredInventory, deriveRamVariantName } from "../../utils/inventorySync";
import * as XLSX from "xlsx";

const getStockStatus = (qty) => {
  const q = Number(qty) || 0;
  if (q <= 0) {
    return {
      key: "out_of_stock",
      label: "Hết hàng",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      dotClass: "bg-red-500",
    };
  }
  if (q <= 5) {
    return {
      key: "low_stock",
      label: "Sắp hết",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      dotClass: "bg-amber-500",
    };
  }
  return {
    key: "in_stock",
    label: "Còn hàng",
    badgeClass: "bg-green-50 text-green-700 border-green-200",
    dotClass: "bg-green-500",
  };
};

// Bóc tách chi tiết từng phiên bản RAM (8GB, 16GB, 32GB...)
function flattenToVariants(products) {
  const rows = [];
  products.forEach(p => {
    if (p.variants && p.variants.length > 0) {
      p.variants.forEach(v => {
        const vName = deriveRamVariantName(p, v);
        const stock = Number(v.stockQty) || 0;
        const cost = Number(v.costPrice ?? v.importPrice ?? p.costPrice ?? p.importPrice) || 0;
        rows.push({
          id: `${p.id}_${v.id}`,
          productId: p.id,
          variantId: v.id,
          name: v.name || `${p.name} - ${vName}`,
          parentName: p.name,
          variantName: vName,
          sku: v.sku || p.sku || "",
          brand: p.brand || "",
          type: p.type || "",
          category: p.category || "",
          unit: v.unit || p.unit || "Cái",
          stockQty: stock,
          costPrice: cost,
          image: v.image || p.image || "",
          capacity: v.capacity || p.capacity || "",
          bus: v.bus || p.bus || "",
        });
      });
    } else {
      const vName = deriveRamVariantName(p);
      const stock = Number(p.stockQty) || 0;
      const cost = Number(p.costPrice ?? p.importPrice) || 0;
      rows.push({
        id: p.id,
        productId: p.id,
        variantId: p.id,
        name: p.name,
        parentName: p.name,
        variantName: vName,
        sku: p.sku || "",
        brand: p.brand || "",
        type: p.type || "",
        category: p.category || "",
        unit: p.unit || "Cái",
        stockQty: stock,
        costPrice: cost,
        image: p.image || "",
        capacity: p.capacity || "",
        bus: p.bus || "",
      });
    }
  });
  return rows;
}

export default function StockReportPage({ onChangeTab, activeTab }) {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState(getStoredInventory);

  useEffect(() => {
    const handleSync = () => {
      setProducts(getStoredInventory());
    };
    window.addEventListener("inventory_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("inventory_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const [search, setSearch]             = useState("");
  const [filterType, setFilterType]     = useState("");
  const [filterCat, setFilterCat]       = useState("");
  const [filterBrand, setFilterBrand]   = useState("");
  const [filterDate, setFilterDate]     = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [filterStatus, setFilterStatus] = useState(""); // "" | "in_stock" | "low_stock" | "out_of_stock"
  const [sortField, setSortField]       = useState("stockQty");
  const [sortDir, setSortDir]           = useState("desc");

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  // Danh sách dòng dữ liệu mặc định theo từng phiên bản (8GB, 16GB, 32GB...)
  const rawItems = useMemo(() => {
    return flattenToVariants(products);
  }, [products]);

  const filtered = useMemo(() => {
    return rawItems.filter(p => {
      const q = search.toLowerCase();
      const qty = Number(p.stockQty) || 0;
      const matchStatus = !filterStatus ||
        (filterStatus === "out_of_stock" && qty <= 0) ||
        (filterStatus === "low_stock" && qty > 0 && qty <= 5) ||
        (filterStatus === "in_stock" && qty > 5);

      const matchSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.variantName && p.variantName.toLowerCase().includes(q)) ||
        (p.parentName && p.parentName.toLowerCase().includes(q));

      return (
        matchSearch &&
        (!filterType  || p.type === filterType) &&
        (!filterCat   || p.category === filterCat) &&
        (!filterBrand || p.brand === filterBrand) &&
        matchStatus
      );
    }).sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortField === "stockQty")   return (a.stockQty - b.stockQty) * dir;
      if (sortField === "status") {
        const getRank = (qty) => (qty <= 0 ? 0 : qty <= 5 ? 1 : 2);
        return (getRank(a.stockQty) - getRank(b.stockQty)) * dir;
      }
      if (sortField === "costValue")  return ((a.stockQty * a.costPrice) - (b.stockQty * b.costPrice)) * dir;
      if (sortField === "costPrice")  return (a.costPrice - b.costPrice) * dir;
      if (sortField === "name")       return a.name.localeCompare(b.name) * dir;
      return 0;
    });
  }, [rawItems, search, filterType, filterCat, filterBrand, filterStatus, sortField, sortDir]);

  const totalStock = filtered.reduce((s, p) => s + (p.stockQty || 0), 0);
  const totalValue = filtered.reduce((s, p) => s + (p.stockQty || 0) * (p.costPrice || 0), 0);
  const totalItems = filtered.length;

  // Phần trăm tỷ trọng (theo giá trị)
  const getPct = (p) => totalValue > 0 ? ((p.stockQty * p.costPrice) / totalValue * 100).toFixed(1) : "0.0";

  const handleExport = () => {
    const rows = filtered.map((p, i) => {
      const st = getStockStatus(p.stockQty);
      return {
        "STT": i + 1,
        "Dòng sản phẩm": p.parentName || p.name,
        "Phiên bản RAM": p.variantName,
        "Mã SKU": p.sku,
        "Nhãn hiệu": p.brand,
        "Loại RAM": p.type,
        "Danh mục": p.category,
        "Tồn kho": p.stockQty,
        "Tình trạng": st.label,
        ...(isAdmin
          ? {
              "Giá vốn (VNĐ)": p.costPrice || 0,
              "Giá trị tồn kho (VNĐ)": (p.stockQty || 0) * (p.costPrice || 0),
              "Tỷ trọng (%)": getPct(p),
            }
          : {}),
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [
      {wch:5},{wch:38},{wch:24},{wch:25},{wch:14},{wch:10},{wch:10},
      {wch:12},{wch:14},{wch:16},{wch:20},{wch:12},
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BaoCaoTonKho");
    const now = new Date();
    XLSX.writeFile(wb, `bao_cao_ton_kho_${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,"0")}${now.getDate().toString().padStart(2,"0")}.xlsx`);
  };

  const SortIcon = ({ field }) => (
    <ArrowUpDown
      className={`w-3.5 h-3.5 ml-1 cursor-pointer transition shrink-0 ${sortField === field ? "text-blue-500" : "text-gray-300"}`}
      onClick={() => handleSort(field)}
    />
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <Link
              to="/admin/kho"
              className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quản lý kho</span>
            </Link>
            <h1 className="text-xl font-bold text-gray-800">Báo cáo tồn kho</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Xuất báo cáo
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              In báo cáo
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
        {/* Filter bar */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Date filter */}
            <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 cursor-pointer hover:border-blue-400">
              <Calendar className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="focus:outline-none text-sm cursor-pointer"
              />
            </div>
            {/* Filter type */}
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="">Tất cả loại RAM</option>
              {PRODUCT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
            {/* Filter brand */}
            <select value={filterBrand} onChange={e => setFilterBrand(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="">Tất cả nhãn hiệu</option>
              {PRODUCT_BRANDS.map(b => <option key={b}>{b}</option>)}
            </select>
            {/* Filter category */}
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="">Tất cả danh mục</option>
              {PRODUCT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            {/* Filter status */}
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="">Tất cả tình trạng</option>
              <option value="in_stock">Còn hàng (&gt; 5)</option>
              <option value="low_stock">Sắp hết hàng (≤ 5)</option>
              <option value="out_of_stock">Hết hàng (0)</option>
            </select>
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Tìm theo tên, SKU, dung lượng (8GB, 16GB...)"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          {/* Applied filters tags */}
          {(filterType || filterCat || filterBrand || filterStatus) && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {filterStatus && (
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                  Tình trạng: {filterStatus === "in_stock" ? "Còn hàng" : filterStatus === "low_stock" ? "Sắp hết hàng" : "Hết hàng"}
                  <button onClick={() => setFilterStatus("")} className="text-blue-400 hover:text-blue-700 cursor-pointer">×</button>
                </span>
              )}
              {filterType && (
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                  Loại: {filterType}
                  <button onClick={() => setFilterType("")} className="text-blue-400 hover:text-blue-700 cursor-pointer">×</button>
                </span>
              )}
              {filterCat && (
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                  Danh mục: {filterCat}
                  <button onClick={() => setFilterCat("")} className="text-blue-400 hover:text-blue-700 cursor-pointer">×</button>
                </span>
              )}
              {filterBrand && (
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                  Nhãn hiệu: {filterBrand}
                  <button onClick={() => setFilterBrand("")} className="text-blue-400 hover:text-blue-700 cursor-pointer">×</button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Summary cards */}
        <div className={`grid grid-cols-1 ${isAdmin ? "sm:grid-cols-3" : "sm:grid-cols-2"} gap-4`}>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="text-xs text-gray-400 mb-1">Tổng phiên bản RAM</div>
            <div className="text-2xl font-bold text-gray-800">{totalItems}</div>
            <div className="text-xs text-gray-400 mt-0.5">phiên bản dung lượng trong kho</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="text-xs text-gray-400 mb-1">Tổng tồn kho</div>
            <div className="text-2xl font-bold text-gray-800">{totalStock.toLocaleString("vi-VN")}</div>
            <div className="text-xs text-gray-400 mt-0.5">thanh RAM trong kho</div>
          </div>
          {isAdmin && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="text-xs text-gray-400 mb-1">Giá trị tồn kho</div>
              <div className="text-2xl font-bold text-blue-600">{formatPrice(totalValue)}</div>
              <div className="text-xs text-gray-400 mt-0.5">theo giá vốn</div>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">
              Báo cáo tồn kho · <span className="text-blue-600">{totalItems} phiên bản RAM</span>
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3 w-10">STT</th>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3">
                    <div className="flex items-center cursor-pointer select-none" onClick={() => handleSort("name")}>
                      Phiên bản sản phẩm <SortIcon field="name" />
                    </div>
                  </th>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3">Mã SKU</th>
                  <th className="text-center text-xs text-gray-500 font-semibold px-5 py-3">
                    <div className="flex items-center justify-center cursor-pointer select-none" onClick={() => handleSort("stockQty")}>
                      Tồn kho <SortIcon field="stockQty" />
                    </div>
                  </th>
                  <th className="text-center text-xs text-gray-500 font-semibold px-5 py-3">
                    <div className="flex items-center justify-center cursor-pointer select-none" onClick={() => handleSort("status")}>
                      Tình trạng <SortIcon field="status" />
                    </div>
                  </th>
                  {isAdmin && (
                    <>
                      <th className="text-right text-xs text-gray-500 font-semibold px-5 py-3">
                        <div className="flex items-center justify-end cursor-pointer select-none" onClick={() => handleSort("costValue")}>
                          Giá trị tồn kho <SortIcon field="costValue" />
                        </div>
                      </th>
                      <th className="text-right text-xs text-gray-500 font-semibold px-5 py-3">
                        <div className="flex items-center justify-end cursor-pointer select-none" onClick={() => handleSort("costPrice")}>
                          Giá vốn <SortIcon field="costPrice" />
                        </div>
                      </th>
                      <th className="text-center text-xs text-gray-500 font-semibold px-5 py-3">Tỷ trọng (%)</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 5} className="text-center py-16 text-gray-400">
                      <BarChart3 className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                      <div className="text-sm">Không có dữ liệu tồn kho</div>
                    </td>
                  </tr>
                ) : filtered.map((p, idx) => {
                  const stockValue = (p.stockQty || 0) * (p.costPrice || 0);
                  const pct = parseFloat(getPct(p));
                  const status = getStockStatus(p.stockQty);
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="px-5 py-3 text-xs text-gray-400">{idx + 1}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          {p.image ? (
                            <img src={p.image} alt={p.name} className="w-9 h-9 rounded object-cover shrink-0 border border-gray-100" />
                          ) : (
                            <div className="w-9 h-9 rounded bg-gray-100 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4 text-gray-300" />
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-800 flex items-center gap-2 flex-wrap">
                              <span>{p.parentName}</span>
                              {p.variantName && (
                                <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md">
                                  {p.variantName}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-400 mt-0.5">{p.brand} · {p.type} · {p.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-500 font-mono">{p.sku}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`text-sm font-bold ${p.stockQty === 0 ? "text-red-500" : p.stockQty <= 5 ? "text-amber-600" : "text-gray-800"}`}>
                          {p.stockQty}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${status.badgeClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dotClass}`}></span>
                          {status.label}
                        </span>
                      </td>
                      {isAdmin && (
                        <>
                          <td className="px-5 py-3 text-right text-sm font-semibold text-gray-700">
                            {formatPrice(stockValue)}
                          </td>
                          <td className="px-5 py-3 text-right text-sm text-gray-600">
                            {formatPrice(p.costPrice)}
                          </td>
                          <td className="px-5 py-3">
                            {/* Progress bar tỷ trọng */}
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                                <div
                                  className="bg-blue-500 h-1.5 rounded-full transition-all"
                                  style={{ width: `${Math.min(pct, 100)}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-500 w-10 text-right">{pct}%</span>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
              {filtered.length > 0 && (
                <tfoot className="bg-gray-50 border-t border-gray-200">
                  <tr>
                    <td colSpan={3} className="px-5 py-3 text-xs font-bold text-gray-700">
                      Tổng {totalItems} phiên bản RAM
                    </td>
                    <td className="px-5 py-3 text-center text-sm font-bold text-gray-800">
                      {totalStock.toLocaleString("vi-VN")}
                    </td>
                    <td className="px-5 py-3 text-center text-xs text-gray-500"></td>
                    {isAdmin && (
                      <>
                        <td className="px-5 py-3 text-right text-sm font-bold text-blue-600">
                          {formatPrice(totalValue)}
                        </td>
                        <td className="px-5 py-3 text-right text-sm font-semibold text-gray-600">
                          {totalStock > 0 ? formatPrice(Math.round(totalValue / totalStock)) : "—"}
                        </td>
                        <td className="px-5 py-3 text-right text-xs font-bold text-gray-500">100%</td>
                      </>
                    )}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 text-xs text-gray-400 border-t border-gray-100">
            Hiển thị kết quả từ 1 - {filtered.length} trên tổng {rawItems.length} phiên bản
          </div>
        </div>
      </div>
    </div>
  );
}
