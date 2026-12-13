import { useState, useRef } from "react";
import { X, Upload, FileSpreadsheet, Download, CheckCircle2, AlertCircle } from "lucide-react";
import * as XLSX from "xlsx";
import { formatPrice } from "../../utils/formatCurrency";

export default function ImportPurchaseOrdersModal({ isOpen, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [parsedOrders, setParsedOrders] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // Dữ liệu mẫu chuẩn bị sẵn
  const defaultSampleRows = [
    {
      "Mã đơn": "PON00004",
      "Tên nhà cung cấp": "Lê Văn Hà",
      "Số điện thoại": "0912 345 678",
      "Chi nhánh": "Chi nhánh Hà Nội",
      "Mã SKU": "RAM-KINGSTON-DDR4-8GB",
      "Tên sản phẩm": "RAM Kingston Fury Beast 8GB DDR4 3200MHz",
      "Số lượng": 20,
      "Đơn giá nhập": 420000,
      "Ngày hẹn giao": "25/11/2026 15:30",
      "Ghi chú": "Đơn nhập từ Excel - Đợt 1",
    },
    {
      "Mã đơn": "PON00005",
      "Tên nhà cung cấp": "Synnex FPT",
      "Số điện thoại": "028 3812 1000",
      "Chi nhánh": "Chi nhánh Hà Nội",
      "Mã SKU": "RAM-CRUCIAL-DDR5-16GB",
      "Tên sản phẩm": "RAM Laptop Crucial 16GB DDR5 4800MHz SODIMM",
      "Số lượng": 10,
      "Đơn giá nhập": 950000,
      "Ngày hẹn giao": "28/11/2026 10:00",
      "Ghi chú": "Nhập bổ sung RAM DDR5",
    },
    {
      "Mã đơn": "PON00006",
      "Tên nhà cung cấp": "Viễn Sơn Technology",
      "Số điện thoại": "024 3927 5555",
      "Chi nhánh": "Chi nhánh Hà Nội",
      "Mã SKU": "RAM-GSKILL-DDR5-32GB",
      "Tên sản phẩm": "RAM G.Skill Trident Z5 RGB 32GB DDR5 6000MHz",
      "Số lượng": 5,
      "Đơn giá nhập": 2800000,
      "Ngày hẹn giao": "30/11/2026 09:00",
      "Ghi chú": "Đơn nhập RAM DDR5 cao cấp",
    },
  ];

  // Hàm chuyển đổi raw rows thành danh sách đơn nhập hàng
  const processRawRows = (rows) => {
    const ordersMap = {};

    rows.forEach((row, idx) => {
      // Nhận diện linh hoạt các tên cột tiếng Việt có dấu hoặc không dấu
      const code = String(
        row["Mã đơn"] || row["Mã đơn hàng"] || row["Ma don"] || `PON000${idx + 4}`
      ).trim();
      const supplierName =
        row["Tên nhà cung cấp"] ||
        row["Nhà cung cấp"] ||
        row["Nha cung cap"] ||
        "Nhà cung cấp đối tác";
      const phone =
        row["Số điện thoại"] ||
        row["SĐT"] ||
        row["SDT"] ||
        row["Điện thoại"] ||
        "0912 345 678";
      const branch = "Chi nhánh Hà Nội";
      const area = "Hà Nội";
      const sku = row["Mã SKU"] || row["SKU"] || `RAM-SKU-${idx + 1}`;
      const name =
        row["Tên sản phẩm"] || row["Sản phẩm"] || row["San pham"] || "RAM Kingston 8GB";
      const quantity = Number(row["Số lượng"] || row["So luong"] || 1);
      const importPrice = Number(
        row["Đơn giá nhập"] || row["Đơn giá"] || row["Don gia"] || row["Giá nhập"] || 500000
      );
      const deliveryDate =
        row["Ngày hẹn giao"] || row["Ngay hen giao"] || "25/11/2026 15:30";
      const note = row["Ghi chú"] || row["Ghi chu"] || "Nhập từ file Excel";

      if (!ordersMap[code]) {
        ordersMap[code] = {
          id: code,
          code: code,
          supplierId: "NCC_EXCEL",
          supplierName: supplierName,
          supplierPhone: phone,
          supplierArea: area,
          branch: branch,
          pricePolicy: "Giá nhập",
          taxPolicy: "Giá chưa bao gồm thuế",
          reference: `HD-${code}`,
          deliveryDate: deliveryDate,
          note: note,
          tags: "Excel, Import",
          status: "ordered",
          paymentStatus: "unpaid",
          warehouseStatus: "pending",
          items: [],
          totalAmount: 0,
          createdAt: "21/11/2026 13:50",
          createdBy: "admin",
        };
      }

      ordersMap[code].items.push({
        productId: idx + 10,
        sku: sku,
        name: name,
        type: sku.includes("DDR5") ? "DDR5" : "DDR4",
        importPrice: importPrice,
        quantity: quantity,
        discount: 0,
        tax: 0,
        serials: [],
      });
      ordersMap[code].totalAmount += quantity * importPrice;
    });

    return Object.values(ordersMap);
  };

  // Tạo và tải về file Excel thật (.xlsx) cho người dùng
  const handleDownloadTemplate = () => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(defaultSampleRows);

      // Căn chỉnh độ rộng cột Excel
      worksheet["!cols"] = [
        { wch: 14 }, // Mã đơn
        { wch: 24 }, // Tên nhà cung cấp
        { wch: 16 }, // Số điện thoại
        { wch: 20 }, // Chi nhánh
        { wch: 25 }, // Mã SKU
        { wch: 45 }, // Tên sản phẩm
        { wch: 12 }, // Số lượng
        { wch: 15 }, // Đơn giá nhập
        { wch: 20 }, // Ngày hẹn giao
        { wch: 30 }, // Ghi chú
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "DonNhapHang");

      // Xuất file .xlsx chuẩn
      XLSX.writeFile(workbook, "mau_don_nhap_hang.xlsx");
    } catch (err) {
      console.error("Lỗi khi tải file Excel mẫu:", err);
      setErrorMsg("Không thể tải file mẫu. Vui lòng thử lại!");
    }
  };

  // Đọc file Excel thật (.xlsx / .xls / .csv) bằng SheetJS
  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setErrorMsg("");

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      // Đọc toàn bộ workbook từ file Excel thật
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // Đọc sheet thành JSON
      const rawData = XLSX.utils.sheet_to_json(worksheet);

      if (!rawData || rawData.length === 0) {
        setErrorMsg("File Excel này không có dòng dữ liệu nào!");
        setParsedOrders([]);
        return;
      }

      const parsedList = processRawRows(rawData);
      setParsedOrders(parsedList);
    } catch (err) {
      console.error("Lỗi phân tích file Excel:", err);
      setErrorMsg("Không thể đọc file Excel này! Vui lòng chọn file đúng định dạng .xlsx hoặc .xls");
    }
  };

  // Xác nhận nhập dữ liệu vào State React
  const handleConfirmImport = () => {
    if (parsedOrders.length === 0) {
      setErrorMsg("Vui lòng chọn file Excel có dữ liệu trước khi nhập!");
      return;
    }
    onImport(parsedOrders);
    handleClose();
  };

  const handleClose = () => {
    setFile(null);
    setParsedOrders([]);
    setErrorMsg("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-800">Nhập danh sách đơn từ Excel</h2>
              <p className="text-xs text-gray-500">Hỗ trợ file Microsoft Excel (.xlsx, .xls) hoặc .csv</p>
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
          {/* Bước 1: Tải file mẫu Excel */}
          <div className="flex items-start justify-between bg-emerald-50/70 border border-emerald-100 rounded-lg p-3.5">
            <div>
              <p className="font-semibold text-emerald-900 text-xs flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                Bước 1: Tải file Excel mẫu (.xlsx)
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                Bạn có thể tải file Excel mẫu về máy, mở chỉnh sửa bằng Microsoft Excel rồi nạp lại.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-800 bg-white border border-emerald-300 hover:border-emerald-500 font-medium px-3.5 py-1.5 rounded-md shadow-xs transition cursor-pointer shrink-0 ml-3"
            >
              <Download className="w-3.5 h-3.5" />
              Tải file Excel mẫu (.xlsx)
            </button>
          </div>

          {/* Bước 2: Chọn file Excel từ máy tính */}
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
                  ? "border-emerald-500 bg-emerald-50/30"
                  : "border-gray-300 hover:border-emerald-500 hover:bg-emerald-50/10"
              }`}
            >
              {file ? (
                <div className="flex flex-col items-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mb-2" />
                  <p className="text-xs font-semibold text-gray-800">{file.name}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {(file.size / 1024).toFixed(1)} KB — Bấm vào để chọn lại file khác
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-gray-700">
                    Kéo thả file Excel vào đây hoặc <span className="text-emerald-700 font-semibold underline">bấm để chọn file .xlsx</span>
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">Định dạng hỗ trợ: Microsoft Excel (.xlsx, .xls)</p>
                </div>
              )}
            </div>
          </div>

          {/* Xem trước các đơn nhận diện được từ Excel */}
          {parsedOrders.length > 0 && (
            <div className="border border-emerald-200 bg-emerald-50/40 rounded-lg p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Đã đọc thành công {parsedOrders.length} đơn nhập hàng từ file Excel:</span>
              </div>
              <div className="divide-y divide-emerald-100 text-xs max-h-36 overflow-y-auto">
                {parsedOrders.map((o) => (
                  <div key={o.code} className="py-1.5 flex items-center justify-between text-gray-700">
                    <span className="font-semibold text-emerald-700">{o.code}</span>
                    <span className="text-gray-600">{o.supplierName}</span>
                    <span className="text-gray-500">{o.items.length} sản phẩm</span>
                    <span className="font-medium text-gray-800">{formatPrice(o.totalAmount)}</span>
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
            disabled={parsedOrders.length === 0}
            className={`px-5 py-2 text-xs font-semibold rounded-lg transition shadow-xs cursor-pointer ${
              parsedOrders.length > 0
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Tiến hành nhập ({parsedOrders.length} đơn)
          </button>
        </div>
      </div>
    </div>
  );
}
