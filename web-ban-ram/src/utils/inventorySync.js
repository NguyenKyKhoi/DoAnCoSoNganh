import { initialProducts } from "../data/productsData";

const INVENTORY_STORAGE_KEY = "ram_inventory_products";
const INVENTORY_SEEDED_KEY = "ram_inventory_seeded_v5_2026";
const COMBOS_STORAGE_KEY = "ram_combo_products";
const COMBOS_SEEDED_KEY = "ram_combo_seeded_2026_v2";

const DEFAULT_COMBOS = [
  {
    id: "CMB-001",
    sku: "CMB-DUAL-KF-16GB",
    name: "Combo Dual-Channel Kingston Fury Beast 16GB (2x8GB) DDR4 3200MHz",
    comboPrice: 3990000,
    createdAt: "18/03/2025",
    description: "Bộ đôi RAM Kingston chạy kênh đôi Dual-channel tối ưu tốc độ cho PC chơi game eSports và đa nhiệm mượt mà.",
    items: [
      {
        productId: "SP001",
        sku: "RAM-KINGSTON-DDR4-8GB",
        name: "RAM Kingston Fury Beast 8GB (1x8GB) DDR4 3200MHz",
        qty: 2,
        salePrice: 2150000,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60",
      },
    ],
  },
  {
    id: "CMB-002",
    sku: "CMB-CORSAIR-RGB-32GB",
    name: "Combo Streamer Pro: Corsair Vengeance RGB 32GB (2x16GB) DDR4 3600MHz",
    comboPrice: 5490000,
    createdAt: "20/07/2025",
    description: "Dung lượng 32GB kèm dải LED RGB iCUE sống động, đáp ứng đa nhiệm livestream và dựng video chuyên nghiệp.",
    items: [
      {
        productId: "SP002",
        sku: "RAM-CORSAIR-DDR4-16GB",
        name: "RAM Corsair Vengeance RGB RS 16GB (2x8GB) DDR4 3600MHz",
        qty: 2,
        salePrice: 2990000,
        image: "https://images.unsplash.com/photo-1541029071515-84cc54f84dc5?w=500&auto=format&fit=crop&q=60",
      },
    ],
  },
  {
    id: "CMB-003",
    sku: "CMB-GSKILL-Z5-64GB",
    name: "Combo Flagship DDR5: G.Skill Trident Z5 RGB 64GB (2x32GB) 6000MHz",
    comboPrice: 8990000,
    createdAt: "22/04/2026",
    description: "Gói combo DDR5 tốc độ siêu cao 6000MHz dành cho dàn máy Intel & AMD thế hệ mới.",
    items: [
      {
        productId: "SP003",
        sku: "RAM-GSKILL-DDR5-32GB",
        name: "RAM G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz",
        qty: 2,
        salePrice: 4890000,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60",
      },
    ],
  },
  {
    id: "CMB-004",
    sku: "CMB-LAPTOP-UPGRADE-16GB",
    name: "Combo Laptop Văn Phòng: Kingston 16GB (2x8GB) DDR4 3200MHz SODIMM",
    comboPrice: 3890000,
    createdAt: "15/08/2026",
    description: "Cặp RAM Laptop Kingston chạy Dual-Channel mượt mà cho học tập, văn phòng và đồ họa 2D.",
    items: [
      {
        productId: "SP004",
        sku: "RAM-KINGSTON-LT-DDR4-8GB",
        name: "RAM Laptop Kingston 8GB DDR4 3200MHz SODIMM",
        qty: 2,
        salePrice: 2090000,
        image: "https://images.unsplash.com/photo-1541029071515-84cc54f84dc5?w=500&auto=format&fit=crop&q=60",
      },
    ],
  },
];

/**
 * Trích xuất dung lượng RAM và Bus từ sản phẩm để đặt tên phiên bản chuẩn xác,
 * tuyệt đối không để chữ "Tiêu chuẩn" chung chung.
 */
export function deriveRamVariantName(p, v = null) {
  let vName = v?.variantName || "";
  if (
    !vName ||
    vName === "Tiêu chuẩn" ||
    vName === "Phiên bản tiêu chuẩn" ||
    vName.toLowerCase().includes("tiêu chuẩn")
  ) {
    let cap = p?.capacity || v?.capacity;
    if (!cap || cap === "undefined") {
      const m = (p?.name || "").match(/(\d+\s*GB|\d+\s*TB)/i);
      if (m) cap = m[1].replace(/\s+/g, "").toUpperCase();
    }
    let bus = p?.bus || v?.bus;
    if (!bus || bus === "undefined") {
      const m = (p?.name || "").match(/(\d{4,5}\s*MHz)/i);
      if (m) bus = m[1].replace(/\s+/g, "").toUpperCase();
    }
    const kitMatch = (p?.name || "").match(/\((\d+x\d+GB)\)/i);
    const kit = kitMatch ? ` (${kitMatch[1]})` : "";
    vName = cap ? `${cap}${kit}${bus ? " " + bus : ""}` : (p?.name || "16GB");
  }
  return vName;
}

/**
 * Đọc danh sách tồn kho từ localStorage.
 * Khởi tạo lần đầu từ initialProducts, sau đó hoàn toàn tôn trọng dữ liệu người dùng (không tự động hồi sinh sản phẩm đã xóa).
 */
export function getStoredInventory() {
  try {
    const isSeeded = localStorage.getItem(INVENTORY_SEEDED_KEY);
    const saved = localStorage.getItem(INVENTORY_STORAGE_KEY);

    if (!isSeeded || !saved) {
      // Khởi tạo lần đầu tiên
      const seeded = initialProducts.map(p => {
        const vName = deriveRamVariantName(p);
        if (!p.variants || p.variants.length === 0) {
          return {
            ...p,
            variants: [{
              id: `VAR-${p.id}-1`,
              productId: p.id,
              variantName: vName,
              name: `${p.name} - ${vName}`,
              sku: p.sku,
              barcode: p.barcode || p.sku,
              capacity: p.capacity || "16GB",
              bus: p.bus || "3200MHz",
              salePrice: p.salePrice || 0,
              wholesalePrice: p.wholesalePrice || 0,
              importPrice: p.importPrice || 0,
              costPrice: p.costPrice || p.importPrice || 0,
              stockQty: p.stockQty || 0,
              availableQty: p.stockQty || 0,
              shippingQty: 0,
              inTxQty: 0,
              storageLocation: "Kệ mặc định",
              image: p.image || "",
            }],
            inProductsList: p.inProductsList !== false,
          };
        }
        return {
          ...p,
          inProductsList: p.inProductsList !== false,
        };
      });

      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(seeded));
      localStorage.setItem(INVENTORY_SEEDED_KEY, "true");
      return seeded;
    }

    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      let hasChanged = false;
      const normalized = parsed.map(p => {
        let pImage = p.image || "";
        if (pImage.includes("photo-1544716278-ca5e3f4abd8c")) {
          pImage = "";
          hasChanged = true;
        }

        let variants = p.variants;
        if (!variants || variants.length === 0) {
          hasChanged = true;
          const vName = deriveRamVariantName(p);
          variants = [{
            id: `VAR-${p.id}-1`,
            productId: p.id,
            variantName: vName,
            name: `${p.name} - ${vName}`,
            sku: p.sku,
            barcode: p.barcode || p.sku,
            capacity: p.capacity || (vName.match(/\d+GB/i)?.[0] || "16GB"),
            bus: p.bus || (vName.match(/\d{4,5}MHz/i)?.[0] || "3200MHz"),
            salePrice: p.salePrice || 0,
            wholesalePrice: p.wholesalePrice || 0,
            importPrice: p.importPrice || 0,
            costPrice: p.costPrice || p.importPrice || 0,
            stockQty: p.stockQty || 0,
            availableQty: p.stockQty || 0,
            shippingQty: 0,
            inTxQty: 0,
            storageLocation: "Kệ mặc định",
            image: pImage,
          }];
        } else {
          // Tự động sửa các phiên bản trước đó bị đặt tên "Tiêu chuẩn" hoặc chứa ảnh cốc ly không đúng
          const fixedVars = variants.map(v => {
            let vImg = v.image || "";
            if (vImg.includes("photo-1544716278-ca5e3f4abd8c")) {
              vImg = "";
              hasChanged = true;
            }
            if (!v.variantName || v.variantName === "Tiêu chuẩn" || v.variantName === "Phiên bản tiêu chuẩn") {
              hasChanged = true;
              const newName = deriveRamVariantName(p, v);
              return {
                ...v,
                image: vImg,
                variantName: newName,
                name: `${p.name} - ${newName}`,
                capacity: v.capacity || p.capacity || (newName.match(/\d+GB/i)?.[0] || "16GB"),
                bus: v.bus || p.bus || (newName.match(/\d{4,5}MHz/i)?.[0] || "3200MHz"),
              };
            }
            if (v.image !== vImg) {
              return { ...v, image: vImg };
            }
            return v;
          });
          variants = fixedVars;
        }

        let pStatus = p.status;
        let pWarranty = p.warranty;
        let pBarcode = p.barcode;
        let pWeight = p.weight;
        let pUnit = p.unit;

        // Nếu là mặt hàng mới tạo chưa từng nhập kho (stockQty = 0, importPrice = 0, chưa có đơn PO):
        const isNotImportedYet = (!p.stockQty && !p.importPrice && (!p.linkedPurchaseOrders || p.linkedPurchaseOrders.length === 0));
        if (isNotImportedYet) {
          if (pStatus === "active") {
            pStatus = "pending_import";
            hasChanged = true;
          }
        }

        return {
          ...p,
          image: pImage,
          status: pStatus,
          warranty: pWarranty,
          barcode: pBarcode,
          weight: pWeight,
          unit: pUnit,
          variants,
          inProductsList: p.inProductsList !== false,
        };
      });

      if (hasChanged) {
        try {
          localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(normalized));
        } catch (e) {}
      }
      return normalized;
    }
  } catch (e) {
    console.error("Lỗi đọc dữ liệu kho:", e);
  }
  return initialProducts;
}

/**
 * Lưu danh sách tồn kho vào localStorage và phát sự kiện đồng bộ
 */
export function saveStoredInventory(nextList) {
  try {
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(nextList));
    localStorage.setItem(INVENTORY_SEEDED_KEY, "true");
    window.dispatchEvent(new Event("inventory_updated"));
    window.dispatchEvent(new Event("storage"));
  } catch (e) {
    console.error("Lỗi lưu dữ liệu kho:", e);
  }
}

/**
 * Xóa một sản phẩm khỏi toàn bộ hệ thống (Kho, Danh sách SP và gỡ khỏi các Combo liên quan)
 */
export function deleteProductFromSystem(productId) {
  const currentInv = getStoredInventory();
  const nextInv = currentInv.filter(p => p.id !== productId);
  saveStoredInventory(nextInv);

  // Gỡ sản phẩm khỏi các gói Combo liên quan
  cleanProductFromCombos(productId);
  return nextInv;
}

/**
 * Xóa một phiên bản (variant) khỏi sản phẩm trong kho.
 * Nếu sản phẩm không còn phiên bản nào, tự động xóa luôn sản phẩm khỏi hệ thống.
 */
export function deleteVariantFromSystem(parentProductId, variantId) {
  const currentInv = getStoredInventory();
  const nextInv = [];

  currentInv.forEach(p => {
    if (p.id === parentProductId) {
      const remainingVariants = (p.variants || []).filter(v => v.id !== variantId);
      if (remainingVariants.length > 0) {
        const newStock = remainingVariants.reduce((s, v) => s + (Number(v.stockQty) || 0), 0);
        nextInv.push({
          ...p,
          variants: remainingVariants,
          stockQty: newStock,
        });
      }
      // Nếu remainingVariants.length === 0 -> không thêm vào nextInv (tự động xóa sản phẩm)
    } else {
      nextInv.push(p);
    }
  });

  saveStoredInventory(nextInv);
  cleanVariantFromCombos(variantId);
  return nextInv;
}

/**
 * Dọn dẹp linh kiện đã bị xóa khỏi các gói Combo
 */
function cleanProductFromCombos(productId) {
  try {
    const saved = localStorage.getItem(COMBOS_STORAGE_KEY);
    if (!saved) return;
    const combos = JSON.parse(saved);
    if (!Array.isArray(combos)) return;

    let changed = false;
    const updated = combos.map(c => {
      const remainingItems = (c.items || []).filter(item => item.productId !== productId && item.id !== productId);
      if (remainingItems.length !== (c.items || []).length) {
        changed = true;
        const total = remainingItems.reduce((s, it) => s + (Number(it.salePrice) || 0) * (Number(it.qty) || 1), 0);
        const importTotal = remainingItems.reduce((s, it) => s + (Number(it.importPrice) || 0) * (Number(it.qty) || 1), 0);
        return {
          ...c,
          items: remainingItems,
          wholesalePrice: total,
          importPrice: importTotal,
          comboPrice: c.comboPrice > total ? total : c.comboPrice,
        };
      }
      return c;
    });

    if (changed) {
      localStorage.setItem(COMBOS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    }
  } catch (e) {}
}

function cleanVariantFromCombos(variantId) {
  try {
    const saved = localStorage.getItem(COMBOS_STORAGE_KEY);
    if (!saved) return;
    const combos = JSON.parse(saved);
    if (!Array.isArray(combos)) return;

    let changed = false;
    const updated = combos.map(c => {
      const remainingItems = (c.items || []).filter(item => item.id !== variantId);
      if (remainingItems.length !== (c.items || []).length) {
        changed = true;
        const total = remainingItems.reduce((s, it) => s + (Number(it.salePrice) || 0) * (Number(it.qty) || 1), 0);
        const importTotal = remainingItems.reduce((s, it) => s + (Number(it.importPrice) || 0) * (Number(it.qty) || 1), 0);
        return {
          ...c,
          items: remainingItems,
          wholesalePrice: total,
          importPrice: importTotal,
          comboPrice: c.comboPrice > total ? total : c.comboPrice,
        };
      }
      return c;
    });

    if (changed) {
      localStorage.setItem(COMBOS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    }
  } catch (e) {}
}

/**
 * Gỡ một sản phẩm khỏi Danh Sách Sản Phẩm (và Cửa Hàng),
 * NHƯNG VẪN GIỮ NGUYÊN SẢN PHẨM VÀ TỒN KHO TRONG QUẢN LÝ KHO!
 */
export function removeProductFromStore(productId) {
  const currentInv = getStoredInventory();
  const nextInv = currentInv.map(p => {
    if (p.id === productId) {
      return {
        ...p,
        inProductsList: false,
        status: "inactive",
      };
    }
    return p;
  });
  saveStoredInventory(nextInv);
  return nextInv;
}

/**
 * Đưa sản phẩm từ Kho trở lại Danh Sách Sản Phẩm & Cửa Hàng
 */
export function restoreProductToStore(productId) {
  const currentInv = getStoredInventory();
  const nextInv = currentInv.map(p => {
    if (p.id === productId) {
      return {
        ...p,
        inProductsList: true,
        status: "active",
      };
    }
    return p;
  });
  saveStoredInventory(nextInv);
  return nextInv;
}

/**
 * Đưa danh sách nhiều sản phẩm từ Kho lên Danh Sách Sản Phẩm & Cửa Hàng
 */
export function restoreMultipleProductsToStore(productIds) {
  const currentInv = getStoredInventory();
  const idSet = new Set(productIds);
  const nextInv = currentInv.map(p => {
    if (idSet.has(p.id)) {
      return {
        ...p,
        inProductsList: true,
        status: "active",
      };
    }
    return p;
  });
  saveStoredInventory(nextInv);
  return nextInv;
}

export function getStoredCombos() {
  try {
    const isSeeded = localStorage.getItem(COMBOS_SEEDED_KEY);
    const saved = localStorage.getItem(COMBOS_STORAGE_KEY);
    if (isSeeded && saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    const existing = saved ? JSON.parse(saved) : [];
    const existingList = Array.isArray(existing) ? existing : [];
    const existingIds = new Set(existingList.map((c) => String(c.id)));
    const merged = [
      ...existingList,
      ...DEFAULT_COMBOS.filter((c) => !existingIds.has(String(c.id))),
    ];
    localStorage.setItem(COMBOS_STORAGE_KEY, JSON.stringify(merged));
    localStorage.setItem(COMBOS_SEEDED_KEY, "true");
    return merged;
  } catch (e) {}
  return DEFAULT_COMBOS;
}

export function computeComboStock(combo, inventory) {
  if (!combo?.items || combo.items.length === 0) return 0;
  let minSets = Infinity;
  combo.items.forEach((ci) => {
    const need = Math.max(1, Number(ci.qty) || 1);
    let avail = 0;
    for (const p of inventory) {
      if (p.variants && p.variants.length > 0) {
        const mv = p.variants.find(
          (v) =>
            (ci.sku && v.sku && String(v.sku).trim() === String(ci.sku).trim()) ||
            (ci.name && v.name && v.name.trim().toLowerCase() === ci.name.trim().toLowerCase())
        );
        if (mv) {
          avail = mv.availableQty !== undefined ? Number(mv.availableQty) : Number(mv.stockQty) || 0;
          break;
        }
      }
      if (
        String(p.id) === String(ci.productId) ||
        (ci.sku && p.sku && String(p.sku).trim() === String(ci.sku).trim())
      ) {
        avail = p.availableQty !== undefined ? Number(p.availableQty) : Number(p.stockQty) || 0;
        break;
      }
    }
    minSets = Math.min(minSets, Math.floor(avail / need));
  });
  return minSets === Infinity ? 0 : Math.max(0, minSets);
}

/**
 * Lấy danh sách sản phẩm hiển thị trên Cửa hàng (Storefront)
 * Tự động đồng bộ từ Danh Sách Sản Phẩm + Combo sản phẩm đang hoạt động
 */
export function getStorefrontProducts() {
  const inventory = getStoredInventory();
  const singleProducts = inventory
    .filter(p => p.inProductsList !== false && p.status === "active")
    .map(p => ({
      ...p,
      id: p.id,
      name: p.name,
      category: p.category || "PC",
      type: p.type || "DDR4",
      capacity: p.capacity || (p.variants && p.variants[0]?.variantName) || "16GB",
      bus: p.bus || "3200MHz",
      price: Number(p.salePrice || p.price || 0),
      salePrice: Number(p.salePrice || p.price || 0),
      originalPrice: p.originalPrice || (p.salePrice ? Math.round(Number(p.salePrice) * 1.15) : undefined),
      image: p.image || (p.variants && p.variants[0]?.image) || "",
      brand: p.brand || "Kingston",
      description: p.description || "",
      stock: p.stockQty ?? p.stock ?? 0,
      stockQty: p.stockQty ?? p.stock ?? 0,
    }));

  const combos = getStoredCombos()
    .filter((c) => c.status !== "inactive")
    .map((c) => {
      const upperName = String(c.name || "").toUpperCase();
      const type = upperName.includes("DDR5") ? "DDR5" : upperName.includes("DDR3") ? "DDR3" : "DDR4";
      const category = upperName.includes("LAPTOP") || upperName.includes("SODIMM") ? "Laptop" : "PC";
      const capMatch = upperName.match(/(\d+\s*GB)/);
      const busMatch = upperName.match(/(\d{4,5}\s*MHZ)/);
      const origSum = (c.items || []).reduce(
        (s, ci) => s + (Number(ci.salePrice) || 0) * (Number(ci.qty) || 1),
        0
      );
      const stock = computeComboStock(c, inventory);
      return {
        id: c.id,
        sku: c.sku || c.id,
        name: c.name,
        category,
        type,
        capacity: capMatch ? capMatch[1].replace(/\s+/g, "") : "Kit",
        bus: busMatch ? busMatch[1].replace(/\s+/g, "") : "3200MHz",
        price: Number(c.comboPrice) || 0,
        salePrice: Number(c.comboPrice) || 0,
        originalPrice: origSum > (Number(c.comboPrice) || 0) ? origSum : undefined,
        image: c.image || c.items?.[0]?.image || "",
        brand: "Combo Tiết Kiệm",
        description: c.description || "Gói combo linh kiện RAM đồng bộ tối ưu hiệu năng.",
        stock,
        stockQty: stock,
        isCombo: true,
        comboItems: c.items || [],
      };
    });

  return [...singleProducts, ...combos];
}

export function getDaysInStock(item) {
  if (!item) return 0;
  if (item.importDate) {
    const t = new Date(item.importDate).getTime();
    if (!isNaN(t)) {
      return Math.max(0, Math.floor((Date.now() - t) / (1000 * 60 * 60 * 24)));
    }
  }
  return Number(item.daysInStock || 0);
}

/**
 * Hiển thị trạng thái tồn kho trên giao diện cửa hàng (không lộ số lượng cụ thể):
 * - >= 3: "Còn hàng" (xanh)
 * - 1..2 (< 3): "Còn hàng" (cam)
 * - <= 0: "Hết hàng" (đỏ)
 */
export function getStockStatusDisplay(stock) {
  const qty = Number(stock) || 0;
  if (qty <= 0) {
    return {
      label: "Hết hàng",
      badgeCls: "bg-red-600/25 text-red-400 border border-red-500/30",
      textCls: "text-red-400",
    };
  }
  if (qty < 3) {
    return {
      label: `Còn hàng (${qty})`,
      badgeCls: "bg-amber-500/25 text-amber-400 border border-amber-500/30",
      textCls: "text-amber-400",
    };
  }
  return {
    label: "Còn hàng",
    badgeCls: "bg-emerald-600/25 text-emerald-400 border border-emerald-500/30",
    textCls: "text-emerald-400",
  };
}
