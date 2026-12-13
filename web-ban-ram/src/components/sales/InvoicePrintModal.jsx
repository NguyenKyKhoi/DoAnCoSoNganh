import { X, Printer, CheckCircle2 } from "lucide-react";
import { formatPrice } from "../../utils/formatCurrency";

export default function InvoicePrintModal({ order, onClose }) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Top bar (hidden when printing) */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-green-50 border-b border-green-100 print:hidden">
          <div className="flex items-center gap-2 text-green-700 font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Thanh toán thành công!</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt body */}
        <div className="p-6 text-gray-800 space-y-4 max-h-[75vh] overflow-y-auto" id="printable-invoice">
          <div className="text-center border-b border-dashed border-gray-300 pb-4">
            <h2 className="text-lg font-bold tracking-wide uppercase">RAMStore - Chi nhánh Hà Nội</h2>
            <p className="text-xs text-gray-500 mt-0.5">Chuyên linh kiện RAM PC & Laptop chính hãng</p>
            <p className="text-xs text-gray-500">Hotline: 1900 1234</p>
            <div className="mt-3 text-sm font-bold uppercase">HÓA ĐƠN BÁN HÀNG</div>
            <div className="text-xs text-gray-500">Mã đơn: <span className="font-mono font-semibold text-gray-800">{order.code}</span></div>
            <div className="text-xs text-gray-500">Ngày: {order.createdAt}</div>
          </div>

          <div className="text-xs space-y-1 border-b border-dashed border-gray-300 pb-3">
            <div><span className="text-gray-500">Khách hàng:</span> <span className="font-semibold">{order.customerName || "Khách lẻ"}</span></div>
            {order.customerPhone && (
              <div><span className="text-gray-500">Điện thoại:</span> {order.customerPhone}</div>
            )}
            {order.customerAddress && (
              <div><span className="text-gray-500">Địa chỉ:</span> {order.customerAddress}</div>
            )}
            <div><span className="text-gray-500">Thu ngân:</span> {order.createdBy || "admin"}</div>
          </div>

          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="text-left py-1.5 font-semibold">Sản phẩm</th>
                <th className="text-center py-1.5 font-semibold w-10">SL</th>
                <th className="text-right py-1.5 font-semibold w-20">Đơn giá</th>
                <th className="text-right py-1.5 font-semibold w-24">T.Tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(order.items || []).map((it, idx) => (
                <tr key={idx}>
                  <td className="py-2 pr-2">
                    <div className="font-medium text-gray-800">{it.name}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{it.sku}</div>
                  </td>
                  <td className="py-2 text-center font-medium">{it.quantity}</td>
                  <td className="py-2 text-right">{formatPrice(it.price)}</td>
                  <td className="py-2 text-right font-semibold">{formatPrice(it.lineTotal ?? it.price * it.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed border-gray-300 pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-500">Tổng tiền hàng:</span>
              <span>{formatPrice(order.subtotal || order.totalAmount)}</span>
            </div>
            {(order.vatAmount || 0) > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">Thuế VAT:</span>
                <span>{formatPrice(order.vatAmount)}</span>
              </div>
            )}
            {(order.discountAmount || 0) > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Chiết khấu:</span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            {(order.shippingFee || 0) > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">Phí giao hàng:</span>
                <span>{formatPrice(order.shippingFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-gray-200">
              <span>Khách phải trả:</span>
              <span className="text-blue-600">{formatPrice(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Phương thức ({order.paymentMethod || "Tiền mặt"}):</span>
              <span>{formatPrice(order.amountPaid ?? order.totalAmount)}</span>
            </div>
            {(order.changeAmount || 0) > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Tiền thừa trả khách:</span>
                <span>{formatPrice(order.changeAmount)}</span>
              </div>
            )}
          </div>

          <div className="text-center text-[11px] text-gray-400 pt-3 border-t border-dashed border-gray-300">
            Cảm ơn quý khách đã mua hàng tại RAMStore!
          </div>
        </div>

        {/* Footer buttons */}
        <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In hóa đơn
          </button>
        </div>
      </div>
    </div>
  );
}
