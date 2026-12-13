import { useState, useEffect, useMemo, useRef } from "react";
import {
  ArrowLeft, Search, Plus, X, UserPlus, User, Package,
  Check, ChevronDown, Truck, CreditCard, Calculator, QrCode, AlertTriangle
} from "lucide-react";
import { getStoredInventory, deriveRamVariantName } from "../../utils/inventorySync";
import { formatPrice } from "../../utils/formatCurrency";
import {
  ORDER_SOURCES,
  SHIPPING_CARRIERS,
  VIETNAM_AREAS,
  getStoredCustomers,
  getStoredOrders,
  saveStoredOrders,
  generateNextOrderCode,
  formatDateTimeNow,
  adjustInventoryForOrder,
  getCustomerDebtRisk,
} from "../../utils/salesSync";
import CustomerModal from "./CustomerModal";

const SHIPPING_PRESETS = [
  ...SHIPPING_CARRIERS.map((c) => ({ id: c.id, label: c.name, fee: c.fee })),
  { id: "free", label: "Miễn phí giao hàng", fee: 0 },
];

export default function CreateOnlineOrderPage({ initialOrder = null, onBack, onCreated }) {
  const [inventory] = useState(getStoredInventory);
  const [customers, setCustomers] = useState(getStoredCustomers);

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
            unit: v.unit || p.unit || "Cái",
            salePrice: Number(v.salePrice ?? p.salePrice ?? p.price) || 0,
            wholesalePrice: Number(v.wholesalePrice ?? p.wholesalePrice ?? v.salePrice ?? p.price) || 0,
            costPrice: Number(v.costPrice ?? v.importPrice ?? p.costPrice ?? p.importPrice) || 0,
            availableQty: v.availableQty !== undefined ? Number(v.availableQty) : (Number(v.stockQty) || 0),
            weight: Number(v.weight ?? p.weight) || 50,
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
          unit: p.unit || "Cái",
          salePrice: Number(p.salePrice ?? p.price) || 0,
          wholesalePrice: Number(p.wholesalePrice ?? p.salePrice ?? p.price) || 0,
          costPrice: Number(p.costPrice ?? p.importPrice) || 0,
          availableQty: p.availableQty !== undefined ? Number(p.availableQty) : (Number(p.stockQty) || 0),
          weight: Number(p.weight) || 50,
          image: p.image || "",
        });
      }
    });
    return list;
  }, [inventory]);

  // Order states
  const [source, setSource] = useState(initialOrder?.source || "Order");
  const [customer, setCustomer] = useState(() => {
    if (!initialOrder?.customerName) return null;
    const found = customers.find(
      (c) => c.id === initialOrder.customerId || c.name === initialOrder.customerName
    );
    return (
      found || {
        id: initialOrder.customerId || "KH_TEMP",
        name: initialOrder.customerName,
        phone: initialOrder.customerPhone || "",
        area: initialOrder.customerAddress || "Hà Nội",
        address: "",
      }
    );
  });
  const [pricePolicy, setPricePolicy] = useState(initialOrder?.pricePolicy || "Giá bán lẻ");
  const [taxPolicy, setTaxPolicy] = useState(initialOrder?.taxPolicy || "Giá chưa bao gồm thuế");
  const [items, setItems] = useState(() => initialOrder?.items?.map((it) => ({ ...it })) || []);
  const [note, setNote] = useState(initialOrder?.note || "");

  // Discount
  const [showDiscountBox, setShowDiscountBox] = useState((initialOrder?.discountAmount || 0) > 0);
  const [discountType, setDiscountType] = useState("amount");
  const [discountValue, setDiscountValue] = useState(initialOrder?.discountAmount || 0);

  // Shipping fee (Ảnh 14 & 15)
  const [shippingFee, setShippingFee] = useState(initialOrder?.shippingFee || 0);
  const [shippingLabel, setShippingLabel] = useState(initialOrder?.shippingLabel || "");
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [shippingModalMode, setShippingModalMode] = useState("list"); // "list" | "partner"
  const [selectedPresetId, setSelectedPresetId] = useState(() => {
    if (!initialOrder) return "free";
    if (initialOrder.shippingCarrierId) return initialOrder.shippingCarrierId;
    const lbl = (initialOrder.shippingLabel || "").toLowerCase();
    const matched = SHIPPING_PRESETS.find((p) => p.label.toLowerCase() === lbl);
    return matched ? matched.id : "free";
  });

  // Partner shipping calculator state (Ảnh 15 & Ảnh 4)
  const [pickupArea, setPickupArea] = useState("Hà Nội - Quận Ba Đình");
  const [deliveryArea, setDeliveryArea] = useState("Hà Nội - Quận Thanh Xuân");
  const [pkgWeight, setPkgWeight] = useState("200");
  const [pkgLength, setPkgLength] = useState(10);
  const [pkgWidth, setPkgWidth] = useState(10);
  const [pkgHeight, setPkgHeight] = useState(10);
  const [selectedPartnerOption, setSelectedPartnerOption] = useState(null);

  // Payment & Shipping Method (Ảnh 2, 3, 4)
  const [paymentMethod, setPaymentMethod] = useState(initialOrder?.paymentMethod || "");
  const [paymentAmount, setPaymentAmount] = useState(
    initialOrder?.amountPaid ? String(initialOrder.amountPaid) : ""
  );
  const [paymentDate, setPaymentDate] = useState(() => formatDateTimeNow() + ":00");
  const [paymentRef, setPaymentRef] = useState(initialOrder?.paymentRef || "");
  const [prepaidMethod, setPrepaidMethod] = useState("Chuyển khoản");

  const [shippingMethod, setShippingMethod] = useState(initialOrder?.shippingMethod || "");
  const [deliveryTab, setDeliveryTab] = useState(() => {
    if (initialOrder?.shippingMethod === "Nhận tại cửa hàng") return "pickup";
    if (initialOrder?.shippingMethod === "Giao sau") return "later";
    return "carrier";
  }); // "carrier" | "shipper" | "pickup" | "later"
  const [deliveryReq, setDeliveryReq] = useState("Cho xem hàng, không cho thử");
  const [selectedExpressId, setSelectedExpressId] = useState(() => {
    if (initialOrder?.shippingCarrierId) return initialOrder.shippingCarrierId;
    const lbl = (initialOrder?.shippingLabel || "").toLowerCase();
    if (lbl.includes("tiết kiệm") || lbl.includes("ghtk")) return "ghtk";
    if (lbl.includes("nhanh") || lbl.includes("ghn")) return "ghn";
    if (lbl.includes("ninja")) return "ninja_van";
    return "ninja_van";
  });
  const [shipToOtherAddress, setShipToOtherAddress] = useState(false);
  const [codAmount, setCodAmount] = useState("");
  const [shippingNote, setShippingNote] = useState("");
  const [otherCarrierName, setOtherCarrierName] = useState("");
  const [otherCarrierFee, setOtherCarrierFee] = useState("");

  // Split button menu (Ảnh 5)
  const [showSubmitMenu, setShowSubmitMenu] = useState(false);
  const submitMenuRef = useRef(null);

  // Dropdown searches
  const [cusSearch, setCusSearch] = useState("");
  const [showCusDrop, setShowCusDrop] = useState(false);
  const [showAddCusModal, setShowAddCusModal] = useState(false);
  const cusBoxRef = useRef(null);

  const [prodSearch, setProdSearch] = useState("");
  const [showProdDrop, setShowProdDrop] = useState(false);
  const prodBoxRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (cusBoxRef.current && !cusBoxRef.current.contains(e.target)) setShowCusDrop(false);
      if (prodBoxRef.current && !prodBoxRef.current.contains(e.target)) setShowProdDrop(false);
      if (submitMenuRef.current && !submitMenuRef.current.contains(e.target)) setShowSubmitMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredCustomers = useMemo(() => {
    const q = cusSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }, [customers, cusSearch]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return variantCatalog;
    return variantCatalog.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.variantName.toLowerCase().includes(q)
    );
  }, [prodSearch, variantCatalog]);

  const addProduct = (p) => {
    if (p.availableQty <= 0) {
      alert(`Sản phẩm "${p.name}" đã hết hàng có thể bán!`);
      return;
    }
    const unitPrice = pricePolicy === "Giá bán sỉ" ? p.wholesalePrice : p.salePrice;
    setItems((prev) => {
      const ex = prev.find((x) => x.id === p.id);
      if (ex) {
        if (ex.quantity + 1 > p.availableQty) {
          alert(`Kho chỉ còn ${p.availableQty} sản phẩm có thể bán!`);
          return prev;
        }
        return prev.map((x) =>
          x.id === p.id ? { ...x, quantity: x.quantity + 1, lineTotal: (x.quantity + 1) * x.price } : x
        );
      }
      return [
        ...prev,
        {
          id: p.id,
          productId: p.productId,
          variantId: p.variantId,
          sku: p.sku,
          name: p.name,
          variantName: p.variantName,
          price: unitPrice,
          costPrice: p.costPrice,
          quantity: 1,
          maxQty: p.availableQty,
          weight: p.weight,
          lineTotal: unitPrice,
        },
      ];
    });
    setProdSearch("");
    setShowProdDrop(false);
  };

  // Totals
  const subtotal = items.reduce((s, it) => s + (Number(it.lineTotal) || 0), 0);
  const vatAmount = taxPolicy.includes("10%") ? Math.round(subtotal * 0.1) : 0;
  const discountAmount =
    discountType === "percent"
      ? Math.round((subtotal * Math.min(100, Number(discountValue) || 0)) / 100)
      : Math.min(subtotal, Number(discountValue) || 0);
  const totalPayable = Math.max(0, subtotal + vatAmount - discountAmount + (Number(shippingFee) || 0));

  // Tính phí dự kiến các đối tác vận chuyển khi nhập khối lượng (Ảnh 15)
  const partnerRates = useMemo(() => {
    const w = Number(pkgWeight) || 0;
    if (w <= 0) return [];
    const isHanoi = deliveryArea.startsWith("Hà Nội");
    const weightSteps = Math.max(1, Math.ceil(w / 500));
    const baseGhtk = isHanoi ? 22000 : 35000;
    const baseEms = isHanoi ? 26000 : 42000;
    const baseVnpost = isHanoi ? 20000 : 32000;
    const baseGhn = isHanoi ? 25000 : 38000;

    return [
      {
        id: "ghtk_tk",
        partner: "Giao hàng tiết kiệm",
        service: "Gói tiết kiệm",
        fee: baseGhtk + (weightSteps - 1) * 6000,
      },
      {
        id: "vnpost_ems",
        partner: "VNPost",
        service: "Chuyển phát nhanh EMS",
        fee: baseEms + (weightSteps - 1) * 8000,
      },
      {
        id: "vnpost_std",
        partner: "VNPost",
        service: "Bưu kiện cước chung",
        fee: baseVnpost + (weightSteps - 1) * 5000,
      },
      {
        id: "ghn_6h",
        partner: "Giao Hàng Nhanh",
        service: "6 Giờ",
        fee: baseGhn + 15000 + (weightSteps - 1) * 7000,
      },
      {
        id: "ghn_1d",
        partner: "Giao Hàng Nhanh",
        service: "1 Ngày",
        fee: baseGhn + (weightSteps - 1) * 7000,
      },
    ];
  }, [pkgWeight, deliveryArea]);

  // Bảng chi phí vận chuyển ước tính của các gói cước (Ảnh 1 & 2)
  const expressQuotes = useMemo(() => {
    const w = Math.max(1, Number(pkgWeight) || 500);
    const isHanoi = deliveryArea.startsWith("Hà Nội");
    const extraSteps = Math.max(0, Math.ceil((w - 500) / 500));
    const regionAdd = isHanoi ? 0 : 12000;

    return [
      { id: "ninja_van", name: "Ninja Van", eta: "1-2 ngày", fee: 16000 + extraSteps * 4000 + regionAdd, badge: "Rẻ nhất" },
      { id: "ghtk", name: "Giao Hàng Tiết Kiệm (GHTK)", eta: "2-3 ngày", fee: 22000 + extraSteps * 5000 + regionAdd },
      { id: "ghn", name: "Giao Hàng Nhanh (GHN)", eta: "1-2 ngày", fee: 25000 + extraSteps * 5000 + regionAdd },
      { id: "jt_express", name: "J&T Express", eta: "1-2 ngày", fee: 16000 + extraSteps * 4500 + regionAdd },
      { id: "dhl", name: "DHL eCommerce", eta: "1-3 ngày", fee: 16000 + extraSteps * 5000 + regionAdd },
      { id: "ship60", name: "Ship60", eta: "6 giờ", fee: 18500 + extraSteps * 6000 + regionAdd, badge: "Nhanh nhất" },
      { id: "shippo", name: "Shippo", eta: "6 giờ", fee: 19000 + extraSteps * 6000 + regionAdd },
    ];
  }, [pkgWeight, deliveryArea]);

  // Đồng bộ phí & tên hãng vận chuyển mặc định khi mới mở trang tạo đơn
  useEffect(() => {
    if (!initialOrder && deliveryTab === "carrier" && !shippingLabel) {
      const q = expressQuotes.find((item) => item.id === selectedExpressId) || expressQuotes[0];
      if (q) {
        setShippingFee(q.fee);
        setShippingLabel(q.name);
      }
    }
  }, [initialOrder, deliveryTab, shippingLabel, selectedExpressId, expressQuotes]);

  const openShippingModal = () => {
    const totalWeight = items.reduce((s, it) => s + (Number(it.weight) || 50) * (Number(it.quantity) || 1), 0);
    if (!pkgWeight && totalWeight > 0) setPkgWeight(String(totalWeight));
    if (customer?.area) setDeliveryArea(customer.area);
    setShippingModalMode("list");
    setShowShippingModal(true);
  };

  const applyShippingModal = () => {
    if (shippingModalMode === "list") {
      const preset = SHIPPING_PRESETS.find((p) => p.id === selectedPresetId);
      if (preset) {
        setShippingFee(preset.fee);
        setShippingLabel(preset.label);
      }
    } else if (selectedPartnerOption) {
      setShippingFee(selectedPartnerOption.fee);
      setShippingLabel(`${selectedPartnerOption.partner} - ${selectedPartnerOption.service}`);
    }
    setShowShippingModal(false);
  };

  // Đặt hàng / Đặt hàng và Duyệt (F1) / Lưu sửa đơn
  const handleSubmitOrder = (targetStatus = initialOrder ? initialOrder.status : "approved") => {
    if (items.length === 0) {
      alert("Vui lòng thêm ít nhất 1 sản phẩm vào đơn hàng!");
      return;
    }

    const currentOrders = getStoredOrders();
    const chosenPayMethodPreview = paymentMethod || "COD";
    const paidPreview =
      chosenPayMethodPreview === "Chuyển khoản / VietQR"
        ? (paymentAmount !== "" ? Number(paymentAmount) : totalPayable)
        : chosenPayMethodPreview === "Thanh toán trước" || chosenPayMethodPreview === "Đặt cọc giữ hàng"
          ? (Number(paymentAmount) || 0)
          : (initialOrder?.amountPaid || 0);
    if (customer) {
      const risk = getCustomerDebtRisk(currentOrders, { phone: customer.phone, name: customer.name });
      if (risk.hasBadDebt && paidPreview < totalPayable) {
        alert(
          `Khách hàng "${customer.name}" đang bị đánh dấu NỢ XẤU (${formatPrice(risk.totalDebt)}). Vui lòng yêu cầu thanh toán đủ 100% hoặc thu hồi nợ cũ trước khi tạo đơn ghi nợ / đặt cọc!`
        );
        return;
      }
    }
    const newCode = initialOrder ? initialOrder.code : generateNextOrderCode(currentOrders);

    // Nếu đang sửa đơn mà chưa trừ kho trực tiếp -> nhả giữ cũ rồi giữ mới
    if (initialOrder) {
      if (initialOrder.stockDeducted) {
        adjustInventoryForOrder(initialOrder.items, "restock");
        adjustInventoryForOrder(items, "direct_sell");
      } else {
        adjustInventoryForOrder(initialOrder.items, "release");
        adjustInventoryForOrder(items, "reserve");
      }
    } else {
      // Tạm giữ tồn kho (availableQty giảm, stockQty giữ nguyên cho đến khi Xuất kho)
      adjustInventoryForOrder(items, "reserve");
    }

    const totalCost = items.reduce((s, it) => s + (Number(it.costPrice) || 0) * (Number(it.quantity) || 0), 0);
    const chosenPayMethod = paymentMethod || "COD";
    const paidAmount =
      chosenPayMethod === "Chuyển khoản / VietQR"
        ? (paymentAmount !== "" ? Number(paymentAmount) : totalPayable)
        : chosenPayMethod === "Thanh toán trước" || chosenPayMethod === "Đặt cọc giữ hàng"
          ? (Number(paymentAmount) || 0)
          : (initialOrder?.amountPaid || 0);
    const isPaidFull = paidAmount >= totalPayable;
    const now = formatDateTimeNow();

    const newOrder = {
      ...(initialOrder || {}),
      id: initialOrder ? initialOrder.id : newCode,
      code: newCode,
      source: source === "Order" ? "Website" : source,
      branch: "Chi nhánh Hà Nội",
      pricePolicy,
      taxPolicy,
      status: targetStatus,
      paymentStatus: isPaidFull ? "paid" : paidAmount > 0 ? "partial" : "unpaid",
      paymentMethod: chosenPayMethod,
      isDeposit: chosenPayMethod === "Đặt cọc giữ hàng" || !!initialOrder?.isDeposit,
      amountPaid: paidAmount,
      paymentRef,
      shippingMethod: shippingMethod || "Đẩy qua hãng vận chuyển",
      shippingCarrierId: deliveryTab === "carrier" ? selectedExpressId : null,
      shippingLabel:
        shippingLabel ||
        (deliveryTab === "carrier"
          ? expressQuotes.find((q) => q.id === selectedExpressId)?.name
          : "Nhận tại cửa hàng") ||
        "Miễn phí giao hàng",
      customerId: customer?.id || null,
      customerName: customer?.name || "Khách vãng lai",
      customerPhone: customer?.phone || "",
      customerAddress: customer
        ? `${customer.address ? customer.address + ", " : ""}${customer.area}`
        : deliveryArea,
      items,
      subtotal,
      vatAmount,
      discountAmount,
      shippingFee: Number(shippingFee) || 0,
      totalAmount: totalPayable,
      totalCost,
      profit: totalPayable - (Number(shippingFee) || 0) - totalCost,
      note: shippingNote ? `${note ? note + " | " : ""}Giao hàng: ${shippingNote}` : note,
      createdAt: initialOrder ? initialOrder.createdAt : now,
      orderedAt: initialOrder ? initialOrder.orderedAt || initialOrder.createdAt : now,
      approvedAt:
        targetStatus === "approved"
          ? initialOrder?.approvedAt || now
          : initialOrder?.approvedAt || "",
      createdBy: initialOrder?.createdBy || "admin",
    };

    if (initialOrder) {
      saveStoredOrders(currentOrders.map((o) => (o.id === initialOrder.id ? newOrder : o)));
    } else {
      saveStoredOrders([newOrder, ...currentOrders]);
    }
    onCreated(newOrder);
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      {/* Top Bar (Ảnh 8) */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Đơn hàng
          </button>

          {/* 5-step Stepper */}
          <div className="hidden md:flex items-center gap-2 text-xs">
            {[
              { label: "Đặt hàng", active: true },
              { label: "Duyệt", active: false },
              { label: "Đóng gói", active: false },
              { label: "Xuất kho", active: false },
              { label: "Hoàn thành", active: false },
            ].map((st, i, arr) => (
              <div key={st.label} className="flex items-center gap-2">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      st.active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {st.active ? <Check className="w-3 h-3" /> : i + 1}
                  </div>
                  <span className={`mt-1 ${st.active ? "text-blue-600 font-semibold" : "text-gray-400"}`}>
                    {st.label}
                  </span>
                </div>
                {i < arr.length - 1 && <div className="w-10 h-0.5 bg-gray-200 -mt-4" />}
              </div>
            ))}
          </div>

          {/* Split Button Đặt hàng và Duyệt (Ảnh 5) hoặc Lưu sửa đơn */}
          {initialOrder ? (
            <button
              type="button"
              onClick={() => handleSubmitOrder(initialOrder.status)}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
            >
              Lưu thay đổi (F1)
            </button>
          ) : (
            <div ref={submitMenuRef} className="relative inline-flex rounded-lg shadow-sm">
              <button
                type="button"
                onClick={() => handleSubmitOrder("approved")}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-l-lg cursor-pointer"
              >
                Đặt hàng và Duyệt (F1)
              </button>
              <button
                type="button"
                onClick={() => setShowSubmitMenu((v) => !v)}
                className="px-2.5 py-2 bg-blue-600 hover:bg-blue-700 text-white border-l border-blue-500 rounded-r-lg cursor-pointer flex items-center justify-center"
              >
                <ChevronDown className="w-4 h-4" />
              </button>

              {showSubmitMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-40 py-1 text-sm overflow-hidden">
                  <button
                    type="button"
                    onClick={() => { setShowSubmitMenu(false); handleSubmitOrder("pending"); }}
                    className="w-full text-left px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                  >
                    Đặt hàng
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowSubmitMenu(false); handleSubmitOrder("approved"); }}
                    className="w-full text-left px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-600 border-t border-gray-100 cursor-pointer"
                  >
                    Đặt hàng và duyệt
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-5">
        <h1 className="text-2xl font-bold text-gray-800 mb-5">
          {initialOrder ? `Sửa đơn hàng ${initialOrder.code}` : "Tạo đơn hàng"}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left Column (2/3) */}
          <div className="lg:col-span-2 space-y-5">
            {/* Card Thông tin khách hàng (Ảnh 8, 9, 10, 11) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-gray-800">Thông tin khách hàng</h2>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-gray-500">Nguồn</span>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="text-blue-600 font-semibold bg-transparent focus:outline-none cursor-pointer"
                  >
                    {ORDER_SOURCES.filter((s) => s !== "Tại quầy (POS)").map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {!customer ? (
                <div ref={cusBoxRef} className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={cusSearch}
                    onFocus={() => setShowCusDrop(true)}
                    onChange={(e) => { setCusSearch(e.target.value); setShowCusDrop(true); }}
                    placeholder="Tìm kiếm khách hàng ... (F4)"
                    className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {showCusDrop && (
                    <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-64 overflow-y-auto">
                      <button
                        type="button"
                        onClick={() => { setShowCusDrop(false); setShowAddCusModal(true); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 border-b border-gray-100 flex items-center gap-2 cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" /> Thêm mới khách hàng
                      </button>
                      {filteredCustomers.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setCustomer(c);
                            setDeliveryArea(c.area || deliveryArea);
                            setCusSearch("");
                            setShowCusDrop(false);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 flex justify-between items-center cursor-pointer"
                        >
                          <div>
                            <div className="text-sm font-medium text-gray-800">{c.name}</div>
                            <div className="text-xs text-gray-400">{c.address ? `${c.address}, ` : ""}{c.area}</div>
                          </div>
                          <span className="text-xs font-mono text-gray-500">{c.phone}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
                      <User className="w-4 h-4" /> {customer.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomer(null)}
                      className="text-gray-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {(() => {
                    const risk = getCustomerDebtRisk(getStoredOrders(), { phone: customer.phone, name: customer.name });
                    if (!risk.hasBadDebt && !risk.hasOverdue) return null;
                    return (
                      <div
                        className={`rounded-lg px-3 py-2 text-xs flex items-start gap-2 border ${
                          risk.hasBadDebt
                            ? "bg-red-50 border-red-200 text-red-700"
                            : "bg-amber-50 border-amber-200 text-amber-800"
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">
                            {risk.hasBadDebt
                              ? "Cảnh báo: Khách hàng đang có NỢ XẤU"
                              : `Cảnh báo: Khách có ${risk.overdueCount} đơn nợ quá hạn (tối đa ${risk.maxOverdueDays} ngày)`}
                          </div>
                          <div>
                            Tổng nợ hiện tại: <strong>{formatPrice(risk.totalDebt)}</strong>
                            {risk.hasBadDebt && " — Chỉ cho phép tạo đơn thanh toán đủ 100%."}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-gray-500 uppercase tracking-wide">ĐỊA CHỈ GIAO HÀNG</div>
                      <div className="text-gray-700 font-medium">Giao hàng</div>
                      <div className="text-gray-600">{customer.phone}</div>
                      <div className="text-gray-600">{customer.address || "Chưa có số nhà"}</div>
                      <div className="text-gray-600">{customer.area}</div>
                      <button
                        type="button"
                        onClick={() => setShowAddCusModal(true)}
                        className="text-blue-600 hover:underline pt-1 inline-block cursor-pointer"
                      >
                        Thay đổi địa chỉ
                      </button>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-gray-500 uppercase tracking-wide">HOÁ ĐƠN ĐẾN</div>
                      <div className="text-gray-700 font-medium">Giao hàng</div>
                      <div className="text-gray-600">{customer.phone}</div>
                      <div className="text-gray-600">{customer.address || "Chưa có số nhà"}</div>
                      <div className="text-gray-600">{customer.area}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Card Thông tin sản phẩm (Ảnh 12 & 13) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-gray-800">Thông tin sản phẩm</h2>
              </div>

              {/* Search sản phẩm */}
              <div ref={prodBoxRef} className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={prodSearch}
                  onFocus={() => setShowProdDrop(true)}
                  onChange={(e) => { setProdSearch(e.target.value); setShowProdDrop(true); }}
                  placeholder="Tìm kiếm sản phẩm ... (F3)"
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {showProdDrop && (
                  <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-72 overflow-y-auto">
                    {filteredProducts.length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-400">Không tìm thấy sản phẩm</div>
                    ) : (
                      filteredProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => addProduct(p)}
                          className="w-full text-left px-4 py-2.5 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 flex items-center justify-between cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center shrink-0">
                              {p.image ? <img src={p.image} alt="" className="w-full h-full object-cover rounded" /> : <Package className="w-4 h-4 text-gray-400" />}
                            </div>
                            <div className="truncate">
                              <div className="text-sm font-medium text-gray-800 truncate">{p.name}</div>
                              <div className="text-xs text-gray-400 font-mono">{p.sku} · Có thể bán: <span className={p.availableQty <= 0 ? "text-red-500 font-bold" : "text-blue-600 font-semibold"}>{p.availableQty}</span></div>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-blue-600 ml-3 shrink-0">
                            {formatPrice(pricePolicy === "Giá bán sỉ" ? p.wholesalePrice : p.salePrice)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Product table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-y border-gray-200 text-xs text-gray-500">
                    <tr>
                      <th className="text-left px-3 py-2.5 font-semibold">Mã SKU</th>
                      <th className="text-left px-3 py-2.5 font-semibold">Tên sản phẩm</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Đơn giá</th>
                      <th className="text-center px-3 py-2.5 font-semibold w-24">Số lượng</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Thành tiền</th>
                      <th className="w-8"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-gray-400 text-xs">
                          <Package className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                          <div>Đơn hàng của bạn chưa có sản phẩm nào</div>
                        </td>
                      </tr>
                    ) : (
                      items.map((it) => (
                        <tr key={it.id} className="hover:bg-gray-50/50">
                          <td className="px-3 py-3 text-xs font-mono text-blue-600">{it.sku}</td>
                          <td className="px-3 py-3">
                            <div className="text-sm font-medium text-gray-800">{it.name}</div>
                            {it.variantName && <div className="text-xs text-gray-400">{it.variantName}</div>}
                          </td>
                          <td className="px-3 py-3 text-right text-sm text-blue-600 font-medium">
                            {formatPrice(it.price)}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <input
                              type="number"
                              min="1"
                              max={it.maxQty}
                              value={it.quantity}
                              onChange={(e) => {
                                const val = Math.max(1, Number(e.target.value) || 1);
                                if (val > it.maxQty) {
                                  alert(`Kho chỉ còn ${it.maxQty} sản phẩm có thể bán!`);
                                  return;
                                }
                                setItems((prev) =>
                                  prev.map((x) =>
                                    x.id === it.id ? { ...x, quantity: val, lineTotal: val * x.price } : x
                                  )
                                );
                              }}
                              className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className="px-3 py-3 text-right font-bold text-gray-800">
                            {formatPrice(it.lineTotal)}
                          </td>
                          <td className="px-2 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                              className="text-gray-400 hover:text-red-500 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals + Chiết khấu + Phí giao hàng (Ảnh 12 & 13) */}
              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <div className="w-full sm:w-80 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tổng tiền</span>
                    <span className="font-semibold text-gray-800">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">VAT ({taxPolicy.includes("10%") ? "10%" : "0%"})</span>
                    <span className="text-gray-700">{formatPrice(vatAmount)}</span>
                  </div>

                  {/* Chiết khấu (F6) */}
                  <div>
                    <div className="flex justify-between items-center">
                      <button
                        type="button"
                        onClick={() => setShowDiscountBox((v) => !v)}
                        className="text-blue-600 hover:underline flex items-center gap-1 cursor-pointer text-sm"
                      >
                        Chiết khấu (F6) <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-gray-700">{discountAmount > 0 ? `-${formatPrice(discountAmount)}` : "0"}</span>
                    </div>
                    {showDiscountBox && (
                      <div className="flex items-center gap-1.5 mt-2 bg-gray-50 p-2 rounded border border-gray-200">
                        <button
                          type="button"
                          onClick={() => { setDiscountType("amount"); setDiscountValue(0); }}
                          className={`px-2 py-1 text-xs rounded border cursor-pointer ${discountType === "amount" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600"}`}
                        >
                          đ
                        </button>
                        <button
                          type="button"
                          onClick={() => { setDiscountType("percent"); setDiscountValue(0); }}
                          className={`px-2 py-1 text-xs rounded border cursor-pointer ${discountType === "percent" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600"}`}
                        >
                          %
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={discountValue}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const v = e.target.value;
                            setDiscountValue(v === "" ? "" : Math.max(0, Number(v)));
                          }}
                          placeholder="0"
                          className="flex-1 border border-gray-300 rounded px-2 py-1 text-right text-xs bg-white"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-bold">
                    <span className="text-gray-800">Khách phải trả</span>
                    <span className="text-lg text-blue-600">{formatPrice(totalPayable)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card THANH TOÁN (Ảnh 2 + Thanh toán trước + Chuyển khoản) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  <span>THANH TOÁN</span>
                </div>
                <select
                  value={paymentMethod}
                  onChange={(e) => {
                    const m = e.target.value;
                    setPaymentMethod(m);
                    if (m === "COD" || m === "Chuyển khoản / VietQR" || m === "Tiền mặt") {
                      setPaymentAmount(String(totalPayable));
                    } else if (m === "Thanh toán trước" || m === "Đặt cọc giữ hàng") {
                      setPaymentAmount("");
                    }
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-72 cursor-pointer"
                >
                  <option value="">Chọn hình thức thanh toán</option>
                  <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                  <option value="Thanh toán trước">Thanh toán trước</option>
                  <option value="Đặt cọc giữ hàng">Đặt cọc giữ hàng RAM</option>
                </select>
              </div>

              {paymentMethod && paymentMethod !== "COD" && (
                <div className="pt-4 border-t border-gray-100 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-500 mb-1">
                        {paymentMethod === "Đặt cọc giữ hàng"
                          ? "Số tiền khách đặt cọc giữ hàng"
                          : paymentMethod === "Thanh toán trước"
                          ? "Số tiền đã thanh toán trước"
                          : "Số tiền thanh toán"}
                      </label>
                      <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-500">
                        <span className="text-gray-400 mr-2">đ</span>
                        <input
                          type="number"
                          min="0"
                          value={
                            paymentAmount === "" &&
                            paymentMethod !== "Thanh toán trước" &&
                            paymentMethod !== "Đặt cọc giữ hàng"
                              ? totalPayable
                              : paymentAmount
                          }
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          placeholder={
                            paymentMethod === "Thanh toán trước" || paymentMethod === "Đặt cọc giữ hàng"
                              ? "Nhập số tiền..."
                              : String(totalPayable)
                          }
                          className="w-full text-right text-sm font-semibold text-gray-800 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-500 mb-1">Ngày thanh toán</label>
                      <input
                        type="text"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {(paymentMethod === "Thanh toán trước" || paymentMethod === "Đặt cọc giữ hàng") && (
                      <div>
                        <label className="block text-gray-500 mb-1">
                          {paymentMethod === "Đặt cọc giữ hàng" ? "Phương thức đặt cọc" : "Phương thức trả trước"}
                        </label>
                        <select
                          value={prepaidMethod}
                          onChange={(e) => setPrepaidMethod(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="Chuyển khoản">Chuyển khoản</option>
                          <option value="Tiền mặt">Tiền mặt</option>
                          <option value="Quẹt thẻ">Quẹt thẻ</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-gray-500 mb-1">Tham chiếu</label>
                      <input
                        type="text"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="Mã giao dịch / ghi chú..."
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {paymentMethod === "Thanh toán trước" && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex justify-between items-center text-xs">
                      <span className="text-amber-800 font-medium">Số tiền còn lại cần thu khi giao hàng (COD):</span>
                      <span className="text-sm font-bold text-amber-900">
                        {formatPrice(Math.max(0, totalPayable - (Number(paymentAmount) || 0)))}
                      </span>
                    </div>
                  )}

                  {(paymentMethod === "Chuyển khoản / VietQR" || (paymentMethod === "Thanh toán trước" && prepaidMethod === "Chuyển khoản")) && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
                      <div className="w-14 h-14 bg-white rounded border border-blue-200 flex items-center justify-center shrink-0">
                        <QrCode className="w-10 h-10 text-blue-700" />
                      </div>
                      <div className="text-xs space-y-0.5 text-gray-700">
                        <div className="font-bold text-blue-800">Thông tin chuyển khoản VietQR - RAMStore</div>
                        <div>Ngân hàng: Vietcombank · STK: <span className="font-mono font-semibold">0011001999999</span></div>
                        <div>Số tiền: <span className="font-bold text-blue-700">{formatPrice(paymentAmount !== "" ? Number(paymentAmount) : totalPayable)}</span></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Card ĐÓNG GÓI VÀ GIAO HÀNG (Ảnh 1 & Ảnh 2 mới nhất) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <Truck className="w-4 h-4 text-gray-400" />
                <span>ĐÓNG GÓI VÀ GIAO HÀNG</span>
                <span
                  title="Chọn hình thức đóng gói và giao hàng cho đơn"
                  className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  i
                </span>
              </div>

              {/* 2 Tabs */}
              <div className="flex items-center gap-2 border-b border-gray-200 flex-wrap">
                {[
                  { id: "carrier", label: "Đẩy qua hãng vận chuyển" },
                  { id: "pickup", label: "Nhận tại cửa hàng" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setDeliveryTab(t.id);
                      setShippingMethod(t.label);
                      if (t.id === "pickup") {
                        setShippingFee(0);
                        setShippingLabel(t.label);
                      } else if (t.id === "carrier") {
                        const q = expressQuotes.find((item) => item.id === selectedExpressId) || expressQuotes[0];
                        if (q) {
                          setShippingFee(q.fee);
                          setShippingLabel(q.name);
                        }
                      }
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-t-lg border border-b-0 transition cursor-pointer -mb-px ${
                      deliveryTab === t.id
                        ? "bg-white text-blue-600 border-gray-200 font-semibold border-t-2 border-t-blue-500"
                        : "bg-gray-50 text-gray-600 border-transparent hover:text-blue-600"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Đẩy qua hãng vận chuyển */}
              {deliveryTab === "carrier" && (
                <div className="space-y-4 text-xs pt-1">
                  {/* ĐỊA CHỈ GIAO HÀNG */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3.5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-bold text-gray-600 uppercase tracking-wide text-[11px]">
                        ĐỊA CHỈ GIAO HÀNG
                      </div>
                      <div className="text-gray-800 font-medium">
                        {customer?.phone || "Chưa có số điện thoại"}
                      </div>
                      <div className="text-gray-600">
                        {customer
                          ? `${customer.address ? customer.address + ", " : ""}${customer.area}`
                          : deliveryArea}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddCusModal(true)}
                      className="text-blue-600 hover:underline font-medium shrink-0 cursor-pointer"
                    >
                      Thay đổi địa chỉ giao hàng
                    </button>
                  </div>

                  {/* Tiền thu hộ, Khối lượng, Kích thước, Yêu cầu, Ghi chú */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-600 mb-1">Tiền thu hộ:</label>
                      <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 bg-white">
                        <span className="text-gray-400 mr-2">đ</span>
                        <input
                          type="number"
                          min="0"
                          value={
                            codAmount !== ""
                              ? codAmount
                              : paymentMethod === "Chuyển khoản / VietQR"
                                ? 0
                                : paymentMethod === "Thanh toán trước"
                                  ? Math.max(0, totalPayable - (Number(paymentAmount) || 0))
                                  : totalPayable
                          }
                          onChange={(e) => setCodAmount(e.target.value)}
                          className="w-full text-right text-sm font-semibold text-gray-800 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-600 mb-1 flex items-center gap-1">
                        <span>Khối lượng (g)</span>
                        <span
                          title="Nhập khối lượng gói hàng để ước tính phí vận chuyển"
                          className="w-3.5 h-3.5 rounded-full bg-gray-600 text-white text-[9px] font-bold inline-flex items-center justify-center"
                        >
                          ?
                        </span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={pkgWeight}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setPkgWeight(e.target.value)}
                        placeholder="500"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-right text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 mb-1 flex items-center gap-1">
                        <span>Kích thước (cm):</span>
                        <span className="w-3.5 h-3.5 rounded-full bg-gray-600 text-white text-[9px] font-bold inline-flex items-center justify-center">?</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Dài</span>
                        <input type="number" value={pkgLength} onChange={(e) => setPkgLength(e.target.value)} className="w-14 border border-gray-300 rounded px-2 py-1.5 text-center text-sm" />
                        <span className="text-gray-500">Rộng</span>
                        <input type="number" value={pkgWidth} onChange={(e) => setPkgWidth(e.target.value)} className="w-14 border border-gray-300 rounded px-2 py-1.5 text-center text-sm" />
                        <span className="text-gray-500">Cao</span>
                        <input type="number" value={pkgHeight} onChange={(e) => setPkgHeight(e.target.value)} className="w-14 border border-gray-300 rounded px-2 py-1.5 text-center text-sm" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-600 mb-1">Yêu cầu:</label>
                      <select
                        value={deliveryReq}
                        onChange={(e) => setDeliveryReq(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="Cho xem hàng, không cho thử">Cho xem hàng, không cho thử</option>
                        <option value="Cho thử hàng">Cho thử hàng</option>
                        <option value="Không cho xem hàng">Không cho xem hàng</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-600 mb-1">Ghi chú:</label>
                    <textarea
                      rows={2}
                      value={shippingNote}
                      onChange={(e) => setShippingNote(e.target.value)}
                      placeholder="Ghi chú cho đơn vị vận chuyển..."
                      className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                    />
                  </div>

                  {/* Lựa chọn đơn vị vận chuyển tối ưu nhất (Ảnh 2) */}
                  <div className="pt-3 border-t border-gray-100 space-y-2.5">
                    <div className="font-bold text-gray-800 text-xs">Lựa chọn đơn vị vận chuyển tối ưu nhất</div>
                    <div className="space-y-2 pl-1">
                      {expressQuotes
                        .filter((q) => ["ninja_van", "ghtk", "ghn", "ship60"].includes(q.id))
                        .map((q) => (
                          <label key={q.id} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="express_quote"
                              checked={selectedExpressId === q.id}
                              onChange={() => {
                                setSelectedExpressId(q.id);
                                setShippingFee(q.fee);
                                setShippingLabel(q.name);
                              }}
                              className="accent-blue-600 cursor-pointer"
                            />
                            <span className="text-gray-700">
                              {q.name} ({q.eta}): <b>{formatPrice(q.fee)}</b>
                            </span>
                            {q.badge && (
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                  q.badge === "Nhanh nhất"
                                    ? "text-blue-600 bg-blue-50"
                                    : "text-orange-600 bg-orange-50"
                                }`}
                              >
                                {q.badge}
                              </span>
                            )}
                          </label>
                        ))}
                    </div>
                  </div>

                  {/* Chi phí vận chuyển ước tính của các gói cước */}
                  <div className="pt-2 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-gray-800 text-xs">
                      <span>Chi phí vận chuyển ước tính của các gói cước</span>
                      <span className="w-3.5 h-3.5 rounded-full bg-gray-600 text-white text-[9px] inline-flex items-center justify-center">?</span>
                    </div>

                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                          <tr>
                            <th className="px-4 py-2.5 text-left font-semibold">Đơn vị vận chuyển</th>
                            <th className="px-4 py-2.5 text-center font-semibold">Thời gian dự kiến</th>
                            <th className="px-4 py-2.5 text-right font-semibold">Phí dự kiến</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {expressQuotes.map((q) => (
                            <tr
                              key={q.id}
                              onClick={() => {
                                setSelectedExpressId(q.id);
                                setShippingFee(q.fee);
                                setShippingLabel(q.name);
                              }}
                              className={`cursor-pointer transition ${
                                selectedExpressId === q.id ? "bg-blue-50/50" : "hover:bg-gray-50"
                              }`}
                            >
                              <td className="px-4 py-2.5">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="radio"
                                    name="express_quote_table"
                                    checked={selectedExpressId === q.id}
                                    onChange={() => {
                                      setSelectedExpressId(q.id);
                                      setShippingFee(q.fee);
                                      setShippingLabel(q.name);
                                    }}
                                    className="accent-blue-600 cursor-pointer"
                                  />
                                  <span className="font-medium text-gray-800">{q.name}</span>
                                </label>
                              </td>
                              <td className="px-4 py-2.5 text-center text-gray-600">{q.eta}</td>
                              <td className="px-4 py-2.5 text-right font-semibold text-gray-800">{formatPrice(q.fee)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Nhận tại cửa hàng */}
              {deliveryTab === "pickup" && (
                <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-lg text-xs text-blue-800">
                  Khách hàng sẽ đến nhận hàng trực tiếp tại <b>Chi nhánh Hà Nội</b> (Phí vận chuyển: 0đ).
                </div>
              )}
            </div>
          </div>

          {/* Right Column (1/3) */}
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <h2 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-3">
                Thông tin đơn hàng
              </h2>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Chi nhánh</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 focus:outline-none cursor-pointer">
                  <option value="Chi nhánh Hà Nội">Chi nhánh Hà Nội</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Chính sách giá</label>
                <select
                  value={pricePolicy}
                  onChange={(e) => setPricePolicy(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 focus:outline-none cursor-pointer"
                >
                  <option value="Giá bán lẻ">Giá bán lẻ</option>
                  <option value="Giá bán sỉ">Giá bán sỉ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Áp dụng thuế</label>
                <select
                  value={taxPolicy}
                  onChange={(e) => setTaxPolicy(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 focus:outline-none cursor-pointer"
                >
                  <option value="Giá chưa bao gồm thuế">Giá chưa bao gồm thuế</option>
                  <option value="Giá đã bao gồm thuế (10%)">Giá đã bao gồm thuế (10%)</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">GHI CHÚ</label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nhập ghi chú đơn hàng..."
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Thêm mới khách hàng (Ảnh 9) */}
      {showAddCusModal && (
        <CustomerModal
          initialName={cusSearch}
          onClose={() => setShowAddCusModal(false)}
          onCreated={(newCus) => {
            setCustomers(getStoredCustomers());
            setCustomer(newCus);
            if (newCus.area) setDeliveryArea(newCus.area);
            setShowAddCusModal(false);
          }}
        />
      )}

      {/* Modal Thêm phí vận chuyển (Ảnh 14 & Ảnh 15) */}
      {showShippingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className={`bg-white rounded-xl shadow-2xl w-full overflow-hidden ${shippingModalMode === "partner" ? "max-w-3xl" : "max-w-lg"}`}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-800">Thêm phí vận chuyển</h3>
              <button onClick={() => setShowShippingModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {shippingModalMode === "list" ? (
              <div className="p-6 space-y-4">
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                  {SHIPPING_PRESETS.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping_preset"
                          checked={selectedPresetId === opt.id}
                          onChange={() => setSelectedPresetId(opt.id)}
                          className="accent-blue-600 w-4 h-4 cursor-pointer"
                        />
                        <span className="text-sm text-gray-700 font-medium">{opt.label}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {opt.fee > 0 ? formatPrice(opt.fee) : "0đ"}
                      </span>
                    </label>
                  ))}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShippingModalMode("partner")}
                    className="text-sm text-blue-600 hover:underline flex items-center gap-1.5 cursor-pointer font-medium"
                  >
                    <Calculator className="w-4 h-4" />
                    Xem phí dự kiến của các đối tác vận chuyển
                  </button>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => { setShippingFee(0); setShippingLabel(""); setShowShippingModal(false); }}
                    className="px-4 py-2 text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg cursor-pointer"
                  >
                    Ngừng áp dụng
                  </button>
                  <button
                    type="button"
                    onClick={applyShippingModal}
                    className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>
              </div>
            ) : (
              /* Ảnh 15: Xem phí dự kiến của các đối tác vận chuyển */
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left: Địa chỉ & Khối lượng */}
                  <div className="space-y-4 text-xs">
                    <div>
                      <div className="font-bold text-gray-700 mb-1.5">Địa chỉ lấy hàng</div>
                      <label className="block text-gray-500 mb-1">* Khu vực:</label>
                      <select
                        value={pickupArea}
                        onChange={(e) => setPickupArea(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white cursor-pointer"
                      >
                        {VIETNAM_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>

                    <div>
                      <div className="font-bold text-gray-700 mb-1.5">Địa chỉ giao</div>
                      <label className="block text-gray-500 mb-1">* Khu vực:</label>
                      <select
                        value={deliveryArea}
                        onChange={(e) => setDeliveryArea(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white cursor-pointer"
                      >
                        {VIETNAM_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-gray-100">
                      <div className="font-bold text-gray-700">Thông tin lấy hàng</div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-gray-600">* Tiền thu hộ:</span>
                        <input
                          type="text"
                          readOnly
                          value={formatPrice(subtotal + vatAmount - discountAmount)}
                          className="w-44 border border-gray-200 bg-gray-50 rounded px-3 py-1.5 text-sm font-medium text-gray-700"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-gray-600">* Khối lượng (g):</span>
                        <input
                          type="number"
                          min="1"
                          autoFocus
                          value={pkgWeight}
                          onChange={(e) => setPkgWeight(e.target.value)}
                          placeholder="Nhập khối lượng (vd: 100)"
                          className="w-44 border-2 border-blue-500 rounded px-3 py-1.5 text-sm font-semibold focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-gray-600">Thể tích (cm3):</span>
                        <div className="flex items-center gap-1.5 w-44">
                          <input type="number" value={pkgLength} onChange={(e) => setPkgLength(e.target.value)} className="w-12 border border-gray-300 rounded px-1.5 py-1 text-center text-xs" />
                          <input type="number" value={pkgWidth} onChange={(e) => setPkgWidth(e.target.value)} className="w-12 border border-gray-300 rounded px-1.5 py-1 text-center text-xs" />
                          <input type="number" value={pkgHeight} onChange={(e) => setPkgHeight(e.target.value)} className="w-12 border border-gray-300 rounded px-1.5 py-1 text-center text-xs" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Phí dự kiến đối tác vận chuyển */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
                    <div className="text-sm font-bold text-gray-700">Phí dự kiến đối tác vận chuyển</div>
                    {!pkgWeight || Number(pkgWeight) <= 0 ? (
                      <div className="py-12 text-center text-xs text-gray-400">
                        Vui lòng nhập <b>Khối lượng (g)</b> bên trái để hệ thống tính và gợi ý phí vận chuyển.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {partnerRates.map((r) => (
                          <label
                            key={r.id}
                            className={`flex items-center justify-between p-3 rounded-lg border bg-white cursor-pointer transition ${
                              selectedPartnerOption?.id === r.id ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-200 hover:border-blue-300"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="radio"
                                name="partner_rate"
                                checked={selectedPartnerOption?.id === r.id}
                                onChange={() => setSelectedPartnerOption(r)}
                                className="accent-blue-600 w-4 h-4 cursor-pointer"
                              />
                              <div>
                                <div className="text-xs font-bold text-gray-800">{r.partner}</div>
                                <div className="text-xs text-gray-500">{r.service}</div>
                              </div>
                            </div>
                            <span className="text-sm font-bold text-blue-600">{formatPrice(r.fee)}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShippingModalMode("list")}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                  >
                    Quay lại
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { setShippingFee(0); setShippingLabel(""); setShowShippingModal(false); }}
                      className="px-4 py-2 text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg cursor-pointer"
                    >
                      Ngừng áp dụng
                    </button>
                    <button
                      type="button"
                      disabled={!selectedPartnerOption}
                      onClick={applyShippingModal}
                      className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg cursor-pointer"
                    >
                      Áp dụng
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
