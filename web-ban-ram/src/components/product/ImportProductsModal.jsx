import { useState, useRef } from "react";
import { X, Upload, FileSpreadsheet, Download, CheckCircle2, AlertCircle } from "lucide-react";
import * as XLSX from "xlsx";
import { formatPrice } from "../../utils/formatCurrency";

export default function ImportProductsModal({ isOpen, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [parsedProducts, setParsedProducts] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // Dữ liệu mẫu sản phẩm RAM
  const sampleProducts = [
    {
      "Mã SKU": "RAM-TEAM-DDR4-16GB",
      "Barcode": "765443322110",
      "Tên sản phẩm": "RAM TeamGroup T-Force Delta RGB 16GB (2x8GB) DDR4 3200MHz",
      "Nhãn hiệu": "TeamGroup",
      "Loại RAM": "DDR4",
      "Dung lượng": "16GB",
      "Tốc độ Bus": "3200MHz",
      "Danh mục": "PC",
      "Thời gian bảo hành": "36 tháng",
      "Đơn vị tính": "Bộ",
      "Khối lượng (g)": 60,
      "Giá bán lẻ": 990000,
      "Giá niêm yết": 920000,
      "Giá nhập": 750000,
      "Tồn kho ban đầu": 20,
      "Trạng thái": "Đang kinh doanh",
      "Mô tả": "RAM DDR4 tản nhiệt nhôm đèn LED RGB nhiều hiệu ứng",
    },
    {
      "Mã SKU": "RAM-SAMSUNG-DDR5-16GB-LAPTOP",
      "Barcode": "880987654321",
      "Tên sản phẩm": "RAM Laptop Samsung 16GB DDR5 5600MHz SODIMM",
      "Nhãn hiệu": "Samsung",
      "Loại RAM": "DDR5",
      "Dung lượng": "16GB",
      "Tốc độ Bus": "5600MHz",
      "Danh mục": "Laptop",
      "Thời gian bảo hành": "36 tháng",
      "Đơn vị tính": "Cái",
      "Khối lượng (g)": 20,
      "Giá bán lẻ": 1390000,
      "Giá niêm yết": 1300000,
      "Giá nhập": 1050000,
      "Tồn kho ban đầu": 15,
      "Trạng thái": "Đang kinh doanh",
      "Mô tả": "RAM Laptop chính hãng Samsung chuẩn DDR5 bus 5600 cực nhanh",
    },
    {
      "Mã SKU": "RAM-KINGSTON-FURY-32GB-DDR5",
      "Barcode": "740617329988",
      "Tên sản phẩm": "RAM Kingston Fury Renegade RGB 32GB (2x16GB) DDR5 6400MHz",
      "Nhãn hiệu": "Kingston",
      "Loại RAM": "DDR5",
      "Dung lượng": "32GB",
      "Tốc độ Bus": "6400MHz",
      "Danh mục": "PC",
      "Thời gian bảo hành": "36 tháng",
      "Đơn vị tính": "Bộ",
      "Khối lượng (g)": 95,
      "Giá bán lẻ": 3990000,
      "Giá niêm yết": 3800000,
      "Giá nhập": 3200000,
      "Tồn kho ban đầu": 10,
      "Trạng thái": "Đang kinh doanh",
      "Mô tả": "Dòng RAM siêu cao cấp dành cho game thủ và đồ hoạ nặng",
    },
  ];

  // Xử lý dữ liệu đọc từ Excel thành danh sách Object sản phẩm
  const processRawRows = (rows) => {
    const now = new Date();
    const dateStr = `${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${now.getFullYear()} ${now
      .getHours()
      .toString()
      .padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

    return rows.map((row, idx) => {
      const sku = String(
        row["Mã SKU"] || row["SKU"] || row["Ma SKU"] || `RAM-IMP-${Date.now()}-${idx + 1}`
      ).trim();
      const barcode = String(row["Barcode"] || row["Mã vạch"] || row["Ma vach"] || "").trim();
      const name = String(
        row["Tên sản phẩm"] || row["Tên"] || row["Sản phẩm"] || row["Ten san pham"] || "RAM Nhập khẩu"
      ).trim();
      const brand = String(
        row["Nhãn hiệu"] || row["Thương hiệu"] || row["Hang"] || "Kingston"
      ).trim();
      const type = String(
        row["Loại RAM"] || row["Loại"] || row["Loai RAM"] || (name.includes("DDR5") ? "DDR5" : "DDR4")
      ).trim();
      let capacity = String(row["Dung lượng"] || row["Dung luong"] || "").trim();
      if (!capacity) {
        const m = name.match(/(\d+\s*GB|\d+\s*TB)/i);
        if (m) capacity = m[1].replace(/\s+/g, "").toUpperCase();
      }
      if (!capacity) capacity = "16GB";

      let bus = String(row["Tốc độ Bus"] || row["Bus"] || "").trim();
      if (!bus) {
        const m = name.match(/(\d{4,5}\s*MHz)/i);
        if (m) bus = m[1].replace(/\s+/g, "").toUpperCase();
      }
      if (!bus) bus = "3200MHz";

      const category = String(row["Danh mục"] || row["Danh muc"] || (name.toLowerCase().includes("laptop") ? "Laptop" : "PC")).trim();
      const warranty = String(
        row["Thời gian bảo hành"] || row["Bảo hành"] || row["Thoi gian bao hanh"] || row["Bao hanh"] || "36 tháng"
      ).trim();
      const unit = String(row["Đơn vị tính"] || row["Đơn vị"] || row["Don vi tinh"] || "Cái").trim();
      const weight = Number(row["Khối lượng (g)"] || row["Khối lượng"] || row["Khoi luong"] || 50);

      const salePrice = Number(row["Giá bán lẻ (VNĐ)"] || row["Giá bán lẻ"] || row["Giá bán"] || row["Gia ban"] || 0);
      const wholesalePrice = Number(row["Giá niêm yết (VNĐ)"] || row["Giá niêm yết"] || row["Gia niem yet"] || row["Giá bán buôn"] || row["Gia buon"] || salePrice);
      const importPrice = Number(row["Giá nhập (VNĐ)"] || row["Giá nhập"] || row["Gia nhap"] || 0);
      const costPrice = Number(row["Giá vốn (VNĐ)"] || row["Giá vốn"] || row["Gia von"] || importPrice);
      const stockQty = Number(row["Tồn kho"] || row["Tồn kho ban đầu"] || row["Ton kho"] || row["Số lượng"] || 0);

      const statusText = String(row["Trạng thái"] || row["Trang thai"] || "Đang kinh doanh").toLowerCase();
      let status = "active";
      if (statusText.includes("ngừng") || statusText.includes("inactive")) {
        status = "inactive";
      } else if (statusText.includes("nháp") || statusText.includes("draft")) {
        status = "draft";
      }

      const description = String(row["Mô tả"] || row["Mo ta"] || "");

      const prodId = `SP_IMP_${Date.now()}_${idx}`;
      const kitMatch = name.match(/\((\d+x\d+GB)\)/i);
      const kit = kitMatch ? ` (${kitMatch[1]})` : "";
      const variantName = `${capacity}${kit} ${bus}`.trim();

      return {
        id: prodId,
        sku,
        barcode,
        name,
        brand,
        type,
        capacity,
        bus,
        category,
        warranty: warranty || "36 tháng",
        unit,
        weight,
        salePrice,
        wholesalePrice,
        importPrice,
        costPrice,
        taxable: true,
        allowSell: true,
        status,
        hasVariants: true,
        hasMultiUnit: false,
        stockQty,
        tags: [type, brand, category].filter(Boolean),
        description,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60",
        createdAt: dateStr,
        createdBy: "admin (Excel)",
        linkedPurchaseOrders: [],
        variants: [
          {
            id: `VAR-${prodId}-1`,
            productId: prodId,
            variantName,
            name: `${name} - ${variantName}`,
            sku,
            barcode: barcode || sku,
            capacity,
            bus,
            unit,
            weight,
            salePrice,
            wholesalePrice,
            importPrice,
            costPrice,
            stockQty,
            availableQty: stockQty,
            shippingQty: 0,
            inTxQty: 0,
            minStock: 2,
            maxStock: 50,
            storageLocation: "Kệ mặc định",
            image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60",
          },
        ],
      };
    });
  };

  // Tải file Excel mẫu
  const handleDownloadTemplate = () => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(sampleProducts);
      worksheet["!cols"] = [
        { wch: 22 }, // Mã SKU
        { wch: 16 }, // Barcode
        { wch: 45 }, // Tên sản phẩm
        { wch: 14 }, // Nhãn hiệu
        { wch: 12 }, // Loại RAM
        { wch: 12 }, // Dung lượng
        { wch: 14 }, // Tốc độ Bus
        { wch: 12 }, // Danh mục
        { wch: 18 }, // Thời gian bảo hành
        { wch: 12 }, // Đơn vị tính
        { wch: 14 }, // Khối lượng (g)
        { wch: 14 }, // Giá bán lẻ
        { wch: 14 }, // Giá niêm yết
        { wch: 14 }, // Giá nhập
        { wch: 14 }, // Giá vốn
        { wch: 16 }, // Tồn kho ban đầu
        { wch: 16 }, // Trạng thái
        { wch: 40 }, // Mô tả
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "SanPham");
      XLSX.writeFile(workbook, "mau_danh_sach_san_pham.xlsx");
    } catch (err) {
      console.error("Lỗi xuất file mẫu:", err);
      setErrorMsg("Không thể tạo file Excel mẫu. Vui lòng thử lại!");
    }
  };

  // Đọc file Excel người dùng chọn
  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setErrorMsg("");

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawData = XLSX.utils.sheet_to_json(worksheet);

      if (!rawData || rawData.length === 0) {
        setErrorMsg("File Excel này không có dòng dữ liệu nào!");
        setParsedProducts([]);
        return;
      }

      const productsList = processRawRows(rawData);
      setParsedProducts(productsList);
    } catch (err) {
      console.error("Lỗi phân tích file Excel:", err);
      setErrorMsg("Không thể đọc file! Vui lòng kiểm tra lại file định dạng .xlsx, .xls hoặc .csv");
    }
  };

  const handleConfirmImport = () => {
    if (parsedProducts.length === 0) {
      setErrorMsg("Vui lòng chọn file Excel có sản phẩm trước khi nhập!");
      return;
    }
    onImport(parsedProducts);
    handleClose();
  };

  const handleClose = () => {
    setFile(null);
    setParsedProducts([]);
    setErrorMsg("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-800">Nhập danh sách sản phẩm từ Excel</h2>
              <p className="text-xs text-gray-500">Hỗ trợ Microsoft Excel (.xlsx, .xls) hoặc file CSV</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-sm">
          {/* Bước 1: Tải mẫu */}
          <div className="flex items-start justify-between bg-blue-50/70 border border-blue-100 rounded-lg p-3.5">
            <div>
              <p className="font-semibold text-blue-900 text-xs flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
                Bước 1: Tải file Excel mẫu (.xlsx)
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                Tải file mẫu để xem đúng tên các cột (Mã SKU, Tên sản phẩm, Giá bán, Giá nhập, Tồn kho...).
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 text-xs text-blue-700 hover:text-blue-800 bg-white border border-blue-300 hover:border-blue-500 font-medium px-3.5 py-1.5 rounded-md shadow-xs transition cursor-pointer shrink-0 ml-3"
            >
              <Download className="w-3.5 h-3.5" />
              Tải file mẫu (.xlsx)
            </button>
          </div>

          {/* Bước 2: Chọn file */}
          <div>
            <div className="mb-1.5">
              <label className="block text-xs font-semibold text-gray-700">
                Bước 2: Chọn file Excel từ máy tính của bạn
              </label>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
                file
                  ? "border-blue-500 bg-blue-50/30"
                  : "border-gray-300 hover:border-blue-500 hover:bg-blue-50/10"
              }`}
            >
              {file ? (
                <div className="flex flex-col items-center">
                  <CheckCircle2 className="w-10 h-10 text-blue-600 mb-2" />
                  <p className="text-xs font-semibold text-gray-800">{file.name}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {(file.size / 1024).toFixed(1)} KB — Bấm vào để chọn lại file khác
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-2">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-gray-700">
                    Kéo thả file Excel vào đây hoặc <span className="text-blue-700 font-semibold underline">bấm để chọn file</span>
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">Định dạng hỗ trợ: Microsoft Excel (.xlsx, .xls) hoặc .csv</p>
                </div>
              )}
            </div>
          </div>

          {/* Preview danh sách sản phẩm đọc được */}
          {parsedProducts.length > 0 && (
            <div className="border border-blue-200 bg-blue-50/40 rounded-lg p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-blue-800 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
                <span>Đã đọc thành công {parsedProducts.length} sản phẩm từ file Excel:</span>
              </div>
              <div className="divide-y divide-blue-100 text-xs max-h-40 overflow-y-auto">
                {parsedProducts.map((p) => (
                  <div key={p.sku} className="py-2 flex items-center justify-between text-gray-700 gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-blue-700">{p.sku}</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded font-medium">
                          BH: {p.warranty || "36 tháng"}
                        </span>
                      </div>
                      <span className="text-gray-600 truncate block text-[11px]">{p.name}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-gray-500 text-[11px] block">SL: {p.stockQty} {p.unit}</span>
                      <span className="font-medium text-gray-800">{formatPrice(p.salePrice)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition cursor-pointer"
          >
            Huỷ bỏ
          </button>
          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={parsedProducts.length === 0}
            className={`px-5 py-2 text-xs font-semibold rounded-lg transition shadow-xs cursor-pointer ${
              parsedProducts.length > 0
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Tiến hành nhập ({parsedProducts.length} sản phẩm)
          </button>
        </div>
      </div>
    </div>
  );
}
