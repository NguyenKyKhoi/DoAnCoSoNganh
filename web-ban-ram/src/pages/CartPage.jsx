import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Trash2, Plus, Minus, ArrowLeft, ShoppingBag, CheckCircle, Package,
  ArrowRight, Cpu, Gift, Tag, CreditCard, UserCheck, UserX, Truck
} from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";
import { getStoredInventory } from "../utils/inventorySync";
import {
  SHIPPING_CARRIERS,
  getStoredOrders,
  saveStoredOrders,
  generateNextOrderCode,
  formatDateTimeNow,
  adjustInventoryForOrder,
} from "../utils/salesSync";
import {
  getCustomerProfile,
  saveCustomerProfile,
  getCustomerPoints,
  saveCustomerPoints,
} from "../utils/customerSync";
import {
  getStoredPromotions,
  evaluatePromoForCart,
  incrementPromoUsage,
} from "../utils/promotionSync";

export default function CartPage({
  cart,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onBackToShop,
  onViewMyOrders,
}) {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState(null);

  // Thông tin người nhận (tự động nạp lại từ lần đặt trước nếu đã đăng nhập)
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [orderNote, setOrderNote] = useState("");

  // Thanh toán & Trả góp (cả 2 trường hợp)
  const [carrierId, setCarrierId] = useState("ninja_van");
  const [paymentType, setPaymentType] = useState("COD"); // "COD" | "Chuyển khoản" | "Trả góp"
  const [installmentMonths, setInstallmentMonths] = useState(6);
  const [installmentDownPct, setInstallmentDownPct] = useState(20);

  // Tích điểm & Khuyến mãi (chỉ dành cho tài khoản đã đăng nhập)
  const [availablePoints, setAvailablePoints] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState("");
  const [activePromos, setActivePromos] = useState(() =>
    getStoredPromotions().filter((p) => p.status === "active" && p.promoType === "discount")
  );

  useEffect(() => {
    const syncPromos = () => {
      setActivePromos(
        getStoredPromotions().filter((p) => p.status === "active" && p.promoType === "discount")
      );
    };
    window.addEventListener("promotions_updated", syncPromos);
    window.addEventListener("storage", syncPromos);
    return () => {
      window.removeEventListener("promotions_updated", syncPromos);
      window.removeEventListener("storage", syncPromos);
    };
  }, []);

  useEffect(() => {
    if (isLoggedIn && user) {
      const saved = getCustomerProfile(user.username);
      setCustomerName(saved?.name || user.name || "");
      setCustomerPhone(saved?.phone || user.phone || "");
      setCustomerEmail(saved?.email || user.email || "");
      setCustomerAddress(saved?.address || user.address || "");
      setAvailablePoints(getCustomerPoints(user.username));
    } else {
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setCustomerAddress("");
      setOrderNote("");
      setUsePoints(false);
      setAppliedPromo(null);
      setPromoInput("");
      setPromoMsg("");
      setAvailablePoints(0);
    }
  }, [isLoggedIn, user]);

  const subtotalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Tính giảm giá khuyến mãi (nếu đã đăng nhập)
  const promoDiscount =
    isLoggedIn && appliedPromo
      ? evaluatePromoForCart(appliedPromo.code, subtotalAmount, cart).discount
      : 0;

  // Tính giảm giá từ điểm tích lũy (1 điểm = 1.000đ)
  const maxUsablePoints = Math.min(
    availablePoints,
    Math.floor(Math.max(0, subtotalAmount - promoDiscount) / 1000)
  );
  const pointsUsed = isLoggedIn && usePoints ? maxUsablePoints : 0;
  const pointsDiscount = pointsUsed * 1000;

  const selectedCarrier = SHIPPING_CARRIERS.find((c) => c.id === carrierId) || SHIPPING_CARRIERS[0];
  const shippingFee = selectedCarrier.fee;

  const totalDiscount = promoDiscount + pointsDiscount;
  const finalAmount = Math.max(0, subtotalAmount - totalDiscount) + shippingFee;

  // Tính trả góp
  const downPaymentAmount =
    paymentType === "Trả góp"
      ? Math.round((finalAmount * installmentDownPct) / 100)
      : 0;
  const remainingInstallment = Math.max(0, finalAmount - downPaymentAmount);
  const monthlyInstallment =
    paymentType === "Trả góp" && installmentMonths > 0
      ? Math.round(remainingInstallment / installmentMonths)
      : 0;

  const handleApplyPromo = (codeOverride) => {
    const codeToTry = (codeOverride ?? promoInput).trim();
    if (!codeToTry) {
      setAppliedPromo(null);
      setPromoMsg("");
      return;
    }
    const res = evaluatePromoForCart(codeToTry, subtotalAmount, cart);
    if (res.valid) {
      setAppliedPromo(res.promo);
      setPromoInput(res.promo.code);
      setPromoMsg(res.message);
    } else {
      setAppliedPromo(null);
      setPromoMsg(res.message);
    }
  };

  const handleCheckout = () => {
    if (!customerName.trim()) {
      alert("Vui lòng nhập họ tên người nhận!");
      return;
    }
    if (!/^(09|02)\d{9}$/.test(customerPhone.trim())) {
      alert("Số điện thoại phải gồm đúng 11 chữ số và bắt đầu bằng 09 hoặc 02!");
      return;
    }

    // 1. Đối chiếu thông tin sản phẩm từ kho để lấy productId, variantId, sku, giá vốn
    const currentInventory = getStoredInventory();
    const orderItems = [];
    const summaryList = [];

    cart.forEach((item) => {
      const invProd = currentInventory.find(
        (p) =>
          p.id === item.id ||
          p.id === `SP00${item.id}` ||
          p.name?.trim().toLowerCase() === item.name?.trim().toLowerCase()
      );

      let productId = item.id;
      let variantId = null;
      let sku = item.sku || `SP-${item.id}`;
      let itemName = item.name;
      let costPrice = Math.round((item.price || 0) * 0.72);
      let image = item.image;
      let availableAfterReserve = 0;

      if (invProd) {
        productId = invProd.id;
        if (invProd.variants && invProd.variants.length > 0) {
          const matchVar =
            invProd.variants.find(
              (v) =>
                v.id === item.id ||
                v.sku === item.sku ||
                v.name?.trim().toLowerCase() === item.name?.trim().toLowerCase()
            ) || invProd.variants[0];

          variantId = matchVar.id;
          sku = matchVar.sku || invProd.sku || sku;
          itemName = matchVar.name || item.name;
          costPrice = Number(matchVar.costPrice) || costPrice;
          image = matchVar.image || invProd.image || item.image;
          const curAvail =
            matchVar.availableQty !== undefined
              ? Number(matchVar.availableQty)
              : Number(matchVar.stockQty) || 0;
          availableAfterReserve = Math.max(0, curAvail - item.quantity);
        } else {
          sku = invProd.sku || invProd.id || sku;
          itemName = invProd.name || item.name;
          costPrice = Number(invProd.costPrice) || costPrice;
          image = invProd.image || item.image;
          const curAvail =
            invProd.availableQty !== undefined
              ? Number(invProd.availableQty)
              : Number(invProd.stockQty) || 0;
          availableAfterReserve = Math.max(0, curAvail - item.quantity);
        }
      }

      orderItems.push({
        id: item.id,
        productId,
        variantId,
        sku,
        name: itemName,
        price: item.price,
        costPrice,
        quantity: item.quantity,
        lineTotal: item.price * item.quantity,
        isCombo: !!item.isCombo,
        comboItems: item.comboItems || undefined,
      });

      summaryList.push({
        name: itemName,
        image,
        deductedQty: item.quantity,
        remainingQty: availableAfterReserve,
        sku,
      });
    });

    // 2. Tạm giữ tồn kho (availableQty giảm, stockQty giữ nguyên cho đến khi nhân viên Xuất kho)
    adjustInventoryForOrder(orderItems, "reserve");

    // 3. Nếu đã đăng nhập: lưu thông tin đặt hàng cho lần sau + cập nhật điểm tích lũy
    let earnedPoints = 0;
    let nextPoints = availablePoints;
    if (isLoggedIn && user) {
      saveCustomerProfile(user.username, {
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim(),
        address: customerAddress.trim(),
      });
      earnedPoints = Math.floor(finalAmount / 100000); // 1 điểm cho mỗi 100.000đ
      nextPoints = availablePoints - pointsUsed + earnedPoints;
      saveCustomerPoints(user.username, nextPoints);
      setAvailablePoints(nextPoints);
    }

    // 4. Lưu đơn hàng vào Danh sách đơn bán hàng (ram_sales_orders) với trạng thái Chờ duyệt ("pending")
    const currentOrders = getStoredOrders();
    const orderCode = generateNextOrderCode(currentOrders);
    const totalCost = orderItems.reduce((s, it) => s + it.costPrice * it.quantity, 0);
    const now = formatDateTimeNow();

    const paymentLabel =
      paymentType === "Trả góp"
        ? `Trả góp ${installmentMonths} tháng (Trả trước ${installmentDownPct}%)`
        : paymentType;

    const newWebOrder = {
      id: orderCode,
      code: orderCode,
      source: "Website",
      branch: "Chi nhánh Hà Nội",
      pricePolicy: "Giá bán lẻ",
      taxPolicy: "Giá đã bao gồm thuế",
      status: "pending", // Chờ nhân viên duyệt đơn
      stockDeducted: false, // Chỉ tạm giữ kho, sẽ trừ thực tế khi nhân viên Xuất kho
      paymentStatus: "unpaid",
      paymentMethod: paymentLabel,
      amountPaid: 0,
      shippingCarrierId: selectedCarrier.id,
      shippingMethod: selectedCarrier.id === "pickup" ? "Nhận tại cửa hàng" : "Đẩy qua hãng vận chuyển",
      shippingLabel: selectedCarrier.name,
      customerName: customerName.trim() || "Khách đặt Online",
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      customerAddress: customerAddress.trim() || "Đặt hàng qua Website",
      customerType: isLoggedIn ? "Thành viên" : "Khách vãng lai",
      promoCode: appliedPromo?.code || "",
      pointsUsed,
      pointsEarned: earnedPoints,
      installmentInfo:
        paymentType === "Trả góp"
          ? {
              months: installmentMonths,
              downPercent: installmentDownPct,
              downPayment: downPaymentAmount,
              monthlyAmount: monthlyInstallment,
            }
          : null,
      note: orderNote.trim(),
      items: orderItems,
      subtotal: subtotalAmount,
      vatAmount: 0,
      discountAmount: totalDiscount,
      shippingFee,
      totalAmount: finalAmount,
      totalCost,
      profit: finalAmount - shippingFee - totalCost,
      createdAt: now,
      orderedAt: now,
      approvedAt: "",
      createdBy: isLoggedIn ? user?.username || "Website" : "Khách vãng lai",
    };
    saveStoredOrders([newWebOrder, ...currentOrders]);
    if (appliedPromo) {
      incrementPromoUsage(appliedPromo.code);
    }

    // 5. Mở modal thông báo thành công
    setCheckoutResult({
      order: newWebOrder,
      total: finalAmount,
      items: summaryList,
      orderId: orderCode,
      paymentLabel,
      isMember: isLoggedIn,
      earnedPoints,
      nextPoints,
      time: new Date().toLocaleTimeString("vi-VN") + " " + new Date().toLocaleDateString("vi-VN"),
    });

    // 6. Xóa sạch giỏ hàng
    onClearCart();
  };

  if (cart.length === 0 && !checkoutResult) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-white">Giỏ hàng của bạn đang trống</h2>
        <p className="text-sm text-slate-400">Hãy chọn những mẫu RAM ưng ý để nâng cấp máy tính của bạn nhé!</p>
        <div className="pt-2">
          {onBackToShop ? (
            <button
              type="button"
              onClick={onBackToShop}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tiếp tục mua sắm</span>
            </button>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tiếp tục mua sắm</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Giỏ Hàng Của Bạn ({cart.length} món)</h1>
          {cart.length > 0 && (
            <button
              onClick={onClearCart}
              className="text-xs text-red-400 hover:text-red-300 transition cursor-pointer"
            >
              Xóa toàn bộ
            </button>
          )}
        </div>

        {cart.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Item List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-800 border border-slate-700/80 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-contain bg-slate-900/60 rounded-lg p-2"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-slate-900/60 rounded-lg p-2 flex flex-col items-center justify-center text-slate-500 shrink-0">
                      <Cpu className="w-8 h-8 text-slate-600 stroke-[1.5]" />
                      <span className="text-[10px] text-slate-400 mt-1">Chưa có ảnh</span>
                    </div>
                  )}

                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-white font-semibold text-sm line-clamp-1">{item.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {item.category} • {item.type} • Bus {item.bus}
                    </p>
                    <div className="text-blue-400 font-bold text-sm mt-2">
                      {formatPrice(item.price)}
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
                    <button
                      onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      className="text-slate-400 hover:text-white transition p-1 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-semibold text-white px-2">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      className="text-slate-400 hover:text-white transition p-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => onRemoveFromCart(item.id)}
                    className="text-slate-500 hover:text-red-400 transition p-2 cursor-pointer"
                    title="Xóa món này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {onBackToShop ? (
                <button
                  type="button"
                  onClick={onBackToShop}
                  className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition pt-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Mua thêm sản phẩm khác</span>
                </button>
              ) : (
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition pt-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Mua thêm sản phẩm khác</span>
                </Link>
              )}
            </div>

            {/* Order Summary & Checkout Form */}
            <div className="bg-slate-800 border border-slate-700/80 rounded-xl p-6 h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                <h2 className="text-lg font-bold text-white">Thông Tin Đặt Hàng</h2>
                {isLoggedIn ? (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                    <UserCheck className="w-3 h-3" /> Thành viên
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                    <UserX className="w-3 h-3" /> Khách vãng lai
                  </span>
                )}
              </div>

              {/* Banner phân biệt 2 trường hợp */}
              {isLoggedIn ? (
                <div className="bg-emerald-950/50 border border-emerald-700/50 rounded-lg p-3 text-xs text-emerald-200 space-y-1">
                  <div className="font-semibold">Xin chào {user?.name}!</div>
                  <div className="text-emerald-300/90">
                    Thông tin nhận hàng được tự động lưu cho lần sau. Bạn đang có{" "}
                    <strong className="text-amber-300">{availablePoints} điểm</strong> tích lũy.
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900/70 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 flex items-center justify-between gap-2">
                  <span>Đặt hàng không cần tài khoản, hoặc đăng nhập để tích điểm & dùng mã giảm giá.</span>
                  <button
                    type="button"
                    onClick={() => setShowLogin(true)}
                    className="shrink-0 text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    Đăng nhập
                  </button>
                </div>
              )}

              {/* Form người nhận */}
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Họ tên người nhận *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nhập họ tên..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Số điện thoại</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    placeholder="VD: 09xxxxxxxxx hoặc 02xxxxxxxxx"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Email (không bắt buộc)</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Nhập email (nếu có)..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Địa chỉ giao hàng</label>
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Nhập địa chỉ nhận hàng..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Yêu cầu đặc biệt</label>
                  <input
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Nhập yêu cầu đặc biệt..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Ưu đãi thành viên (chỉ khi đã đăng nhập) */}
              {isLoggedIn && (
                <div className="border-t border-slate-700 pt-3 space-y-3 text-xs">
                  {/* Mã khuyến mãi */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-slate-300 font-semibold">
                      <Tag className="w-3.5 h-3.5 text-blue-400" />
                      <span>Mã khuyến mãi</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="Nhập mã (VD: RAM50K)"
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold cursor-pointer"
                      >
                        Áp dụng
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {activePromos.map((p) => {
                        const valLabel =
                          p.discountUnit === "percent"
                            ? `Giảm ${p.discountValue}%`
                            : `Giảm ${formatPrice(p.discountValue)}`;
                        return (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => handleApplyPromo(p.code)}
                            className={`px-2 py-0.5 rounded border text-[11px] cursor-pointer transition ${
                              appliedPromo?.code === p.code
                                ? "bg-blue-600/30 border-blue-500 text-blue-200"
                                : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                            }`}
                            title={p.description || p.name}
                          >
                            {p.code} ({valLabel})
                          </button>
                        );
                      })}
                    </div>
                    {promoMsg && (
                      <div className={appliedPromo ? "text-emerald-400" : "text-amber-400"}>
                        {promoMsg}
                      </div>
                    )}
                  </div>

                  {/* Tích điểm */}
                  <label className="flex items-center justify-between bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={usePoints}
                        disabled={maxUsablePoints <= 0}
                        onChange={(e) => setUsePoints(e.target.checked)}
                        className="accent-blue-500 w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <div className="text-slate-200 font-medium flex items-center gap-1">
                          <Gift className="w-3.5 h-3.5 text-amber-400" />
                          <span>Dùng {maxUsablePoints} điểm tích lũy</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Giảm {formatPrice(maxUsablePoints * 1000)} (1 điểm = 1.000đ)
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              )}

              {/* Đơn vị vận chuyển */}
              <div className="border-t border-slate-700 pt-3 space-y-2 text-xs">
                <label className="flex items-center gap-1.5 text-slate-300 font-semibold">
                  <Truck className="w-3.5 h-3.5 text-blue-400" />
                  <span>Đơn vị vận chuyển</span>
                </label>
                <div className="space-y-1.5">
                  {SHIPPING_CARRIERS.map((c) => (
                    <label
                      key={c.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer transition ${
                        carrierId === c.id
                          ? "bg-blue-600/20 border-blue-500 text-white"
                          : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shipping_carrier"
                          checked={carrierId === c.id}
                          onChange={() => setCarrierId(c.id)}
                          className="accent-blue-500 cursor-pointer"
                        />
                        <div>
                          <div className="font-medium">{c.name}</div>
                          <div className="text-[11px] text-slate-400">Dự kiến: {c.eta}</div>
                        </div>
                      </div>
                      <span className={`font-semibold ${c.fee === 0 ? "text-emerald-400" : "text-blue-300"}`}>
                        {c.fee === 0 ? "Miễn phí" : formatPrice(c.fee)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Hình thức thanh toán & Bán trả góp (cho cả 2 trường hợp) */}
              <div className="border-t border-slate-700 pt-3 space-y-2.5 text-xs">
                <label className="flex items-center gap-1.5 text-slate-300 font-semibold">
                  <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                  <span>Hình thức thanh toán</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {["COD", "Chuyển khoản", "Trả góp"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPaymentType(type)}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                        paymentType === type
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {paymentType === "Trả góp" && (
                  <div className="bg-slate-900/90 border border-blue-500/40 rounded-lg p-3 space-y-2.5">
                    <div className="text-blue-300 font-semibold">Gói trả góp 0% lãi suất</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 mb-1">Trả trước</label>
                        <select
                          value={installmentDownPct}
                          onChange={(e) => setInstallmentDownPct(Number(e.target.value))}
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                        >
                          {[0, 20, 30, 50].map((pct) => (
                            <option key={pct} value={pct}>{pct}%</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Kỳ hạn</label>
                        <select
                          value={installmentMonths}
                          onChange={(e) => setInstallmentMonths(Number(e.target.value))}
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                        >
                          {[3, 6, 9, 12].map((m) => (
                            <option key={m} value={m}>{m} tháng</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="border-t border-slate-800 pt-2 space-y-1 text-[11px]">
                      <div className="flex justify-between text-slate-400">
                        <span>Trả trước ({installmentDownPct}%):</span>
                        <span className="text-white font-semibold">{formatPrice(downPaymentAmount)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Góp mỗi tháng ({installmentMonths} tháng):</span>
                        <span className="text-emerald-400 font-bold">{formatPrice(monthlyInstallment)}/tháng</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Tổng kết tiền */}
              <div className="space-y-2 text-sm border-t border-slate-700 pt-3">
                <div className="flex justify-between text-slate-400">
                  <span>Tạm tính</span>
                  <span className="text-white font-medium">{formatPrice(subtotalAmount)}</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Giảm giá (KM & Điểm)</span>
                    <span className="font-medium">-{formatPrice(totalDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>Phí vận chuyển ({selectedCarrier.name})</span>
                  <span className="text-emerald-400 font-medium">
                    {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="border-t border-slate-700 pt-3 flex justify-between text-base font-bold text-white">
                  <span>Tổng thanh toán</span>
                  <span className="text-blue-400">{formatPrice(finalAmount)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg text-sm transition shadow-lg shadow-blue-600/30 cursor-pointer"
              >
                Tiến Hành Đặt Hàng
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Thông Báo Đặt Hàng Thành Công */}
      {checkoutResult && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 text-gray-800 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Đặt Hàng Thành Công!</h3>
              <p className="text-xs text-gray-500 mt-1">
                Mã đơn: <strong className="text-blue-600">{checkoutResult.orderId}</strong> • Trạng thái:{" "}
                <strong className="text-amber-600">Chờ duyệt</strong> • Lúc {checkoutResult.time}
              </p>
            </div>

            <div className="mt-5 bg-blue-50/70 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-800 mb-2.5">
                <Package className="w-4 h-4 text-blue-600" />
                <span>Sản phẩm đã đặt:</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {checkoutResult.items.map((it, idx) => (
                  <div key={idx} className="bg-white rounded-lg p-2.5 border border-blue-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      {it.image ? (
                        <img src={it.image} alt={it.name} className="w-8 h-8 rounded object-cover shrink-0 border border-gray-200" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200 text-gray-400">
                          <Cpu className="w-4 h-4" />
                        </div>
                      )}
                      <div className="truncate">
                        <div className="font-semibold text-gray-800 truncate">{it.name}</div>
                        <div className="text-[11px] text-gray-400">SKU: {it.sku}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block bg-blue-100 text-blue-700 font-bold px-2.5 py-1 rounded text-[11px]">
                        SL: {it.deductedQty} cái
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {checkoutResult.isMember && (
              <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2 text-xs text-emerald-800 flex justify-between">
                <span>Điểm tích lũy vừa cộng: <strong>+{checkoutResult.earnedPoints} điểm</strong></span>
                <span>Tổng điểm hiện tại: <strong>{checkoutResult.nextPoints} điểm</strong></span>
              </div>
            )}

            <div className="mt-4 space-y-1 text-sm px-1 py-2 border-b border-gray-100">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Hình thức thanh toán:</span>
                <span className="font-medium text-gray-800">{checkoutResult.paymentLabel}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Tổng thanh toán:</span>
                <span className="text-base font-bold text-blue-600">{formatPrice(checkoutResult.total)}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  const placedOrder = checkoutResult.order;
                  setCheckoutResult(null);
                  if (onViewMyOrders) {
                    onViewMyOrders(placedOrder);
                  } else {
                    navigate("/orders", {
                      state: {
                        selectedOrderId: placedOrder.id,
                        guestOrder: placedOrder,
                      },
                    });
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl text-xs transition shadow-sm cursor-pointer"
              >
                <Package className="w-4 h-4" />
                <span>Xem Thông Tin Đơn Hàng</span>
              </button>
              {onBackToShop ? (
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutResult(null);
                    onBackToShop();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-4 rounded-xl text-xs transition cursor-pointer"
                >
                  <span>Tiếp tục mua hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to="/"
                  onClick={() => setCheckoutResult(null)}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-4 rounded-xl text-xs transition"
                >
                  <span>Tiếp tục mua hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {showLogin && (
        <LoginModal
          hint="Đăng nhập để tích điểm, dùng mã khuyến mãi và lưu thông tin đặt hàng"
          onClose={() => setShowLogin(false)}
          onSuccess={() => setShowLogin(false)}
        />
      )}
    </>
  );
}
