import { useState, useRef } from "react";
import {
  ArrowLeft, Upload, Trash2, HelpCircle, Save, CheckCircle2,
  Package, ImageIcon
} from "lucide-react";
import { formatPrice } from "../../utils/formatCurrency";
import { deriveRamVariantName } from "../../utils/inventorySync";
import {
  calculateRetailPrice,
  calculateMarginPercent,
  POPULAR_MARGINS,
} from "../../utils/pricingUtils";
import InventoryHelpModal from "./InventoryHelpModal";

function formatCleanVariantFullName(baseName, variantName) {
  if (!baseName) return variantName || "RAM";
  if (!variantName) return baseName;
  const bLower = baseName.toLowerCase().trim();
  const vLower = variantName.toLowerCase().trim();
  if (bLower.includes(vLower)) return baseName;
  return `${baseName} - ${variantName}`;
}

export default function ProductVariantDetailPage({
  parentProduct,
  initialVariantId,
  selectedProducts = null, // Khi xem danh sách các sản phẩm đã chọn từ Quản lý kho
  mode = "variant", // "variant" | "selected_products"
  onSaveVariant,
  onDeleteVariant,
  onSaveProduct,
  onCancel,
}) {
  const isMultiMode = mode === "selected_products" && Array.isArray(selectedProducts) && selectedProducts.length > 0;

  // Chuẩn bị danh sách item ban đầu
  const getInitialList = () => {
    if (isMultiMode) {
      return selectedProducts.map(p => {
        const vName = p.variantName || p.name;
        return {
          ...p,
          id: p.rowId || p.variantId || p.id,
          name: p.displayName || formatCleanVariantFullName(p.parentName || p.name, vName),
          variantName: vName,
        };
      });
    }

    if (parentProduct?.variants && parentProduct.variants.length > 0) {
      return parentProduct.variants.map(v => {
        const vName = deriveRamVariantName(parentProduct, v);
        return {
          ...v,
          variantName: vName,
          name: formatCleanVariantFullName(parentProduct.name, vName),
        };
      });
    }

    const fallbackVName = deriveRamVariantName(parentProduct);
    return [{
      id: parentProduct?.id || "VAR-DEFAULT",
      productId: parentProduct?.id,
      variantName: fallbackVName,
      name: formatCleanVariantFullName(parentProduct?.name || "RAM", fallbackVName),
      sku: parentProduct?.sku || "SKU-DEFAULT",
      barcode: parentProduct?.barcode || parentProduct?.sku || "BC-DEFAULT",
      weight: parentProduct?.weight || 50,
      unit: parentProduct?.unit || "Cái",
      image: parentProduct?.image || "",
      salePrice: parentProduct?.salePrice || 0,
      wholesalePrice: parentProduct?.wholesalePrice || 0,
      importPrice: parentProduct?.importPrice || 0,
      costPrice: parentProduct?.importPrice || 0,
      stockQty: parentProduct?.stockQty || 0,
      minStock: parentProduct?.minStock || 0,
      maxStock: parentProduct?.maxStock || 100,
      storageLocation: parentProduct?.storageLocation || "Kệ A1 - Tầng 2",
    }];
  };

  const [itemsList, setItemsList] = useState(getInitialList);
  const [currentId, setCurrentId] = useState(() => {
    const list = getInitialList();
    if (isMultiMode) return list[0]?.id;
    return initialVariantId || list[0]?.id;
  });

  const fileInputRef = useRef(null);

  // Item hiện đang được chọn để xem/chỉnh sửa
  const activeItem = itemsList.find(i => i.id === currentId) || itemsList[0];

  // Sản phẩm cha tương ứng (đối với multi-mode có thể mỗi item thuộc 1 cha khác nhau)
  const currentParent = activeItem?.parentProduct || parentProduct;

  // Form state theo item đang chọn
  const [form, setForm] = useState(() => ({
    name: activeItem?.name || "",
    variantName: activeItem?.variantName || activeItem?.name || "",
    sku: activeItem?.sku || "",
    barcode: activeItem?.barcode || "",
    weight: activeItem?.weight !== undefined && activeItem?.weight !== null ? activeItem.weight : "",
    unit: activeItem?.unit || "",
    image: activeItem?.image || "",
    salePrice: activeItem?.salePrice || 0,
    wholesalePrice: activeItem?.wholesalePrice || 0,
    importPrice: activeItem?.importPrice || 0,
    costPrice: activeItem?.costPrice || activeItem?.importPrice || 0,
    stockQty: activeItem?.stockQty || 0,
    minStock: activeItem?.minStock || 0,
    maxStock: activeItem?.maxStock || 100,
    storageLocation: activeItem?.storageLocation || "Kệ A1 - Tầng 2",
    warranty: activeItem?.warranty || currentParent?.warranty || "",
  }));

  const [notice, setNotice] = useState("");
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Khi người dùng bấm chuyển sang sản phẩm khác ở cột bên trái
  const handleSelectItem = (it) => {
    setCurrentId(it.id);
    setForm({
      name: it.name || "",
      variantName: it.variantName || it.name || "",
      sku: it.sku || "",
      barcode: it.barcode || "",
      weight: it.weight !== undefined && it.weight !== null ? it.weight : "",
      unit: it.unit || "",
      image: it.image || "",
      salePrice: it.salePrice || 0,
      wholesalePrice: it.wholesalePrice || 0,
      importPrice: it.importPrice || 0,
      costPrice: it.costPrice || it.importPrice || 0,
      stockQty: it.stockQty || 0,
      minStock: it.minStock || 0,
      maxStock: it.maxStock || 100,
      storageLocation: it.storageLocation || "Kệ A1 - Tầng 2",
      warranty: it.warranty || it.parentProduct?.warranty || "",
    });
    setNotice("");
  };

  const update = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      update("image", url);
    }
  };

  // Lưu thông tin sản phẩm / phiên bản
  const handleSave = () => {
    const updated = {
      ...activeItem,
      name: form.name.trim(),
      variantName: form.variantName.trim() || form.name.trim(),
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      weight: form.weight !== "" ? (Number(form.weight) || 0) : "",
      unit: form.unit.trim(),
      image: form.image,
      salePrice: Number(form.salePrice) || 0,
      wholesalePrice: Number(form.wholesalePrice) || 0,
      importPrice: Number(form.importPrice) || 0,
      costPrice: Number(form.importPrice) || 0,
      stockQty: Number(form.stockQty) || 0,
      availableQty: Number(form.stockQty) || 0,
      minStock: Number(form.minStock) || 0,
      maxStock: Number(form.maxStock) || 0,
      storageLocation: form.storageLocation.trim(),
      warranty: form.warranty || "",
    };

    // Cập nhật danh sách nội bộ
    const newItems = itemsList.map(i => i.id === updated.id ? updated : i);
    setItemsList(newItems);

    if (isMultiMode) {
      if (onSaveProduct) onSaveProduct(updated);
    } else {
      if (onSaveVariant) onSaveVariant(currentParent?.id, updated);
    }

    setNotice(`Đã lưu thông tin "${updated.name}" thành công!`);
    setTimeout(() => setNotice(""), 3500);
  };

  // Xóa phiên bản / Bỏ sản phẩm khỏi danh sách xem
  const handleDelete = () => {
    if (isMultiMode) {
      const remaining = itemsList.filter(i => i.id !== activeItem.id);
      setItemsList(remaining);
      if (remaining.length > 0) {
        handleSelectItem(remaining[0]);
        setNotice(`Đã bỏ "${activeItem.name}" khỏi danh sách xem.`);
        setTimeout(() => setNotice(""), 3000);
      } else {
        alert("Đã xem hết các sản phẩm trong danh sách.");
        onCancel();
      }
      return;
    }

    const variantNameToDelete = activeItem?.variantName || activeItem?.name || "này";

    // 1. KIỂM TRA CHẶN XÓA: Nếu sản phẩm vẫn còn trong phần trưng bày (Đang kinh doanh) trong Danh Sách Sản Phẩm
    let isStillActive = false;
    try {
      const saved = localStorage.getItem("ram_inventory_products");
      if (saved) {
        const inv = JSON.parse(saved);
        const parentInInv = inv.find(p => p.id === currentParent?.id);
        if (parentInInv) {
          isStillActive = parentInInv.status === "active";
        } else {
          isStillActive = currentParent?.status === "active";
        }
      } else {
        isStillActive = currentParent?.status === "active";
      }
    } catch (e) {
      isStillActive = currentParent?.status === "active";
    }

    if (isStillActive) {
      alert(
        `KHÔNG THỂ XÓA!\n\nSản phẩm "${currentParent?.name || variantNameToDelete}" còn trong phần trưng bày (Đang kinh doanh) trong Danh Sách Sản Phẩm.\n\nVui lòng vào Danh Sách Sản Phẩm chuyển trạng thái sang "Ngừng kinh doanh" trước khi xóa khỏi kho!`
      );
      return;
    }

    // 2. KIỂM TRA: Nếu sản phẩm đang nằm trong gói Combo
    try {
      const savedCombos = localStorage.getItem("ram_combo_products");
      if (savedCombos) {
        const combos = JSON.parse(savedCombos);
        const inCombo = combos.find(c =>
          (c.items || []).some(it => it.id === activeItem.id || it.sku === activeItem.sku || (currentParent && it.sku === currentParent.sku))
        );
        if (inCombo) {
          alert(
            `KHÔNG THỂ XÓA!\n\nSản phẩm này đang thuộc gói combo "${inCombo.name}".\n\nVui lòng gỡ sản phẩm khỏi combo trước khi xóa khỏi kho!`
          );
          return;
        }
      }
    } catch (e) {}

    const confirmed = window.confirm(
      `Bạn có chắc muốn xoá phiên bản "${variantNameToDelete}" không?\n\nLưu ý: Chỉ xoá phiên bản này, sản phẩm cha "${currentParent?.name}" vẫn sẽ được giữ lại trong kho!`
    );

    if (!confirmed) return;

    const remaining = itemsList.filter(v => v.id !== activeItem.id);
    setItemsList(remaining);

    if (onDeleteVariant) {
      onDeleteVariant(currentParent.id, activeItem.id);
    }

    if (remaining.length > 0) {
      handleSelectItem(remaining[0]);
      setNotice(
        `Đã xoá phiên bản "${variantNameToDelete}". Sản phẩm cha "${currentParent?.name}" vẫn được lưu trữ trong kho.`
      );
      setTimeout(() => setNotice(""), 5000);
    } else {
      alert(`Đã xoá phiên bản "${variantNameToDelete}". Sản phẩm cha "${currentParent?.name}" vẫn được giữ trong kho.`);
      onCancel();
    }
  };

  const hasArrivedStock =
    Number(form.stockQty) > 0 ||
    Number(form.importPrice) > 0 ||
    Number(form.salePrice) > 0 ||
    (currentParent?.linkedPurchaseOrders && currentParent.linkedPurchaseOrders.length > 0);

  const currentCost = Number(form.costPrice) || Number(form.importPrice) || 0;
  const currentSale = Number(form.salePrice) || 0;
  const currentMargin = (currentSale > 0 && currentCost > 0)
    ? calculateMarginPercent(currentSale, currentCost)
    : null;
  const profitAmount = currentSale - currentCost;

  return (
    <div className="min-h-screen bg-gray-100 pb-16">
      {/* Thông báo thao tác */}
      {notice && (
        <div className="max-w-6xl mx-auto px-6 pt-4">
          <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-xs font-medium text-green-700 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{notice}</span>
          </div>
        </div>
      )}

      {/* ===== HEADER TIÊU ĐỀ PHIÊN BẢN (THEO ẢNH 1) ===== */}
      <div className="max-w-6xl mx-auto px-6 pt-6 pb-2">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-gray-500 hover:text-blue-600 mb-1 inline-flex items-center gap-1 transition cursor-pointer"
        >
          &lt; {currentParent?.brand || activeItem?.brand || "RAM"} {currentParent?.type || activeItem?.type || ""} Series (Quay lại)
        </button>
        <h1 className="text-2xl font-bold text-gray-800 leading-snug">
          {form.name || form.variantName || "Chi tiết sản phẩm"}
        </h1>
      </div>

      {/* ===== 2 CỘT CHÍNH (THEO ẢNH 1 MẪU USER GỬI) ===== */}
      <div className="max-w-6xl mx-auto px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* CỘT TRÁI (4 cols): Card Danh sách sản phẩm đã chọn */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card: Danh sách các sản phẩm đã chọn */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                {isMultiMode ? `Sản phẩm đã chọn (${itemsList.length})` : `Phiên bản (${itemsList.length})`}
              </h4>
            </div>

            <div className="divide-y divide-gray-100 p-2 space-y-1 max-h-[500px] overflow-y-auto">
              {itemsList.map(it => {
                const isActive = it.id === currentId;
                return (
                  <div
                    key={it.id}
                    onClick={() => handleSelectItem(it)}
                    className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    {/* Thumbnail */}
                    {it.image ? (
                      <img
                        src={it.image}
                        alt={it.name}
                        className={`w-9 h-9 rounded object-cover shrink-0 border ${
                          isActive ? "border-white/30" : "border-gray-200"
                        }`}
                      />
                    ) : (
                      <div className={`w-9 h-9 rounded flex items-center justify-center shrink-0 border ${
                        isActive ? "bg-white/10 border-white/20" : "bg-gray-100 border-gray-200"
                      }`}>
                        <ImageIcon className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-400"}`} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-xs truncate">
                        {it.variantName || it.name}
                      </div>
                      <div className={`text-[11px] mt-0.5 ${isActive ? "text-blue-100" : "text-gray-400"}`}>
                        {(Number(it.stockQty) > 0 || Number(it.salePrice) > 0 || Number(it.importPrice) > 0) ? (
                          `Tồn: ${it.stockQty || 0} • ${formatPrice(it.salePrice || it.importPrice || 0)}`
                        ) : (
                          <span className={isActive ? "text-amber-200 font-medium" : "text-amber-600 font-medium"}>
                            Chưa có hàng về
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (8 cols): Thông tin chi tiết sản phẩm đang chọn (THEO ẢNH 1) */}
        <div className="lg:col-span-8 space-y-5">

          {/* KHỐI 1: Phiên bản sản phẩm */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-3">
              Phiên bản sản phẩm
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Tên phiên bản sản phẩm <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => update("name", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-800"
                />
              </div>

              {/* Khung ảnh */}
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-blue-400 transition bg-gray-50/50">
                {form.image ? (
                  <div className="relative group">
                    <img
                      src={form.image}
                      alt="Preview"
                      className="w-24 h-24 object-cover rounded-lg border border-gray-200 shadow-xs mb-2"
                    />
                    <button
                      type="button"
                      onClick={() => update("image", "")}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow-sm text-xs cursor-pointer"
                      title="Xoá ảnh"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 py-2">
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                    <span className="text-xs text-blue-600 font-medium">Chọn ảnh</span>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 text-xs text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  <span>{form.image ? "Đổi ảnh khác" : "Tải ảnh lên"}</span>
                </button>
              </div>
            </div>

            {hasArrivedStock && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Mã SKU
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={e => update("sku", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Mã vạch
                  </label>
                  <input
                    type="text"
                    value={form.barcode || ""}
                    onChange={e => update("barcode", e.target.value)}
                    placeholder="Quét mã"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs placeholder:text-gray-400 placeholder:italic"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Khối lượng
                  </label>
                  <div className="flex">
                    <input
                      type="number"
                      value={form.weight !== undefined && form.weight !== null ? form.weight : ""}
                      onChange={e => update("weight", e.target.value)}
                      placeholder=""
                      className="flex-1 border border-r-0 border-gray-300 rounded-l-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="bg-gray-100 border border-gray-300 text-gray-500 px-3 py-2 rounded-r-lg text-xs flex items-center">
                      g
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Đơn vị tính
                  </label>
                  <input
                    type="text"
                    value={form.unit || ""}
                    onChange={e => update("unit", e.target.value)}
                    placeholder=""
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Thời gian bảo hành
                  </label>
                  <select
                    value={form.warranty || ""}
                    onChange={e => update("warranty", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Chọn thời gian bảo hành</option>
                    <option value="36 tháng">36 tháng (3 năm)</option>
                    <option value="24 tháng">24 tháng (2 năm)</option>
                    <option value="12 tháng">12 tháng (1 năm)</option>
                    <option value="6 tháng">6 tháng</option>
                    <option value="Trọn đời">Trọn đời (Lifetime)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* KHỐI 2 & 3: Giá sản phẩm & Tồn kho (Chỉ hiển thị khi đã có hàng về, ẩn hoàn toàn khi chưa có hàng) */}
          {hasArrivedStock && (
            <>
              {/* KHỐI 2: Giá sản phẩm */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
                <div className="border-b border-gray-100 pb-3">
                  <h3 className="text-sm font-bold text-gray-800">Giá sản phẩm</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Giá bán lẻ ⓘ
                      </label>
                    </div>
                    <div className="flex">
                      <span className="bg-gray-100 border border-gray-300 text-gray-500 px-3 py-2 rounded-l-lg text-xs flex items-center font-medium">
                        đ
                      </span>
                      <input
                        type="number"
                        value={form.salePrice}
                        onChange={e => update("salePrice", e.target.value)}
                        className="flex-1 border border-l-0 border-gray-300 rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-gray-900"
                      />
                    </div>

                    {/* Gợi ý Margin phổ biến */}
                    <div className="pt-1 space-y-1">
                      <div className="text-[11px] text-gray-500">
                        Chọn nhanh margin mong muốn:
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {POPULAR_MARGINS.map((m) => {
                          const suggested = calculateRetailPrice(currentCost, m);
                          const isCurrent = currentMargin !== null && Math.abs(currentMargin - m) < 0.6;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                update("salePrice", suggested);
                              }}
                              title={`Margin ${m}% -> ${formatPrice(suggested)}`}
                              className={`px-2 py-1 text-xs rounded-md border font-medium transition cursor-pointer ${
                                isCurrent
                                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                                  : "bg-gray-50 hover:bg-blue-50 hover:border-blue-300 text-gray-700 border-gray-200"
                              }`}
                            >
                              {m}%
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Giá niêm yết ⓘ
                      </label>
                      <div className="flex">
                        <span className="bg-gray-100 border border-gray-300 text-gray-500 px-3 py-2 rounded-l-lg text-xs flex items-center font-medium">
                          đ
                        </span>
                        <input
                          type="number"
                          value={form.wholesalePrice}
                          onChange={e => update("wholesalePrice", e.target.value)}
                          className="flex-1 border border-l-0 border-gray-300 rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-gray-700">
                          Giá nhập thực tế (Giá vốn) ⓘ
                        </label>
                      </div>
                      <div className="flex">
                        <span className="bg-gray-100 border border-gray-300 text-gray-500 px-3 py-2 rounded-l-lg text-xs flex items-center font-medium">
                          đ
                        </span>
                        <input
                          type="number"
                          value={form.importPrice}
                          onChange={e => {
                            const val = e.target.value;
                            update("importPrice", val);
                            update("costPrice", val);
                          }}
                          className="flex-1 border border-l-0 border-gray-300 rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 3: Tồn kho (Bảng chi nhánh Hà Nội) */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
                <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-3">
                  Tồn kho
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left font-semibold text-gray-600 px-3 py-2.5">Kho hàng</th>
                        <th className="text-right font-semibold text-gray-600 px-3 py-2.5">Tồn kho ⓘ</th>
                        <th className="text-right font-semibold text-gray-600 px-3 py-2.5">Có thể bán ⓘ</th>
                        <th className="text-right font-semibold text-gray-600 px-3 py-2.5">Hàng đang về ⓘ</th>
                        <th className="text-right font-semibold text-gray-600 px-3 py-2.5">Hàng đang giao ⓘ</th>
                        <th className="text-right font-semibold text-gray-600 px-3 py-2.5">Đang giao dịch ⓘ</th>
                        <th className="text-center font-semibold text-gray-600 px-3 py-2.5">Tồn tối thiểu ⓘ</th>
                        <th className="text-center font-semibold text-gray-600 px-3 py-2.5">Tồn tối đa ⓘ</th>
                        <th className="text-center font-semibold text-gray-600 px-3 py-2.5">Điểm lưu kho ⓘ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr>
                        <td className="px-3 py-3 font-medium text-gray-800">
                          Chi nhánh Hà Nội
                        </td>
                        <td className="px-3 py-3 text-right font-bold text-gray-800">
                          <input
                            type="number"
                            value={form.stockQty}
                            onChange={e => update("stockQty", e.target.value)}
                            className="w-16 border border-gray-300 rounded px-1.5 py-1 text-xs text-right font-bold text-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-3 py-3 text-right text-gray-600">
                          {form.stockQty}
                        </td>
                        <td className="px-3 py-3 text-right text-gray-400">0</td>
                        <td className="px-3 py-3 text-right text-gray-400">0</td>
                        <td className="px-3 py-3 text-right text-gray-400">0</td>
                        <td className="px-3 py-3 text-center">
                          <input
                            type="number"
                            value={form.minStock}
                            onChange={e => update("minStock", e.target.value)}
                            className="w-14 border border-gray-300 rounded px-1.5 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-3 py-3 text-center">
                          <input
                            type="number"
                            value={form.maxStock}
                            onChange={e => update("maxStock", e.target.value)}
                            className="w-14 border border-gray-300 rounded px-1.5 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-3 py-3 text-center">
                          <input
                            type="text"
                            value={form.storageLocation}
                            onChange={e => update("storageLocation", e.target.value)}
                            placeholder="VD: Kệ A1 - T3"
                            className="w-28 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ===== ACTIONS BOTTOM (THEO ẢNH 1 & 2) ===== */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isMultiMode ? "Bỏ khỏi danh sách xem" : "Xóa phiên bản"}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Modal Trung Tâm Trợ Giúp */}
      <InventoryHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
