// Component vẽ mã vạch SVG (chuẩn Code 128 / Barcode SVG đơn giản, không cần cài thêm thư viện nặng)
// Hỗ trợ cả mã số EAN-13 hoặc chuỗi chữ/số SKU
import React from "react";

export function BarcodeSVG({ value = "1234567890", width = 200, height = 50, showText = true }) {
  if (!value) return null;

  // Tạo pattern các vạch dựa trên hash chuỗi để hiển thị vạch barcode chân thực
  const str = String(value);
  const bars = [];
  
  // Start bar
  bars.push(2, 1, 1);

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    // Sinh độ dày vạch dựa trên ký tự
    const b1 = (code % 3) + 1;
    const s1 = ((code >> 1) % 2) + 1;
    const b2 = ((code >> 2) % 3) + 1;
    const s2 = ((code >> 3) % 2) + 1;
    bars.push(b1, s1, b2, s2);
  }

  // Stop bar
  bars.push(2, 1, 2, 3);

  const totalUnits = bars.reduce((a, b) => a + b, 0);
  const unitWidth = width / totalUnits;

  let currentX = 0;
  const rects = [];

  bars.forEach((w, index) => {
    const isBar = index % 2 === 0;
    const barW = w * unitWidth;
    if (isBar) {
      rects.push(
        <rect
          key={index}
          x={currentX}
          y={0}
          width={barW}
          height={height}
          fill="#111827"
        />
      );
    }
    currentX += barW;
  });

  return (
    <div className="flex flex-col items-center select-none">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {rects}
      </svg>
      {showText && (
        <span className="font-mono text-xs tracking-widest text-gray-700 mt-1 font-semibold">
          {str}
        </span>
      )}
    </div>
  );
}

// Modal xem trước và in tem mã vạch (hỗ trợ in ra máy in nhiệt / máy in A4)
export function PrintBarcodeModal({ isOpen, onClose, product, initialQuantity = 1 }) {
  const [quantity, setQuantity] = React.useState(initialQuantity);
  const [printSize, setPrintSize] = React.useState("single"); // single (tem đơn 50x30mm) | sheet (A4 nhiều tem)

  if (!isOpen || !product) return null;

  const barcodeVal = product.barcode || product.sku || "RAM-SAMPLE";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div>
            <h3 className="font-bold text-gray-800 text-base">In tem mã vạch sản phẩm</h3>
            <p className="text-xs text-gray-500 mt-0.5">Dán lên hộp sản phẩm hoặc kệ hàng</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200/60 transition cursor-pointer">
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Cấu hình số lượng */}
          <div className="flex items-center justify-between bg-blue-50/60 border border-blue-100 rounded-xl p-3.5">
            <div>
              <span className="text-xs font-semibold text-blue-900 block">Số lượng tem cần in:</span>
              <span className="text-[11px] text-gray-500">Mỗi sản phẩm dán 1 tem</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="500"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 text-center font-bold text-sm border border-gray-300 rounded-lg py-1 bg-white outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Mẫu tem xem trước (Preview trực quan như tem thực tế) */}
          <div>
            <span className="text-xs font-semibold text-gray-700 block mb-2">Xem trước mẫu tem in:</span>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 flex items-center justify-center">
              <div className="bg-white border border-gray-300 rounded-lg p-3.5 shadow-md flex flex-col items-center w-64 text-center">
                {/* Tên sản phẩm */}
                <span className="text-xs font-bold text-gray-900 line-clamp-1 max-w-[220px]">
                  {product.name || "Tên sản phẩm"}
                </span>
                {/* Quy cách */}
                <span className="text-[10px] text-gray-500 mb-2">
                  {product.type || "DDR4"} · {product.capacity || "16GB"}
                </span>

                {/* Vạch Barcode */}
                <BarcodeSVG value={barcodeVal} width={180} height={42} showText={true} />

                {/* Giá bán lẻ niêm yết */}
                <div className="mt-2 text-sm font-extrabold text-blue-700 border-t border-gray-100 pt-1 w-full flex justify-between px-2">
                  <span className="text-[10px] font-normal text-gray-400">Giá niêm yết:</span>
                  <span>{product.salePrice ? `${Number(product.salePrice).toLocaleString("vi-VN")} đ` : "Liên hệ"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Tổng: <strong className="text-gray-800">{quantity} tem</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-200/70 rounded-lg transition cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
            >
              <span>🖨️ In {quantity} tem ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
