import { useState, useEffect, useMemo } from "react";
import {
  DollarSign, TrendingUp, Percent, Users, ShoppingBag,
  CheckCircle2, RotateCcw, XCircle, Flame, AlertTriangle, Calendar
} from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import { getStoredOrders, getStoredReturns } from "../utils/salesSync";
import { getStoredInventory, getDaysInStock } from "../utils/inventorySync";

const parseOrderDate = (str) => {
  if (!str) return null;
  // Format: "DD/MM/YYYY HH:mm" or "DD/MM/YYYY"
  const datePart = String(str).trim().split(" ")[0];
  const parts = datePart.split("/");
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    if (d && m && y) return new Date(y, m - 1, d);
  }
  const iso = new Date(str);
  return isNaN(iso.getTime()) ? null : iso;
};

const toDateKey = (d) => {
  if (!d) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const toIsoDate = (d) => {
  if (!d) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const CHANNEL_COLORS = [
  "#f97316", // orange
  "#3b82f6", // blue
  "#10b981", // emerald
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#eab308", // yellow
];

export default function DashboardOverviewPage() {
  const [orders, setOrders] = useState(getStoredOrders);
  const [returns, setReturns] = useState(getStoredReturns);
  const [inventory, setInventory] = useState(getStoredInventory);

  const [datePreset, setDatePreset] = useState("all"); // "all" | "today" | "7d" | "30d" | "custom"
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [breakdownMode, setBreakdownMode] = useState("source"); // "source" | "ram_type"

  useEffect(() => {
    const syncAll = () => {
      setOrders(getStoredOrders());
      setReturns(getStoredReturns());
      setInventory(getStoredInventory());
    };
    window.addEventListener("sales_orders_updated", syncAll);
    window.addEventListener("customer_returns_updated", syncAll);
    window.addEventListener("inventory_updated", syncAll);
    window.addEventListener("storage", syncAll);
    return () => {
      window.removeEventListener("sales_orders_updated", syncAll);
      window.removeEventListener("customer_returns_updated", syncAll);
      window.removeEventListener("inventory_updated", syncAll);
      window.removeEventListener("storage", syncAll);
    };
  }, []);

  const applyPreset = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    const todayIso = toIsoDate(now);
    if (preset === "all") {
      setFromDate("");
      setToDate("");
    } else if (preset === "today") {
      setFromDate(todayIso);
      setToDate(todayIso);
    } else if (preset === "7d") {
      const prev = new Date(now);
      prev.setDate(prev.getDate() - 6);
      setFromDate(toIsoDate(prev));
      setToDate(todayIso);
    } else if (preset === "30d") {
      const prev = new Date(now);
      prev.setDate(prev.getDate() - 29);
      setFromDate(toIsoDate(prev));
      setToDate(todayIso);
    }
  };

  // Lọc đơn hàng theo khoảng ngày
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (!fromDate && !toDate) return true;
      const d = parseOrderDate(o.createdAt);
      if (!d) return true;
      const iso = toIsoDate(d);
      if (fromDate && iso < fromDate) return false;
      if (toDate && iso > toDate) return false;
      return true;
    });
  }, [orders, fromDate, toDate]);

  const filteredReturns = useMemo(() => {
    return returns.filter((r) => {
      if (!fromDate && !toDate) return true;
      const d = parseOrderDate(r.createdAt);
      if (!d) return true;
      const iso = toIsoDate(d);
      if (fromDate && iso < fromDate) return false;
      if (toDate && iso > toDate) return false;
      return true;
    });
  }, [returns, fromDate, toDate]);

  const activeOrders = useMemo(
    () => filteredOrders.filter((o) => o.status !== "cancelled"),
    [filteredOrders]
  );

  // KPIs Doanh thu & Lợi nhuận
  const totalRevenue = useMemo(
    () => activeOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
    [activeOrders]
  );
  const totalCost = useMemo(
    () =>
      activeOrders.reduce((s, o) => {
        if (o.totalCost !== undefined) return s + (Number(o.totalCost) || 0);
        return (
          s +
          (o.items || []).reduce(
            (isum, it) => isum + (Number(it.costPrice) || Math.round((Number(it.price) || 0) * 0.72)) * (Number(it.quantity) || 0),
            0
          )
        );
      }, 0),
    [activeOrders]
  );
  const totalReturnAmount = useMemo(
    () => filteredReturns.reduce((s, r) => s + (Number(r.totalAmount) || 0), 0),
    [filteredReturns]
  );
  const totalProfit = useMemo(
    () => activeOrders.reduce((s, o) => s + (Number(o.profit) || ((Number(o.totalAmount) || 0) - (Number(o.shippingFee) || 0) - (Number(o.totalCost) || 0))), 0),
    [activeOrders]
  );
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(2) : "0.00";

  // Thông tin kinh doanh hôm nay (hoặc trong kỳ lọc)
  const todayStats = useMemo(() => {
    const todayIso = toIsoDate(new Date());
    const todayOrders = orders.filter((o) => {
      const d = parseOrderDate(o.createdAt);
      return d && toIsoDate(d) === todayIso;
    });
    const todayReturns = returns.filter((r) => {
      const d = parseOrderDate(r.createdAt);
      return d && toIsoDate(d) === todayIso;
    });
    const uniqueCustomers = new Set(
      todayOrders
        .filter((o) => o.status !== "cancelled")
        .map((o) => o.customerPhone || o.customerName || o.id)
    ).size;

    return {
      customers: uniqueCustomers,
      totalActive: todayOrders.filter((o) => o.status !== "cancelled").length,
      completed: todayOrders.filter((o) => o.status === "completed").length,
      returned: todayReturns.length,
      cancelled: todayOrders.filter((o) => o.status === "cancelled").length,
    };
  }, [orders, returns]);

  // Dữ liệu biểu đồ: theo tháng (MM/YYYY) khi xem dài hạn (> 45 ngày / Tất cả), hoặc theo ngày (DD/MM) khi lọc ngắn hạn
  const chartByMonth = useMemo(() => {
    if (datePreset === "today" || datePreset === "7d" || datePreset === "30d") return false;
    if (datePreset === "all") return true;
    if (fromDate && toDate) {
      const diffDays = (new Date(toDate) - new Date(fromDate)) / (1000 * 60 * 60 * 24);
      return diffDays > 45;
    }
    return true;
  }, [datePreset, fromDate, toDate]);

  const dailySeries = useMemo(() => {
    const map = new Map();
    activeOrders.forEach((o) => {
      const d = parseOrderDate(o.createdAt) || new Date();
      const iso = chartByMonth
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
        : toIsoDate(d);
      const label = chartByMonth
        ? `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`
        : toDateKey(d);
      const cur = map.get(iso) || { iso, label, revenue: 0, profit: 0 };
      cur.revenue += Number(o.totalAmount) || 0;
      cur.profit += Number(o.profit) || 0;
      map.set(iso, cur);
    });
    return Array.from(map.values())
      .sort((a, b) => a.iso.localeCompare(b.iso))
      .slice(-24);
  }, [activeOrders, chartByMonth]);

  const maxDailyVal = useMemo(() => {
    const m = Math.max(
      1,
      ...dailySeries.map((d) => Math.max(d.revenue, d.profit))
    );
    return m;
  }, [dailySeries]);

  // Tỷ trọng doanh thu & Tiền vốn theo Kênh bán hàng hoặc Chuẩn RAM
  const breakdownData = useMemo(() => {
    const map = new Map();
    if (breakdownMode === "source") {
      activeOrders.forEach((o) => {
        const key = o.source || "Khác";
        const cur = map.get(key) || { label: key, revenue: 0, cost: 0 };
        cur.revenue += Number(o.totalAmount) || 0;
        cur.cost += Number(o.totalCost) || 0;
        map.set(key, cur);
      });
    } else {
      activeOrders.forEach((o) => {
        (o.items || []).forEach((it) => {
          const invMatch = inventory.find(
            (p) => String(p.id) === String(it.productId) || String(p.id) === String(it.id)
          );
          const ramType = invMatch?.type || (String(it.name || "").toUpperCase().includes("DDR5") ? "DDR5" : String(it.name || "").toUpperCase().includes("DDR3") ? "DDR3" : "DDR4");
          const cur = map.get(ramType) || { label: `RAM ${ramType}`, revenue: 0, cost: 0 };
          cur.revenue += Number(it.lineTotal ?? it.price * it.quantity) || 0;
          cur.cost += (Number(it.costPrice) || 0) * (Number(it.quantity) || 0);
          map.set(ramType, cur);
        });
      });
    }

    const arr = Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
    const sumRev = arr.reduce((s, x) => s + x.revenue, 0);
    return arr.map((item, idx) => ({
      ...item,
      color: CHANNEL_COLORS[idx % CHANNEL_COLORS.length],
      pct: sumRev > 0 ? ((item.revenue / sumRev) * 100).toFixed(1) : "0.0",
    }));
  }, [activeOrders, breakdownMode, inventory]);

  // Conic gradient cho Donut chart
  const donutGradient = useMemo(() => {
    const sum = breakdownData.reduce((s, x) => s + x.revenue, 0);
    if (sum <= 0) return "conic-gradient(#e5e7eb 0% 100%)";
    let acc = 0;
    const stops = breakdownData.map((d) => {
      const start = (acc / sum) * 100;
      acc += d.revenue;
      const end = (acc / sum) * 100;
      return `${d.color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
    });
    return `conic-gradient(${stops.join(", ")})`;
  }, [breakdownData]);

  // Phân tích mặt hàng bán chạy & bán chậm / chưa bán được
  const productSalesAnalysis = useMemo(() => {
    const soldMap = new Map();

    activeOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const key = String(it.productId || it.id || it.sku || it.name);
        const cur = soldMap.get(key) || {
          key,
          name: it.name,
          sku: it.sku || "---",
          soldQty: 0,
          revenue: 0,
          profit: 0,
        };
        const qty = Number(it.quantity) || 0;
        const lineRev = Number(it.lineTotal ?? it.price * qty) || 0;
        const lineCost = (Number(it.costPrice) || Math.round((Number(it.price) || 0) * 0.72)) * qty;
        cur.soldQty += qty;
        cur.revenue += lineRev;
        cur.profit += lineRev - lineCost;
        soldMap.set(key, cur);
      });
    });

    const bestSellers = Array.from(soldMap.values())
      .sort((a, b) => b.soldQty - a.soldQty || b.revenue - a.revenue)
      .slice(0, 6);

    // Mặt hàng bán chậm / tồn kho chưa bán được
    const slowMovers = inventory
      .map((p) => {
        const soldById = soldMap.get(String(p.id))?.soldQty || 0;
        const soldByName =
          Array.from(soldMap.values()).find(
            (x) => x.name && p.name && x.name.toLowerCase().includes(p.name.toLowerCase())
          )?.soldQty || 0;
        const soldQty = Math.max(soldById, soldByName);
        const stockQty = Number(p.stockQty) || 0;
        const costPrice = Number(p.costPrice) || Math.round((Number(p.salePrice) || 0) * 0.72);
        return {
          id: p.id,
          name: p.name,
          type: p.type,
          stockQty,
          soldQty,
          daysInStock: getDaysInStock(p),
          trappedCapital: stockQty * costPrice,
        };
      })
      .filter((p) => p.stockQty > 0)
      .sort((a, b) => a.soldQty - b.soldQty || b.daysInStock - a.daysInStock || b.trappedCapital - a.trappedCapital)
      .slice(0, 6);

    return { bestSellers, slowMovers };
  }, [activeOrders, inventory]);

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Tổng quan báo cáo</h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            {[
              { id: "all", label: "Tất cả" },
              { id: "today", label: "Hôm nay" },
              { id: "7d", label: "7 ngày" },
              { id: "30d", label: "30 ngày" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer transition ${
                  datePreset === p.id
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                }`}
              >
                {p.label}
              </button>
            ))}

            <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-lg px-2.5 py-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setDatePreset("custom");
                  setFromDate(e.target.value);
                }}
                className="text-xs text-gray-700 focus:outline-none"
              />
              <span className="text-gray-400">đến</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setDatePreset("custom");
                  setToDate(e.target.value);
                }}
                className="text-xs text-gray-700 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-5 space-y-5">
        {/* Hàng 1: Biểu đồ Lợi nhuận & Doanh thu (2/3) + Thông tin kinh doanh hôm nay (1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-sm font-bold text-gray-800">
                  Tình hình lợi nhuận và kinh doanh toàn cửa hàng
                </h2>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Doanh thu
                  </span>
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Lợi nhuận
                  </span>
                </div>
              </div>

              {dailySeries.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-lg">
                  Chưa có dữ liệu đơn hàng trong khoảng thời gian này
                </div>
              ) : (
                <div className="h-56 flex items-end gap-3 pt-6 pb-2 px-2 border-b border-gray-200 overflow-x-auto">
                  {dailySeries.map((d) => {
                    const revH = Math.max(6, Math.round((d.revenue / maxDailyVal) * 165));
                    const profH = Math.max(4, Math.round((Math.max(0, d.profit) / maxDailyVal) * 165));
                    return (
                      <div key={d.iso} className="flex-1 min-w-[52px] flex flex-col items-center gap-1.5 group">
                        <div className="flex items-end gap-1 h-[170px]">
                          <div
                            style={{ height: `${revH}px` }}
                            className="w-4 bg-emerald-500 rounded-t transition-all group-hover:bg-emerald-600"
                            title={`Doanh thu ${d.label}: ${formatPrice(d.revenue)}`}
                          />
                          <div
                            style={{ height: `${profH}px` }}
                            className="w-4 bg-blue-600 rounded-t transition-all group-hover:bg-blue-700"
                            title={`Lợi nhuận ${d.label}: ${formatPrice(d.profit)}`}
                          />
                        </div>
                        <span className="text-[11px] text-gray-500 font-medium">{d.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3 KPI Cards (giống ảnh Sapo) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3.5 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm xl:text-base font-extrabold text-gray-900 whitespace-nowrap">{formatPrice(totalRevenue)}</div>
                  <div className="text-xs text-gray-500">Tổng doanh thu</div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3.5 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm xl:text-base font-extrabold text-gray-900 whitespace-nowrap">{formatPrice(totalProfit)}</div>
                  <div className="text-xs text-gray-500">Tổng lợi nhuận</div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-extrabold text-gray-900">{profitMargin}%</div>
                  <div className="text-xs text-gray-500">Tỷ suất lợi nhuận</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 1/3: Thông tin kinh doanh ngày hôm nay */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between">
            <h2 className="text-sm font-bold text-gray-800 mb-3">
              Thông tin kinh doanh ngày hôm nay
            </h2>
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50/80">
                <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {todayStats.customers} Khách mua hàng
                </div>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50/80">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {todayStats.totalActive} Lượt mua sắm
                </div>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50/80">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {todayStats.completed} Đơn hoàn thành
                </div>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50/80">
                <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {todayStats.returned} Đơn hàng trả
                  {totalReturnAmount > 0 && (
                    <span className="text-xs font-normal text-gray-500 ml-1">
                      ({formatPrice(totalReturnAmount)})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50/80">
                <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <XCircle className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {todayStats.cancelled} Đơn hàng hủy
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hàng 2: Tỷ trọng doanh thu + Doanh thu chi tiết (Tiền vốn vs Doanh thu) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Tỷ trọng doanh thu */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-800">Tỷ trọng doanh thu</h2>
              <select
                value={breakdownMode}
                onChange={(e) => setBreakdownMode(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white cursor-pointer"
              >
                <option value="source">Theo kênh bán hàng</option>
                <option value="ram_type">Theo chuẩn RAM (DDR3/DDR4/DDR5)</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
              <div
                style={{ background: donutGradient }}
                className="w-44 h-44 rounded-full relative flex items-center justify-center shrink-0"
              >
                <div className="w-28 h-28 bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
                  <span className="text-[11px] text-gray-400">Tổng</span>
                  <span className="text-sm font-extrabold text-gray-800">
                    {formatPrice(totalRevenue)}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-2 w-full">
                {breakdownData.length === 0 ? (
                  <div className="text-xs text-gray-400">Chưa có dữ liệu doanh thu</div>
                ) : (
                  breakdownData.map((d) => (
                    <div key={d.label} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-gray-700 font-medium">
                        <span
                          style={{ backgroundColor: d.color }}
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                        />
                        {d.label} ({d.pct}%)
                      </span>
                      <span className="font-bold text-gray-800">{formatPrice(d.revenue)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Doanh thu chi tiết (Tiền vốn vs Doanh thu) */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-800">Doanh thu chi tiết (Tiền vốn &amp; Doanh thu)</h2>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-gray-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Tiền vốn
                </span>
                <span className="flex items-center gap-1.5 text-gray-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Doanh thu
                </span>
              </div>
            </div>

            {breakdownData.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-gray-400">
                Chưa có dữ liệu doanh thu chi tiết
              </div>
            ) : (
              <div className="space-y-3">
                {breakdownData.map((d) => {
                  const maxItem = Math.max(1, ...breakdownData.map((x) => Math.max(x.revenue, x.cost)));
                  const revW = Math.round((d.revenue / maxItem) * 100);
                  const costW = Math.round((d.cost / maxItem) * 100);
                  return (
                    <div key={d.label} className="space-y-1 text-xs">
                      <div className="flex justify-between font-medium text-gray-700">
                        <span>{d.label}</span>
                        <span>
                          Vốn: <b className="text-sky-600">{formatPrice(d.cost)}</b> • DT:{" "}
                          <b className="text-emerald-600">{formatPrice(d.revenue)}</b>
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div style={{ width: `${revW}%` }} className="bg-emerald-500 h-full rounded-full" />
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div style={{ width: `${costW}%` }} className="bg-sky-500 h-full rounded-full" />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="pt-2 border-t border-gray-100 flex justify-between text-xs text-gray-600">
                  <span>Tổng tiền vốn: <b className="text-sky-600">{formatPrice(totalCost)}</b></span>
                  <span>Lợi nhuận gộp: <b className="text-blue-600">{formatPrice(totalProfit)}</b></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hàng 3: Mặt hàng bán chạy vs Mặt hàng bán chậm / Tồn đọng */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Top sản phẩm bán chạy */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-gray-800">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Mặt hàng bán chạy</span>
              </div>
            </div>

            {productSalesAnalysis.bestSellers.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                Chưa có sản phẩm nào được bán trong kỳ này
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold">
                  <tr>
                    <th className="text-left px-4 py-2.5">Sản phẩm</th>
                    <th className="text-center px-3 py-2.5">Đã bán</th>
                    <th className="text-right px-4 py-2.5">Doanh thu</th>
                    <th className="text-right px-4 py-2.5">Lợi nhuận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {productSalesAnalysis.bestSellers.map((item, idx) => (
                    <tr key={item.key} className="hover:bg-blue-50/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? "bg-amber-100 text-amber-700"
                              : idx === 1
                              ? "bg-gray-200 text-gray-700"
                              : "bg-blue-50 text-blue-600"
                          }`}>
                            {idx + 1}
                          </span>
                          <span className="font-medium text-gray-800 line-clamp-1">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center font-bold text-blue-600">{item.soldQty}</td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">
                        {formatPrice(item.revenue)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                        {formatPrice(item.profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Mặt hàng bán chậm / Tồn chưa bán được */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-gray-800">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Mặt hàng bán chậm / Chưa bán được</span>
              </div>
            </div>

            {productSalesAnalysis.slowMovers.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                Không có mặt hàng tồn kho chậm bán
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold">
                  <tr>
                    <th className="text-left px-4 py-2.5">Sản phẩm</th>
                    <th className="text-center px-3 py-2.5">Đã bán</th>
                    <th className="text-center px-3 py-2.5">Tồn kho</th>
                    <th className="text-center px-3 py-2.5">Lưu kho</th>
                    <th className="text-right px-4 py-2.5">Vốn tồn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {productSalesAnalysis.slowMovers.map((item) => (
                    <tr key={item.id} className="hover:bg-amber-50/30">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-800 line-clamp-1">{item.name}</div>
                        <div className="text-[11px] text-gray-400">{item.type}</div>
                      </td>
                      <td className="px-3 py-3 text-center text-gray-500 font-semibold">{item.soldQty}</td>
                      <td className="px-3 py-3 text-center font-bold text-gray-800">{item.stockQty}</td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${
                            item.daysInStock > 150
                              ? "bg-red-50 text-red-600"
                              : item.daysInStock > 90
                              ? "bg-amber-50 text-amber-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.daysInStock} ngày
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-red-600">
                        {formatPrice(item.trappedCapital)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
