import { useState } from "react";

function Bar({ w = "w-full", h = "h-2.5", tone = "bg-blue-200" }) {
  return <div className={`${w} ${h} ${tone} rounded-sm`} />;
}

function Btn({ label, solid = true, className = "" }) {
  return (
    <div
      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide inline-flex items-center justify-center shrink-0 ${
        solid
          ? "bg-blue-600 text-white"
          : "bg-white text-blue-600 border border-blue-300"
      } ${className}`}
    >
      {label}
    </div>
  );
}

function ImageBox({ label = "[IMAGE]", className = "h-28" }) {
  return (
    <div
      className={`bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center text-[10px] font-semibold text-blue-400 tracking-wider ${className}`}
    >
      {label}
    </div>
  );
}

function CustomerChatWidgetWireframe({ fullBleed = true }) {
  const products = [
    { spec: "[DDR4]", type: "[PC]" },
    { spec: "[DDR4]", type: "[PC]" },
    { spec: "[DDR5]", type: "[PC]" },
  ];

  return (
    <div
      className={`relative bg-white overflow-hidden flex flex-col ${
        fullBleed
          ? "min-h-screen w-full"
          : "border-2 border-blue-200 rounded-lg shadow-sm min-h-[720px]"
      }`}
    >
      {/* Storefront Navbar (Guest) */}
      <div className="px-8 py-3.5 border-b border-blue-100 flex items-center justify-between gap-4 bg-white">
        <div className="px-2.5 py-1 border border-blue-400 rounded text-[11px] font-bold text-blue-700">
          [LOGO]
        </div>
        <div className="flex-1 max-w-md h-8 bg-blue-50 border border-blue-200 rounded-lg px-3 flex items-center gap-2 text-[10px] text-blue-400">
          <span>[IC]</span>
          <span>[Tìm kiếm RAM Kingston, Corsair, DDR4, DDR5...]</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Bar w="w-14" h="h-2.5" tone="bg-blue-300" />
          <Btn label="[GIỎ HÀNG]" />
          <Btn label="[ĐĂNG NHẬP]" solid={false} />
          <Btn label="[ĐĂNG KÝ]" />
        </div>
      </div>

      {/* Hero Banner */}
      <div className="px-8 pt-6 pb-5 bg-blue-50/40">
        <div className="bg-white border border-blue-200 rounded-2xl p-7 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-100 border border-blue-300 text-[9px] font-bold text-blue-700">
              [SẢN PHẨM BÁN CHẠY NHẤT]
            </span>
            <Bar w="w-full" h="h-6" tone="bg-blue-700" />
            <Bar w="w-2/3" h="h-6" tone="bg-blue-700" />
            <Bar w="w-5/6" h="h-2.5" tone="bg-blue-200" />
            <Bar w="w-3/5" h="h-2.5" tone="bg-blue-200" />
            <div className="pt-2 flex items-center gap-3 flex-wrap">
              <Bar w="w-24" h="h-5" tone="bg-blue-600" />
              <Btn label="[XEM CHI TIẾT]" />
              <Btn label="[XEM TẤT CẢ SẢN PHẨM]" solid={false} />
            </div>
          </div>
          <ImageBox label="[HERO IMAGE]" className="h-44" />
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-8 py-6 space-y-5 bg-white flex-1">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1.5">
            <Bar w="w-48" h="h-4" tone="bg-blue-700" />
            <Bar w="w-28" h="h-2" tone="bg-blue-200" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["[TẤT CẢ]", "[RAM PC]", "[RAM LAPTOP]", "[DDR4]", "[DDR5]"].map((t, i) => (
              <Btn key={t} label={t} solid={i === 0} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {products.map((p, idx) => (
            <div
              key={idx}
              className="border border-blue-200 rounded-2xl p-4 space-y-3 bg-white"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[9px] font-bold">
                    {p.spec}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-600 text-[9px] font-bold">
                    {p.type}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-600 text-[9px] font-semibold">
                  [SO SÁNH]
                </span>
              </div>
              <ImageBox label="[PRODUCT IMAGE]" className="h-36" />
              <div className="space-y-2 pt-1">
                <Bar w="w-16" h="h-2" tone="bg-blue-400" />
                <Bar w="w-5/6" h="h-3" tone="bg-blue-700" />
                <Bar w="w-1/2" h="h-3.5" tone="bg-blue-600" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Live Chat & AI Widget (Bottom-Right Overlay) */}
      <div className="fixed bottom-5 right-6 z-30 flex flex-col items-end gap-2.5">
        {/* Chat Popup Box */}
        <div className="w-[340px] sm:w-[370px] bg-white border-2 border-blue-500 rounded-2xl shadow-xl overflow-hidden flex flex-col">
          {/* Widget Header */}
          <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500 border border-blue-300 flex items-center justify-center text-[9px] font-bold shrink-0">
                [BOT]
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] font-bold tracking-wide">
                  [HỖ TRỢ RAMSTORE]
                </div>
                <div className="text-[9px] text-blue-100">
                  ● RAMStore AI Assistant • Tự động 24/7
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-blue-100">
              <span>[⤢]</span>
              <span>[×]</span>
            </div>
          </div>

          {/* Chat Messages Area */}
          <div className="bg-blue-50/40 p-3.5 min-h-[210px] flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold text-blue-600">
                [BOT] RAMStore AI Assistant
              </span>
              <Bar w="w-12" h="h-2" tone="bg-blue-200" />
            </div>

            <div className="bg-white border border-blue-200 rounded-xl p-3 space-y-2 max-w-[92%] shadow-2xs">
              <Bar w="w-full" h="h-2.5" tone="bg-blue-400" />
              <Bar w="w-11/12" h="h-2" tone="bg-blue-300" />
              <Bar w="w-5/6" h="h-2" tone="bg-blue-300" />
              <Bar w="w-2/3" h="h-2" tone="bg-blue-200" />
            </div>
          </div>

          {/* Quick Questions Strip */}
          <div className="px-3.5 py-2.5 border-t border-blue-100 bg-white space-y-2">
            <div className="text-[9px] font-bold text-blue-500 uppercase tracking-wide">
              Câu hỏi nhanh:
            </div>
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[9px] font-semibold text-blue-700 whitespace-nowrap">
                [Bảng giá RAM DDR4 và DDR5 hiện tại?]
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[9px] font-semibold text-blue-700 whitespace-nowrap">
                [Shop đang có khuyến mãi...]
              </span>
            </div>
            <div className="h-1.5 w-full bg-blue-100 rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-blue-400 rounded-full" />
            </div>
          </div>

          {/* Message Input Bar */}
          <div className="p-2.5 border-t border-blue-100 bg-white flex items-center gap-2">
            <div className="flex-1 h-9 bg-blue-50 border border-blue-200 rounded-xl px-3 flex items-center text-[10px] text-blue-400">
              [Nhập câu hỏi về RAM, giá, tồn kho...]
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
              [➤]
            </div>
          </div>
        </div>

        {/* Floating Close Chat Pill */}
        <div className="px-4 py-2 rounded-full bg-blue-600 text-white text-[10px] font-bold shadow-lg flex items-center gap-1.5">
          <span>×</span>
          <span>[ĐÓNG CHAT]</span>
        </div>
      </div>
    </div>
  );
}

export default function WireframePage() {
  const [hideToolbar, setHideToolbar] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 text-blue-900">
      {!hideToolbar ? (
        <div className="sticky top-0 z-40 bg-white border-b border-blue-200 px-6 py-3 flex items-center justify-between gap-3 flex-wrap shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-blue-700 mr-2">
              WIREFRAME (TRẮNG - XANH):
            </span>
            <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white">
              1. Khách hàng — Widget Hỗ trợ RAMStore AI
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHideToolbar(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-300 text-blue-700 hover:bg-blue-50 cursor-pointer"
          >
            Ẩn thanh này để chụp
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setHideToolbar(false)}
          className="fixed bottom-4 left-4 z-40 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-lg opacity-70 hover:opacity-100 cursor-pointer"
        >
          Hiện thanh chọn
        </button>
      )}

      <CustomerChatWidgetWireframe fullBleed={true} />
    </div>
  );
}
