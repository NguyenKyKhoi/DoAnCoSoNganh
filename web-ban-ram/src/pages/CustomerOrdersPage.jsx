import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Package, ArrowLeft, Check, Clock, Truck, CheckCircle2,
  XCircle, CreditCard, MapPin, Phone, Mail, User, ShoppingBag, Gift
} from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import { getStoredOrders, saveStoredOrders, formatDateTimeNow, adjustInventoryForOrder } from "../utils/salesSync";
import { getCustomerProfile, getCustomerPoints } from "../utils/customerSync";

const STATUS_MAP = {
  pending: { label: "Chờ duyệt", cls: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  approved: { label: "Đã duyệt", cls: "bg-blue-500/20 text-blue-300 border-blue-500/40" },
  packed: { label: "Đã đóng gói", cls: "bg-indigo-500/20 text-indigo-300 border-indigo-500/40" },
  shipped: { label: "Đang giao", cls: "bg-purple-500/20 text-purple-300 border-purple-500/40" },
  completed: { label: "Hoàn thành", cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" },
  cancelled: { label: "Đã hủy", cls: "bg-red-500/20 text-red-300 border-red-500/40" },
};

const STEPS = [
  { key: "pending", label: "Đặt hàng" },
  { key: "approved", label: "Đã duyệt" },
  { key: "packed", label: "Đóng gói" },
  { key: "shipped", label: "Xuất kho" },
  { key: "completed", label: "Hoàn thành" },
];

export default function CustomerOrdersPage({ initialOrder = null, onBackToShop }) {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState(getStoredOrders);
  const [filterTab, setFilterTab] = useState("all"); // "all" | "active" | "completed" | "cancelled"
  const [selectedOrderId, setSelectedOrderId] = useState(
    () => initialOrder?.id || location.state?.selectedOrderId || null
  );
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    const sync = () => setOrders(getStoredOrders());
    window.addEventListener("sales_orders_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("sales_orders_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (location.state?.selectedOrderId) {
      setSelectedOrderId(location.state.selectedOrderId);
    }
  }, [location.state]);

  useEffect(() => {
    setSelectedOrderId(initialOrder?.id || location.state?.selectedOrderId || null);
  }, [user?.username]);

  const savedProfile = useMemo(
    () => (isLoggedIn && user ? getCustomerProfile(user.username) : null),
    [isLoggedIn, user]
  );

  // Lọc đơn hàng của khách hiện tại
  const myOrders = useMemo(() => {
    if (isLoggedIn && user) {
      return orders.filter(
        (o) =>
          o.createdBy === user.username ||
          o.customerName === user.name ||
          (savedProfile?.phone && o.customerPhone === savedProfile.phone)
      );
    }
    // Khách vãng lai vừa đặt xong: chỉ hiển thị đơn vừa đặt được truyền qua state
    const guestOrder = initialOrder || location.state?.guestOrder;
    if (guestOrder) {
      const live = orders.find((o) => o.id === guestOrder.id);
      return [live || guestOrder];
    }
    return [];
  }, [orders, isLoggedIn, user, savedProfile, initialOrder, location.state]);

  const filteredOrders = useMemo(() => {
    if (filterTab === "active") {
      return myOrders.filter((o) =>
        ["pending", "approved", "packed", "shipped"].includes(o.status)
      );
    }
    if (filterTab === "completed") return myOrders.filter((o) => o.status === "completed");
    if (filterTab === "cancelled") return myOrders.filter((o) => o.status === "cancelled");
    return myOrders;
  }, [myOrders, filterTab]);

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;
    return myOrders.find((o) => o.id === selectedOrderId) || null;
  }, [selectedOrderId, myOrders]);

  const executeCancelOrder = (order, reasonText = "") => {
    const cleanReason = reasonText.trim();
    adjustInventoryForOrder(order.items, "release");
    const nextOrders = orders.map((o) => {
      if (o.id !== order.id) return o;
      return {
        ...o,
        status: "cancelled",
        cancelReason: cleanReason,
        cancelledBy: "Khách hàng",
        cancelledAt: formatDateTimeNow(),
      };
    });
    saveStoredOrders(nextOrders);
    setOrders(nextOrders);
  };

  const handleRequestCancel = (order, e) => {
    if (e) e.stopPropagation();
    if (order.status === "pending") {
      if (!window.confirm(`Bạn có chắc muốn hủy đơn hàng ${order.code} không?`)) return;
      executeCancelOrder(order, "");
      return;
    }
    setCancellingOrder(order);
    setCancelReason("");
    setCancelError("");
  };

  const handleConfirmCancelWithReason = (e) => {
    e.preventDefault();
    if (!cancellingOrder) return;
    if (!cancelReason.trim()) {
      setCancelError("Vui lòng nhập lý do hủy đơn.");
      return;
    }
    const cleanReason = cancelReason.trim();
    const nextOrders = orders.map((o) => {
      if (o.id !== cancellingOrder.id) return o;
      return {
        ...o,
        cancelRequest: {
          status: "pending_approval",
          reason: cleanReason,
          requestedAt: formatDateTimeNow(),
        },
      };
    });
    saveStoredOrders(nextOrders);
    setOrders(nextOrders);
    setCancellingOrder(null);
    setCancelReason("");
    setCancelError("");
  };

  const cancelModal = cancellingOrder && (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setCancellingOrder(null)}
    >
      <form
        onSubmit={handleConfirmCancelWithReason}
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Yêu cầu hủy đơn hàng {cancellingOrder.code}</h3>
            <p className="text-xs text-slate-300 mt-1">
              Yêu cầu hủy cần được cửa hàng duyệt. Nếu lý do hủy không phải do cửa hàng, khách hàng sẽ chịu phí ship chuyển hoàn lại cho cửa hàng (nếu phát sinh).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCancellingOrder(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            "Đổi ý không mua nữa",
            "Đặt nhầm sản phẩm / dung lượng",
            "Thay đổi địa chỉ / SĐT nhận hàng",
            "Thời gian giao hàng lâu",
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setCancelReason(preset);
                setCancelError("");
              }}
              className={`text-[11px] px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                cancelReason === preset
                  ? "bg-blue-600/30 border-blue-400 text-blue-200"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Lý do hủy đơn <span className="text-red-400">*</span>
          </label>
          <textarea
            rows={3}
            value={cancelReason}
            onChange={(e) => {
              setCancelReason(e.target.value);
              if (cancelError) setCancelError("");
            }}
            placeholder="Nhập lý do bạn muốn hủy đơn hàng này..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
          />
          {cancelError && <p className="text-xs text-red-400 mt-1.5">{cancelError}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => setCancellingOrder(null)}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-700 hover:bg-slate-600 cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            Gửi yêu cầu hủy
          </button>
        </div>
      </form>
    </div>
  );

  // ─── CHI TIẾT ĐƠN HÀNG CỦA KHÁCH ────────────────────────────────────────────
  if (selectedOrder) {
    const st = STATUS_MAP[selectedOrder.status] || STATUS_MAP.pending;
    const currentStepIdx = STEPS.findIndex((s) => s.key === selectedOrder.status);

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSelectedOrderId(null)}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách đơn hàng</span>
          </button>

          <div className="flex items-center gap-2.5 flex-wrap">
            {["pending", "approved", "packed"].includes(selectedOrder.status) &&
              selectedOrder.cancelRequest?.status !== "pending_approval" && (
                <button
                  type="button"
                  onClick={(e) => handleRequestCancel(selectedOrder, e)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border border-red-500/40 bg-red-500/15 text-red-300 hover:bg-red-500/25 transition cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Hủy đơn</span>
                </button>
              )}
            {selectedOrder.cancelRequest?.status === "pending_approval" && selectedOrder.status !== "cancelled" && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-500/40">
                Chờ duyệt hủy
              </span>
            )}
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${st.cls}`}>
              {st.label}
            </span>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700 pb-4">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Đơn hàng</span>
                <span className="text-blue-400 font-mono">{selectedOrder.code}</span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">Đặt lúc: {selectedOrder.createdAt}</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Tổng thanh toán</div>
              <div className="text-xl font-extrabold text-blue-400">
                {formatPrice(selectedOrder.totalAmount)}
              </div>
            </div>
          </div>

          {/* Tiến trình xử lý đơn hàng */}
          {selectedOrder.status !== "cancelled" ? (
            <div className="py-2">
              <div className="grid grid-cols-5 gap-2">
                {STEPS.map((step, idx) => {
                  const done = currentStepIdx >= idx;
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition ${
                          done
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-slate-900 border-slate-700 text-slate-500"
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span className={`text-[11px] font-medium ${done ? "text-white" : "text-slate-500"}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3.5 flex items-start gap-2 text-xs text-red-300">
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div>Đơn hàng này đã bị hủy.</div>
                {selectedOrder.cancelReason && selectedOrder.cancelReason !== "Khách hàng hủy trước khi duyệt" && (
                  <div className="text-red-200/80 mt-0.5">
                    Lý do: <span className="font-medium text-white">{selectedOrder.cancelReason}</span>
                  </div>
                )}
                {(selectedOrder.cancelRequest?.customerBearsShipping ||
                  Number(selectedOrder.cancelRequest?.returnShippingFeeByCustomer ?? selectedOrder.cancelRequest?.shippingFeeByCustomer) > 0) && (
                  <div className="text-amber-300 mt-0.5">
                    Vui lòng khách chịu mọi phí ship khi trả hàng với lỗi không phải bên cửa hàng
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Thông tin nhận hàng & thanh toán */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-900/60 border border-slate-700/70 rounded-xl p-4 space-y-2">
              <div className="font-bold text-slate-200 uppercase text-[11px] tracking-wider mb-2">
                Thông tin người nhận
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-white">{selectedOrder.customerName}</span>
              </div>
              {selectedOrder.customerPhone && (
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{selectedOrder.customerPhone}</span>
                </div>
              )}
              {selectedOrder.customerEmail && (
                <div className="flex items-center gap-2 text-slate-300">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{selectedOrder.customerEmail}</span>
                </div>
              )}
              <div className="flex items-start gap-2 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{selectedOrder.customerAddress || "Đặt hàng qua Website"}</span>
              </div>
              {selectedOrder.note && (
                <div className="pt-2 border-t border-slate-800 text-slate-300">
                  <span className="text-slate-400">Yêu cầu đặc biệt: </span>
                  {selectedOrder.note}
                </div>
              )}
            </div>

            <div className="bg-slate-900/60 border border-slate-700/70 rounded-xl p-4 space-y-2">
              <div className="font-bold text-slate-200 uppercase text-[11px] tracking-wider mb-2">
                Thanh toán & Vận chuyển
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" /> Hình thức:
                </span>
                <span className="font-medium text-white">{selectedOrder.paymentMethod || "COD"}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Trạng thái thanh toán:</span>
                <span className={selectedOrder.paymentStatus === "paid" ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
                  {selectedOrder.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> Giao hàng:
                </span>
                <span className="text-slate-200">{selectedOrder.shippingLabel || "Miễn phí giao hàng"}</span>
              </div>
              {selectedOrder.installmentInfo && (
                <div className="mt-2 pt-2 border-t border-slate-800 text-blue-300 space-y-1">
                  <div>Trả trước: <strong>{formatPrice(selectedOrder.installmentInfo.downPayment)}</strong></div>
                  <div>Góp mỗi tháng: <strong>{formatPrice(selectedOrder.installmentInfo.monthlyAmount)}/tháng</strong> ({selectedOrder.installmentInfo.months} tháng)</div>
                </div>
              )}
            </div>
          </div>

          {/* Danh sách sản phẩm */}
          <div className="bg-slate-900/60 border border-slate-700/70 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 text-xs font-bold text-slate-200 uppercase">
              Sản phẩm đã đặt
            </div>
            <div className="divide-y divide-slate-800">
              {(selectedOrder.items || []).map((it, idx) => (
                <div key={idx} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{it.name}</div>
                    <div className="text-slate-400 mt-0.5">
                      SKU: {it.sku} • {formatPrice(it.price)} x {it.quantity}
                    </div>
                  </div>
                  <div className="font-bold text-blue-400 shrink-0 text-sm">
                    {formatPrice(it.lineTotal ?? it.price * it.quantity)}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 bg-slate-900/90 border-t border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Tạm tính</span>
                <span className="text-slate-200">{formatPrice(selectedOrder.subtotal ?? selectedOrder.totalAmount)}</span>
              </div>
              {selectedOrder.promoCode && (() => {
                const ptsDisc = Number(selectedOrder.pointsUsed || 0) * 1000;
                const promoDisc = Math.max(0, Number(selectedOrder.discountAmount || 0) - ptsDisc);
                return (
                  <div className="flex justify-between text-emerald-400">
                    <span>Ưu đãi (Mã {selectedOrder.promoCode})</span>
                    <span>-{formatPrice(promoDisc)}</span>
                  </div>
                );
              })()}
              {Number(selectedOrder.pointsUsed) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Điểm tích lũy ({selectedOrder.pointsUsed} điểm)</span>
                  <span>-{formatPrice(Number(selectedOrder.pointsUsed) * 1000)}</span>
                </div>
              )}
              {!selectedOrder.promoCode && !(Number(selectedOrder.pointsUsed) > 0) && Number(selectedOrder.discountAmount) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Giảm giá</span>
                  <span>-{formatPrice(selectedOrder.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>
                  Phí vận chuyển ({selectedOrder.shippingLabel || selectedOrder.shippingMethod || "Miễn phí"})
                </span>
                <span className="text-slate-200">
                  {Number(selectedOrder.shippingFee) > 0
                    ? `+${formatPrice(selectedOrder.shippingFee)}`
                    : "Miễn phí"}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-1.5 border-t border-slate-800">
                <span>Tổng thanh toán</span>
                <span className="text-blue-400">{formatPrice(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
        {cancelModal}
      </div>
    );
  }

  // ─── DANH SÁCH ĐƠN HÀNG CỦA KHÁCH ──────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-400" />
            <span>Thông Tin Đơn Hàng</span>
          </h1>
        </div>

        {onBackToShop ? (
          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại mua sắm</span>
          </button>
        ) : (
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại mua sắm</span>
          </Link>
        )}
      </div>

      {/* Thẻ Thông tin khách hàng */}
      {isLoggedIn && user && (
        <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Thông tin khách hàng
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-base font-bold text-white flex items-center gap-1.5">
                  <User className="w-4 h-4 text-blue-400" />
                  {savedProfile?.name || user.name}
                </span>
                {(savedProfile?.phone || user.phone) && (
                  <span className="text-xs text-slate-300 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {savedProfile?.phone || user.phone}
                  </span>
                )}
                {(savedProfile?.email || user.email) && (
                  <span className="text-xs text-slate-300 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {savedProfile?.email || user.email}
                  </span>
                )}
              </div>
              {savedProfile?.address && (
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{savedProfile.address}</span>
                </div>
              )}
            </div>

            <div className="bg-slate-900/70 border border-slate-700 rounded-xl px-4 py-2.5 flex items-center gap-2.5 shrink-0">
              <Gift className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-[11px] text-slate-400">Điểm tích lũy</div>
                <div className="text-sm font-bold text-amber-300">
                  {getCustomerPoints(user.username)} điểm
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs lọc trạng thái */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: `Tất cả (${myOrders.length})` },
          {
            id: "active",
            label: `Đang đặt (${myOrders.filter((o) => ["pending", "approved", "packed", "shipped"].includes(o.status)).length})`,
          },
          {
            id: "completed",
            label: `Hoàn thành (${myOrders.filter((o) => o.status === "completed").length})`,
          },
          {
            id: "cancelled",
            label: `Đã hủy (${myOrders.filter((o) => o.status === "cancelled").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filterTab === tab.id
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white border border-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Danh sách */}
      {filteredOrders.length === 0 ? (
        <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-12 text-center space-y-3">
          <ShoppingBag className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">Chưa có đơn hàng nào</h3>
          <p className="text-xs text-slate-400">
            Hãy thêm sản phẩm vào giỏ và đặt hàng để theo dõi trạng thái đơn tại đây.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((o) => {
            const st = STATUS_MAP[o.status] || STATUS_MAP.pending;
            const totalQty = (o.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0);
            return (
              <div
                key={o.id}
                onClick={() => setSelectedOrderId(o.id)}
                className="bg-slate-800 hover:bg-slate-800/90 border border-slate-700/80 hover:border-blue-500/60 rounded-xl p-4 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono font-bold text-blue-400 text-sm">{o.code}</span>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${st.cls}`}>
                      {st.label}
                    </span>
                    {o.cancelRequest?.status === "pending_approval" && o.status !== "cancelled" && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border bg-orange-500/20 text-orange-300 border-orange-500/40">
                        Chờ duyệt hủy
                      </span>
                    )}
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {o.createdAt}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300">
                    {(o.items || []).map((it) => `${it.name} (x${it.quantity})`).join(", ")}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Người nhận: <span className="text-slate-200 font-medium">{o.customerName}</span>
                    {o.customerPhone ? ` • ${o.customerPhone}` : ""}
                    {o.customerAddress ? ` • ${o.customerAddress}` : ""}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {totalQty} sản phẩm • Thanh toán: {o.paymentMethod || "COD"}
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0 space-y-1.5">
                  <div className="text-base font-bold text-white">{formatPrice(o.totalAmount)}</div>
                  <div className="flex sm:justify-end items-center gap-2.5">
                    {["pending", "approved", "packed"].includes(o.status) &&
                      o.cancelRequest?.status !== "pending_approval" && (
                        <button
                          type="button"
                          onClick={(e) => handleRequestCancel(o, e)}
                          className="text-xs font-semibold text-red-400 hover:text-red-300 border border-red-500/35 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1 rounded-lg transition cursor-pointer"
                        >
                          Hủy đơn
                        </button>
                      )}
                    <span className="text-xs text-blue-400 font-medium">Xem chi tiết →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {cancelModal}
    </div>
  );
}
