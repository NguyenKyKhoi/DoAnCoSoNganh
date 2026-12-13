const PROFILE_PREFIX = "ram_customer_profile_";
const POINTS_PREFIX = "ram_customer_points_";

export const PROMO_CODES = [
  {
    code: "RAM50K",
    label: "Giảm 50.000đ",
    type: "fixed",
    value: 50000,
    minOrder: 500000,
    description: "Áp dụng cho đơn từ 500.000đ",
  },
  {
    code: "GIAM10",
    label: "Giảm 10% (tối đa 200k)",
    type: "percent",
    value: 10,
    maxDiscount: 200000,
    minOrder: 0,
    description: "Giảm 10% tối đa 200.000đ",
  },
  {
    code: "VIP100K",
    label: "Giảm 100.000đ",
    type: "fixed",
    value: 100000,
    minOrder: 1500000,
    description: "Áp dụng cho đơn từ 1.500.000đ",
  },
];

export function calculatePromoDiscount(promoCode, subtotal) {
  const found = PROMO_CODES.find(
    (p) => p.code.toUpperCase() === String(promoCode || "").trim().toUpperCase()
  );
  if (!found) return { valid: false, discount: 0, message: "Mã khuyến mãi không hợp lệ!" };
  if (subtotal < found.minOrder) {
    return {
      valid: false,
      discount: 0,
      message: `Mã ${found.code} yêu cầu đơn tối thiểu ${found.minOrder.toLocaleString("vi-VN")} đ`,
    };
  }
  let discount =
    found.type === "percent"
      ? Math.round((subtotal * found.value) / 100)
      : found.value;
  if (found.maxDiscount) discount = Math.min(discount, found.maxDiscount);
  discount = Math.min(discount, subtotal);
  return { valid: true, discount, promo: found, message: `Đã áp dụng mã ${found.code} (-${discount.toLocaleString("vi-VN")} đ)` };
}

export function getCustomerProfile(username) {
  if (!username) return null;
  try {
    const raw = localStorage.getItem(`${PROFILE_PREFIX}${username}`);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveCustomerProfile(username, profile) {
  if (!username) return;
  try {
    localStorage.setItem(`${PROFILE_PREFIX}${username}`, JSON.stringify(profile));
  } catch (e) {}
}

export function getCustomerPoints(username) {
  if (!username) return 0;
  try {
    const raw = localStorage.getItem(`${POINTS_PREFIX}${username}`);
    if (raw === null) return 20; // Tặng 20 điểm khởi đầu cho tài khoản thành viên
    const parsed = Number(raw);
    return isNaN(parsed) ? 0 : Math.max(0, parsed);
  } catch (e) {
    return 0;
  }
}

export function saveCustomerPoints(username, points) {
  if (!username) return;
  try {
    localStorage.setItem(`${POINTS_PREFIX}${username}`, String(Math.max(0, Math.floor(points))));
  } catch (e) {}
}
