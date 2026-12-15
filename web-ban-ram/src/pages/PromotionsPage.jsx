import { useState, useEffect, useMemo } from "react";
import {
  Tag, Plus, Search, ArrowLeft, Flame, Trash2, Edit3,
  Power, X, CheckCircle2, AlertTriangle, Gift, Percent
} from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import { getStoredInventory } from "../utils/inventorySync";
import { ORDER_SOURCES, formatDateTimeNow } from "../utils/salesSync";
import {
  DISCOUNT_METHODS,
  GIFT_METHODS,
  getStoredPromotions,
  saveStoredPromotions,
  getStagnantInventorySummary,
  isProductStagnantOrDDR3,
} from "../utils/promotionSync";

const STATUS_MAP = {
  active: { label: "Đang áp dụng", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  draft: { label: "Bản nháp", cls: "bg-gray-100 text-gray-600 border-gray-200" },
  inactive: { label: "Ngưng áp dụng", cls: "bg-red-50 text-red-600 border-red-200" },
};

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function PromotionsPage() {
  const { isAdmin } = useAuth();
  const [view, setView] = useState("list"); // "list" | "create"
  const [promotions, setPromotions] = useState(getStoredPromotions);
  const [inventory, setInventory] = useState(getStoredInventory);

  // List filters
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Modal "Vui lòng chọn loại khuyến mãi" (Ảnh 1 & 2)
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [modalPromoType, setModalPromoType] = useState(""); // "" | "discount" | "gift"

  // Form state (Ảnh 3, 4, 5, 7)
  const [editingId, setEditingId] = useState(null);
  const [promoType, setPromoType] = useState("discount");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [unlimitedUsage, setUnlimitedUsage] = useState(true);
  const [maxUsage, setMaxUsage] = useState("100");
  const [method, setMethod] = useState("clearance_ddr3_old");

  // Config fields per method
  const [clearanceTarget, setClearanceTarget] = useState("ddr3_or_90");
  const [clearanceDays, setClearanceDays] = useState("90");
  const [discountUnit, setDiscountUnit] = useState("percent"); // "percent" | "amount"
  const [discountValue, setDiscountValue] = useState("40");
  const [maxDiscount, setMaxDiscount] = useState("0");
  const [minOrder, setMinOrder] = useState("0");
  const [maxOrder, setMaxOrder] = useState("");
  const [minQty, setMinQty] = useState("2");
  const [targetProductIds, setTargetProductIds] = useState([]);

  // Gift config (Ảnh 7)
  const [giftBuyProductId, setGiftBuyProductId] = useState("");
  const [giftBuyQty, setGiftBuyQty] = useState("1");
  const [giftGiveProductId, setGiftGiveProductId] = useState("");
  const [giftGiveQty, setGiftGiveQty] = useState("1");

  // Right column config (Ảnh 3, 5, 7)
  const [startDate, setStartDate] = useState(getTodayStr);
  const [endDate, setEndDate] = useState("");
  const [noEndDate, setNoEndDate] = useState(true);
  const [allSources, setAllSources] = useState(true);
  const [selectedSource, setSelectedSource] = useState("Website");
  const [allCustomers, setAllCustomers] = useState(true);
  const [customerGroup, setCustomerGroup] = useState("Thành viên");

  useEffect(() => {
    const syncPromos = () => setPromotions(getStoredPromotions());
    const syncInv = () => setInventory(getStoredInventory());
    window.addEventListener("promotions_updated", syncPromos);
    window.addEventListener("inventory_updated", syncInv);
    window.addEventListener("storage", () => {
      syncPromos();
      syncInv();
    });
    return () => {
      window.removeEventListener("promotions_updated", syncPromos);
      window.removeEventListener("inventory_updated", syncInv);
    };
  }, []);

  const stagnantSummary = useMemo(() => getStagnantInventorySummary(), [inventory]);

  const filteredPromotions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return promotions.filter((p) => {
      const matchSearch =
        !q ||
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q));
      const matchStatus = !filterStatus || p.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [promotions, search, filterStatus]);

  const matchingClearanceProducts = useMemo(() => {
    return inventory.filter((p) =>
      isProductStagnantOrDDR3(p, clearanceTarget, Number(clearanceDays) || 90)
    );
  }, [inventory, clearanceTarget, clearanceDays]);

  const resetForm = (type, presetClearance = false) => {
    setEditingId(null);
    setPromoType(type);
    if (presetClearance) {
      setName("Flash Sale Xả Kho Cắt Lỗ");
      setCode("XAKHO40");
      setDescription("Xả hàng RAM DDR3 / lưu kho > 90 ngày để thu hồi vốn tái đầu tư RAM DDR5");
      setMethod("clearance_ddr3_old");
      setClearanceTarget("ddr3_or_90");
      setClearanceDays("90");
      setDiscountUnit("percent");
      setDiscountValue("40");
    } else if (type === "gift") {
      setName("Khuyến mãi tặng kèm phụ kiện RAM");
      setCode(`GIFT${String(promotions.length + 1).padStart(2, "0")}`);
      setDescription("");
      setMethod("buy_x_get_y");
      setGiftBuyProductId(inventory[0]?.id || "");
      setGiftBuyQty("1");
      setGiftGiveProductId(inventory[1]?.id || inventory[0]?.id || "");
      setGiftGiveQty("1");
    } else {
      setName("Chương trình khuyến mãi mới");
      setCode(`PRO${String(promotions.length + 1).padStart(2, "0")}`);
      setDescription("");
      setMethod("order_total");
      setDiscountUnit("percent");
      setDiscountValue("10");
    }
    setUnlimitedUsage(true);
    setMaxUsage("100");
    setMaxDiscount("0");
    setMinOrder("0");
    setMaxOrder("");
    setMinQty("2");
    setTargetProductIds([]);
    setStartDate(getTodayStr());
    setEndDate("");
    setNoEndDate(true);
    setAllSources(true);
    setSelectedSource("Website");
    setAllCustomers(true);
    setCustomerGroup("Thành viên");
  };

  const handleOpenCreateFromModal = () => {
    if (!modalPromoType) {
      alert("Vui lòng chọn loại khuyến mãi!");
      return;
    }
    resetForm(modalPromoType, false);
    setShowTypeModal(false);
    setModalPromoType("");
    setView("create");
  };

  const handleEditPromotion = (promo) => {
    setEditingId(promo.id);
    setPromoType(promo.promoType || "discount");
    setName(promo.name || "");
    setCode(promo.code || "");
    setDescription(promo.description || "");
    setUnlimitedUsage(promo.unlimitedUsage !== false);
    setMaxUsage(String(promo.maxUsage || 100));
    setMethod(promo.method || "order_total");
    setClearanceTarget(promo.clearanceTarget || "ddr3_or_90");
    setClearanceDays(String(promo.clearanceDays || 90));
    setDiscountUnit(promo.discountUnit || "percent");
    setDiscountValue(String(promo.discountValue || 0));
    setMaxDiscount(String(promo.maxDiscount || 0));
    setMinOrder(String(promo.minOrder || 0));
    setMaxOrder(promo.maxOrder ? String(promo.maxOrder) : "");
    setMinQty(String(promo.minQty || 2));
    setTargetProductIds(promo.targetProductIds || []);
    setGiftBuyProductId(promo.giftBuyProductId || "");
    setGiftBuyQty(String(promo.giftBuyQty || 1));
    setGiftGiveProductId(promo.giftGiveProductId || "");
    setGiftGiveQty(String(promo.giftGiveQty || 1));
    setStartDate(promo.startDate || getTodayStr());
    setEndDate(promo.endDate || "");
    setNoEndDate(promo.noEndDate !== false);
    setAllSources(promo.allSources !== false);
    setSelectedSource(promo.sources?.[0] || "Website");
    setAllCustomers(promo.allCustomers !== false);
    setCustomerGroup(promo.customerGroup || "Thành viên");
    setView("create");
  };

  const handleSavePromotion = (targetStatus) => {
    if (!name.trim()) {
      alert("Vui lòng nhập Tên chương trình!");
      return;
    }
    const cleanCode = code.trim().toUpperCase() || `KM${Date.now().toString().slice(-4)}`;

    const payload = {
      id: editingId || `PROMO_${Date.now()}`,
      code: cleanCode,
      name: name.trim(),
      description: description.trim(),
      promoType,
      method,
      clearanceTarget,
      clearanceDays: Number(clearanceDays) || 90,
      discountUnit,
      discountValue: Number(discountValue) || 0,
      maxDiscount: Number(maxDiscount) || 0,
      minOrder: Number(minOrder) || 0,
      maxOrder: maxOrder ? Number(maxOrder) : 0,
      minQty: Number(minQty) || 2,
      targetProductIds,
      giftBuyProductId,
      giftBuyQty: Number(giftBuyQty) || 1,
      giftGiveProductId,
      giftGiveQty: Number(giftGiveQty) || 1,
      unlimitedUsage,
      maxUsage: unlimitedUsage ? 0 : Number(maxUsage) || 100,
      usedCount: editingId
        ? promotions.find((p) => p.id === editingId)?.usedCount || 0
        : 0,
      noEndDate,
      startDate,
      endDate: noEndDate ? "" : endDate,
      branch: "Chi nhánh Hà Nội",
      allSources,
      sources: allSources ? [] : [selectedSource],
      allCustomers,
      customerGroup: allCustomers ? "" : customerGroup,
      status: targetStatus,
      createdAt: editingId
        ? promotions.find((p) => p.id === editingId)?.createdAt || formatDateTimeNow()
        : formatDateTimeNow(),
    };

    const next = editingId
      ? promotions.map((p) => (p.id === editingId ? payload : p))
      : [payload, ...promotions];
    saveStoredPromotions(next);
    setPromotions(next);
    setView("list");
  };

  const handleToggleStatus = (e, promo) => {
    e.stopPropagation();
    const nextStatus = promo.status === "active" ? "inactive" : "active";
    const next = promotions.map((p) =>
      p.id === promo.id ? { ...p, status: nextStatus } : p
    );
    saveStoredPromotions(next);
    setPromotions(next);
  };

  const handleDeletePromo = (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc muốn xóa chương trình khuyến mãi này không?")) return;
    const next = promotions.filter((p) => p.id !== id);
    saveStoredPromotions(next);
    setPromotions(next);
  };

  const toggleProductTarget = (pid) => {
    setTargetProductIds((prev) =>
      prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
    );
  };

  const getMethodLabel = (mId) => {
    const all = [...DISCOUNT_METHODS, ...GIFT_METHODS];
    return all.find((m) => m.id === mId)?.label || mId;
  };

  // ─── VIEW: TẠO / SỬA KHUYẾN MÃI (Ảnh 3, 4, 5, 7) ────────────────────────────
  if (view === "create") {
    const methodList = promoType === "gift" ? GIFT_METHODS : DISCOUNT_METHODS;
    return (
      <div className="min-h-screen bg-gray-100 pb-12">
        {/* Topbar */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setView("list")}
              className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Danh sách khuyến mãi
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSavePromotion("draft")}
                className="px-4 py-2 bg-white border border-blue-500 text-blue-600 hover:bg-blue-50 text-sm font-semibold rounded-lg cursor-pointer"
              >
                Lưu nháp
              </button>
              <button
                type="button"
                onClick={() => handleSavePromotion("active")}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
              >
                Lưu và kích hoạt
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-5">
            {editingId
              ? `Chỉnh sửa khuyến mãi (${code})`
              : promoType === "gift"
              ? "Tạo khuyến mãi hàng hóa (Tặng sản phẩm)"
              : "Tạo khuyến mãi chiết khấu"}
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left 2/3 */}
            <div className="lg:col-span-2 space-y-5">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Tên chương trình <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="VD: Flash Sale Xả Kho Cắt Lỗ"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Số lượng áp dụng <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      disabled={unlimitedUsage}
                      value={unlimitedUsage ? "" : maxUsage}
                      onChange={(e) => setMaxUsage(e.target.value)}
                      placeholder={unlimitedUsage ? "Không giới hạn" : "Nhập số lượt..."}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm disabled:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <label className="inline-flex items-center gap-1.5 mt-1.5 text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={unlimitedUsage}
                        onChange={(e) => setUnlimitedUsage(e.target.checked)}
                        className="accent-blue-600 rounded cursor-pointer"
                      />
                      <span>Không giới hạn</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">Mã chương trình</label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="VD: XAKHO40"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Chọn phương thức khuyến mãi <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      {methodList.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block text-gray-700 font-medium mb-1">Mô tả</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả điều kiện / mục đích xả hàng..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Cấu hình chi tiết theo phương thức (Ảnh 5 & Ảnh 7) */}
                <div className="border-t border-gray-100 pt-4 space-y-4">
                  {/* 1. Xả kho theo chuẩn RAM / Tồn lâu */}
                  {promoType === "discount" && method === "clearance_ddr3_old" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <label className="block text-gray-700 font-medium mb-1">Nhóm RAM xả kho áp dụng</label>
                          <select
                            value={clearanceTarget}
                            onChange={(e) => setClearanceTarget(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                          >
                            <option value="ddr3_or_90">RAM DDR3 hoặc lưu kho &gt; {clearanceDays || 90} ngày</option>
                            <option value="ddr3">Chỉ nhóm RAM DDR3</option>
                            <option value="ddr4">Chỉ nhóm RAM DDR4</option>
                            <option value="ddr5">Chỉ nhóm RAM DDR5</option>
                            <option value="ddr4_and_days">RAM DDR4 hoặc lưu kho &gt; {clearanceDays || 90} ngày</option>
                            <option value="ddr5_and_days">RAM DDR5 hoặc lưu kho &gt; {clearanceDays || 90} ngày</option>
                            <option value="over_90">Tất cả RAM lưu kho &gt; {clearanceDays || 90} ngày</option>
                            <option value="all_ram">Tất cả sản phẩm RAM</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-gray-700 font-medium mb-1">Số ngày lưu kho (&gt;)</label>
                          <input
                            type="number"
                            min={1}
                            disabled={
                              !["ddr3_or_90", "over_90", "ddr4_and_days", "ddr5_and_days"].includes(
                                clearanceTarget
                              )
                            }
                            value={clearanceDays}
                            onChange={(e) => setClearanceDays(e.target.value)}
                            placeholder="VD: 90"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 font-medium mb-1">Chiết khấu</label>
                          <div className="flex">
                            <input
                              type="number"
                              min={0}
                              value={discountValue}
                              onChange={(e) => setDiscountValue(e.target.value)}
                              className="flex-1 border border-gray-300 rounded-l-lg px-3 py-2 text-sm focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setDiscountUnit("amount")}
                              className={`px-3 py-2 border-y border-r text-xs font-semibold cursor-pointer ${
                                discountUnit === "amount"
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-gray-50 text-gray-600 border-gray-300"
                              }`}
                            >
                              đ
                            </button>
                            <button
                              type="button"
                              onClick={() => setDiscountUnit("percent")}
                              className={`px-3 py-2 border-y border-r rounded-r-lg text-xs font-semibold cursor-pointer ${
                                discountUnit === "percent"
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-gray-50 text-gray-600 border-gray-300"
                              }`}
                            >
                              %
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5 text-xs space-y-2">
                        <div className="font-semibold text-amber-800 flex items-center gap-1.5">
                          <Flame className="w-4 h-4 text-amber-600" />
                          <span>
                            Sản phẩm trong kho thỏa điều kiện ({matchingClearanceProducts.length} mẫu):
                          </span>
                        </div>
                        {matchingClearanceProducts.length === 0 ? (
                          <div className="text-amber-700">
                            Hiện chưa có lô RAM DDR3 hoặc tồn &gt; 90 ngày trong kho (hệ thống vẫn sẽ tự áp dụng khi có hàng phù hợp).
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {matchingClearanceProducts.map((p) => (
                              <span
                                key={p.id}
                                className="bg-white border border-amber-200 text-gray-700 px-2.5 py-1 rounded text-[11px]"
                              >
                                {p.name} (Tồn: {p.stockQty})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 2. Chiết khấu theo tổng giá trị đơn hàng (Ảnh 5) */}
                  {promoType === "discount" && method === "order_total" && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block text-gray-700 font-medium mb-1">Giá từ</label>
                        <input
                          type="number"
                          min={0}
                          value={minOrder}
                          onChange={(e) => setMinOrder(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-1">Giảm tối đa (0 = không GH)</label>
                        <input
                          type="number"
                          min={0}
                          value={maxDiscount}
                          onChange={(e) => setMaxDiscount(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-1">Chiết khấu</label>
                        <div className="flex">
                          <input
                            type="number"
                            min={0}
                            value={discountValue}
                            onChange={(e) => setDiscountValue(e.target.value)}
                            className="flex-1 border border-gray-300 rounded-l-lg px-3 py-2 text-sm focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setDiscountUnit("amount")}
                            className={`px-3 py-2 border-y border-r text-xs font-semibold cursor-pointer ${
                              discountUnit === "amount"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 text-gray-600 border-gray-300"
                            }`}
                          >
                            đ
                          </button>
                          <button
                            type="button"
                            onClick={() => setDiscountUnit("percent")}
                            className={`px-3 py-2 border-y border-r rounded-r-lg text-xs font-semibold cursor-pointer ${
                              discountUnit === "percent"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 text-gray-600 border-gray-300"
                            }`}
                          >
                            %
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. Chiết khấu theo từng sản phẩm */}
                  {promoType === "discount" && method === "specific_product" && (
                    <div className="space-y-3 text-xs">
                      <div className="sm:w-64">
                        <label className="block text-gray-700 font-medium mb-1">Mức chiết khấu</label>
                        <div className="flex">
                          <input
                            type="number"
                            min={0}
                            value={discountValue}
                            onChange={(e) => setDiscountValue(e.target.value)}
                            className="flex-1 border border-gray-300 rounded-l-lg px-3 py-2 text-sm focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setDiscountUnit("amount")}
                            className={`px-3 py-2 border-y border-r text-xs font-semibold cursor-pointer ${
                              discountUnit === "amount"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 text-gray-600 border-gray-300"
                            }`}
                          >
                            đ
                          </button>
                          <button
                            type="button"
                            onClick={() => setDiscountUnit("percent")}
                            className={`px-3 py-2 border-y border-r rounded-r-lg text-xs font-semibold cursor-pointer ${
                              discountUnit === "percent"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 text-gray-600 border-gray-300"
                            }`}
                          >
                            %
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-700 font-medium mb-1.5">
                          Chọn sản phẩm áp dụng ({targetProductIds.length} đã chọn)
                        </label>
                        <div className="max-h-52 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                          {inventory.flatMap((p) => {
                            if (p.variants && p.variants.length > 0) {
                              return p.variants.map((v) => ({
                                id: v.id || p.id,
                                label: v.name || `${p.name} - ${v.variantName || v.capacity || ""}`.trim(),
                                capacity: v.capacity || p.capacity,
                                salePrice: v.salePrice ?? p.salePrice,
                              }));
                            }
                            return [{
                              id: p.id,
                              label: p.name,
                              capacity: p.capacity,
                              salePrice: p.salePrice,
                            }];
                          }).map((item) => (
                            <label
                              key={item.id}
                              className="flex items-center justify-between px-3 py-2 hover:bg-blue-50/40 cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={targetProductIds.includes(item.id)}
                                  onChange={() => toggleProductTarget(item.id)}
                                  className="accent-blue-600 cursor-pointer"
                                />
                                <span className="font-medium text-gray-800">{item.label}</span>
                              </div>
                              <span className="text-gray-500 shrink-0 ml-2">{formatPrice(item.salePrice)}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. Chiết khấu theo số lượng */}
                  {promoType === "discount" && method === "product_qty" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-gray-700 font-medium mb-1">Số lượng mua từ</label>
                        <input
                          type="number"
                          min={1}
                          value={minQty}
                          onChange={(e) => setMinQty(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-medium mb-1">Chiết khấu</label>
                        <div className="flex">
                          <input
                            type="number"
                            min={0}
                            value={discountValue}
                            onChange={(e) => setDiscountValue(e.target.value)}
                            className="flex-1 border border-gray-300 rounded-l-lg px-3 py-2 text-sm focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setDiscountUnit("amount")}
                            className={`px-3 py-2 border-y border-r text-xs font-semibold cursor-pointer ${
                              discountUnit === "amount"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 text-gray-600 border-gray-300"
                            }`}
                          >
                            đ
                          </button>
                          <button
                            type="button"
                            onClick={() => setDiscountUnit("percent")}
                            className={`px-3 py-2 border-y border-r rounded-r-lg text-xs font-semibold cursor-pointer ${
                              discountUnit === "percent"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 text-gray-600 border-gray-300"
                            }`}
                          >
                            %
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 5. Khuyến mãi tặng sản phẩm (Ảnh 7) */}
                  {promoType === "gift" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="border border-gray-200 rounded-lg p-3 space-y-2">
                        <div className="font-semibold text-gray-700">Sản phẩm mua</div>
                        <select
                          value={giftBuyProductId}
                          onChange={(e) => setGiftBuyProductId(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-2.5 py-2 text-xs bg-white"
                        >
                          {inventory.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">SL mua:</span>
                          <input
                            type="number"
                            min={1}
                            value={giftBuyQty}
                            onChange={(e) => setGiftBuyQty(e.target.value)}
                            className="w-20 border border-gray-300 rounded px-2 py-1 text-center"
                          />
                        </div>
                      </div>

                      <div className="border border-gray-200 rounded-lg p-3 space-y-2">
                        <div className="font-semibold text-gray-700">Sản phẩm tặng</div>
                        <select
                          value={giftGiveProductId}
                          onChange={(e) => setGiftGiveProductId(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-2.5 py-2 text-xs bg-white"
                        >
                          {inventory.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">SL tặng:</span>
                          <input
                            type="number"
                            min={1}
                            value={giftGiveQty}
                            onChange={(e) => setGiftGiveQty(e.target.value)}
                            className="w-20 border border-gray-300 rounded px-2 py-1 text-center"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right 1/3 (Ảnh 3, 5, 7) */}
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3 text-xs">
                <div className="font-bold text-gray-800 text-sm">
                  Thời gian áp dụng <span className="text-red-500">*</span>
                </div>
                <div>
                  <label className="block text-gray-600 mb-1">Từ ngày</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 mb-1">Đến ngày</label>
                  <input
                    type="date"
                    disabled={noEndDate}
                    value={noEndDate ? "" : endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm disabled:bg-gray-100"
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noEndDate}
                    onChange={(e) => setNoEndDate(e.target.checked)}
                    className="accent-blue-600 cursor-pointer"
                  />
                  <span>Không cần ngày kết thúc</span>
                </label>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2.5 text-xs">
                <div className="font-bold text-gray-800 text-sm">
                  Cửa hàng áp dụng <span className="text-red-500">*</span>
                </div>
                <select
                  disabled
                  value="Chi nhánh Hà Nội"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-700"
                >
                  <option value="Chi nhánh Hà Nội">Chi nhánh Hà Nội</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2.5 text-xs">
                <div className="font-bold text-gray-800 text-sm">
                  Nguồn đơn hàng áp dụng <span className="text-red-500">*</span>
                </div>
                <label className="inline-flex items-center gap-1.5 text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allSources}
                    onChange={(e) => setAllSources(e.target.checked)}
                    className="accent-blue-600 cursor-pointer"
                  />
                  <span>Áp dụng toàn bộ nguồn đơn hàng</span>
                </label>
                {!allSources && (
                  <select
                    value={selectedSource}
                    onChange={(e) => setSelectedSource(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    {ORDER_SOURCES.filter((s) => s !== "Order").map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2.5 text-xs">
                <div className="font-bold text-gray-800 text-sm">
                  Đối tượng khách hàng áp dụng <span className="text-red-500">*</span>
                </div>
                <label className="inline-flex items-center gap-1.5 text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allCustomers}
                    onChange={(e) => setAllCustomers(e.target.checked)}
                    className="accent-blue-600 cursor-pointer"
                  />
                  <span>Áp dụng toàn bộ khách hàng</span>
                </label>
                {!allCustomers && (
                  <select
                    value={customerGroup}
                    onChange={(e) => setCustomerGroup(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="Thành viên">Khách hàng thành viên</option>
                    <option value="Khách lẻ">Khách lẻ</option>
                  </select>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── VIEW: DANH SÁCH KHUYẾN MÃI & XẢ HÀNG ───────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-xl font-bold text-gray-800">Khuyến mãi &amp; Xả hàng</h1>
          {isAdmin ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetForm("discount", true);
                  setView("create");
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Flame className="w-4 h-4" /> Tạo Flash Sale Xả Kho
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalPromoType("");
                  setShowTypeModal(true);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tạo khuyến mãi
              </button>
            </div>
          ) : (
            <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 border border-gray-200">
              Chế độ xem (Chỉ Admin được tạo / sửa khuyến mãi)
            </span>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-5 space-y-5">
        {/* Danh sách khuyến mãi */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-200 flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-60">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm mã khuyến mãi, tên chương trình..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white cursor-pointer"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="active">Đang áp dụng</option>
              <option value="draft">Bản nháp</option>
              <option value="inactive">Ngưng áp dụng</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-semibold">
                <tr>
                  <th className="text-left px-5 py-3">Mã CT</th>
                  <th className="text-left px-5 py-3">Tên chương trình</th>
                  <th className="text-left px-5 py-3">Phương thức áp dụng</th>
                  <th className="text-center px-5 py-3">Mức ưu đãi</th>
                  <th className="text-center px-5 py-3">Đã dùng</th>
                  <th className="text-center px-5 py-3">Trạng thái</th>
                  {isAdmin && <th className="text-center px-5 py-3 w-28">Thao tác</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPromotions.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6} className="py-14 text-center text-gray-400">
                      <Tag className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                      Chưa có chương trình khuyến mãi nào
                    </td>
                  </tr>
                ) : (
                  filteredPromotions.map((p) => {
                    const st = STATUS_MAP[p.status] || STATUS_MAP.draft;
                    const valueStr =
                      p.promoType === "gift"
                        ? "Tặng sản phẩm"
                        : p.discountUnit === "percent"
                        ? `-${p.discountValue}%`
                        : `-${formatPrice(p.discountValue)}`;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => { if (isAdmin) handleEditPromotion(p); }}
                        className={`hover:bg-blue-50/30 transition ${isAdmin ? "cursor-pointer" : ""}`}
                      >
                        <td className="px-5 py-3.5 font-mono font-bold text-blue-600">{p.code}</td>
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-gray-800">{p.name}</div>
                          {p.description && <div className="text-xs text-gray-400">{p.description}</div>}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-600">{getMethodLabel(p.method)}</td>
                        <td className="px-5 py-3.5 text-center font-bold text-emerald-600">{valueStr}</td>
                        <td className="px-5 py-3.5 text-center text-xs text-gray-600">
                          {p.usedCount || 0} / {p.unlimitedUsage ? "∞" : p.maxUsage}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${st.cls}`}>
                            {st.label}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="px-5 py-3.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => handleToggleStatus(e, p)}
                                className={`cursor-pointer ${
                                  p.status === "active"
                                    ? "text-emerald-600 hover:text-amber-600"
                                    : "text-gray-400 hover:text-emerald-600"
                                }`}
                                title={p.status === "active" ? "Ngưng áp dụng" : "Kích hoạt"}
                              >
                                <Power className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditPromotion(p);
                                }}
                                className="text-gray-400 hover:text-blue-600 cursor-pointer"
                                title="Chỉnh sửa"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeletePromo(e, p.id)}
                                className="text-gray-400 hover:text-red-500 cursor-pointer"
                                title="Xóa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal "Vui lòng chọn loại khuyến mãi" (Ảnh 1 & 2) */}
      {showTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Vui lòng chọn loại khuyến mãi</h3>
              <button
                type="button"
                onClick={() => setShowTypeModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <select
                value={modalPromoType}
                onChange={(e) => setModalPromoType(e.target.value)}
                className="w-full border border-blue-500 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-200 cursor-pointer"
              >
                <option value="">Chọn loại khuyến mãi</option>
                <option value="discount">Khuyến mãi chiết khấu</option>
                <option value="gift">Khuyến mãi tặng sản phẩm</option>
              </select>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTypeModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Thoát
                </button>
                <button
                  type="button"
                  onClick={handleOpenCreateFromModal}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Chọn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
