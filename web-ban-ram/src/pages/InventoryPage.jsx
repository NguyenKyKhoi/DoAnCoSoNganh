import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package, Search, ChevronDown, Settings, HelpCircle,
  Filter, Check, ArrowLeft, Eye, X, Layers, ClipboardCheck
} from "lucide-react";
import { initialProducts, PRODUCT_TYPES, PRODUCT_CATEGORIES, PRODUCT_BRANDS, PRODUCT_STATUS } from "../data/productsData";
import { formatPrice } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import { getStoredInventory, saveStoredInventory, deleteVariantFromSystem, deriveRamVariantName, getDaysInStock } from "../utils/inventorySync";
import ProductVariantDetailPage from "../components/inventory/ProductVariantDetailPage";
import InventoryHelpModal from "../components/inventory/InventoryHelpModal";

// ——— Cột hiển thị ———
const ALL_COLUMNS = [
  { id: "product",       label: "Sản phẩm",        required: true },
  { id: "sku",           label: "Mã SKU" },
  { id: "type",          label: "Loại sản phẩm" },
  { id: "importPrice",   label: "Giá nhập" },
  { id: "availableQty",  label: "Có thể bán" },
  { id: "stockQty",      label: "Tồn kho" },
  { id: "shippingQty",   label: "Hàng đang giao" },
  { id: "inTxQty",       label: "Đang giao dịch" },
  { id: "importDate",    label: "Ngày nhập" },
  { id: "daysInStock",   label: "Lưu kho" },
  { id: "status",        label: "Trạng thái" },
];

const DEFAULT_VISIBLE = {
  product: true,
  sku: true,
  type: true,
  importPrice: true,
  availableQty: true,
  stockQty: true,
  shippingQty: true,
  inTxQty: true,
  importDate: true,
  daysInStock: true,
  status: true,
};

const getTodayDateStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function InventoryPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  // Đọc danh sách tồn kho từ hệ thống đồng bộ chuẩn hóa
  const [products, setProducts] = useState(getStoredInventory);

  // Lắng nghe sự kiện đồng bộ kho, danh sách sản phẩm, combo
  useEffect(() => {
    const handleUpdate = () => {
      setProducts(getStoredInventory());
    };
    window.addEventListener("inventory_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("inventory_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Phiên bản sản phẩm đang chọn để xem chi tiết: { parentProduct, variantId }
  const [selectedVariant, setSelectedVariant] = useState(null);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterStockStatus, setFilterStockStatus] = useState(""); // all | in_stock | out_stock | low_stock
  const [appliedFilters, setAppliedFilters] = useState({ type: "", brand: "", category: "", stockStatus: "" });
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Column settings
  const [showColSettings, setShowColSettings] = useState(false);
  const [visibleCols, setVisibleCols] = useState(DEFAULT_VISIBLE);

  // Refs for click outside
  const filterRef = useRef(null);
  const colSettingsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilter(false);
      }
      if (colSettingsRef.current && !colSettingsRef.current.contains(e.target)) {
        setShowColSettings(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  // Xem danh sách các sản phẩm đã chọn (theo yêu cầu và Ảnh 1)
  const [viewingSelectedMode, setViewingSelectedMode] = useState(false);

  // Checkbox selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Xử lý lưu phiên bản
  const handleSaveVariant = (parentProductId, updatedVariant) => {
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (p.id !== parentProductId) return p;
        const currentVariants = p.variants || [];
        const nextVariants = currentVariants.map((v) =>
          v.id === updatedVariant.id ? updatedVariant : v
        );
        const newTotalStock = nextVariants.reduce((sum, v) => sum + (Number(v.stockQty) || 0), 0);
        const updatedParent = {
          ...p,
          unit: updatedVariant.unit !== undefined ? updatedVariant.unit : p.unit,
          weight: updatedVariant.weight !== undefined ? updatedVariant.weight : p.weight,
          barcode: updatedVariant.barcode !== undefined ? updatedVariant.barcode : p.barcode,
          warranty: updatedVariant.warranty !== undefined ? updatedVariant.warranty : p.warranty,
          price: updatedVariant.salePrice !== undefined ? updatedVariant.salePrice : p.price,
          salePrice: updatedVariant.salePrice !== undefined ? updatedVariant.salePrice : p.salePrice,
          wholesalePrice: updatedVariant.wholesalePrice !== undefined ? updatedVariant.wholesalePrice : p.wholesalePrice,
          importPrice: updatedVariant.importPrice !== undefined ? updatedVariant.importPrice : p.importPrice,
          variants: nextVariants,
          stockQty: nextVariants.length > 0 ? newTotalStock : p.stockQty,
        };

        if (selectedVariant && selectedVariant.parentProduct.id === parentProductId) {
          setSelectedVariant({
            parentProduct: updatedParent,
            variantId: updatedVariant.id,
          });
        }
        return updatedParent;
      });
      saveStoredInventory(next);
      return next;
    });
  };

  // XỬ LÝ XOÁ PHIÊN BẢN: Đồng bộ với danh sách sản phẩm và combo
  const handleDeleteVariant = (parentProductId, variantId) => {
    const next = deleteVariantFromSystem(parentProductId, variantId);
    setProducts(next);

    if (selectedVariant && selectedVariant.parentProduct.id === parentProductId) {
      const updatedParent = next.find((p) => p.id === parentProductId);
      if (updatedParent && updatedParent.variants && updatedParent.variants.length > 0) {
        setSelectedVariant({
          parentProduct: updatedParent,
          variantId: updatedParent.variants[0].id,
        });
      } else {
        setSelectedVariant(null);
      }
    }
  };



  // Áp dụng bộ lọc
  const handleApplyFilter = () => {
    setAppliedFilters({
      type: filterType,
      brand: filterBrand,
      category: filterCat,
      stockStatus: filterStockStatus,
    });
    setShowFilter(false);
  };

  const handleResetFilter = () => {
    setFilterType("");
    setFilterBrand("");
    setFilterCat("");
    setFilterStockStatus("");
    setAppliedFilters({ type: "", brand: "", category: "", stockStatus: "" });
    setShowFilter(false);
  };

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  const toggleColumn = (id) => {
    if (id === "product") return;
    setVisibleCols(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdateImportDate = (parentProductId, variantId, newDate) => {
    const days = getDaysInStock({ importDate: newDate });
    const next = products.map((p) => {
      if (p.id !== parentProductId) return p;
      const updatedVariants = (p.variants || []).map((v) =>
        v.id === variantId ? { ...v, importDate: newDate, daysInStock: days } : v
      );
      return {
        ...p,
        importDate: newDate,
        daysInStock: days,
        variants: updatedVariants,
      };
    });
    setProducts(next);
    saveStoredInventory(next);
  };

  // Tạo danh sách từng dòng phiên bản (Chuẩn theo giao diện Sapo POS)
  const variantRows = [];
  products.forEach(p => {
    if (p.variants && p.variants.length > 0) {
      p.variants.forEach(v => {
        variantRows.push({
          rowId: `${p.id}_${v.id}`,
          variantId: v.id,
          parentProductId: p.id,
          parentProduct: p,
          parentName: p.name,
          variantName: deriveRamVariantName(p, v),
          sku: v.sku || p.sku,
          type: p.type,
          brand: p.brand,
          category: p.category,
          unit: v.unit || p.unit || "Cái",
          importPrice: v.importPrice ?? p.importPrice,
          availableQty: v.availableQty ?? v.stockQty ?? 0,
          stockQty: v.stockQty ?? 0,
          shippingQty: v.shippingQty ?? 0,
          inTxQty: v.inTxQty ?? 0,
          importDate: v.importDate || p.importDate || getTodayDateStr(),
          daysInStock: getDaysInStock(v.importDate ? v : p),
          status: p.status,
          image: v.image || p.image,
        });
      });
    } else {
      const vName = deriveRamVariantName(p);
      variantRows.push({
        rowId: p.id,
        variantId: p.id,
        parentProductId: p.id,
        parentProduct: p,
        parentName: p.name,
        variantName: vName,
        sku: p.sku,
        type: p.type,
        brand: p.brand,
        category: p.category,
        unit: p.unit || "Cái",
        importPrice: p.importPrice,
        availableQty: p.availableQty ?? p.stockQty ?? 0,
        stockQty: p.stockQty ?? 0,
        shippingQty: p.shippingQty ?? 0,
        inTxQty: p.inTxQty ?? 0,
        status: p.status,
        image: p.image,
      });
    }
  });

  // Filtered variant rows
  const filteredVariantRows = variantRows.filter(row => {
    const q = search.toLowerCase().trim();
    const matchSearch =
      !q ||
      row.parentName.toLowerCase().includes(q) ||
      row.variantName.toLowerCase().includes(q) ||
      row.sku.toLowerCase().includes(q) ||
      (row.brand && row.brand.toLowerCase().includes(q));

    const matchType = !appliedFilters.type || row.type === appliedFilters.type;
    const matchBrand = !appliedFilters.brand || row.brand === appliedFilters.brand;
    const matchCat = !appliedFilters.category || row.category === appliedFilters.category;

    let matchStock = true;
    if (appliedFilters.stockStatus === "in_stock")  matchStock = (row.stockQty || 0) > 5;
    if (appliedFilters.stockStatus === "low_stock") matchStock = (row.stockQty || 0) > 0 && (row.stockQty || 0) <= 5;
    if (appliedFilters.stockStatus === "out_stock") matchStock = (row.stockQty || 0) <= 0;

    return matchSearch && matchType && matchBrand && matchCat && matchStock;
  });

  // Đếm số lượng phiên bản theo từng Loại sản phẩm
  const typeCounts = {
    all: variantRows.length,
    ...PRODUCT_TYPES.reduce((acc, t) => {
      acc[t] = variantRows.filter(r => r.type === t).length;
      return acc;
    }, {}),
  };

  // Select all logic
  const isAllSelected = filteredVariantRows.length > 0 && selectedIds.length === filteredVariantRows.length;
  const toggleSelectAll = () => {
    if (isAllSelected) setSelectedIds([]);
    else setSelectedIds(filteredVariantRows.map(r => r.rowId));
  };

  const toggleSelectOne = (rowId) => {
    setSelectedIds(prev => prev.includes(rowId) ? prev.filter(x => x !== rowId) : [...prev, rowId]);
  };

  // Chuyển sang phần Phiếu kiểm hàng với các sản phẩm đã được tích chọn
  const handleGoToStockCheck = () => {
    if (selectedIds.length === 0) {
      navigate("/admin/kho/kiem-hang");
      return;
    }
    const selectedRows = variantRows.filter(r => selectedIds.includes(r.rowId));
    sessionStorage.setItem("stock_check_preselected", JSON.stringify(selectedRows));
    navigate("/admin/kho/kiem-hang");
  };

  // Xem chi tiết các sản phẩm đã được tích chọn
  const handleViewSelectedProducts = () => {
    if (selectedIds.length === 0) {
      alert("Vui lòng tích chọn ít nhất 1 sản phẩm để xem chi tiết!");
      return;
    }
    setViewingSelectedMode(true);
  };

  const handleTabClick = (tab) => {
    // Luôn thoát khỏi chế độ xem chi tiết sản phẩm / phiên bản
    setSelectedVariant(null);
    setViewingSelectedMode(false);
    setSearch("");
    setAppliedFilters({ type: "", brand: "", category: "", stockStatus: "" });
    setFilterType("");
    setFilterBrand("");
    setFilterCat("");
    setFilterStockStatus("");
  };

  // Lưu sản phẩm khi sửa từ chế độ xem nhiều sản phẩm
  const handleSaveSelectedProductInDetail = (updatedItem) => {
    setProducts(prev => {
      const next = prev.map(p => {
        if (p.variants && p.variants.length > 0) {
          const vIdx = p.variants.findIndex(v => v.id === updatedItem.variantId || v.id === updatedItem.id);
          if (vIdx !== -1) {
            const nextVars = [...p.variants];
            nextVars[vIdx] = { ...nextVars[vIdx], ...updatedItem };
            const totalStock = nextVars.reduce((s, v) => s + (Number(v.stockQty) || 0), 0);
            return {
              ...p,
              unit: updatedItem.unit !== undefined ? updatedItem.unit : p.unit,
              weight: updatedItem.weight !== undefined ? updatedItem.weight : p.weight,
              barcode: updatedItem.barcode !== undefined ? updatedItem.barcode : p.barcode,
              warranty: updatedItem.warranty !== undefined ? updatedItem.warranty : p.warranty,
              price: updatedItem.salePrice !== undefined ? updatedItem.salePrice : p.price,
              salePrice: updatedItem.salePrice !== undefined ? updatedItem.salePrice : p.salePrice,
              wholesalePrice: updatedItem.wholesalePrice !== undefined ? updatedItem.wholesalePrice : p.wholesalePrice,
              importPrice: updatedItem.importPrice !== undefined ? updatedItem.importPrice : p.importPrice,
              variants: nextVars,
              stockQty: totalStock,
            };
          }
        }
        if (p.id === updatedItem.parentProductId || p.id === updatedItem.id) {
          return { ...p, ...updatedItem };
        }
        return p;
      });
      saveStoredInventory(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ===== HEADER Sapo (Chuẩn Pixel-Perfect) ===== */}
      <div className="bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 pt-5 pb-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Quản lý kho</h1>

              {/* Điều chỉnh cột hiển thị */}
              <div ref={colSettingsRef} className="relative mt-1">
                <button
                  onClick={() => setShowColSettings(v => !v)}
                  className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 transition cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-gray-400" />
                  <span>Điều chỉnh cột hiển thị</span>
                </button>

                {/* Popover Điều chỉnh cột */}
                {showColSettings && (
                  <div className="absolute left-0 top-full mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-3 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                      <span className="text-xs font-bold text-gray-700">Cột hiển thị</span>
                      <button
                        onClick={() => setShowColSettings(false)}
                        className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs">
                      {ALL_COLUMNS.map(col => (
                        <label
                          key={col.id}
                          className={`flex items-center gap-2 p-1.5 rounded hover:bg-gray-50 cursor-pointer ${col.required ? "opacity-60 cursor-not-allowed" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={visibleCols[col.id]}
                            disabled={col.required}
                            onChange={() => toggleColumn(col.id)}
                            className="rounded text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-gray-700">{col.label}</span>
                          {col.required && <span className="text-[10px] text-gray-400 ml-auto">(bắt buộc)</span>}
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleGoToStockCheck}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
                title="Tạo phiếu kiểm hàng cho các sản phẩm đã chọn"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Kiểm hàng</span>
              </button>

              <button
                type="button"
                onClick={handleViewSelectedProducts}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
                title="Xem chi tiết các sản phẩm đã chọn"
              >
                <Eye className="w-4 h-4" />
                <span>Xem sản phẩm</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                className="flex items-center gap-1.5 border border-gray-300 hover:bg-gray-50 text-gray-600 text-sm font-medium px-3.5 py-2 rounded-lg transition cursor-pointer"
                title="Trung tâm trợ giúp Quản lý kho"
              >
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <span>Trợ giúp</span>
              </button>
            </div>
          </div>

          {/* Tabs: Toàn bộ phiên bản */}
          <div className="flex items-center gap-8 -mb-px pt-2">
            <button
              onClick={() => handleTabClick("all")}
              className={`flex items-center gap-2 pb-3.5 text-sm font-medium border-b-2 transition cursor-pointer ${
                !selectedVariant && !viewingSelectedMode
                  ? "border-blue-600 text-blue-600 font-bold"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Toàn bộ phiên bản</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                !selectedVariant && !viewingSelectedMode ? "bg-blue-50 text-blue-600 font-semibold" : "bg-gray-100 text-gray-500"
              }`}>
                {variantRows.length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ===== BODY CONTENT ===== */}
      {selectedVariant ? (
        <ProductVariantDetailPage
          mode="variant"
          parentProduct={selectedVariant.parentProduct}
          initialVariantId={selectedVariant.variantId}
          onSaveVariant={handleSaveVariant}
          onDeleteVariant={handleDeleteVariant}
          onCancel={() => setSelectedVariant(null)}
        />
      ) : viewingSelectedMode ? (
        <ProductVariantDetailPage
          mode="selected_products"
          selectedProducts={variantRows.filter(r => selectedIds.includes(r.rowId))}
          onSaveProduct={handleSaveSelectedProductInDetail}
          onCancel={() => setViewingSelectedMode(false)}
        />
      ) : (
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            {/* Toolbar */}
            <div className="px-5 py-3 border-b border-gray-200 flex flex-wrap items-center gap-3 rounded-t-xl bg-white">
              {/* Lọc phiên bản ▾ */}
              <div ref={filterRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowFilter(v => !v)}
                  className={`flex items-center gap-2 border text-sm font-medium px-3.5 py-2 rounded-lg transition cursor-pointer ${
                    activeFilterCount > 0
                      ? "border-blue-500 text-blue-600 bg-blue-50"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Filter className="w-4 h-4" />
                  <span>Lọc phiên bản</span>
                  {activeFilterCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                {/* Dropdown Bộ lọc */}
                {showFilter && (
                  <div className="absolute left-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150 max-h-[85vh] overflow-y-auto">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Bộ lọc phiên bản</span>
                      <button
                        onClick={() => setShowFilter(false)}
                        className="text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Loại sản phẩm */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-blue-600" />
                        <span>Loại sản phẩm</span>
                      </label>
                      <select
                        value={filterType}
                        onChange={e => setFilterType(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">Tất cả loại sản phẩm ({variantRows.length})</option>
                        {PRODUCT_TYPES.map(t => (
                          <option key={t} value={t}>
                            RAM {t} ({typeCounts[t] || 0} phiên bản)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Hãng */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Thương hiệu</label>
                      <select
                        value={filterBrand}
                        onChange={e => setFilterBrand(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">Tất cả thương hiệu</option>
                        {PRODUCT_BRANDS.map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    {/* Danh mục */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Danh mục</label>
                      <select
                        value={filterCat}
                        onChange={e => setFilterCat(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">Tất cả danh mục</option>
                        {PRODUCT_CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    {/* Trạng thái tồn kho */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Trạng thái tồn kho</label>
                      <select
                        value={filterStockStatus}
                        onChange={e => setFilterStockStatus(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">Tất cả</option>
                        <option value="in_stock">Còn hàng (&gt; 5 cái)</option>
                        <option value="low_stock">Sắp hết hàng (1 - 5 cái)</option>
                        <option value="out_stock">Hết hàng (0 cái)</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={handleResetFilter}
                        className="text-xs text-gray-500 hover:text-red-600 cursor-pointer"
                      >
                        Xóa bộ lọc
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyFilter}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition cursor-pointer"
                      >
                        Lọc
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Ô tìm kiếm */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Tìm kiếm phiên bản sản phẩm..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Thanh hiển thị các tag đang lọc (nếu có) */}
            {activeFilterCount > 0 && (
              <div className="px-5 py-2 bg-blue-50/50 border-b border-gray-100 flex items-center gap-2 flex-wrap text-xs">
                <span className="text-gray-500 font-medium">Đang lọc:</span>
                {appliedFilters.type && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                    Loại SP: RAM {appliedFilters.type}
                    <button
                      onClick={() => {
                        setAppliedFilters(prev => ({ ...prev, type: "" }));
                        setFilterType("");
                      }}
                      className="hover:text-blue-900 cursor-pointer ml-0.5"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {appliedFilters.brand && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                    Hãng: {appliedFilters.brand}
                    <button
                      onClick={() => {
                        setAppliedFilters(prev => ({ ...prev, brand: "" }));
                        setFilterBrand("");
                      }}
                      className="hover:text-blue-900 cursor-pointer ml-0.5"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {appliedFilters.category && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                    Danh mục: {appliedFilters.category}
                    <button
                      onClick={() => {
                        setAppliedFilters(prev => ({ ...prev, category: "" }));
                        setFilterCat("");
                      }}
                      className="hover:text-blue-900 cursor-pointer ml-0.5"
                    >
                      ✕
                    </button>
                  </span>
                )}
                {appliedFilters.stockStatus && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 text-blue-700 font-medium">
                    Tồn kho: {
                      appliedFilters.stockStatus === "in_stock" ? "Còn hàng (> 5)" :
                      appliedFilters.stockStatus === "low_stock" ? "Sắp hết hàng (1 - 5)" : "Hết hàng (0)"
                    }
                    <button
                      onClick={() => {
                        setAppliedFilters(prev => ({ ...prev, stockStatus: "" }));
                        setFilterStockStatus("");
                      }}
                      className="hover:text-blue-900 cursor-pointer ml-0.5"
                    >
                      ✕
                    </button>
                  </span>
                )}
                <button
                  onClick={handleResetFilter}
                  className="text-xs text-blue-600 hover:text-blue-800 underline ml-2 cursor-pointer"
                >
                  Xóa tất cả bộ lọc
                </button>
              </div>
            )}

            {/* Bảng dữ liệu theo ảnh Sapo */}
            <div className="overflow-x-auto min-h-[380px]">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {/* Checkbox column */}
                      <th className="px-4 py-3 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={isAllSelected}
                          onChange={toggleSelectAll}
                          className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </th>

                      {visibleCols.product && (
                        <th className="text-left text-xs text-gray-600 font-semibold px-4 py-3 min-w-[280px]">
                          Sản phẩm
                        </th>
                      )}
                      {visibleCols.sku && (
                        <th className="text-left text-xs text-gray-600 font-semibold px-4 py-3 min-w-[140px]">
                          Mã SKU
                        </th>
                      )}
                      {visibleCols.type && (
                        <th className="text-left text-xs text-gray-600 font-semibold px-4 py-3 min-w-[120px]">
                          Loại sản phẩm
                        </th>
                      )}
                      {isAdmin && visibleCols.importPrice && (
                        <th className="text-right text-xs text-gray-600 font-semibold px-4 py-3 min-w-[110px]">
                          Giá nhập
                        </th>
                      )}
                      {visibleCols.availableQty && (
                        <th className="text-right text-xs text-gray-600 font-semibold px-4 py-3 min-w-[100px]">
                          Có thể bán
                        </th>
                      )}
                      {visibleCols.stockQty && (
                        <th className="text-right text-xs text-gray-600 font-semibold px-4 py-3 min-w-[90px]">
                          Tồn kho
                        </th>
                      )}
                      {visibleCols.shippingQty && (
                        <th className="text-right text-xs text-gray-600 font-semibold px-4 py-3 min-w-[110px]">
                          Hàng đang giao
                        </th>
                      )}
                      {visibleCols.inTxQty && (
                        <th className="text-right text-xs text-gray-600 font-semibold px-4 py-3 min-w-[110px]">
                          Đang giao dịch
                        </th>
                      )}
                      {visibleCols.importDate && (
                        <th className="text-center text-xs text-gray-600 font-semibold px-4 py-3 min-w-[140px]">
                          Ngày nhập
                        </th>
                      )}
                      {visibleCols.daysInStock && (
                        <th className="text-center text-xs text-gray-600 font-semibold px-4 py-3 min-w-[110px]">
                          Lưu kho
                        </th>
                      )}
                      {visibleCols.status && (
                        <th className="text-left text-xs text-gray-600 font-semibold px-4 py-3 min-w-[120px]">
                          Trạng thái
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredVariantRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center py-16 text-gray-400">
                          <Package className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                          Không tìm thấy phiên bản sản phẩm nào
                        </td>
                      </tr>
                    ) : (
                      filteredVariantRows.map(row => {
                        const isSelected = selectedIds.includes(row.rowId);
                        const isOutOfStock = (row.stockQty || 0) <= 0;
                        const isLowStock = (row.stockQty || 0) > 0 && (row.stockQty || 0) <= 5;
                        const st = PRODUCT_STATUS[row.status] || PRODUCT_STATUS.active;

                        return (
                          <tr
                            key={row.rowId}
                            onClick={() => {
                              setSelectedVariant({
                                parentProduct: row.parentProduct,
                                variantId: row.variantId,
                              });
                            }}
                            title="Bấm vào để xem và chỉnh sửa chi tiết phiên bản sản phẩm"
                            className={`hover:bg-blue-50/50 transition cursor-pointer group ${isSelected ? "bg-blue-50/30" : ""}`}
                          >
                            {/* Checkbox */}
                            <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectOne(row.rowId)}
                                className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                            </td>

                            {/* Sản phẩm (Chuẩn Sapo: Dòng trên tên cha, dòng dưới tên phiên bản) */}
                            {visibleCols.product && (
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  {row.image ? (
                                    <img
                                      src={row.image}
                                      alt={row.parentName}
                                      className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center shrink-0 text-slate-400 shadow-xs" title="Chưa có ảnh (chờ nhập hàng)">
                                      <Package className="w-4 h-4 text-slate-400" />
                                      <span className="text-[7.5px] font-semibold text-slate-400 leading-none mt-0.5">Chưa ảnh</span>
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="font-semibold text-gray-800 text-xs leading-snug truncate group-hover:text-blue-600 transition">
                                      {row.parentName}
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <span className="text-xs text-gray-500 truncate">
                                        {row.variantName}
                                      </span>
                                      {row.parentProduct.inProductsList === false && (
                                        <span className="shrink-0 text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded font-medium">
                                          Kho lưu trữ (Chưa đăng bán)
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            )}

                            {/* Mã SKU */}
                            {visibleCols.sku && (
                              <td className="px-4 py-3 text-xs text-gray-600 font-mono">
                                {row.sku}
                              </td>
                            )}

                            {/* Loại sản phẩm */}
                            {visibleCols.type && (
                              <td className="px-4 py-3">
                                <span className="inline-flex text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                                  {row.type} · {row.category}
                                </span>
                              </td>
                            )}

                            {/* Giá nhập */}
                            {isAdmin && visibleCols.importPrice && (
                              <td className="px-4 py-3 text-right text-sm text-gray-600">
                                {formatPrice(row.importPrice)}
                              </td>
                            )}

                            {/* Có thể bán */}
                            {visibleCols.availableQty && (
                              <td className="px-4 py-3 text-right text-sm font-semibold text-gray-800">
                                {row.availableQty}
                              </td>
                            )}

                            {/* Tồn kho */}
                            {visibleCols.stockQty && (
                              <td className="px-4 py-3 text-right">
                                <span
                                  className={`text-sm font-bold ${
                                    isOutOfStock
                                      ? "text-red-500"
                                      : isLowStock
                                      ? "text-amber-600"
                                      : "text-gray-800"
                                  }`}
                                >
                                  {row.stockQty}
                                </span>
                                <span className="text-xs text-gray-400 ml-1">{row.unit}</span>
                              </td>
                            )}

                            {/* Hàng đang giao */}
                            {visibleCols.shippingQty && (
                              <td className="px-4 py-3 text-right text-sm text-gray-500">
                                {row.shippingQty}
                              </td>
                            )}

                            {/* Đang giao dịch */}
                            {visibleCols.inTxQty && (
                              <td className="px-4 py-3 text-right text-sm text-gray-500">
                                {row.inTxQty}
                              </td>
                            )}

                            {/* Ngày nhập */}
                            {visibleCols.importDate && (
                              <td
                                className="px-4 py-3 text-center"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="date"
                                  value={row.importDate}
                                  onChange={(e) =>
                                    handleUpdateImportDate(row.parentProductId, row.variantId, e.target.value)
                                  }
                                  className="border border-gray-300 rounded px-2 py-1 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                              </td>
                            )}

                            {/* Lưu kho */}
                            {visibleCols.daysInStock && (
                              <td className="px-4 py-3 text-center">
                                <span
                                  className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${
                                    row.daysInStock > 150
                                      ? "bg-red-50 text-red-600 border border-red-200"
                                      : row.daysInStock > 90
                                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {row.daysInStock} ngày
                                </span>
                              </td>
                            )}

                            {/* Trạng thái */}
                            {visibleCols.status && (
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${st.color}`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                                  {st.label}
                                </span>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            {/* Footer đếm kết quả */}
            <div className="px-5 py-3 text-xs text-gray-500 border-t border-gray-200 flex items-center justify-between rounded-b-xl bg-white">
              <span>
                {filteredVariantRows.length > 0
                  ? `Hiển thị 1 - ${filteredVariantRows.length} trên tổng ${variantRows.length} phiên bản`
                  : "Không có kết quả"}
              </span>
              {selectedIds.length > 0 && (
                <span className="text-blue-600 font-semibold">
                  Đã chọn {selectedIds.length} phiên bản
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Trung Tâm Trợ Giúp */}
      <InventoryHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
