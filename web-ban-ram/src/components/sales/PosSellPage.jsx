import { useState, useEffect, useMemo, useRef } from "react";
import {
  Search, Plus, X, Trash2, UserPlus, User, CreditCard,
  Package, Printer, ArrowLeft, Check, Barcode, Percent, QrCode
} from "lucide-react";
import { getStoredInventory, deriveRamVariantName } from "../../utils/inventorySync";
import { formatPrice } from "../../utils/formatCurrency";
import {
  getStoredCustomers,
  getStoredOrders,
  saveStoredOrders,
  generateNextOrderCode,
  formatDateTimeNow,
  adjustInventoryForOrder,
} from "../../utils/salesSync";
import CustomerModal from "./CustomerModal";
import InvoicePrintModal from "./InvoicePrintModal";
import {
  getStoredPromotions,
  evaluatePromoForCart,
  incrementPromoUsage,
} from "../../utils/promotionSync";

const PAYMENT_METHODS = ["Tiền mặt", "Chuyển khoản / VietQR", "Quẹt thẻ"];

const createEmptyTab = (index) => ({
  tabId: `tab_${Date.now()}_${index}`,
  label: `Đơn ${index}`,
  items: [],
  customer: null,
  discountType: "amount", // "amount" | "percent"
  discountValue: 0,
  vatPercent: 0,
  paymentMethod: "Tiền mặt",
  amountPaid: "",
  note: "",
  splitLine: false,
  taxPolicy: "Giá đã bao gồm thuế",
  pricePolicy: "Giá bán lẻ",
  staffName: "admin",
});

export default function PosSellPage({ onBack }) {
  // Ảnh 1: Màn hình chọn chi nhánh trước khi bán hàng (chỉ có 1 chi nhánh Hà Nội)
  const [branchSelected, setBranchSelected] = useState(false);

  const [inventory, setInventory] = useState(getStoredInventory);
  const [customers, setCustomers] = useState(getStoredCustomers);

  useEffect(() => {
    const sync = () => setInventory(getStoredInventory());
    window.addEventListener("inventory_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("inventory_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Danh sách các phiên bản RAM trong kho
  const variantCatalog = useMemo(() => {
    const list = [];
    inventory.forEach((p) => {
      if (p.variants && p.variants.length > 0) {
        p.variants.forEach((v) => {
          const vName = deriveRamVariantName(p, v);
          list.push({
            id: `${p.id}_${v.id}`,
            productId: p.id,
            variantId: v.id,
            name: v.name || `${p.name} - ${vName}`,
            parentName: p.name,
            variantName: vName,
            sku: v.sku || p.sku || "",
            barcode: v.barcode || p.barcode || "",
            unit: v.unit || p.unit || "Cái",
            price: Number(v.salePrice ?? p.salePrice ?? p.price) || 0,
            wholesalePrice: Number(v.wholesalePrice ?? p.wholesalePrice ?? v.salePrice ?? p.price) || 0,
            costPrice: Number(v.costPrice ?? v.importPrice ?? p.costPrice ?? p.importPrice) || 0,
            stockQty: Number(v.stockQty) || 0,
            availableQty: v.availableQty !== undefined ? Number(v.availableQty) : (Number(v.stockQty) || 0),
            type: p.type || "",
            image: v.image || p.image || "",
          });
        });
      } else {
        const vName = deriveRamVariantName(p);
        list.push({
          id: p.id,
          productId: p.id,
          variantId: p.id,
          name: p.name,
          parentName: p.name,
          variantName: vName,
          sku: p.sku || "",
          barcode: p.barcode || "",
          unit: p.unit || "Cái",
          price: Number(p.salePrice ?? p.price) || 0,
          wholesalePrice: Number(p.wholesalePrice ?? p.salePrice ?? p.price) || 0,
          costPrice: Number(p.costPrice ?? p.importPrice) || 0,
          stockQty: Number(p.stockQty) || 0,
          availableQty: p.availableQty !== undefined ? Number(p.availableQty) : (Number(p.stockQty) || 0),
          type: p.type || "",
          image: p.image || "",
        });
      }
    });
    return list;
  }, [inventory]);

  // Multi-tab đơn hàng
  const [tabs, setTabs] = useState([createEmptyTab(1)]);
  const [activeTabId, setActiveTabId] = useState(tabs[0].tabId);
  const activeTab = tabs.find((t) => t.tabId === activeTabId) || tabs[0];

  const updateActiveTab = (updater) => {
    setTabs((prev) =>
      prev.map((t) => (t.tabId === activeTab.tabId ? (typeof updater === "function" ? updater(t) : { ...t, ...updater }) : t))
    );
  };

  // Search sản phẩm & quét mã vạch
  const [prodSearch, setProdSearch] = useState("");
  const [showProdDrop, setShowProdDrop] = useState(false);
  const [gridFilterType, setGridFilterType] = useState("");
  const prodSearchRef = useRef(null);

  // Search khách hàng
  const [cusSearch, setCusSearch] = useState("");
  const [showCusDrop, setShowCusDrop] = useState(false);
  const [showAddCusModal, setShowAddCusModal] = useState(false);
  const cusBoxRef = useRef(null);

  // Right sidebar tabs
  const [rightTopTab, setRightTopTab] = useState("customer"); // "customer" | "extra"
  const [rightBottomTab, setRightBottomTab] = useState("payment"); // "payment" | "promo"

  // Payment method modal (Ảnh 6)
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [modalPayMethod, setModalPayMethod] = useState("Tiền mặt");
  const [modalPayAmount, setModalPayAmount] = useState("");

  // Service modal (+ Thêm dịch vụ F9)
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceName, setServiceName] = useState("Công lắp đặt / Cài đặt RAM");
  const [servicePrice, setServicePrice] = useState(50000);

  // Invoice print modal
  const [printedOrder, setPrintedOrder] = useState(null);

  // Kéo lên/xuống điều chỉnh chiều cao danh sách sản phẩm nhanh
  const [gridHeight, setGridHeight] = useState(256);
  const startResizingGrid = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = gridHeight;
    const onMove = (moveEvent) => {
      const delta = startY - moveEvent.clientY;
      const nextH = Math.min(520, Math.max(80, startH + delta));
      setGridHeight(nextH);
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // Click outside listeners
  useEffect(() => {
    const handler = (e) => {
      if (prodSearchRef.current && !prodSearchRef.current.contains(e.target)) {
        setShowProdDrop(false);
      }
      if (cusBoxRef.current && !cusBoxRef.current.contains(e.target)) {
        setShowCusDrop(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Thêm sản phẩm vào đơn hiện tại
  const addProductToOrder = (prod) => {
    if (prod.availableQty <= 0) {
      alert(`Sản phẩm "${prod.name}" đã hết hàng có thể bán!`);
      return;
    }
    updateActiveTab((tab) => {
      const unitPrice = tab.pricePolicy === "Giá bán sỉ" ? (prod.wholesalePrice || prod.price) : prod.price;
      const totalExistingQty = tab.items
        .filter((i) => i.id === prod.id)
        .reduce((s, i) => s + (Number(i.quantity) || 0), 0);

      if (totalExistingQty + 1 > prod.availableQty) {
        alert(`Kho chỉ còn ${prod.availableQty} sản phẩm có thể bán!`);
        return tab;
      }

      const existing = !tab.splitLine ? tab.items.find((i) => i.id === prod.id) : null;
      if (existing) {
        return {
          ...tab,
          items: tab.items.map((i) =>
            i.id === prod.id
              ? { ...i, quantity: i.quantity + 1, lineTotal: (i.quantity + 1) * i.price - i.discount }
              : i
          ),
        };
      }
      const newItem = {
        lineKey: `${prod.id}_${Date.now()}_${Math.random()}`,
        id: prod.id,
        productId: prod.productId,
        variantId: prod.variantId,
        sku: prod.sku,
        name: prod.name,
        variantName: prod.variantName,
        unit: prod.unit,
        quantity: 1,
        maxQty: prod.availableQty,
        price: unitPrice,
        costPrice: prod.costPrice,
        discount: 0,
        tax: 0,
        lineTotal: unitPrice,
      };
      return { ...tab, items: [newItem, ...tab.items] };
    });
    setProdSearch("");
    setShowProdDrop(false);
  };

  // Hỗ trợ quét mã vạch (Barcode / SKU + Enter)
  const handleBarcodeEnter = (e) => {
    if (e.key === "Enter" && prodSearch.trim()) {
      e.preventDefault();
      const q = prodSearch.trim().toLowerCase();
      const exact = variantCatalog.find(
        (v) => v.barcode?.toLowerCase() === q || v.sku?.toLowerCase() === q
      );
      if (exact) {
        addProductToOrder(exact);
      } else {
        const firstMatch = filteredSearchProducts[0];
        if (firstMatch) addProductToOrder(firstMatch);
      }
    }
  };

  const filteredSearchProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return variantCatalog.slice(0, 8);
    return variantCatalog.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.sku.toLowerCase().includes(q) ||
        (v.barcode && v.barcode.toLowerCase().includes(q)) ||
        v.variantName.toLowerCase().includes(q)
    );
  }, [prodSearch, variantCatalog]);

  const filteredGridProducts = useMemo(() => {
    if (!gridFilterType) return variantCatalog;
    return variantCatalog.filter((v) => v.type === gridFilterType);
  }, [variantCatalog, gridFilterType]);

  const filteredCustomers = useMemo(() => {
    const q = cusSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        String(c?.name || "").toLowerCase().includes(q) ||
        String(c?.phone || "").toLowerCase().includes(q) ||
        String(c?.code || c?.id || "").toLowerCase().includes(q)
    );
  }, [customers, cusSearch]);

  // Tính toán tổng tiền
  const subtotal = activeTab.items.reduce((s, it) => s + (Number(it.lineTotal) || 0), 0);
  const vatAmount = Math.round((subtotal * (Number(activeTab.vatPercent) || 0)) / 100);
  const discountAmount =
    activeTab.discountType === "percent"
      ? Math.round((subtotal * Math.min(100, Number(activeTab.discountValue) || 0)) / 100)
      : Math.min(subtotal, Number(activeTab.discountValue) || 0);
  const totalPayable = Math.max(0, subtotal + vatAmount - discountAmount);

  const totalQty = activeTab.items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);

  const amountPaidNum =
    activeTab.amountPaid === "" ? totalPayable : Number(activeTab.amountPaid) || 0;
  const changeAmount = Math.max(0, amountPaidNum - totalPayable);

  // Mở Modal Phương thức thanh toán (Ảnh 6)
  const openPaymentMethodModal = () => {
    setModalPayMethod(activeTab.paymentMethod);
    setModalPayAmount(String(activeTab.amountPaid === "" ? totalPayable : activeTab.amountPaid));
    setShowPaymentModal(true);
  };

  const savePaymentMethodModal = () => {
    updateActiveTab({
      paymentMethod: modalPayMethod,
      amountPaid: modalPayAmount,
    });
    setShowPaymentModal(false);
  };

  // Thanh toán & Xuất kho & In hóa đơn (Ảnh 7)
  const handleCheckout = () => {
    if (activeTab.items.length === 0) {
      alert("Vui lòng chọn ít nhất 1 sản phẩm để thanh toán!");
      return;
    }
    if (amountPaidNum < totalPayable) {
      alert("Số tiền khách đưa chưa đủ để thanh toán đơn hàng!");
      return;
    }

    const currentOrders = getStoredOrders();
    const newCode = generateNextOrderCode(currentOrders);

    // Trừ tồn kho ngay lập tức
    const productItems = activeTab.items.filter((i) => !i.isService);
    adjustInventoryForOrder(productItems, "direct_sell");

    // Tính giá vốn
    const totalCost = activeTab.items.reduce(
      (s, it) => s + (Number(it.costPrice) || 0) * (Number(it.quantity) || 0),
      0
    );

    const newOrder = {
      id: newCode,
      code: newCode,
      source: "Tại quầy (POS)",
      branch: "Chi nhánh Hà Nội",
      taxPolicy: activeTab.taxPolicy || "Giá đã bao gồm thuế",
      pricePolicy: activeTab.pricePolicy || "Giá bán lẻ",
      status: "completed",
      paymentStatus: "paid",
      paymentMethod: activeTab.paymentMethod,
      customerId: activeTab.customer?.id || null,
      customerName: activeTab.customer?.name || "Khách lẻ",
      customerPhone: activeTab.customer?.phone || "",
      customerAddress: activeTab.customer
        ? `${activeTab.customer.address ? activeTab.customer.address + ", " : ""}${activeTab.customer.area}`
        : "",
      items: activeTab.items,
      subtotal,
      vatAmount,
      discountAmount,
      promoCode: activeTab.promoCode || "",
      shippingFee: 0,
      totalAmount: totalPayable,
      totalCost,
      profit: totalPayable - totalCost,
      amountPaid: amountPaidNum,
      changeAmount,
      note: activeTab.note,
      createdAt: formatDateTimeNow(),
      createdBy: activeTab.staffName || "admin",
    };

    saveStoredOrders([newOrder, ...currentOrders]);
    if (activeTab.promoCode) {
      incrementPromoUsage(activeTab.promoCode);
    }
    setPrintedOrder(newOrder);

    // Reset tab hiện tại về trống
    updateActiveTab((tab) => ({
      ...createEmptyTab(1),
      tabId: tab.tabId,
      label: tab.label,
    }));
  };

  // Màn hình Ảnh 1: Chọn chi nhánh trước khi bán hàng
  if (!branchSelected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="w-72 h-72 rounded-full border-[24px] border-blue-100/70 absolute -left-24 top-10 pointer-events-none" />
        <div className="w-80 h-80 rounded-full border-[28px] border-blue-100/60 absolute -right-24 bottom-10 pointer-events-none" />

        <div className="bg-white/90 backdrop-blur rounded-2xl shadow-lg border border-gray-100 p-10 max-w-md w-full text-center z-10 space-y-6">
          <div className="flex items-center justify-center gap-2">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-black text-xl shadow-sm">
              R
            </div>
            <span className="text-3xl font-extrabold text-blue-600 tracking-tight">RAMStore <span className="text-sm font-semibold text-gray-400">POS</span></span>
          </div>

          <h2 className="text-lg text-gray-600 font-medium">
            Vui lòng chọn chi nhánh trước khi bán hàng
          </h2>

          <div className="space-y-2 text-left">
            <select
              defaultValue="Chi nhánh Hà Nội"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="Chi nhánh Hà Nội">Chi nhánh Hà Nội</option>
            </select>
            <div className="text-right">
              <button
                type="button"
                onClick={onBack}
                className="text-xs text-blue-600 hover:underline cursor-pointer"
              >
                Quay về đơn hàng
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBranchSelected(true)}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition cursor-pointer"
          >
            Bán hàng
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-8 z-10">
          RAMStore POS · Hệ thống quản lý bán hàng tại quầy
        </p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden select-none">
      {/* Top Bar (Ảnh 2 & 3) */}
      <div className="bg-blue-600 text-white px-4 py-2 flex items-center justify-between gap-4 shrink-0 shadow">
        <div className="flex items-center gap-3 flex-1">
          <button
            onClick={onBack}
            title="Quay về danh sách đơn hàng"
            className="p-1.5 rounded hover:bg-blue-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Search sản phẩm / quét mã vạch */}
          <div ref={prodSearchRef} className="relative w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={prodSearch}
              onFocus={() => setShowProdDrop(true)}
              onChange={(e) => { setProdSearch(e.target.value); setShowProdDrop(true); }}
              onKeyDown={handleBarcodeEnter}
              placeholder="Tìm kiếm sản phẩm, quét mã vạch (F3)..."
              className="w-full bg-white text-gray-800 rounded-md pl-9 pr-8 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <Barcode className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />

            {showProdDrop && (
              <div className="absolute left-0 top-full mt-1 w-[440px] bg-white text-gray-800 border border-gray-200 rounded-lg shadow-xl z-40 max-h-80 overflow-y-auto">
                {filteredSearchProducts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-400">Không tìm thấy sản phẩm</div>
                ) : (
                  filteredSearchProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addProductToOrder(p)}
                      className="w-full text-left px-3 py-2.5 hover:bg-blue-50 flex items-center justify-between border-b border-gray-100 last:border-b-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                          {p.image ? <img src={p.image} alt="" className="w-full h-full object-cover" /> : <Package className="w-4 h-4 text-gray-400" />}
                        </div>
                        <div className="truncate">
                          <div className="text-xs font-semibold text-gray-800 truncate">{p.name}</div>
                          <div className="text-[11px] text-gray-400 font-mono">{p.sku} · Tồn: <span className={p.availableQty <= 0 ? "text-red-500 font-bold" : "text-blue-600 font-semibold"}>{p.availableQty}</span></div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-blue-600 ml-3 shrink-0">{formatPrice(p.price)}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Order Tabs */}
          <div className="flex items-center gap-1">
            {tabs.map((t) => (
              <div
                key={t.tabId}
                onClick={() => setActiveTabId(t.tabId)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-t-md text-xs font-medium cursor-pointer transition ${
                  t.tabId === activeTab.tabId
                    ? "bg-white text-blue-700 font-semibold"
                    : "bg-blue-700/70 text-blue-100 hover:bg-blue-700"
                }`}
              >
                <span>{t.label}</span>
                {tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const remain = tabs.filter((x) => x.tabId !== t.tabId);
                      setTabs(remain);
                      if (activeTab.tabId === t.tabId) setActiveTabId(remain[0].tabId);
                    }}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const newTab = createEmptyTab(tabs.length + 1);
                setTabs([...tabs, newTab]);
                setActiveTabId(newTab.tabId);
              }}
              className="p-1.5 rounded hover:bg-blue-700 text-white cursor-pointer"
              title="Thêm đơn hàng mới"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="px-2.5 py-1 bg-blue-700 rounded-md flex items-center gap-1.5">
            Chi nhánh Hà Nội
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Cart table + Product grid */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white border-r border-gray-200">
          {/* Table */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10 text-gray-600">
                <tr>
                  <th className="px-3 py-2.5 text-center w-10">STT</th>
                  <th className="px-3 py-2.5 text-left w-32">Mã hàng</th>
                  <th className="px-3 py-2.5 text-left">Tên sản phẩm</th>
                  <th className="px-3 py-2.5 text-center w-16">Đơn vị</th>
                  <th className="px-3 py-2.5 text-center w-24">Số lượng ({totalQty})</th>
                  <th className="px-3 py-2.5 text-right w-28">Đơn giá</th>
                  <th className="px-3 py-2.5 text-right w-24">Chiết khấu</th>
                  <th className="px-3 py-2.5 text-right w-28">Thành tiền</th>
                  <th className="px-2 py-2.5 w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeTab.items.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-gray-400">
                      <Package className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                      <div>Chưa có sản phẩm nào trong đơn. Vui lòng quét mã hoặc chọn sản phẩm ở bên dưới.</div>
                    </td>
                  </tr>
                ) : (
                  activeTab.items.map((it, idx) => {
                    const rowId = it.lineKey || it.id;
                    return (
                    <tr key={rowId} className="hover:bg-blue-50/30">
                      <td className="px-3 py-2.5 text-center text-gray-400">{idx + 1}</td>
                      <td className="px-3 py-2.5 font-mono text-gray-600">{it.sku}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-gray-800">{it.name}</div>
                        {it.variantName && <div className="text-[11px] text-blue-600">{it.variantName}</div>}
                      </td>
                      <td className="px-3 py-2.5 text-center text-gray-600">{it.unit}</td>
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="number"
                          min="1"
                          max={it.isService ? 999 : it.maxQty}
                          value={it.quantity}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            if (!it.isService && val > it.maxQty) {
                              alert(`Kho chỉ còn ${it.maxQty} sản phẩm có thể bán!`);
                              return;
                            }
                            updateActiveTab((tab) => ({
                              ...tab,
                              items: tab.items.map((x) =>
                                (x.lineKey || x.id) === rowId
                                  ? { ...x, quantity: val, lineTotal: Math.max(0, val * x.price - x.discount) }
                                  : x
                              ),
                            }));
                          }}
                          className="w-16 border border-gray-300 rounded px-2 py-1 text-center font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <input
                          type="number"
                          min="0"
                          value={it.price}
                          onChange={(e) => {
                            const pVal = Math.max(0, Number(e.target.value) || 0);
                            updateActiveTab((tab) => ({
                              ...tab,
                              items: tab.items.map((x) =>
                                (x.lineKey || x.id) === rowId
                                  ? { ...x, price: pVal, lineTotal: Math.max(0, x.quantity * pVal - x.discount) }
                                  : x
                              ),
                            }));
                          }}
                          className="w-24 border border-gray-200 rounded px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <input
                          type="number"
                          min="0"
                          value={it.discount}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const dVal = raw === "" ? "" : Math.max(0, Number(raw));
                            const dNum = Number(dVal) || 0;
                            updateActiveTab((tab) => ({
                              ...tab,
                              items: tab.items.map((x) =>
                                (x.lineKey || x.id) === rowId
                                  ? { ...x, discount: dVal, lineTotal: Math.max(0, x.quantity * x.price - dNum) }
                                  : x
                              ),
                            }));
                          }}
                          placeholder="0"
                          className="w-20 border border-gray-200 rounded px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold text-gray-800">
                        {formatPrice(it.lineTotal)}
                      </td>
                      <td className="px-2 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveTab((tab) => ({
                              ...tab,
                              items: tab.items.filter((x) => (x.lineKey || x.id) !== rowId),
                            }))
                          }
                          className="text-gray-400 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                  })
                )}
              </tbody>
            </table>

            {/* + Thêm dịch vụ (F9) */}
            <div className="py-3 text-center border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowServiceModal(true)}
                className="text-xs font-medium text-blue-600 hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm dịch vụ (F9)
              </button>
            </div>
          </div>

          {/* Thanh kéo lên/xuống chỉnh chiều cao lưới sản phẩm */}
          <div
            onMouseDown={startResizingGrid}
            title="Kéo lên / xuống để thay đổi kích thước"
            className="h-3 bg-gray-100 hover:bg-blue-100 border-t border-b border-gray-200 flex items-center justify-center cursor-row-resize shrink-0 group transition-colors"
          >
            <div className="w-10 h-1 border-t-2 border-b-2 border-gray-400 group-hover:border-blue-500" />
          </div>

          {/* Bottom Quick Product Grid (Ảnh 2 & 3) */}
          <div style={{ height: `${gridHeight}px` }} className="bg-gray-50 flex flex-col shrink-0">
            <div className="px-3 py-1.5 bg-white border-b border-gray-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-gray-600 mr-2">Chọn nhanh sản phẩm:</span>
                {["", "DDR4", "DDR5"].map((t) => (
                  <button
                    key={t || "all"}
                    type="button"
                    onClick={() => setGridFilterType(t)}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                      gridFilterType === t
                        ? "bg-blue-600 text-white font-semibold"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {t || "Tất cả"}
                  </button>
                ))}
              </div>
              <span className="text-gray-400">{filteredGridProducts.length} phiên bản</span>
            </div>

            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {filteredGridProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addProductToOrder(p)}
                  className={`bg-white border rounded-lg p-2 text-left hover:border-blue-500 hover:shadow-sm transition flex flex-col justify-between cursor-pointer ${
                    p.availableQty <= 0 ? "opacity-50 border-gray-200" : "border-gray-200"
                  }`}
                >
                  <div className="w-full h-14 bg-gray-50 rounded flex items-center justify-center mb-1.5 overflow-hidden">
                    {p.image ? (
                      <img src={p.image} alt="" className="h-full object-contain" />
                    ) : (
                      <Package className="w-6 h-6 text-gray-300" />
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-gray-800 line-clamp-2 leading-tight">
                      {p.parentName} - <span className="text-blue-600 font-semibold">{p.variantName}</span>
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono truncate mt-0.5">{p.sku}</div>
                  </div>
                  <div className="text-[11px] font-bold text-gray-700 mt-1 flex items-center justify-between">
                    <span>{formatPrice(p.price)}</span>
                    <span className={p.availableQty <= 0 ? "text-red-500" : "text-gray-500"}>
                      SL: {p.availableQty}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Customer & Payment (Ảnh 3, 4, 6, 7) */}
        <div className="w-80 lg:w-96 bg-white flex flex-col justify-between shrink-0">
          {/* Top: Customer */}
          <div className="p-4 border-b border-gray-200 space-y-3">
            <div className="flex border-b border-gray-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setRightTopTab("customer")}
                className={`pb-2 px-3 border-b-2 cursor-pointer ${
                  rightTopTab === "customer" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500"
                }`}
              >
                Khách hàng
              </button>
              <button
                type="button"
                onClick={() => setRightTopTab("extra")}
                className={`pb-2 px-3 border-b-2 cursor-pointer ${
                  rightTopTab === "extra" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500"
                }`}
              >
                Mở rộng
              </button>
            </div>

            {rightTopTab === "customer" ? (
              <div ref={cusBoxRef} className="relative space-y-2.5">
                {!activeTab.customer ? (
                  <>
                    <div className="relative">
                      <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={cusSearch}
                        onFocus={() => setShowCusDrop(true)}
                        onChange={(e) => { setCusSearch(e.target.value); setShowCusDrop(true); }}
                        placeholder="Tìm khách hàng (F4)"
                        className="w-full border border-gray-300 rounded-md pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {showCusDrop && (
                      <div className="absolute left-0 top-9 w-full bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-64 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => { setShowCusDrop(false); setShowAddCusModal(true); }}
                          className="w-full text-left px-3 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 border-b border-gray-100 flex items-center gap-2 cursor-pointer"
                        >
                          <UserPlus className="w-4 h-4" /> Thêm mới khách hàng
                        </button>
                        {filteredCustomers.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              updateActiveTab({ customer: c });
                              setCusSearch("");
                              setShowCusDrop(false);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 cursor-pointer"
                          >
                            <div className="text-sm font-medium text-gray-800">{c.name}</div>
                            <div className="text-xs text-gray-400">{c.phone}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm">
                      <User className="w-4 h-4" />
                      <span>{activeTab.customer.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateActiveTab({ customer: null })}
                      className="text-gray-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-gray-600 pt-1">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Điện thoại</span>
                    <span className="font-medium">{activeTab.customer?.phone || "---"}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-400 shrink-0">Địa chỉ</span>
                    <span className="text-right truncate">
                      {activeTab.customer ? `${activeTab.customer.address ? activeTab.customer.address + ", " : ""}${activeTab.customer.area}` : "---"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Công nợ</span>
                    <span>0</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs pt-1">
                {/* Tách dòng */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-600 w-20 shrink-0">Tách dòng</span>
                  <div className="flex-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateActiveTab({ splitLine: !activeTab.splitLine })}
                      className={`inline-flex items-center rounded-full border transition cursor-pointer p-0.5 w-20 justify-between ${
                        activeTab.splitLine
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-gray-200 border-gray-300 text-gray-700"
                      }`}
                    >
                      {activeTab.splitLine ? (
                        <>
                          <span className="text-[11px] font-medium pl-2">Bật</span>
                          <span className="w-6 h-5 bg-white rounded-full shadow-sm" />
                        </>
                      ) : (
                        <>
                          <span className="w-6 h-5 bg-white rounded-full shadow-sm" />
                          <span className="text-[11px] font-medium pr-2">Tắt</span>
                        </>
                      )}
                    </button>
                    <span
                      title="Khi bật, chọn lại cùng sản phẩm sẽ tách thành dòng mới thay vì cộng dồn số lượng"
                      className="w-4 h-4 rounded-full bg-gray-500 text-white text-[10px] font-bold flex items-center justify-center cursor-help shrink-0"
                    >
                      ?
                    </span>
                  </div>
                </div>

                {/* Thuế */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-600 w-20 shrink-0">Thuế</span>
                  <select
                    value={activeTab.taxPolicy}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateActiveTab({
                        taxPolicy: val,
                        vatPercent: val.includes("chưa bao gồm") ? 10 : 0,
                      });
                    }}
                    className="flex-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Giá đã bao gồm thuế">Giá đã bao gồm thuế</option>
                    <option value="Giá chưa bao gồm thuế (10%)">Giá chưa bao gồm thuế (10%)</option>
                  </select>
                </div>

                {/* Bảng giá */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-600 w-20 shrink-0">Bảng giá</span>
                  <select
                    value={activeTab.pricePolicy}
                    onChange={(e) => updateActiveTab({ pricePolicy: e.target.value })}
                    className="flex-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Giá bán lẻ">Giá bán lẻ</option>
                    <option value="Giá bán sỉ">Giá bán sỉ</option>
                  </select>
                </div>

                {/* Nhân viên */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-600 w-20 shrink-0">Nhân viên</span>
                  <input
                    type="text"
                    value={activeTab.staffName}
                    onChange={(e) => updateActiveTab({ staffName: e.target.value })}
                    placeholder="Tên nhân viên..."
                    className="flex-1 border border-gray-300 rounded-md px-2.5 py-1.5 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Ghi chú */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-gray-600 w-20 shrink-0 pt-1.5">Ghi chú</span>
                  <textarea
                    rows={2}
                    value={activeTab.note}
                    onChange={(e) => updateActiveTab({ note: e.target.value })}
                    placeholder="Ghi chú đơn hàng..."
                    className="flex-1 border border-gray-300 rounded-md p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bottom: Payment (Ảnh 6 & 7) */}
          <div className="p-4 space-y-3 bg-gray-50/50">
            <div className="flex border-b border-gray-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setRightBottomTab("payment")}
                className={`pb-2 px-3 border-b-2 cursor-pointer ${
                  rightBottomTab === "payment" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500"
                }`}
              >
                Thanh toán
              </button>
              <button
                type="button"
                onClick={() => setRightBottomTab("promo")}
                className={`pb-2 px-3 border-b-2 cursor-pointer ${
                  rightBottomTab === "promo" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500"
                }`}
              >
                Khuyến mãi
              </button>
            </div>

            {rightBottomTab === "promo" ? (
              <div className="text-xs text-gray-500 space-y-2 py-2">
                <p>Chọn chương trình khuyến mãi / xả kho đang kích hoạt:</p>
                <div className="flex gap-2 flex-wrap">
                  {getStoredPromotions()
                    .filter((p) => p.status === "active" && p.promoType === "discount")
                    .map((p) => {
                      const lbl =
                        p.discountUnit === "percent"
                          ? `-${p.discountValue}%`
                          : `-${formatPrice(p.discountValue)}`;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            const res = evaluatePromoForCart(p.code, subtotal, activeTab.items);
                            if (!res.valid) {
                              alert(res.message);
                              return;
                            }
                            updateActiveTab({
                              discountType: "amount",
                              discountValue: res.discount,
                              promoCode: p.code,
                            });
                            setRightBottomTab("pay");
                          }}
                          className={`px-2.5 py-1.5 rounded border text-xs font-medium cursor-pointer transition ${
                            activeTab.promoCode === p.code
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100"
                          }`}
                          title={p.name}
                        >
                          {p.code} ({lbl})
                        </button>
                      );
                    })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">Tổng tiền</span>
                  <span className="font-semibold text-gray-800">{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">VAT (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={activeTab.vatPercent}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateActiveTab({ vatPercent: val === "" ? "" : Math.min(100, Math.max(0, Number(val))) });
                    }}
                    placeholder="0"
                    className="w-16 border border-gray-300 rounded px-2 py-1 text-right text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">Chiết khấu (F6)</span>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => updateActiveTab({ discountType: "amount", discountValue: 0 })}
                      className={`px-2 py-1 border border-r-0 rounded-l text-xs cursor-pointer ${
                        activeTab.discountType === "amount" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300"
                      }`}
                    >
                      đ
                    </button>
                    <button
                      type="button"
                      onClick={() => updateActiveTab({ discountType: "percent", discountValue: 0 })}
                      className={`px-2 py-1 border rounded-r text-xs cursor-pointer ${
                        activeTab.discountType === "percent" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300"
                      }`}
                    >
                      %
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={activeTab.discountValue}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateActiveTab({ discountValue: val === "" ? "" : Math.max(0, Number(val)) });
                      }}
                      placeholder="0"
                      className="w-20 ml-1.5 border border-gray-300 rounded px-2 py-1 text-right text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Khách hàng phải trả - click để mở modal chọn phương thức (Ảnh 6) */}
                <div
                  onClick={openPaymentMethodModal}
                  className="flex justify-between items-center pt-2 border-t border-gray-200 cursor-pointer group"
                  title="Nhấn vào đây để chọn phương thức thanh toán"
                >
                  <span className="font-bold text-gray-800 group-hover:text-blue-600">Khách hàng phải trả</span>
                  <span className="text-lg font-extrabold text-blue-600 underline decoration-dotted underline-offset-4">
                    {formatPrice(totalPayable)}
                  </span>
                </div>

                {/* Phương thức & Nhập tiền khách đưa (Ảnh 7) */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <select
                    value={activeTab.paymentMethod}
                    onChange={(e) => updateActiveTab({ paymentMethod: e.target.value })}
                    className="border border-gray-300 rounded px-2 py-1.5 text-xs bg-white text-gray-700 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={activeTab.amountPaid}
                    onClick={openPaymentMethodModal}
                    onChange={(e) => updateActiveTab({ amountPaid: e.target.value })}
                    placeholder={totalPayable ? String(totalPayable) : "Nhập tiền khách đưa (F2)"}
                    title="Nhấn vào đây để chọn phương thức thanh toán & nhập tiền"
                    className="flex-1 border border-gray-300 rounded px-2.5 py-1.5 text-right text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                <div className="flex justify-between items-center text-xs pt-1">
                  <span className="text-gray-600">Tiền thừa</span>
                  <span className="font-bold text-gray-800">{formatPrice(changeAmount)}</span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow transition cursor-pointer flex items-center justify-center gap-2 text-sm mt-2"
                >
                  <Printer className="w-4 h-4" />
                  Thanh toán (F1)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Thêm mới khách hàng (Ảnh 5) */}
      {showAddCusModal && (
        <CustomerModal
          initialName={cusSearch}
          onClose={() => setShowAddCusModal(false)}
          onCreated={(newCus) => {
            setCustomers(getStoredCustomers());
            updateActiveTab({ customer: newCus });
            setShowAddCusModal(false);
          }}
        />
      )}

      {/* Modal Phương thức thanh toán (Ảnh 6) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-800">Phương thức thanh toán</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tổng khách hàng phải trả</span>
                <span className="text-lg font-bold text-gray-800">{formatPrice(totalPayable)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tổng khách hàng thanh toán</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatPrice(Number(modalPayAmount) || 0)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <select
                  value={modalPayMethod}
                  onChange={(e) => setModalPayMethod(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  value={modalPayAmount}
                  onChange={(e) => setModalPayAmount(e.target.value)}
                  className="w-36 border border-gray-300 rounded-lg px-3 py-2 text-right font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {modalPayMethod === "Chuyển khoản / VietQR" && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
                  <div className="w-16 h-16 bg-white rounded border border-blue-200 flex items-center justify-center shrink-0">
                    <QrCode className="w-12 h-12 text-blue-700" />
                  </div>
                  <div className="text-xs space-y-0.5 text-gray-700">
                    <div className="font-bold text-blue-800">Mã QR Chuyển khoản RAMStore</div>
                    <div>Ngân hàng: Vietcombank - 0011001999999</div>
                    <div>Số tiền: <span className="font-bold">{formatPrice(Number(modalPayAmount) || totalPayable)}</span></div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Thoát
                </button>
                <button
                  type="button"
                  onClick={savePaymentMethodModal}
                  className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thêm dịch vụ (F9) */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5 space-y-4">
            <h3 className="text-base font-bold text-gray-800">Thêm dịch vụ</h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Tên dịch vụ</label>
                <input
                  type="text"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Phí dịch vụ (VNĐ)</label>
                <input
                  type="number"
                  min="0"
                  value={servicePrice}
                  onChange={(e) => setServicePrice(Number(e.target.value) || 0)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-right"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowServiceModal(false)}
                className="px-4 py-2 text-xs border border-gray-300 rounded text-gray-600 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  const srv = {
                    id: `SRV_${Date.now()}`,
                    isService: true,
                    sku: "DICH-VU",
                    name: serviceName || "Dịch vụ",
                    unit: "Lần",
                    quantity: 1,
                    price: servicePrice,
                    costPrice: 0,
                    discount: 0,
                    lineTotal: servicePrice,
                  };
                  updateActiveTab((tab) => ({ ...tab, items: [...tab.items, srv] }));
                  setShowServiceModal(false);
                }}
                className="px-4 py-2 text-xs bg-blue-600 text-white rounded font-semibold cursor-pointer"
              >
                Thêm vào đơn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal In hóa đơn */}
      <InvoicePrintModal order={printedOrder} onClose={() => setPrintedOrder(null)} />
    </div>
  );
}
