import { useState, useMemo } from "react";
import {
  X, Search, Package, Check, Plus, Store, CheckSquare, Square,
  CheckCircle2, Sparkles, AlertCircle, Image as ImageIcon, ArrowRight
} from "lucide-react";
import { formatDateTime } from "../../utils/formatCurrency";
import { generateSKUOnDemand, generateEAN13Barcode } from "./AddProductPage";
import { PRODUCT_TYPES, PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "../../data/productsData";

const COMMON_CAPACITIES = ["8GB", "16GB", "16GB (2x8GB)", "32GB", "32GB (2x16GB)", "64GB", "64GB (2x32GB)"];
const COMMON_BUSES = ["2666MHz", "3200MHz", "3600MHz", "4800MHz", "5200MHz", "5600MHz", "6000MHz", "6400MHz", "7200MHz"];

export default function SelectFromInventoryModal({
  isOpen,
  onClose,
  onAddProducts,
  onAddNewProduct,
  allInventory = [],
}) {
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState("unlisted"); // "unlisted" | "all" | "listed" | "new_product"
  const [filterBrand, setFilterBrand] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // ——— Form Khai báo thông số mặt hàng RAM mới ———
  const [formData, setFormData] = useState({
    name: "T-Force Delta RGB",
    brand: "TeamGroup",
    type: "DDR4",
    category: "PC",
    capacity: "16GB (2x8GB)",
    bus: "3200MHz",
  });

  const [errors, setErrors] = useState({});

  // Danh sách các thương hiệu có trong kho
  const brands = useMemo(() => {
    const set = new Set(allInventory.map((p) => p.brand).filter(Boolean));
    return Array.from(set);
  }, [allInventory]);

  // Phân loại số lượng
  const counts = useMemo(() => {
    const unlisted = allInventory.filter((p) => p.inProductsList === false).length;
    const listed = allInventory.filter((p) => p.inProductsList !== false).length;
    return {
      all: allInventory.length,
      unlisted,
      listed,
    };
  }, [allInventory]);

  // Tên hiển thị đầy đủ được tự động tạo từ 6 thông số
  const fullProductName = useMemo(() => {
    let base = (formData.name || "").trim();
    if (!base) base = "RAM";
    // Nếu chưa có tiền tố RAM
    if (!base.toLowerCase().startsWith("ram")) {
      base = `RAM ${formData.brand} ${base}`;
    } else if (!base.toLowerCase().includes(formData.brand.toLowerCase())) {
      base = base.replace(/^RAM\s*/i, `RAM ${formData.brand} `);
    }
    // Ghép thêm dung lượng, chuẩn ram và bus nếu chưa có
    if (!base.includes(formData.capacity)) {
      base += ` ${formData.capacity}`;
    }
    if (!base.includes(formData.type)) {
      base += ` ${formData.type}`;
    }
    if (!base.includes(formData.bus)) {
      base += ` ${formData.bus}`;
    }
    return base.replace(/\s+/g, " ").trim();
  }, [formData]);

  // SKU dự kiến tự sinh
  const previewSku = useMemo(() => {
    return generateSKUOnDemand(fullProductName, allInventory);
  }, [fullProductName, allInventory]);

  // Lọc sản phẩm theo tìm kiếm, tab và thương hiệu
  const filteredProducts = useMemo(() => {
    if (filterTab === "new_product") return [];

    return allInventory.filter((p) => {
      if (filterTab === "unlisted" && p.inProductsList !== false) return false;
      if (filterTab === "listed" && p.inProductsList === false) return false;

      if (filterBrand && p.brand !== filterBrand) return false;

      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchName = (p.name || "").toLowerCase().includes(q);
        const matchSku = (p.sku || "").toLowerCase().includes(q);
        const matchBrand = (p.brand || "").toLowerCase().includes(q);
        const matchType = (p.type || "").toLowerCase().includes(q);
        return matchName || matchSku || matchBrand || matchType;
      }

      return true;
    });
  }, [allInventory, filterTab, filterBrand, search]);

  if (!isOpen) return null;

  // Toggle chọn 1 sản phẩm
  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Chọn tất cả sản phẩm đang lọc
  const selectableProducts = filteredProducts.filter((p) => p.inProductsList === false);
  const isAllSelected =
    selectableProducts.length > 0 &&
    selectableProducts.every((p) => selectedIds.includes(p.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const selectableIdSet = new Set(selectableProducts.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !selectableIdSet.has(id)));
    } else {
      const newIds = Array.from(
        new Set([...selectedIds, ...selectableProducts.map((p) => p.id)])
      );
      setSelectedIds(newIds);
    }
  };

  // Xác nhận thêm sản phẩm từ kho vào danh sách trưng bày
  const handleConfirm = () => {
    if (selectedIds.length === 0) return;
    onAddProducts(selectedIds);
    setSelectedIds([]);
    onClose();
  };

  // ——— Xử lý lưu mặt hàng mới với 6 thông số kỹ thuật ———
  const handleSaveNewProduct = (e) => {
    if (e) e.preventDefault();

    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Vui lòng nhập tên dòng RAM hoặc model!";
    if (!formData.brand) newErrors.brand = "Vui lòng chọn nhãn hiệu!";
    if (!formData.type) newErrors.type = "Vui lòng chọn chuẩn RAM!";
    if (!formData.category) newErrors.category = "Vui lòng chọn phân loại!";
    if (!formData.capacity.trim()) newErrors.capacity = "Vui lòng nhập dung lượng RAM!";
    if (!formData.bus.trim()) newErrors.bus = "Vui lòng nhập tốc độ Bus!";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const prodId = `SP_${Date.now()}`;
    const variantName = `${formData.capacity} ${formData.bus}`.trim();

    const newProd = {
      id: prodId,
      name: fullProductName,
      sku: previewSku,
      barcode: "",
      brand: formData.brand,
      type: formData.type,
      category: formData.category,
      capacity: formData.capacity,
      bus: formData.bus,
      warranty: "",
      unit: "",
      weight: "",
      salePrice: 0, // Chờ nhập hàng để cập nhật giá bán lẻ
      wholesalePrice: 0,
      importPrice: 0, // Chờ nhập hàng để cập nhật giá nhập
      costPrice: 0,
      stockQty: 0, // Chờ nhập hàng để cộng dồn tồn kho
      availableQty: 0,
      shippingQty: 0,
      inTxQty: 0,
      image: "", // Chưa có hàng -> để trống ảnh (hiển thị placeholder "Chưa có ảnh")
      description: `Bộ nhớ RAM ${formData.brand} ${formData.name} dung lượng ${formData.capacity} chuẩn ${formData.type} bus ${formData.bus}.`,
      status: "pending_import", // Chưa có hàng -> Trạng thái "Chờ nhập hàng"
      inProductsList: true, // Hiển thị trên Danh Sách Sản Phẩm & Cửa Hàng
      createdAt: formatDateTime(new Date()),
      createdBy: "admin (Tạo mặt hàng mới)",
      variants: [
        {
          id: `VAR-${prodId}-1`,
          productId: prodId,
          variantName: variantName,
          name: fullProductName,
          sku: previewSku,
          barcode: "",
          capacity: formData.capacity,
          bus: formData.bus,
          unit: "",
          weight: "",
          salePrice: 0,
          wholesalePrice: 0,
          importPrice: 0,
          costPrice: 0,
          stockQty: 0,
          availableQty: 0,
          shippingQty: 0,
          inTxQty: 0,
          storageLocation: "Kệ mặc định",
          image: "", // Chưa có ảnh
        },
      ],
    };

    if (onAddNewProduct) {
      onAddNewProduct(newProd);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              filterTab === "new_product"
                ? "bg-purple-100 border-purple-200 text-purple-600"
                : "bg-blue-100 border-blue-200 text-blue-600"
            }`}>
              {filterTab === "new_product" ? <Sparkles className="w-5 h-5" /> : <Store className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {filterTab === "new_product"
                  ? "Khai báo mặt hàng RAM mới (Chưa có trong kho)"
                  : "Lấy sản phẩm trong Kho lên Trưng bày"}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Search + Filter Tabs + Brands */}
        <div className="p-4 border-b border-gray-200 space-y-3 bg-white">
          {filterTab !== "new_product" && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tìm sản phẩm theo tên, mã SKU, nhãn hiệu trong kho..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filter Brand */}
              {brands.length > 0 && (
                <select
                  value={filterBrand}
                  onChange={(e) => setFilterBrand(e.target.value)}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shrink-0"
                >
                  <option value="">Tất cả nhãn hiệu</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Filter Tabs: Có thêm tab 'Sản phẩm mới' */}
          <div className="flex items-center gap-2 pt-1 border-t border-gray-100 flex-wrap">
            <button
              onClick={() => setFilterTab("unlisted")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                filterTab === "unlisted"
                  ? "bg-amber-100 text-amber-800 border border-amber-300 shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent"
              }`}
            >
              <span>Kho chưa trưng bày</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white font-bold text-amber-800">
                {counts.unlisted}
              </span>
            </button>

            <button
              onClick={() => setFilterTab("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                filterTab === "all"
                  ? "bg-blue-100 text-blue-800 border border-blue-300 shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent"
              }`}
            >
              <span>Tất cả trong kho</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white font-bold text-gray-700">
                {counts.all}
              </span>
            </button>

            <button
              onClick={() => setFilterTab("listed")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                filterTab === "listed"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent"
              }`}
            >
              <span>Đang trưng bày</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white font-bold text-emerald-700">
                {counts.listed}
              </span>
            </button>

            {/* Tab Sản phẩm mới */}
            <button
              onClick={() => setFilterTab("new_product")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                filterTab === "new_product"
                  ? "bg-blue-100 text-blue-800 border border-blue-300 shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent"
              }`}
            >
              <span>Sản phẩm mới</span>
            </button>

            {filterTab !== "new_product" && selectedIds.length > 0 && (
              <span className="ml-auto text-xs text-blue-600 font-semibold bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                Đã tích chọn {selectedIds.length} sản phẩm
              </span>
            )}
          </div>
        </div>

        {/* Nội dung Modal: Bảng chọn từ kho HOẶC Form tinh gọn 6 trường */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 min-h-[360px]">
          {filterTab === "new_product" ? (
            /* ————————— FORM TINH GỌN 6 THÔNG SỐ CỐT LÕI THEO YÊU CẦU NGƯỜI DÙNG ————————— */
            <form onSubmit={handleSaveNewProduct} className="p-6 space-y-6 bg-slate-50/50">
              {/* Alert nếu có lỗi */}
              {Object.keys(errors).length > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>Vui lòng điền đầy đủ các thông tin thông số bên dưới!</span>
                </div>
              )}

              {/* Card nhập 6 thông số */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" />
                    <h3 className="text-sm font-bold text-gray-800">
                      Thông số mặt hàng RAM cần khai báo
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 1. Tên dòng RAM / Model */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      1. Tên sản phẩm / Dòng RAM <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="VD: T-Force Delta RGB hoặc Vengeance RGB RS, Fury Beast..."
                      value={formData.name}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: null }));
                      }}
                      className={`w-full px-3.5 py-2.5 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                        errors.name ? "border-red-400 bg-red-50/30" : "border-gray-300 bg-white"
                      }`}
                    />
                  </div>

                  {/* 2. Nhãn hiệu */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      2. Nhãn hiệu <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.brand}
                      onChange={(e) => setFormData((prev) => ({ ...prev, brand: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer font-medium"
                    >
                      {PRODUCT_BRANDS.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  {/* 3. Chuẩn RAM */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      3. Chuẩn RAM <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer font-medium"
                    >
                      {PRODUCT_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Phân loại */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      4. Phân loại thiết bị <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer font-medium"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* 5. Dung lượng RAM */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      5. Dung lượng RAM <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      list="capacity-options"
                      placeholder="VD: 16GB (2x8GB) hoặc 32GB..."
                      value={formData.capacity}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, capacity: e.target.value }));
                        if (errors.capacity) setErrors((prev) => ({ ...prev, capacity: null }));
                      }}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
                    />
                    <datalist id="capacity-options">
                      {COMMON_CAPACITIES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  {/* 6. Tốc độ Bus */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      6. Tốc độ Bus <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      list="bus-options"
                      placeholder="VD: 3200MHz hoặc 6000MHz..."
                      value={formData.bus}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, bus: e.target.value }));
                        if (errors.bus) setErrors((prev) => ({ ...prev, bus: null }));
                      }}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
                    />
                    <datalist id="bus-options">
                      {COMMON_BUSES.map((b) => (
                        <option key={b} value={b} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>
            </form>
          ) : filteredProducts.length === 0 ? (
            /* ————————— EMPTY STATE KHI KHÔNG CÓ SẢN PHẨM TRONG KHO ————————— */
            <div className="py-16 text-center space-y-3">
              <Package className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="text-sm font-semibold text-gray-600">
                {filterTab === "unlisted"
                  ? "Tất cả sản phẩm trong kho đều đã được đưa lên Danh Sách Sản Phẩm!"
                  : "Không tìm thấy sản phẩm nào trong kho khớp với tìm kiếm."}
              </p>
              {filterTab === "unlisted" && counts.unlisted === 0 && (
                <div className="pt-2">
                  <button
                    onClick={() => setFilterTab("new_product")}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm hover:from-blue-700 hover:to-indigo-700 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Thêm mặt hàng mới tinh chưa có trong kho</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* ————————— BẢNG DANH SÁCH SẢN PHẨM CÓ SẴN TRONG KHO ————————— */
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-gray-50 text-gray-500 uppercase font-semibold text-[11px] sticky top-0 z-10 border-b border-gray-200">
                <tr>
                  <th className="w-10 px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={handleToggleSelectAll}
                      className="text-gray-400 hover:text-blue-600 cursor-pointer flex items-center justify-center mx-auto"
                      title={isAllSelected ? "Bỏ chọn tất cả" : "Chọn tất cả sản phẩm chưa trưng bày"}
                    >
                      {isAllSelected ? (
                        <CheckSquare className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3">Sản phẩm trong kho</th>
                  <th className="px-4 py-3">Mã SKU</th>
                  <th className="px-4 py-3">Loại / Nhãn hiệu</th>
                  <th className="px-4 py-3">Tồn kho</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredProducts.map((p) => {
                  const isListed = p.inProductsList !== false;
                  const isChecked = selectedIds.includes(p.id);
                  const totalStock = p.variants && p.variants.length > 0
                    ? p.variants.reduce((sum, v) => sum + (Number(v.stockQty) || 0), 0)
                    : Number(p.stockQty) || 0;

                  const cap = p.capacity || p.variants?.[0]?.capacity;
                  const bus = p.bus || p.variants?.[0]?.bus;

                  return (
                    <tr
                      key={p.id}
                      onClick={() => !isListed && handleToggleSelect(p.id)}
                      className={`hover:bg-blue-50/40 transition cursor-pointer ${
                        isChecked ? "bg-blue-50/70" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                        {!isListed ? (
                          <button
                            type="button"
                            onClick={() => handleToggleSelect(p.id)}
                            className="text-gray-400 hover:text-blue-600 cursor-pointer flex items-center justify-center mx-auto"
                          >
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-blue-600" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                        )}
                      </td>

                      {/* Thông tin sản phẩm */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center shrink-0 text-slate-400 shadow-xs" title="Chưa có ảnh (chờ nhập hàng)">
                              <Package className="w-4 h-4 text-slate-400" />
                              <span className="text-[7.5px] font-semibold text-slate-400 leading-none mt-0.5">Chưa ảnh</span>
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-gray-800 text-xs leading-snug">
                              {p.name}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              {cap && (
                                <span className="text-[10px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">
                                  {cap}{bus ? ` · ${bus}` : ""}
                                </span>
                              )}
                              {p.variants && p.variants.length > 1 && (
                                <span className="text-[10px] font-medium text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.2 rounded">
                                  {p.variants.length} phiên bản
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="px-4 py-3 font-mono text-gray-600 text-xs">
                        {p.sku}
                      </td>

                      {/* Loại & Nhãn hiệu */}
                      <td className="px-4 py-3 text-xs text-gray-600">
                        <div className="font-medium text-gray-800">{p.brand}</div>
                        <div className="text-[11px] text-gray-400">{p.type} · {p.category}</div>
                      </td>

                      {/* Tồn kho */}
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${totalStock > 0 ? "text-gray-800" : "text-amber-600"}`}>
                          {totalStock > 0 ? `${totalStock} cái` : "0 (Chờ nhập hàng)"}
                        </span>
                      </td>

                      {/* Trạng thái trưng bày */}
                      <td className="px-4 py-3">
                        {isListed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Đang trưng bày
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Chưa trưng bày
                          </span>
                        )}
                      </td>

                      {/* Nút hành động */}
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        {isListed ? (
                          <span className="text-xs text-gray-400 italic">Đã trên kệ</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onAddProducts([p.id]);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Đưa lên kệ</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-gray-200 bg-slate-50 flex items-center justify-between">
          {filterTab === "new_product" ? (
            <>
              <div />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilterTab("unlisted")}
                  className="px-4 py-2 text-xs font-medium text-gray-600 hover:text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer"
                >
                  Quay lại chọn từ kho
                </button>
                <button
                  type="button"
                  onClick={handleSaveNewProduct}
                  className="px-5 py-2 text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/20"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Xác nhận tạo mặt hàng</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-xs text-gray-500">
                {selectedIds.length > 0 && (
                  <span className="font-semibold text-blue-700">
                    Đã chọn {selectedIds.length} mặt hàng để đưa lên trưng bày
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-gray-600 hover:text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={selectedIds.length === 0}
                  className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer ${
                    selectedIds.length > 0
                      ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đưa {selectedIds.length > 0 ? selectedIds.length : ""} sản phẩm lên Cửa Hàng</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
