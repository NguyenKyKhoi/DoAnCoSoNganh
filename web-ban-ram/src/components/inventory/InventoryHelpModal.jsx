import { useState } from "react";
import {
  HelpCircle, X, Phone, MessageSquare,
  ChevronDown, ChevronUp, BookOpen, ShieldCheck
} from "lucide-react";

export default function InventoryHelpModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("faq"); // "faq" | "contact"
  const [expandedFaq, setExpandedFaq] = useState(0); // Mặc định mở câu đầu tiên

  if (!isOpen) return null;

  const FAQS = [
    {
      q: "Làm gì khi thấy số lượng hàng tồn kho thực tế khác với trên web?",
      a: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>Khi kiểm đếm phát hiện số lượng thực tế khác với số liệu trên phần mềm, bạn thực hiện quy trình sau:</p>
          <ol className="list-decimal list-inside space-y-1 pl-1">
            <li>Tích chọn ô vuông bên trái các sản phẩm bị chênh lệch số lượng trong bảng <strong>Toàn bộ phiên bản</strong>.</li>
            <li>Bấm nút <strong>"Kiểm hàng"</strong> ở góc trên bên phải thanh tiêu đề.</li>
            <li>Hệ thống sẽ tự động đưa các sản phẩm đó vào trang <strong>Tạo đơn kiểm hàng</strong>.</li>
            <li>Nhập số lượng thực tế vào cột <em>"Sau điều chỉnh"</em> và chọn lý do (ví dụ: Hàng hỏng, Kiểm đếm thực tế...).</li>
            <li>Bấm <strong>"Tạo phiếu kiểm hàng"</strong>. Sau khi rà soát không có sai sót, bấm <strong>"Cân bằng kho"</strong> để hệ thống tự động cập nhật tồn kho mới.</li>
          </ol>
        </div>
      ),
    },
    {
      q: "Nút 'Xem sản phẩm' hoạt động như thế nào?",
      a: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>Nút <strong>"Xem sản phẩm"</strong> giúp bạn xem và chỉnh sửa thông tin của nhiều sản phẩm cùng lúc một cách trực quan:</p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            <li>Tích chọn 1 hoặc nhiều sản phẩm cần kiểm tra trong bảng.</li>
            <li>Bấm nút <strong>"Xem sản phẩm"</strong>.</li>
            <li>Màn hình chi tiết sẽ hiển thị danh sách <em>"SẢN PHẨM ĐÃ CHỌN"</em> ở cột bên trái. Bạn chỉ cần click vào từng sản phẩm để xem và chỉnh sửa giá, mã SKU, vị trí lưu kho ở cột bên phải.</li>
          </ul>
        </div>
      ),
    },
    {
      q: "Làm sao để xóa một phiên bản mà không làm mất sản phẩm cha?",
      a: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>Hệ thống hỗ trợ phân cấp giữa <strong>Dòng sản phẩm cha</strong> và các <strong>Phiên bản con</strong>:</p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            <li>Bấm trực tiếp vào dòng sản phẩm cần chỉnh sửa trong bảng.</li>
            <li>Chọn phiên bản muốn xóa ở cột bên trái.</li>
            <li>Bấm nút <strong>"Xóa phiên bản"</strong> màu cam ở góc dưới bên trái.</li>
            <li>Chỉ phiên bản đó bị xóa khỏi danh sách, còn <strong>sản phẩm cha và các phiên bản còn lại vẫn được lưu trữ an toàn 100% trong kho</strong>.</li>
          </ul>
        </div>
      ),
    },
    {
      q: "Tại sao số lượng tồn kho tự động bị giảm đi?",
      a: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>
            Hệ thống được tích hợp cơ chế <strong>đồng bộ tồn kho thời gian thực</strong>: Mỗi khi có khách hàng đặt mua và hoàn tất thanh toán đơn hàng trên website, số lượng tồn kho (<code>stockQty</code>) của sản phẩm đó sẽ tự động bị trừ đi tương ứng.
          </p>
        </div>
      ),
    },
    {
      q: "Báo cáo tồn kho và Phiếu kiểm hàng xem ở đâu?",
      a: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>Bạn có thể truy cập nhanh vào 2 mục độc lập trên thanh Sidebar bên trái:</p>
          <ul className="list-disc list-inside space-y-1 pl-1">
            <li><strong>Phiếu kiểm hàng:</strong> Theo dõi lịch sử các lần kiểm kê, trạng thái phiếu (Đang kiểm / Đã cân bằng).</li>
            <li><strong>Báo cáo tồn kho:</strong> Thống kê tổng giá trị tồn kho, tỷ lệ hàng sắp hết, hàng tồn nhiều để lên kế hoạch nhập hàng.</li>
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* HEADER MODAL */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-xs">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight">Trung Tâm Trợ Giúp Quản Lý Kho</h2>
              <p className="text-xs text-blue-100 mt-0.5">
                Cẩm nang hướng dẫn & Kênh liên hệ trực tiếp với Quản trị viên
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TABS CHỌN: HƯỚNG DẪN THAO TÁC VS LIÊN HỆ ADMIN */}
        <div className="flex border-b border-gray-200 bg-gray-50/70 px-6 pt-2">
          <button
            onClick={() => setActiveTab("faq")}
            className={`flex items-center gap-2 pb-3 px-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              activeTab === "faq"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Hướng dẫn thao tác (FAQ)</span>
          </button>
          <button
            onClick={() => setActiveTab("contact")}
            className={`flex items-center gap-2 pb-3 px-2 text-xs font-semibold border-b-2 transition cursor-pointer ml-4 ${
              activeTab === "contact"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Liên hệ Quản trị viên</span>
          </button>
        </div>

        {/* NỘI DUNG TỪNG TAB */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === "faq" ? (
            /* TAB 1: CÂU HỎI THƯỜNG GẶP */
            <div className="space-y-3">
              <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-blue-800">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Dưới đây là các câu hỏi thường gặp nhất khi thao tác trong kho hàng. Nếu vẫn chưa giải quyết được, bạn có thể chuyển sang tab <strong>"Liên hệ Quản trị viên"</strong> để được hỗ trợ trực tiếp.
                </span>
              </div>

              <div className="space-y-2">
                {FAQS.map((faq, idx) => {
                  const isOpen = expandedFaq === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-xl overflow-hidden transition"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedFaq(isOpen ? null : idx)}
                        className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 text-left flex items-center justify-between text-xs font-semibold text-gray-800 cursor-pointer"
                      >
                        <span className="flex-1 pr-2">{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-blue-600 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-4 py-3 bg-white border-t border-gray-100">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* TAB 2: LIÊN HỆ TRỰC TIẾP QUẢN TRỊ VIÊN */
            <div className="space-y-4">
              {/* Card thông tin Admin */}
              <div className="bg-gradient-to-br from-slate-50 to-blue-50/50 border border-blue-100 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
                    AD
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 text-base">Quản Trị Viên Hệ Thống (Admin)</h3>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-blue-100/80 text-xs text-gray-600 leading-relaxed">
                  Nếu bạn gặp khó khăn khi thao tác kiểm kho, cân bằng số lượng hoặc cần hỗ trợ kỹ thuật, vui lòng liên hệ trực tiếp với Quản trị viên qua các kênh bên dưới:
                </div>
              </div>

              {/* Danh sách các kênh liên hệ trực tiếp */}
              <div className="grid grid-cols-1 gap-3">
                {/* Chat Zalo Admin */}
                <a
                  href="https://zalo.me"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center p-4 bg-blue-50/60 hover:bg-blue-50 border border-blue-200 rounded-xl transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900 group-hover:text-blue-700 transition">
                        Chat Zalo Quản trị viên
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Nhắn tin trao đổi, gửi hình ảnh sự cố và nhận phản hồi tức thì
                      </div>
                    </div>
                  </div>
                </a>

                {/* Hotline hỗ trợ */}
                <a
                  href="tel:0987654321"
                  className="flex items-center p-4 bg-emerald-50/60 hover:bg-emerald-50 border border-emerald-200 rounded-xl transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900 group-hover:text-emerald-700 transition">
                        Hotline hỗ trợ: 0987.654.321
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Gọi điện thoại trực tiếp khi có sự cố khẩn cấp về đơn hàng hoặc tồn kho
                      </div>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER MODAL */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 flex items-center justify-between text-xs text-gray-500">
          <span>Hệ thống Quản lý kho RAMStore v2.0</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
