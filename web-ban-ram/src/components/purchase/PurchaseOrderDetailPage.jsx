import { useState } from "react";
import { CheckCircle2, ChevronDown, Printer } from "lucide-react";
import { formatPrice, formatDateTime } from "../../utils/formatCurrency";
import { getStoredInventory, saveStoredInventory, deriveRamVariantName } from "../../utils/inventorySync";
import { calculateActualCostPrice, calculateRetailPrice } from "../../utils/pricingUtils";
import CreateReturnPage from "./CreateReturnPage";

const STATUS_CONFIG = {
  draft:      { label: "Nháp",           color: "bg-gray-100 text-gray-600 border-gray-200",     dot: "bg-gray-400" },
  ordered:    { label: "Đặt hàng",       color: "bg-yellow-50 text-yellow-700 border-yellow-200", dot: "bg-yellow-400" },
  delivering: { label: "Đang giao dịch", color: "bg-blue-50 text-blue-700 border-blue-200",       dot: "bg-blue-500" },
  returning:  { label: "Đang hoàn trả",  color: "bg-amber-50 text-amber-700 border-amber-200",    dot: "bg-amber-500" },
  returned:   { label: "Đã hoàn trả",    color: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  done:       { label: "Hoàn thành",     color: "bg-green-50 text-green-700 border-green-200",    dot: "bg-green-500" },
  cancelled:  { label: "Đã huỷ",         color: "bg-red-50 text-red-600 border-red-200",          dot: "bg-red-400" },
};

const PAYMENT_CONFIG = {
  unpaid:         { label: "Chưa thanh toán", color: "text-red-500" },
  partial:        { label: "Thanh toán 1 phần", color: "text-orange-500" },
  paid:           { label: "Đã thanh toán",   color: "text-green-600" },
  refund_partial: { label: "Hoàn tiền một phần", color: "text-gray-700" },
  refund_full:    { label: "Hoàn tiền toàn bộ", color: "text-gray-700" },
};

const WAREHOUSE_CONFIG = {
  pending:          { label: "Chờ nhập kho", color: "text-gray-400" },
  partial:          { label: "Nhập một phần", color: "text-orange-500" },
  received:         { label: "Đã nhập hàng",  color: "text-green-600" },
  returned_partial: { label: "Hoàn trả một phần", color: "text-gray-700" },
  returned_full:    { label: "Hoàn trả toàn bộ", color: "text-gray-700" },
};

export default function PurchaseOrderDetailPage({
  order,
  onBack,
  onUpdateOrder,
  onEditOrder,
  onDuplicateOrder,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [isCreatingReturn, setIsCreatingReturn] = useState(false);

  // Xác định bước hiện tại trong quy trình 4 bước:
  // 0: Đặt hàng, 1: Duyệt, 2: Nhập kho, 3: Hoàn thành
  let currentStep = 0;
  const isWarehouseDone = order.warehouseStatus === "received" || order.warehouseStatus === "returned_partial" || order.warehouseStatus === "returned_full";
  const isPaymentDone = order.paymentStatus === "paid" || order.paymentStatus === "refund_partial" || order.paymentStatus === "refund_full";

  if (order.status === "cancelled") {
    currentStep = -1;
  } else if (isWarehouseDone && isPaymentDone) {
    currentStep = 3; // Hoàn thành
  } else if (isWarehouseDone) {
    currentStep = 2; // Đã nhập kho
  } else if (order.status === "delivering" || order.status === "done") {
    currentStep = 1; // Đã duyệt
  } else {
    currentStep = 0; // Đặt hàng (draft/ordered)
  }

  const handleApprove = () => {
    onUpdateOrder({ ...order, status: "delivering" });
  };

  const handleReceiveWarehouse = () => {
    if (order.warehouseStatus === "received") return;
    const receiptCode = order.receiptCode || `PCN${String(Date.now()).slice(-5)}`;
    const receivedAt = formatDateTime(new Date());
    const isNowDone = order.paymentStatus === "paid";

    // Đồng bộ tồn kho và giá nhập vào kho lưu trữ chung (ram_inventory_products)
    try {
      let inventory = getStoredInventory();

      // CÔNG THỨC 1: Giá nhập thực tế = Đơn giá NCC - Chiết khấu + (Tổng chi phí nhập hàng / Tổng số lượng)
      const totalOrderQty = (order.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 0), 0) || 1;
      const totalShippingCost = Number(order.shippingCost || order.extraCost || 0);

      (order.items || []).forEach((item) => {
        const pIndex = inventory.findIndex(
          (p) =>
            p.id === item.productId ||
            p.sku === item.sku ||
            (item.name && p.name && p.name.toLowerCase() === item.name.toLowerCase())
        );

        if (pIndex !== -1) {
          const p = inventory[pIndex];
          const addQty = Number(item.quantity) || 0;
          const supplierPrice = Number(item.importPrice) || 0;
          const discountAmount = item.discountAmount !== undefined
            ? Number(item.discountAmount)
            : (supplierPrice * (Number(item.discount) || 0)) / 100;

          // Giá nhập thực tế = Đơn giá NCC - Chiết khấu + (Tổng chi phí nhập hàng / Tổng số lượng)
          const actualCostPrice = calculateActualCostPrice({
            supplierPrice,
            discount: discountAmount,
            totalShippingCost,
            totalQuantity: totalOrderQty,
          }) || supplierPrice || p.costPrice || p.importPrice || 750000;

          // Giá bán lẻ = Giá vốn / (1 - %margin mong muốn) (mặc định 20% nếu chưa có giá)
          const calculatedSalePrice = calculateRetailPrice(actualCostPrice, 20);
          const newImportPrice = actualCostPrice;
          const newSalePrice = Number(item.salePrice) > 0
            ? Number(item.salePrice)
            : (p.salePrice > 0 ? p.salePrice : calculatedSalePrice);
          const newWholesalePrice = Number(item.wholesalePrice) > 0
            ? Number(item.wholesalePrice)
            : (p.wholesalePrice > 0 ? p.wholesalePrice : Math.round(newSalePrice * 0.93));

          let updatedVariants = p.variants;
          if (p.variants && p.variants.length > 0) {
            const vIndex = p.variants.findIndex((v) => v.sku === item.sku || v.id === item.productId);
            if (vIndex !== -1) {
              updatedVariants = p.variants.map((v, i) =>
                i === vIndex
                  ? {
                      ...v,
                      stockQty: (Number(v.stockQty) || 0) + addQty,
                      availableQty: (Number(v.availableQty ?? v.stockQty) || 0) + addQty,
                      importPrice: newImportPrice,
                      costPrice: newImportPrice,
                      salePrice: v.salePrice > 0 ? v.salePrice : newSalePrice,
                      wholesalePrice: v.wholesalePrice > 0 ? v.wholesalePrice : newWholesalePrice,
                    }
                  : v
              );
            } else {
              updatedVariants = p.variants.map((v, i) =>
                i === 0
                  ? {
                      ...v,
                      stockQty: (Number(v.stockQty) || 0) + addQty,
                      availableQty: (Number(v.availableQty ?? v.stockQty) || 0) + addQty,
                      importPrice: newImportPrice,
                      costPrice: newImportPrice,
                      salePrice: v.salePrice > 0 ? v.salePrice : newSalePrice,
                      wholesalePrice: v.wholesalePrice > 0 ? v.wholesalePrice : newWholesalePrice,
                    }
                  : v
              );
            }
          }

          const newTotalStock = updatedVariants && updatedVariants.length > 0
            ? updatedVariants.reduce((sum, v) => sum + (Number(v.stockQty) || 0), 0)
            : (Number(p.stockQty) || 0) + addQty;

          const linkedPOs = p.linkedPurchaseOrders || [];
          if (!linkedPOs.includes(order.code)) {
            linkedPOs.push(order.code);
          }

          inventory[pIndex] = {
            ...p,
            stockQty: newTotalStock,
            availableQty: newTotalStock,
            importPrice: newImportPrice,
            costPrice: newImportPrice,
            salePrice: p.salePrice > 0 ? p.salePrice : newSalePrice,
            wholesalePrice: p.wholesalePrice > 0 ? p.wholesalePrice : newWholesalePrice,
            warranty: p.warranty || item.warranty || "",
            status: "active", // Đã nhập hàng về kho -> Kích hoạt Đang kinh doanh
            variants: updatedVariants,
            linkedPurchaseOrders: linkedPOs,
          };
        } else {
          // Sản phẩm mới tinh nhập lần đầu từ nhà cung cấp:
          // Lưu vào KHO với inProductsList = false (để sau đó vào Danh Sách Sản Phẩm chọn đưa lên trưng bày)
          const newProdId = item.productId || `SP_PO_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
          const capMatch = (item.name || "").match(/(\d+\s*GB|\d+\s*TB)/i);
          const capacity = capMatch ? capMatch[1].replace(/\s+/g, "").toUpperCase() : "16GB";
          const busMatch = (item.name || "").match(/(\d{4,5}\s*MHz)/i);
          const bus = busMatch ? busMatch[1].replace(/\s+/g, "").toUpperCase() : "3200MHz";
          const kitMatch = (item.name || "").match(/\((\d+x\d+GB)\)/i);
          const kit = kitMatch ? ` (${kitMatch[1]})` : "";
          const variantName = `${capacity}${kit} ${bus}`.trim();

          const supplierPrice = Number(item.importPrice) || 500000;
          const discountAmount = item.discountAmount !== undefined
            ? Number(item.discountAmount)
            : (supplierPrice * (Number(item.discount) || 0)) / 100;
          const importPrice = calculateActualCostPrice({
            supplierPrice,
            discount: discountAmount,
            totalShippingCost,
            totalQuantity: totalOrderQty,
          }) || supplierPrice;

          const calculatedSalePrice = calculateRetailPrice(importPrice, 20);
          const salePrice = Number(item.salePrice) > 0 ? Number(item.salePrice) : calculatedSalePrice;
          const qty = Number(item.quantity) || 1;

          inventory.push({
            id: newProdId,
            sku: item.sku || `RAM-IMP-${Date.now()}`,
            barcode: item.barcode || "",
            name: item.name,
            brand: item.brand || (item.name.toLowerCase().includes("corsair") ? "Corsair" : item.name.toLowerCase().includes("kingston") ? "Kingston" : "Khác"),
            type: item.type || (item.name.includes("DDR5") ? "DDR5" : "DDR4"),
            category: item.category || (item.name.toLowerCase().includes("laptop") ? "Laptop" : "PC"),
            capacity: capacity,
            bus: bus,
            warranty: item.warranty || "",
            unit: item.unit || "",
            weight: item.weight || "",
            salePrice: salePrice,
            wholesalePrice: salePrice,
            importPrice: importPrice,
            costPrice: importPrice,
            stockQty: qty,
            availableQty: qty,
            shippingQty: 0,
            inTxQty: 0,
            status: "active",
            inProductsList: false, // CHƯA TRƯNG BÀY (đợi vào Danh Sách Sản Phẩm bấm Thêm sản phẩm)
            image: item.image || "",
            createdAt: formatDateTime(new Date()),
            createdBy: "admin (Nhập hàng)",
            linkedPurchaseOrders: [order.code],
            variants: [
              {
                id: `VAR-${newProdId}-1`,
                productId: newProdId,
                variantName: variantName,
                name: `${item.name} - ${variantName}`,
                sku: item.sku || `SKU-${newProdId}`,
                barcode: item.barcode || "",
                capacity: capacity,
                bus: bus,
                unit: item.unit || "",
                weight: item.weight || "",
                salePrice: salePrice,
                wholesalePrice: salePrice,
                importPrice: importPrice,
                costPrice: importPrice,
                stockQty: qty,
                availableQty: qty,
                shippingQty: 0,
                inTxQty: 0,
                storageLocation: "Kệ mặc định",
                image: item.image || "",
              },
            ],
          });
        }
      });

      saveStoredInventory(inventory);
    } catch (e) {
      console.error("Lỗi cập nhật kho khi nhập hàng:", e);
    }

    onUpdateOrder({
      ...order,
      warehouseStatus: "received",
      receiptCode,
      receivedAt,
      status: isNowDone ? "done" : "delivering",
    });
  };

  const handleConfirmPayment = () => {
    const isNowDone = order.warehouseStatus === "received";
    onUpdateOrder({
      ...order,
      amountPaid: Number(order.totalAmount) || 0,
      paymentStatus: "paid",
      paidAt: formatDateTime(new Date()),
      status: isNowDone ? "done" : order.status,
    });
  };

  const handleCancel = () => {
    if (order.warehouseStatus === "received" || order.paymentStatus === "paid") {
      alert("Không thể huỷ đơn đã nhập kho hoặc đã thanh toán!");
      return;
    }
    if (window.confirm("Bạn có chắc muốn huỷ đơn nhập hàng này không?")) {
      onUpdateOrder({ ...order, status: "cancelled" });
    }
  };

  if (isCreatingReturn) {
    return (
      <CreateReturnPage
        order={order}
        onBack={() => setIsCreatingReturn(false)}
        onSubmitReturn={(newReturn, submitMode = "complete") => {
          const deductInventoryForReturn = (itemsToDeduct) => {
            try {
              const saved = localStorage.getItem("ram_inventory_products");
              if (!saved) return;
              const inventory = JSON.parse(saved);
              (itemsToDeduct || []).forEach((retItem) => {
                const retQty = Number(retItem.returnQty) || 0;
                if (retQty <= 0) return;
                const pIdx = inventory.findIndex(
                  (p) =>
                    p.id === retItem.productId ||
                    p.sku === retItem.sku ||
                    (p.variants || []).some((v) => v.sku === retItem.sku || v.id === retItem.productId)
                );
                if (pIdx !== -1) {
                  const prod = inventory[pIdx];
                  prod.stockQty = Math.max(0, (Number(prod.stockQty) || 0) - retQty);
                  if (prod.availableQty !== undefined) {
                    prod.availableQty = Math.max(0, (Number(prod.availableQty) || 0) - retQty);
                  }
                  if (prod.variants && prod.variants.length > 0) {
                    const vIdx = prod.variants.findIndex(
                      (v) => v.sku === retItem.sku || v.id === retItem.productId
                    );
                    const targetVar = prod.variants[vIdx !== -1 ? vIdx : 0];
                    targetVar.stockQty = Math.max(0, (Number(targetVar.stockQty) || 0) - retQty);
                    if (targetVar.availableQty !== undefined) {
                      targetVar.availableQty = Math.max(0, (Number(targetVar.availableQty) || 0) - retQty);
                    }
                  }
                }
              });
              localStorage.setItem("ram_inventory_products", JSON.stringify(inventory));
              window.dispatchEvent(new Event("inventory_updated"));
            } catch (e) {}
          };

          const canDeductWarehouse =
            order.warehouseStatus === "received" || order.warehouseStatus === "returned_partial";
          const alreadyDeductedInPending = Boolean(order.pendingReturn?.stockDeducted);

          if (submitMode === "returning") {
            let stockDeducted = alreadyDeductedInPending;
            if (canDeductWarehouse && !alreadyDeductedInPending) {
              deductInventoryForReturn(newReturn.items);
              stockDeducted = true;
            }
            onUpdateOrder({
              ...order,
              pendingReturn: { ...newReturn, stockDeducted },
              status: "returning",
            });
            return;
          }

          const existingReturns = order.returns || [];
          const allReturns = [...existingReturns, newReturn];

          // Tổng số lượng hàng của đơn
          const totalOrderQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
          const totalReturnedQty = allReturns.reduce((sum, ret) => sum + (Number(ret.totalQty) || 0), 0);

          // Cập nhật trạng thái nhập kho: Hoàn trả một phần hoặc Hoàn trả toàn bộ
          const isFullWarehouseReturn = totalReturnedQty >= totalOrderQty;
          const warehouseStatus = isFullWarehouseReturn ? "returned_full" : "returned_partial";

          // Cập nhật trạng thái thanh toán: Hoàn tiền một phần hoặc Hoàn tiền toàn bộ
          const totalRefundedAmount = allReturns.reduce((sum, ret) => sum + (Number(ret.refundAmount) || 0), 0);
          const isFullPaymentRefund = totalRefundedAmount >= order.totalAmount;
          const paymentStatus = isFullPaymentRefund ? "refund_full" : "refund_partial";

          // Nếu đơn hàng đã từng nhập kho và chưa trừ khi Tạo đơn hoàn trả thì trừ kho ngay bây giờ
          if (canDeductWarehouse && !alreadyDeductedInPending) {
            deductInventoryForReturn(newReturn.items);
          }

          onUpdateOrder({
            ...order,
            pendingReturn: null,
            returns: allReturns,
            warehouseStatus,
            paymentStatus,
            status: "returned",
          });
          setIsCreatingReturn(false);
        }}
      />
    );
  }

  const isReturned =
    order.status !== "cancelled" &&
    order.status !== "returning" &&
    ((order.returns && order.returns.length > 0) ||
      order.warehouseStatus === "returned_full" ||
      order.warehouseStatus === "returned_partial");
  const statusCfg = STATUS_CONFIG[isReturned ? "returned" : order.status] || STATUS_CONFIG.draft;

  // Chỉ hiển thị cards Thanh toán & Nhập kho khi đã Duyệt đơn trở đi (currentStep >= 1)
  const showPaymentWarehouseCards = currentStep >= 1;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header - Không kẻ ngang ở dưới, khoảng trống rộng rãi đều đặn */}
      <div className="bg-white px-8 py-5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex flex-col">
          <button
            onClick={onBack}
            className="text-blue-600 hover:underline text-xs cursor-pointer w-fit mb-1 font-medium"
          >
            ← Đơn nhập hàng
          </button>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{order.code}</h1>
          <span className="text-xs text-gray-400 mt-1">{formatDateTime(order.createdAt)}</span>
        </div>

        {/* Stepper rộng rãi, to và cân đối */}
        <div className="hidden md:flex items-center gap-1.5">
          {["Đặt hàng", "Duyệt", "Nhập kho", "Hoàn thành"].map((step, i) => (
            <div key={step} className="flex items-center gap-1.5">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                  i <= currentStep
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-gray-300 text-gray-400 bg-white"
                }`}>
                  {i <= currentStep ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs mt-1.5 whitespace-nowrap ${i <= currentStep ? "text-blue-600 font-semibold" : "text-gray-400"}`}>
                  {step}
                </span>
              </div>
              {i < 3 && (
                <div className={`w-20 h-0.5 mb-6 ${i < currentStep ? "bg-blue-600" : "bg-gray-200"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          {/* Duyệt đơn - chỉ hiện khi đang ở bước Đặt hàng (chưa duyệt) */}
          {currentStep === 0 && (
            <button
              onClick={handleApprove}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer shadow-sm"
            >
              Duyệt đơn
            </button>
          )}

          {/* In đơn nhập hàng */}
          <button className="flex items-center gap-1.5 border border-gray-300 text-gray-700 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition cursor-pointer bg-white">
            <Printer className="w-4 h-4 text-gray-500" /> In đơn nhập hàng
          </button>

          {/* Thêm thao tác dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-1.5 border border-gray-300 text-gray-700 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition cursor-pointer bg-white"
            >
              Thêm thao tác <ChevronDown className="w-4 h-4 text-gray-500" />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)}></div>
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 w-48 text-sm">
                  {/* Huỷ và Sửa: chỉ hiển thị khi đơn đang ở bước Đặt hàng / nháp (chưa duyệt) */}
                  {currentStep === 0 && (
                    <>
                      <button
                        onClick={() => { handleCancel(); setShowMenu(false); }}
                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                      >
                        Huỷ
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          if (onEditOrder) onEditOrder(order);
                        }}
                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                      >
                        Sửa
                      </button>
                    </>
                  )}

                  {/* In mã vạch: chỉ xuất hiện sau khi đơn đã được duyệt */}
                  {currentStep >= 1 && (
                    <button
                      onClick={() => { alert("Đang in mã vạch sản phẩm..."); setShowMenu(false); }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                    >
                      In mã vạch
                    </button>
                  )}

                  {/* Sao chép đơn nhập hàng: nhân bản toàn bộ thông tin sang đơn mới */}
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      if (onDuplicateOrder) onDuplicateOrder(order);
                    }}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                  >
                    Sao chép đơn nhập hàng
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Body: grid 3 cột */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cột trái (2/3) */}
        <div className="lg:col-span-2 space-y-4">
          {/* NCC */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-blue-600 font-semibold text-sm">👤 {order.supplierName}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-500">
              <div>
                <p className="text-gray-400 uppercase font-semibold text-xs tracking-wide mb-1.5">Địa chỉ xuất hàng</p>
                <p className="font-medium text-gray-700">Giao hàng</p>
                <p>{order.supplierPhone}</p>
                <p>{order.supplierAddress}</p>
              </div>
              <div>
                <p className="text-gray-400 uppercase font-semibold text-xs tracking-wide mb-1.5">Địa chỉ xuất hoá đơn</p>
                <p className="font-medium text-gray-700">Hoá đơn VAT</p>
                <p>{order.supplierPhone}</p>
                <p>{order.supplierAddress}</p>
              </div>
            </div>
          </div>

          {/* Sản phẩm */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-5 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700">Thông tin sản phẩm</h2>
            </div>
            <div className="p-5">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left text-xs text-gray-400 font-medium py-2 pr-4">Mã SKU</th>
                    <th className="text-left text-xs text-gray-400 font-medium py-2 pr-4">Tên sản phẩm</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 pr-4">Đơn giá</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 pr-4">SL</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 pr-4">CK%</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2 pr-4">Thuế%</th>
                    <th className="text-right text-xs text-gray-400 font-medium py-2">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {order.items.map((item, i) => {
                    const sub = item.importPrice * item.quantity;
                    const afterDiscount = sub - (sub * item.discount) / 100;
                    const tax = order.taxPolicy === "Giá chưa bao gồm thuế" ? (afterDiscount * item.tax) / 100 : 0;
                    const total = afterDiscount + tax;
                    return (
                      <tr key={i} className="align-top">
                        <td className="py-3 pr-4">
                          <span className="text-xs font-mono text-blue-600">{item.sku}</span>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="text-sm font-medium text-gray-800 leading-snug">{item.name}</div>
                          {item.serials && item.serials.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {item.serials.map((sn) => (
                                <span key={sn} className="bg-blue-50 text-blue-600 font-mono text-xs px-2 py-0.5 rounded border border-blue-100">
                                  {sn}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right text-xs text-gray-700">
                          <div>{formatPrice(item.importPrice)}</div>
                          {(() => {
                            const totalQty = (order.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0) || 1;
                            const actualCost = calculateActualCostPrice({
                              supplierPrice: item.importPrice,
                              discountPercent: item.discount,
                              totalShippingCost: order.shippingCost || 0,
                              totalQuantity: totalQty,
                            });
                            return (
                              <div className="text-[10px] text-emerald-700 font-medium whitespace-nowrap mt-0.5" title="Giá nhập thực tế = Đơn giá NCC - Chiết khấu + (Chi phí / Tổng SL)">
                                Giá vốn: {formatPrice(actualCost)}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-3 pr-4 text-right text-xs font-medium text-gray-700">{item.quantity}</td>
                        <td className="py-3 pr-4 text-right text-xs text-gray-500">{item.discount}%</td>
                        <td className="py-3 pr-4 text-right text-xs text-gray-500">{item.tax}%</td>
                        <td className="py-3 text-right text-sm font-semibold text-blue-700">{formatPrice(total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <div className="w-64 space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Tổng tiền hàng</span>
                    <span className="font-medium text-gray-700">
                      {formatPrice(order.items.reduce((s, i) => s + i.importPrice * i.quantity, 0))}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Chiết khấu tổng</span>
                    <span className="text-orange-500 font-medium">
                      -{formatPrice(order.items.reduce((s, i) => s + (i.importPrice * i.quantity * i.discount) / 100, 0))}
                    </span>
                  </div>
                  {order.shippingCost > 0 && (
                    <div className="flex justify-between text-gray-500">
                      <span>Chi phí nhập hàng</span>
                      <span className="font-medium text-gray-700">+{formatPrice(order.shippingCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-gray-800 text-base pt-1 border-t border-gray-200">
                    <span>Tổng tiền đơn nhập</span>
                    <span className="text-blue-700">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===== CARDS Thanh toán & Nhập kho (Chỉ hiển thị sau khi Duyệt đơn) ===== */}
          {showPaymentWarehouseCards && (
            <>
              {/* Card Thanh toán */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                {order.paymentStatus === "paid" || order.paymentStatus === "refund_partial" || order.paymentStatus === "refund_full" ? (
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {order.paymentStatus === "refund_partial"
                          ? `Đã xác nhận hoàn tiền một phần (${formatPrice(order.returns?.reduce((s, r) => s + (r.refundAmount || 0), 0) || 0)})`
                          : order.paymentStatus === "refund_full"
                          ? `Đã xác nhận hoàn tiền toàn bộ (${formatPrice(order.totalAmount)})`
                          : `Xác nhận thanh toán ${formatPrice(order.totalAmount)} thành công`}
                      </span>
                    </div>
                    <span className="text-gray-400 font-medium">
                      {order.paidAt || order.receivedAt || formatDateTime(order.createdAt)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="text-gray-500 text-lg">💳</div>
                      <div>
                        <p className="text-sm font-semibold text-gray-700">Thanh toán</p>
                        <div className="flex flex-wrap gap-5 mt-1 text-xs text-gray-500">
                          <span>Đã thanh toán: <strong className="text-gray-800 font-normal">{formatPrice(Number(order.amountPaid) || 0)}</strong></span>
                          <span>Còn phải trả: <strong className="text-gray-800 font-normal">{formatPrice(Math.max(0, (Number(order.totalAmount) || 0) - (Number(order.amountPaid) || 0)))}</strong></span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleConfirmPayment}
                      className="shrink-0 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap bg-white shadow-sm"
                    >
                      Xác nhận thanh toán
                    </button>
                  </div>
                )}
              </div>

              {/* Card Nhập kho */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="text-gray-500 text-lg">🚚</div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Nhập kho</p>
                      {order.warehouseStatus === "pending" && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          Chưa nhập hàng vào kho — Nhập sau khi nhận và kiểm tra chất lượng
                        </p>
                      )}
                    </div>
                  </div>
                  {order.warehouseStatus === "pending" && (
                    <button
                      onClick={handleReceiveWarehouse}
                      className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shadow-sm"
                    >
                      Nhập kho
                    </button>
                  )}
                </div>

                {/* Chi tiết phiếu nhập kho */}
                {order.warehouseStatus !== "pending" && (
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        <span className="text-sm font-semibold text-blue-700">
                          {order.receiptCode || "PCN00004"}
                        </span>
                        <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-0.5 rounded-full border border-gray-200 flex items-center gap-1">
                          {WAREHOUSE_CONFIG[order.warehouseStatus]?.label || "Đã nhập kho"} <ChevronDown className="w-3 h-3 text-gray-400" />
                        </span>
                      </div>
                      <button
                        onClick={() => alert(`In phiếu nhập kho ${order.receiptCode || "PCN00004"}`)}
                        className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> In phiếu nhập kho
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600 pt-1">
                      <div className="space-y-1.5">
                        <div className="flex">
                          <span className="w-36 text-gray-400">Mã phiếu nhập kho</span>
                          <span className="text-blue-600 font-medium">{order.receiptCode || "PCN00004"}</span>
                        </div>
                        <div className="flex">
                          <span className="w-36 text-gray-400">Ngày nhập kho</span>
                          <span className="text-gray-700">{order.receivedAt || "23/05/2019 14:34"}</span>
                        </div>
                        <div className="flex">
                          <span className="w-36 text-gray-400">Sản phẩm</span>
                          <span className="text-gray-700 font-medium">
                            {order.items.map(i => `${i.quantity} x ${i.name}`).join(", ")}
                          </span>
                        </div>
                        {order.items.some(i => i.serials?.length > 0) && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {order.items.flatMap(i => i.serials || []).map(sn => (
                              <span key={sn} className="bg-gray-50 text-gray-700 font-mono text-xs px-2 py-0.5 rounded border border-gray-200">
                                {sn}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex">
                          <span className="w-24 text-gray-400">Tổng tiền</span>
                          <span className="text-gray-700 font-medium">{formatPrice(order.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Hoàn trả — Luôn hiển thị khi đã có đợt nhập kho hoặc đã phát sinh hoàn trả */}
              {(order.warehouseStatus === "received" ||
                order.warehouseStatus === "returned_partial" ||
                order.warehouseStatus === "returned_full" ||
                (order.returns && order.returns.length > 0)) && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📦</span>
                      <p className="text-sm font-semibold text-gray-700">Hoàn trả</p>
                    </div>
                    {/* Nếu đã hoàn trả toàn bộ hàng rồi thì ẩn nút hoặc không cần bấm hoàn trả thêm */}
                    {order.warehouseStatus !== "returned_full" && (
                      <button
                        onClick={() => setIsCreatingReturn(true)}
                        className="shrink-0 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap bg-white shadow-sm"
                      >
                        Hoàn trả
                      </button>
                    )}
                  </div>

                  {/* Danh sách các lần hoàn trả như ảnh 2 */}
                  {order.returns && order.returns.length > 0 && (
                    <div className="space-y-3 mt-3">
                      {order.returns.map((ret, rIdx) => (
                        <div key={ret.id || rIdx} className="pt-3 border-t border-gray-100 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                              <span className="text-sm font-semibold text-blue-700">
                                Trả hàng {ret.totalQty} sản phẩm và nhận hoàn tiền {formatPrice(ret.refundAmount)} ▾
                              </span>
                            </div>
                            <button
                              onClick={() => alert(`In phiếu hoàn trả ${ret.id}`)}
                              className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" /> In phiếu hoàn trả NCC
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600 pt-1">
                            <div className="space-y-1.5">
                              <div className="flex">
                                <span className="w-36 text-gray-400">Ngày trả hàng</span>
                                <span className="text-gray-700">{ret.returnedAt}</span>
                              </div>
                              <div className="flex">
                                <span className="w-36 text-gray-400">Tổng giá trị hàng trả</span>
                                <span className="text-gray-700 font-medium">{formatPrice(ret.totalValue)}</span>
                              </div>
                              <div className="flex">
                                <span className="w-36 text-gray-400">Sản phẩm</span>
                                <span className="text-gray-700 font-medium">
                                  {ret.items.map(i => `${i.returnQty} x ${i.name}`).join(", ")}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="w-36 text-gray-400">Lý do hoàn trả</span>
                                <span className="text-gray-700">{ret.reason}</span>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex">
                                <span className="w-36 text-gray-400">Số tiền nhận lại</span>
                                <span className="text-gray-700 font-medium">{formatPrice(ret.refundAmount)}</span>
                              </div>
                              <div className="flex">
                                <span className="w-36 text-gray-400">Hình thức thanh toán</span>
                                <span className="text-gray-700">{ret.paymentMethod || "Chuyển khoản"}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Cột phải: Thông tin đơn nhập */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-700">Thông tin đơn nhập</h2>
              <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${statusCfg.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`}></span>
                {statusCfg.label}
              </span>
            </div>

            <div className="space-y-2.5 text-xs pt-2 border-t border-gray-100">
              {[
                { label: "Chi nhánh",     value: order.branch },
                { label: "Thuế",         value: order.taxPolicy },
                { label: "Ngày hẹn giao", value: order.deliveryDate ? formatDateTime(order.deliveryDate) : "—" },
                { label: "Người tạo",    value: order.createdBy || "admin" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-gray-400">{label}</span>
                  <span className="text-gray-700 font-medium text-right">{value}</span>
                </div>
              ))}

              <div className="pt-2 border-t border-gray-100">
                <div className="flex justify-between">
                  <span className="text-gray-400">Thanh toán</span>
                  <span className={`font-medium ${PAYMENT_CONFIG[order.paymentStatus]?.color}`}>
                    {PAYMENT_CONFIG[order.paymentStatus]?.label}
                  </span>
                </div>
                <div className="flex justify-between mt-1.5">
                  <span className="text-gray-400">Nhập kho</span>
                  <span className={`font-medium ${WAREHOUSE_CONFIG[order.warehouseStatus]?.color}`}>
                    {WAREHOUSE_CONFIG[order.warehouseStatus]?.label}
                  </span>
                </div>
              </div>
            </div>

            {order.note && (
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-1">Ghi chú</p>
                <p className="text-xs text-gray-600">{order.note}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
