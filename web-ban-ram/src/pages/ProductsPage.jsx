import { useState, useEffect } from "react";
import {
  Plus, Search, Filter, Package, ChevronDown,
  Upload, Settings, X, Download, Eye, Edit3, Trash2,
  ArrowUpDown, CheckCircle, Boxes,
} from "lucide-react";
import * as XLSX from "xlsx";
import { formatPrice } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import { initialProducts, PRODUCT_STATUS, PRODUCT_TYPES, PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "../data/productsData";
import { getStoredInventory, saveStoredInventory, removeProductFromStore, restoreProductToStore, restoreMultipleProductsToStore, deleteVariantFromSystem, deriveRamVariantName } from "../utils/inventorySync";
import AddProductPage from "../components/product/AddProductPage";
import ImportProductsModal from "../components/product/ImportProductsModal";
import SelectFromInventoryModal from "../components/product/SelectFromInventoryModal";
import ComboProductsPage from "../components/inventory/ComboProductsPage";
import ProductVariantDetailPage from "../components/inventory/ProductVariantDetailPage";

// ——— Cột hiển thị ———
const ALL_COLUMNS = [
  { id: "name",        label: "Sản phẩm",       required: true },
  { id: "sku",         label: "Mã SP / SKU" },
  { id: "type",        label: "Loại RAM" },
  { id: "brand",       label: "Nhãn hiệu" },
  { id: "category",    label: "Danh mục" },
  { id: "warranty",    label: "Bảo hành" },
  { id: "importPrice", label: "Giá nhập" },
  { id: "stockQty",    label: "Tồn kho" },
  { id: "status",      label: "Trạng thái" },
  { id: "createdAt",   label: "Ngày tạo" },
];

const DEFAULT_VISIBLE = {
  name: true, sku: true, type: true, brand: true,
  category: true, warranty: true, importPrice: false,
  stockQty: true, status: true, createdAt: true,
};

// ——— Tabs ———
const TABS = [
  { id: "all",            label: "Tất cả sản phẩm" },
  { id: "active",         label: "Đang kinh doanh" },
  { id: "inactive",       label: "Ngừng kinh doanh" },
  { id: "draft",          label: "Nháp" },
  { id: "warehouse_only", label: "Kho chưa đăng bán" },
];

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const [view, setView] = useState("list"); // list | add | edit | detail | variant_detail
  const [products, setProducts] = useState(getStoredInventory);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedParentProduct, setSelectedParentProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [showSelectFromInventoryModal, setShowSelectFromInventoryModal] = useState(false);

  const [activeTab, setActiveTab] = useState("all");
  const [productTab, setProductTab] = useState("all_products"); // all_products | combo
  const [comboResetTrigger, setComboResetTrigger] = useState(0);
  const [comboCount, setComboCount] = useState(() => {
    try {
      const saved = localStorage.getItem("ram_combo_products");
      return saved ? JSON.parse(saved).length : 2;
    } catch {
      return 2;
    }
  });

  // Lắng nghe sự kiện đồng bộ kho từ Quản lý kho, Nhập hàng hoặc Bán hàng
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

  const saveProductsToStorage = (newProducts) => {
    setProducts(newProducts);
    saveStoredInventory(newProducts);
  };

  useEffect(() => {
    const updateCount = () => {
      try {
        const saved = localStorage.getItem("ram_combo_products");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setComboCount(parsed.length);
        }
      } catch {}
    };
    window.addEventListener("storage", updateCount);
    updateCount();
    return () => window.removeEventListener("storage", updateCount);
  }, [productTab]);

  const [searchQuery, setSearchQuery] = useState("");
  const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE);
  const [showColumnSettings, setShowColumnSettings] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [exportNotice, setExportNotice] = useState("");

  // ——— Xuất file Excel ———
  const handleExportExcel = () => {
    try {
      const dataToExport = filtered.map((p) => {
        const statusText = PRODUCT_STATUS[p.status]?.label || p.status;
        return {
          "Mã SKU": p.sku || "",
          "Barcode": p.barcode || "",
          "Tên sản phẩm": p.name || "",
          "Nhãn hiệu": p.brand || "",
          "Loại RAM": p.type || "",
          "Dung lượng": p.capacity || "",
          "Tốc độ Bus": p.bus || "",
          "Danh mục": p.category || "",
          "Thời gian bảo hành": p.warranty || "36 tháng",
          "Đơn vị tính": p.unit || "Cái",
          "Khối lượng (g)": p.weight || 0,
          "Giá bán lẻ (VNĐ)": p.salePrice || 0,
          "Giá niêm yết (VNĐ)": p.wholesalePrice || 0,
          ...(isAdmin ? { "Giá nhập (VNĐ)": p.importPrice || 0 } : {}),
          "Tồn kho": p.stockQty || 0,
          "Trạng thái": statusText,
          "Ngày tạo": p.createdAt || "",
          "Mô tả": p.description || "",
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);

      // Căn chỉnh độ rộng cột
      worksheet["!cols"] = [
        { wch: 22 }, // SKU
        { wch: 16 }, // Barcode
        { wch: 45 }, // Tên
        { wch: 14 }, // Nhãn hiệu
        { wch: 12 }, // Loại
        { wch: 12 }, // Dung lượng
        { wch: 14 }, // Bus
        { wch: 12 }, // Danh mục
        { wch: 18 }, // Thời gian bảo hành
        { wch: 12 }, // ĐVT
        { wch: 14 }, // Khối lượng
        { wch: 16 }, // Giá bán lẻ
        { wch: 16 }, // Giá niêm yết
        { wch: 16 }, // Giá nhập
        { wch: 12 }, // Tồn kho
        { wch: 18 }, // Trạng thái
        { wch: 18 }, // Ngày tạo
        { wch: 40 }, // Mô tả
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSachSanPham");

      const now = new Date();
      const timeStr = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}`;
      XLSX.writeFile(workbook, `danh_sach_san_pham_${timeStr}.xlsx`);

      setExportNotice(`Đã xuất thành công ${dataToExport.length} sản phẩm ra file Excel!`);
      setTimeout(() => setExportNotice(""), 4000);
    } catch (err) {
      console.error("Lỗi xuất file:", err);
      alert("Đã xảy ra lỗi khi xuất file Excel. Vui lòng thử lại!");
    }
  };

  // ——— Nhập file Excel ———
  const handleImportProducts = (importedList) => {
    const existingSkuMap = new Map(products.map((p) => [p.sku, p]));
    const toAdd = [];

    importedList.forEach((imp) => {
      if (existingSkuMap.has(imp.sku)) {
        // Cập nhật tồn kho và giá
        const existing = existingSkuMap.get(imp.sku);
        const newStock = Number(existing.stockQty || 0) + Number(imp.stockQty || 0);
        const updatedVariants = (existing.variants && existing.variants.length > 0)
          ? existing.variants.map((v, i) => i === 0 ? {
              ...v,
              stockQty: Number(v.stockQty || 0) + Number(imp.stockQty || 0),
              availableQty: Number(v.availableQty || 0) + Number(imp.stockQty || 0),
              salePrice: imp.salePrice || v.salePrice,
              importPrice: imp.importPrice || v.importPrice,
            } : v)
          : imp.variants;

        existingSkuMap.set(imp.sku, {
          ...existing,
          stockQty: newStock,
          salePrice: imp.salePrice || existing.salePrice,
          importPrice: imp.importPrice || existing.importPrice,
          warranty: imp.warranty || existing.warranty || "36 tháng",
          variants: updatedVariants,
          inProductsList: true,
        });
      } else {
        toAdd.push({
          ...imp,
          inProductsList: true,
        });
      }
    });

    const next = [...toAdd, ...Array.from(existingSkuMap.values())];
    saveProductsToStorage(next);

    setExportNotice(`Đã nhập thành công ${importedList.length} sản phẩm từ file Excel!`);
    setTimeout(() => setExportNotice(""), 4000);
  };

  // ——— Bộ lọc ———
  const [showFilterPopover, setShowFilterPopover] = useState(false);
  const [filterType,     setFilterType]     = useState("");
  const [filterBrand,    setFilterBrand]    = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({ type: "", brand: "", category: "" });

  const toggleColumn = (id) => {
    if (id === "name") return;
    setVisibleColumns((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ——— Lọc dữ liệu ———
  const filtered = products.filter((p) => {
    let matchTab = false;
    if (activeTab === "warehouse_only") {
      matchTab = p.inProductsList === false;
    } else {
      if (p.inProductsList === false) return false; // Chỉ hiển thị các mặt hàng trong Danh Sách Sản Phẩm / Cửa Hàng
      matchTab = activeTab === "all" || p.status === activeTab;
    }

    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.barcode && p.barcode.includes(q)) ||
      p.brand.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q);
    const matchType     = !appliedFilters.type     || p.type     === appliedFilters.type;
    const matchBrand    = !appliedFilters.brand    || p.brand    === appliedFilters.brand;
    const matchCategory = !appliedFilters.category || p.category === appliedFilters.category;
    return matchTab && matchSearch && matchType && matchBrand && matchCategory;
  });

  // ——— Save sản phẩm ———
  const handleSave = (saved) => {
    let productToSave = { ...saved, inProductsList: true };
    // Đảm bảo sản phẩm có cấu trúc variants để Quản lý kho hiển thị chính xác
    if (!productToSave.variants || productToSave.variants.length === 0) {
      const existing = products.find(p => p.id === productToSave.id);
      if (existing && existing.variants && existing.variants.length > 0) {
        productToSave.variants = existing.variants;
      } else {
        const derivedName = deriveRamVariantName(productToSave, {});
        productToSave.variants = [{
          id: `VAR-${productToSave.id}-1`,
          productId: productToSave.id,
          variantName: derivedName,
          name: `${productToSave.name} - ${derivedName}`,
          sku: productToSave.sku,
          barcode: productToSave.barcode || productToSave.sku,
          salePrice: Number(productToSave.salePrice) || 0,
          wholesalePrice: Number(productToSave.wholesalePrice) || 0,
          importPrice: Number(productToSave.importPrice) || 0,
          costPrice: Number(productToSave.costPrice) || Number(productToSave.importPrice) || 0,
          stockQty: Number(productToSave.stockQty) || 0,
          availableQty: Number(productToSave.stockQty) || 0,
          shippingQty: 0,
          inTxQty: 0,
          storageLocation: "Kệ mặc định",
          image: productToSave.image || "",
        }];
      }
    }

    let next;
    if (editingProduct) {
      next = products.map((p) => (p.id === productToSave.id ? productToSave : p));
    } else {
      next = [productToSave, ...products];
    }
    saveProductsToStorage(next);
    setEditingProduct(null);
    setView("list");
  };

  // ——— Gỡ sản phẩm khỏi Danh Sách Sản Phẩm & Cửa Hàng (Kho hàng vẫn giữ nguyên mặt hàng) ———
  const handleDelete = (id) => {
    const prod = products.find(p => p.id === id);
    const prodName = prod?.name || "sản phẩm này";
    const confirmMsg = `Bạn có chắc muốn gỡ "${prodName}" khỏi Danh Sách Sản Phẩm và Cửa Hàng không?\n\nLưu ý: Mặt hàng này vẫn được lưu trữ và quản lý số lượng tồn kho trong Quản Lý Kho.`;
    if (window.confirm(confirmMsg)) {
      const next = removeProductFromStore(id);
      setProducts(next);
    }
  };

  // ——— Đưa sản phẩm từ kho trở lại Danh Sách Sản Phẩm & Cửa Hàng ———
  const handleRestoreToStore = (id) => {
    const next = restoreProductToStore(id);
    setProducts(next);
  };

  // ——— Đưa danh sách nhiều sản phẩm từ kho lên trưng bày ———
  const handleAddProductsFromInventory = (selectedIds) => {
    const next = restoreMultipleProductsToStore(selectedIds);
    setProducts(next);
    setExportNotice(`Đã đưa thành công ${selectedIds.length} sản phẩm từ kho lên danh sách trưng bày!`);
    setTimeout(() => setExportNotice(""), 4000);
  };

  // ——— Mở chi tiết phiên bản sản phẩm (THEO ĐÚNG ẢNH MẪU USER) ———
  const handleOpenVariantDetail = (p, variantId = null) => {
    setSelectedParentProduct(p);
    const firstVarId = (p.variants && p.variants.length > 0) ? p.variants[0].id : null;
    setSelectedVariantId(variantId || firstVarId);
    setView("variant_detail");
  };

  const handleSaveVariantFromPage = (parentProductId, updatedVariant) => {
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (p.id !== parentProductId) return p;
        const currentVariants = p.variants || [];
        const nextVariants = currentVariants.map((v) =>
          v.id === updatedVariant.id ? updatedVariant : v
        );
        const totalStock = nextVariants.reduce((sum, v) => sum + (Number(v.stockQty) || 0), 0);
        const updatedParent = {
          ...p,
          variants: nextVariants,
          stockQty: nextVariants.length > 0 ? totalStock : p.stockQty,
        };
        if (selectedParentProduct && selectedParentProduct.id === parentProductId) {
          setSelectedParentProduct(updatedParent);
          setSelectedVariantId(updatedVariant.id);
        }
        return updatedParent;
      });
      saveProductsToStorage(next);
      return next;
    });
  };

  const handleDeleteVariantFromPage = (parentProductId, variantId) => {
    const next = deleteVariantFromSystem(parentProductId, variantId);
    setProducts(next);
    const updatedParent = next.find((p) => p.id === parentProductId);
    if (updatedParent && updatedParent.variants && updatedParent.variants.length > 0) {
      setSelectedParentProduct(updatedParent);
      setSelectedVariantId(updatedParent.variants[0].id);
    } else {
      setSelectedParentProduct(null);
      setSelectedVariantId(null);
      setView("list");
    }
  };

  // ——— Views ———
  if (view === "variant_detail" && selectedParentProduct) {
    return (
      <ProductVariantDetailPage
        mode="variant"
        parentProduct={selectedParentProduct}
        initialVariantId={selectedVariantId}
        onSaveVariant={handleSaveVariantFromPage}
        onDeleteVariant={handleDeleteVariantFromPage}
        onCancel={() => {
          setSelectedParentProduct(null);
          setSelectedVariantId(null);
          setView("list");
        }}
      />
    );
  }

  if (view === "add") {
    return (
      <AddProductPage
        products={products}
        onSave={handleSave}
        onCancel={() => { setView("list"); setEditingProduct(null); }}
        isEditMode={false}
      />
    );
  }

  if (view === "edit" && editingProduct) {
    return (
      <AddProductPage
        products={products}
        onSave={handleSave}
        onCancel={() => { setView("list"); setEditingProduct(null); }}
        initialProduct={editingProduct}
        isEditMode={true}
      />
    );
  }

  // ——— LIST VIEW ———
  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Danh sách sản phẩm</h1>
            {productTab === "all_products" && (
              <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-600">
                {/* Xuất file */}
                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-1.5 hover:text-blue-600 transition cursor-pointer"
                  title="Xuất danh sách sản phẩm hiện tại ra file Excel (.xlsx)"
                >
                  <Download className="w-3.5 h-3.5 text-gray-500" />
                  <span>Xuất file</span>
                </button>
                {/* Nhập file */}
                <button
                  onClick={() => setShowImportModal(true)}
                  className="flex items-center gap-1.5 hover:text-blue-600 transition cursor-pointer"
                  title="Nhập danh sách sản phẩm từ file Excel"
                >
                  <Upload className="w-3.5 h-3.5 text-gray-500" />
                  <span>Nhập file</span>
                </button>
                {/* Cột hiển thị */}
                <div className="relative">
                  <button
                    onClick={() => setShowColumnSettings(!showColumnSettings)}
                    className={`flex items-center gap-1.5 transition cursor-pointer ${showColumnSettings ? "text-blue-600 font-medium" : "hover:text-blue-600"}`}
                  >
                    <Settings className="w-3.5 h-3.5 text-gray-500" />
                    <span>Điều chỉnh cột hiển thị</span>
                  </button>
                  {showColumnSettings && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowColumnSettings(false)} />
                      <div className="absolute left-0 top-full mt-2.5 z-50 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 w-60">
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                          <span className="font-semibold text-gray-800 text-xs">Cột hiển thị</span>
                          <button
                            onClick={() => setVisibleColumns(DEFAULT_VISIBLE)}
                            className="text-[11px] text-blue-600 hover:underline cursor-pointer font-medium"
                          >
                            Mặc định
                          </button>
                        </div>
                        <div className="space-y-1.5 max-h-64 overflow-y-auto py-1">
                          {ALL_COLUMNS.map((col) => (
                            <label
                              key={col.id}
                              className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs hover:bg-gray-50 cursor-pointer select-none transition ${col.required ? "opacity-60 cursor-not-allowed" : ""}`}
                            >
                              <input
                                type="checkbox"
                                checked={!!visibleColumns[col.id]}
                                disabled={col.required}
                                onChange={() => toggleColumn(col.id)}
                                className="w-3.5 h-3.5 rounded text-blue-600 border-gray-300"
                              />
                              <span className="text-gray-700 font-medium">{col.label}</span>
                              {col.required && <span className="text-[10px] text-gray-400 ml-auto">(Cố định)</span>}
                            </label>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
          {productTab === "all_products" && (
            <button
              onClick={() => setShowSelectFromInventoryModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition cursor-pointer shadow-md shadow-blue-500/20"
              title="Lấy các mặt hàng trong kho để đưa lên trưng bày tại Cửa Hàng"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm sản phẩm</span>
            </button>
          )}
        </div>

        {/* Main Tabs: Sản phẩm đơn lẻ | Combo sản phẩm */}
        <div className="flex items-center gap-8 px-6 -mb-px border-t border-gray-100">
          <button
            onClick={() => {
              setProductTab("all_products");
              setView("list");
              setEditingProduct(null);
            }}
            className={`flex items-center gap-2 pb-3.5 pt-3 text-sm font-medium border-b-2 transition cursor-pointer ${
              productTab === "all_products"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Sản phẩm đơn lẻ</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              productTab === "all_products" ? "bg-blue-50 text-blue-600 font-semibold" : "bg-gray-100 text-gray-500"
            }`}>
              {products.length}
            </span>
          </button>

          <button
            onClick={() => {
              setProductTab("combo");
              setComboResetTrigger(prev => prev + 1);
            }}
            className={`flex items-center gap-2 pb-3.5 pt-3 text-sm font-medium border-b-2 transition cursor-pointer ${
              productTab === "combo"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Combo sản phẩm</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              productTab === "combo" ? "bg-blue-50 text-blue-600 font-semibold" : "bg-gray-100 text-gray-500"
            }`}>
              {comboCount}
            </span>
          </button>
        </div>
      </div>

      {productTab === "combo" ? (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <ComboProductsPage
            key={`combo-page-${comboResetTrigger}`}
            embedded={true}
            resetTrigger={comboResetTrigger}
          />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Thông báo xuất/nhập file thành công */}
        {exportNotice && (
          <div className="mb-4 flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg text-xs font-medium animate-in fade-in duration-200 shadow-xs">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {products.length === 0 ? (
          // ——— Empty state ———
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 text-center space-y-5">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
              <Package className="w-10 h-10 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-700">Chưa có sản phẩm nào</h2>
              <p className="text-sm text-gray-400 mt-1">Thêm sản phẩm mới để bắt đầu quản lý kho hàng.</p>
            </div>
            <button
              onClick={() => setView("add")}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer shadow-md shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              Thêm sản phẩm đầu tiên
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 overflow-x-auto">
              {TABS.map((tab) => {
                const count = tab.id === "all" ? products.length : products.filter((p) => p.status === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition cursor-pointer ${
                      activeTab === tab.id
                        ? "border-blue-600 text-blue-700"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {tab.label}
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Filter + Search */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 relative">
              {/* Bộ lọc */}
              <div className="relative">
                <button
                  onClick={() => setShowFilterPopover(!showFilterPopover)}
                  className={`flex items-center gap-1.5 text-xs border rounded-md px-3 py-1.5 transition cursor-pointer font-medium ${
                    activeFilterCount > 0
                      ? "border-blue-600 text-blue-600 bg-blue-50"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50 bg-white"
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  Lọc sản phẩm {activeFilterCount > 0 && `(${activeFilterCount})`}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                {showFilterPopover && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowFilterPopover(false)} />
                    <div className="absolute left-0 top-full mt-2.5 z-50 bg-white border border-gray-200 rounded-xl shadow-2xl p-5 w-72">
                      <div className="w-3 h-3 bg-white border-t border-l border-gray-200 rotate-45 absolute -top-1.5 left-6" />
                      <p className="text-xs text-gray-700 font-semibold mb-4">Lọc sản phẩm theo:</p>

                      <div className="space-y-3">
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Loại RAM</label>
                          <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                          >
                            <option value="">Tất cả</option>
                            {PRODUCT_TYPES.map((t) => <option key={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Nhãn hiệu</label>
                          <select
                            value={filterBrand}
                            onChange={(e) => setFilterBrand(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                          >
                            <option value="">Tất cả</option>
                            {PRODUCT_BRANDS.map((b) => <option key={b}>{b}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Danh mục</label>
                          <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                          >
                            <option value="">Tất cả</option>
                            {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-4 mt-3 border-t border-gray-100">
                        <button
                          onClick={() => {
                            setAppliedFilters({ type: filterType, brand: filterBrand, category: filterCategory });
                            setShowFilterPopover(false);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2 rounded-lg transition cursor-pointer shadow-sm"
                        >
                          Lọc
                        </button>
                        {activeFilterCount > 0 && (
                          <button
                            onClick={() => {
                              setFilterType(""); setFilterBrand(""); setFilterCategory("");
                              setAppliedFilters({ type: "", brand: "", category: "" });
                              setShowFilterPopover(false);
                            }}
                            className="text-xs text-gray-500 hover:text-red-600 cursor-pointer transition"
                          >
                            Xoá bộ lọc
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Search */}
              <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3.5 py-1.5 flex-1 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 bg-white transition">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo mã sản phẩm, tên sản phẩm, barcode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-700 placeholder:text-gray-400 bg-transparent"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter tags */}
            {activeFilterCount > 0 && (
              <div className="flex items-center gap-2 px-5 py-2 bg-gray-50/60 border-b border-gray-100 flex-wrap">
                {appliedFilters.type && (
                  <FilterTag label={`Loại RAM: ${appliedFilters.type}`} onRemove={() => { setAppliedFilters((p) => ({ ...p, type: "" })); setFilterType(""); }} />
                )}
                {appliedFilters.brand && (
                  <FilterTag label={`Nhãn hiệu: ${appliedFilters.brand}`} onRemove={() => { setAppliedFilters((p) => ({ ...p, brand: "" })); setFilterBrand(""); }} />
                )}
                {appliedFilters.category && (
                  <FilterTag label={`Danh mục: ${appliedFilters.category}`} onRemove={() => { setAppliedFilters((p) => ({ ...p, category: "" })); setFilterCategory(""); }} />
                )}
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/60">
                  <tr>
                    {ALL_COLUMNS.filter((c) => visibleColumns[c.id] && (isAdmin || c.id !== "importPrice")).map((col) => (
                      <th key={col.id} className="text-left text-xs text-gray-500 font-semibold px-5 py-3 whitespace-nowrap">
                        {col.label}
                      </th>
                    ))}
                    <th className="px-5 py-3 w-28" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={ALL_COLUMNS.filter((c) => visibleColumns[c.id]).length + 1} className="text-center py-12 text-sm text-gray-500">
                        {activeTab === "warehouse_only" ? (
                          <div className="space-y-3">
                            <p className="font-semibold text-gray-600">Không có mặt hàng nào trong kho đang ở trạng thái chưa đăng bán.</p>
                            <button
                              type="button"
                              onClick={() => setShowSelectFromInventoryModal(true)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer transition"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Lấy sản phẩm trong kho đưa lên kệ</span>
                            </button>
                          </div>
                        ) : (
                          "Không tìm thấy sản phẩm nào"
                        )}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((p) => {
                      const st = PRODUCT_STATUS[p.status] || PRODUCT_STATUS.draft;
                      const isPending = p.status === "pending_import" || (!p.stockQty && !p.importPrice && (!p.linkedPurchaseOrders || p.linkedPurchaseOrders.length === 0));
                      return (
                        <tr
                          key={p.id}
                          onClick={() => handleOpenVariantDetail(p)}
                          className="hover:bg-blue-50/40 transition group cursor-pointer"
                        >
                          {/* Tên sản phẩm cha + ảnh (Không gắn cứng một dung lượng duy nhất) */}
                          {visibleColumns.name && (
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                {p.image ? (
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                                  />
                                ) : (
                                  <div
                                    className="w-10 h-10 rounded-lg bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center shrink-0 text-slate-400 shadow-xs"
                                    title="Chưa có ảnh (chờ nhập hàng)"
                                  >
                                    <Package className="w-4 h-4 text-slate-400" />
                                    <span className="text-[7.5px] font-semibold text-slate-400 leading-none mt-0.5">Chưa ảnh</span>
                                  </div>
                                )}
                                <div>
                                  <div
                                    className="text-blue-600 font-semibold text-sm group-hover:underline leading-snug line-clamp-2 max-w-[280px]"
                                  >
                                    {p.name}
                                  </div>
                                  <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                                    {(() => {
                                      if (p.variants && p.variants.length > 1) {
                                        const caps = Array.from(new Set(p.variants.map(v => v.capacity || (v.variantName && v.variantName.match(/\d+GB/i)?.[0]) || v.variantName).filter(Boolean)));
                                        return (
                                          <span className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                                            {p.variants.length} phiên bản: {caps.join(", ")}
                                          </span>
                                        );
                                      }
                                      const cap = p.capacity || (p.variants && p.variants[0]?.capacity) || (p.name.match(/\d+\s*GB/i)?.[0]);
                                      const bus = p.bus || (p.variants && p.variants[0]?.bus) || (p.name.match(/\d{4,5}\s*MHz/i)?.[0]);
                                      if (!cap) return null;
                                      return (
                                        <span className="text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                                          {cap}{bus ? ` · ${bus}` : ""}
                                        </span>
                                      );
                                    })()}
                                  </div>
                                </div>
                              </div>
                            </td>
                          )}
                          {visibleColumns.sku && (
                            <td className="px-5 py-3.5 text-xs text-gray-500 font-mono">{p.sku}</td>
                          )}
                          {visibleColumns.type && (
                            <td className="px-5 py-3.5">
                              <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                                {p.type}
                              </span>
                            </td>
                          )}
                          {visibleColumns.brand && (
                            <td className="px-5 py-3.5 text-sm text-gray-700">{p.brand}</td>
                          )}
                          {visibleColumns.category && (
                            <td className="px-5 py-3.5 text-xs text-gray-500">{p.category}</td>
                          )}
                          {visibleColumns.warranty && (
                            <td className="px-5 py-3.5 text-xs font-medium text-gray-600">
                              {(() => {
                                const isPending = p.status === "pending_import" || (!p.stockQty && !p.importPrice && (!p.linkedPurchaseOrders || p.linkedPurchaseOrders.length === 0));
                                if (isPending || !p.warranty) {
                                  return <span className="text-gray-400 font-normal">—</span>;
                                }
                                return (
                                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full inline-block">
                                    {p.warranty}
                                  </span>
                                );
                              })()}
                            </td>
                          )}
                          {isAdmin && visibleColumns.importPrice && (
                            <td className="px-5 py-3.5 text-sm text-gray-600">
                              {formatPrice(p.importPrice)}
                            </td>
                          )}
                          {visibleColumns.stockQty && (
                            <td className="px-5 py-3.5">
                              {(() => {
                                const total = (p.variants && p.variants.length > 0)
                                  ? p.variants.reduce((s, v) => s + (Number(v.stockQty) || 0), 0)
                                  : (Number(p.stockQty) || 0);
                                const isPending = p.status === "pending_import" || (!p.stockQty && !p.importPrice && (!p.linkedPurchaseOrders || p.linkedPurchaseOrders.length === 0));
                                return (
                                  <>
                                    <span className={`text-sm font-semibold ${total > 0 ? "text-gray-800" : isPending ? "text-amber-600" : "text-red-500"}`}>
                                      {total}
                                    </span>
                                    {total === 0 && (
                                      isPending ? (
                                        <span className="ml-1.5 text-xs text-amber-600 font-medium">(Chờ nhập hàng)</span>
                                      ) : (
                                        <span className="ml-1.5 text-xs text-red-400">(Hết hàng)</span>
                                      )
                                    )}
                                  </>
                                );
                              })()}
                            </td>
                          )}
                          {visibleColumns.status && (
                            <td className="px-5 py-3.5">
                              <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${st.color}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                                {st.label}
                              </span>
                            </td>
                          )}
                          {visibleColumns.createdAt && (
                            <td className="px-5 py-3.5 text-xs text-gray-400">{p.createdAt}</td>
                          )}
                          {/* Actions */}
                          <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenVariantDetail(p);
                                }}
                                title="Xem các phiên bản sản phẩm"
                                className="p-1.5 rounded-lg hover:bg-blue-100 text-gray-400 hover:text-blue-600 transition cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {!isPending && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingProduct(p);
                                    setView("edit");
                                  }}
                                  title="Chỉnh sửa"
                                  className="p-1.5 rounded-lg hover:bg-yellow-50 text-gray-400 hover:text-yellow-600 transition cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                              )}
                              {p.inProductsList === false ? (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRestoreToStore(p.id);
                                  }}
                                  title="Đưa mặt hàng này trở lại Danh Sách Sản Phẩm & Cửa Hàng"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-semibold transition cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Đăng bán</span>
                                </button>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(p.id);
                                  }}
                                  title="Gỡ khỏi Danh Sách Sản Phẩm & Cửa Hàng (vẫn giữ trong kho)"
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 text-xs text-gray-500 border-t border-gray-100">
              {filtered.length > 0
                ? `Hiển thị kết quả từ 1 - ${filtered.length} trên tổng ${filtered.length}`
                : "Hiển thị kết quả 0 trên tổng 0"}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Detail modal (đơn giản) */}
      {view === "detail" && selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isAdmin={isAdmin}
          onClose={() => { setSelectedProduct(null); setView("list"); }}
          onEdit={() => { setEditingProduct(selectedProduct); setSelectedProduct(null); setView("edit"); }}
        />
      )}

      {/* Modal Nhập danh sách sản phẩm từ file Excel */}
      <ImportProductsModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImportProducts}
      />

      {/* Modal Lấy sản phẩm từ Kho lên trưng bày */}
      <SelectFromInventoryModal
        isOpen={showSelectFromInventoryModal}
        onClose={() => setShowSelectFromInventoryModal(false)}
        onAddProducts={handleAddProductsFromInventory}
        onAddNewProduct={(newProd) => {
          handleSave(newProd);
          setExportNotice(`Đã thêm mới thành công "${newProd.name}" và đưa lên Cửa Hàng!`);
          setTimeout(() => setExportNotice(""), 4000);
        }}
        onOpenFullAddPage={() => {
          setShowSelectFromInventoryModal(false);
          setEditingProduct(null);
          setView("add");
        }}
        allInventory={products}
      />
    </div>
  );
}

// ——— Filter tag ———
function FilterTag({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-2 bg-gray-200/90 hover:bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded transition">
      {label}
      <button onClick={onRemove} className="text-gray-400 hover:text-red-600 cursor-pointer transition">
        <X className="w-3.5 h-3.5" />
      </button>
    </span>
  );
}

// ——— Detail Modal ———
function ProductDetailModal({ product: p, isAdmin, onClose, onEdit }) {
  const st = PRODUCT_STATUS[p.status] || PRODUCT_STATUS.draft;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-gray-800 text-base">Chi tiết sản phẩm</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 text-sm border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition cursor-pointer text-gray-700"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Chỉnh sửa
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer text-gray-500">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Ảnh + Tên */}
          <div className="flex gap-4">
            {p.image ? (
              <img src={p.image} alt={p.name} className="w-24 h-24 rounded-xl object-cover border border-gray-200 shrink-0" />
            ) : (
              <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                <Package className="w-10 h-10 text-gray-300" />
              </div>
            )}
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-800 leading-snug">{p.name}</h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${st.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
                <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                  {p.type}
                </span>
                <span className="text-xs text-gray-400">{p.brand}</span>
              </div>
              {p.description && <p className="text-sm text-gray-500 mt-2">{p.description}</p>}
            </div>
          </div>

          {/* Thông tin chi tiết */}
          <div className="grid grid-cols-2 gap-4">
            <InfoRow label="Mã SP / SKU"   value={p.sku} mono />
            <InfoRow label="Barcode"        value={p.barcode || "—"} />
            <InfoRow label="Dung lượng"     value={p.capacity} />
            <InfoRow label="Tốc độ Bus"     value={p.bus} />
            <InfoRow label="Danh mục"       value={p.category} />
            <InfoRow label="Bảo hành"       value={p.warranty || (p.variants && p.variants[0]?.warranty) || "36 tháng"} />
            <InfoRow label="Đơn vị tính"    value={p.unit || (p.variants && p.variants[0]?.unit) || "—"} />
          </div>

          {/* Giá */}
          <div className={`bg-gray-50 rounded-xl p-4 grid ${isAdmin ? "grid-cols-4" : "grid-cols-3"} gap-3`}>
            <div className="text-center">
              <div className="text-xs text-gray-400 mb-1">Giá bán lẻ</div>
              <div className="text-base font-bold text-blue-600">{formatPrice(p.salePrice)}</div>
            </div>
            <div className="text-center border-l border-gray-200">
              <div className="text-xs text-gray-400 mb-1">Giá niêm yết</div>
              <div className="text-sm font-semibold text-gray-500">
                {p.wholesalePrice ? formatPrice(p.wholesalePrice) : "—"}
              </div>
            </div>
            {isAdmin && (
              <div className="text-center border-l border-gray-200">
                <div className="text-xs text-gray-400 mb-1">Giá nhập</div>
                <div className="text-sm font-semibold text-gray-700">{formatPrice(p.importPrice)}</div>
              </div>
            )}
            <div className="text-center border-l border-gray-200">
              <div className="text-xs text-gray-400 mb-1">Tồn kho</div>
              <div className={`text-base font-bold ${p.stockQty > 0 ? "text-green-600" : "text-red-500"}`}>
                {p.stockQty} {p.unit || (p.variants && p.variants[0]?.unit) || ""}
              </div>
            </div>
          </div>

          {/* Tags */}
          {p.tags?.length > 0 && (
            <div>
              <div className="text-xs font-medium text-gray-500 mb-2">Tags</div>
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Meta */}
          <div className="text-xs text-gray-400 flex gap-6 pt-2 border-t border-gray-100">
            <span>Ngày tạo: <span className="text-gray-600">{p.createdAt}</span></span>
            <span>Người tạo: <span className="text-gray-600">{p.createdBy}</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div>
      <div className="text-xs text-gray-400 mb-0.5">{label}</div>
      <div className={`text-sm text-gray-800 font-medium ${mono ? "font-mono" : ""}`}>{value || "—"}</div>
    </div>
  );
}
