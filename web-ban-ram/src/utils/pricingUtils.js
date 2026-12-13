/**
 * Tiện ích tính toán giá theo công thức chuẩn:
 * 1. Giá nhập thực tế = Đơn giá NCC - Chiết khấu + (Tổng chi phí nhập hàng / Tổng số lượng)
 * 2. Giá bán lẻ = Giá vốn / (1 - %margin mong muốn)
 */

export const POPULAR_MARGINS = [10, 15, 20, 25, 30, 35, 40];

/**
 * Tính Giá nhập thực tế (Giá vốn / Landed Cost)
 * Công thức: Giá nhập thực tế = Đơn giá NCC - Chiết khấu + (Tổng chi phí nhập hàng / Tổng số lượng)
 */
export function calculateActualCostPrice({
  supplierPrice = 0,
  discount = 0,
  discountPercent = 0,
  totalShippingCost = 0,
  totalQuantity = 1,
}) {
  const p = Number(supplierPrice) || 0;
  let discAmount = Number(discount) || 0;
  if (!discAmount && discountPercent) {
    discAmount = (p * Number(discountPercent)) / 100;
  }
  const qty = Math.max(1, Number(totalQuantity) || 1);
  const allocatedCost = Math.round((Number(totalShippingCost) || 0) / qty);

  const actualCost = Math.max(0, p - discAmount + allocatedCost);
  return actualCost;
}

/**
 * Tính Giá bán lẻ theo công thức:
 * Giá bán lẻ = Giá vốn / (1 - %margin mong muốn)
 */
export function calculateRetailPrice(costPrice = 0, marginPercent = 20) {
  const cost = Number(costPrice) || 0;
  const margin = Number(marginPercent) || 0;
  if (cost <= 0) return 0;
  if (margin >= 100) return cost;
  const rate = margin / 100;
  const price = cost / (1 - rate);
  // Làm tròn đến hàng nghìn (ví dụ: 990.000)
  return Math.round(price / 1000) * 1000;
}

/**
 * Tính % margin thực tế từ Giá bán lẻ và Giá vốn
 * Công thức: Margin % = ((Giá bán lẻ - Giá vốn) / Giá bán lẻ) * 100
 */
export function calculateMarginPercent(salePrice = 0, costPrice = 0) {
  const sale = Number(salePrice) || 0;
  const cost = Number(costPrice) || 0;
  if (sale <= 0) return 0;
  const margin = ((sale - cost) / sale) * 100;
  return Math.round(margin * 10) / 10;
}
