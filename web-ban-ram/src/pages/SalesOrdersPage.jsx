import { useState, useEffect, useMemo } from "react";
import {
  ShoppingBag, Plus, Search, Monitor, Globe, CheckCircle2,
  Clock, TrendingUp, DollarSign, Truck, Trash2, Eye
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/formatCurrency";
import {
  ORDER_SOURCES,
  getStoredOrders,
  saveStoredOrders,
} from "../utils/salesSync";
import PosSellPage from "../components/sales/PosSellPage";
import CreateOnlineOrderPage from "../components/sales/CreateOnlineOrderPage";
import OrderDetailPage from "../components/sales/OrderDetailPage";

const STATUS_MAP = {
  pending: { label: "Chờ duyệt", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  approved: { label: "Đã duyệt", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  packed: { label: "Đã đóng gói", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  shipped: { label: "Đang giao", cls: "bg-purple-50 text-purple-700 border-purple-200" },
  completed: { label: "Hoàn thành", cls: "bg-green-50 text-green-700 border-green-200" },
  cancelled: { label: "Đã hủy", cls: "bg-red-50 text-red-700 border-red-200" },
};

export default function SalesOrdersPage() {
  const { isAdmin } = useAuth();
  const [view, setView] = useState("list"); // "list" | "pos" | "create_online" | "detail"
  const [orders, setOrders] = useState(getStoredOrders);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [search, setSearch] = useState("");
  const [filterSource, setFilterSource] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    const sync = () => setOrders(getStoredOrders());
    window.addEventListener("sales_orders_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("sales_orders_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const shipCode =
        o.shipmentCode ||
        (["packed", "shipped", "completed"].includes(o.status)
          ? `FUN${(o.code || "").replace(/\D/g, "")}`
          : "");
      const matchSearch =
        !q ||
        o.code.toLowerCase().includes(q) ||
        (shipCode && shipCode.toLowerCase().includes(q)) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerPhone && o.customerPhone.includes(q));
      const matchSource = !filterSource || o.source === filterSource;
      const matchStatus = !filterStatus || o.status === filterStatus;
      return matchSearch && matchSource && matchStatus;
    });
  }, [orders, search, filterSource, filterStatus]);

  // KPIs (chỉ tính doanh thu & lợi nhuận cho đơn không bị hủy)
  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const pendingCount = orders.filter((o) => o.status === "pending" || o.status === "approved" || o.status === "packed").length;
  const shippedCount = orders.filter((o) => o.status === "shipped").length;
  const completedCount = orders.filter((o) => o.status === "completed").length;
  const totalRevenue = activeOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
  const totalProfit = activeOrders.reduce((s, o) => s + (Number(o.profit) || 0), 0);

  const handleUpdateOrder = (updated) => {
    const next = orders.map((o) => (o.id === updated.id ? updated : o));
    setOrders(next);
    saveStoredOrders(next);
    setSelectedOrder(updated);
  };

  const handleDeleteOrder = (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc muốn xóa đơn hàng này khỏi danh sách không?")) return;
    const next = orders.filter((o) => o.id !== id);
    setOrders(next);
    saveStoredOrders(next);
  };

  if (view === "pos") {
    return (
      <PosSellPage
        onBack={() => {
          setOrders(getStoredOrders());
          setView("list");
        }}
      />
    );
  }

  if (view === "create_online") {
    return (
      <CreateOnlineOrderPage
        onBack={() => setView("list")}
        onCreated={(newOrder) => {
          setOrders(getStoredOrders());
          setSelectedOrder(newOrder);
          setView("detail");
        }}
      />
    );
  }

  if (view === "edit_online" && selectedOrder) {
    return (
      <CreateOnlineOrderPage
        initialOrder={selectedOrder}
        onBack={() => setView("detail")}
        onCreated={(updatedOrder) => {
          setOrders(getStoredOrders());
          setSelectedOrder(updatedOrder);
          setView("detail");
        }}
      />
    );
  }

  if (view === "detail" && selectedOrder) {
    return (
      <OrderDetailPage
        order={selectedOrder}
        onBack={() => {
          setOrders(getStoredOrders());
          setView("list");
          setSelectedOrder(null);
        }}
        onUpdateOrder={handleUpdateOrder}
        onEdit={() => setView("edit_online")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Đơn bán hàng</h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView("pos")}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm transition cursor-pointer"
            >
              <Monitor className="w-4 h-4" />
              Bán tại quầy (POS)
            </button>
            <button
              type="button"
              onClick={() => setView("create_online")}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tạo đơn online
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
              <span>Tổng đơn hàng</span>
              <ShoppingBag className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-gray-800">{orders.length}</div>
            <div className="text-xs text-gray-400 mt-0.5">đơn đã ghi nhận</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
              <span>Đơn chờ xử lý</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
            <div className="text-xs text-gray-400 mt-0.5">cần duyệt / xuất kho</div>
          </div>

          {isAdmin ? (
            <>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span>Doanh thu bán hàng</span>
                  <DollarSign className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-blue-600">{formatPrice(totalRevenue)}</div>
                <div className="text-xs text-gray-400 mt-0.5">tổng giá trị đơn hợp lệ</div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span>Lợi nhuận gộp ước tính</span>
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-2xl font-bold text-green-600">{formatPrice(totalProfit)}</div>
                <div className="text-xs text-gray-400 mt-0.5">doanh thu trừ giá vốn</div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span>Đơn đang giao</span>
                  <Truck className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl font-bold text-purple-600">{shippedCount}</div>
                <div className="text-xs text-gray-400 mt-0.5">đang vận chuyển tới khách</div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span>Đơn hoàn thành</span>
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-2xl font-bold text-green-600">{completedCount}</div>
                <div className="text-xs text-gray-400 mt-0.5">đã giao thành công</div>
              </div>
            </>
          )}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-56">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã đơn, mã phiếu giao hàng (FUN...), tên khách hàng, SĐT..."
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="">Tất cả nguồn đơn</option>
            {ORDER_SOURCES.filter((s) => s !== "Order").map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_MAP).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-gray-200 mx-auto" />
              <div className="text-base font-semibold text-gray-600">Chưa có đơn bán hàng nào</div>
              <p className="text-xs text-gray-400">
                Đơn khách đặt từ Website hoặc đơn do nhân viên tạo sẽ hiển thị tại đây.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setView("pos")}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 cursor-pointer"
                >
                  Mở POS Bán tại quầy
                </button>
                <button
                  type="button"
                  onClick={() => setView("create_online")}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                  + Tạo đơn online
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-semibold">
                  <tr>
                    <th className="text-left px-5 py-3">Mã đơn</th>
                    <th className="text-left px-5 py-3">Ngày tạo</th>
                    <th className="text-left px-5 py-3">Khách hàng</th>
                    <th className="text-center px-5 py-3">Nguồn đơn</th>
                    <th className="text-center px-5 py-3">Trạng thái</th>
                    <th className="text-center px-5 py-3">Thanh toán</th>
                    <th className="text-right px-5 py-3">Khách phải trả</th>
                    <th className="text-center px-5 py-3 w-20">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((o) => {
                    const st = STATUS_MAP[o.status] || STATUS_MAP.pending;
                    return (
                      <tr
                        key={o.id}
                        onClick={() => { setSelectedOrder(o); setView("detail"); }}
                        className="hover:bg-blue-50/40 cursor-pointer transition"
                      >
                        <td className="px-5 py-3.5 font-mono font-semibold text-blue-600">{o.code}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-500">{o.createdAt}</td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-gray-800">{o.customerName}</div>
                          {o.customerPhone && <div className="text-xs text-gray-400">{o.customerPhone}</div>}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            o.source === "Tại quầy (POS)"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-sky-50 text-sky-700 border border-sky-200"
                          }`}>
                            {o.source === "Tại quầy (POS)" ? <Monitor className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                            {o.source}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="inline-flex flex-col items-center gap-1">
                            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${st.cls}`}>
                              {st.label}
                            </span>
                            {o.cancelRequest?.status === "pending_approval" && o.status !== "cancelled" && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                                Chờ duyệt hủy
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-xs font-medium ${o.paymentStatus === "paid" ? "text-green-600" : "text-amber-600"}`}>
                            {o.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-gray-800">
                          {formatPrice(o.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setSelectedOrder(o); setView("detail"); }}
                              className="text-gray-400 hover:text-blue-600 cursor-pointer"
                              title="Xem chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={(e) => handleDeleteOrder(e, o.id)}
                                className="text-gray-400 hover:text-red-500 cursor-pointer"
                                title="Xóa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
