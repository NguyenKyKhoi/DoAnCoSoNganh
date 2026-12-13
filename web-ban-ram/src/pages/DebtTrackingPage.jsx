import { useState, useEffect, useMemo } from "react";
import {
  Search, Users, TruckIcon, CheckCircle2, Clock,
  CreditCard, X, DollarSign, Calendar, AlertTriangle, CalendarPlus, ShieldAlert
} from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import {
  getStoredOrders,
  saveStoredOrders,
  formatDateTimeNow,
  getOrderDueInfo,
  addMonthsISO,
  addDaysISO,
  formatISOToVN,
} from "../utils/salesSync";
import { initialPurchaseOrders } from "../data/suppliersData";

function getStoredPurchaseOrders() {
  try {
    const saved = localStorage.getItem("ram_purchase_orders");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return initialPurchaseOrders;
}

function saveStoredPurchaseOrders(list) {
  try {
    localStorage.setItem("ram_purchase_orders", JSON.stringify(list));
    window.dispatchEvent(new Event("storage"));
  } catch (e) {}
}

export default function DebtTrackingPage() {
  const [activeTab, setActiveTab] = useState("customer"); // "customer" | "supplier"
  const [orders, setOrders] = useState(getStoredOrders);
  const [purchaseOrders, setPurchaseOrders] = useState(getStoredPurchaseOrders);

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("unpaid_only"); // "unpaid_only" | "installment" | "all"

  // Modal thu/trả nợ
  const [payingTarget, setPayingTarget] = useState(null); // { kind: "customer" | "supplier", record }
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("Chuyển khoản");

  // Modal gia hạn kỳ hạn trả góp / công nợ
  const [extendTarget, setExtendTarget] = useState(null);
  const [extendDate, setExtendDate] = useState("");
  const [extendNote, setExtendNote] = useState("");

  useEffect(() => {
    const sync = () => {
      setOrders(getStoredOrders());
      setPurchaseOrders(getStoredPurchaseOrders());
    };
    window.addEventListener("sales_orders_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("sales_orders_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Danh sách công nợ khách hàng
  const customerDebts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => o.status !== "cancelled")
      .map((o) => {
        const total = Number(o.totalAmount) || 0;
        const paid =
          o.paymentStatus === "paid"
            ? total
            : Math.min(total, Number(o.amountPaid) || 0);
        const remaining = Math.max(0, total - paid);
        const _dueInfo = getOrderDueInfo({ ...o, _total: total, _paid: paid });
        return { ...o, _total: total, _paid: paid, _remaining: remaining, _dueInfo };
      })
      .filter((o) => {
        if (filterType === "unpaid_only" && o._remaining <= 0) return false;
        if (filterType === "overdue" && (o._remaining <= 0 || !o._dueInfo.isOverdue)) return false;
        if (filterType === "bad_debt" && (o._remaining <= 0 || !o._dueInfo.isBadDebt)) return false;
        if (filterType === "installment" && !o.installmentInfo && !String(o.paymentMethod || "").toLowerCase().includes("trả góp")) {
          return false;
        }
        if (filterType === "deposit" && !o.isDeposit && !String(o.paymentMethod || "").toLowerCase().includes("đặt cọc")) {
          return false;
        }
        if (filterType === "wholesale" && o.pricePolicy !== "Giá bán sỉ") {
          return false;
        }
        const matchSearch =
          !q ||
          o.code.toLowerCase().includes(q) ||
          (o.customerName && o.customerName.toLowerCase().includes(q)) ||
          (o.customerPhone && o.customerPhone.includes(q)) ||
          (o.paymentRef && o.paymentRef.toLowerCase().includes(q));
        return matchSearch;
      });
  }, [orders, search, filterType]);

  // Danh sách công nợ nhà cung cấp
  const supplierDebts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchaseOrders
      .filter((po) => po.status !== "cancelled")
      .map((po) => {
        const total = Number(po.totalAmount) || 0;
        const paid =
          po.paymentStatus === "paid"
            ? total
            : Math.min(total, Number(po.amountPaid) || 0);
        const remaining = Math.max(0, total - paid);
        return { ...po, _total: total, _paid: paid, _remaining: remaining };
      })
      .filter((po) => {
        if (filterType === "unpaid_only" && po._remaining <= 0) return false;
        const matchSearch =
          !q ||
          po.code.toLowerCase().includes(q) ||
          (po.supplierName && po.supplierName.toLowerCase().includes(q));
        return matchSearch;
      });
  }, [purchaseOrders, search, filterType]);

  // KPIs
  const totalCustomerReceivable = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "cancelled")
        .reduce((s, o) => {
          const total = Number(o.totalAmount) || 0;
          const paid = o.paymentStatus === "paid" ? total : Math.min(total, Number(o.amountPaid) || 0);
          return s + Math.max(0, total - paid);
        }, 0),
    [orders]
  );

  const installmentOrderCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status !== "cancelled" &&
          o.paymentStatus !== "paid" &&
          (o.installmentInfo || String(o.paymentMethod || "").toLowerCase().includes("trả góp"))
      ).length,
    [orders]
  );

  const totalSupplierPayable = useMemo(
    () =>
      purchaseOrders
        .filter((po) => po.status !== "cancelled")
        .reduce((s, po) => {
          const total = Number(po.totalAmount) || 0;
          const paid = po.paymentStatus === "paid" ? total : Math.min(total, Number(po.amountPaid) || 0);
          return s + Math.max(0, total - paid);
        }, 0),
    [purchaseOrders]
  );

  const openPayModal = (kind, record) => {
    setPayingTarget({ kind, record });
    const suggested =
      kind === "customer" && record.installmentInfo?.monthlyAmount
        ? Math.min(record._remaining, Number(record.installmentInfo.monthlyAmount))
        : record._remaining;
    setPayAmount(String(suggested));
    setPayMethod("Chuyển khoản");
  };

  const handleConfirmDebtPayment = () => {
    if (!payingTarget) return;
    const amt = Math.max(0, Number(payAmount) || 0);
    if (amt <= 0) {
      alert("Vui lòng nhập số tiền hợp lệ!");
      return;
    }

    const { kind, record } = payingTarget;
    if (kind === "customer") {
      const nextPaid = Math.min(record._total, record._paid + amt);
      const isPaidFull = nextPaid >= record._total;
      const now = formatDateTimeNow();
      const nextOrders = orders.map((o) => {
        if (o.id !== record.id) return o;
        const baseDue = record._dueInfo?.dueDate || new Date().toISOString().slice(0, 10);
        const nextDueDate =
          !isPaidFull && o.installmentInfo
            ? addMonthsISO(baseDue, 1)
            : o.nextDueDate;
        return {
          ...o,
          amountPaid: nextPaid,
          paymentStatus: isPaidFull ? "paid" : "partial",
          lastPaymentAt: now,
          lastPaymentMethod: payMethod,
          nextDueDate,
          isBadDebt: isPaidFull ? false : o.isBadDebt,
          status: isPaidFull && o.status === "shipped" ? "completed" : o.status,
          completedAt: isPaidFull && o.status === "shipped" ? now : o.completedAt,
        };
      });
      saveStoredOrders(nextOrders);
      setOrders(nextOrders);
    } else {
      const nextPaid = Math.min(record._total, record._paid + amt);
      const isPaidFull = nextPaid >= record._total;
      const nextPO = purchaseOrders.map((po) =>
        po.id === record.id
          ? {
              ...po,
              amountPaid: nextPaid,
              paymentStatus: isPaidFull ? "paid" : "partial",
              paidAt: isPaidFull ? formatDateTimeNow() : po.paidAt,
              status: isPaidFull && po.warehouseStatus === "received" ? "done" : po.status,
            }
          : po
      );
      saveStoredPurchaseOrders(nextPO);
      setPurchaseOrders(nextPO);
    }

    setPayingTarget(null);
  };

  const openExtendModal = (order) => {
    const today = new Date().toISOString().slice(0, 10);
    const currentDue = order._dueInfo?.dueDate || today;
    const base = currentDue > today ? currentDue : today;
    setExtendTarget(order);
    setExtendDate(addDaysISO(base, 15));
    setExtendNote("");
  };

  const handleConfirmExtend = () => {
    if (!extendTarget || !extendDate) {
      alert("Vui lòng chọn ngày hẹn thanh toán mới!");
      return;
    }
    const now = formatDateTimeNow();
    const nextOrders = orders.map((o) =>
      o.id === extendTarget.id
        ? {
            ...o,
            nextDueDate: extendDate,
            lastExtensionNote: extendNote.trim() || "Khách xin gia hạn",
            lastExtendedAt: now,
          }
        : o
    );
    saveStoredOrders(nextOrders);
    setOrders(nextOrders);
    setExtendTarget(null);
  };

  const handleToggleBadDebt = (order) => {
    const nextVal = !order.isBadDebt;
    const msg = nextVal
      ? `Đánh dấu đơn ${order.code} (${order.customerName}) là NỢ XẤU?\nHệ thống sẽ cảnh báo và chặn khách này mua trả góp / ghi nợ mới.`
      : `Gỡ đánh dấu nợ xấu cho đơn ${order.code}?`;
    if (!window.confirm(msg)) return;
    const nextOrders = orders.map((o) =>
      o.id === order.id
        ? {
            ...o,
            isBadDebt: nextVal,
            badDebtMarkedAt: nextVal ? formatDateTimeNow() : "",
          }
        : o
    );
    saveStoredOrders(nextOrders);
    setOrders(nextOrders);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-xl font-bold text-gray-800">
            Theo dõi công nợ
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-5 space-y-5">
        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Phải thu khách hàng</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">
                {formatPrice(totalCustomerReceivable)}
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">Đơn chưa thu đủ / Trả góp</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Đơn trả góp đang theo dõi</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{installmentOrderCount}</div>
              <div className="text-[11px] text-gray-400 mt-0.5">Cần thu định kỳ hàng tháng</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Phải trả nhà cung cấp</div>
              <div className="text-2xl font-bold text-red-600 mt-1">
                {formatPrice(totalSupplierPayable)}
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">Đơn nhập hàng chưa thanh toán</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <TruckIcon className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="border-b border-gray-200 px-5 pt-3 flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab("customer");
                setFilterType("unpaid_only");
              }}
              className={`pb-3 text-sm font-semibold border-b-2 transition cursor-pointer ${
                activeTab === "customer"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Công nợ khách hàng &amp; Trả góp
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("supplier");
                setFilterType("unpaid_only");
              }}
              className={`pb-3 text-sm font-semibold border-b-2 transition cursor-pointer ${
                activeTab === "supplier"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Công nợ nhà cung cấp
            </button>
          </div>

          {/* Filter Bar */}
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-56">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === "customer"
                    ? "Tìm theo mã đơn, tên khách hàng, SĐT, mã tham chiếu..."
                    : "Tìm theo mã phiếu nhập, nhà cung cấp..."
                }
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white cursor-pointer"
            >
              <option value="unpaid_only">Đang còn nợ</option>
              {activeTab === "customer" && <option value="overdue">Quá hạn thanh toán</option>}
              {activeTab === "customer" && <option value="bad_debt">Khách nợ xấu</option>}
              {activeTab === "customer" && <option value="installment">Chỉ đơn trả góp</option>}
              {activeTab === "customer" && <option value="deposit">Khách đặt cọc giữ RAM</option>}
              {activeTab === "customer" && <option value="wholesale">Công nợ bán sỉ</option>}
              <option value="all">Tất cả (kể cả đã thanh toán)</option>
            </select>
          </div>

          {/* Table */}
          {activeTab === "customer" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-semibold">
                  <tr>
                    <th className="text-left px-5 py-3">Mã đơn</th>
                    <th className="text-left px-5 py-3">Khách hàng</th>
                    <th className="text-left px-5 py-3">Hình thức / Trả góp</th>
                    <th className="text-right px-5 py-3">Tổng đơn</th>
                    <th className="text-right px-5 py-3">Đã thu</th>
                    <th className="text-right px-5 py-3">Còn nợ</th>
                    <th className="text-center px-5 py-3">Trạng thái</th>
                    <th className="text-center px-4 py-3 whitespace-nowrap">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customerDebts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-14 text-center text-gray-400">
                        <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
                        Không có công nợ khách hàng nào trong mục này
                      </td>
                    </tr>
                  ) : (
                    customerDebts.map((o) => (
                      <tr key={o.id} className="hover:bg-blue-50/30 transition">
                        <td className="px-5 py-3.5 font-mono font-bold text-blue-600">{o.code}</td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-gray-800">{o.customerName}</div>
                          {o.customerPhone && (
                            <div className="text-xs text-gray-400">{o.customerPhone}</div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-medium text-gray-700">{o.paymentMethod || "COD"}</span>
                            {(o.isDeposit || String(o.paymentMethod || "").toLowerCase().includes("đặt cọc")) && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-semibold">
                                Đặt cọc
                              </span>
                            )}
                            {o.pricePolicy === "Giá bán sỉ" && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                                Bán sỉ
                              </span>
                            )}
                          </div>
                          {o.installmentInfo && (
                            <div className="text-[11px] text-blue-600 mt-0.5">
                              Góp {formatPrice(o.installmentInfo.monthlyAmount)}/tháng •{" "}
                              {o.installmentInfo.months} tháng
                            </div>
                          )}
                          {o.paymentRef && (
                            <div className="text-[11px] text-gray-500 mt-0.5">
                              Tham chiếu: <span className="font-mono text-gray-700">{o.paymentRef}</span>
                            </div>
                          )}
                          {o._remaining > 0 && o._dueInfo?.dueDate && (
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              <span
                                className={`text-[11px] ${
                                  o._dueInfo.isOverdue ? "text-red-600 font-semibold" : "text-gray-500"
                                }`}
                              >
                                Hạn: {formatISOToVN(o._dueInfo.dueDate)}
                              </span>
                              {o._dueInfo.isOverdue && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[10px] font-semibold">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  Quá hạn {o._dueInfo.overdueDays} ngày
                                </span>
                              )}
                              {o.lastExtensionNote && (
                                <span
                                  title={`Gia hạn lúc ${o.lastExtendedAt}: ${o.lastExtensionNote}`}
                                  className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-medium"
                                >
                                  Đã gia hạn
                                </span>
                              )}
                            </div>
                          )}
                          {o.isBadDebt && o._remaining > 0 && (
                            <div className="mt-1">
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                                <ShieldAlert className="w-2.5 h-2.5" />
                                NỢ XẤU
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right font-medium text-gray-700">
                          {formatPrice(o._total)}
                        </td>
                        <td className="px-5 py-3.5 text-right text-emerald-600 font-semibold">
                          {formatPrice(o._paid)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-red-600">
                          {formatPrice(o._remaining)}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {o._remaining <= 0 ? (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                              Đã thu đủ
                            </span>
                          ) : o._paid > 0 ? (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                              Trả một phần
                            </span>
                          ) : (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                              Chưa thu
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          {o._remaining > 0 ? (
                            <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openPayModal("customer", o)}
                                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                              >
                                Thu nợ
                              </button>
                              <button
                                type="button"
                                onClick={() => openExtendModal(o)}
                                title="Gia hạn ngày thanh toán"
                                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                              >
                                Gia hạn
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleBadDebt(o)}
                                title={o.isBadDebt ? "Gỡ đánh dấu nợ xấu" : "Đánh dấu nợ xấu"}
                                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                              >
                                {o.isBadDebt ? "Gỡ nợ xấu" : "Nợ xấu"}
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">Hoàn tất</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-semibold">
                  <tr>
                    <th className="text-left px-5 py-3">Mã phiếu nhập</th>
                    <th className="text-left px-5 py-3">Nhà cung cấp</th>
                    <th className="text-left px-5 py-3">Ngày tạo</th>
                    <th className="text-right px-5 py-3">Tổng tiền</th>
                    <th className="text-right px-5 py-3">Đã trả</th>
                    <th className="text-right px-5 py-3">Còn nợ NCC</th>
                    <th className="text-center px-5 py-3">Trạng thái</th>
                    <th className="text-center px-4 py-3 whitespace-nowrap">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {supplierDebts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-14 text-center text-gray-400">
                        <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
                        Không có công nợ nhà cung cấp nào cần thanh toán
                      </td>
                    </tr>
                  ) : (
                    supplierDebts.map((po) => (
                      <tr key={po.id} className="hover:bg-blue-50/30 transition">
                        <td className="px-5 py-3.5 font-mono font-bold text-blue-600">{po.code}</td>
                        <td className="px-5 py-3.5 font-medium text-gray-800">{po.supplierName}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-500">{po.createdAt}</td>
                        <td className="px-5 py-3.5 text-right font-medium text-gray-700">
                          {formatPrice(po._total)}
                        </td>
                        <td className="px-5 py-3.5 text-right text-emerald-600 font-semibold">
                          {formatPrice(po._paid)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-red-600">
                          {formatPrice(po._remaining)}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {po._remaining <= 0 ? (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                              Đã trả đủ
                            </span>
                          ) : (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                              Còn nợ
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {po._remaining > 0 ? (
                            <button
                              type="button"
                              onClick={() => openPayModal("supplier", po)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              Trả nợ NCC
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">Hoàn tất</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Thu / Trả công nợ */}
      {payingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-blue-600" />
                <span>
                  {payingTarget.kind === "customer" ? "Thu tiền công nợ / trả góp" : "Thanh toán công nợ NCC"}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setPayingTarget(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">Mã chứng từ:</span>
                  <strong className="text-blue-600 font-mono">{payingTarget.record.code}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">
                    {payingTarget.kind === "customer" ? "Khách hàng:" : "Nhà cung cấp:"}
                  </span>
                  <strong className="text-gray-800">
                    {payingTarget.kind === "customer"
                      ? payingTarget.record.customerName
                      : payingTarget.record.supplierName}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Còn nợ:</span>
                  <strong className="text-red-600 text-sm">{formatPrice(payingTarget.record._remaining)}</strong>
                </div>
              </div>

              {payingTarget.kind === "customer" && payingTarget.record.installmentInfo && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPayAmount(
                        String(
                          Math.min(
                            payingTarget.record._remaining,
                            Number(payingTarget.record.installmentInfo.monthlyAmount) || 0
                          )
                        )
                      )
                    }
                    className="flex-1 py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg font-semibold cursor-pointer"
                  >
                    Thu 1 kỳ ({formatPrice(payingTarget.record.installmentInfo.monthlyAmount)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayAmount(String(payingTarget.record._remaining))}
                    className="flex-1 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-semibold cursor-pointer"
                  >
                    Tất toán ({formatPrice(payingTarget.record._remaining)})
                  </button>
                </div>
              )}

              <div>
                <label className="block text-gray-600 font-medium mb-1">Số tiền thanh toán</label>
                <input
                  type="number"
                  min={0}
                  max={payingTarget.record._remaining}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-1">Hình thức</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="Chuyển khoản">Chuyển khoản</option>
                  <option value="Tiền mặt">Tiền mặt</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setPayingTarget(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDebtPayment}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Gia hạn công nợ / trả góp */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <CalendarPlus className="w-4 h-4 text-amber-600" />
                <span>Gia hạn thanh toán</span>
              </h3>
              <button
                type="button"
                onClick={() => setExtendTarget(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">Mã đơn:</span>
                  <strong className="text-blue-600 font-mono">{extendTarget.code}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Khách hàng:</span>
                  <strong className="text-gray-800">{extendTarget.customerName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Còn nợ:</span>
                  <strong className="text-red-600">{formatPrice(extendTarget._remaining)}</strong>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-1">Ngày hẹn trả mới</label>
                <input
                  type="date"
                  value={extendDate}
                  onChange={(e) => setExtendDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-1">Lý do gia hạn</label>
                <textarea
                  rows={2}
                  value={extendNote}
                  onChange={(e) => setExtendNote(e.target.value)}
                  placeholder="VD: Khách xin lùi kỳ đóng sang ngày 15..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setExtendTarget(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmExtend}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Lưu gia hạn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
