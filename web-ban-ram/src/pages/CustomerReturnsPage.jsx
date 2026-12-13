import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  RotateCcw, Search, Plus, X, ArrowLeft, Calendar,
  CheckCircle2, Package, CreditCard, Truck, Trash2, HelpCircle
} from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import {
  getStoredOrders,
  saveStoredOrders,
  getStoredReturns,
  saveStoredReturns,
  generateNextReturnCode,
  formatDateTimeNow,
  adjustInventoryForOrder,
} from "../utils/salesSync";

const RETURN_REASONS = [
  "Hàng hỏng",
  "Lỗi kỹ thuật / Không tương thích",
  "Khách đổi ý",
  "Giao sai sản phẩm",
  "Lý do khác",
];

const getTodayDateStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDateShort = (d = new Date()) => {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

export default function CustomerReturnsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState("list"); // "list" | "create" | "detail"
  const [returns, setReturns] = useState(getStoredReturns);
  const [orders, setOrders] = useState(getStoredOrders);
  const [selectedReturn, setSelectedReturn] = useState(null);

  // Filters on List view (Ảnh 1)
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState(""); // "" | "received" | "receiving"
  const [showFilterDrop, setShowFilterDrop] = useState(false);

  // Modal "Chọn đơn để trả hàng" (Ảnh 2)
  const [showSelectOrderModal, setShowSelectOrderModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalFromDate, setModalFromDate] = useState("");
  const [modalToDate, setModalToDate] = useState("");

  // Create Return state (Ảnh 3)
  const [targetOrder, setTargetOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("Hàng hỏng");
  const [returnRef, setReturnRef] = useState("");
  const [returnDate, setReturnDate] = useState(getTodayDateStr);
  const [returnNote, setReturnNote] = useState("");
  const [returnItems, setReturnItems] = useState([]);
  const [refundMethod, setRefundMethod] = useState("");
  const [isReceived, setIsReceived] = useState(false);

  useEffect(() => {
    const syncReturns = () => setReturns(getStoredReturns());
    const syncOrders = () => setOrders(getStoredOrders());
    window.addEventListener("customer_returns_updated", syncReturns);
    window.addEventListener("sales_orders_updated", syncOrders);
    window.addEventListener("storage", () => {
      syncReturns();
      syncOrders();
    });
    return () => {
      window.removeEventListener("customer_returns_updated", syncReturns);
      window.removeEventListener("sales_orders_updated", syncOrders);
    };
  }, []);

  // Nếu được điều hướng từ nút "Hoàn trả" bên Đơn bán hàng -> mở thẳng form Tạo đơn trả hàng
  useEffect(() => {
    if (location.state?.returnOrder) {
      handlePickOrder(location.state.returnOrder);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  // Lọc danh sách đơn trả hàng (Ảnh 1)
  const filteredReturns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return returns.filter((r) => {
      const matchSearch =
        !q ||
        r.code.toLowerCase().includes(q) ||
        r.orderCode.toLowerCase().includes(q) ||
        (r.customerName && r.customerName.toLowerCase().includes(q));
      const matchStatus = !filterStatus || r.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [returns, search, filterStatus]);

  // Lọc các đơn hàng có thể trả trong Modal (Ảnh 2)
  const eligibleOrders = useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (o.status === "cancelled") return false;
      const matchSearch =
        !q ||
        o.code.toLowerCase().includes(q) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerPhone && o.customerPhone.includes(q));
      return matchSearch;
    });
  }, [orders, modalSearch]);

  // Mở form Tạo đơn trả hàng từ 1 đơn hàng đã chọn (Ảnh 2 -> Ảnh 3)
  const handlePickOrder = (order) => {
    setTargetOrder(order);
    setReturnReason("Hàng hỏng");
    setReturnRef("");
    setReturnDate(getTodayDateStr());
    setReturnNote("");
    setRefundMethod("");
    setIsReceived(false);
    setReturnItems(
      (order.items || []).map((it, idx) => ({
        lineIdx: idx,
        checked: true,
        id: it.id,
        productId: it.productId,
        variantId: it.variantId,
        sku: it.sku,
        name: it.name,
        variantName: it.variantName,
        returnPrice: Number(it.price) || 0,
        quantity: Number(it.quantity) || 1,
        maxQty: Number(it.quantity) || 1,
      }))
    );
    setShowSelectOrderModal(false);
    setView("create");
  };

  const selectedReturnItems = returnItems.filter((it) => it.checked && it.quantity > 0);
  const totalReturnQty = selectedReturnItems.reduce((s, it) => s + (Number(it.quantity) || 0), 0);
  const totalReturnAmount = selectedReturnItems.reduce(
    (s, it) => s + (Number(it.returnPrice) || 0) * (Number(it.quantity) || 0),
    0
  );

  // Lưu đơn trả hàng (Ảnh 3 -> Ảnh 1)
  const handleSaveReturn = () => {
    if (selectedReturnItems.length === 0) {
      alert("Vui lòng chọn ít nhất 1 sản phẩm để trả hàng!");
      return;
    }

    const current = getStoredReturns();
    const newCode = generateNextReturnCode(current);

    // Nếu đã tick "Đã nhận hàng trả lại" -> cộng lại tồn kho!
    if (isReceived) {
      adjustInventoryForOrder(selectedReturnItems, "restock");
    }

    const newReturn = {
      id: newCode,
      code: newCode,
      orderId: targetOrder.id,
      orderCode: targetOrder.code,
      customerName: targetOrder.customerName || "Khách lẻ",
      customerPhone: targetOrder.customerPhone || "",
      status: isReceived ? "received" : "receiving", // "Đã nhận" | "Đang nhận"
      refundStatus: "unrefunded",
      refundMethod: refundMethod || "Chuyển khoản",
      totalQty: totalReturnQty,
      totalAmount: totalReturnAmount,
      receivedAt: isReceived ? formatDateShort() : "",
      createdAt: formatDateTimeNow(),
      docDate: returnDate,
      reason: returnReason,
      reference: returnRef,
      note: returnNote,
      items: selectedReturnItems,
      createdBy: "admin",
    };

    saveStoredReturns([newReturn, ...current]);
    setReturns([newReturn, ...current]);

    // Chuyển hẳn đơn bán hàng sang Khách trả hàng (xóa khỏi danh sách Đơn bán hàng)
    const remainingOrders = getStoredOrders().filter((o) => o.id !== targetOrder.id);
    saveStoredOrders(remainingOrders);
    setOrders(remainingOrders);

    setView("list");
    setTargetOrder(null);
  };

  // Xử lý nhận hàng / hoàn tiền ở trang chi tiết đơn trả
  const handleMarkReceived = (ret) => {
    adjustInventoryForOrder(ret.items, "restock");
    const updated = {
      ...ret,
      status: "received",
      receivedAt: formatDateShort(),
    };
    const next = returns.map((r) => (r.id === ret.id ? updated : r));
    saveStoredReturns(next);
    setReturns(next);
    setSelectedReturn(updated);
  };

  const handleMarkRefunded = (ret, method = "Tiền mặt") => {
    const updated = {
      ...ret,
      refundStatus: "refunded",
      refundMethod: method,
    };
    const next = returns.map((r) => (r.id === ret.id ? updated : r));
    saveStoredReturns(next);
    setReturns(next);
    setSelectedReturn(updated);
  };

  const handleDeleteReturn = (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc muốn xóa đơn trả hàng này không?")) return;
    const next = returns.filter((r) => r.id !== id);
    saveStoredReturns(next);
    setReturns(next);
  };

  // ─── VIEW: TẠO ĐƠN TRẢ HÀNG (Ảnh 3) ──────────────────────────────────────────
  if (view === "create" && targetOrder) {
    return (
      <div className="min-h-screen bg-gray-100 pb-12">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <button
              type="button"
              onClick={() => setView("list")}
              className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Đơn trả hàng
            </button>
            <button
              type="button"
              onClick={handleSaveReturn}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
            >
              Tạo đơn trả hàng
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-5">Tạo đơn trả hàng</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left 2/3 */}
            <div className="lg:col-span-2 space-y-5">
              {/* Card Đơn hàng */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <h2 className="text-sm font-bold text-gray-800">
                  Đơn hàng {targetOrder.code}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-gray-600 mb-1">Chọn lý do</label>
                    <select
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      className="w-full border border-blue-500 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-200 cursor-pointer"
                    >
                      {RETURN_REASONS.map((rs) => (
                        <option key={rs} value={rs}>{rs}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 mb-1">Ngày chứng từ</label>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Card Thông tin sản phẩm */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-gray-100 font-bold text-sm text-gray-800">
                  Thông tin sản phẩm
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-semibold">
                      <tr>
                        <th className="px-4 py-2.5 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={returnItems.every((it) => it.checked)}
                            onChange={(e) =>
                              setReturnItems((prev) =>
                                prev.map((it) => ({ ...it, checked: e.target.checked }))
                              )
                            }
                            className="accent-blue-600 cursor-pointer"
                          />
                        </th>
                        <th className="px-4 py-2.5 text-left">Mã SKU</th>
                        <th className="px-4 py-2.5 text-left">Tên sản phẩm</th>
                        <th className="px-4 py-2.5 text-center">Giá hàng trả</th>
                        <th className="px-4 py-2.5 text-center">Số lượng</th>
                        <th className="px-4 py-2.5 text-right">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {returnItems.map((it) => (
                        <tr key={it.lineIdx} className="hover:bg-gray-50/50">
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={it.checked}
                              onChange={(e) =>
                                setReturnItems((prev) =>
                                  prev.map((x) =>
                                    x.lineIdx === it.lineIdx ? { ...x, checked: e.target.checked } : x
                                  )
                                )
                              }
                              className="accent-blue-600 cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3 text-xs font-mono text-blue-600">{it.sku}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-800">{it.name}</div>
                            {it.variantName && <div className="text-xs text-gray-400">{it.variantName}</div>}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="inline-flex items-center border border-gray-300 rounded px-2 py-1 bg-white w-28">
                              <span className="text-gray-400 text-xs mr-1">đ</span>
                              <input
                                type="number"
                                min="0"
                                value={it.returnPrice}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => {
                                  const val = Math.max(0, Number(e.target.value) || 0);
                                  setReturnItems((prev) =>
                                    prev.map((x) =>
                                      x.lineIdx === it.lineIdx ? { ...x, returnPrice: val } : x
                                    )
                                  );
                                }}
                                className="w-full text-right text-sm focus:outline-none"
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="inline-flex items-center gap-2">
                              <span className="text-gray-400 text-xs">x</span>
                              <input
                                type="number"
                                min="1"
                                max={it.maxQty}
                                value={it.quantity}
                                onChange={(e) => {
                                  const q = Math.min(it.maxQty, Math.max(1, Number(e.target.value) || 1));
                                  setReturnItems((prev) =>
                                    prev.map((x) =>
                                      x.lineIdx === it.lineIdx ? { ...x, quantity: q } : x
                                    )
                                  );
                                }}
                                className="w-16 border border-gray-300 rounded px-2 py-1 text-center text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-gray-800">
                            {formatPrice((it.checked ? it.quantity : 0) * it.returnPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals */}
                <div className="px-5 py-4 border-t border-gray-100 flex justify-end">
                  <div className="w-72 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Số lượng</span>
                      <span className="font-semibold text-gray-800">{totalReturnQty}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base">
                      <span className="text-gray-800">Tổng tiền trả khách</span>
                      <span className="text-blue-600">{formatPrice(totalReturnAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* HOÀN TIỀN */}
                <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase">
                    <CreditCard className="w-4 h-4 text-gray-500" />
                    <span>HOÀN TIỀN</span>
                  </div>
                  <select
                    value={refundMethod}
                    onChange={(e) => setRefundMethod(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="">Chọn hình thức thanh toán</option>
                    <option value="Chuyển khoản">Chuyển khoản</option>
                  </select>
                </div>

                {/* Nhận hàng */}
                <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                    <Truck className="w-4 h-4 text-gray-500" />
                    <span>Nhận hàng</span>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isReceived}
                      onChange={(e) => setIsReceived(e.target.checked)}
                      className="w-4 h-4 accent-blue-600 cursor-pointer rounded"
                    />
                    <span>Đã nhận hàng trả lại</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right 1/3 */}
            <div className="space-y-5">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2">
                <h2 className="text-sm font-bold text-gray-800">Khách hàng</h2>
                <div className="text-sm font-semibold text-blue-600">{targetOrder.customerName || "Khách lẻ"}</div>
                {targetOrder.customerPhone && (
                  <div className="text-xs text-gray-500">{targetOrder.customerPhone}</div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase">GHI CHÚ</label>
                <textarea
                  rows={3}
                  value={returnNote}
                  onChange={(e) => setReturnNote(e.target.value)}
                  placeholder="Nhập ghi chú đơn trả hàng..."
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── VIEW: CHI TIẾT ĐƠN TRẢ HÀNG ──────────────────────────────────────────────
  if (view === "detail" && selectedReturn) {
    return (
      <div className="min-h-screen bg-gray-100 pb-12">
        <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => { setView("list"); setSelectedReturn(null); }}
                className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Đơn trả hàng
              </button>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-800">{selectedReturn.code}</h1>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    selectedReturn.status === "received"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {selectedReturn.status === "received" ? "Đã nhận" : "Đang nhận"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedReturn.status !== "received" && (
                <button
                  type="button"
                  onClick={() => handleMarkReceived(selectedReturn)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  Đã nhận hàng trả lại
                </button>
              )}
              {selectedReturn.refundStatus !== "refunded" && (
                <button
                  type="button"
                  onClick={() => handleMarkRefunded(selectedReturn, "Chuyển khoản")}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  Chuyển khoản
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 font-bold text-sm text-gray-800">
                Sản phẩm trả lại (Từ đơn {selectedReturn.orderCode})
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-2.5 text-left">Mã SKU</th>
                    <th className="px-5 py-2.5 text-left">Tên sản phẩm</th>
                    <th className="px-5 py-2.5 text-right">Giá hàng trả</th>
                    <th className="px-5 py-2.5 text-center">Số lượng</th>
                    <th className="px-5 py-2.5 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(selectedReturn.items || []).map((it, idx) => (
                    <tr key={idx}>
                      <td className="px-5 py-3 text-xs font-mono text-blue-600">{it.sku}</td>
                      <td className="px-5 py-3 font-medium text-gray-800">{it.name}</td>
                      <td className="px-5 py-3 text-right">{formatPrice(it.returnPrice)}</td>
                      <td className="px-5 py-3 text-center font-semibold">{it.quantity}</td>
                      <td className="px-5 py-3 text-right font-bold">{formatPrice(it.returnPrice * it.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-5 border-t border-gray-100 flex justify-end text-sm font-bold">
                <span>Tổng tiền trả khách: <span className="text-blue-600 ml-2">{formatPrice(selectedReturn.totalAmount)}</span></span>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2.5 text-xs">
              <div className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">Thông tin đơn trả</div>
              <div className="flex justify-between"><span className="text-gray-500">Khách hàng:</span> <span className="font-semibold text-blue-600">{selectedReturn.customerName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Lý do trả:</span> <span className="font-medium text-gray-800">{selectedReturn.reason}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Ngày tạo:</span> <span>{selectedReturn.createdAt}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Ngày nhận hàng:</span> <span>{selectedReturn.receivedAt || "Chưa nhận"}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Hoàn tiền:</span> <span className={selectedReturn.refundStatus === "refunded" ? "text-green-600 font-semibold" : "text-amber-600 font-semibold"}>{selectedReturn.refundStatus === "refunded" ? `Đã hoàn (${selectedReturn.refundMethod})` : "Chưa hoàn tiền"}</span></div>
              {selectedReturn.note && (
                <div className="pt-2 border-t border-gray-100">
                  <div className="text-gray-500 mb-1">Ghi chú:</div>
                  <div className="text-gray-700 bg-gray-50 p-2 rounded">{selectedReturn.note}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── VIEW: DANH SÁCH ĐƠN TRẢ HÀNG (Ảnh 1) ───────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold text-gray-800">Đơn trả hàng</h1>
          <button
            type="button"
            onClick={() => setShowSelectOrderModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
          >
            Trả hàng
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-5">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Tab header */}
          <div className="border-b border-gray-200 px-5 pt-3 flex items-center gap-6">
            <span className="pb-3 border-b-2 border-blue-600 text-sm font-semibold text-gray-800">
              Tất cả đơn hàng
            </span>
          </div>

          {/* Filter bar */}
          <div className="p-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFilterDrop((v) => !v)}
                className="px-3.5 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
              >
                <span>{filterStatus === "received" ? "Đã nhận" : filterStatus === "receiving" ? "Đang nhận" : "Lọc đơn hàng"}</span>
                <span className="text-xs">▼</span>
              </button>
              {showFilterDrop && (
                <div className="absolute left-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 text-sm">
                  {[
                    { val: "", label: "Tất cả" },
                    { val: "received", label: "Đã nhận" },
                    { val: "receiving", label: "Đang nhận" },
                  ].map((opt) => (
                    <button
                      key={opt.val || "all"}
                      type="button"
                      onClick={() => { setFilterStatus(opt.val); setShowFilterDrop(false); }}
                      className={`w-full text-left px-4 py-2 hover:bg-blue-50 cursor-pointer ${
                        filterStatus === opt.val ? "text-blue-600 font-semibold" : "text-gray-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative flex-1 min-w-60">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm đơn hàng"
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600 font-semibold">
                <tr>
                  <th className="px-5 py-3 text-left">Mã đơn trả hàng</th>
                  <th className="px-5 py-3 text-left">Mã đơn hàng</th>
                  <th className="px-5 py-3 text-left">Khách hàng</th>
                  <th className="px-5 py-3 text-left">Trạng thái</th>
                  <th className="px-5 py-3 text-left">Hoàn tiền</th>
                  <th className="px-5 py-3 text-right">Tổng tiền</th>
                  <th className="px-5 py-3 text-center">Ngày nhận</th>
                  <th className="px-5 py-3 text-left">Lý do trả</th>
                  <th className="px-3 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredReturns.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16 text-gray-400">
                      <RotateCcw className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                      <div className="text-sm font-medium text-gray-500">Chưa có đơn trả hàng nào</div>
                      <button
                        type="button"
                        onClick={() => setShowSelectOrderModal(true)}
                        className="mt-3 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 cursor-pointer"
                      >
                        + Tạo đơn trả hàng đầu tiên
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredReturns.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => { setSelectedReturn(r); setView("detail"); }}
                      className="hover:bg-blue-50/30 cursor-pointer transition"
                    >
                      <td className="px-5 py-3.5 text-blue-600 font-medium font-mono">{r.code}</td>
                      <td className="px-5 py-3.5 text-blue-600 font-mono">{r.orderCode}</td>
                      <td className="px-5 py-3.5 text-gray-800">{r.customerName}</td>
                      <td className="px-5 py-3.5">
                        <span className={r.status === "received" ? "text-gray-700 font-medium" : "text-amber-500 font-medium"}>
                          {r.status === "received" ? "Đã nhận" : "Đang nhận"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {r.refundStatus === "refunded" ? (
                          <span className="text-green-600 font-medium">Đã hoàn tiền</span>
                        ) : (
                          <span className="text-amber-600 font-medium">Chưa hoàn tiền</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-gray-800">
                        {formatPrice(r.totalAmount)}
                      </td>
                      <td className="px-5 py-3.5 text-center text-xs text-gray-500">{r.receivedAt || ""}</td>
                      <td className="px-5 py-3.5 text-gray-700 text-xs">{r.reason}</td>
                      <td className="px-3 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={(e) => handleDeleteReturn(e, r.id)}
                          className="text-gray-400 hover:text-red-500 cursor-pointer"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal "Chọn đơn để trả hàng" (Ảnh 2) */}
      {showSelectOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Chọn đơn để trả hàng</h3>
              <button
                type="button"
                onClick={() => setShowSelectOrderModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Filter bar */}
              <div className="flex items-center gap-3 flex-wrap text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Từ</span>
                  <input
                    type="date"
                    value={modalFromDate}
                    onChange={(e) => setModalFromDate(e.target.value)}
                    className="border border-gray-300 rounded px-2.5 py-1.5 text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Đến</span>
                  <input
                    type="date"
                    value={modalToDate}
                    onChange={(e) => setModalToDate(e.target.value)}
                    className="border border-gray-300 rounded px-2.5 py-1.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  placeholder="Mã đơn hàng, khách hàng..."
                  className="flex-1 min-w-48 border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  className="px-4 py-1.5 bg-blue-600 text-white font-semibold rounded flex items-center gap-1.5 cursor-pointer"
                >
                  <Search className="w-4 h-4" /> Tìm kiếm
                </button>
              </div>

              {/* Orders Table */}
              <div className="border border-gray-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600 font-semibold sticky top-0">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Mã đơn hàng</th>
                      <th className="px-4 py-2.5 text-left">Ngày tạo</th>
                      <th className="px-4 py-2.5 text-left">Nhân viên</th>
                      <th className="px-4 py-2.5 text-left">Khách hàng</th>
                      <th className="px-4 py-2.5 text-right">Tổng tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {eligibleOrders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-12 text-gray-400 text-xs">
                          Không có đơn hàng nào để trả hàng
                        </td>
                      </tr>
                    ) : (
                      eligibleOrders.map((o) => (
                        <tr
                          key={o.id}
                          onClick={() => handlePickOrder(o)}
                          className="hover:bg-blue-50 cursor-pointer transition"
                        >
                          <td className="px-4 py-3 font-mono font-semibold text-blue-600">{o.code}</td>
                          <td className="px-4 py-3 text-xs text-gray-600">{o.createdAt}</td>
                          <td className="px-4 py-3 text-gray-700">{o.createdBy || "admin"}</td>
                          <td className="px-4 py-3 text-gray-800">{o.customerName || "Khách lẻ"}</td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-800">
                            {formatPrice(o.totalAmount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="text-xs text-gray-400">
                Hiển thị kết quả từ 1 - {eligibleOrders.length} trên tổng {orders.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
