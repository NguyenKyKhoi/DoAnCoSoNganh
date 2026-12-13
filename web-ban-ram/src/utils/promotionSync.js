import { getStoredInventory, getDaysInStock } from "./inventorySync";

const PROMOTIONS_STORAGE_KEY = "ram_promotions";
const PROMOTIONS_SEEDED_KEY = "ram_promotions_seeded_v1";

export const DISCOUNT_METHODS = [
  {
    id: "clearance_ddr3_old",
    label: "Xả kho theo nhóm chuẩn RAM / Hàng tồn lâu (> 90 ngày)",
    description: "Áp dụng cho RAM DDR3 hoặc các lô RAM lưu kho lâu ngày để thu hồi vốn",
  },
  {
    id: "order_total",
    label: "Chiết khấu theo tổng giá trị đơn hàng",
    description: "Giảm theo % hoặc VNĐ khi đơn đạt mức giá trị tối thiểu",
  },
  {
    id: "specific_product",
    label: "Chiết khấu theo từng sản phẩm",
    description: "Chọn đích danh các mẫu RAM được giảm giá",
  },
  {
    id: "product_qty",
    label: "Chiết khấu theo số lượng sản phẩm",
    description: "Mua từ nhiều thanh RAM trở lên được giảm thêm",
  },
];

export const GIFT_METHODS = [
  {
    id: "buy_x_get_y",
    label: "Khuyến mãi mua đích danh tặng đích danh",
    description: "Mua sản phẩm RAM chỉ định sẽ được tặng kèm sản phẩm / phụ kiện",
  },
];

const DEFAULT_PROMOTIONS = [
  {
    id: "PROMO_XAKHO40",
    code: "XAKHO40",
    name: "Flash Sale Xả Kho Cắt Lỗ",
    description: "Xả hàng tồn đọng thu hồi vốn tái đầu tư RAM DDR5 mới",
    promoType: "discount", // "discount" | "gift"
    method: "clearance_ddr3_old",
    clearanceTarget: "ddr3_or_90", // "ddr3" | "over_90" | "ddr3_or_90"
    discountUnit: "percent", // "percent" | "amount"
    discountValue: 40,
    maxDiscount: 0,
    minOrder: 0,
    minQty: 1,
    targetProductIds: [],
    giftBuyProductId: "",
    giftBuyQty: 1,
    giftGiveProductId: "",
    giftGiveQty: 1,
    unlimitedUsage: true,
    maxUsage: 0,
    usedCount: 0,
    noEndDate: true,
    startDate: "2026-11-01",
    endDate: "",
    branch: "Chi nhánh Hà Nội",
    allSources: true,
    sources: [],
    allCustomers: true,
    customerGroup: "",
    status: "active", // "active" | "draft" | "inactive"
    createdAt: "27/11/2026 08:00",
  },
  {
    id: "PROMO_RAM50K",
    code: "RAM50K",
    name: "Ưu đãi nâng cấp RAM 50K",
    description: "Giảm 50.000đ cho đơn từ 500.000đ",
    promoType: "discount",
    method: "order_total",
    clearanceTarget: "ddr3_or_90",
    discountUnit: "amount",
    discountValue: 50000,
    maxDiscount: 0,
    minOrder: 500000,
    minQty: 1,
    targetProductIds: [],
    unlimitedUsage: true,
    maxUsage: 0,
    usedCount: 0,
    noEndDate: true,
    startDate: "2026-11-01",
    endDate: "",
    branch: "Chi nhánh Hà Nội",
    allSources: true,
    sources: [],
    allCustomers: true,
    customerGroup: "",
    status: "active",
    createdAt: "20/11/2026 09:00",
  },
  {
    id: "PROMO_GIAM10",
    code: "GIAM10",
    name: "Giảm 10% toàn bộ RAM",
    description: "Giảm 10% tối đa 200.000đ cho khách hàng thành viên",
    promoType: "discount",
    method: "order_total",
    clearanceTarget: "ddr3_or_90",
    discountUnit: "percent",
    discountValue: 10,
    maxDiscount: 200000,
    minOrder: 0,
    minQty: 1,
    targetProductIds: [],
    unlimitedUsage: true,
    maxUsage: 0,
    usedCount: 0,
    noEndDate: true,
    startDate: "2026-11-01",
    endDate: "",
    branch: "Chi nhánh Hà Nội",
    allSources: true,
    sources: [],
    allCustomers: true,
    customerGroup: "",
    status: "active",
    createdAt: "20/11/2026 09:00",
  },
  {
    id: "PROMO_VIP100K",
    code: "VIP100K",
    name: "Ưu đãi đơn lớn 100K",
    description: "Giảm 100.000đ cho đơn từ 1.500.000đ",
    promoType: "discount",
    method: "order_total",
    clearanceTarget: "ddr3_or_90",
    discountUnit: "amount",
    discountValue: 100000,
    maxDiscount: 0,
    minOrder: 1500000,
    minQty: 1,
    targetProductIds: [],
    unlimitedUsage: true,
    maxUsage: 0,
    usedCount: 0,
    noEndDate: true,
    startDate: "2026-11-01",
    endDate: "",
    branch: "Chi nhánh Hà Nội",
    allSources: true,
    sources: [],
    allCustomers: true,
    customerGroup: "",
    status: "active",
    createdAt: "20/11/2026 09:00",
  },
];

export function getStoredPromotions() {
  try {
    const saved = localStorage.getItem(PROMOTIONS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    if (!localStorage.getItem(PROMOTIONS_SEEDED_KEY)) {
      localStorage.setItem(PROMOTIONS_STORAGE_KEY, JSON.stringify(DEFAULT_PROMOTIONS));
      localStorage.setItem(PROMOTIONS_SEEDED_KEY, "true");
      return DEFAULT_PROMOTIONS;
    }
  } catch (e) {}
  return DEFAULT_PROMOTIONS;
}

export function saveStoredPromotions(list) {
  try {
    localStorage.setItem(PROMOTIONS_STORAGE_KEY, JSON.stringify(list));
    localStorage.setItem(PROMOTIONS_SEEDED_KEY, "true");
    window.dispatchEvent(new Event("promotions_updated"));
  } catch (e) {}
}

export function incrementPromoUsage(code) {
  if (!code) return;
  const list = getStoredPromotions();
  const next = list.map((p) =>
    p.code.toUpperCase() === String(code).trim().toUpperCase()
      ? { ...p, usedCount: (Number(p.usedCount) || 0) + 1 }
      : p
  );
  saveStoredPromotions(next);
}

/**
 * Kiểm tra 1 sản phẩm có thuộc nhóm hàng xả kho theo chuẩn RAM hoặc số ngày lưu kho hay không
 */
export function isProductStagnantOrDDR3(product, target = "ddr3_or_90", minDays = 90) {
  if (!product) return false;
  const typeUpper = String(product.type || "").toUpperCase();
  const nameUpper = String(product.name || "").toUpperCase();
  const isDDR3 = typeUpper === "DDR3" || nameUpper.includes("DDR3");
  const isDDR4 = typeUpper === "DDR4" || nameUpper.includes("DDR4");
  const isDDR5 = typeUpper === "DDR5" || nameUpper.includes("DDR5");
  const days = getDaysInStock(product);
  const isOverDays = days > (Number(minDays) || 90);

  if (target === "all_ram") return true;
  if (target === "ddr3") return isDDR3;
  if (target === "ddr4") return isDDR4;
  if (target === "ddr5") return isDDR5;
  if (target === "ddr4_and_days") return isDDR4 || isOverDays;
  if (target === "ddr5_and_days") return isDDR5 || isOverDays;
  if (target === "over_90" || target === "over_days") return isOverDays;
  return isDDR3 || isOverDays;
}

/**
 * Thống kê các sản phẩm tồn kho thuộc diện xả hàng (DDR3 hoặc lưu kho > 90 ngày)
 */
export function getStagnantInventorySummary() {
  const inv = getStoredInventory();
  const matched = inv.filter((p) => isProductStagnantOrDDR3(p, "ddr3_or_90") && (Number(p.stockQty) || 0) > 0);
  const totalQty = matched.reduce((s, p) => s + (Number(p.stockQty) || 0), 0);
  const totalCostCapital = matched.reduce(
    (s, p) => s + (Number(p.stockQty) || 0) * (Number(p.costPrice) || Math.round((Number(p.salePrice) || 0) * 0.72)),
    0
  );
  return {
    products: matched,
    productCount: matched.length,
    totalQty,
    totalCostCapital,
  };
}

/**
 * Tính giảm giá cho giỏ hàng dựa trên danh sách khuyến mãi đang kích hoạt
 */
export function evaluatePromoForCart(promoCode, subtotal, cartItems = []) {
  const list = getStoredPromotions();
  const found = list.find(
    (p) => p.code.toUpperCase() === String(promoCode || "").trim().toUpperCase()
  );

  if (!found) {
    return { valid: false, discount: 0, message: "Mã khuyến mãi không tồn tại!" };
  }
  if (found.status !== "active") {
    return { valid: false, discount: 0, message: `Chương trình "${found.name}" hiện đang tạm ngưng hoặc chưa kích hoạt!` };
  }
  if (!found.unlimitedUsage && (Number(found.usedCount) || 0) >= (Number(found.maxUsage) || 0)) {
    return { valid: false, discount: 0, message: `Mã ${found.code} đã hết lượt sử dụng!` };
  }
  if (found.promoType === "gift") {
    return { valid: false, discount: 0, message: `Mã ${found.code} là chương trình tặng quà, không trừ tiền trực tiếp.` };
  }

  let eligibleAmount = subtotal;
  const totalQty = cartItems.reduce((s, it) => s + (Number(it.quantity) || 0), 0);

  if (found.method === "order_total") {
    const minOrder = Number(found.minOrder) || 0;
    if (subtotal < minOrder) {
      return {
        valid: false,
        discount: 0,
        message: `Mã ${found.code} yêu cầu đơn tối thiểu ${minOrder.toLocaleString("vi-VN")} đ`,
      };
    }
  } else if (found.method === "product_qty") {
    const minQty = Number(found.minQty) || 2;
    if (totalQty < minQty) {
      return {
        valid: false,
        discount: 0,
        message: `Mã ${found.code} yêu cầu mua từ ${minQty} sản phẩm trở lên`,
      };
    }
  } else if (found.method === "clearance_ddr3_old") {
    const inv = getStoredInventory();
    const target = found.clearanceTarget || "ddr3_or_90";
    const minDays = Number(found.clearanceDays) || 90;
    const eligibleItems = cartItems.filter((it) => {
      const invMatch = inv.find((p) => String(p.id) === String(it.id) || String(p.id) === String(it.productId));
      return isProductStagnantOrDDR3(invMatch || it, target, minDays);
    });
    if (eligibleItems.length === 0) {
      const targetDesc =
        target === "ddr3"
          ? "nhóm RAM DDR3"
          : target === "ddr4"
          ? "nhóm RAM DDR4"
          : target === "ddr5"
          ? "nhóm RAM DDR5"
          : target === "ddr4_and_days"
          ? `nhóm RAM DDR4 hoặc RAM lưu kho > ${minDays} ngày`
          : target === "ddr5_and_days"
          ? `nhóm RAM DDR5 hoặc RAM lưu kho > ${minDays} ngày`
          : target === "all_ram"
          ? "sản phẩm RAM"
          : target === "over_90" || target === "over_days"
          ? `RAM lưu kho > ${minDays} ngày`
          : `nhóm RAM DDR3 hoặc RAM lưu kho > ${minDays} ngày`;
      return {
        valid: false,
        discount: 0,
        message: `Mã ${found.code} chỉ áp dụng cho ${targetDesc}!`,
      };
    }
    eligibleAmount = eligibleItems.reduce(
      (s, it) => s + (Number(it.price) || 0) * (Number(it.quantity) || 0),
      0
    );
  } else if (found.method === "specific_product") {
    const targetIds = (found.targetProductIds || []).map(String);
    const eligibleItems = cartItems.filter(
      (it) =>
        targetIds.includes(String(it.id)) ||
        (it.variantId && targetIds.includes(String(it.variantId))) ||
        (it.sku && targetIds.includes(String(it.sku))) ||
        targetIds.includes(String(it.productId))
    );
    if (eligibleItems.length === 0) {
      return {
        valid: false,
        discount: 0,
        message: `Giỏ hàng chưa có sản phẩm thuộc chương trình ${found.code}!`,
      };
    }
    eligibleAmount = eligibleItems.reduce(
      (s, it) => s + (Number(it.price) || 0) * (Number(it.quantity) || 0),
      0
    );
  }

  let discount =
    found.discountUnit === "percent"
      ? Math.round((eligibleAmount * (Number(found.discountValue) || 0)) / 100)
      : Number(found.discountValue) || 0;

  if (Number(found.maxDiscount) > 0) {
    discount = Math.min(discount, Number(found.maxDiscount));
  }
  discount = Math.min(discount, eligibleAmount);

  return {
    valid: true,
    discount,
    promo: found,
    message: `Đã áp dụng ${found.code} (-${discount.toLocaleString("vi-VN")} đ)`,
  };
}
