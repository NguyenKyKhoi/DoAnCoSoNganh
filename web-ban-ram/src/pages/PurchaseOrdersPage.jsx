import { useState, useEffect } from "react";
import { Plus, Search, Filter, Package, ChevronRight, ChevronDown, Trash2, Upload, Settings, X } from "lucide-react";
import { formatPrice, formatDateTime } from "../utils/formatCurrency";
import CreatePurchaseOrderPage from "../components/purchase/CreatePurchaseOrderPage";
import PurchaseOrderDetailPage from "../components/purchase/PurchaseOrderDetailPage";
import ImportPurchaseOrdersModal from "../components/purchase/ImportPurchaseOrdersModal";
import { initialSuppliers, initialPurchaseOrders } from "../data/suppliersData";

const STATUS_CONFIG = {
  draft:      { label: "Nháp",           color: "bg-gray-100 text-gray-500 border-gray-200",     dot: "bg-gray-400" },
  ordered:    { label: "Đặt hàng",       color: "bg-yellow-50 text-yellow-700 border-yellow-200", dot: "bg-yellow-400" },
  delivering: { label: "Đang giao dịch", color: "bg-blue-50 text-blue-700 border-blue-200",       dot: "bg-blue-500" },
  returning:  { label: "Đang hoàn trả",  color: "bg-amber-50 text-amber-700 border-amber-200",    dot: "bg-amber-500" },
  returned:   { label: "Đã hoàn trả",    color: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  done:       { label: "Hoàn thành",     color: "bg-green-50 text-green-700 border-green-200",    dot: "bg-green-500" },
  cancelled:  { label: "Đã huỷ",         color: "bg-red-50 text-red-600 border-red-200",          dot: "bg-red-400" },
};

const PAYMENT_CFG = {
  unpaid:         "Chưa thanh toán",
  partial:        "Thanh toán 1 phần",
  paid:           "Đã thanh toán",
  refund_partial: "Hoàn tiền một phần",
  refund_full:    "Hoàn tiền toàn bộ",
};

const WAREHOUSE_CFG = {
  pending:          "Chờ nhập hàng",
  partial:          "Nhập một phần",
  received:         "Đã nhập hàng",
  returned_partial: "Hoàn trả một phần",
  returned_full:    "Hoàn trả toàn bộ",
};

const TABS = [
  { id: "all", label: "Tất cả đơn nhập hàng" },
  { id: "delivering", label: "Đang giao dịch" },
  { id: "returning", label: "Đang hoàn trả" },
  { id: "returned", label: "Đã hoàn trả" },
  { id: "done", label: "Hoàn thành" },
  { id: "draft", label: "Nháp" },
  { id: "cancelled", label: "Đã huỷ" },
];

const FILTER_FIELD_OPTIONS = [
  { id: "status", label: "Trạng thái", options: ["Đặt hàng", "Đang giao dịch", "Đang hoàn trả", "Đã hoàn trả", "Hoàn thành", "Đã huỷ"] },
  { id: "warehouseStatus", label: "Tình trạng nhập kho", options: ["Chờ nhập hàng", "Nhập một phần", "Đã nhập hàng", "Hoàn trả một phần", "Hoàn trả toàn bộ"] },
  { id: "paymentStatus", label: "Trạng thái thanh toán", options: ["Chưa thanh toán", "Thanh toán 1 phần", "Đã thanh toán", "Hoàn tiền một phần", "Hoàn tiền toàn bộ"] },
  { id: "supplier", label: "Nhà cung cấp", options: ["Synnex FPT", "Viễn Sơn Technology", "Vĩnh Xuân SPC"] },
  { id: "createdBy", label: "Nhân viên", options: ["admin", "nv_kho"] },
  { id: "branch", label: "Chi nhánh", options: ["Chi nhánh Hà Nội"] },
  { id: "createdAt", label: "Ngày tạo", options: ["Hôm nay", "7 ngày qua", "30 ngày qua"] },
  { id: "deliveryDate", label: "Ngày hẹn giao hàng", options: ["Hôm nay", "Tuần này", "Tháng này"] },
  { id: "updatedAt", label: "Cập nhật lần cuối", options: ["Hôm nay", "7 ngày qua"] },
  { id: "receivedAt", label: "Ngày nhận cuối", options: ["Hôm nay", "7 ngày qua"] },
  { id: "overdue", label: "Quá hẹn nhập", options: ["Quá hạn"] },
];

const ALL_COLUMNS = [
  { id: "code", label: "Mã đơn", required: true },
  { id: "supplierName", label: "Tên nhà cung cấp" },
  { id: "branch", label: "Chi nhánh" },
  { id: "status", label: "Trạng thái" },
  { id: "paymentStatus", label: "Thanh toán" },
  { id: "warehouseStatus", label: "Nhập kho" },
  { id: "totalAmount", label: "Tổng tiền" },
  { id: "createdBy", label: "Người tạo" },
  { id: "deliveryDate", label: "Ngày hẹn giao" },
];

export default function PurchaseOrdersPage() {
  const [view, setView] = useState("list"); // list | create | detail | edit
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("ram_purchase_orders");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(o => ({ ...o, branch: "Chi nhánh Hà Nội" }));
        }
      }
    } catch (e) {}
    return initialPurchaseOrders;
  });

  useEffect(() => {
    try {
      localStorage.setItem("ram_purchase_orders", JSON.stringify(orders));
    } catch (e) {}
  }, [orders]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [duplicateOrder, setDuplicateOrder] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);

  // Quản lý ẩn/hiện cột hiển thị
  const [showColumnSettings, setShowColumnSettings] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    code: true,
    supplierName: true,
    branch: true,
    status: true,
    paymentStatus: true,
    warehouseStatus: true,
    totalAmount: true,
    createdBy: true,
    deliveryDate: true,
  });

  const toggleColumn = (colId) => {
    if (colId === "code") return;
    setVisibleColumns((prev) => ({
      ...prev,
      [colId]: !prev[colId],
    }));
  };

  // Quản lý bộ lọc popup
  const [showFilterPopover, setShowFilterPopover] = useState(false);
  const [activeFilters, setActiveFilters] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState([]);

  // Danh mục lọc động - Nhà cung cấp tự cập nhật theo danh sách NCC thực tế
  const dynamicFilterOptions = FILTER_FIELD_OPTIONS.map((f) =>
    f.id === "supplier"
      ? { ...f, options: Array.from(new Set(suppliers.map((s) => s.name))) }
      : f
  );

  const addFilter = (typeId) => {
    if (!typeId) return;
    const fieldCfg = dynamicFilterOptions.find((f) => f.id === typeId);
    if (!fieldCfg) return;
    // Nếu chưa có điều kiện này thì thêm vào
    if (!activeFilters.some((f) => f.type === typeId)) {
      setActiveFilters((prev) => [
        ...prev,
        { id: Date.now(), type: typeId, value: fieldCfg.options[0] },
      ]);
    }
  };

  const removeFilter = (id) => {
    setActiveFilters((prev) => prev.filter((f) => f.id !== id));
  };

  const updateFilterValue = (id, value) => {
    setActiveFilters((prev) =>
      prev.map((f) => (f.id === id ? { ...f, value } : f))
    );
  };

  const updateFilterType = (id, newType) => {
    const fieldCfg = dynamicFilterOptions.find((f) => f.id === newType);
    if (!fieldCfg) return;
    setActiveFilters((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, type: newType, value: fieldCfg.options[0] } : f
      )
    );
  };

  const handleApplyFilter = () => {
    setAppliedFilters([...activeFilters]);
    setShowFilterPopover(false);
  };

  const handleClearFilters = () => {
    setActiveFilters([]);
    setAppliedFilters([]);
    setShowFilterPopover(false);
  };

  const isReturnedOrder = (o) =>
    (o.returns && o.returns.length > 0) ||
    o.warehouseStatus === "returned_full" ||
    o.warehouseStatus === "returned_partial";

  const filteredOrders = orders.filter((o) => {
    const matchTab =
      activeTab === "all" ||
      (activeTab === "returned"
        ? isReturnedOrder(o)
        : activeTab === "done"
        ? o.status === "done" && !isReturnedOrder(o)
        : o.status === activeTab);
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      o.code.toLowerCase().includes(q) ||
      o.supplierName.toLowerCase().includes(q) ||
      (o.reference && o.reference.toLowerCase().includes(q)) ||
      (o.branch && o.branch.toLowerCase().includes(q)) ||
      (o.items && o.items.some(
        (it) =>
          it.name?.toLowerCase().includes(q) ||
          it.sku?.toLowerCase().includes(q) ||
          it.type?.toLowerCase().includes(q)
      ));

    const matchConditions = appliedFilters.every((cond) => {
      if (!cond.value) return true;
      if (cond.type === "warehouseStatus") {
        if (cond.value === "Chờ nhập hàng") return o.warehouseStatus === "pending";
        if (cond.value === "Đã nhập hàng") return o.warehouseStatus === "received";
        if (cond.value === "Nhập một phần") return o.warehouseStatus === "partial";
        if (cond.value === "Hoàn trả một phần") {
          return o.warehouseStatus === "returned_partial" || (o.returns && o.returns.length > 0 && o.warehouseStatus !== "returned_full");
        }
        if (cond.value === "Hoàn trả toàn bộ") {
          return o.warehouseStatus === "returned_full";
        }
      }
      if (cond.type === "status") {
        if (cond.value === "Đã hoàn trả") return isReturnedOrder(o);
        const map = {
          "Đặt hàng": "ordered",
          "Đang giao dịch": "delivering",
          "Đang hoàn trả": "returning",
          "Hoàn thành": "done",
          "Đã huỷ": "cancelled",
          "Nháp": "draft",
        };
        return o.status === map[cond.value];
      }
      if (cond.type === "paymentStatus") {
        const map = {
          "Chưa thanh toán": "unpaid",
          "Thanh toán 1 phần": "partial",
          "Đã thanh toán": "paid",
          "Hoàn tiền một phần": "refund_partial",
          "Hoàn tiền toàn bộ": "refund_full",
        };
        if (cond.value === "Hoàn tiền một phần") {
          return o.paymentStatus === "refund_partial" || (o.returns && o.returns.length > 0 && o.paymentStatus !== "refund_full");
        }
        if (cond.value === "Hoàn tiền toàn bộ") {
          return o.paymentStatus === "refund_full";
        }
        return o.paymentStatus === map[cond.value];
      }
      if (cond.type === "supplier") {
        return o.supplierName.toLowerCase().includes(cond.value.toLowerCase());
      }
      if (cond.type === "branch") {
        return o.branch === cond.value;
      }
      if (cond.type === "createdBy") {
        return o.createdBy === cond.value;
      }
      return true;
    });

    return matchTab && matchSearch && matchConditions;
  });

  const handleSaveOrder = (savedOrder, isEditMode) => {
    if (isEditMode) {
      setOrders((prev) => prev.map((o) => (o.id === savedOrder.id ? savedOrder : o)));
      setSelectedOrder(savedOrder);
      setEditingOrder(null);
      setView("detail");
    } else {
      setOrders((prev) => [savedOrder, ...prev]);
      setSelectedOrder(savedOrder);
      setDuplicateOrder(null);
      setView("detail");
    }
  };

  const handleStartEdit = (orderToEdit) => {
    setEditingOrder(orderToEdit);
    setDuplicateOrder(null);
    setView("edit");
  };

  const handleStartDuplicate = (orderToDuplicate) => {
    setDuplicateOrder(orderToDuplicate);
    setEditingOrder(null);
    setView("create");
  };

  const handleUpdateOrder = (updatedOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    setSelectedOrder(updatedOrder);

    // KHI ĐƠN ĐƯỢC DUYỆT (chuyển sang delivering hoặc done):
    // Tự động kiểm tra và đưa Nhà cung cấp mới vào danh sách NCC
    // để lần sau khi Tạo đơn nhập mới sẽ xuất hiện ngay trong dropdown NCC!
    if (updatedOrder.status === "delivering" || updatedOrder.status === "done") {
      setSuppliers((prevSuppliers) => {
        const sName = updatedOrder.supplierName?.trim();
        if (!sName) return prevSuppliers;

        const exists = prevSuppliers.some(
          (s) => s.name.trim().toLowerCase() === sName.toLowerCase()
        );
        if (!exists) {
          const nextIndex = prevSuppliers.length + 1;
          const newSupplier = {
            id: updatedOrder.supplierId && updatedOrder.supplierId !== "NCC_EXCEL"
              ? updatedOrder.supplierId
              : `NCC${String(nextIndex).padStart(3, "0")}`,
            code: `NCC${String(nextIndex).padStart(3, "0")}`,
            name: sName,
            phone: updatedOrder.supplierPhone || "0912 345 678",
            email: `contact@${sName.toLowerCase().replace(/[^a-z0-9]/g, "")}.vn`,
            address: updatedOrder.branch || "Chi nhánh Hà Nội",
            area: updatedOrder.supplierArea || "Hà Nội",
            group: "Nhà phân phối",
            debtLimit: 200000000,
            currentDebt: 0,
          };
          return [...prevSuppliers, newSupplier];
        }
        return prevSuppliers;
      });
    }
  };

  const handleImportOrders = (importedList) => {
    setOrders((prev) => {
      const existingCodes = new Set(prev.map((o) => o.code));
      const toAdd = importedList.filter((o) => !existingCodes.has(o.code));
      return [...toAdd, ...prev];
    });
  };

  if (view === "edit" && editingOrder) {
    return (
      <CreatePurchaseOrderPage
        suppliers={suppliers}
        onAddSupplier={(s) => setSuppliers((prev) => [...prev, s])}
        onSaveOrder={handleSaveOrder}
        onCancel={() => {
          setView("detail");
          setEditingOrder(null);
        }}
        initialOrder={editingOrder}
        isEditMode={true}
      />
    );
  }

  if (view === "create") {
    return (
      <CreatePurchaseOrderPage
        suppliers={suppliers}
        onAddSupplier={(s) => setSuppliers((prev) => [...prev, s])}
        onSaveOrder={handleSaveOrder}
        onCancel={() => {
          setView("list");
          setDuplicateOrder(null);
        }}
        initialOrder={duplicateOrder}
        isEditMode={false}
      />
    );
  }

  if (view === "detail" && selectedOrder) {
    return (
      <PurchaseOrderDetailPage
        order={selectedOrder}
        onBack={() => setView("list")}
        onUpdateOrder={handleUpdateOrder}
        onEditOrder={handleStartEdit}
        onDuplicateOrder={handleStartDuplicate}
      />
    );
  }

  // ---- LIST VIEW ----
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Đơn nhập hàng</h1>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-600">
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 hover:text-blue-600 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-gray-500" />
              <span>Nhập danh sách</span>
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColumnSettings(!showColumnSettings)}
                className={`flex items-center gap-1.5 transition cursor-pointer ${
                  showColumnSettings ? "text-blue-600 font-medium" : "hover:text-blue-600 text-gray-600"
                }`}
              >
                <Settings className="w-3.5 h-3.5 text-gray-500" />
                <span>Điều chỉnh cột hiển thị</span>
              </button>

              {showColumnSettings && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowColumnSettings(false)}
                  />
                  <div className="absolute left-0 top-full mt-2.5 z-50 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 w-64 animate-in fade-in zoom-in-95 duration-100">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                      <span className="font-semibold text-gray-800 text-xs">Cột hiển thị</span>
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleColumns({
                            code: true,
                            supplierName: true,
                            branch: true,
                            status: true,
                            paymentStatus: true,
                            warehouseStatus: true,
                            totalAmount: true,
                            createdBy: true,
                            deliveryDate: true,
                          })
                        }
                        className="text-[11px] text-blue-600 hover:underline cursor-pointer font-medium"
                      >
                        Mặc định
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-64 overflow-y-auto py-1">
                      {ALL_COLUMNS.map((col) => {
                        const isChecked = visibleColumns[col.id];
                        return (
                          <label
                            key={col.id}
                            className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs hover:bg-gray-50 cursor-pointer select-none transition ${
                              col.required ? "opacity-60 cursor-not-allowed" : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={col.required}
                              onChange={() => toggleColumn(col.id)}
                              className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                            />
                            <span className="text-gray-700 font-medium">{col.label}</span>
                            {col.required && (
                              <span className="text-[10px] text-gray-400 ml-auto font-normal">(Cố định)</span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            setDuplicateOrder(null);
            setEditingOrder(null);
            setView("create");
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer shadow-md shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          Tạo đơn nhập hàng
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
        {/* Empty state */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 text-center space-y-5">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
              <Package className="w-10 h-10 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-700">Cửa hàng của bạn chưa có đơn nhập hàng nào</h2>
              <p className="text-sm text-gray-400 mt-1">Các đơn nhập hàng sắp tới sẽ được hiển thị tại đây!</p>
            </div>
            <button
              onClick={() => setView("create")}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer shadow-md shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" />
              Tạo đơn nhập đầu tiên
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 overflow-x-auto">
              {TABS.map((tab) => {
                const count =
                  tab.id === "all"
                    ? orders.length
                    : tab.id === "returned"
                    ? orders.filter(isReturnedOrder).length
                    : tab.id === "done"
                    ? orders.filter((o) => o.status === "done" && !isReturnedOrder(o)).length
                    : orders.filter((o) => o.status === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition cursor-pointer ${
                      activeTab === tab.id
                        ? "border-blue-600 text-blue-700"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {tab.label}
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      activeTab === tab.id ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Filter + Search */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 relative">
              {/* Nút & Khối Lọc đơn nhập hàng chuẩn theo Sapo */}
              <div className="relative">
                <button
                  onClick={() => setShowFilterPopover(!showFilterPopover)}
                  className={`flex items-center gap-1.5 text-xs border rounded-md px-3 py-1.5 transition cursor-pointer font-medium ${
                    appliedFilters.length > 0
                      ? "border-blue-600 text-blue-600 bg-blue-50"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50 bg-white"
                  }`}
                >
                  Lọc đơn nhập hàng {appliedFilters.length > 0 && `(${appliedFilters.length})`}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>

                {showFilterPopover && (
                  <>
                    {/* Click outside to close */}
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setShowFilterPopover(false)}
                    />

                    {/* Popover popup - Không bị cắt xén, đủ chiều rộng cho dải nút */}
                    <div className="absolute left-0 top-full mt-2.5 z-50 bg-white border border-gray-200 rounded-xl shadow-2xl p-5 min-w-[580px] w-max max-w-[95vw]">
                      {/* Mũi tên trỏ lên nút bấm */}
                      <div className="w-3 h-3 bg-white border-t border-l border-gray-200 rotate-45 absolute -top-1.5 left-6" />

                      <p className="text-xs text-gray-700 font-medium mb-3">
                        Hiển thị đơn nhập hàng theo:
                      </p>

                      {/* Các dòng điều kiện lọc đang chọn - Nằm trọn trên 1 hàng ngang không bị rớt dòng */}
                      <div className="space-y-3 mb-3">
                        {activeFilters.map((cond) => {
                          const fieldCfg = dynamicFilterOptions.find((f) => f.id === cond.type);
                          return (
                            <div key={cond.id} className="flex items-center gap-2.5">
                              {/* Chọn loại điều kiện */}
                              <select
                                value={cond.type}
                                onChange={(e) => updateFilterType(cond.id, e.target.value)}
                                className="border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 w-44 shrink-0"
                              >
                                {dynamicFilterOptions.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>

                              {/* Nhóm nút bấm giá trị dạng segment */}
                              <div className="border border-gray-300 rounded divide-x divide-gray-300 flex overflow-hidden shrink-0">
                                {fieldCfg?.options.map((optVal) => {
                                  const isSelected = cond.value === optVal;
                                  return (
                                    <button
                                      key={optVal}
                                      type="button"
                                      onClick={() => updateFilterValue(cond.id, optVal)}
                                      className={`px-3 py-1.5 text-xs whitespace-nowrap transition cursor-pointer font-medium ${
                                        isSelected
                                          ? "bg-blue-600 text-white"
                                          : "bg-white text-gray-700 hover:bg-gray-50"
                                      }`}
                                    >
                                      {optVal}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Nút xoá điều kiện này */}
                              <button
                                type="button"
                                onClick={() => removeFilter(cond.id)}
                                className="text-gray-400 hover:text-red-500 transition cursor-pointer p-1 shrink-0 ml-1"
                                title="Xoá điều kiện này"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Dropdown thêm điều kiện lọc tiếp theo */}
                      <div className="mb-4">
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              addFilter(e.target.value);
                            }
                          }}
                          className="border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer w-44"
                        >
                          <option value="">Chọn điều kiện lọc</option>
                          {dynamicFilterOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Các nút hành động: Nút Lọc luôn luôn hiển thị rõ ràng */}
                      <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={handleApplyFilter}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2 rounded-lg transition cursor-pointer shadow-sm"
                        >
                          Lọc
                        </button>
                        {(activeFilters.length > 0 || appliedFilters.length > 0) && (
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="text-xs text-gray-500 hover:text-red-600 cursor-pointer transition"
                          >
                            Xoá bộ lọc
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Ô tìm kiếm kéo dài rộng rãi */}
              <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3.5 py-1.5 flex-1 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 bg-white transition">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Tìm kiếm đơn nhập hàng (mã đơn, NCC...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-700 placeholder:text-gray-400 bg-transparent"
                />
              </div>
            </div>

            {/* Hiển thị các tag điều kiện đang lọc (như trong ảnh Sapo) */}
            {appliedFilters.length > 0 && (
              <div className="flex items-center gap-2 px-5 py-2.5 bg-gray-50/60 border-b border-gray-100 flex-wrap">
                {appliedFilters.map((cond) => {
                  const fieldCfg = dynamicFilterOptions.find((f) => f.id === cond.type);
                  return (
                    <span
                      key={cond.id}
                      className="inline-flex items-center gap-2 bg-gray-200/90 hover:bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded transition"
                    >
                      <span>
                        {fieldCfg?.label || cond.type}: <span className="font-medium">{cond.value}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = appliedFilters.filter((f) => f.id !== cond.id);
                          setAppliedFilters(updated);
                          setActiveFilters(updated);
                        }}
                        className="text-gray-400 hover:text-red-600 cursor-pointer transition"
                        title="Bỏ điều kiện lọc này"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto rounded-b-xl">
              <table className="w-full text-sm">
              <thead className="bg-gray-50/60">
                <tr>
                  {ALL_COLUMNS.filter((col) => visibleColumns[col.id]).map((col) => (
                    <th key={col.id} className="text-left text-xs text-gray-500 font-semibold px-5 py-3">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={Object.values(visibleColumns).filter(Boolean).length}
                      className="text-center py-10 text-sm text-gray-400"
                    >
                      Không tìm thấy đơn nhập hàng nào
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const effectiveStatus =
                      order.status !== "cancelled" &&
                      order.status !== "returning" &&
                      isReturnedOrder(order)
                        ? "returned"
                        : order.status;
                    const statusCfg = STATUS_CONFIG[effectiveStatus] || STATUS_CONFIG.draft;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => { setSelectedOrder(order); setView("detail"); }}
                        className="hover:bg-blue-50/40 cursor-pointer transition group"
                      >
                        {visibleColumns.code && (
                          <td className="px-5 py-3.5">
                            <span className="text-blue-600 font-medium group-hover:underline">{order.code}</span>
                          </td>
                        )}
                        {visibleColumns.supplierName && (
                          <td className="px-5 py-3.5 text-gray-700">{order.supplierName}</td>
                        )}
                        {visibleColumns.branch && (
                          <td className="px-5 py-3.5 text-gray-500 text-xs">{order.branch}</td>
                        )}
                        {visibleColumns.status && (
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${statusCfg.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`}></span>
                              {statusCfg.label}
                            </span>
                          </td>
                        )}
                        {visibleColumns.paymentStatus && (
                          <td className="px-5 py-3.5 text-xs text-gray-700">
                            {PAYMENT_CFG[order.paymentStatus] || order.paymentStatus}
                          </td>
                        )}
                        {visibleColumns.warehouseStatus && (
                          <td className="px-5 py-3.5 text-xs text-gray-700">
                            {WAREHOUSE_CFG[order.warehouseStatus] || order.warehouseStatus}
                          </td>
                        )}
                        {visibleColumns.totalAmount && (
                          <td className="px-5 py-3.5 font-semibold text-gray-800">{formatPrice(order.totalAmount)}</td>
                        )}
                        {visibleColumns.createdBy && (
                          <td className="px-5 py-3.5 text-gray-500 text-xs">{order.createdBy}</td>
                        )}
                        {visibleColumns.deliveryDate && (
                          <td className="px-5 py-3.5 text-gray-500 text-xs">
                            {formatDateTime(order.deliveryDate)}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

            <div className="px-5 py-3 text-xs text-gray-500 border-t border-gray-100">
              {filteredOrders.length > 0 ? (
                <>Hiển thị kết quả từ 1 - {filteredOrders.length} trên tổng {filteredOrders.length}</>
              ) : (
                <>Hiển thị kết quả 0 trên tổng 0</>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Nhập danh sách đơn nhập hàng từ file Excel/CSV */}
      <ImportPurchaseOrdersModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImportOrders}
      />
    </div>
  );
}
