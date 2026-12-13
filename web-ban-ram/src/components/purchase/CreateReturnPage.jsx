import { useState } from "react";
import { HelpCircle, Printer, PlusCircle, CheckCircle2 } from "lucide-react";
import { formatPrice, formatDateTime } from "../../utils/formatCurrency";

export default function CreateReturnPage({ order, onBack, onSubmitReturn }) {
  // Khởi tạo số lượng trả (trừ đi số lượng đã hoàn trả trước đó nếu có)
  const [returnItems, setReturnItems] = useState(
    order.items.map((item, idx) => {
      const alreadyReturnedQty = (order.returns || []).reduce((sum, ret) => {
        const matchingItem = (ret.items || []).find((ri) => ri.sku === item.sku || ri.name === item.name);
        return sum + (matchingItem ? Number(matchingItem.returnQty) : 0);
      }, 0);
      const remainingQty = Math.max(0, item.quantity - alreadyReturnedQty);
      return {
        ...item,
        maxReturnQty: remainingQty,
        returnQty: remainingQty, // Mặc định chọn hết số lượng còn lại để người dùng có thể hoàn trả toàn bộ ngay
      };
    })
  );

  const [returnCode] = useState(() => order.pendingReturn?.id || `THN${String(Date.now()).slice(-5)}`);
  const [reason, setReason] = useState(() => order.pendingReturn?.reason || "hàng hỏng");
  const [paymentMethod, setPaymentMethod] = useState(() => order.pendingReturn?.paymentMethod || "Chuyển khoản");
  const [hasTransferred, setHasTransferred] = useState(() => Boolean(order.pendingReturn?.hasTransferred));

  const totalReturnQty = returnItems.reduce((s, i) => s + (Number(i.returnQty) || 0), 0);
  const totalReturnValue = returnItems.reduce(
    (s, i) => s + i.importPrice * (Number(i.returnQty) || 0),
    0
  );

  const [customRefund, setCustomRefund] = useState("");
  const refundAmount = customRefund === "" ? totalReturnValue : Number(customRefund);

  const handleQtyChange = (idx, val) => {
    const max = returnItems[idx]?.maxReturnQty ?? order.items[idx].quantity;
    const qty = Math.max(0, Math.min(max, Number(val) || 0));
    setReturnItems((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], returnQty: qty };
      return updated;
    });
  };

  const handleSubmit = (submitMode = "complete") => {
    if (totalReturnQty === 0) {
      alert("Vui lòng nhập số lượng hoàn trả ít nhất 1 sản phẩm!");
      return;
    }
    if (!reason.trim()) {
      alert("Vui lòng nhập lý do hoàn trả!");
      return;
    }

    const returnRecord = {
      id: returnCode,
      returnedAt: formatDateTime(new Date()),
      items: returnItems.filter((i) => i.returnQty > 0),
      totalQty: totalReturnQty,
      totalValue: totalReturnValue,
      refundAmount: refundAmount,
      paymentMethod,
      hasTransferred,
      transferredAt: hasTransferred ? formatDateTime(new Date()) : null,
      returnStatus: submitMode === "returning" ? "returning" : "completed",
      reason: reason.trim(),
    };

    onSubmitReturn(returnRecord, submitMode);
  };

  const handlePrintReturnCode = () => {
    const activeItems = returnItems.filter((i) => Number(i.returnQty) > 0);
    const printWin = window.open("", "_blank", "width=760,height=640");
    if (!printWin) {
      alert("Trình duyệt đang chặn cửa sổ in. Vui lòng cho phép popup để in mã đơn hoàn trả.");
      return;
    }

    const rowsHtml = activeItems
      .map(
        (it) => `
          <tr>
            <td style="padding:8px;border:1px solid #e5e7eb;font-family:monospace;">${it.sku || ""}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;">${it.name || ""}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;text-align:center;">${it.returnQty}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">${formatPrice(it.importPrice)}</td>
            <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">${formatPrice(it.importPrice * (it.returnQty || 0))}</td>
          </tr>`
      )
      .join("");

    printWin.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Phiếu hoàn trả ${returnCode}</title>
        </head>
        <body style="font-family:Arial,sans-serif;padding:24px;color:#111827;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111827;padding-bottom:12px;margin-bottom:16px;">
            <div>
              <h2 style="margin:0 0 4px 0;">PHIẾU HOÀN TRẢ NHÀ CUNG CẤP</h2>
              <div style="font-size:13px;color:#4b5563;">Đơn nhập gốc: <strong>${order.code}</strong></div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;color:#6b7280;">Mã đơn hoàn trả</div>
              <div style="font-size:20px;font-weight:700;font-family:monospace;color:#1d4ed8;">${returnCode}</div>
            </div>
          </div>
          <div style="font-size:13px;line-height:1.7;margin-bottom:16px;">
            <div><strong>Nhà cung cấp:</strong> ${order.supplierName || ""}</div>
            <div><strong>Chi nhánh hoàn trả:</strong> ${order.branch || "Chi nhánh Hà Nội"}</div>
            <div><strong>Lý do hoàn trả:</strong> ${reason || "Không có"}</div>
            <div><strong>Hình thức hoàn tiền:</strong> ${paymentMethod} — <strong>${hasTransferred ? "NCC đã hoàn tiền" : "Chưa hoàn tiền"}</strong></div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
            <thead>
              <tr style="background:#f9fafb;">
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">SKU</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Sản phẩm</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:center;">SL trả</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">Đơn giá</th>
                <th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">Thành tiền</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div style="text-align:right;font-size:14px;">
            <div>Tổng số lượng trả: <strong>${totalReturnQty}</strong></div>
            <div style="margin-top:4px;">Số tiền hoàn lại: <strong style="color:#1d4ed8;">${formatPrice(refundAmount)}</strong></div>
          </div>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header bar */}
      <div className="bg-white px-8 py-5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex flex-col">
          <button
            onClick={onBack}
            className="text-blue-600 hover:underline text-xs cursor-pointer w-fit mb-1 font-medium"
          >
            ← Đơn nhập hàng {order.code}
          </button>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">
            Tạo hoàn trả cho đơn nhập {order.code}
          </h1>
          {order.status === "returning" && (
            <div className="mt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Đang hoàn trả
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handlePrintReturnCode}
            className="border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-gray-500" />
            <span>In mã đơn hoàn trả</span>
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("returning")}
            className="border border-blue-600 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Tạo đơn hoàn trả</span>
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("complete")}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition cursor-pointer shadow-sm"
          >
            Hoàn tất
          </button>
          <button className="text-xs text-gray-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer ml-1">
            <HelpCircle className="w-4 h-4" /> Trợ giúp
          </button>
        </div>
      </div>

      {/* Main content grid */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cột trái (2/3) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Card: Thông tin sản phẩm trả */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-5 py-3.5 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-800">Thông tin sản phẩm trả</h2>
            </div>

            <div className="p-5">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs text-gray-400 font-medium">
                    <th className="text-left py-2 pr-4">Mã SKU</th>
                    <th className="text-left py-2 pr-4">Tên sản phẩm</th>
                    <th className="text-right py-2 pr-4">Giá hàng trả</th>
                    <th className="text-center py-2 pr-4">Số lượng</th>
                    <th className="text-right py-2">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {returnItems.map((item, idx) => (
                    <tr key={item.sku || idx} className="align-middle">
                      <td className="py-3 pr-4 text-xs font-mono text-blue-600">{item.sku}</td>
                      <td className="py-3 pr-4">
                        <span className="text-sm font-medium text-gray-800">{item.name}</span>
                      </td>
                      <td className="py-3 pr-4 text-right text-xs text-gray-700 font-medium">
                        {formatPrice(item.importPrice)}
                      </td>
                      <td className="py-3 pr-4 text-center">
                        <div className="inline-flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max={item.maxReturnQty ?? item.quantity}
                            value={item.returnQty}
                            onChange={(e) => handleQtyChange(idx, e.target.value)}
                            className="w-16 border border-gray-300 rounded px-2 py-1 text-sm text-center font-medium text-gray-800 focus:outline-none focus:border-blue-500"
                          />
                          <span className="text-xs text-gray-400">/ {item.maxReturnQty ?? item.quantity}</span>
                        </div>
                      </td>
                      <td className="py-3 text-right text-sm font-semibold text-gray-800">
                        {formatPrice(item.importPrice * (item.returnQty || 0))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Tóm tắt chi phí hoàn trả */}
              <div className="pt-4 mt-2 border-t border-gray-100 flex justify-end">
                <div className="w-72 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Số lượng hàng trả</span>
                    <span className="font-semibold text-gray-800 text-sm">{totalReturnQty}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Giá trị hàng trả</span>
                    <span className="font-medium text-gray-800">{formatPrice(totalReturnValue)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Chi phí</span>
                    <span>0</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>VAT</span>
                    <span>0</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Chiết khấu</span>
                    <span>0</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-gray-200 text-blue-700">
                    <span>Tổng giá trị hàng trả</span>
                    <span>{formatPrice(totalReturnValue)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Nhận tiền hoàn lại từ nhà cung cấp */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
                <span>💳</span> Nhận tiền hoàn lại từ nhà cung cấp
              </h3>
              <button
                type="button"
                onClick={() => setHasTransferred((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  hasTransferred
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${hasTransferred ? "text-emerald-600" : "text-gray-400"}`} />
                <span>NCC đã hoàn tiền</span>
              </button>
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1.5 font-medium">
                Nhập số tiền nhận lại
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-500">
                  <span className="text-xs text-gray-400 mr-2 font-semibold">đ</span>
                  <input
                    type="number"
                    value={customRefund === "" ? totalReturnValue : customRefund}
                    onChange={(e) => setCustomRefund(e.target.value)}
                    className="w-full text-sm font-semibold text-gray-800 outline-none"
                  />
                </div>

                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="Chuyển khoản">Chuyển khoản</option>
                  <option value="Tiền mặt">Tiền mặt</option>
                  <option value="Ghi nhận công nợ">Ghi nhận công nợ</option>
                </select>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Số tiền có thể nhận lại:{" "}
                <strong className="text-gray-700 font-semibold">{formatPrice(totalReturnValue)}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Cột phải (1/3) */}
        <div className="space-y-4">
          {/* Card Nhà cung cấp */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-1">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Nhà cung cấp</p>
            <p className="text-sm font-semibold text-blue-600">{order.supplierName}</p>
          </div>

          {/* Card Chi nhánh hoàn trả */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-1">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Chi nhánh hoàn trả</p>
            <p className="text-sm text-gray-700 font-medium">{order.branch || "Chi nhánh Hà Nội"}</p>
          </div>

          {/* Card Lý do hoàn trả */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Lý do hoàn trả</p>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do hoàn trả..."
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
