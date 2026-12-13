import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft, Save, X, Upload, Plus, Trash2,
  Package, Tag, Scale, Barcode, Info,
  ChevronDown, Image as ImageIcon, AlertCircle, RefreshCw, Sparkles
} from "lucide-react";
import { formatPrice } from "../../utils/formatCurrency";
import {
  calculateRetailPrice,
  calculateMarginPercent,
  POPULAR_MARGINS,
} from "../../utils/pricingUtils";
import { PRODUCT_TYPES, PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "../../data/productsData";

// ——— Helper sinh mã SKU khi người dùng bấm nút "Tự sinh mã" ———
// 1. Nếu tên sản phẩm đúng chuẩn (chứa hãng, chuẩn DDR và dung lượng GB):
//    -> Sinh mã theo chuẩn mẫu: RAM-[HÃNG]-[LOẠI]-[DUNG LƯỢNG] (VD: RAM-KINGSTON-DDR4-16GB)
// 2. Nếu tên không có đủ các thành phần (sai định dạng chuẩn, vd: "R", "ram", "abc..."):
//    -> Tự sinh mã ngẫu nhiên: RAM-[SỐ_NGẪU_NHIÊN] (VD: RAM-04821)
export const generateSKUOnDemand = (name = "", products = []) => {
  const upper = (name || "").toUpperCase().trim();

  // Kiểm tra Hãng
  let detectedBrand = null;
  for (const b of PRODUCT_BRANDS) {
    if (upper.includes(b.toUpperCase())) {
      detectedBrand = b.toUpperCase().replace(/[^A-Z0-9]/g, "");
      break;
    }
  }

  // Kiểm tra Chuẩn RAM (DDR3, DDR4, DDR5)
  const typeMatch = upper.match(/DDR[345]/i);
  const detectedType = typeMatch ? typeMatch[0].toUpperCase() : null;

  // Kiểm tra Dung lượng (4GB, 8GB, 16GB, 32GB, 64GB...)
  const capMatch = upper.match(/\b(\d{1,3})\s*GB\b/i);
  const detectedCap = capMatch ? capMatch[1] + "GB" : null;

  // Nếu đủ cả 3 thông số định dạng chuẩn
  if (detectedBrand && detectedType && detectedCap) {
    const isLaptop = upper.includes("LAPTOP") || upper.includes("SODIMM");
    return `RAM-${detectedBrand}-${detectedType}-${detectedCap}${isLaptop ? "-LAPTOP" : ""}`;
  }

  // Ngược lại nếu nhập sai định dạng / không đủ thông số -> Sinh mã ngẫu nhiên dạng RAM-XXXXX
  const randomNum = Math.floor(1000 + Math.random() * 90000); // 5 chữ số
  return `RAM-${String(randomNum).padStart(5, "0")}`;
};

// Hàm sinh mã Barcode chuẩn EAN-13 khi để trống
export const generateEAN13Barcode = () => {
  const prefix = "880";
  const rand = Math.floor(100000000 + Math.random() * 900000000).toString();
  const barcode12 = `${prefix}${rand}`.slice(0, 12);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(barcode12[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return `${barcode12}${checkDigit}`;
};

const nextId = (products) => {
  const nums = products
    .map((p) => parseInt((p.id || "SP000").replace("SP", ""), 10))
    .filter(Boolean);
  const max = nums.length ? Math.max(...nums) : 0;
  return `SP${String(max + 1).padStart(3, "0")}`;
};

export default function AddProductPage({ products = [], onSave, onCancel, initialProduct = null, isEditMode = false }) {
  // ———————————— FORM STATE ————————————
  const [form, setForm] = useState(() => {
    if (initialProduct) return { warranty: "36 tháng", ...initialProduct };

    return {
      sku: "", // Ban đầu để trống, chờ người dùng nhập Tên sản phẩm
      barcode: "",
      name: "",
      brand: PRODUCT_BRANDS[0],
      category: PRODUCT_CATEGORIES[0],
      type: PRODUCT_TYPES[0],
      capacity: "16GB",
      bus: "3200MHz",
      warranty: "36 tháng",
      unit: "Cái",
      weight: "",
      description: "",
      image: "",
      salePrice: "",
      wholesalePrice: "",
      importPrice: "",
      costPrice: "",
      taxable: true,
      allowSell: true,
      status: "active",
      hasVariants: false,
      hasMultiUnit: false,
      stockQty: 0,
      tags: [],
    };
  });

  // Đánh dấu người dùng có tự gõ tay SKU không
  const [isManualSku, setIsManualSku] = useState(isEditMode);

  const [tagInput, setTagInput] = useState("");
  const [imagePreview, setImagePreview] = useState(form.image || "");
  const [errors, setErrors] = useState({});
  const [autoFillCost, setAutoFillCost] = useState(true); // Tự động điền giá vốn = giá nhập
  const fileRef = useRef();

  // Khi người dùng gõ Tên sản phẩm, chỉ cập nhật tên đơn thuần (không tự ý nhảy mã lung tung)
  const handleNameChange = (newName) => {
    setForm((prev) => ({ ...prev, name: newName }));
    if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
  };

  // NÚT BẤM "Tự sinh mã":
  // - Nếu tên sản phẩm đúng chuẩn (có tên hãng, chuẩn DDR, dung lượng GB) -> Sinh mã chuẩn: RAM-[HÃNG]-[LOẠI]-[DUNG LƯỢNG]
  // - Nếu chưa đúng chuẩn hoặc gõ linh tinh -> Tự sinh mã ngẫu nhiên: RAM-[XXXXX]
  const regenerateSKU = () => {
    const generated = generateSKUOnDemand(form.name, products);
    setForm((prev) => ({ ...prev, sku: generated }));
    setIsManualSku(false);
    if (errors.sku) setErrors((prev) => ({ ...prev, sku: "" }));
  };

  // Cập nhật các thông số khác
  const updateSpecAndAutoSKU = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // ———————————— HANDLERS ————————————
  const set = (key, value) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      // Auto fill giá vốn từ giá nhập
      if (key === "importPrice" && autoFillCost) {
        updated.costPrice = value;
      }
      return updated;
    });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleImageUrl = (url) => {
    setImagePreview(url);
    set("image", url);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) {
      set("tags", [...form.tags, t]);
    }
    setTagInput("");
  };

  const removeTag = (t) => set("tags", form.tags.filter((x) => x !== t));

  // ———————————— VALIDATION ————————————
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Vui lòng nhập tên sản phẩm";
    if (!form.sku.trim()) errs.sku = "Vui lòng nhập mã sản phẩm (SKU)";
    if (form.salePrice !== "" && isNaN(Number(form.salePrice))) errs.salePrice = "Giá không hợp lệ";
    if (form.importPrice !== "" && isNaN(Number(form.importPrice))) errs.importPrice = "Giá không hợp lệ";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ———————————— SAVE ————————————
  const handleSave = () => {
    if (!validate()) return;
    const now = new Date();
    const dateStr = `${now.getDate().toString().padStart(2,"0")}/${(now.getMonth()+1).toString().padStart(2,"0")}/${now.getFullYear()} ${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}`;
    
    // Cơ chế ẩn: Nếu Barcode không tự nhập hoặc không quét (để trống)
    // -> Tự động sinh mã trùng khớp với Mã sản phẩm (SKU)
    const finalBarcode = form.barcode?.trim() || form.sku?.trim();

    const saved = {
      ...form,
      id: isEditMode ? form.id : nextId(products),
      barcode: finalBarcode,
      salePrice: Number(form.salePrice) || 0,
      wholesalePrice: Number(form.wholesalePrice) || 0,
      importPrice: Number(form.importPrice) || 0,
      costPrice: Number(form.importPrice) || 0, // Giá vốn luôn mặc định bằng Giá nhập
      stockQty: Number(form.stockQty) || 0,
      weight: Number(form.weight) || 0,
      createdAt: isEditMode ? form.createdAt : dateStr,
      createdBy: "admin",
      linkedPurchaseOrders: form.linkedPurchaseOrders || [],
    };
    onSave(saved);
  };

  // ———————————— RENDER ————————————
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách sản phẩm</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer"
          >
            Huỷ
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition cursor-pointer shadow-md shadow-blue-500/20"
          >
            <Save className="w-4 h-4" />
            {isEditMode ? "Lưu thay đổi" : "Lưu"}
          </button>
        </div>
      </div>

      {/* Page title */}
      <div className="max-w-6xl mx-auto px-6 pt-6 pb-2">
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditMode ? "Chỉnh sửa sản phẩm" : "Thêm mới sản phẩm"}
        </h1>
      </div>

      {/* Body: 2 columns */}
      <div className="max-w-6xl mx-auto px-6 pb-10 grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* ========== LEFT COL ========== */}
        <div className="lg:col-span-2 space-y-5">

          {/* Card: Thông tin cơ bản */}
          <Card title="Thông tin sản phẩm" icon={<Package className="w-4 h-4 text-blue-500" />}>
            {/* Tên sản phẩm */}
            <Field label="Tên sản phẩm" required error={errors.name}>
              <input
                type="text"
                placeholder="VD: RAM Kingston Fury Beast 16GB DDR4 3200MHz"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                className={inputCls(errors.name)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              {/* SKU */}
              <Field
                label="Mã sản phẩm / SKU"
                required
                error={errors.sku}
              >
                <input
                  type="text"
                  placeholder="Nhập mã sản phẩm (VD: RAM-KINGSTON-DDR4-16GB)..."
                  value={form.sku}
                  onChange={(e) => set("sku", e.target.value)}
                  className={inputCls(errors.sku)}
                />
              </Field>
              {/* Barcode */}
              <Field label="Barcode">
                <div className="relative">
                  <Barcode className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Quét máy hoặc tự nhập mã..."
                    value={form.barcode}
                    onChange={(e) => set("barcode", e.target.value)}
                    className={`${inputCls()} pl-9`}
                  />
                </div>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Khối lượng */}
              <Field label="Khối lượng">
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="0"
                    value={form.weight}
                    onChange={(e) => set("weight", e.target.value)}
                    className={`${inputCls()} flex-1`}
                    min="0"
                  />
                  <span className="border border-gray-300 bg-gray-50 rounded-lg px-3 flex items-center text-sm text-gray-500 shrink-0">g</span>
                </div>
              </Field>
              {/* Đơn vị tính */}
              <Field label="Đơn vị tính">
                <input
                  type="text"
                  placeholder="Cái, Hộp, Bộ..."
                  value={form.unit}
                  onChange={(e) => set("unit", e.target.value)}
                  className={inputCls()}
                />
              </Field>
            </div>

            {/* Mô tả */}
            <Field label="Mô tả sản phẩm">
              <textarea
                rows={3}
                placeholder="Nhập mô tả chi tiết sản phẩm..."
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none placeholder:text-gray-400"
              />
            </Field>
          </Card>

          {/* Card: Thông số kỹ thuật RAM */}
          <Card title="Thông số kỹ thuật" icon={<Info className="w-4 h-4 text-purple-500" />}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Loại RAM">
                <select
                  value={form.type}
                  onChange={(e) => updateSpecAndAutoSKU("type", e.target.value)}
                  className={selectCls()}
                >
                  {PRODUCT_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Dung lượng">
                <input
                  type="text"
                  placeholder="VD: 16GB, 32GB..."
                  value={form.capacity}
                  onChange={(e) => updateSpecAndAutoSKU("capacity", e.target.value)}
                  className={inputCls()}
                />
              </Field>
              <Field label="Tốc độ Bus">
                <input
                  type="text"
                  placeholder="VD: 3200MHz, 6000MHz..."
                  value={form.bus}
                  onChange={(e) => set("bus", e.target.value)}
                  className={inputCls()}
                />
              </Field>
              <Field label="Danh mục">
                <select
                  value={form.category}
                  onChange={(e) => updateSpecAndAutoSKU("category", e.target.value)}
                  className={selectCls()}
                >
                  {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Thời gian bảo hành">
                <input
                  type="text"
                  list="warranty-suggestions"
                  placeholder="VD: 36 tháng, 3 năm..."
                  value={form.warranty || ""}
                  onChange={(e) => set("warranty", e.target.value)}
                  className={inputCls()}
                />
                <datalist id="warranty-suggestions">
                  <option value="36 tháng (3 năm)" />
                  <option value="24 tháng (2 năm)" />
                  <option value="12 tháng (1 năm)" />
                  <option value="48 tháng (4 năm)" />
                  <option value="60 tháng (5 năm)" />
                  <option value="Trọn đời (Lifetime)" />
                </datalist>
              </Field>
            </div>
          </Card>

          {/* Card: Giá */}
          <Card title="Giá sản phẩm" icon={<Tag className="w-4 h-4 text-green-500" />}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Giá bán lẻ" error={errors.salePrice}>
                <PriceInput value={form.salePrice} onChange={(v) => set("salePrice", v)} placeholder="0" error={errors.salePrice} />
                {/* Các margin phổ biến */}
                <div className="mt-2 space-y-1">
                  <div className="text-[11px] text-gray-500">
                    Gợi ý margin:
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {POPULAR_MARGINS.map((m) => {
                      const cost = Number(form.costPrice) || Number(form.importPrice) || 0;
                      const suggested = calculateRetailPrice(cost, m);
                      const curMargin = calculateMarginPercent(form.salePrice, cost);
                      const isCurrent = curMargin !== null && Math.abs(curMargin - m) < 0.6;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            if (cost > 0) {
                              set("salePrice", String(suggested));
                            }
                          }}
                          disabled={cost <= 0}
                          title={cost > 0 ? `Margin ${m}% -> ${formatPrice(suggested)}` : "Vui lòng nhập giá nhập trước"}
                          className={`px-1.5 py-0.5 text-[11px] rounded border font-medium transition cursor-pointer ${
                            isCurrent
                              ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                              : "bg-gray-50 hover:bg-blue-50 hover:border-blue-300 text-gray-700 border-gray-200"
                          } ${cost <= 0 ? "opacity-40 cursor-not-allowed" : ""}`}
                        >
                          {m}%
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Field>
              <Field label="Giá niêm yết">
                <PriceInput value={form.wholesalePrice} onChange={(v) => set("wholesalePrice", v)} placeholder="0" />
              </Field>
              <Field label="Giá nhập" error={errors.importPrice}>
                <PriceInput value={form.importPrice} onChange={(v) => set("importPrice", v)} placeholder="0" error={errors.importPrice} />
              </Field>
            </div>
          </Card>

          {/* Card: Kho hàng ban đầu */}
          <Card
            title="Kho hàng"
            icon={<Package className="w-4 h-4 text-orange-500" />}
          >
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left text-xs text-gray-500 font-semibold px-4 py-2.5">Chi nhánh</th>
                    <th className="text-right text-xs text-gray-500 font-semibold px-4 py-2.5">Tồn kho ban đầu</th>
                    <th className="text-right text-xs text-gray-500 font-semibold px-4 py-2.5">Giá vốn</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-gray-100">
                    <td className="px-4 py-3 text-gray-700 text-sm">Chi nhánh Hà Nội</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        value={form.stockQty}
                        onChange={(e) => set("stockQty", e.target.value)}
                        className="w-24 ml-auto block border border-gray-300 rounded px-2 py-1 text-sm text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-gray-400 text-xs">đ</span>
                        <span className="text-sm text-gray-700">
                          {Number(form.importPrice) > 0 ? formatPrice(Number(form.importPrice)) : "0"}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* ========== RIGHT COL ========== */}
        <div className="space-y-5">
          {/* Phân loại */}
          <Card title="Phân loại" icon={<Tag className="w-4 h-4 text-pink-500" />}>
            <Field label="Nhãn hiệu">
              <select
                value={form.brand}
                onChange={(e) => updateSpecAndAutoSKU("brand", e.target.value)}
                className={selectCls()}
              >
                {PRODUCT_BRANDS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Trạng thái">
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className={selectCls()}>
                <option value="active">Đang kinh doanh</option>
                <option value="inactive">Ngừng kinh doanh</option>
                <option value="draft">Nháp</option>
              </select>
            </Field>
          </Card>

          {/* Ảnh sản phẩm */}
          <Card title="Ảnh sản phẩm" icon={<ImageIcon className="w-4 h-4 text-amber-500" />}
            rightAction={
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs text-blue-600 hover:underline cursor-pointer"
              >
                Thêm ảnh
              </button>
            }
          >
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const url = URL.createObjectURL(file);
                  handleImageUrl(url);
                }
              }}
            />
            {imagePreview ? (
              <div className="relative group rounded-xl overflow-hidden border border-gray-200">
                <img src={imagePreview} alt="preview" className="w-full h-44 object-cover" />
                <button
                  type="button"
                  onClick={() => { setImagePreview(""); set("image", ""); }}
                  className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div
                className="border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center h-40 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition text-gray-400 hover:text-blue-500"
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="w-8 h-8 mb-2" />
                <span className="text-xs">Thả file ảnh vào đây</span>
                <span className="text-xs mt-0.5">hoặc <span className="text-blue-500 hover:underline">chọn file</span></span>
              </div>
            )}
          </Card>

          {/* Tóm tắt giá */}
          {(form.salePrice || form.importPrice) && (
            <Card title="Tóm tắt giá" icon={<Info className="w-4 h-4 text-gray-400" />}>
              <div className="space-y-2 text-sm">
                {form.salePrice !== "" && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Giá bán lẻ</span>
                    <span className="font-semibold text-gray-800">{formatPrice(Number(form.salePrice) || 0)}</span>
                  </div>
                )}
                {form.importPrice !== "" && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Giá nhập</span>
                    <span className="text-gray-700">{formatPrice(Number(form.importPrice) || 0)}</span>
                  </div>
                )}
                {form.salePrice && form.importPrice && (
                  <div className="flex justify-between pt-1 border-t border-gray-100">
                    <span className="text-gray-500">Lợi nhuận dự kiến</span>
                    <span className={`font-semibold ${Number(form.salePrice) - Number(form.importPrice) >= 0 ? "text-green-600" : "text-red-500"}`}>
                      {formatPrice(Number(form.salePrice) - Number(form.importPrice))}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// ——— Sub-components ———
function Card({ title, icon, children, rightAction }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-semibold text-gray-800 text-sm">{title}</span>
        </div>
        {rightAction}
      </div>
      <div className="px-5 py-4 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, required, error, extraAction, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {extraAction}
      </div>
      {children}
      {error && (
        <div className="flex items-center gap-1 text-xs text-red-500">
          <AlertCircle className="w-3 h-3" />
          {error}
        </div>
      )}
    </div>
  );
}

function PriceInput({ value, onChange, placeholder, error, disabled }) {
  return (
    <div className={`flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent ${error ? "border-red-400" : "border-gray-300"} ${disabled ? "bg-gray-50" : "bg-white"}`}>
      <span className="px-3 text-gray-400 text-sm border-r border-gray-200 py-2">đ</span>
      <input
        type="number"
        min="0"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="flex-1 px-3 py-2 text-sm text-gray-700 outline-none bg-transparent disabled:text-gray-400 disabled:cursor-not-allowed"
      />
    </div>
  );
}

function inputCls(error) {
  return `w-full border ${error ? "border-red-400" : "border-gray-300"} rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 bg-white`;
}

function selectCls() {
  return "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white cursor-pointer";
}
