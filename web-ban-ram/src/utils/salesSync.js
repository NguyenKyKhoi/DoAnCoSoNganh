import { getStoredInventory, saveStoredInventory } from "./inventorySync";
import { REALISTIC_CUSTOMERS, REALISTIC_ORDERS, REALISTIC_RETURNS } from "../data/realisticSeedData";

const ORDERS_STORAGE_KEY = "ram_sales_orders";
const ORDERS_SEEDED_KEY = "ram_sales_orders_seeded_2026_v5";
const RETURNS_STORAGE_KEY = "ram_customer_returns";
const RETURNS_SEEDED_KEY = "ram_customer_returns_seeded_2026_v1";
const CUSTOMERS_STORAGE_KEY = "ram_customers";
const CUSTOMERS_SEEDED_KEY = "ram_customers_seeded_2026_v1";

const INITIAL_ORDERS = [
  {
    id: "HIST_2026_11",
    code: "SON26118",
    source: "Website",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "Chuyển khoản",
    amountPaid: 3690000,
    shippingMethod: "Đẩy qua hãng vận chuyển",
    shippingLabel: "Giao Hàng Nhanh (GHN)",
    customerName: "Nguyễn Văn A",
    customerPhone: "09123456789",
    customerAddress: "12 Nguyễn Trãi, Thanh Xuân, Hà Nội",
    items: [
      {
        id: "SP003",
        productId: "SP003",
        variantId: "VAR-SP003-1",
        sku: "RAM-GSKILL-DDR5-32GB",
        name: "RAM G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz",
        price: 3690000,
        costPrice: 2700000,
        quantity: 1,
        lineTotal: 3690000,
      },
    ],
    subtotal: 3690000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 25000,
    totalAmount: 3715000,
    totalCost: 2700000,
    profit: 990000,
    createdAt: "28/11/2026 10:15",
    createdBy: "khachhang",
  },
  {
    id: "HIST_2026_10",
    code: "SON26107",
    source: "Tại quầy (POS)",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "Tiền mặt",
    amountPaid: 7490000,
    shippingMethod: "Nhận tại cửa hàng",
    shippingLabel: "Nhận tại cửa hàng",
    customerName: "Anh Hùng Studio",
    customerPhone: "09887776661",
    customerAddress: "Cầu Giấy, Hà Nội",
    items: [
      {
        id: "SP006",
        productId: "SP006",
        variantId: "VAR-SP006-1",
        sku: "RAM-CORSAIR-DOM-64GB",
        name: "RAM Corsair Dominator Titanium 64GB (2x32GB) DDR5 6400MHz",
        price: 7490000,
        costPrice: 5500000,
        quantity: 1,
        lineTotal: 7490000,
      },
    ],
    subtotal: 7490000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 0,
    totalAmount: 7490000,
    totalCost: 5500000,
    profit: 1990000,
    createdAt: "20/10/2026 15:40",
    createdBy: "admin",
  },
  {
    id: "HIST_2026_08",
    code: "SON26086",
    source: "Facebook",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "COD",
    amountPaid: 1612000,
    shippingMethod: "Đẩy qua hãng vận chuyển",
    shippingLabel: "Giao Hàng Tiết Kiệm (GHTK)",
    customerName: "Chị Lan",
    customerPhone: "09775554442",
    customerAddress: "Đống Đa, Hà Nội",
    items: [
      {
        id: "SP005",
        productId: "SP005",
        variantId: "VAR-SP005-1",
        sku: "RAM-CRUCIAL-LT-DDR5-16GB",
        name: "RAM Laptop Crucial 16GB DDR5 5600MHz SODIMM",
        price: 1590000,
        costPrice: 1150000,
        quantity: 1,
        lineTotal: 1590000,
      },
    ],
    subtotal: 1590000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 22000,
    totalAmount: 1612000,
    totalCost: 1150000,
    profit: 440000,
    createdAt: "15/08/2026 14:20",
    createdBy: "admin",
  },
  {
    id: "HIST_2026_04",
    code: "SON26045",
    source: "Website",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "Chuyển khoản",
    amountPaid: 3116000,
    shippingMethod: "Đẩy qua hãng vận chuyển",
    shippingLabel: "Ninja Van",
    customerName: "Anh Tuấn IT",
    customerPhone: "09345678901",
    customerAddress: "Hai Bà Trưng, Hà Nội",
    items: [
      {
        id: "SP001",
        productId: "SP001",
        variantId: "VAR-SP001-2",
        sku: "RAM-KINGSTON-DDR4-16GB",
        name: "RAM Kingston Fury Beast 16GB (1x16GB) DDR4 3200MHz",
        price: 1550000,
        costPrice: 1120000,
        quantity: 2,
        lineTotal: 3100000,
      },
    ],
    subtotal: 3100000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 16000,
    totalAmount: 3116000,
    totalCost: 2240000,
    profit: 860000,
    createdAt: "10/04/2026 11:05",
    createdBy: "Website",
  },
  {
    id: "HIST_2026_01",
    code: "SON26014",
    source: "Zalo",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "COD",
    amountPaid: 2722000,
    shippingMethod: "Đẩy qua hãng vận chuyển",
    shippingLabel: "Giao Hàng Tiết Kiệm (GHTK)",
    customerName: "Nguyễn Minh Khôi",
    customerPhone: "09098887771",
    customerAddress: "Ba Đình, Hà Nội",
    items: [
      {
        id: "SP004",
        productId: "SP004",
        variantId: "VAR-SP004-2",
        sku: "RAM-KINGSTON-LT-DDR4-16GB",
        name: "RAM Laptop Kingston 16GB DDR4 3200MHz SODIMM",
        price: 1350000,
        costPrice: 980000,
        quantity: 2,
        lineTotal: 2700000,
      },
    ],
    subtotal: 2700000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 22000,
    totalAmount: 2722000,
    totalCost: 1960000,
    profit: 740000,
    createdAt: "18/01/2026 16:45",
    createdBy: "admin",
  },
  {
    id: "HIST_2025_10",
    code: "SON25103",
    source: "Tại quầy (POS)",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "Tiền mặt",
    amountPaid: 3150000,
    shippingMethod: "Nhận tại cửa hàng",
    shippingLabel: "Nhận tại cửa hàng",
    customerName: "Trần Quốc Bảo",
    customerPhone: "09112233445",
    customerAddress: "Hoàn Kiếm, Hà Nội",
    items: [
      {
        id: "SP002",
        productId: "SP002",
        variantId: "VAR-SP002-2",
        sku: "RAM-CORSAIR-DDR4-32GB",
        name: "RAM Corsair Vengeance RGB RS 32GB (2x16GB) DDR4 3600MHz",
        price: 3150000,
        costPrice: 2300000,
        quantity: 1,
        lineTotal: 3150000,
      },
    ],
    subtotal: 3150000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 0,
    totalAmount: 3150000,
    totalCost: 2300000,
    profit: 850000,
    createdAt: "14/10/2025 09:30",
    createdBy: "admin",
  },
  {
    id: "HIST_2025_06",
    code: "SON25062",
    source: "Website",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "COD",
    amountPaid: 1566000,
    shippingMethod: "Đẩy qua hãng vận chuyển",
    shippingLabel: "Ninja Van",
    customerName: "Lê Thị Hương",
    customerPhone: "09667788990",
    customerAddress: "Hà Đông, Hà Nội",
    items: [
      {
        id: "SP001",
        productId: "SP001",
        variantId: "VAR-SP001-2",
        sku: "RAM-KINGSTON-DDR4-16GB",
        name: "RAM Kingston Fury Beast 16GB (1x16GB) DDR4 3200MHz",
        price: 1550000,
        costPrice: 1120000,
        quantity: 1,
        lineTotal: 1550000,
      },
    ],
    subtotal: 1550000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 16000,
    totalAmount: 1566000,
    totalCost: 1120000,
    profit: 430000,
    createdAt: "22/06/2025 13:10",
    createdBy: "Website",
  },
  {
    id: "HIST_2025_02",
    code: "SON25021",
    source: "Tại quầy (POS)",
    branch: "Chi nhánh Hà Nội",
    pricePolicy: "Giá bán lẻ",
    taxPolicy: "Giá đã bao gồm thuế",
    status: "completed",
    stockDeducted: true,
    paymentStatus: "paid",
    paymentMethod: "Tiền mặt",
    amountPaid: 1500000,
    shippingMethod: "Nhận tại cửa hàng",
    shippingLabel: "Nhận tại cửa hàng",
    customerName: "Phạm Đức Anh",
    customerPhone: "09445566778",
    customerAddress: "Thanh Xuân, Hà Nội",
    items: [
      {
        id: "SP001",
        productId: "SP001",
        variantId: "VAR-SP001-1",
        sku: "RAM-KINGSTON-DDR4-8GB",
        name: "RAM Kingston Fury Beast 8GB (1x8GB) DDR4 3200MHz",
        price: 750000,
        costPrice: 540000,
        quantity: 2,
        lineTotal: 1500000,
      },
    ],
    subtotal: 1500000,
    vatAmount: 0,
    discountAmount: 0,
    shippingFee: 0,
    totalAmount: 1500000,
    totalCost: 1080000,
    profit: 420000,
    createdAt: "18/02/2025 10:00",
    createdBy: "admin",
  },
];

export const ORDER_SOURCES = [
  "Website",
  "Facebook",
  "Zalo",
  "Hotline",
  "Tại quầy (POS)",
  "Order",
];

export const SHIPPING_CARRIERS = [
  { id: "ninja_van", name: "Ninja Van", eta: "1-2 ngày", fee: 16000 },
  { id: "ghtk", name: "Giao Hàng Tiết Kiệm (GHTK)", eta: "2-3 ngày", fee: 22000 },
  { id: "ghn", name: "Giao Hàng Nhanh (GHN)", eta: "1-2 ngày", fee: 25000 },
  { id: "pickup", name: "Nhận tại cửa hàng", eta: "Trong ngày", fee: 0 },
];

export const VIETNAM_AREAS = [
  "Hà Nội - Quận Ba Đình",
  "Hà Nội - Quận Hoàn Kiếm",
  "Hà Nội - Quận Đống Đa",
  "Hà Nội - Quận Cầu Giấy",
  "Hà Nội - Quận Thanh Xuân",
  "Hà Nội - Quận Hà Đông",
  "Hà Nội - Quận Hai Bà Trưng",
  "Hà Nội - Quận Hoàng Mai",
  "Hà Nội - Quận Long Biên",
  "Hà Nội - Quận Nam Từ Liêm",
  "Hà Nội - Quận Bắc Từ Liêm",
  "TP. Hồ Chí Minh - Quận 1",
  "TP. Hồ Chí Minh - Quận 3",
  "TP. Hồ Chí Minh - Quận 10",
  "TP. Hồ Chí Minh - TP. Thủ Đức",
  "Đà Nẵng - Quận Hải Châu",
  "Hải Phòng - Quận Ngô Quyền",
];

const INITIAL_CUSTOMERS = [
  {
    id: "KH00001",
    code: "KH00001",
    name: "Anh Nhật",
    phone: "0987678543",
    area: "Hà Nội - Quận Thanh Xuân",
    address: "12 Nguyễn Trãi",
    debt: 0,
  },
  {
    id: "KH00002",
    code: "KH00002",
    name: "Chị Minh",
    phone: "0987654456",
    area: "Hà Nội - Quận Hà Đông",
    address: "120 Mộ Lao",
    debt: 0,
  },
  {
    id: "KH00003",
    code: "KH00003",
    name: "Hoàng Anh",
    phone: "0944941292",
    area: "Hà Nội - Quận Cầu Giấy",
    address: "88 Xuân Thủy",
    debt: 0,
  },
  {
    id: "KH00004",
    code: "KH00004",
    name: "Bảo Anh",
    phone: "0938545647",
    area: "Hà Nội - Quận Đống Đa",
    address: "45 Chùa Bộc",
    debt: 0,
  },
];

export function getStoredCustomers() {
  try {
    const isSeeded = localStorage.getItem(CUSTOMERS_SEEDED_KEY);
    const saved = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (isSeeded && saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    const existing = saved ? JSON.parse(saved) : [];
    const existingList = Array.isArray(existing) ? existing : [];
    const existingIds = new Set(existingList.map((c) => String(c.id)));
    const merged = [
      ...existingList,
      ...REALISTIC_CUSTOMERS.filter((c) => !existingIds.has(String(c.id))),
    ];
    localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(merged));
    localStorage.setItem(CUSTOMERS_SEEDED_KEY, "true");
    return merged;
  } catch (e) {}
  return REALISTIC_CUSTOMERS;
}

export function saveCustomer(customer) {
  const list = getStoredCustomers();
  const nextNum = list.length + 1;
  const newCus = {
    id: customer.id || `KH${String(nextNum).padStart(5, "0")}`,
    code: customer.code?.trim() || `KH${String(nextNum).padStart(5, "0")}`,
    name: customer.name.trim(),
    phone: customer.phone.trim(),
    area: customer.area || "Hà Nội - Quận Thanh Xuân",
    address: customer.address?.trim() || "",
    debt: 0,
  };
  const updated = [newCus, ...list];
  localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(updated));
  return newCus;
}

export function getStoredOrders() {
  try {
    const isSeeded = localStorage.getItem(ORDERS_SEEDED_KEY);
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (isSeeded && saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    if (!isSeeded) {
      const existing = saved ? JSON.parse(saved) : [];
      const existingList = Array.isArray(existing) ? existing : [];
      const existingIds = new Set(existingList.map((o) => String(o.id)));
      const missingSamples = REALISTIC_ORDERS.filter((o) => !existingIds.has(String(o.id)));
      const merged = [...existingList, ...missingSamples];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(merged));
      localStorage.setItem(ORDERS_SEEDED_KEY, "true");
      return merged;
    }
  } catch (e) {}
  return REALISTIC_ORDERS;
}

export function saveStoredOrders(orders) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    localStorage.setItem(ORDERS_SEEDED_KEY, "true");
    window.dispatchEvent(new Event("sales_orders_updated"));
  } catch (e) {}
}

export function generateNextOrderCode(orders) {
  const nums = orders
    .map((o) => parseInt((o.code || "SON00000").replace(/\D/g, ""), 10))
    .filter((n) => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `SON${String(max + 1).padStart(5, "0")}`;
}

export function getStoredReturns() {
  try {
    const isSeeded = localStorage.getItem(RETURNS_SEEDED_KEY);
    const saved = localStorage.getItem(RETURNS_STORAGE_KEY);
    if (isSeeded && saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    if (!isSeeded) {
      const existing = saved ? JSON.parse(saved) : [];
      const existingList = Array.isArray(existing) ? existing : [];
      const existingIds = new Set(existingList.map((r) => String(r.id)));
      const merged = [
        ...existingList,
        ...REALISTIC_RETURNS.filter((r) => !existingIds.has(String(r.id))),
      ];
      localStorage.setItem(RETURNS_STORAGE_KEY, JSON.stringify(merged));
      localStorage.setItem(RETURNS_SEEDED_KEY, "true");
      return merged;
    }
  } catch (e) {}
  return REALISTIC_RETURNS;
}

export function saveStoredReturns(returns) {
  try {
    localStorage.setItem(RETURNS_STORAGE_KEY, JSON.stringify(returns));
    localStorage.setItem(RETURNS_SEEDED_KEY, "true");
    window.dispatchEvent(new Event("customer_returns_updated"));
  } catch (e) {}
}

export function generateNextReturnCode(returns) {
  const nums = returns
    .map((r) => parseInt((r.code || "SRN00000").replace(/\D/g, ""), 10))
    .filter((n) => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `SRN${String(max + 1).padStart(5, "0")}`;
}

export function formatDateTimeNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Điều chỉnh tồn kho theo Business Logic chuẩn:
 * - action === "reserve": Khách đặt hàng Online -> trừ availableQty (tạm giữ), tăng inTxQty, giữ nguyên stockQty.
 * - action === "issue": Xuất kho giao hàng / Bán tại quầy -> trừ stockQty thực tế (và cập nhật availableQty/inTxQty).
 * - action === "direct_sell": Bán tại quầy (POS) hoàn thành ngay -> trừ cả stockQty và availableQty.
 * - action === "release": Hủy đơn trước khi xuất kho -> nhả availableQty về lại, giảm inTxQty.
 * - action === "restock": Hủy/hoàn trả sau khi đã xuất kho -> cộng lại stockQty và availableQty.
 */
export function adjustInventoryForOrder(items, action) {
  if (!Array.isArray(items) || items.length === 0) return;
  const inv = getStoredInventory();

  // Mở rộng các gói Combo thành các linh kiện thành phần để cộng/trừ tồn kho chuẩn xác
  const expandedItems = [];
  items.forEach((it) => {
    const qty = Number(it.quantity) || 0;
    if (qty <= 0) return;
    if (it.isCombo && Array.isArray(it.comboItems) && it.comboItems.length > 0) {
      it.comboItems.forEach((ci) => {
        expandedItems.push({
          productId: ci.productId,
          id: ci.productId,
          sku: ci.sku,
          name: ci.name,
          quantity: qty * (Number(ci.qty) || 1),
        });
      });
    } else {
      expandedItems.push(it);
    }
  });

  expandedItems.forEach((it) => {
    const qty = Number(it.quantity) || 0;
    if (qty <= 0) return;

    for (const p of inv) {
      let matched = false;
      if (p.variants && p.variants.length > 0) {
        const v = p.variants.find(
          (vr) =>
            (it.variantId && String(vr.id) === String(it.variantId)) ||
            (it.id && String(vr.id) === String(it.id)) ||
            (it.sku && vr.sku && String(vr.sku).trim() === String(it.sku).trim()) ||
            (it.name && vr.name && vr.name.trim().toLowerCase() === it.name.trim().toLowerCase())
        );
        if (v) {
          const curStock = Number(v.stockQty) || 0;
          const curAvail = v.availableQty !== undefined ? Number(v.availableQty) : curStock;
          const curTx = Number(v.inTxQty) || 0;

          if (action === "reserve") {
            v.availableQty = Math.max(0, curAvail - qty);
            v.inTxQty = curTx + qty;
          } else if (action === "issue") {
            v.stockQty = Math.max(0, curStock - qty);
            v.inTxQty = Math.max(0, curTx - qty);
            v.availableQty = Math.min(v.stockQty, curAvail);
          } else if (action === "direct_sell") {
            v.stockQty = Math.max(0, curStock - qty);
            v.availableQty = Math.max(0, curAvail - qty);
          } else if (action === "release") {
            v.availableQty = Math.min(curStock, curAvail + qty);
            v.inTxQty = Math.max(0, curTx - qty);
          } else if (action === "restock") {
            v.stockQty = curStock + qty;
            v.availableQty = curAvail + qty;
          }

          p.stockQty = p.variants.reduce((s, x) => s + (Number(x.stockQty) || 0), 0);
          p.availableQty = p.variants.reduce(
            (s, x) => s + (x.availableQty !== undefined ? Number(x.availableQty) : Number(x.stockQty) || 0),
            0
          );
          matched = true;
          break;
        }
      }

      if (
        !matched &&
        (String(p.id) === String(it.productId || it.id) ||
          (it.sku && p.sku && String(p.sku).trim() === String(it.sku).trim()))
      ) {
        const curStock = Number(p.stockQty) || 0;
        const curAvail = p.availableQty !== undefined ? Number(p.availableQty) : curStock;
        const curTx = Number(p.inTxQty) || 0;

        if (action === "reserve") {
          p.availableQty = Math.max(0, curAvail - qty);
          p.inTxQty = curTx + qty;
        } else if (action === "issue") {
          p.stockQty = Math.max(0, curStock - qty);
          p.inTxQty = Math.max(0, curTx - qty);
          p.availableQty = Math.min(p.stockQty, curAvail);
        } else if (action === "direct_sell") {
          p.stockQty = Math.max(0, curStock - qty);
          p.availableQty = Math.max(0, curAvail - qty);
        } else if (action === "release") {
          p.availableQty = Math.min(curStock, curAvail + qty);
          p.inTxQty = Math.max(0, curTx - qty);
        } else if (action === "restock") {
          p.stockQty = curStock + qty;
          p.availableQty = curAvail + qty;
        }
        break;
      }
    }
  });

  saveStoredInventory(inv);
}

export function parseOrderDateISO(dateStr) {
  const s = String(dateStr || "").trim();
  if (!s) return "";
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const vnMatch = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (vnMatch) return `${vnMatch[3]}-${vnMatch[2]}-${vnMatch[1]}`;
  return "";
}

export function addDaysISO(isoDate, days) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function addMonthsISO(isoDate, months) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + months, d));
  return dt.toISOString().slice(0, 10);
}

export function formatISOToVN(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export function getOrderDueInfo(order) {
  if (!order || order.status === "cancelled") {
    return { dueDate: "", isOverdue: false, overdueDays: 0, isBadDebt: false };
  }
  const total = Number(order.totalAmount) || 0;
  const paid = order.paymentStatus === "paid" ? total : Math.min(total, Number(order.amountPaid) || 0);
  const remaining = Math.max(0, total - paid);

  if (remaining <= 0) {
    return { dueDate: order.nextDueDate || "", isOverdue: false, overdueDays: 0, isBadDebt: false };
  }

  const isInstallment =
    Boolean(order.installmentInfo) ||
    String(order.paymentMethod || "").toLowerCase().includes("trả góp");
  const isDeposit =
    Boolean(order.isDeposit) ||
    String(order.paymentMethod || "").toLowerCase().includes("đặt cọc");
  const isWholesale = order.pricePolicy === "Giá bán sỉ";

  let dueDate = order.nextDueDate || "";
  if (!dueDate && (isInstallment || isDeposit || isWholesale)) {
    const baseIso = parseOrderDateISO(order.createdAt);
    if (baseIso) {
      dueDate = addDaysISO(baseIso, isDeposit && !isInstallment ? 7 : 30);
    }
  }

  const todayISO = new Date().toISOString().slice(0, 10);
  let overdueDays = 0;
  let isOverdue = false;
  if (dueDate && todayISO > dueDate) {
    const [y1, m1, d1] = todayISO.split("-").map(Number);
    const [y2, m2, d2] = dueDate.split("-").map(Number);
    overdueDays = Math.max(
      1,
      Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000)
    );
    isOverdue = true;
  }

  return {
    dueDate,
    isOverdue,
    overdueDays,
    isBadDebt: Boolean(order.isBadDebt),
  };
}

export function getCustomerDebtRisk(orders, { phone = "", name = "" } = {}) {
  const cleanPhone = String(phone || "").trim();
  const cleanName = String(name || "").trim().toLowerCase();
  if (!cleanPhone && !cleanName) {
    return { hasBadDebt: false, hasOverdue: false, overdueCount: 0, maxOverdueDays: 0, totalDebt: 0 };
  }

  let hasBadDebt = false;
  let overdueCount = 0;
  let maxOverdueDays = 0;
  let totalDebt = 0;

  (orders || []).forEach((o) => {
    if (o.status === "cancelled") return;
    const oPhone = String(o.customerPhone || "").trim();
    const oName = String(o.customerName || "").trim().toLowerCase();
    const matched =
      (cleanPhone && oPhone && oPhone === cleanPhone) ||
      (!cleanPhone && cleanName && oName && oName === cleanName);
    if (!matched) return;

    const total = Number(o.totalAmount) || 0;
    const paid = o.paymentStatus === "paid" ? total : Math.min(total, Number(o.amountPaid) || 0);
    const remaining = Math.max(0, total - paid);
    if (remaining <= 0) return;

    totalDebt += remaining;
    const due = getOrderDueInfo(o);
    if (due.isBadDebt) hasBadDebt = true;
    if (due.isOverdue) {
      overdueCount += 1;
      if (due.overdueDays > maxOverdueDays) maxOverdueDays = due.overdueDays;
    }
  });

  return {
    hasBadDebt,
    hasOverdue: overdueCount > 0,
    overdueCount,
    maxOverdueDays,
    totalDebt,
  };
}
