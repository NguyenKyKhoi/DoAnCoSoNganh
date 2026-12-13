import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Check, Printer, Package, Truck, CreditCard,
  User, CheckCircle2, XCircle, ChevronDown, RotateCcw, Edit3, X
} from "lucide-react";
import { formatPrice } from "../../utils/formatCurrency";
import { adjustInventoryForOrder, formatDateTimeNow } from "../../utils/salesSync";
import InvoicePrintModal from "./InvoicePrintModal";

const STEPS = [
  { key: "pending", label: "Đặt hàng" },
  { key: "approved", label: "Duyệt" },
  { key: "packed", label: "Đóng gói" },
  { key: "shipped", label: "Xuất kho" },
  { key: "completed", label: "Hoàn thành" },
];

export default function OrderDetailPage({ order, onBack, onUpdateOrder, onEdit }) {
  const navigate = useNavigate();
  const [showPrint, setShowPrint] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState(false);

  // Ảnh 4: Dropdown chọn hình thức giao hàng khi nhấn nút "Giao hàng"
  const [showDeliveryMenu, setShowDeliveryMenu] = useState(false);
  const deliveryMenuRef = useRef(null);

  // Ảnh 7: Popover "Xác nhận thanh toán"
  const [showPaymentPop, setShowPaymentPop] = useState(false);
  const [payMethod, setPayMethod] = useState(order.paymentMethod || "COD");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(() => formatDateTimeNow() + ":00");
  const [payRef, setPayRef] = useState("");
  const paymentPopRef = useRef(null);

  // Trạng thái phụ bên phải ("Tình trạng")
  const [subStatus, setSubStatus] = useState(order.subStatus || "");

  // Modal "Đóng gói và gửi thông tin sang đối tác vận chuyển" khi chọn "Dịch vụ vận chuyển khác"
  const [showOtherCarrierModal, setShowOtherCarrierModal] = useState(false);
  const [otherCodAmount, setOtherCodAmount] = useState("");
  const [otherWeight, setOtherWeight] = useState("0");
  const [otherLength, setOtherLength] = useState(10);
  const [otherWidth, setOtherWidth] = useState(10);
  const [otherHeight, setOtherHeight] = useState(10);
  const [otherNote, setOtherNote] = useState("");
  const [otherPartner, setOtherPartner] = useState("");
  const [otherShipperFee, setOtherShipperFee] = useState("0");

  useEffect(() => {
    const handler = (e) => {
      if (deliveryMenuRef.current && !deliveryMenuRef.current.contains(e.target)) {
        setShowDeliveryMenu(false);
      }
      if (paymentPopRef.current && !paymentPopRef.current.contains(e.target)) {
        setShowPaymentPop(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const stepIdx = STEPS.findIndex((s) => s.key === order.status);
  const amountPaid = Number(order.amountPaid) || 0;
  const remainingAmount = Math.max(0, (Number(order.totalAmount) || 0) - amountPaid);

  const getStepTime = (key) => {
    if (key === "pending") return order.orderedAt || order.createdAt;
    if (key === "approved") return order.approvedAt || (stepIdx >= 1 ? order.createdAt : "");
    if (key === "packed") return order.packedAt || "";
    if (key === "shipped") return order.shippedAt || "";
    if (key === "completed") return order.completedAt || "";
    return "";
  };

  // Ảnh 1 -> Ảnh 2: Duyệt đơn
  const handleApprove = () => {
    const now = formatDateTimeNow();
    onUpdateOrder({
      ...order,
      status: "approved",
      approvedAt: now,
    });
  };

  // Ảnh 4 -> Ảnh 5 & 6: Chọn hình thức giao hàng -> chuyển sang Đóng gói
  const handleSelectDeliveryMethod = (methodLabel) => {
    setShowDeliveryMenu(false);
    if (methodLabel === "Dịch vụ vận chuyển khác") {
      setOtherCodAmount(String(remainingAmount));
      setOtherWeight("0");
      setOtherNote("");
      setOtherPartner("");
      setOtherShipperFee("0");
      setShowOtherCarrierModal(true);
      return;
    }
    const now = formatDateTimeNow();
    const shipCode = order.shipmentCode || `FUN${order.code.replace(/\D/g, "") || "00001"}`;
    onUpdateOrder({
      ...order,
      status: "packed",
      packedAt: now,
      shippingMethod: methodLabel,
      shipmentCode: shipCode,
    });
  };

  // Xác nhận đóng gói & gửi thông tin sang đối tác vận chuyển khác
  const handleConfirmOtherCarrier = () => {
    const now = formatDateTimeNow();
    const shipCode = order.shipmentCode || `FUN${order.code.replace(/\D/g, "") || "00001"}`;
    const methodText = otherPartner
      ? `Dịch vụ vận chuyển khác (${otherPartner})`
      : "Dịch vụ vận chuyển khác";
    onUpdateOrder({
      ...order,
      status: "packed",
      packedAt: now,
      shippingMethod: methodText,
      shipmentCode: shipCode,
      codAmount: Number(otherCodAmount) || 0,
      pkgWeight: Number(otherWeight) || 0,
      pkgDimensions: `${otherLength}x${otherWidth}x${otherHeight}`,
      shippingNote: otherNote,
      shippingPartner: otherPartner,
      shipperFee: Number(otherShipperFee) || 0,
    });
    setShowOtherCarrierModal(false);
  };

  // Hủy đóng gói -> quay về approved
  const handleCancelPacking = () => {
    onUpdateOrder({
      ...order,
      status: "approved",
      packedAt: "",
    });
  };

  // Ảnh 5 -> Ảnh 7: Xuất kho -> Trừ stockQty thực tế!
  const handleShipOut = () => {
    if (!order.stockDeducted) {
      adjustInventoryForOrder(order.items, "issue");
    }
    const now = formatDateTimeNow();
    const isAlreadyPaid = remainingAmount <= 0;
    onUpdateOrder({
      ...order,
      status: isAlreadyPaid ? "completed" : "shipped",
      stockDeducted: true,
      shippedAt: now,
      completedAt: isAlreadyPaid ? now : "",
    });
  };

  // Ảnh 7: Áp dụng xác nhận thanh toán
  const handleOpenPaymentPop = () => {
    setPayMethod(order.paymentMethod || "COD");
    setPayAmount(String(remainingAmount));
    setPayDate(formatDateTimeNow() + ":00");
    setPayRef("");
    setShowPaymentPop(true);
  };

  const handleConfirmPayment = () => {
    const addAmt = Number(payAmount) || 0;
    if (addAmt <= 0) {
      alert("Vui lòng nhập số tiền thanh toán hợp lệ!");
      return;
    }
    const newPaid = Math.min(Number(order.totalAmount) || 0, amountPaid + addAmt);
    const newRemaining = Math.max(0, (Number(order.totalAmount) || 0) - newPaid);
    const now = formatDateTimeNow();

    // Nếu đã xuất kho và đã trả đủ -> Hoàn thành!
    const nextStatus =
      newRemaining <= 0 && (order.status === "shipped" || order.status === "completed")
        ? "completed"
        : order.status;

    onUpdateOrder({
      ...order,
      amountPaid: newPaid,
      paymentStatus: newRemaining <= 0 ? "paid" : "partial",
      paymentMethod: payMethod,
      paymentDate: payDate,
      paymentRef: payRef,
      status: nextStatus,
      completedAt: nextStatus === "completed" ? now : order.completedAt,
    });
    setShowPaymentPop(false);
  };

  // Hủy đơn
  const handleCancelOrder = () => {
    if (!window.confirm("Bạn có chắc muốn hủy đơn hàng này không?")) return;
    if (order.stockDeducted || order.status === "shipped" || order.status === "completed") {
      adjustInventoryForOrder(order.items, "restock");
    } else if (order.status === "pending" || order.status === "approved" || order.status === "packed") {
      adjustInventoryForOrder(order.items, "release");
    }
    onUpdateOrder({ ...order, status: "cancelled" });
    setShowActionMenu(false);
  };

  // Chuyển sang trang Tạo đơn trả hàng bên mục Khách trả hàng
  const handleReturnOrder = () => {
    navigate("/admin/tra-hang", { state: { returnOrder: order } });
  };

  const getHeaderBadge = () => {
    if (order.status === "cancelled") return { text: "Đã hủy", cls: "bg-red-50 text-red-700 border-red-200" };
    if (order.status === "pending") return { text: "Đặt hàng", cls: "bg-sky-50 text-sky-600 border-sky-200" };
    if (order.status === "completed") return { text: "Hoàn thành", cls: "bg-green-50 text-green-700 border-green-200" };
    return { text: "Đang giao dịch", cls: "bg-amber-50 text-amber-600 border-amber-200" };
  };

  const headerBadge = getHeaderBadge();

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      {/* Topbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBack}
              className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Đơn hàng
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-800">{order.code}</h1>
              <span className="text-xs text-gray-500">{order.createdAt}</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-600 pt-0.5">
              <button
                type="button"
                onClick={() => setShowPrint(true)}
                className="flex items-center gap-1 hover:text-blue-600 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> In đơn hàng
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowActionMenu((v) => !v)}
                  className="flex items-center gap-1 hover:text-blue-600 cursor-pointer"
                >
                  Thêm thao tác <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {showActionMenu && (
                  <div className="absolute left-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-30">
                    {order.status !== "cancelled" && order.status !== "completed" && (
                      <button
                        type="button"
                        onClick={handleCancelOrder}
                        className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Hủy đơn hàng
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stepper 5 bước (Ảnh 1, 2, 6, 8) */}
          {order.status !== "cancelled" && (
            <div className="hidden lg:flex items-start gap-1 text-xs">
              {STEPS.map((st, i) => {
                const done = i <= stepIdx;
                const timeStr = getStepTime(st.key);
                return (
                  <div key={st.key} className="flex items-start">
                    <div className="flex flex-col items-center w-24">
                      <span className={`mb-2 ${done ? "text-gray-800 font-semibold" : "text-gray-400"}`}>
                        {st.label}
                      </span>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition ${
                          done ? "bg-blue-600 text-white shadow-sm" : "bg-gray-200 text-gray-400"
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : null}
                      </div>
                      {done && timeStr && (
                        <span className="mt-1.5 text-[10px] text-gray-400 text-center whitespace-nowrap">
                          {timeStr}
                        </span>
                      )}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`w-10 h-0.5 mt-9 -mx-2 ${i < stepIdx ? "bg-blue-600" : "bg-gray-200"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Nút Sửa đơn & Duyệt đơn ở góc trên phải (Ảnh 1) */}
          <div className="flex items-center gap-2">
            {order.status === "pending" && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg shadow-xs cursor-pointer"
              >
                <Edit3 className="w-4 h-4" /> Sửa đơn
              </button>
            )}
            {order.status === "pending" && (
              <button
                type="button"
                onClick={handleApprove}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
              >
                Duyệt đơn
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Duyệt yêu cầu hủy đơn từ khách hàng */}
          {order.cancelRequest?.status === "pending_approval" && order.status !== "cancelled" && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-5 space-y-3 shadow-sm">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="text-sm font-bold text-orange-900">
                    Khách hàng gửi yêu cầu hủy đơn
                  </h3>
                  <p className="text-xs text-orange-800 mt-1">
                    Lý do: <span className="font-semibold">{order.cancelRequest.reason}</span>
                    {order.cancelRequest.requestedAt ? ` (${order.cancelRequest.requestedAt})` : ""}
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 border border-orange-300">
                  Chờ cửa hàng duyệt
                </span>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (order.stockDeducted || order.status === "shipped" || order.status === "completed") {
                      adjustInventoryForOrder(order.items, "restock");
                    } else if (order.status === "pending" || order.status === "approved" || order.status === "packed") {
                      adjustInventoryForOrder(order.items, "release");
                    }
                    onUpdateOrder({
                      ...order,
                      status: "cancelled",
                      cancelReason: order.cancelRequest.reason,
                      cancelledBy: "Khách hàng (Cửa hàng đã duyệt)",
                      cancelledAt: formatDateTimeNow(),
                      cancelRequest: {
                        ...order.cancelRequest,
                        status: "approved",
                        customerBearsShipping: true,
                        approvedAt: formatDateTimeNow(),
                      },
                    });
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Duyệt hủy đơn
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateOrder({
                      ...order,
                      cancelRequest: {
                        ...order.cancelRequest,
                        status: "rejected",
                        rejectedAt: formatDateTimeNow(),
                      },
                    });
                  }}
                  className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Từ chối hủy
                </button>
              </div>
            </div>
          )}

          {/* Card Thông tin khách hàng (Ảnh 1 & 2) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-800">Thông tin khách hàng</h2>
              <span className="text-xs text-gray-500">
                Nguồn <b className="text-gray-800">{order.source}</b>
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
              <User className="w-4 h-4" />
              <span>{order.customerName}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-gray-500 uppercase tracking-wide">ĐỊA CHỈ GIAO HÀNG</div>
                <div className="text-gray-700">Giao hàng</div>
                <div className="text-gray-600">{order.customerPhone || "---"}</div>
                <div className="text-gray-600">{order.customerAddress || "Chi nhánh Hà Nội"}</div>
              </div>
              <div className="space-y-1">
                <div className="font-bold text-gray-500 uppercase tracking-wide">HOÁ ĐƠN ĐẾN</div>
                <div className="text-gray-700">Giao hàng</div>
                <div className="text-gray-600">{order.customerPhone || "---"}</div>
                <div className="text-gray-600">{order.customerAddress || "Chi nhánh Hà Nội"}</div>
              </div>
            </div>
          </div>

          {/* Card Thông tin sản phẩm (Ảnh 1, 2, 3) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 font-bold text-sm text-gray-800">
              Thông tin sản phẩm
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-5 py-2.5 font-semibold">Mã SKU</th>
                    <th className="text-left px-5 py-2.5 font-semibold">Tên sản phẩm</th>
                    <th className="text-right px-5 py-2.5 font-semibold">Đơn giá</th>
                    <th className="text-center px-5 py-2.5 font-semibold">Số lượng</th>
                    <th className="text-right px-5 py-2.5 font-semibold">Chiết khấu</th>
                    <th className="text-right px-5 py-2.5 font-semibold">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(order.items || []).map((it, idx) => (
                    <tr key={idx}>
                      <td className="px-5 py-3 text-xs font-mono text-blue-600">{it.sku}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-gray-800">{it.name}</div>
                        {it.variantName && <div className="text-xs text-gray-400">{it.variantName}</div>}
                      </td>
                      <td className="px-5 py-3 text-right">{formatPrice(it.price)}</td>
                      <td className="px-5 py-3 text-center font-semibold">{it.quantity}</td>
                      <td className="px-5 py-3 text-right text-gray-500">{formatPrice(it.discount || 0)}</td>
                      <td className="px-5 py-3 text-right font-bold">{formatPrice(it.lineTotal ?? it.price * it.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-5 border-t border-gray-100 flex justify-end">
              <div className="w-80 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Tổng tiền</span>
                  <span>{formatPrice(order.subtotal || order.totalAmount)}</span>
                </div>
                {(order.vatAmount || 0) > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>VAT</span>
                    <span>{formatPrice(order.vatAmount)}</span>
                  </div>
                )}
                {order.promoCode && (() => {
                  const ptsDisc = Number(order.pointsUsed || 0) * 1000;
                  const promoDisc = Math.max(0, Number(order.discountAmount || 0) - ptsDisc);
                  return (
                    <div className="flex justify-between text-emerald-700">
                      <span>Ưu đãi (Mã {order.promoCode})</span>
                      <span className="font-medium">-{formatPrice(promoDisc)}</span>
                    </div>
                  );
                })()}
                {Number(order.pointsUsed) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Điểm tích lũy ({order.pointsUsed} điểm)</span>
                    <span className="font-medium">-{formatPrice(Number(order.pointsUsed) * 1000)}</span>
                  </div>
                )}
                {!order.promoCode && !(Number(order.pointsUsed) > 0) && (
                  <div className="flex justify-between text-gray-600">
                    <span>Chiết khấu</span>
                    <span>{order.discountAmount ? `-${formatPrice(order.discountAmount)}` : formatPrice(0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600 gap-2">
                  <span>
                    Vận chuyển{" "}
                    <span className="text-gray-800 font-medium">
                      ({order.shippingLabel || order.shippingMethod || "Miễn phí"})
                    </span>
                  </span>
                  <span className="shrink-0">{formatPrice(order.shippingFee || 0)}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-200">
                  <span>Khách phải trả</span>
                  <span className="text-gray-900">{formatPrice(order.totalAmount)}</span>
                </div>
                {order.installmentInfo && (
                  <div className="text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 space-y-0.5">
                    <div className="font-semibold">
                      Trả góp {order.installmentInfo.months} tháng (trả trước {order.installmentInfo.downPercent}%)
                    </div>
                    <div>
                      Trả trước {formatPrice(order.installmentInfo.downPayment)} • Góp{" "}
                      {formatPrice(order.installmentInfo.monthlyAmount)}/tháng
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card Thanh toán (Ảnh 3 & Ảnh 7) - hiện từ bước Duyệt trở đi */}
          {order.status !== "pending" && order.status !== "cancelled" && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center justify-between flex-wrap gap-4 relative">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <CreditCard className="w-4 h-4 text-gray-500" />
                  <span>Thanh toán</span>
                  {remainingAmount <= 0 && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 font-semibold">
                      Đã thanh toán đủ
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-8 text-xs text-gray-600">
                  <span>
                    Đã thanh toán: <b className="text-gray-900">{formatPrice(amountPaid)}</b>
                  </span>
                  <span>
                    Còn phải trả: <b className="text-gray-900">{formatPrice(remainingAmount)}</b>
                  </span>
                </div>
              </div>

              {remainingAmount > 0 && (
                <div ref={paymentPopRef} className="relative">
                  <button
                    type="button"
                    onClick={handleOpenPaymentPop}
                    className="px-4 py-2 text-sm border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-lg shadow-xs cursor-pointer"
                  >
                    Xác nhận thanh toán
                  </button>

                  {/* Popover Xác nhận thanh toán (Ảnh 7) */}
                  {showPaymentPop && (
                    <div className="absolute right-0 bottom-full mb-2 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 z-40 space-y-3 text-xs">
                      <div>
                        <label className="block text-gray-600 mb-1">Phương thức thanh toán</label>
                        <select
                          value={payMethod}
                          onChange={(e) => setPayMethod(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="COD">COD</option>
                          <option value="Chuyển khoản / VietQR">Chuyển khoản / VietQR</option>
                          <option value="Tiền mặt">Tiền mặt</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-gray-600 mb-1">Số tiền thanh toán</label>
                        <div className="flex items-center border border-gray-300 rounded-lg px-3 py-1.5 bg-white">
                          <span className="text-gray-400 mr-2">đ</span>
                          <input
                            type="number"
                            min="0"
                            value={payAmount}
                            onChange={(e) => setPayAmount(e.target.value)}
                            className="w-full text-right text-sm font-semibold text-gray-800 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-600 mb-1">Ngày thanh toán</label>
                        <input
                          type="text"
                          value={payDate}
                          onChange={(e) => setPayDate(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-700"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setShowPaymentPop(false)}
                          className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                        >
                          Đóng
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmPayment}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
                        >
                          Áp dụng
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Card Đóng gói (sau khi đã duyệt) */}
          {order.status === "approved" && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <Package className="w-4 h-4 text-gray-500" />
                  <span>Đóng gói</span>
                </div>
                <div className="text-xs text-gray-500">
                  Hình thức: <span className="font-medium text-gray-700">{order.shippingLabel || order.shippingMethod || "Đẩy qua hãng vận chuyển"}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectDeliveryMethod(order.shippingMethod || "Đẩy qua hãng vận chuyển")}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
              >
                Đóng gói
              </button>
            </div>
          )}

          {/* Ảnh 5: Đóng gói -> Chờ giao hàng + Nút Hủy đóng gói & Xuất kho */}
          {order.status === "packed" && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-800 border-b border-gray-100 pb-3">
                <Truck className="w-4 h-4 text-gray-500" />
                <span>Giao hàng</span>
              </div>

              <div className="border border-gray-200 rounded-xl p-4 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="font-bold text-sm text-gray-800">
                    {order.shipmentCode || `FUN${order.code.replace(/\D/g, "")}`}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    Chờ giao hàng
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                  <div>
                    <div className="text-gray-400">Phương thức</div>
                    <div className="text-gray-800 font-medium mt-0.5">{order.shippingMethod}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Mã vận đơn</div>
                    <div className="text-gray-800 font-medium mt-0.5">
                      {order.shipmentCode || `FUN${order.code.replace(/\D/g, "")}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400">Ngày đóng gói</div>
                    <div className="text-gray-800 font-medium mt-0.5">{order.packedAt || order.createdAt}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Tổng tiền</div>
                    <div className="text-gray-800 font-bold mt-0.5">{formatPrice(order.totalAmount)}</div>
                  </div>
                </div>

                <div className="text-xs pt-2 border-t border-gray-100">
                  <div className="text-gray-400 mb-1">Sản phẩm</div>
                  {(order.items || []).map((it, idx) => (
                    <div key={idx} className="text-gray-700 font-medium">
                      {it.quantity} x {it.name}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={handleShipOut}
                    className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm cursor-pointer"
                  >
                    Xuất kho
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Ảnh 7: Sau khi Xuất kho / Hoàn thành -> Tất cả sản phẩm đã được giao + Hoàn trả hàng đã giao */}
          {(order.status === "shipped" || order.status === "completed") && (
            <>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span>Tất cả sản phẩm đã được giao</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex items-center gap-3 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="font-bold text-gray-800">
                    {order.shipmentCode || `FUN${order.code.replace(/\D/g, "")}`}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">
                    Đã giao hàng
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                  <RotateCcw className="w-4 h-4 text-gray-500" />
                  <span>Hoàn trả hàng đã giao</span>
                </div>
                <button
                  type="button"
                  onClick={handleReturnOrder}
                  className="px-4 py-2 text-xs border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium cursor-pointer"
                >
                  Hoàn trả
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-5">
          {/* Card Thông tin đơn hàng (Ảnh 1 & 2) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h2 className="text-sm font-bold text-gray-800">Thông tin đơn hàng</h2>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${headerBadge.cls}`}>
                {headerBadge.text}
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-semibold text-gray-800 py-1">
              <Truck className="w-3.5 h-3.5 text-gray-500" />
              <span>{order.branch || "Chi nhánh Hà Nội"}</span>
            </div>

            <div className="space-y-2.5 text-gray-600">
              <div className="flex justify-between">
                <span>Thuế</span>
                <span className="text-gray-800 font-medium text-right">
                  : {order.taxPolicy || (order.source === "Tại quầy (POS)" ? "Giá đã bao gồm thuế" : "Giá chưa bao gồm thuế")}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Ngày chứng từ</span>
                <span className="text-gray-800 font-medium">: {order.createdAt}</span>
              </div>
              <div className="flex justify-between">
                <span>Kênh bán hàng</span>
                <span className="text-gray-800 font-medium">: {order.source || "---"}</span>
              </div>
              <div className="flex justify-between">
                <span>Nhân viên bán hàng</span>
                <span className="text-gray-800 font-medium">: {order.createdBy || "admin"}</span>
              </div>
            </div>
          </div>

          {/* Card YÊU CẦU ĐẶC BIỆT / GHI CHÚ */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2 text-xs">
            <div className="font-bold text-gray-700 uppercase">YÊU CẦU ĐẶC BIỆT / GHI CHÚ</div>
            <div className="text-gray-600">{order.note || "Chưa có yêu cầu đặc biệt"}</div>
          </div>
        </div>
      </div>

      {/* Modal Đóng gói và gửi thông tin sang đối tác vận chuyển (Dịch vụ vận chuyển khác) */}
      {showOtherCarrierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">
                Đóng gói và gửi thông tin sang đối tác vận chuyển
              </h3>
              <button
                type="button"
                onClick={() => setShowOtherCarrierModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 text-sm">
              {/* Thông tin gói hàng */}
              <div className="space-y-3.5">
                <div className="font-bold text-gray-800 text-xs uppercase tracking-wide">
                  Thông tin gói hàng
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs text-gray-600">Tiền thu hộ:</label>
                  <div className="sm:col-span-2 flex items-center border border-gray-300 rounded px-3 py-2 bg-white max-w-xs">
                    <span className="text-gray-400 mr-2 text-xs">đ</span>
                    <input
                      type="number"
                      min="0"
                      value={otherCodAmount}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setOtherCodAmount(e.target.value)}
                      className="w-full text-right text-sm font-medium text-gray-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs text-gray-600 flex items-center gap-1">
                    <span>Khối lượng (g)</span>
                    <span
                      title="Nhập khối lượng gói hàng tính theo gram"
                      className="w-3.5 h-3.5 rounded-full bg-gray-600 text-white text-[9px] font-bold inline-flex items-center justify-center"
                    >
                      ?
                    </span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={otherWeight}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setOtherWeight(e.target.value)}
                    placeholder="0"
                    className="sm:col-span-2 border border-gray-300 rounded px-3 py-2 text-sm text-gray-800 max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs text-gray-600">Thể tích (cm3):</label>
                  <div className="sm:col-span-2 flex items-center gap-2 text-xs text-gray-600">
                    <span>Dài</span>
                    <input
                      type="number"
                      value={otherLength}
                      onChange={(e) => setOtherLength(e.target.value)}
                      className="w-14 border border-gray-300 rounded px-2 py-1.5 text-center text-sm"
                    />
                    <span>Rộng</span>
                    <input
                      type="number"
                      value={otherWidth}
                      onChange={(e) => setOtherWidth(e.target.value)}
                      className="w-14 border border-gray-300 rounded px-2 py-1.5 text-center text-sm"
                    />
                    <span>Cao</span>
                    <input
                      type="number"
                      value={otherHeight}
                      onChange={(e) => setOtherHeight(e.target.value)}
                      className="w-14 border border-gray-300 rounded px-2 py-1.5 text-center text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-start gap-2">
                  <label className="text-xs text-gray-600 pt-2">Ghi chú:</label>
                  <textarea
                    rows={2}
                    value={otherNote}
                    onChange={(e) => setOtherNote(e.target.value)}
                    placeholder="Nhập ghi chú..."
                    className="sm:col-span-2 border border-gray-300 rounded p-2.5 text-xs max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Đối tác vận chuyển */}
              <div className="space-y-3.5 pt-3 border-t border-gray-100">
                <div className="font-bold text-gray-800 text-xs uppercase tracking-wide">
                  Đối tác vận chuyển
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs text-gray-600">Đối tác</label>
                  <select
                    value={otherPartner}
                    onChange={(e) => setOtherPartner(e.target.value)}
                    className="sm:col-span-2 border border-gray-300 rounded px-3 py-2 text-sm bg-white max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="">Chọn đối tác</option>
                    <option value="GrabExpress">GrabExpress</option>
                    <option value="Ahamove">Ahamove</option>
                    <option value="BeDelivery">BeDelivery</option>
                    <option value="Lalamove">Lalamove</option>
                    <option value="Viettel Post">Viettel Post</option>
                    <option value="Shipper riêng">Shipper riêng</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs text-gray-600">Phí trả shipper</label>
                  <div className="sm:col-span-2 flex items-center border border-gray-300 rounded px-3 py-2 bg-white max-w-xs">
                    <span className="text-gray-400 mr-2 text-xs">đ</span>
                    <input
                      type="number"
                      min="0"
                      value={otherShipperFee}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setOtherShipperFee(e.target.value)}
                      className="w-full text-right text-sm font-medium text-gray-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOtherCarrierModal(false)}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-100 cursor-pointer"
              >
                Thoát
              </button>
              <button
                type="button"
                onClick={handleConfirmOtherCarrier}
                className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm cursor-pointer"
              >
                Đóng gói
              </button>
            </div>
          </div>
        </div>
      )}

      {showPrint && <InvoicePrintModal order={order} onClose={() => setShowPrint(false)} />}
    </div>
  );
}
