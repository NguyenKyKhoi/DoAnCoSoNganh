// Dữ liệu mẫu cửa hàng RAM thực thụ trải đều từ 01/2025 đến 28/11/2026

export const REALISTIC_CUSTOMERS = [
  { id: "CUS001", name: "Nguyễn Văn An", phone: "09123456789", area: "Hà Nội - Quận Cầu Giấy", address: "128 Xuân Thủy", debt: 0 },
  { id: "CUS002", name: "Trần Thị Minh Châu", phone: "09876543210", area: "Hà Nội - Quận Đống Đa", address: "45 Chùa Bộc", debt: 0 },
  { id: "CUS003", name: "Lê Hoàng Nam", phone: "09051122334", area: "Hà Nội - Quận Hai Bà Trưng", address: "88 Bạch Mai", debt: 0 },
  { id: "CUS004", name: "Phạm Đức Anh", phone: "09445566778", area: "Hà Nội - Quận Thanh Xuân", address: "12 Nguyễn Trãi", debt: 0 },
  { id: "CUS005", name: "Hoàng Minh Tuấn", phone: "09345678901", area: "Hà Nội - Quận Ba Đình", address: "64 Kim Mã", debt: 0 },
  { id: "CUS006", name: "Vũ Thị Lan Hương", phone: "09667788990", area: "Hà Nội - Quận Hà Đông", address: "102 Quang Trung", debt: 0 },
  { id: "CUS007", name: "Đặng Quốc Bảo", phone: "09112233445", area: "Hà Nội - Quận Hoàn Kiếm", address: "19 Lý Thường Kiệt", debt: 0 },
  { id: "CUS008", name: "Bùi Thanh Tùng (Gaming Net)", phone: "09887776661", area: "Hà Nội - Quận Nam Từ Liêm", address: "55 Mỹ Đình", debt: 0 },
  { id: "CUS009", name: "Ngô Hải Yến", phone: "09775554442", area: "Hà Nội - Quận Long Biên", address: "210 Nguyễn Văn Cừ", debt: 0 },
  { id: "CUS010", name: "Đỗ Quang Vinh", phone: "09234567891", area: "Hà Nội - Quận Hoàng Mai", address: "77 Giải Phóng", debt: 0 },
  { id: "CUS011", name: "Công ty TNHH Kiến Trúc Việt", phone: "02438889999", area: "Hà Nội - Quận Cầu Giấy", address: "Tòa nhà Duy Tân", debt: 0 },
  { id: "CUS012", name: "Lý Gia Huy", phone: "09381112223", area: "Hà Nội - Quận Tây Hồ", address: "34 Lạc Long Quân", debt: 0 },
];

const CATALOG_ITEMS = [
  { productId: "SP001", variantId: "VAR-SP001-1", sku: "RAM-KINGSTON-DDR4-8GB", name: "RAM Kingston Fury Beast 8GB (1x8GB) DDR4 3200MHz", price: 2150000, costPrice: 1520000 },
  { productId: "SP001", variantId: "VAR-SP001-2", sku: "RAM-KINGSTON-DDR4-16GB", name: "RAM Kingston Fury Beast 16GB (1x16GB) DDR4 3200MHz", price: 2690000, costPrice: 1920000 },
  { productId: "SP002", variantId: "VAR-SP002-1", sku: "RAM-CORSAIR-DDR4-16GB", name: "RAM Corsair Vengeance RGB RS 16GB (2x8GB) DDR4 3600MHz", price: 2990000, costPrice: 2150000 },
  { productId: "SP002", variantId: "VAR-SP002-2", sku: "RAM-CORSAIR-DDR4-32GB", name: "RAM Corsair Vengeance RGB RS 32GB (2x16GB) DDR4 3600MHz", price: 4290000, costPrice: 3100000 },
  { productId: "SP003", variantId: "VAR-SP003-1", sku: "RAM-GSKILL-DDR5-32GB", name: "RAM G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz", price: 4890000, costPrice: 3550000 },
  { productId: "SP004", variantId: "VAR-SP004-1", sku: "RAM-KINGSTON-LT-DDR4-8GB", name: "RAM Laptop Kingston 8GB DDR4 3200MHz SODIMM", price: 2090000, costPrice: 1490000 },
  { productId: "SP004", variantId: "VAR-SP004-2", sku: "RAM-KINGSTON-LT-DDR4-16GB", name: "RAM Laptop Kingston 16GB DDR4 3200MHz SODIMM", price: 2490000, costPrice: 1790000 },
  { productId: "SP005", variantId: "VAR-SP005-1", sku: "RAM-CRUCIAL-LT-DDR5-16GB", name: "RAM Laptop Crucial 16GB DDR5 5600MHz SODIMM", price: 2890000, costPrice: 2080000 },
  { productId: "SP006", variantId: "VAR-SP006-1", sku: "RAM-CORSAIR-DOM-64GB", name: "RAM Corsair Dominator Titanium 64GB (2x32GB) DDR5 6400MHz", price: 8490000, costPrice: 6200000 },
  { productId: "SP007", variantId: "VAR-SP007-1", sku: "RAM-KINGSTON-DDR3-8GB", name: "RAM Kingston ValueRAM 8GB DDR3 1600MHz", price: 2050000, costPrice: 1450000 },
];

const CHANNELS = ["Website", "Tại quầy (POS)", "Facebook", "Zalo", "Hotline"];
const CARRIERS = [
  { method: "Đẩy qua hãng vận chuyển", label: "Ninja Van", fee: 16000 },
  { method: "Đẩy qua hãng vận chuyển", label: "Giao Hàng Tiết Kiệm (GHTK)", fee: 22000 },
  { method: "Đẩy qua hãng vận chuyển", label: "Giao Hàng Nhanh (GHN)", fee: 25000 },
  { method: "Nhận tại cửa hàng", label: "Nhận tại cửa hàng", fee: 0 },
];

// Tạo đều 3 đơn mỗi tháng từ 01/2025 đến 11/2026 (tổng 69 đơn trải đều 23 tháng + đơn ngày 28/11/2026)
function buildRealisticOrders() {
  const list = [];
  const months = [];
  for (let m = 1; m <= 12; m++) months.push({ y: 2025, m });
  for (let m = 1; m <= 11; m++) months.push({ y: 2026, m });

  let seq = 1;
  months.forEach(({ y, m }, mIdx) => {
    const daysInMonth = [5, 14, 24];
    // Tháng 11/2026 đặt thêm đơn đúng ngày hôm nay 28/11/2026
    const days = y === 2026 && m === 11 ? [6, 15, 28, 28] : daysInMonth;

    days.forEach((day, dIdx) => {
      const idx = seq;
      seq += 1;
      const cus = REALISTIC_CUSTOMERS[(mIdx * 3 + dIdx) % REALISTIC_CUSTOMERS.length];
      const source = CHANNELS[(mIdx + dIdx) % CHANNELS.length];
      const carrier =
        source === "Tại quầy (POS)"
          ? CARRIERS[3]
          : CARRIERS[(mIdx + dIdx) % 3];

      // Chọn 1 hoặc 2 sản phẩm có doanh thu thực tế ~5–15tr/đơn (tăng nhẹ dần theo 2025 -> 2026)
      const p1 = CATALOG_ITEMS[(mIdx + dIdx * 2) % CATALOG_ITEMS.length];
      const qty1 = y === 2026 ? ((dIdx % 3) + 2) : ((dIdx % 2) + 2);
      const items = [
        {
          id: p1.productId,
          productId: p1.productId,
          variantId: p1.variantId,
          sku: p1.sku,
          name: p1.name,
          price: p1.price,
          costPrice: p1.costPrice,
          quantity: qty1,
          lineTotal: p1.price * qty1,
        },
      ];

      if ((mIdx + dIdx) % 2 === 0) {
        const p2 = CATALOG_ITEMS[(mIdx + dIdx + 4) % CATALOG_ITEMS.length];
        if (p2.sku !== p1.sku) {
          const qty2 = 2;
          items.push({
            id: p2.productId,
            productId: p2.productId,
            variantId: p2.variantId,
            sku: p2.sku,
            name: p2.name,
            price: p2.price,
            costPrice: p2.costPrice,
            quantity: qty2,
            lineTotal: p2.price * qty2,
          });
        }
      }

      const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
      const totalCost = items.reduce((s, it) => s + it.costPrice * it.quantity, 0);
      const discountAmount = idx % 5 === 0 ? 100000 : 0;
      const shippingFee = carrier.fee;
      const totalAmount = Math.max(0, subtotal - discountAmount) + shippingFee;
      const profit = totalAmount - shippingFee - totalCost;

      const isTodayLast = y === 2026 && m === 11 && day === 28 && dIdx === 3;
      const isCancelled = idx === 19 || idx === 47;
      const status = isTodayLast ? "pending" : isCancelled ? "cancelled" : "completed";

      const dd = String(day).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      const hh = String(9 + ((idx * 2) % 9)).padStart(2, "0");
      const min = String((idx * 13) % 60).padStart(2, "0");

      list.push({
        id: `SEED_${y}_${mm}_${idx}`,
        code: `SON${String(y).slice(2)}${mm}${String(idx).padStart(2, "0")}`,
        source,
        branch: "Chi nhánh Hà Nội",
        pricePolicy: "Giá bán lẻ",
        taxPolicy: "Giá đã bao gồm thuế",
        status,
        stockDeducted: status === "completed",
        paymentStatus: status === "pending" ? "unpaid" : "paid",
        paymentMethod: source === "Tại quầy (POS)" ? "Tiền mặt" : idx % 3 === 0 ? "Chuyển khoản" : "COD",
        amountPaid: status === "pending" ? 0 : totalAmount,
        shippingMethod: carrier.method,
        shippingLabel: carrier.label,
        customerId: cus.id,
        customerName: cus.name,
        customerPhone: cus.phone,
        customerAddress: `${cus.address}, ${cus.area}`,
        items,
        subtotal,
        vatAmount: 0,
        discountAmount,
        shippingFee,
        totalAmount,
        totalCost,
        profit,
        createdAt: `${dd}/${mm}/${y} ${hh}:${min}`,
        createdBy: source === "Website" ? "khachhang" : "admin",
      });
    });
  });

  return list.reverse();
}

export const REALISTIC_ORDERS = buildRealisticOrders();

export const REALISTIC_RETURNS = [
  {
    id: "SRN_SEED_1",
    code: "SRN00006",
    orderId: "SEED_2026_11_68",
    orderCode: "SON261168",
    customerName: "Nguyễn Văn An",
    customerPhone: "09123456789",
    status: "receiving",
    refundStatus: "unrefunded",
    refundMethod: "Chuyển khoản",
    totalQty: 1,
    totalAmount: 1550000,
    receivedAt: "",
    createdAt: "28/11/2026 11:20",
    docDate: "2026-11-28",
    reason: "Lỗi kỹ thuật / Không tương thích",
    note: "Khách đổi từ DDR4 sang kit DDR5",
    items: [
      {
        id: "SP001",
        productId: "SP001",
        variantId: "VAR-SP001-2",
        sku: "RAM-KINGSTON-DDR4-16GB",
        name: "RAM Kingston Fury Beast 16GB (1x16GB) DDR4 3200MHz",
        returnPrice: 1550000,
        quantity: 1,
      },
    ],
    createdBy: "admin",
  },
  {
    id: "SRN_SEED_2",
    code: "SRN00005",
    orderId: "SEED_2026_09_61",
    orderCode: "SON260961",
    customerName: "Trần Thị Minh Châu",
    customerPhone: "09876543210",
    status: "received",
    refundStatus: "refunded",
    refundMethod: "Chuyển khoản",
    totalQty: 1,
    totalAmount: 1350000,
    receivedAt: "18/09/2026",
    createdAt: "16/09/2026 15:10",
    docDate: "2026-09-16",
    reason: "Khách đổi ý",
    note: "Laptop hàn sẵn RAM không lắp thêm được",
    items: [
      {
        id: "SP004",
        productId: "SP004",
        variantId: "VAR-SP004-2",
        sku: "RAM-KINGSTON-LT-DDR4-16GB",
        name: "RAM Laptop Kingston 16GB DDR4 3200MHz SODIMM",
        returnPrice: 1350000,
        quantity: 1,
      },
    ],
    createdBy: "admin",
  },
  {
    id: "SRN_SEED_3",
    code: "SRN00004",
    orderId: "SEED_2026_05_49",
    orderCode: "SON260549",
    customerName: "Lê Hoàng Nam",
    customerPhone: "09051122334",
    status: "received",
    refundStatus: "refunded",
    refundMethod: "Chuyển khoản",
    totalQty: 1,
    totalAmount: 1690000,
    receivedAt: "21/05/2026",
    createdAt: "19/05/2026 10:40",
    docDate: "2026-05-19",
    reason: "Hàng hỏng",
    note: "Lỗi 1 thanh trong kit",
    items: [
      {
        id: "SP002",
        productId: "SP002",
        variantId: "VAR-SP002-1",
        sku: "RAM-CORSAIR-DDR4-16GB",
        name: "RAM Corsair Vengeance RGB RS 16GB (2x8GB) DDR4 3600MHz",
        returnPrice: 1690000,
        quantity: 1,
      },
    ],
    createdBy: "admin",
  },
  {
    id: "SRN_SEED_4",
    code: "SRN00003",
    orderId: "SEED_2025_11_32",
    orderCode: "SON251132",
    customerName: "Hoàng Minh Tuấn",
    customerPhone: "09345678901",
    status: "received",
    refundStatus: "refunded",
    refundMethod: "Chuyển khoản",
    totalQty: 1,
    totalAmount: 750000,
    receivedAt: "12/11/2025",
    createdAt: "10/11/2025 14:00",
    docDate: "2025-11-10",
    reason: "Lỗi kỹ thuật / Không tương thích",
    note: "",
    items: [
      {
        id: "SP001",
        productId: "SP001",
        variantId: "VAR-SP001-1",
        sku: "RAM-KINGSTON-DDR4-8GB",
        name: "RAM Kingston Fury Beast 8GB (1x8GB) DDR4 3200MHz",
        returnPrice: 750000,
        quantity: 1,
      },
    ],
    createdBy: "admin",
  },
  {
    id: "SRN_SEED_5",
    code: "SRN00002",
    orderId: "SEED_2025_06_17",
    orderCode: "SON250617",
    customerName: "Phạm Đức Anh",
    customerPhone: "09445566778",
    status: "received",
    refundStatus: "refunded",
    refundMethod: "Chuyển khoản",
    totalQty: 1,
    totalAmount: 690000,
    receivedAt: "20/06/2025",
    createdAt: "18/06/2025 09:45",
    docDate: "2025-06-18",
    reason: "Giao sai sản phẩm",
    note: "",
    items: [
      {
        id: "SP004",
        productId: "SP004",
        variantId: "VAR-SP004-1",
        sku: "RAM-KINGSTON-LT-DDR4-8GB",
        name: "RAM Laptop Kingston 8GB DDR4 3200MHz SODIMM",
        returnPrice: 690000,
        quantity: 1,
      },
    ],
    createdBy: "admin",
  },
];
