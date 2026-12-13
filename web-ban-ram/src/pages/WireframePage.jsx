import { useState } from "react";

const SCREENS = [
  { id: "all", label: "Tất cả màn hình (50)" },
  { id: "home", label: "1. Cửa hàng (Khách hàng)" },
  { id: "cart", label: "2. Giỏ hàng & Đặt hàng" },
  { id: "orders", label: "3. Đơn bán hàng" },
  { id: "inventory", label: "4. Quản lý Kho" },
  { id: "dashboard", label: "5. Tổng quan báo cáo" },
  { id: "purchase", label: "6. Nhập hàng" },
  { id: "create_purchase", label: "7. Tạo đơn nhập" },
  { id: "purchase_draft", label: "8. Đơn nhập nháp" },
  { id: "purchase_approved", label: "9. Đơn nhập đã duyệt" },
  { id: "products", label: "10. Danh sách sản phẩm" },
  { id: "add_product", label: "11. Thêm sản phẩm" },
  { id: "view_variant", label: "12. Xem sản phẩm (Kho)" },
  { id: "stock_check", label: "13. Phiếu kiểm hàng" },
  { id: "create_stock_check", label: "14. Tạo phiếu kiểm hàng" },
  { id: "stock_report", label: "15. Báo cáo tồn kho" },
  { id: "pos_branch", label: "16. Chọn chi nhánh POS" },
  { id: "pos_sell", label: "17. Bán tại quầy (POS)" },
  { id: "pos_invoice", label: "18. Hóa đơn POS" },
  { id: "create_online_order", label: "19. Tạo đơn online" },
  { id: "sales_draft", label: "20. Đơn bán nháp" },
  { id: "sales_approved", label: "21. Đơn bán đã duyệt" },
  { id: "customer_returns", label: "22. Khách trả hàng" },
  { id: "select_return_order", label: "23. Chọn đơn trả hàng" },
  { id: "create_customer_return", label: "24. Tạo đơn trả hàng" },
  { id: "debt_tracking", label: "25. Theo dõi công nợ" },
  { id: "debt_modal", label: "26. Modal thu nợ" },
  { id: "promotions", label: "27. Khuyến mãi & Xả hàng" },
  { id: "flash_sale", label: "28. Flash Sale Xả Kho" },
  { id: "promo_type_modal", label: "29. Chọn loại khuyến mãi" },
  { id: "promo_discount", label: "30. KM Chiết khấu" },
  { id: "promo_gift", label: "31. KM Tặng sản phẩm" },
  { id: "admin_storefront", label: "32. Cửa hàng (Admin)" },
  { id: "customer_profile", label: "33. Thông tin khách hàng" },
  { id: "customer_orders", label: "34. Đơn hàng của khách" },
  { id: "login_modal", label: "35. Đăng nhập" },
  { id: "admin_cart", label: "36. Giỏ hàng (Admin)" },
  { id: "customer_product_detail", label: "37. Xem sản phẩm (Khách hàng)" },
  { id: "admin_product_detail", label: "38. Xem sản phẩm (Admin)" },
  { id: "add_supplier_modal", label: "39. Thêm mới nhà cung cấp" },
  { id: "permissions", label: "40. Phân quyền & Tài khoản" },
  { id: "role_permission_modal", label: "41. Phân quyền nhân viên" },
  { id: "add_account_modal", label: "42. Thêm tài khoản mới" },
  { id: "register_modal", label: "43. Đăng ký tài khoản" },
  { id: "home_guest", label: "44. Trang chủ (Khách chưa ĐN)" },
  { id: "customer_order_detail", label: "45. Chi tiết đơn hàng (Khách)" },
  { id: "create_purchase_return", label: "46. Hoàn trả hàng NCC" },
  { id: "purchase_returned", label: "47. Đơn nhập đã hoàn trả" },
  { id: "purchase_completed", label: "48. Đơn nhập hoàn thành" },
  { id: "change_password_modal", label: "49. Đổi mật khẩu" },
  { id: "forgot_password_modal", label: "50. Quên tài khoản / Tạo MK mới" },
];

function Bar({ w = "w-full", h = "h-2.5", tone = "bg-blue-200" }) {
  return <div className={`${w} ${h} ${tone} rounded-sm`} />;
}

function Btn({ label, solid = true }) {
  return (
    <div
      className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wide inline-flex items-center justify-center ${
        solid
          ? "bg-blue-600 text-white"
          : "bg-white text-blue-600 border border-blue-400"
      }`}
    >
      {label}
    </div>
  );
}

function ImageBox({ label = "[IMAGE]", className = "h-28" }) {
  return (
    <div
      className={`bg-blue-50 border border-blue-200 rounded flex items-center justify-center text-[10px] font-semibold text-blue-400 tracking-wider ${className}`}
    >
      {label}
    </div>
  );
}

function StorefrontFooter() {
  return (
    <div className="bg-white border-t border-blue-200 px-8 py-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {["[CHÍNH HÃNG 100%]", "[GIAO HÀNG SIÊU TỐC]", "[TƯ VẤN TẬN TÂM]"].map((b) => (
          <div key={b} className="border border-blue-200 rounded-xl p-4 flex items-center gap-3 bg-blue-50/40">
            <div className="w-8 h-8 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-600 shrink-0">
              [IC]
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="text-[10px] font-bold text-blue-600">{b}</div>
              <Bar w="w-4/5" h="h-2" tone="bg-blue-200" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-blue-100">
        <div className="space-y-2">
          <div className="px-2 py-0.5 border border-blue-400 rounded text-[10px] font-bold text-blue-700 w-fit">[LOGO]</div>
          <Bar w="w-full" h="h-2" tone="bg-blue-200" />
          <Bar w="w-4/5" h="h-2" tone="bg-blue-200" />
        </div>
        {["[DANH MỤC]", "[CHÍNH SÁCH]", "[LIÊN HỆ]"].map((col) => (
          <div key={col} className="space-y-2">
            <div className="text-[10px] font-bold text-blue-600">{col}</div>
            <Bar w="w-24" h="h-2" tone="bg-blue-200" />
            <Bar w="w-28" h="h-2" tone="bg-blue-200" />
            <Bar w="w-20" h="h-2" tone="bg-blue-200" />
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-blue-100 flex justify-center">
        <Bar w="w-64" h="h-2" tone="bg-blue-200" />
      </div>
    </div>
  );
}

function StorefrontBody({ showUser = true }) {
  return (
    <>
      {/* Storefront Navbar */}
      <div className="px-8 py-3.5 border-b border-blue-100 flex items-center justify-between gap-4 bg-white">
        <div className="px-2.5 py-1 border border-blue-400 rounded text-[11px] font-bold text-blue-700">
          [LOGO]
        </div>
        <div className="flex-1 max-w-md h-8 bg-blue-50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
          [SEARCH BAR]
        </div>
        <div className="flex items-center gap-3">
          <Bar w="w-14" h="h-2.5" tone="bg-blue-300" />
          <Btn label="[GIỎ HÀNG]" />
          {showUser ? (
            <div className="relative">
              <Btn label="[TÀI KHOẢN ▼]" solid={false} />
              {/* Open User Account Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-blue-200 rounded-xl shadow-lg p-3 space-y-2.5 z-20">
                <div className="space-y-1.5 pb-2 border-b border-blue-100">
                  <Bar w="w-24" h="h-3" tone="bg-blue-700" />
                  <Bar w="w-32" h="h-2" tone="bg-blue-200" />
                  <div className="inline-block px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[9px] font-bold text-blue-600">
                    [KHÁCH HÀNG]
                  </div>
                </div>
                <div className="space-y-2 pb-2 border-b border-blue-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-blue-400 font-bold">[IC]</span>
                    <Bar w="w-28" h="h-2.5" tone="bg-blue-300" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-blue-400 font-bold">[IC]</span>
                    <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="text-[9px] text-red-400 font-bold">[IC]</span>
                  <Bar w="w-20" h="h-2.5" tone="bg-red-200" />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Btn label="[ĐĂNG NHẬP]" solid={false} />
              <Btn label="[ĐĂNG KÝ]" />
            </div>
          )}
        </div>
      </div>

      {/* Hero Section */}
      <div className="p-8 bg-blue-50/40">
        <div className="bg-white border border-blue-200 rounded-2xl p-7 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-100 border border-blue-300 text-[9px] font-bold text-blue-700">
              [SẢN PHẨM BÁN CHẠY NHẤT]
            </span>
            <Bar w="w-full" h="h-6" tone="bg-blue-600" />
            <Bar w="w-2/3" h="h-6" tone="bg-blue-600" />
            <Bar w="w-5/6" h="h-2.5" tone="bg-blue-200" />
            <div className="pt-2 flex items-center gap-3">
              <Bar w="w-24" h="h-5" tone="bg-blue-500" />
              <Btn label="[XEM CHI TIẾT]" />
              <Btn label="[XEM TẤT CẢ]" solid={false} />
            </div>
          </div>
          <ImageBox label="[HERO IMAGE]" className="h-44" />
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-8 py-6 space-y-5 bg-white">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1.5">
            <Bar w="w-44" h="h-4" tone="bg-blue-600" />
            <Bar w="w-24" h="h-2" tone="bg-blue-200" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["[TẤT CẢ]", "[RAM PC]", "[RAM LAPTOP]", "[DDR4]", "[DDR5]"].map((t, i) => (
              <Btn key={t} label={t} solid={i === 0} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="border border-blue-200 rounded-xl p-4 space-y-3 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-[9px] font-bold text-blue-600">DDR4</span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[9px] font-semibold text-blue-500">PC</span>
                </div>
                <span className="px-2 py-0.5 rounded border border-blue-200 text-[9px] text-blue-400">[SO SÁNH]</span>
              </div>
              <ImageBox label="[IMAGE]" className="h-28" />
              <Bar w="w-16" h="h-2" tone="bg-blue-300" />
              <Bar w="w-5/6" h="h-3" tone="bg-blue-500" />
              <div className="flex gap-1.5">
                <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[9px] text-blue-500">[BUS]</span>
                <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[9px] text-blue-500">[GB]</span>
                <span className="px-2 py-0.5 rounded bg-blue-100 text-[9px] font-semibold text-blue-700">[CÒN HÀNG]</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-blue-100">
                <div className="space-y-1">
                  <Bar w="w-20" h="h-3.5" tone="bg-blue-600" />
                  {n >= 5 && <Bar w="w-14" h="h-2" tone="bg-blue-200" />}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-7 h-7 rounded border border-blue-200 bg-blue-50 flex items-center justify-center text-[9px] font-bold text-blue-500">
                    [IC]
                  </span>
                  <Btn label="[+ THÊM]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <StorefrontFooter />
    </>
  );
}

function HomeWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-white overflow-hidden ${
        fullBleed ? "min-h-screen w-full" : "border-2 border-blue-200 rounded-lg shadow-sm"
      }`}
    >
      <StorefrontBody showUser={true} />
    </div>
  );
}

function CartBody({ accountLabel = "[TÀI KHOẢN ▼]" }) {
  return (
    <>
      {/* Storefront Navbar */}
      <div className="px-8 py-3.5 border-b border-blue-100 flex items-center justify-between gap-4 bg-white">
        <div className="px-2.5 py-1 border border-blue-400 rounded text-[11px] font-bold text-blue-700">
          [LOGO]
        </div>
        <div className="flex-1 max-w-md h-8 bg-blue-50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
          [SEARCH BAR]
        </div>
        <div className="flex items-center gap-3">
          <Bar w="w-14" h="h-2.5" tone="bg-blue-300" />
          <Btn label="[GIỎ HÀNG (1)]" />
          <Btn label={accountLabel} solid={false} />
        </div>
      </div>

      {/* Body */}
      <div className="p-8 bg-blue-50/40 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2/3: Cart items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <Bar w="w-48" h="h-5" tone="bg-blue-600" />
            <Bar w="w-20" h="h-2.5" tone="bg-blue-300" />
          </div>
          <div className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 flex-1">
              <ImageBox label="[IMG]" className="w-16 h-16 shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Bar w="w-56" h="h-3" tone="bg-blue-500" />
                <Bar w="w-32" h="h-2" tone="bg-blue-200" />
                <Bar w="w-24" h="h-3.5" tone="bg-blue-600" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-20 border border-blue-200 rounded-lg bg-blue-50/50 flex items-center justify-around text-[10px] font-bold text-blue-600">
                <span>-</span><span>1</span><span>+</span>
              </div>
              <span className="w-5 h-5 rounded bg-blue-100" />
            </div>
          </div>
          <Bar w="w-36" h="h-2.5" tone="bg-blue-400" />
        </div>

        {/* Right 1/3: Checkout Info */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <Bar w="w-36" h="h-4" tone="bg-blue-600" />
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[9px] font-bold text-blue-700">[THÀNH VIÊN]</span>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 space-y-1.5">
            <Bar w="w-32" h="h-2.5" tone="bg-blue-500" />
            <Bar w="w-full" h="h-2" tone="bg-blue-300" />
          </div>
          {["[HỌ TÊN]", "[SỐ ĐIỆN THOẠI]", "[EMAIL]", "[ĐỊA CHỈ GIAO HÀNG]", "[YÊU CẦU ĐẶC BIỆT]"].map((f) => (
            <div key={f} className="space-y-1">
              <Bar w="w-20" h="h-2" tone="bg-blue-300" />
              <div className="h-8 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">{f}</div>
            </div>
          ))}
          <div className="flex gap-2">
            <div className="flex-1 h-8 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[9px] text-blue-400">[MÃ KHUYẾN MÃI]</div>
            <Btn label="[ÁP DỤNG]" />
          </div>
          <div className="p-2.5 rounded-lg border border-blue-200 bg-blue-50/40 flex items-center gap-2.5">
            <span className="w-3.5 h-3.5 rounded border border-blue-400 bg-white shrink-0" />
            <div className="space-y-1 flex-1">
              <Bar w="w-28" h="h-2.5" tone="bg-blue-500" />
              <Bar w="w-36" h="h-2" tone="bg-blue-200" />
            </div>
          </div>
          <div className="space-y-2 pt-2 border-t border-blue-100">
            <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
            {[0, 1, 2, 3].map((c) => (
              <div key={c} className={`h-9 rounded-lg border px-3 flex items-center justify-between ${c === 0 ? "border-blue-500 bg-blue-50" : "border-blue-200"}`}>
                <Bar w="w-28" h="h-2.5" tone={c === 0 ? "bg-blue-600" : "bg-blue-300"} />
                <Bar w="w-12" h="h-2" tone="bg-blue-400" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {["[COD]", "[CK]", "[TRẢ GÓP]"].map((p, i) => (
              <Btn key={p} label={p} solid={i === 0} />
            ))}
          </div>
          <div className="space-y-1.5 pt-2 border-t border-blue-100">
            <div className="flex justify-between"><Bar w="w-16" h="h-2" tone="bg-blue-200" /><Bar w="w-16" h="h-2" tone="bg-blue-300" /></div>
            <div className="flex justify-between"><Bar w="w-24" h="h-3" tone="bg-blue-600" /><Bar w="w-20" h="h-3.5" tone="bg-blue-600" /></div>
          </div>
          <div className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold text-center">
            [TIẾN HÀNH ĐẶT HÀNG]
          </div>
        </div>
      </div>

      <StorefrontFooter />
    </>
  );
}

function CartWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-white overflow-hidden ${
        fullBleed ? "min-h-screen w-full" : "border-2 border-blue-200 rounded-lg shadow-sm"
      }`}
    >
      <CartBody accountLabel="[TÀI KHOẢN ▼]" />
    </div>
  );
}

function AdminShell({ activeIndex = 0, fullBleed = false, children }) {
  return (
    <div
      className={`bg-white overflow-hidden flex ${
        fullBleed
          ? "min-h-screen w-full"
          : "border-2 border-blue-200 rounded-lg shadow-sm min-h-[300px]"
      }`}
    >
      {/* Left Sidebar (Wireframe Menu) */}
      <div className={`${fullBleed ? "w-56" : "w-44"} bg-blue-700 text-white p-4 space-y-2.5 shrink-0 flex flex-col`}>
        <div className="px-3 py-2 border border-blue-400 rounded-lg text-xs font-bold text-center">
          [LOGO]
        </div>
        <div className="text-[10px] text-blue-200 uppercase tracking-wider pt-2 px-1 font-semibold">
          [MENU]
        </div>
        <div className="space-y-1.5 flex-1">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={idx}
                className={`px-3 py-2.5 rounded-lg flex items-center gap-2.5 ${
                  isActive ? "bg-white" : "bg-blue-600/40"
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-sm shrink-0 ${
                    isActive ? "bg-blue-600" : "bg-blue-300"
                  }`}
                />
                <div
                  className={`h-2.5 rounded-sm flex-1 ${
                    isActive ? "bg-blue-600" : "bg-blue-200/80"
                  }`}
                />
              </div>
            );
          })}
        </div>
        <div className="pt-3 border-t border-blue-600 flex items-center gap-2.5 px-2 py-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-300 shrink-0" />
          <div className="h-2.5 w-20 rounded-sm bg-blue-200/80" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-blue-50/40">{children}</div>
    </div>
  );
}

function OrdersWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={6} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <Bar w="w-40" h="h-5" tone="bg-blue-600" />
        <div className="flex items-center gap-2">
          <Btn label="[BÁN TẠI QUẦY (POS)]" />
          <Btn label="[+ TẠO ĐƠN ONLINE]" />
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {["[TỔNG ĐƠN HÀNG]", "[ĐƠN CHỜ XỬ LÝ]", "[DOANH THU BÁN HÀNG]", "[LỢI NHUẬN GỘP]"].map((k) => (
            <div key={k} className="bg-white border border-blue-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-blue-400">{k}</span>
                <span className="w-4 h-4 rounded-full bg-blue-50 border border-blue-200" />
              </div>
              <Bar w="w-28" h="h-5" tone="bg-blue-600" />
              <Bar w="w-24" h="h-2" tone="bg-blue-200" />
            </div>
          ))}
        </div>

        {/* Search + 2 Filters */}
        <div className="bg-white border border-blue-200 rounded-xl p-3.5 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-52 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
            [SEARCH BAR]
          </div>
          <div className="h-8 px-3 border border-blue-200 rounded-lg bg-blue-50/60 flex items-center text-[10px] font-semibold text-blue-500">
            [NGUỒN ĐƠN ▼]
          </div>
          <div className="h-8 px-3 border border-blue-200 rounded-lg bg-blue-50/60 flex items-center text-[10px] font-semibold text-blue-500">
            [TRẠNG THÁI ▼]
          </div>
        </div>

        {/* 8-col Table */}
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-1">[MÃ ĐƠN]</span>
            <span className="col-span-2">[NGÀY TẠO]</span>
            <span className="col-span-2">[KHÁCH HÀNG]</span>
            <span className="col-span-1 text-center">[NGUỒN]</span>
            <span className="col-span-2 text-center">[TRẠNG THÁI]</span>
            <span className="col-span-1 text-center">[TT]</span>
            <span className="col-span-2 text-right">[KHÁCH PHẢI TRẢ]</span>
            <span className="col-span-1 text-right">[THAO TÁC]</span>
          </div>

          {[1, 2, 3, 4, 5, 6].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
            >
              <div className="col-span-1"><Bar w="w-14" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-2"><Bar w="w-24" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-2 space-y-1">
                <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
                <Bar w="w-20" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="col-span-1 flex justify-center"><div className="w-14 h-5 rounded-full bg-blue-50 border border-blue-200" /></div>
              <div className="col-span-2 flex justify-center"><div className="w-20 h-5 rounded-full bg-blue-100 border border-blue-300" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-14" h="h-2" tone="bg-blue-300" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-20" h="h-3" tone="bg-blue-600" /></div>
              <div className="col-span-1 flex justify-end gap-1.5">
                <span className="w-4 h-4 rounded-full bg-blue-100" />
                <span className="w-4 h-4 rounded-full bg-blue-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function InventoryWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={3} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 pt-4">
        <div className="flex items-center justify-between gap-4 pb-3 flex-wrap">
          <div className="space-y-2">
            <Bar w="w-36" h="h-5" tone="bg-blue-600" />
            <Bar w="w-28" h="h-2.5" tone="bg-blue-200" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Btn label="[KIỂM HÀNG]" />
            <Btn label="[XEM SẢN PHẨM]" />
            <Btn label="[TRỢ GIÚP]" solid={false} />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="py-2.5 flex items-center gap-1.5 border-b-2 border-blue-600">
            <Bar w="w-28" h="h-2.5" tone="bg-blue-600" />
            <span className="w-5 h-4 rounded-full bg-blue-50 border border-blue-200" />
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="p-6">
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          {/* Filter + Search */}
          <div className="p-4 border-b border-blue-100 flex items-center gap-3">
            <div className="px-3 py-1.5 border border-blue-200 rounded-lg bg-blue-50 text-[10px] font-semibold text-blue-500 shrink-0">
              [LỌC PHIÊN BẢN ▼]
            </div>
            <div className="flex-1 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700 items-center">
            <span className="col-span-4 flex items-center gap-3">
              <span className="w-3.5 h-3.5 rounded border border-blue-300 bg-white inline-block shrink-0" />
              <span>[SẢN PHẨM]</span>
            </span>
            <span className="col-span-2">[MÃ SKU]</span>
            <span className="col-span-1 text-center">[LOẠI]</span>
            <span className="col-span-1 text-right">[GIÁ NHẬP]</span>
            <span className="col-span-1 text-center">[CÓ THỂ BÁN]</span>
            <span className="col-span-1 text-center">[TỒN KHO]</span>
            <span className="col-span-1 text-center">[ĐANG GIAO]</span>
            <span className="col-span-1 text-center">[ĐANG GD]</span>
          </div>

          {[1, 2, 3, 4, 5, 6, 7].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
            >
              <div className="col-span-4 flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded border border-blue-300 bg-white inline-block shrink-0" />
                <ImageBox label="[IMG]" className="w-9 h-9 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Bar w="w-full" h="h-2.5" tone="bg-blue-500" />
                  <Bar w="w-3/4" h="h-2" tone="bg-blue-200" />
                </div>
              </div>
              <div className="col-span-2"><Bar w="w-24" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><div className="w-12 h-5 rounded-full bg-blue-50 border border-blue-200" /></div>
              <div className="col-span-1 flex justify-end"><Bar w="w-14" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-6" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-8" h="h-2.5" tone="bg-blue-600" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-5" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-5" h="h-2" tone="bg-blue-200" /></div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function DashboardWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={0} fullBleed={fullBleed}>
      {/* Header bar flush edge-to-edge */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-3 flex-wrap">
        <Bar w="w-44" h="h-5" tone="bg-blue-600" />
        <div className="flex items-center gap-2 flex-wrap">
          {["[TẤT CẢ]", "[HÔM NAY]", "[7 NGÀY]", "[30 NGÀY]"].map((t, i) => (
            <Btn key={t} label={t} solid={i === 0} />
          ))}
          <div className="h-7 w-44 bg-blue-50 border border-blue-200 rounded px-2 flex items-center justify-center text-[10px] text-blue-400 font-semibold">
            [DATE RANGE]
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
      {/* Row 1: Left 2/3 (Chart + 3 KPIs) | Right 1/3 (5 Today Stats) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          {/* Bar chart card */}
          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Bar w="w-56" h="h-3.5" tone="bg-blue-500" />
              <div className="flex items-center gap-4 text-[10px] font-semibold text-blue-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> [DOANH THU]
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-300" /> [LỢI NHUẬN]
                </span>
              </div>
            </div>
            <div className="h-44 flex items-end gap-2.5 px-2 pt-4 border-b border-blue-100">
              {[38, 28, 52, 42, 65, 22, 46, 20, 48, 34, 36, 24].map((h, i) => (
                <div key={i} className="flex-1 flex items-end gap-1 h-full">
                  <div className="flex-1 bg-blue-500 rounded-t" style={{ height: `${h}%` }} />
                  <div className="flex-1 bg-blue-200 rounded-t" style={{ height: `${Math.round(h * 0.45)}%` }} />
                </div>
              ))}
            </div>
            <div className="h-2.5 bg-blue-50 border border-blue-100 rounded-full overflow-hidden">
              <div className="h-full w-1/2 bg-blue-300 rounded-full" />
            </div>
          </div>

          {/* 3 KPI cards */}
          <div className="grid grid-cols-3 gap-4">
            {["[TỔNG DOANH THU]", "[TỔNG LỢI NHUẬN]", "[TỶ SUẤT LỢI NHUẬN]"].map((k) => (
              <div key={k} className="bg-white border border-blue-200 rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500 shrink-0">
                  [IC]
                </div>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <Bar w="w-4/5" h="h-3.5" tone="bg-blue-600" />
                  <div className="text-[10px] font-semibold text-blue-400 truncate">{k}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1/3: Today stats (5 rows) */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <Bar w="w-44" h="h-3.5" tone="bg-blue-500" />
          <div className="space-y-3 flex-1 flex flex-col justify-center">
            {[1, 2, 3, 4, 5].map((r) => (
              <div
                key={r}
                className="bg-blue-50/60 border border-blue-100 rounded-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500 shrink-0">
                  [IC]
                </div>
                <Bar w="w-3/4" h="h-3" tone="bg-blue-300" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Donut Chart (1/2) | Horizontal Double Bars (1/2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Donut card */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <Bar w="w-32" h="h-3.5" tone="bg-blue-500" />
            <div className="px-3 py-1.5 border border-blue-200 rounded-lg text-[10px] text-blue-500 bg-blue-50">
              [THEO KÊNH BÁN HÀNG]
            </div>
          </div>
          <div className="flex items-center gap-6 pt-2">
            <div className="w-36 h-36 rounded-full border-[20px] border-blue-500 border-t-blue-300 border-r-blue-400 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-blue-600">[DONUT]</span>
            </div>
            <div className="flex-1 space-y-3">
              {[1, 2, 3, 4, 5].map((l) => (
                <div key={l} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-400 shrink-0" />
                    <Bar w="w-24" h="h-2.5" tone="bg-blue-200" />
                  </div>
                  <Bar w="w-16" h="h-2.5" tone="bg-blue-400" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Horizontal bars card */}
        <div className="bg-white border border-blue-200 rounded-lg p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <Bar w="w-40" h="h-3" tone="bg-blue-500" />
            <div className="flex gap-2 text-[9px] font-semibold text-blue-400">
              <span>[VỐN]</span>
              <span>[DT]</span>
            </div>
          </div>
          {[92, 68, 66, 54, 48].map((w, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between">
                <Bar w="w-16" h="h-2" tone="bg-blue-300" />
                <Bar w="w-24" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="h-1.5 bg-blue-50 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${w}%` }} />
              </div>
              <div className="h-1.5 bg-blue-50 rounded-full overflow-hidden">
                <div className="h-full bg-blue-300 rounded-full" style={{ width: `${Math.round(w * 0.75)}%` }} />
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-blue-100 flex items-center justify-between text-[9px] font-semibold text-blue-500">
            <span>[TỔNG TIỀN VỐN]</span>
            <span>[LỢI NHUẬN GỘP]</span>
          </div>
        </div>
      </div>

      {/* Row 3: Mặt hàng bán chạy (1/2) | Mặt hàng bán chậm (1/2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mặt hàng bán chạy */}
        <div className="bg-white border border-blue-200 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-blue-100 flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-100 border border-blue-300" />
            <Bar w="w-32" h="h-3" tone="bg-blue-500" />
          </div>
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-blue-50 border-b border-blue-100 text-[9px] font-bold text-blue-600">
            <span className="col-span-5">[SẢN PHẨM]</span>
            <span className="col-span-2 text-right">[ĐÃ BÁN]</span>
            <span className="col-span-3 text-right">[DOANH THU]</span>
            <span className="col-span-2 text-right">[LỢI NHUẬN]</span>
          </div>
          {[1, 2, 3, 4, 5].map((r) => (
            <div key={r} className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-blue-100 last:border-b-0 items-center">
              <div className="col-span-5 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 text-[9px] font-bold flex items-center justify-center shrink-0">
                  {r}
                </span>
                <Bar w="w-full" h="h-2.5" tone="bg-blue-300" />
              </div>
              <div className="col-span-2 flex justify-end"><Bar w="w-8" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-3 flex justify-end"><Bar w="w-16" h="h-2.5" tone="bg-blue-300" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-12" h="h-2.5" tone="bg-blue-400" /></div>
            </div>
          ))}
        </div>

        {/* Mặt hàng bán chậm / Chưa bán được */}
        <div className="bg-white border border-blue-200 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-blue-100 flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-100 border border-blue-300" />
            <Bar w="w-44" h="h-3" tone="bg-blue-500" />
          </div>
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-blue-50 border-b border-blue-100 text-[9px] font-bold text-blue-600">
            <span className="col-span-4">[SẢN PHẨM]</span>
            <span className="col-span-2 text-right">[ĐÃ BÁN]</span>
            <span className="col-span-2 text-right">[TỒN]</span>
            <span className="col-span-2 text-center">[LƯU KHO]</span>
            <span className="col-span-2 text-right">[VỐN TỒN]</span>
          </div>
          {[1, 2, 3, 4, 5].map((r) => (
            <div key={r} className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-blue-100 last:border-b-0 items-center">
              <div className="col-span-4 space-y-1">
                <Bar w="w-full" h="h-2.5" tone="bg-blue-300" />
                <Bar w="w-10" h="h-1.5" tone="bg-blue-200" />
              </div>
              <div className="col-span-2 flex justify-end"><Bar w="w-7" h="h-2.5" tone="bg-blue-200" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-7" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-2 flex justify-center"><div className="w-11 h-4 rounded-full bg-blue-100 border border-blue-300" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-12" h="h-2.5" tone="bg-blue-400" /></div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </AdminShell>
  );
}

function PurchaseWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={1} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Bar w="w-40" h="h-5" tone="bg-blue-600" />
          <div className="flex items-center gap-4">
            <Bar w="w-24" h="h-2.5" tone="bg-blue-200" />
            <Bar w="w-28" h="h-2.5" tone="bg-blue-200" />
          </div>
        </div>
        <Btn label="[+ TẠO ĐƠN NHẬP HÀNG]" />
      </div>

      {/* Main Card */}
      <div className="p-6">
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          {/* Underline Tabs */}
          <div className="px-4 border-b border-blue-100 flex items-center gap-5 overflow-x-auto">
            {[0, 1, 2, 3, 4, 5, 6].map((t) => (
              <div
                key={t}
                className={`py-3 flex items-center gap-1.5 border-b-2 ${
                  t === 0 ? "border-blue-600" : "border-transparent"
                }`}
              >
                <Bar w={t === 0 ? "w-24" : "w-16"} h="h-2.5" tone={t === 0 ? "bg-blue-600" : "bg-blue-200"} />
                <span className="w-5 h-4 rounded-full bg-blue-50 border border-blue-200" />
              </div>
            ))}
          </div>

          {/* Filter + Search */}
          <div className="p-4 border-b border-blue-100 flex items-center gap-3">
            <div className="px-3 py-1.5 border border-blue-200 rounded-lg bg-blue-50 text-[10px] font-semibold text-blue-500 shrink-0">
              [LỌC ĐƠN ▼]
            </div>
            <div className="flex-1 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
          </div>

          {/* 9-column Table */}
          <div className="grid grid-cols-9 gap-3 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span>[MÃ ĐƠN]</span>
            <span>[NHÀ CUNG CẤP]</span>
            <span>[CHI NHÁNH]</span>
            <span>[TRẠNG THÁI]</span>
            <span>[THANH TOÁN]</span>
            <span>[NHẬP KHO]</span>
            <span>[TỔNG TIỀN]</span>
            <span>[NGƯỜI TẠO]</span>
            <span>[NGÀY GIAO]</span>
          </div>

          {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
            <div
              key={row}
              className="grid grid-cols-9 gap-3 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
            >
              <Bar w="w-16" h="h-2.5" tone="bg-blue-500" />
              <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
              <Bar w="w-20" h="h-2" tone="bg-blue-200" />
              <div className="w-20 h-5 rounded-full bg-blue-100 border border-blue-300" />
              <Bar w="w-20" h="h-2" tone="bg-blue-200" />
              <Bar w="w-20" h="h-2" tone="bg-blue-200" />
              <Bar w="w-16" h="h-2.5" tone="bg-blue-600" />
              <Bar w="w-10" h="h-2" tone="bg-blue-200" />
              <Bar w="w-16" h="h-2" tone="bg-blue-200" />
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function CreatePurchaseWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={1} fullBleed={fullBleed}>
      {/* Flush Header with 4-step Stepper */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1.5">
          <Bar w="w-20" h="h-2" tone="bg-blue-400" />
          <Bar w="w-44" h="h-5" tone="bg-blue-600" />
        </div>

        {/* 4-step stepper */}
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((step, idx) => (
            <div key={step} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                    idx === 0
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white border-blue-200 text-blue-400"
                  }`}
                >
                  {idx === 0 ? "✓" : step}
                </div>
                <Bar w="w-12" h="h-2" tone={idx === 0 ? "bg-blue-600" : "bg-blue-200"} />
              </div>
              {idx < 3 && <div className="w-10 h-0.5 bg-blue-200 mb-3" />}
            </div>
          ))}
        </div>

        <div className="relative">
          <div className="flex items-center">
            <div className="px-3.5 py-2 rounded-l-lg bg-blue-600 text-white text-[10px] font-bold">
              [ĐẶT HÀNG &amp; DUYỆT]
            </div>
            <div className="px-2 py-2 rounded-r-lg bg-blue-700 text-white text-[10px] font-bold border-l border-blue-500">
              ▼
            </div>
          </div>

          {/* Dropdown 2 lựa chọn đặt hàng */}
          <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-blue-200 rounded-lg shadow-lg p-1.5 space-y-1 z-20">
            <div className="px-2.5 py-1.5 rounded hover:bg-blue-50">
              <Bar w="w-28" h="h-2.5" tone="bg-blue-300" />
            </div>
            <div className="px-2.5 py-1.5 rounded bg-blue-50">
              <Bar w="w-32" h="h-2.5" tone="bg-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Body: 2/3 Left | 1/3 Right */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Card 1: Nhà cung cấp */}
          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3">
            <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
            <div className="h-9 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [TÌM KIẾM NHÀ CUNG CẤP]
            </div>
          </div>

          {/* Card 2: Sản phẩm */}
          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
            <Bar w="w-32" h="h-3.5" tone="bg-blue-500" />
            <div className="h-9 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [TÌM KIẾM SẢN PHẨM CẦN NHẬP]
            </div>
            <div className="h-44 border border-dashed border-blue-200 rounded-xl bg-blue-50/30 flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500">
                [ICON]
              </div>
              <Bar w="w-44" h="h-2.5" tone="bg-blue-300" />
              <Bar w="w-56" h="h-2" tone="bg-blue-200" />
            </div>
          </div>
        </div>

        {/* Right 1/3: Thông tin đơn nhập */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4 h-fit">
          <Bar w="w-40" h="h-3.5" tone="bg-blue-500" />
          {[
            "[CHI NHÁNH ▼]",
            "[ÁP DỤNG THUẾ ▼]",
            "[NGÀY HẸN GIAO]",
          ].map((lbl) => (
            <div key={lbl} className="space-y-1.5">
              <Bar w="w-20" h="h-2" tone="bg-blue-300" />
              <div className="h-9 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                {lbl}
              </div>
            </div>
          ))}
          <div className="space-y-1.5">
            <Bar w="w-16" h="h-2" tone="bg-blue-300" />
            <div className="h-20 bg-blue-50/70 border border-blue-200 rounded-lg p-3 text-[10px] text-blue-400">
              [GHI CHÚ NỘI BỘ]
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function PurchaseDetailWireframe({ fullBleed = false, isApproved = false }) {
  const activeStep = isApproved ? 1 : 0;
  return (
    <AdminShell activeIndex={1} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1.5">
          <Bar w="w-20" h="h-2" tone="bg-blue-400" />
          <Bar w="w-32" h="h-5" tone="bg-blue-600" />
          <Bar w="w-24" h="h-2" tone="bg-blue-200" />
        </div>

        {/* 4-step stepper */}
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((step, idx) => {
            const done = idx <= activeStep;
            return (
              <div key={step} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                      done
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white border-blue-200 text-blue-400"
                    }`}
                  >
                    {done ? "✓" : step}
                  </div>
                  <Bar w="w-12" h="h-2" tone={done ? "bg-blue-600" : "bg-blue-200"} />
                </div>
                {idx < 3 && (
                  <div className={`w-10 h-0.5 mb-3 ${idx < activeStep ? "bg-blue-600" : "bg-blue-200"}`} />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!isApproved && <Btn label="[DUYỆT ĐƠN]" />}
          <Btn label="[IN ĐƠN NHẬP HÀNG]" solid={false} />
          <Btn label="[THÊM THAO TÁC ▼]" solid={false} />
        </div>
      </div>

      {/* Body: 2/3 Left | 1/3 Right */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Card 1: Nhà cung cấp & Địa chỉ */}
          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-blue-100 border border-blue-300" />
              <Bar w="w-36" h="h-3.5" tone="bg-blue-600" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-blue-100">
              {["[ĐỊA CHỈ XUẤT HÀNG]", "[ĐỊA CHỈ XUẤT HOÁ ĐƠN]"].map((t) => (
                <div key={t} className="space-y-2">
                  <div className="text-[10px] font-bold text-blue-400">{t}</div>
                  <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
                  <Bar w="w-28" h="h-2" tone="bg-blue-200" />
                  <Bar w="w-44" h="h-2" tone="bg-blue-200" />
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Thông tin sản phẩm */}
          <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-blue-100">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
            </div>
            <div className="grid grid-cols-12 gap-2 px-5 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
              <span className="col-span-2">[SKU]</span>
              <span className="col-span-4">[SẢN PHẨM]</span>
              <span className="col-span-2 text-right">[ĐƠN GIÁ]</span>
              <span className="col-span-1 text-center">[SL]</span>
              <span className="col-span-1 text-center">[CK]</span>
              <span className="col-span-2 text-right">[THÀNH TIỀN]</span>
            </div>
            <div className="grid grid-cols-12 gap-2 px-5 py-4 border-b border-blue-100 items-center">
              <div className="col-span-2"><Bar w="w-20" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-4"><Bar w="w-44" h="h-3" tone="bg-blue-500" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-2.5" tone="bg-blue-300" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-5" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-6" h="h-2.5" tone="bg-blue-200" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
            </div>
              <div className="p-5 flex justify-end">
              <div className="w-64 space-y-2.5">
                <div className="flex justify-between"><Bar w="w-24" h="h-2.5" tone="bg-blue-200" /><Bar w="w-20" h="h-2.5" tone="bg-blue-400" /></div>
                <div className="flex justify-between"><Bar w="w-24" h="h-2.5" tone="bg-blue-200" /><Bar w="w-12" h="h-2.5" tone="bg-blue-300" /></div>
                <div className="flex justify-between pt-2 border-t border-blue-100"><Bar w="w-28" h="h-3" tone="bg-blue-600" /><Bar w="w-24" h="h-3.5" tone="bg-blue-600" /></div>
              </div>
            </div>
          </div>

          {isApproved && (
            <>
              {/* Card Thanh toán */}
              <div className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500">
                    [IC]
                  </div>
                  <div className="space-y-1.5">
                    <Bar w="w-24" h="h-3" tone="bg-blue-500" />
                    <Bar w="w-48" h="h-2" tone="bg-blue-200" />
                  </div>
                </div>
                <Btn label="[XÁC NHẬN THANH TOÁN]" solid={false} />
              </div>

              {/* Card Nhập kho */}
              <div className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500">
                    [IC]
                  </div>
                  <div className="space-y-1.5">
                    <Bar w="w-24" h="h-3" tone="bg-blue-500" />
                    <Bar w="w-56" h="h-2" tone="bg-blue-200" />
                  </div>
                </div>
                <Btn label="[NHẬP KHO]" />
              </div>
            </>
          )}
        </div>

        {/* Right 1/3: Thông tin đơn nhập */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3.5 h-fit">
          <div className="flex items-center justify-between pb-2 border-b border-blue-100">
            <Bar w="w-32" h="h-3.5" tone="bg-blue-500" />
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 border border-blue-300 text-[10px] font-bold text-blue-700">
              {isApproved ? "[ĐANG GIAO DỊCH]" : "[NHÁP]"}
            </span>
          </div>
          {[1, 2, 3, 4].map((r) => (
            <div key={r} className="flex items-center justify-between py-1">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-200" />
              <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
            </div>
          ))}
          <div className="pt-2 border-t border-blue-100 space-y-2.5">
            {[1, 2].map((r) => (
              <div key={r} className="flex items-center justify-between py-1">
                <Bar w="w-20" h="h-2.5" tone="bg-blue-200" />
                <Bar w="w-24" h="h-2.5" tone="bg-blue-500" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function ProductsWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={2} fullBleed={fullBleed}>
      {/* Flush Header with top-level tabs */}
      <div className="bg-white border-b border-blue-200 px-6 pt-4">
        <div className="flex items-center justify-between gap-4 pb-3">
          <div className="space-y-2">
            <Bar w="w-44" h="h-5" tone="bg-blue-600" />
            <div className="flex items-center gap-4">
              <Bar w="w-16" h="h-2.5" tone="bg-blue-200" />
              <Bar w="w-16" h="h-2.5" tone="bg-blue-200" />
              <Bar w="w-28" h="h-2.5" tone="bg-blue-200" />
            </div>
          </div>
          <Btn label="[+ THÊM SẢN PHẨM]" />
        </div>

        <div className="flex items-center gap-6">
          {[0, 1].map((t) => (
            <div
              key={t}
              className={`py-2.5 flex items-center gap-1.5 border-b-2 ${
                t === 0 ? "border-blue-600" : "border-transparent"
              }`}
            >
              <Bar w="w-24" h="h-2.5" tone={t === 0 ? "bg-blue-600" : "bg-blue-200"} />
              <span className="w-5 h-4 rounded-full bg-blue-50 border border-blue-200" />
            </div>
          ))}
        </div>
      </div>

      {/* Main Card */}
      <div className="p-6">
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          {/* Status Tabs */}
          <div className="px-4 border-b border-blue-100 flex items-center gap-5 overflow-x-auto">
            {[0, 1, 2, 3, 4].map((t) => (
              <div
                key={t}
                className={`py-3 flex items-center gap-1.5 border-b-2 ${
                  t === 0 ? "border-blue-600" : "border-transparent"
                }`}
              >
                <Bar w={t === 0 ? "w-24" : "w-20"} h="h-2.5" tone={t === 0 ? "bg-blue-600" : "bg-blue-200"} />
                <span className="w-5 h-4 rounded-full bg-blue-50 border border-blue-200" />
              </div>
            ))}
          </div>

          {/* Filter + Search */}
          <div className="p-4 border-b border-blue-100 flex items-center gap-3">
            <div className="px-3 py-1.5 border border-blue-200 rounded-lg bg-blue-50 text-[10px] font-semibold text-blue-500 shrink-0">
              [LỌC SẢN PHẨM ▼]
            </div>
            <div className="flex-1 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
          </div>

          {/* 9-column Table */}
          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-3">[SẢN PHẨM]</span>
            <span className="col-span-2">[MÃ SP / SKU]</span>
            <span className="col-span-1 text-center">[LOẠI]</span>
            <span className="col-span-1">[NHÃN]</span>
            <span className="col-span-1">[DM]</span>
            <span className="col-span-1 text-center">[BH]</span>
            <span className="col-span-1 text-center">[TỒN]</span>
            <span className="col-span-1 text-center">[TT]</span>
            <span className="col-span-1 text-right">[NGÀY]</span>
          </div>

          {[1, 2, 3, 4, 5, 6].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
            >
              <div className="col-span-3 flex items-center gap-2.5">
                <ImageBox label="[IMG]" className="w-10 h-10 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Bar w="w-full" h="h-2.5" tone="bg-blue-500" />
                  <div className="w-20 h-3.5 rounded bg-blue-50 border border-blue-200" />
                </div>
              </div>
              <div className="col-span-2"><Bar w="w-24" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><div className="w-10 h-5 rounded bg-blue-50 border border-blue-200" /></div>
              <div className="col-span-1"><Bar w="w-12" h="h-2.5" tone="bg-blue-300" /></div>
              <div className="col-span-1"><Bar w="w-10" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><div className="w-9 h-6 rounded-full bg-blue-50 border border-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-6" h="h-3" tone="bg-blue-600" /></div>
              <div className="col-span-1 flex justify-center"><div className="w-16 h-6 rounded-full bg-blue-100 border border-blue-300" /></div>
              <div className="col-span-1 flex justify-end"><Bar w="w-12" h="h-2" tone="bg-blue-200" /></div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function AddProductWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-4xl bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[10px] font-bold text-blue-500">
              [IC]
            </div>
            <Bar w="w-64" h="h-4" tone="bg-blue-600" />
          </div>
          <div className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-blue-400">
            ✕
          </div>
        </div>

        {/* 4 Filter Pills */}
        <div className="px-6 py-3.5 border-b border-blue-100 flex items-center gap-2.5 flex-wrap">
          {[
            "[KHO CHƯA TRƯNG BÀY]",
            "[TẤT CẢ TRONG KHO]",
            "[ĐANG TRƯNG BÀY]",
            "[SẢN PHẨM MỚI]",
          ].map((pill, idx) => (
            <div
              key={pill}
              className={`px-3.5 py-1.5 rounded-lg text-[10px] font-semibold border ${
                idx === 3
                  ? "bg-blue-50 text-blue-700 border-blue-400"
                  : "bg-blue-50/50 text-blue-400 border-blue-200"
              }`}
            >
              {pill}
            </div>
          ))}
        </div>

        {/* Inner Form Card */}
        <div className="p-6">
          <div className="border border-blue-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-blue-100">
              <div className="w-5 h-5 rounded bg-blue-100 border border-blue-300" />
              <Bar w="w-52" h="h-3.5" tone="bg-blue-600" />
            </div>

            {/* 1. Tên sản phẩm */}
            <div className="space-y-1.5">
              <Bar w="w-36" h="h-2.5" tone="bg-blue-300" />
              <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                [TÊN SẢN PHẨM / DÒNG RAM]
              </div>
            </div>

            {/* 2 & 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {["[NHÃN HIỆU ▼]", "[CHUẨN RAM ▼]"].map((lbl) => (
                <div key={lbl} className="space-y-1.5">
                  <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
                  <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                    {lbl}
                  </div>
                </div>
              ))}
            </div>

            {/* 4 & 5 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {["[PHÂN LOẠI THIẾT BỊ ▼]", "[DUNG LƯỢNG RAM]"].map((lbl) => (
                <div key={lbl} className="space-y-1.5">
                  <Bar w="w-28" h="h-2.5" tone="bg-blue-300" />
                  <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                    {lbl}
                  </div>
                </div>
              ))}
            </div>

            {/* 6. Tốc độ Bus */}
            <div className="space-y-1.5">
              <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
              <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                [TỐC ĐỘ BUS]
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-5 flex items-center justify-end gap-2.5">
            <Btn label="[QUAY LẠI CHỌN TỪ KHO]" solid={false} />
            <Btn label="[XÁC NHẬN TẠO MẶT HÀNG]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ViewVariantWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={3} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 pt-4">
        <div className="flex items-center justify-between gap-4 pb-3 flex-wrap">
          <div className="space-y-2">
            <Bar w="w-36" h="h-5" tone="bg-blue-600" />
            <Bar w="w-28" h="h-2.5" tone="bg-blue-200" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Btn label="[KIỂM HÀNG]" />
            <Btn label="[XEM SẢN PHẨM]" />
            <Btn label="[TRỢ GIÚP]" solid={false} />
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="py-2.5 flex items-center gap-1.5 border-b-2 border-blue-600">
            <Bar w="w-28" h="h-2.5" tone="bg-blue-600" />
            <span className="w-5 h-4 rounded-full bg-blue-50 border border-blue-200" />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        <div className="space-y-1.5">
          <Bar w="w-32" h="h-2" tone="bg-blue-300" />
          <Bar w="w-80" h="h-5" tone="bg-blue-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
          {/* Left 1/4: Selected Variant */}
          <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
            <div className="text-[10px] font-bold text-blue-600">[SẢN PHẨM ĐÃ CHỌN (1)]</div>
            <div className="bg-blue-600 rounded-lg p-3 flex items-center gap-2.5 text-white">
              <ImageBox label="[IMG]" className="w-10 h-10 shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Bar w="w-full" h="h-2.5" tone="bg-white" />
                <Bar w="w-20" h="h-2" tone="bg-blue-200" />
              </div>
            </div>
          </div>

          {/* Right 3/4: 3 Cards + Bottom Actions */}
          <div className="lg:col-span-3 space-y-5">
            {/* Card 1: Phiên bản sản phẩm */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="sm:col-span-2 space-y-1.5">
                  <Bar w="w-32" h="h-2" tone="bg-blue-300" />
                  <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                    [TÊN PHIÊN BẢN SẢN PHẨM]
                  </div>
                </div>
                <div className="h-24 border border-dashed border-blue-300 rounded-xl bg-blue-50/40 flex flex-col items-center justify-center gap-1.5">
                  <ImageBox label="[IMG]" className="w-11 h-11" />
                  <span className="text-[9px] font-semibold text-blue-500">[ĐỔI ẢNH]</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["[MÃ SKU]", "[MÃ VẠCH]", "[KHỐI LƯỢNG (g)]", "[ĐƠN VỊ TÍNH]"].map((lbl) => (
                  <div key={lbl} className="space-y-1.5">
                    <Bar w="w-20" h="h-2" tone="bg-blue-300" />
                    <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                      {lbl}
                    </div>
                  </div>
                ))}
              </div>
              <div className="sm:w-1/2 space-y-1.5">
                <Bar w="w-28" h="h-2" tone="bg-blue-300" />
                <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                  [THỜI GIAN BẢO HÀNH ▼]
                </div>
              </div>
            </div>

            {/* Card 2: Giá sản phẩm */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
              <Bar w="w-28" h="h-3.5" tone="bg-blue-500" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <Bar w="w-20" h="h-2" tone="bg-blue-300" />
                  <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                    [GIÁ BÁN LẺ]
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["10%", "15%", "20%", "25%", "30%", "35%", "40%"].map((p) => (
                      <span
                        key={p}
                        className="px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-[9px] font-semibold text-blue-500"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  {["[GIÁ NIÊM YẾT]", "[GIÁ NHẬP THỰC TẾ]"].map((lbl) => (
                    <div key={lbl} className="space-y-1.5">
                      <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                      <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                        {lbl}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 3: Tồn kho */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3">
              <Bar w="w-20" h="h-3.5" tone="bg-blue-500" />
              <div className="border border-blue-200 rounded-lg overflow-hidden">
                <div className="grid grid-cols-9 gap-2 px-3 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[9px] font-bold text-blue-700 text-center">
                  <span className="text-left">[KHO]</span>
                  <span>[TỒN]</span>
                  <span>[BÁN]</span>
                  <span>[VỀ]</span>
                  <span>[GIAO]</span>
                  <span>[GD]</span>
                  <span>[MIN]</span>
                  <span>[MAX]</span>
                  <span>[KỆ LƯU]</span>
                </div>
                <div className="grid grid-cols-9 gap-2 px-3 py-3 items-center text-center">
                  <div className="text-left"><Bar w="w-14" h="h-2.5" tone="bg-blue-400" /></div>
                  <div className="h-7 border border-blue-200 rounded bg-blue-50/40" />
                  <div className="flex justify-center"><Bar w="w-5" h="h-2.5" tone="bg-blue-400" /></div>
                  <div className="flex justify-center"><Bar w="w-4" h="h-2" tone="bg-blue-200" /></div>
                  <div className="flex justify-center"><Bar w="w-4" h="h-2" tone="bg-blue-200" /></div>
                  <div className="flex justify-center"><Bar w="w-4" h="h-2" tone="bg-blue-200" /></div>
                  <div className="h-7 border border-blue-200 rounded bg-blue-50/40" />
                  <div className="h-7 border border-blue-200 rounded bg-blue-50/40" />
                  <div className="h-7 border border-blue-200 rounded bg-blue-50/40" />
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-1">
              <Btn label="[BỎ KHỎI DANH SÁCH XEM]" solid={false} />
              <div className="flex items-center gap-2">
                <Btn label="[HỦY]" solid={false} />
                <Btn label="[LƯU]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function StockCheckWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={4} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Bar w="w-20" h="h-2" tone="bg-blue-400" />
          <Bar w="w-40" h="h-5" tone="bg-blue-600" />
        </div>
        <Btn label="[+ TẠO PHIẾU KIỂM HÀNG]" />
      </div>

      {/* Centered List of Stock Check Cards */}
      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-3">
          {[1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div
              key={item}
              className="bg-white border border-blue-200 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center text-[9px] font-bold ${
                    item <= 4
                      ? "bg-blue-50 border-blue-300 text-blue-600"
                      : "bg-blue-50/60 border-blue-200 text-blue-400"
                  }`}
                >
                  [IC]
                </div>
                <div className="space-y-1.5">
                  <Bar w="w-24" h="h-3" tone="bg-blue-600" />
                  <Bar w="w-48" h="h-2" tone="bg-blue-200" />
                </div>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-[10px] font-semibold border ${
                  item <= 4
                    ? "bg-blue-100 border-blue-300 text-blue-700"
                    : "bg-blue-50 border-blue-200 text-blue-500"
                }`}
              >
                {item <= 4 ? "[ĐÃ CÂN BẰNG]" : "[ĐÃ KIỂM KHO]"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function CreateStockCheckWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={4} fullBleed={fullBleed}>
      {/* Flush Header with 4-step Stepper */}
      <div className="bg-white border-b border-blue-200 px-6 py-3.5 flex items-center justify-between gap-4">
        <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((step, idx) => (
            <div key={step} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <Bar w="w-16" h="h-2" tone={idx === 0 ? "bg-blue-600" : "bg-blue-200"} />
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                    idx === 0
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white border-blue-200 text-blue-400"
                  }`}
                >
                  {step}
                </div>
              </div>
              {idx < 3 && <div className="w-10 h-0.5 bg-blue-200 mt-3" />}
            </div>
          ))}
        </div>
        <div className="w-20" />
      </div>

      {/* Body */}
      <div className="p-6 max-w-5xl mx-auto space-y-5">
        <Bar w="w-48" h="h-5" tone="bg-blue-600" />

        {/* Card 1: Thông tin phiếu kiểm hàng */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3.5">
          <Bar w="w-44" h="h-3.5" tone="bg-blue-500" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {["[CHI NHÁNH KIỂM ▼]", "[NHÂN VIÊN KIỂM ▼]", "[GHI CHÚ]"].map((lbl) => (
              <div key={lbl} className="space-y-1.5">
                <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Danh sách sản phẩm */}
        <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
          <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
          <div className="h-9 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
            [TÌM KIẾM SẢN PHẨM TRONG DANH SÁCH]
          </div>
          <div className="border border-blue-200 rounded-lg overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
              <span className="col-span-1">[STT]</span>
              <span className="col-span-3">[MÃ SKU]</span>
              <span className="col-span-5">[TÊN SẢN PHẨM]</span>
              <span className="col-span-1 text-center">[ĐV]</span>
              <span className="col-span-1 text-center">[TỒN]</span>
              <span className="col-span-1 text-right">[✕]</span>
            </div>
            {[1, 2].map((r) => (
              <div
                key={r}
                className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-blue-100 last:border-b-0 items-center"
              >
                <div className="col-span-1"><Bar w="w-4" h="h-2.5" tone="bg-blue-300" /></div>
                <div className="col-span-3"><Bar w="w-28" h="h-2.5" tone="bg-blue-500" /></div>
                <div className="col-span-5"><Bar w="w-56" h="h-2.5" tone="bg-blue-400" /></div>
                <div className="col-span-1 flex justify-center"><Bar w="w-8" h="h-2" tone="bg-blue-200" /></div>
                <div className="col-span-1 flex justify-center"><Bar w="w-6" h="h-2.5" tone="bg-blue-600" /></div>
                <div className="col-span-1 flex justify-end text-[10px] text-blue-300 font-bold">✕</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Submit Button */}
        <div className="flex justify-end">
          <Btn label="[TẠO PHIẾU KIỂM HÀNG]" />
        </div>
      </div>
    </AdminShell>
  );
}

function StockReportWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={5} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1.5">
          <Bar w="w-20" h="h-2" tone="bg-blue-400" />
          <Bar w="w-40" h="h-5" tone="bg-blue-600" />
        </div>
        <div className="flex items-center gap-2">
          <Btn label="[XUẤT BÁO CÁO]" solid={false} />
          <Btn label="[IN BÁO CÁO]" solid={false} />
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        {/* Filter Bar Card */}
        <div className="bg-white border border-blue-200 rounded-xl p-3.5 flex items-center gap-2.5 flex-wrap">
          {["[DATE]", "[LOẠI RAM ▼]", "[NHÃN HIỆU ▼]", "[DANH MỤC ▼]", "[TÌNH TRẠNG ▼]"].map((f) => (
            <div
              key={f}
              className="h-8 px-3 border border-blue-200 rounded-lg bg-blue-50/60 flex items-center text-[10px] font-semibold text-blue-500"
            >
              {f}
            </div>
          ))}
          <div className="flex-1 min-w-44 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
            [SEARCH BAR]
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {["[TỔNG PHIÊN BẢN RAM]", "[TỔNG TỒN KHO]", "[GIÁ TRỊ TỒN KHO]"].map((k) => (
            <div key={k} className="bg-white border border-blue-200 rounded-xl p-4 space-y-2">
              <div className="text-[10px] font-semibold text-blue-400">{k}</div>
              <Bar w="w-28" h="h-5" tone="bg-blue-600" />
              <Bar w="w-24" h="h-2" tone="bg-blue-200" />
            </div>
          ))}
        </div>

        {/* Report Table Card */}
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-blue-100">
            <Bar w="w-48" h="h-3.5" tone="bg-blue-500" />
          </div>

          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-1">[STT]</span>
            <span className="col-span-4">[PHIÊN BẢN SẢN PHẨM]</span>
            <span className="col-span-2">[MÃ SKU]</span>
            <span className="col-span-1 text-center">[TỒN]</span>
            <span className="col-span-1 text-center">[TT]</span>
            <span className="col-span-1 text-right">[GIÁ TRỊ]</span>
            <span className="col-span-1 text-right">[VỐN]</span>
            <span className="col-span-1 text-right">[TỶ TRỌNG]</span>
          </div>

          {[72, 56, 38, 60, 48].map((pct, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 items-center"
            >
              <div className="col-span-1"><Bar w="w-4" h="h-2.5" tone="bg-blue-200" /></div>
              <div className="col-span-4 flex items-center gap-2.5">
                <ImageBox label="[IMG]" className="w-9 h-9 shrink-0" />
                <div className="space-y-1 flex-1">
                  <Bar w="w-full" h="h-2.5" tone="bg-blue-500" />
                  <div className="w-24 h-3.5 rounded bg-blue-50 border border-blue-200" />
                </div>
              </div>
              <div className="col-span-2"><Bar w="w-24" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-6" h="h-2.5" tone="bg-blue-600" /></div>
              <div className="col-span-1 flex justify-center"><div className="w-12 h-5 rounded-full bg-blue-100 border border-blue-300" /></div>
              <div className="col-span-1 flex justify-end"><Bar w="w-14" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-1 flex justify-end"><Bar w="w-12" h="h-2" tone="bg-blue-300" /></div>
              <div className="col-span-1 flex items-center justify-end gap-1.5">
                <div className="w-8 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${pct}%` }} />
                </div>
                <Bar w="w-6" h="h-2" tone="bg-blue-400" />
              </div>
            </div>
          ))}

          {/* Summary Footer Row */}
          <div className="grid grid-cols-12 gap-2 px-5 py-3.5 bg-blue-50/50 border-t border-blue-200 items-center">
            <div className="col-span-7"><Bar w="w-32" h="h-3" tone="bg-blue-600" /></div>
            <div className="col-span-1 flex justify-center"><Bar w="w-8" h="h-3" tone="bg-blue-600" /></div>
            <div className="col-span-1" />
            <div className="col-span-1 flex justify-end"><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
            <div className="col-span-1 flex justify-end"><Bar w="w-14" h="h-2.5" tone="bg-blue-400" /></div>
            <div className="col-span-1 flex justify-end"><Bar w="w-8" h="h-2.5" tone="bg-blue-600" /></div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function PosBranchWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={6} fullBleed={fullBleed}>
      <div className="min-h-[540px] flex flex-col items-center justify-center p-6 bg-blue-50/30">
        <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg p-7 space-y-5 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
              [L]
            </div>
            <Bar w="w-32" h="h-4" tone="bg-blue-600" />
          </div>
          <div className="flex justify-center">
            <Bar w="w-56" h="h-3" tone="bg-blue-300" />
          </div>
          <div className="h-10 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center justify-between text-[10px] text-blue-500 font-semibold">
            <span>[CHỌN CHI NHÁNH]</span>
            <span>▼</span>
          </div>
          <div className="flex justify-end">
            <Bar w="w-24" h="h-2" tone="bg-blue-400" />
          </div>
          <div className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold">
            [BÁN HÀNG]
          </div>
        </div>
        <div className="mt-4">
          <Bar w="w-48" h="h-2" tone="bg-blue-200" />
        </div>
      </div>
    </AdminShell>
  );
}

function PosSellWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={6} fullBleed={fullBleed}>
      {/* Blue Top Bar */}
      <div className="bg-blue-600 px-4 py-2.5 flex items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-2.5 flex-1">
          <span className="text-xs font-bold">←</span>
          <div className="w-64 h-8 bg-white rounded-lg px-3 flex items-center text-[10px] text-blue-400">
            [TÌM SẢN PHẨM / MÃ VẠCH]
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white text-blue-700 text-[10px] font-bold">
            [ĐƠN 1]
          </div>
          <span className="text-sm font-bold">+</span>
        </div>
        <div className="px-3 py-1 rounded bg-blue-700 text-[10px] font-semibold">
          [CHI NHÁNH]
        </div>
      </div>

      {/* Main Split: 2/3 Left | 1/3 Right */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 ${fullBleed ? "min-h-[calc(100vh-52px)]" : "min-h-[540px]"}`}>
        {/* Left 2/3 */}
        <div className="lg:col-span-2 flex flex-col border-r border-blue-200 bg-white">
          {/* Cart Table Header (8 cols) */}
          <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-1">[STT]</span>
            <span className="col-span-2">[MÃ HÀNG]</span>
            <span className="col-span-3">[TÊN SẢN PHẨM]</span>
            <span className="col-span-1">[ĐV]</span>
            <span className="col-span-1 text-center">[SL]</span>
            <span className="col-span-2 text-right">[ĐƠN GIÁ]</span>
            <span className="col-span-1 text-center">[CK]</span>
            <span className="col-span-1 text-right">[TT]</span>
          </div>

          {/* Empty Cart Area */}
          <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center gap-2 border-b border-blue-200 p-4">
            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-400">
              [IC]
            </div>
            <Bar w="w-64" h="h-2.5" tone="bg-blue-200" />
            <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
          </div>

          {/* Quick Product Picker Grid (2 rows = 11-12 cards) */}
          <div className="p-3 bg-blue-50/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
                {["[TẤT CẢ]", "[DDR4]", "[DDR5]"].map((t, i) => (
                  <Btn key={t} label={t} solid={i === 0} />
                ))}
              </div>
              <Bar w="w-16" h="h-2" tone="bg-blue-200" />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
                <div key={i} className="bg-white border border-blue-200 rounded-lg p-2 space-y-1.5">
                  <ImageBox label="[IMG]" className="h-12" />
                  <Bar w="w-full" h="h-2" tone="bg-blue-400" />
                  <div className="flex justify-between items-center pt-0.5">
                    <Bar w="w-10" h="h-2" tone="bg-blue-600" />
                    <Bar w="w-6" h="h-1.5" tone="bg-blue-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1/3 */}
        <div className="bg-white flex flex-col justify-between p-4 space-y-4">
          {/* Customer Section */}
          <div className="space-y-3">
            <div className="flex border-b border-blue-100 gap-4 text-[10px] font-bold">
              <span className="pb-2 border-b-2 border-blue-600 text-blue-700">[KHÁCH HÀNG]</span>
              <span className="pb-2 text-blue-300">[MỞ RỘNG]</span>
            </div>
            <div className="h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [TÌM KHÁCH HÀNG]
            </div>
            {[1, 2, 3].map((r) => (
              <div key={r} className="flex justify-between">
                <Bar w="w-16" h="h-2" tone="bg-blue-200" />
                <Bar w="w-10" h="h-2" tone="bg-blue-300" />
              </div>
            ))}
          </div>

          {/* Payment Summary Section */}
          <div className="space-y-3 pt-3 border-t border-blue-100">
            <div className="flex border-b border-blue-100 gap-4 text-[10px] font-bold">
              <span className="pb-2 border-b-2 border-blue-600 text-blue-700">[THANH TOÁN]</span>
              <span className="pb-2 text-blue-300">[KHUYẾN MÃI]</span>
            </div>
            {[1, 2, 3].map((r) => (
              <div key={r} className="flex justify-between items-center">
                <Bar w="w-20" h="h-2.5" tone="bg-blue-200" />
                <Bar w="w-16" h="h-5" tone="bg-blue-50 border border-blue-200" />
              </div>
            ))}
            <div className="flex justify-between items-center pt-1">
              <Bar w="w-24" h="h-3" tone="bg-blue-600" />
              <Bar w="w-16" h="h-3.5" tone="bg-blue-600" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-8 border border-blue-200 rounded-lg bg-blue-50/50 px-2 flex items-center text-[9px] text-blue-500">
                [TIỀN MẶT ▼]
              </div>
              <div className="h-8 border border-blue-200 rounded-lg bg-blue-50/50 px-2 flex items-center text-[9px] text-blue-400">
                [TIỀN KHÁCH ĐƯA]
              </div>
            </div>
            <div className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold text-center">
              [THANH TOÁN (F1)]
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function PosInvoiceWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Success Header */}
        <div className="bg-blue-50 px-5 py-3.5 border-b border-blue-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
              ✓
            </span>
            <Bar w="w-36" h="h-3" tone="bg-blue-600" />
          </div>
          <span className="text-xs font-bold text-blue-400">✕</span>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-4">
          <div className="flex flex-col items-center gap-1.5 pb-3 border-b border-dashed border-blue-200">
            <Bar w="w-48" h="h-4" tone="bg-blue-600" />
            <Bar w="w-40" h="h-2" tone="bg-blue-200" />
            <Bar w="w-28" h="h-2" tone="bg-blue-200" />
            <div className="pt-2 flex flex-col items-center gap-1.5">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
              <Bar w="w-28" h="h-2" tone="bg-blue-300" />
            </div>
          </div>

          <div className="space-y-2 pb-3 border-b border-dashed border-blue-200">
            {[1, 2, 3, 4].map((r) => (
              <div key={r} className="flex gap-2">
                <Bar w="w-20" h="h-2" tone="bg-blue-200" />
                <Bar w="w-36" h="h-2" tone="bg-blue-400" />
              </div>
            ))}
          </div>

          <div className="space-y-2 pb-3 border-b border-dashed border-blue-200">
            <div className="grid grid-cols-6 gap-2 text-[9px] font-bold text-blue-600 pb-1 border-b border-blue-100">
              <span className="col-span-3">[SẢN PHẨM]</span>
              <span className="text-center">[SL]</span>
              <span className="text-right">[ĐG]</span>
              <span className="text-right">[TT]</span>
            </div>
            <div className="grid grid-cols-6 gap-2 items-center py-1">
              <div className="col-span-3 space-y-1">
                <Bar w="w-full" h="h-2.5" tone="bg-blue-500" />
                <Bar w="w-24" h="h-1.5" tone="bg-blue-200" />
              </div>
              <div className="flex justify-center"><Bar w="w-4" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="flex justify-end"><Bar w="w-12" h="h-2" tone="bg-blue-300" /></div>
              <div className="flex justify-end"><Bar w="w-12" h="h-2.5" tone="bg-blue-600" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between"><Bar w="w-24" h="h-2" tone="bg-blue-200" /><Bar w="w-16" h="h-2.5" tone="bg-blue-400" /></div>
            <div className="flex justify-between"><Bar w="w-28" h="h-3" tone="bg-blue-600" /><Bar w="w-20" h="h-3.5" tone="bg-blue-600" /></div>
            <div className="flex justify-between"><Bar w="w-32" h="h-2" tone="bg-blue-200" /><Bar w="w-16" h="h-2" tone="bg-blue-300" /></div>
          </div>

          <div className="pt-2 flex justify-center">
            <Bar w="w-44" h="h-2" tone="bg-blue-200" />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-blue-50/40 border-t border-blue-100 flex justify-end gap-2">
          <Btn label="[ĐÓNG]" solid={false} />
          <Btn label="[IN HÓA ĐƠN]" />
        </div>
      </div>
    </div>
  );
}

function CreateOnlineOrderWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={6} fullBleed={fullBleed}>
      {/* Flush Header with 5-step Stepper & Dropdown */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />

        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((step, idx) => (
            <div key={step} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                    idx === 0
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white border-blue-200 text-blue-400"
                  }`}
                >
                  {idx === 0 ? "✓" : step}
                </div>
                <Bar w="w-10" h="h-2" tone={idx === 0 ? "bg-blue-600" : "bg-blue-200"} />
              </div>
              {idx < 4 && <div className="w-8 h-0.5 bg-blue-200 mb-3" />}
            </div>
          ))}
        </div>

        <div className="relative">
          <div className="flex items-center">
            <div className="px-3.5 py-2 rounded-l-lg bg-blue-600 text-white text-[10px] font-bold">
              [ĐẶT HÀNG &amp; DUYỆT]
            </div>
            <div className="px-2 py-2 rounded-r-lg bg-blue-700 text-white text-[10px] font-bold border-l border-blue-500">
              ▼
            </div>
          </div>
          <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-blue-200 rounded-lg shadow-lg p-1.5 space-y-1 z-20">
            <div className="px-2.5 py-1.5 rounded"><Bar w="w-24" h="h-2.5" tone="bg-blue-300" /></div>
            <div className="px-2.5 py-1.5 rounded bg-blue-50"><Bar w="w-32" h="h-2.5" tone="bg-blue-600" /></div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        <Bar w="w-36" h="h-5" tone="bg-blue-600" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 space-y-5">
            {/* Customer Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
                <Bar w="w-20" h="h-2.5" tone="bg-blue-300" />
              </div>
              <div className="h-9 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                [TÌM KIẾM KHÁCH HÀNG]
              </div>
            </div>

            {/* Product Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3">
              <Bar w="w-32" h="h-3.5" tone="bg-blue-500" />
              <div className="h-9 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                [TÌM KIẾM SẢN PHẨM]
              </div>
              <div className="h-28 border border-dashed border-blue-200 rounded-lg bg-blue-50/30 flex items-center justify-center text-[10px] text-blue-400 font-semibold">
                [DANH SÁCH SẢN PHẨM TRONG ĐƠN]
              </div>
              <div className="flex justify-end">
                <div className="w-56 space-y-2">
                  <div className="flex justify-between"><Bar w="w-16" h="h-2" tone="bg-blue-200" /><Bar w="w-14" h="h-2" tone="bg-blue-300" /></div>
                  <div className="flex justify-between"><Bar w="w-24" h="h-3" tone="bg-blue-600" /><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
                </div>
              </div>
            </div>

            {/* Payment Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 flex items-center justify-between">
              <Bar w="w-28" h="h-3.5" tone="bg-blue-500" />
              <div className="w-60 h-9 border border-blue-200 rounded-lg bg-blue-50/60 px-3 flex items-center justify-between text-[10px] text-blue-400">
                <span>[HÌNH THỨC THANH TOÁN]</span>
                <span>▼</span>
              </div>
            </div>

            {/* Delivery & Carrier Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
              <Bar w="w-44" h="h-3.5" tone="bg-blue-500" />
              <div className="flex gap-3 border-b border-blue-100 pb-2 text-[10px] font-bold">
                <span className="text-blue-600">[ĐẨY QUA HÃNG VẬN CHUYỂN]</span>
                <span className="text-blue-300">[NHẬN TẠI CỬA HÀNG]</span>
              </div>
              <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 space-y-1.5">
                <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
                <Bar w="w-48" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">[TIỀN THU HỘ]</div>
                <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">[KHỐI LƯỢNG]</div>
              </div>
              <div className="space-y-2 pt-1">
                <Bar w="w-44" h="h-2.5" tone="bg-blue-500" />
                {[0, 1, 2].map((r) => (
                  <div key={r} className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full border ${r === 0 ? "bg-blue-600 border-blue-600" : "border-blue-300"}`} />
                    <Bar w="w-48" h="h-2" tone={r === 0 ? "bg-blue-500" : "bg-blue-200"} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 1/3 */}
          <div className="space-y-5">
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3.5">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
              {["[CHI NHÁNH ▼]", "[CHÍNH SÁCH GIÁ ▼]", "[ÁP DỤNG THUẾ ▼]"].map((lbl) => (
                <div key={lbl} className="space-y-1.5">
                  <Bar w="w-20" h="h-2" tone="bg-blue-300" />
                  <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
                    {lbl}
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-2.5">
              <Bar w="w-20" h="h-3" tone="bg-blue-500" />
              <div className="h-20 bg-blue-50/50 border border-blue-200 rounded-lg p-3 text-[10px] text-blue-400">
                [GHI CHÚ ĐƠN HÀNG]
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function SalesOrderDetailWireframe({ fullBleed = false, isApproved = false }) {
  const activeStep = isApproved ? 1 : 0;
  return (
    <AdminShell activeIndex={6} fullBleed={fullBleed}>
      {/* Flush Header with 5-step Stepper */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1.5">
          <Bar w="w-16" h="h-2" tone="bg-blue-400" />
          <div className="flex items-center gap-3">
            <Bar w="w-28" h="h-5" tone="bg-blue-600" />
            <Bar w="w-24" h="h-2" tone="bg-blue-200" />
          </div>
          <div className="flex items-center gap-3 pt-0.5">
            <Bar w="w-20" h="h-2" tone="bg-blue-300" />
            <Bar w="w-24" h="h-2" tone="bg-blue-300" />
          </div>
        </div>

        {/* 5-step stepper */}
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((step, idx) => {
            const done = idx <= activeStep;
            return (
              <div key={step} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                      done
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white border-blue-200 text-blue-400"
                    }`}
                  >
                    {done ? "✓" : ""}
                  </div>
                  <Bar w="w-10" h="h-2" tone={done ? "bg-blue-600" : "bg-blue-200"} />
                </div>
                {idx < 4 && (
                  <div className={`w-8 h-0.5 mb-3 ${idx < activeStep ? "bg-blue-600" : "bg-blue-200"}`} />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {!isApproved ? (
            <>
              <Btn label="[SỬA ĐƠN]" solid={false} />
              <Btn label="[DUYỆT ĐƠN]" />
            </>
          ) : (
            <div className="w-32" />
          )}
        </div>
      </div>

      {/* Body: 2/3 Left | 1/3 Right */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-5">
          {/* Thông tin khách hàng */}
          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
              <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
            </div>
            <Bar w="w-36" h="h-3" tone="bg-blue-600" />
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-blue-100">
              {["[ĐỊA CHỈ GIAO HÀNG]", "[HOÁ ĐƠN ĐẾN]"].map((t) => (
                <div key={t} className="space-y-1.5">
                  <div className="text-[10px] font-bold text-blue-400">{t}</div>
                  <Bar w="w-20" h="h-2" tone="bg-blue-300" />
                  <Bar w="w-24" h="h-2" tone="bg-blue-200" />
                  <Bar w="w-40" h="h-2" tone="bg-blue-200" />
                </div>
              ))}
            </div>
          </div>

          {/* Thông tin sản phẩm */}
          <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-blue-100">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
            </div>
            <div className="grid grid-cols-12 gap-2 px-5 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
              <span className="col-span-2">[SKU]</span>
              <span className="col-span-4">[SẢN PHẨM]</span>
              <span className="col-span-2 text-right">[ĐƠN GIÁ]</span>
              <span className="col-span-1 text-center">[SL]</span>
              <span className="col-span-1 text-center">[CK]</span>
              <span className="col-span-2 text-right">[THÀNH TIỀN]</span>
            </div>
            <div className="grid grid-cols-12 gap-2 px-5 py-4 border-b border-blue-100 items-center">
              <div className="col-span-2"><Bar w="w-20" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-4"><Bar w="w-44" h="h-3" tone="bg-blue-500" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-2.5" tone="bg-blue-300" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-4" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-6" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
            </div>
            <div className="p-5 flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between"><Bar w="w-20" h="h-2" tone="bg-blue-200" /><Bar w="w-16" h="h-2" tone="bg-blue-400" /></div>
                <div className="flex justify-between"><Bar w="w-20" h="h-2" tone="bg-blue-200" /><Bar w="w-12" h="h-2" tone="bg-blue-300" /></div>
                <div className="flex justify-between"><Bar w="w-28" h="h-2" tone="bg-blue-200" /><Bar w="w-14" h="h-2" tone="bg-blue-300" /></div>
                <div className="flex justify-between pt-2 border-t border-blue-100"><Bar w="w-24" h="h-3" tone="bg-blue-600" /><Bar w="w-20" h="h-3.5" tone="bg-blue-600" /></div>
              </div>
            </div>
          </div>

          {isApproved && (
            <>
              <div className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500">[IC]</div>
                  <div className="space-y-1.5">
                    <Bar w="w-24" h="h-3" tone="bg-blue-500" />
                    <Bar w="w-44" h="h-2" tone="bg-blue-200" />
                  </div>
                </div>
                <Btn label="[XÁC NHẬN THANH TOÁN]" solid={false} />
              </div>

              <div className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500">[IC]</div>
                  <div className="space-y-1.5">
                    <Bar w="w-24" h="h-3" tone="bg-blue-500" />
                    <Bar w="w-36" h="h-2" tone="bg-blue-200" />
                  </div>
                </div>
                <Btn label="[ĐÓNG GÓI]" />
              </div>
            </>
          )}
        </div>

        {/* Right 1/3 */}
        <div className="space-y-5">
          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-blue-100">
              <Bar w="w-32" h="h-3.5" tone="bg-blue-500" />
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 border border-blue-300 text-[10px] font-bold text-blue-700">
                {isApproved ? "[ĐANG GIAO DỊCH]" : "[ĐẶT HÀNG]"}
              </span>
            </div>
            {[1, 2, 3, 4].map((r) => (
              <div key={r} className="flex justify-between py-0.5">
                <Bar w="w-24" h="h-2" tone="bg-blue-200" />
                <Bar w="w-20" h="h-2" tone="bg-blue-400" />
              </div>
            ))}
          </div>

          <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-2.5">
            <Bar w="w-36" h="h-3" tone="bg-blue-500" />
            <Bar w="w-40" h="h-2" tone="bg-blue-200" />
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function CustomerReturnsWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={7} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4">
        <Bar w="w-36" h="h-5" tone="bg-blue-600" />
        <Btn label="[TRẢ HÀNG]" />
      </div>

      {/* Main Card */}
      <div className="p-6">
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          <div className="px-5 border-b border-blue-100 flex items-center gap-6">
            <div className="py-3 border-b-2 border-blue-600">
              <Bar w="w-28" h="h-2.5" tone="bg-blue-600" />
            </div>
          </div>

          {/* Filter + Search */}
          <div className="p-4 border-b border-blue-100 flex items-center gap-3">
            <div className="px-3 py-1.5 border border-blue-200 rounded-lg bg-blue-50 text-[10px] font-semibold text-blue-500 shrink-0">
              [LỌC ĐƠN HÀNG ▼]
            </div>
            <div className="flex-1 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
          </div>

          {/* 9-col Table */}
          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-1">[MÃ TRẢ]</span>
            <span className="col-span-1">[MÃ ĐƠN]</span>
            <span className="col-span-2">[KHÁCH HÀNG]</span>
            <span className="col-span-1">[TRẠNG THÁI]</span>
            <span className="col-span-2">[HOÀN TIỀN]</span>
            <span className="col-span-1 text-right">[TỔNG TIỀN]</span>
            <span className="col-span-1">[NGÀY]</span>
            <span className="col-span-2">[LÝ DO TRẢ]</span>
            <span className="col-span-1 text-right">[🗑]</span>
          </div>

          {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
            >
              <div className="col-span-1"><Bar w="w-12" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-1"><Bar w="w-12" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-2"><Bar w="w-24" h="h-2.5" tone="bg-blue-300" /></div>
              <div className="col-span-1"><Bar w="w-12" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-2"><Bar w="w-16" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-1 flex justify-end"><Bar w="w-14" h="h-2.5" tone="bg-blue-600" /></div>
              <div className="col-span-1"><Bar w="w-14" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-2"><Bar w="w-28" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-end">
                <span className="w-4 h-4 rounded bg-blue-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function SelectReturnOrderWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-4xl bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between">
          <Bar w="w-44" h="h-4" tone="bg-blue-600" />
          <span className="text-xs font-bold text-blue-400">✕</span>
        </div>

        {/* Filter Row */}
        <div className="px-6 py-3.5 border-b border-blue-100 flex items-center gap-2.5 flex-wrap">
          <div className="h-8 w-32 border border-blue-200 rounded-lg bg-blue-50/50 px-2 flex items-center text-[10px] text-blue-400">[TỪ NGÀY]</div>
          <div className="h-8 w-32 border border-blue-200 rounded-lg bg-blue-50/50 px-2 flex items-center text-[10px] text-blue-400">[ĐẾN NGÀY]</div>
          <div className="flex-1 min-w-44 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
            [MÃ ĐƠN, KHÁCH HÀNG...]
          </div>
          <Btn label="[TÌM KIẾM]" />
        </div>

        {/* 5-col Table */}
        <div className="grid grid-cols-12 gap-2 px-6 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
          <span className="col-span-2">[MÃ ĐƠN HÀNG]</span>
          <span className="col-span-3">[NGÀY TẠO]</span>
          <span className="col-span-2">[NHÂN VIÊN]</span>
          <span className="col-span-3">[KHÁCH HÀNG]</span>
          <span className="col-span-2 text-right">[TỔNG TIỀN]</span>
        </div>

        {[1, 2, 3, 4, 5, 6, 7].map((row) => (
          <div
            key={row}
            className="grid grid-cols-12 gap-2 px-6 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
          >
            <div className="col-span-2"><Bar w="w-20" h="h-2.5" tone="bg-blue-600" /></div>
            <div className="col-span-3"><Bar w="w-28" h="h-2" tone="bg-blue-200" /></div>
            <div className="col-span-2"><Bar w="w-14" h="h-2" tone="bg-blue-300" /></div>
            <div className="col-span-3"><Bar w="w-32" h="h-2.5" tone="bg-blue-400" /></div>
            <div className="col-span-2 flex justify-end"><Bar w="w-20" h="h-3" tone="bg-blue-600" /></div>
          </div>
        ))}

        <div className="px-6 py-3 bg-blue-50/30 border-t border-blue-100">
          <Bar w="w-48" h="h-2" tone="bg-blue-200" />
        </div>
      </div>
    </div>
  );
}

function CreateCustomerReturnWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={7} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4">
        <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
        <Btn label="[TẠO ĐƠN TRẢ HÀNG]" />
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        <Bar w="w-44" h="h-5" tone="bg-blue-600" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 space-y-5">
            {/* Order & Reason Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3.5">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-600" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Bar w="w-20" h="h-2" tone="bg-blue-300" />
                  <div className="h-9 border border-blue-300 rounded-lg bg-blue-50/50 px-3 flex items-center justify-between text-[10px] text-blue-500">
                    <span>[CHỌN LÝ DO]</span>
                    <span>▼</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                  <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center text-[10px] text-blue-400">
                    [NGÀY CHỨNG TỪ]
                  </div>
                </div>
              </div>
            </div>

            {/* Product Info & Refund Card */}
            <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-blue-100">
                <Bar w="w-36" h="h-3.5" tone="bg-blue-500" />
              </div>
              <div className="grid grid-cols-12 gap-2 px-5 py-2.5 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700 items-center">
                <span className="col-span-1"><span className="w-3.5 h-3.5 rounded bg-blue-600 inline-block" /></span>
                <span className="col-span-2">[MÃ SKU]</span>
                <span className="col-span-4">[TÊN SẢN PHẨM]</span>
                <span className="col-span-2 text-center">[GIÁ TRẢ]</span>
                <span className="col-span-1 text-center">[SL]</span>
                <span className="col-span-2 text-right">[THÀNH TIỀN]</span>
              </div>
              <div className="grid grid-cols-12 gap-2 px-5 py-4 border-b border-blue-100 items-center">
                <div className="col-span-1"><span className="w-3.5 h-3.5 rounded bg-blue-600 inline-block" /></div>
                <div className="col-span-2"><Bar w="w-20" h="h-2" tone="bg-blue-400" /></div>
                <div className="col-span-4 space-y-1">
                  <Bar w="w-40" h="h-2.5" tone="bg-blue-500" />
                  <Bar w="w-24" h="h-2" tone="bg-blue-200" />
                </div>
                <div className="col-span-2"><div className="h-7 border border-blue-200 rounded bg-blue-50/40" /></div>
                <div className="col-span-1"><div className="h-7 border border-blue-200 rounded bg-blue-50/40" /></div>
                <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
              </div>
              <div className="px-5 py-4 border-b border-blue-100 flex justify-end">
                <div className="w-56 space-y-2">
                  <div className="flex justify-between"><Bar w="w-16" h="h-2" tone="bg-blue-200" /><Bar w="w-6" h="h-2.5" tone="bg-blue-400" /></div>
                  <div className="flex justify-between"><Bar w="w-28" h="h-3" tone="bg-blue-600" /><Bar w="w-20" h="h-3.5" tone="bg-blue-600" /></div>
                </div>
              </div>
              <div className="px-5 py-4 border-b border-blue-100 flex items-center justify-between">
                <Bar w="w-24" h="h-3" tone="bg-blue-500" />
                <div className="w-56 h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center justify-between text-[10px] text-blue-400">
                  <span>[HÌNH THỨC HOÀN TIỀN]</span>
                  <span>▼</span>
                </div>
              </div>
              <div className="px-5 py-3.5 flex items-center justify-between">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-blue-300" />
                  <Bar w="w-28" h="h-2.5" tone="bg-blue-300" />
                </div>
              </div>
            </div>
          </div>

          {/* Right 1/3 */}
          <div className="space-y-5">
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-2.5">
              <Bar w="w-24" h="h-3" tone="bg-blue-500" />
              <Bar w="w-32" h="h-3" tone="bg-blue-600" />
              <Bar w="w-24" h="h-2" tone="bg-blue-200" />
            </div>
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-2.5">
              <Bar w="w-20" h="h-3" tone="bg-blue-500" />
              <div className="h-20 border border-blue-200 rounded-lg bg-blue-50/50 p-3 text-[10px] text-blue-400">
                [GHI CHÚ ĐƠN TRẢ HÀNG]
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function DebtTrackingWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={8} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4">
        <Bar w="w-40" h="h-5" tone="bg-blue-600" />
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {["[PHẢI THU KHÁCH HÀNG]", "[ĐƠN TRẢ GÓP]", "[PHẢI TRẢ NCC]"].map((k) => (
            <div key={k} className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="text-[10px] font-semibold text-blue-400">{k}</div>
                <Bar w="w-32" h="h-5" tone="bg-blue-600" />
                <Bar w="w-28" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-500 shrink-0">
                [IC]
              </div>
            </div>
          ))}
        </div>

        {/* Main Card */}
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          <div className="px-5 border-b border-blue-100 flex items-center gap-6">
            {[0, 1].map((t) => (
              <div
                key={t}
                className={`py-3 border-b-2 ${
                  t === 0 ? "border-blue-600" : "border-transparent"
                }`}
              >
                <Bar w="w-32" h="h-2.5" tone={t === 0 ? "bg-blue-600" : "bg-blue-200"} />
              </div>
            ))}
          </div>

          <div className="p-4 border-b border-blue-100 flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-52 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
            <div className="h-8 px-3 border border-blue-200 rounded-lg bg-blue-50/60 flex items-center text-[10px] font-semibold text-blue-500">
              [ĐANG CÒN NỢ ▼]
            </div>
          </div>

          {/* 8-col Table */}
          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-1">[MÃ ĐƠN]</span>
            <span className="col-span-2">[KHÁCH HÀNG]</span>
            <span className="col-span-2">[HÌNH THỨC]</span>
            <span className="col-span-2 text-right">[TỔNG ĐƠN]</span>
            <span className="col-span-1 text-right">[ĐÃ THU]</span>
            <span className="col-span-2 text-right">[CÒN NỢ]</span>
            <span className="col-span-1 text-center">[TT]</span>
            <span className="col-span-1 text-right">[THAO TÁC]</span>
          </div>

          {[1, 2, 3, 4, 5, 6].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center"
            >
              <div className="col-span-1"><Bar w="w-14" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-2 space-y-1">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
                <Bar w="w-16" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="col-span-2 space-y-1">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
                <Bar w="w-16" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-2.5" tone="bg-blue-400" /></div>
              <div className="col-span-1 flex justify-end"><Bar w="w-10" h="h-2.5" tone="bg-blue-300" /></div>
              <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-2.5" tone="bg-blue-600" /></div>
              <div className="col-span-1 flex justify-center"><div className="w-14 h-5 rounded-full bg-blue-100 border border-blue-300" /></div>
              <div className="col-span-1 flex justify-end"><Btn label="[THU NỢ]" /></div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function DebtModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-600">$</span>
            <Bar w="w-40" h="h-3.5" tone="bg-blue-600" />
          </div>
          <span className="text-xs font-bold text-blue-400">✕</span>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3.5 space-y-2">
            {[1, 2, 3].map((r) => (
              <div key={r} className="flex justify-between">
                <Bar w="w-20" h="h-2" tone="bg-blue-200" />
                <Bar w="w-20" h="h-2.5" tone={r === 3 ? "bg-blue-600" : "bg-blue-400"} />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Bar w="w-28" h="h-2.5" tone="bg-blue-300" />
            <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SỐ TIỀN THANH TOÁN]
            </div>
          </div>

          <div className="space-y-1.5">
            <Bar w="w-20" h="h-2.5" tone="bg-blue-300" />
            <div className="h-9 bg-blue-50/50 border border-blue-200 rounded-lg px-3 flex items-center justify-between text-[10px] text-blue-400">
              <span>[HÌNH THỨC]</span>
              <span>▼</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Btn label="[HỦY]" solid={false} />
            <Btn label="[XÁC NHẬN]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PromotionsWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={9} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <Bar w="w-44" h="h-5" tone="bg-blue-600" />
        <div className="flex items-center gap-2">
          <Btn label="[TẠO FLASH SALE XẢ KHO]" solid={false} />
          <Btn label="[+ TẠO KHUYẾN MÃI]" />
        </div>
      </div>

      <div className="p-6">
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-blue-100 flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-52 h-8 bg-blue-50/70 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
            <div className="h-8 px-3 border border-blue-200 rounded-lg bg-blue-50/60 flex items-center text-[10px] font-semibold text-blue-500">
              [TẤT CẢ TRẠNG THÁI ▼]
            </div>
          </div>

          <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-blue-50/70 border-b border-blue-100 text-[10px] font-bold text-blue-700">
            <span className="col-span-1">[MÃ CT]</span>
            <span className="col-span-3">[TÊN CHƯƠNG TRÌNH]</span>
            <span className="col-span-3">[PHƯƠNG THỨC ÁP DỤNG]</span>
            <span className="col-span-1 text-center">[ƯU ĐÃI]</span>
            <span className="col-span-1 text-center">[DÙNG]</span>
            <span className="col-span-2 text-center">[TRẠNG THÁI]</span>
            <span className="col-span-1 text-right">[THAO TÁC]</span>
          </div>

          {[1, 2, 3, 4, 5, 6].map((r) => (
            <div key={r} className="grid grid-cols-12 gap-2 px-5 py-3.5 border-b border-blue-100 last:border-b-0 items-center">
              <div className="col-span-1"><Bar w="w-12" h="h-2.5" tone="bg-blue-500" /></div>
              <div className="col-span-3 space-y-1">
                <Bar w="w-40" h="h-2.5" tone="bg-blue-400" />
                <Bar w="w-32" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="col-span-3"><Bar w="w-40" h="h-2" tone="bg-blue-200" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-10" h="h-2.5" tone="bg-blue-600" /></div>
              <div className="col-span-1 flex justify-center"><Bar w="w-8" h="h-2" tone="bg-blue-300" /></div>
              <div className="col-span-2 flex justify-center"><div className="w-20 h-5 rounded-full bg-blue-50 border border-blue-200" /></div>
              <div className="col-span-1 flex justify-end gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-blue-100" />
                <span className="w-3.5 h-3.5 rounded-full bg-blue-100" />
                <span className="w-3.5 h-3.5 rounded-full bg-blue-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function PromoFormWireframe({ fullBleed = false, mode = "flash" }) {
  return (
    <AdminShell activeIndex={9} fullBleed={fullBleed}>
      {/* Flush Header */}
      <div className="bg-white border-b border-blue-200 px-6 py-4 flex items-center justify-between gap-4">
        <Bar w="w-32" h="h-2.5" tone="bg-blue-400" />
        <div className="flex items-center gap-2">
          <Btn label="[LƯU NHÁP]" solid={false} />
          <Btn label="[LƯU VÀ KÍCH HOẠT]" />
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        <Bar w="w-56" h="h-5" tone="bg-blue-600" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 bg-white border border-blue-200 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {["[TÊN CHƯƠNG TRÌNH]", "[SỐ LƯỢNG ÁP DỤNG]", "[MÃ CHƯƠNG TRÌNH]", "[PHƯƠNG THỨC KHUYẾN MÃI ▼]"].map((lbl) => (
                <div key={lbl} className="space-y-1.5">
                  <Bar w="w-28" h="h-2" tone="bg-blue-300" />
                  <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center text-[10px] text-blue-400">
                    {lbl}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <Bar w="w-16" h="h-2" tone="bg-blue-300" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center text-[10px] text-blue-400">
                [MÔ TẢ CHƯƠNG TRÌNH]
              </div>
            </div>

            {mode === "flash" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {["[NHÓM RAM XẢ KHO ▼]", "[SỐ NGÀY LƯU KHO]", "[CHIẾT KHẤU %]"].map((lbl) => (
                    <div key={lbl} className="space-y-1.5">
                      <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                      <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center text-[10px] text-blue-400">
                        {lbl}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                  <Bar w="w-48" h="h-2.5" tone="bg-blue-600" />
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6].map((tag) => (
                      <span key={tag} className="h-6 w-36 rounded bg-white border border-blue-300" />
                    ))}
                  </div>
                </div>
              </>
            )}

            {mode === "discount" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["[GIÁ TỪ]", "[GIẢM TỐI ĐA]", "[CHIẾT KHẤU %]"].map((lbl) => (
                  <div key={lbl} className="space-y-1.5">
                    <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                    <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center text-[10px] text-blue-400">
                      {lbl}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {mode === "gift" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["[SẢN PHẨM MUA ▼]", "[SẢN PHẨM TẶNG ▼]"].map((lbl) => (
                  <div key={lbl} className="border border-blue-200 rounded-xl p-3.5 space-y-2.5">
                    <Bar w="w-24" h="h-2" tone="bg-blue-400" />
                    <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/50 px-3 flex items-center text-[10px] text-blue-400">
                      {lbl}
                    </div>
                    <div className="flex justify-between items-center">
                      <Bar w="w-16" h="h-2" tone="bg-blue-200" />
                      <div className="w-16 h-7 border border-blue-200 rounded bg-blue-50/40" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right 1/3 */}
          <div className="space-y-4">
            {["[THỜI GIAN ÁP DỤNG]", "[CỬA HÀNG ÁP DỤNG]", "[NGUỒN ĐƠN HÀNG]", "[ĐỐI TƯỢNG KHÁCH HÀNG]"].map((c) => (
              <div key={c} className="bg-white border border-blue-200 rounded-xl p-4 space-y-2.5">
                <div className="text-[10px] font-bold text-blue-600">{c}</div>
                <div className="h-8 border border-blue-200 rounded-lg bg-blue-50/50" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function PromoTypeModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg overflow-visible">
        <div className="px-5 py-4 border-b border-blue-100 flex items-center justify-between">
          <Bar w="w-44" h="h-3.5" tone="bg-blue-600" />
          <span className="text-xs font-bold text-blue-400">✕</span>
        </div>
        <div className="p-5 space-y-5">
          <div className="relative">
            <div className="h-10 border-2 border-blue-500 rounded-lg bg-blue-50/40 px-3 flex items-center justify-between text-[10px] text-blue-600 font-semibold">
              <span>[CHỌN LOẠI KHUYẾN MÃI]</span>
              <span>▼</span>
            </div>
            {/* Open dropdown options */}
            <div className="mt-1 border border-blue-300 rounded-lg bg-white shadow-md overflow-hidden">
              <div className="px-3 py-2 bg-blue-600">
                <Bar w="w-32" h="h-2.5" tone="bg-white" />
              </div>
              <div className="px-3 py-2 border-t border-blue-100">
                <Bar w="w-36" h="h-2.5" tone="bg-blue-300" />
              </div>
              <div className="px-3 py-2 border-t border-blue-100">
                <Bar w="w-40" h="h-2.5" tone="bg-blue-300" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Btn label="[THOÁT]" solid={false} />
            <Btn label="[CHỌN]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminStorefrontWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={10} fullBleed={fullBleed}>
      <StorefrontBody showUser={false} />
    </AdminShell>
  );
}

function AdminCartWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={10} fullBleed={fullBleed}>
      <CartBody accountLabel="[QUẢN TRỊ VIÊN]" />
    </AdminShell>
  );
}

function LoginModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-sm bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Top Blue Header */}
        <div className="bg-blue-700 px-6 py-5 text-white relative flex flex-col items-center space-y-2">
          <span className="absolute right-4 top-3 text-xs font-bold text-blue-200">[X]</span>
          <div className="px-3 py-1 border border-blue-300 rounded text-xs font-bold">
            [LOGO]
          </div>
          <Bar w="w-40" h="h-2" tone="bg-blue-200" />
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 bg-blue-50 p-1 rounded-xl border border-blue-100">
            <div className="py-1.5 rounded-lg bg-white text-center text-[10px] font-bold text-blue-600 shadow-sm">
              [ĐĂNG NHẬP]
            </div>
            <div className="py-1.5 rounded-lg text-center text-[10px] font-bold text-blue-400">
              [ĐĂNG KÝ]
            </div>
          </div>

          <div className="space-y-1.5">
            <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
            <div className="h-9 border-2 border-blue-500 rounded-lg bg-blue-50/50 px-3 flex items-center gap-2">
              <span className="text-[9px] font-bold text-blue-500">[IC]</span>
              <Bar w="w-24" h="h-2.5" tone="bg-blue-500" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              <span className="text-[9px] font-bold text-blue-600">[QUÊN TÀI KHOẢN?]</span>
            </div>
            <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              </div>
              <span className="text-[9px] font-bold text-blue-400">[IC]</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold text-center">
              [ĐĂNG NHẬP]
            </div>
            <div className="py-2.5 rounded-lg border border-blue-300 bg-blue-50 text-blue-600 text-xs font-bold text-center">
              [ĐĂNG KÝ]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisterModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Top Blue Header */}
        <div className="bg-blue-700 px-6 py-5 text-white relative flex flex-col items-center space-y-2">
          <span className="absolute right-4 top-3 text-xs font-bold text-blue-200">[X]</span>
          <div className="px-3 py-1 border border-blue-300 rounded text-xs font-bold">
            [LOGO]
          </div>
          <Bar w="w-48" h="h-2" tone="bg-blue-200" />
        </div>

        {/* Form */}
        <div className="p-6 space-y-3.5">
          <div className="grid grid-cols-2 gap-1.5 bg-blue-50 p-1 rounded-xl border border-blue-100">
            <div className="py-1.5 rounded-lg text-center text-[10px] font-bold text-blue-400">
              [ĐĂNG NHẬP]
            </div>
            <div className="py-1.5 rounded-lg bg-white text-center text-[10px] font-bold text-blue-600 shadow-sm">
              [ĐĂNG KÝ]
            </div>
          </div>

          <div className="space-y-1">
            <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
            <div className="h-9 border-2 border-blue-500 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
              <span className="text-[9px] font-bold text-blue-500">[IC]</span>
              <span>[HỌ VÀ TÊN *]</span>
            </div>
          </div>

          <div className="space-y-1">
            <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
            <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
              <span className="text-[9px] font-bold text-blue-400">[IC]</span>
              <span>[TÊN ĐĂNG NHẬP *]</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                <span>[SỐ ĐIỆN THOẠI]</span>
              </div>
            </div>
            <div className="space-y-1">
              <Bar w="w-12" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-300 rounded-lg bg-blue-50 px-3 flex items-center gap-2 text-[10px] text-blue-500">
                <span className="text-[9px] font-bold text-blue-500">[IC]</span>
                <span>[EMAIL]</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Bar w="w-16" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-300 rounded-lg bg-blue-50 px-3 flex items-center gap-2">
                <span className="text-[9px] font-bold text-blue-500">[IC]</span>
                <Bar w="w-16" h="h-2.5" tone="bg-blue-500" />
              </div>
            </div>
            <div className="space-y-1">
              <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center justify-between text-[10px] text-blue-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                  <span>[XÁC NHẬN MK]</span>
                </div>
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
              </div>
            </div>
          </div>

          <div className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold text-center">
            [ĐĂNG KÝ TÀI KHOẢN]
          </div>
        </div>
      </div>
    </div>
  );
}

function HomeGuestWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-white overflow-hidden ${
        fullBleed ? "min-h-screen w-full" : "border-2 border-blue-200 rounded-lg shadow-sm"
      }`}
    >
      <StorefrontBody showUser={false} />
    </div>
  );
}

function CustomerOrderDetailWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-white overflow-hidden ${
        fullBleed ? "min-h-screen w-full" : "border-2 border-blue-200 rounded-lg shadow-sm"
      }`}
    >
      {/* Storefront Navbar */}
      <div className="px-8 py-3.5 border-b border-blue-100 flex items-center justify-between gap-4 bg-white">
        <div className="px-2.5 py-1 border border-blue-400 rounded text-[11px] font-bold text-blue-700">
          [LOGO]
        </div>
        <div className="flex-1 max-w-md h-8 bg-blue-50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
          [SEARCH BAR]
        </div>
        <div className="flex items-center gap-3">
          <Bar w="w-14" h="h-2.5" tone="bg-blue-300" />
          <Btn label="[GIỎ HÀNG]" />
          <Btn label="[TÀI KHOẢN ▼]" solid={false} />
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 bg-blue-50/40 space-y-5">
        {/* Top Action Row */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-blue-500">←</span>
            <Bar w="w-40" h="h-2.5" tone="bg-blue-400" />
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full border border-red-300 bg-red-50 text-[9px] font-bold text-red-500">
              [HỦY ĐƠN]
            </span>
            <span className="px-3 py-1 rounded-full border border-blue-300 bg-blue-100 text-[9px] font-bold text-blue-700">
              [CHỜ DUYỆT]
            </span>
          </div>
        </div>

        {/* Main Order Detail Card */}
        <div className="bg-white border border-blue-200 rounded-2xl p-6 space-y-6">
          {/* Order Header */}
          <div className="flex items-start justify-between flex-wrap gap-4 pb-4 border-b border-blue-100">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <Bar w="w-20" h="h-4" tone="bg-blue-700" />
                <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-600">
                  [MÃ ĐƠN]
                </span>
              </div>
              <Bar w="w-32" h="h-2" tone="bg-blue-300" />
            </div>
            <div className="text-right space-y-1.5 flex flex-col items-end">
              <Bar w="w-20" h="h-2" tone="bg-blue-300" />
              <Bar w="w-28" h="h-5" tone="bg-blue-600" />
            </div>
          </div>

          {/* 5-Step Order Progress */}
          <div className="grid grid-cols-5 gap-2 py-2">
            {[1, 2, 3, 4, 5].map((step) => {
              const active = step === 1;
              return (
                <div key={step} className="flex flex-col items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      active
                        ? "bg-blue-600 text-white"
                        : "bg-blue-50 border border-blue-200 text-blue-400"
                    }`}
                  >
                    {active ? "✓" : step}
                  </div>
                  <Bar w="w-14" h="h-2" tone={active ? "bg-blue-600" : "bg-blue-200"} />
                </div>
              );
            })}
          </div>

          {/* 2-Column Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Receiver Info */}
            <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/30 space-y-3">
              <Bar w="w-36" h="h-2.5" tone="bg-blue-500" />
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((row) => (
                  <div key={row} className="flex items-center gap-2.5">
                    <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                    <Bar w={row === 1 ? "w-28" : row === 3 ? "w-36" : "w-24"} h="h-2.5" tone={row === 1 ? "bg-blue-600" : "bg-blue-300"} />
                  </div>
                ))}
              </div>
            </div>

            {/* Payment & Shipping Info */}
            <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/30 space-y-3">
              <Bar w="w-40" h="h-2.5" tone="bg-blue-500" />
              <div className="space-y-2.5">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                      <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                    </div>
                    <Bar w={row === 2 ? "w-24" : "w-16"} h="h-2.5" tone={row === 2 ? "bg-blue-500" : "bg-blue-600"} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Ordered Products Card */}
          <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/30 space-y-3">
            <Bar w="w-32" h="h-2.5" tone="bg-blue-500" />
            <div className="flex items-center justify-between gap-4 py-2 border-b border-blue-100">
              <div className="space-y-1.5">
                <Bar w="w-56" h="h-3" tone="bg-blue-600" />
                <Bar w="w-44" h="h-2" tone="bg-blue-200" />
              </div>
              <Bar w="w-20" h="h-3" tone="bg-blue-600" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <Bar w="w-16" h="h-2" tone="bg-blue-300" />
                <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              </div>
              <div className="flex items-center justify-between">
                <Bar w="w-28" h="h-2" tone="bg-blue-300" />
                <Bar w="w-16" h="h-2.5" tone="bg-blue-400" />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-blue-100">
                <Bar w="w-24" h="h-3" tone="bg-blue-700" />
                <Bar w="w-24" h="h-3.5" tone="bg-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreatePurchaseReturnWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={1} fullBleed={fullBleed}>
      <div className="p-6 space-y-5 bg-blue-50/40">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-blue-500">‹</span>
              <Bar w="w-28" h="h-2" tone="bg-blue-400" />
            </div>
            <Bar w="w-60" h="h-5" tone="bg-blue-700" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Btn label="[IN MÃ ĐƠN]" solid={false} />
            <Btn label="[+ TẠO ĐƠN HOÀN TRẢ]" solid={false} />
            <Btn label="[HOÀN TẤT]" />
            <span className="text-[10px] font-semibold text-blue-400 px-2">[? TRỢ GIÚP]</span>
          </div>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 space-y-5">
            {/* Return Items Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
              <Bar w="w-36" h="h-3.5" tone="bg-blue-600" />

              <div className="border-t border-blue-100 pt-3 space-y-3">
                <div className="grid grid-cols-12 gap-2 text-[9px] font-bold text-blue-400">
                  <div className="col-span-3">MÃ SKU</div>
                  <div className="col-span-4">TÊN SẢN PHẨM</div>
                  <div className="col-span-2 text-right">GIÁ TRẢ</div>
                  <div className="col-span-1 text-center">SL</div>
                  <div className="col-span-2 text-right">THÀNH TIỀN</div>
                </div>
                <div className="grid grid-cols-12 gap-2 items-center py-2 border-t border-blue-50">
                  <div className="col-span-3"><Bar w="w-24" h="h-2.5" tone="bg-blue-400" /></div>
                  <div className="col-span-4"><Bar w="w-36" h="h-2.5" tone="bg-blue-600" /></div>
                  <div className="col-span-2 flex justify-end"><Bar w="w-14" h="h-2.5" tone="bg-blue-500" /></div>
                  <div className="col-span-1 flex justify-center">
                    <div className="h-7 w-10 border border-blue-200 rounded bg-blue-50/40 flex items-center justify-center text-[10px] font-bold text-blue-600">
                      1
                    </div>
                  </div>
                  <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
                </div>
              </div>

              <div className="w-60 ml-auto space-y-2 pt-3 border-t border-blue-100">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                    <Bar w={i === 1 ? "w-16" : "w-8"} h="h-2" tone="bg-blue-400" />
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 border-t border-blue-100">
                  <Bar w="w-28" h="h-3" tone="bg-blue-600" />
                  <Bar w="w-20" h="h-3.5" tone="bg-blue-600" />
                </div>
              </div>
            </div>

            {/* Refund from Supplier Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-5 space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-blue-600">[IC]</span>
                  <Bar w="w-48" h="h-3" tone="bg-blue-600" />
                </div>
                <span className="px-3 py-1 rounded-full border border-blue-200 bg-blue-50 text-[9px] font-bold text-blue-600">
                  [✓ NCC ĐÃ HOÀN TIỀN]
                </span>
              </div>

              <div className="space-y-1.5">
                <Bar w="w-28" h="h-2" tone="bg-blue-400" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-500">
                    <span>₫</span>
                    <Bar w="w-20" h="h-2.5" tone="bg-blue-600" />
                  </div>
                  <div className="h-9 border border-blue-200 rounded-lg bg-white px-3 flex items-center justify-between text-[10px] text-blue-500">
                    <Bar w="w-24" h="h-2.5" tone="bg-blue-500" />
                    <span>▼</span>
                  </div>
                </div>
                <Bar w="w-36" h="h-2" tone="bg-blue-300" />
              </div>
            </div>
          </div>

          {/* Right 1/3 */}
          <div className="space-y-4">
            <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-2">
              <Bar w="w-24" h="h-2" tone="bg-blue-300" />
              <Bar w="w-36" h="h-3" tone="bg-blue-600" />
            </div>
            <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-2">
              <Bar w="w-32" h="h-2" tone="bg-blue-300" />
              <Bar w="w-28" h="h-3" tone="bg-blue-600" />
            </div>
            <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-2">
              <Bar w="w-24" h="h-2" tone="bg-blue-300" />
              <div className="h-20 border border-blue-200 rounded-lg bg-blue-50/40 p-2.5">
                <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function PurchaseOrderDetailStatusWireframe({ fullBleed = false, mode = "returned" }) {
  const isCompleted = mode === "completed";
  return (
    <AdminShell activeIndex={1} fullBleed={fullBleed}>
      <div className="p-6 space-y-5 bg-blue-50/40">
        {/* Header + 4-step Progress */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-blue-500">←</span>
              <Bar w="w-24" h="h-2" tone="bg-blue-400" />
            </div>
            <Bar w="w-28" h="h-5" tone="bg-blue-700" />
            <Bar w="w-24" h="h-2" tone="bg-blue-300" />
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((s, idx) => (
              <div key={s} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center">
                    ✓
                  </div>
                  <Bar w="w-12" h="h-2" tone="bg-blue-500" />
                </div>
                {idx < 3 && <div className="w-8 h-0.5 bg-blue-500 -mt-3" />}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Btn label="[IN ĐƠN NHẬP]" solid={false} />
            <Btn label="[THÊM THAO TÁC ▼]" solid={false} />
          </div>
        </div>

        {/* 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 space-y-4">
            {/* Supplier Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-blue-600">[IC]</span>
                <Bar w="w-36" h="h-3" tone="bg-blue-600" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {[0, 1].map((col) => (
                  <div key={col} className="space-y-1.5">
                    <Bar w="w-28" h="h-2" tone="bg-blue-300" />
                    <Bar w="w-20" h="h-2.5" tone="bg-blue-500" />
                    <Bar w="w-24" h="h-2" tone="bg-blue-200" />
                    <Bar w="w-40" h="h-2" tone="bg-blue-200" />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Table Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
              <Bar w="w-32" h="h-3" tone="bg-blue-600" />
              <div className="grid grid-cols-12 gap-2 pt-2 border-t border-blue-100 text-[9px] font-bold text-blue-400">
                <div className="col-span-3">MÃ SKU</div>
                <div className="col-span-4">TÊN SẢN PHẨM</div>
                <div className="col-span-2 text-right">ĐƠN GIÁ</div>
                <div className="col-span-1 text-center">SL</div>
                <div className="col-span-2 text-right">THÀNH TIỀN</div>
              </div>
              <div className="grid grid-cols-12 gap-2 py-2 border-t border-blue-50 items-center">
                <div className="col-span-3"><Bar w="w-24" h="h-2.5" tone="bg-blue-400" /></div>
                <div className="col-span-4"><Bar w="w-36" h="h-2.5" tone="bg-blue-600" /></div>
                <div className="col-span-2 flex justify-end"><Bar w="w-14" h="h-2.5" tone="bg-blue-500" /></div>
                <div className="col-span-1 text-center text-[10px] font-bold text-blue-500">1</div>
                <div className="col-span-2 flex justify-end"><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
              </div>
              <div className="w-52 ml-auto space-y-1.5 pt-2 border-t border-blue-100">
                <div className="flex justify-between"><Bar w="w-20" h="h-2" tone="bg-blue-300" /><Bar w="w-16" h="h-2.5" tone="bg-blue-500" /></div>
                <div className="flex justify-between"><Bar w="w-24" h="h-2" tone="bg-blue-300" /><Bar w="w-10" h="h-2" tone="bg-blue-300" /></div>
                <div className="flex justify-between pt-1.5 border-t border-blue-100"><Bar w="w-24" h="h-3" tone="bg-blue-700" /><Bar w="w-16" h="h-3" tone="bg-blue-600" /></div>
              </div>
            </div>

            {/* Payment / Refund Confirmed Banner */}
            <div className="bg-white border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <Bar w="w-56" h="h-2.5" tone="bg-blue-600" />
              </div>
              <Bar w="w-24" h="h-2" tone="bg-blue-300" />
            </div>

            {/* Import Receipt Card */}
            <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-blue-600">[IC]</span>
                <Bar w="w-20" h="h-3" tone="bg-blue-600" />
              </div>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <Bar w="w-16" h="h-2.5" tone="bg-blue-600" />
                  <span className="px-2 py-0.5 rounded-full border border-blue-200 bg-blue-50 text-[8px] font-bold text-blue-600">
                    {isCompleted ? "[ĐÃ NHẬP HÀNG ▼]" : "[HOÀN TRẢ TOÀN BỘ ▼]"}
                  </span>
                </div>
                <span className="text-[9px] font-bold text-blue-500">[IN PHIẾU NHẬP KHO]</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Bar w="w-28" h="h-2" tone="bg-blue-300" />
                  <Bar w="w-32" h="h-2" tone="bg-blue-200" />
                  <Bar w="w-36" h="h-2" tone="bg-blue-400" />
                </div>
                <div className="space-y-1.5">
                  <Bar w="w-24" h="h-2.5" tone="bg-blue-500" />
                </div>
              </div>
            </div>

            {/* Return Card (collapsed button for completed, full details for returned) */}
            {isCompleted ? (
              <div className="bg-white border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-blue-600">[IC]</span>
                  <Bar w="w-20" h="h-3" tone="bg-blue-600" />
                </div>
                <Btn label="[HOÀN TRẢ]" solid={false} />
              </div>
            ) : (
              <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-blue-600">[IC]</span>
                  <Bar w="w-20" h="h-3" tone="bg-blue-600" />
                </div>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <Bar w="w-56" h="h-2.5" tone="bg-blue-600" />
                  </div>
                  <span className="text-[9px] font-bold text-blue-500">[IN PHIẾU HOÀN TRẢ NCC]</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <Bar w="w-32" h="h-2" tone="bg-blue-300" />
                    <Bar w="w-28" h="h-2" tone="bg-blue-400" />
                    <Bar w="w-36" h="h-2" tone="bg-blue-300" />
                    <Bar w="w-24" h="h-2" tone="bg-blue-200" />
                  </div>
                  <div className="space-y-1.5">
                    <Bar w="w-28" h="h-2.5" tone="bg-blue-500" />
                    <Bar w="w-24" h="h-2" tone="bg-blue-300" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right 1/3 */}
          <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-blue-100">
              <Bar w="w-28" h="h-3" tone="bg-blue-600" />
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 border border-blue-200 text-[9px] font-bold text-blue-700">
                {isCompleted ? "[• HOÀN THÀNH]" : "[• ĐÃ HOÀN TRẢ]"}
              </span>
            </div>
            {[1, 2, 3, 4, 5, 6].map((row) => (
              <div key={row} className="flex items-center justify-between">
                <Bar w="w-20" h="h-2" tone="bg-blue-300" />
                <Bar w={row >= 5 ? "w-24" : "w-16"} h="h-2.5" tone={row >= 5 ? "bg-blue-600" : "bg-blue-500"} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function ChangePasswordModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              [NV]
            </div>
            <div className="space-y-1.5">
              <Bar w="w-32" h="h-3.5" tone="bg-blue-600" />
              <Bar w="w-24" h="h-2" tone="bg-blue-300" />
            </div>
          </div>
          <span className="text-xs font-bold text-blue-400">[X]</span>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1.5 bg-blue-50 p-1 rounded-xl border border-blue-100">
            <div className="py-1.5 rounded-lg text-center text-[10px] font-bold text-blue-400">
              [THÔNG TIN CÁ NHÂN]
            </div>
            <div className="py-1.5 rounded-lg bg-white text-center text-[10px] font-bold text-blue-600 shadow-sm">
              [ĐỔI MẬT KHẨU]
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-5 space-y-3.5">
          <div className="space-y-1">
            <Bar w="w-28" h="h-2" tone="bg-blue-300" />
            <div className="flex items-center gap-2">
              <div className="flex-1 h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                <span>[EMAIL NHẬN MÃ]</span>
              </div>
              <Btn label="[GỬI MÃ]" solid={false} />
            </div>
          </div>

          <div className="space-y-1">
            <Bar w="w-24" h="h-2" tone="bg-blue-300" />
            <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
              <span className="text-[9px] font-bold text-blue-400">[IC]</span>
              <span>[MÃ XÁC NHẬN OTP]</span>
            </div>
          </div>

          {["[MẬT KHẨU HIỆN TẠI]", "[MẬT KHẨU MỚI]", "[XÁC NHẬN MẬT KHẨU MỚI]"].map((label, idx) => (
            <div key={label} className="space-y-1">
              <Bar w="w-28" h="h-2" tone="bg-blue-300" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center justify-between text-[10px] text-blue-400">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                  <span>{label}</span>
                </div>
                {idx === 0 && <span className="text-[9px] font-bold text-blue-400">[IC]</span>}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-blue-100 flex justify-end gap-2">
            <Btn label="[ĐÓNG]" solid={false} />
            <Btn label="[CẬP NHẬT MẬT KHẨU]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ForgotPasswordModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-sm bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-blue-700 px-6 py-5 text-white relative flex flex-col items-center space-y-2">
          <span className="absolute right-4 top-3 text-xs font-bold text-blue-200">[X]</span>
          <div className="px-3 py-1 border border-blue-300 rounded text-xs font-bold">[LOGO]</div>
          <Bar w="w-44" h="h-2" tone="bg-blue-200" />
        </div>

        <div className="p-6 space-y-3.5">
          <div className="space-y-1">
            <Bar w="w-28" h="h-2" tone="bg-blue-400" />
            <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
              <span className="text-[9px] font-bold text-blue-400">[IC]</span>
              <span>[TÊN ĐĂNG NHẬP / SĐT *]</span>
            </div>
          </div>

          <div className="space-y-1">
            <Bar w="w-28" h="h-2" tone="bg-blue-400" />
            <div className="flex items-center gap-2">
              <div className="flex-1 h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center gap-2 text-[10px] text-blue-400">
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                <span>[EMAIL NHẬN MÃ *]</span>
              </div>
              <Btn label="[GỬI MÃ]" solid={false} />
            </div>
          </div>

          {["[MÃ XÁC NHẬN OTP *]", "[MẬT KHẨU MỚI *]", "[XÁC NHẬN MẬT KHẨU MỚI *]"].map((label, idx) => (
            <div key={label} className="space-y-1">
              <Bar w="w-32" h="h-2" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center justify-between text-[10px] text-blue-400">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                  <span>{label}</span>
                </div>
                {idx === 1 && <span className="text-[9px] font-bold text-blue-400">[IC]</span>}
              </div>
            </div>
          ))}

          <div className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold text-center">
            [TẠO MẬT KHẨU MỚI]
          </div>
          <div className="text-center text-[10px] font-bold text-blue-500">
            ← [QUAY LẠI ĐĂNG NHẬP]
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductDetailBody({ accountLabel = "[TÀI KHOẢN ▼]" }) {
  return (
    <>
      {/* Storefront Navbar */}
      <div className="px-8 py-3.5 border-b border-blue-100 flex items-center justify-between gap-4 bg-white">
        <div className="px-2.5 py-1 border border-blue-400 rounded text-[11px] font-bold text-blue-700">
          [LOGO]
        </div>
        <div className="flex-1 max-w-md h-8 bg-blue-50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
          [SEARCH BAR]
        </div>
        <div className="flex items-center gap-3">
          <Bar w="w-14" h="h-2.5" tone="bg-blue-300" />
          <Btn label="[GIỎ HÀNG]" />
          <Btn label={accountLabel} solid={false} />
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 bg-blue-50/40 space-y-6">
        {/* Back link */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-blue-500">←</span>
          <Bar w="w-36" h="h-2.5" tone="bg-blue-400" />
        </div>

        {/* Product Overview Card */}
        <div className="bg-white border border-blue-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6 flex items-center justify-center">
            <ImageBox label="[PRODUCT IMAGE]" className="w-full h-64" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded bg-blue-600 text-[9px] font-bold text-white">[DDR4]</span>
              <span className="px-2.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-[9px] font-semibold text-blue-600">[DÀNH CHO PC]</span>
              <span className="px-2.5 py-0.5 rounded bg-blue-100 text-[9px] font-bold text-blue-700">[CÒN HÀNG]</span>
            </div>

            <div className="space-y-2">
              <Bar w="w-full" h="h-5" tone="bg-blue-600" />
              <Bar w="w-1/2" h="h-5" tone="bg-blue-600" />
            </div>

            <div className="flex items-baseline gap-3">
              <Bar w="w-28" h="h-6" tone="bg-blue-600" />
              <Bar w="w-20" h="h-3" tone="bg-blue-200" />
              <Bar w="w-20" h="h-2.5" tone="bg-blue-300" />
            </div>

            <div className="space-y-1.5">
              <Bar w="w-full" h="h-2.5" tone="bg-blue-200" />
              <Bar w="w-2/3" h="h-2.5" tone="bg-blue-200" />
            </div>

            <div className="space-y-2.5 pt-1">
              <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
              <div className="grid grid-cols-2 gap-2.5">
                {["[THƯƠNG HIỆU]", "[DUNG LƯỢNG]", "[TỐC ĐỘ BUS]", "[BẢO HÀNH]"].map((s) => (
                  <div key={s} className="border border-blue-200 rounded-lg bg-blue-50/40 px-3 py-2 flex items-center gap-2">
                    <span className="text-[9px] font-semibold text-blue-400">{s}:</span>
                    <Bar w="w-14" h="h-2.5" tone="bg-blue-500" />
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full py-3 rounded-xl bg-blue-600 text-white text-xs font-bold text-center">
              [THÊM VÀO GIỎ HÀNG]
            </div>
          </div>
        </div>

        {/* Product Description Card */}
        <div className="bg-white border border-blue-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-blue-600">[IC]</span>
            <Bar w="w-32" h="h-4" tone="bg-blue-600" />
          </div>
          <Bar w="w-2/3" h="h-2.5" tone="bg-blue-200" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((f) => (
              <div key={f} className="border border-blue-200 rounded-xl p-4 bg-blue-50/40 flex items-start gap-2.5">
                <span className="text-[9px] font-bold text-blue-600 shrink-0">[IC]</span>
                <div className="space-y-1.5 flex-1">
                  <Bar w="w-28" h="h-2.5" tone="bg-blue-500" />
                  <Bar w="w-full" h="h-2" tone="bg-blue-200" />
                  <Bar w="w-4/5" h="h-2" tone="bg-blue-200" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Product Reviews Card */}
        <div className="bg-white border border-blue-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-blue-600">[IC]</span>
              <Bar w="w-36" h="h-4" tone="bg-blue-600" />
            </div>
            <div className="border border-blue-200 rounded-lg px-3 py-1.5 bg-blue-50/40 flex items-center gap-2">
              <span className="text-xs font-bold text-blue-600">0.0</span>
              <span className="text-[10px] text-blue-300">★★★★★</span>
              <Bar w="w-16" h="h-2" tone="bg-blue-200" />
            </div>
          </div>

          <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/40 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
                <span className="text-xs text-blue-500">★★★★★</span>
              </div>
              <div className="h-8 w-44 border border-blue-200 rounded-lg bg-white px-3 flex items-center">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-300" />
              </div>
            </div>
            <div className="flex gap-3 items-center">
              <div className="flex-1 h-9 border border-blue-200 rounded-lg bg-white px-3 flex items-center text-[10px] text-blue-400">
                [NHẬN XÉT SẢN PHẨM]
              </div>
              <Btn label="[GỬI ĐÁNH GIÁ]" />
            </div>
          </div>

          <div className="py-3 flex justify-center">
            <Bar w="w-44" h="h-2.5" tone="bg-blue-200" />
          </div>
        </div>
      </div>

      <StorefrontFooter />
    </>
  );
}

function CustomerProductDetailWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-white overflow-hidden ${
        fullBleed ? "min-h-screen w-full" : "border-2 border-blue-200 rounded-lg shadow-sm"
      }`}
    >
      <ProductDetailBody accountLabel="[TÀI KHOẢN ▼]" />
    </div>
  );
}

function AdminProductDetailWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={10} fullBleed={fullBleed}>
      <ProductDetailBody accountLabel="[QUẢN TRỊ VIÊN]" />
    </AdminShell>
  );
}

function AddSupplierModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-lg bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between">
          <Bar w="w-40" h="h-4" tone="bg-blue-600" />
          <span className="text-xs font-bold text-blue-400">[X]</span>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-red-500">*</span>
                <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
              </div>
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
                [TÊN NHÀ CUNG CẤP]
              </div>
            </div>
            <div className="space-y-1.5">
              <Bar w="w-12" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
                [EMAIL]
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
                [SỐ ĐIỆN THOẠI]
              </div>
            </div>
            <div className="space-y-1.5">
              <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
                [NHÓM NCC]
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-bold text-red-500">*</span>
              <Bar w="w-14" h="h-2.5" tone="bg-blue-400" />
            </div>
            <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
              [ĐỊA CHỈ]
            </div>
          </div>

          <div className="space-y-1.5">
            <Bar w="w-16" h="h-2.5" tone="bg-blue-400" />
            <div className="h-9 border border-blue-200 rounded-lg bg-white px-3 flex items-center justify-between text-[10px] text-blue-500">
              <Bar w="w-28" h="h-2.5" tone="bg-blue-500" />
              <span>▼</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <Btn label="[THOÁT]" solid={false} />
            <Btn label="[THÊM]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PermissionCheckboxesGrid({ checkedIndices = [0, 2, 6, 7, 9] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => {
        const checked = checkedIndices.includes(idx);
        return (
          <div
            key={idx}
            className={`h-8 rounded-lg border px-2.5 flex items-center gap-2 ${
              checked ? "border-blue-400 bg-blue-50" : "border-blue-200 bg-white"
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[8px] font-bold shrink-0 ${
                checked ? "bg-blue-600 text-white" : "border border-blue-300 bg-white"
              }`}
            >
              {checked ? "✓" : ""}
            </span>
            <Bar w={idx % 2 === 0 ? "w-24" : "w-20"} h="h-2" tone={checked ? "bg-blue-600" : "bg-blue-300"} />
          </div>
        );
      })}
    </div>
  );
}

function PermissionsWireframe({ fullBleed = false }) {
  return (
    <AdminShell activeIndex={9} fullBleed={fullBleed}>
      <div className="p-6 space-y-5 bg-blue-50/40">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-blue-600">[IC]</span>
            <Bar w="w-52" h="h-5" tone="bg-blue-600" />
          </div>
          <Btn label="[+ THÊM TÀI KHOẢN]" />
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <div key={k} className="bg-white border border-blue-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
                <span className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[9px] font-bold text-blue-600">
                  [IC]
                </span>
              </div>
              <Bar w="w-10" h="h-6" tone="bg-blue-700" />
              <Bar w="w-40" h="h-2" tone="bg-blue-200" />
            </div>
          ))}
        </div>

        {/* Tabs & Filter Bar */}
        <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
          <div className="flex gap-2 flex-wrap">
            {["[TẤT CẢ TÀI KHOẢN]", "[ADMIN]", "[NHÂN VIÊN]", "[KHÁCH HÀNG]"].map((t, i) => (
              <Btn key={t} label={t} solid={i === 0} />
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[200px] h-8 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
              [SEARCH BAR]
            </div>
            <div className="h-8 w-36 border border-blue-200 rounded-lg bg-white px-3 flex items-center justify-between text-[10px] text-blue-500">
              <span>[TRẠNG THÁI]</span>
              <span>▼</span>
            </div>
          </div>
        </div>

        {/* Accounts Table */}
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-blue-100 flex items-center gap-2">
            <Bar w="w-32" h="h-3" tone="bg-blue-600" />
            <Bar w="w-16" h="h-2.5" tone="bg-blue-300" />
          </div>
          <div className="px-4 py-2.5 border-b border-blue-100 bg-blue-50/50 grid grid-cols-12 gap-2 text-[9px] font-bold text-blue-500">
            <div className="col-span-1">STT</div>
            <div className="col-span-3">TÀI KHOẢN</div>
            <div className="col-span-2">LOẠI</div>
            <div className="col-span-3">QUYỀN HẠN</div>
            <div className="col-span-1">TRẠNG THÁI</div>
            <div className="col-span-2 text-right">THAO TÁC</div>
          </div>
          {[1, 2, 3, 4].map((r) => (
            <div key={r} className="px-4 py-3 border-b border-blue-50 grid grid-cols-12 gap-2 items-center">
              <div className="col-span-1 text-[10px] text-blue-400">{r}</div>
              <div className="col-span-3 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                  [AV]
                </div>
                <div className="space-y-1 flex-1">
                  <Bar w="w-24" h="h-2.5" tone="bg-blue-600" />
                  <Bar w="w-28" h="h-2" tone="bg-blue-200" />
                </div>
              </div>
              <div className="col-span-2 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded-full bg-blue-100 text-[9px] font-bold text-blue-700">
                  {r === 1 ? "[ADMIN]" : r === 4 ? "[KHÁCH]" : "[NHÂN VIÊN]"}
                </span>
                <Bar w="w-16" h="h-2" tone="bg-blue-200" />
              </div>
              <div className="col-span-3 flex flex-wrap gap-1">
                {r === 1 ? (
                  <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[8px] font-semibold text-blue-600">
                    [TOÀN QUYỀN]
                  </span>
                ) : (
                  <>
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-[8px] text-blue-500">[QUYỀN 1]</span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-[8px] text-blue-500">[QUYỀN 2]</span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-[8px] font-bold text-blue-600">[+N]</span>
                  </>
                )}
              </div>
              <div className="col-span-1">
                <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[8px] font-bold text-blue-600">
                  [ACTIVE]
                </span>
              </div>
              <div className="col-span-2 flex items-center justify-end gap-1.5">
                <span className="px-2 py-1 rounded border border-blue-200 bg-blue-50 text-[8px] font-bold text-blue-600">
                  [PHÂN QUYỀN]
                </span>
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
                <span className="text-[9px] font-bold text-blue-400">[IC]</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function RolePermissionModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-lg bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-blue-100 flex items-start justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-blue-600">[IC]</span>
              <Bar w="w-36" h="h-4" tone="bg-blue-600" />
            </div>
            <Bar w="w-28" h="h-2" tone="bg-blue-300" />
          </div>
          <span className="text-xs font-bold text-blue-400">[X]</span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
            <div className="grid grid-cols-3 gap-2.5">
              {["[ADMIN]", "[NHÂN VIÊN]", "[KHÁCH HÀNG]"].map((role, idx) => {
                const selected = idx === 1;
                return (
                  <div
                    key={role}
                    className={`p-3 rounded-xl space-y-1.5 ${
                      selected
                        ? "border-2 border-blue-500 bg-blue-50"
                        : "border border-blue-200 bg-white"
                    }`}
                  >
                    <div className="text-[10px] font-bold text-blue-700">{role}</div>
                    <Bar w="w-full" h="h-2" tone="bg-blue-200" />
                    <Bar w="w-4/5" h="h-2" tone="bg-blue-200" />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Bar w="w-44" h="h-2.5" tone="bg-blue-400" />
              <div className="flex items-center gap-2 text-[9px] font-bold text-blue-600">
                <span>[CHỌN TẤT CẢ]</span>
                <span className="text-blue-200">|</span>
                <span className="text-blue-400">[BỎ CHỌN]</span>
              </div>
            </div>
            <PermissionCheckboxesGrid checkedIndices={[0, 2, 6, 7, 9]} />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <Btn label="[HỦY]" solid={false} />
            <Btn label="[LƯU PHÂN QUYỀN]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function AddAccountModalWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-lg bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between">
          <Bar w="w-36" h="h-4" tone="bg-blue-600" />
          <span className="text-xs font-bold text-blue-400">[X]</span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">[HỌ VÀ TÊN *]</div>
            </div>
            <div className="space-y-1">
              <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">[TÊN ĐĂNG NHẬP *]</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <Bar w="w-16" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-300 rounded-lg bg-blue-50 px-3 flex items-center text-[10px] text-blue-500">[MẬT KHẨU *]</div>
            </div>
            <div className="space-y-1">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-white px-3 flex items-center justify-between text-[10px] text-blue-500">
                <Bar w="w-24" h="h-2.5" tone="bg-blue-500" />
                <span>▼</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <Bar w="w-12" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-300 rounded-lg bg-blue-50 px-3 flex items-center text-[10px] text-blue-500">[EMAIL]</div>
            </div>
            <div className="space-y-1">
              <Bar w="w-20" h="h-2.5" tone="bg-blue-400" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">[SỐ ĐIỆN THOẠI]</div>
            </div>
          </div>

          <div className="space-y-1">
            <Bar w="w-24" h="h-2.5" tone="bg-blue-400" />
            <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">[BỘ PHẬN / NHÓM]</div>
          </div>

          <div className="space-y-2 pt-1">
            <Bar w="w-32" h="h-2.5" tone="bg-blue-400" />
            <PermissionCheckboxesGrid checkedIndices={[0, 2, 3, 6]} />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <Btn label="[HỦY]" solid={false} />
            <Btn label="[TẠO TÀI KHOẢN]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerProfileWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-blue-50/70 flex items-center justify-center ${
        fullBleed ? "min-h-screen w-full p-8" : "p-6 rounded-lg border-2 border-blue-200"
      }`}
    >
      <div className="w-full max-w-md bg-white border border-blue-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              [NV]
            </div>
            <div className="space-y-1">
              <Bar w="w-32" h="h-3" tone="bg-blue-600" />
              <Bar w="w-24" h="h-2" tone="bg-blue-300" />
            </div>
          </div>
          <span className="text-xs font-bold text-blue-400">✕</span>
        </div>

        <div className="p-5 space-y-3.5">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between">
            <Bar w="w-32" h="h-2.5" tone="bg-blue-500" />
            <Bar w="w-14" h="h-3" tone="bg-blue-600" />
          </div>

          {["[HỌ VÀ TÊN]", "[SỐ ĐIỆN THOẠI]", "[EMAIL]", "[ĐỊA CHỈ GIAO HÀNG]"].map((f) => (
            <div key={f} className="space-y-1">
              <Bar w="w-24" h="h-2" tone="bg-blue-300" />
              <div className="h-9 border border-blue-200 rounded-lg bg-blue-50/40 px-3 flex items-center text-[10px] text-blue-400">
                {f}
              </div>
            </div>
          ))}

          <div className="pt-2 flex justify-end gap-2">
            <Btn label="[ĐÓNG]" solid={false} />
            <Btn label="[LƯU THÔNG TIN]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerOrdersWireframe({ fullBleed = false }) {
  return (
    <div
      className={`bg-white overflow-hidden ${
        fullBleed ? "min-h-screen w-full" : "border-2 border-blue-200 rounded-lg shadow-sm"
      }`}
    >
      {/* Storefront Navbar */}
      <div className="px-8 py-3.5 border-b border-blue-100 flex items-center justify-between gap-4 bg-white">
        <div className="px-2.5 py-1 border border-blue-400 rounded text-[11px] font-bold text-blue-700">
          [LOGO]
        </div>
        <div className="flex-1 max-w-md h-8 bg-blue-50 border border-blue-200 rounded-lg px-3 flex items-center text-[10px] text-blue-400">
          [SEARCH BAR]
        </div>
        <div className="flex items-center gap-3">
          <Bar w="w-14" h="h-2.5" tone="bg-blue-300" />
          <Btn label="[GIỎ HÀNG]" />
          <Btn label="[TÀI KHOẢN ▼]" solid={false} />
        </div>
      </div>

      {/* Body */}
      <div className="p-8 bg-blue-50/40">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <Bar w="w-44" h="h-5" tone="bg-blue-600" />
            <Bar w="w-28" h="h-2.5" tone="bg-blue-400" />
          </div>

          {/* Customer Summary Card */}
          <div className="bg-white border border-blue-200 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-2">
              <Bar w="w-32" h="h-2" tone="bg-blue-300" />
              <Bar w="w-64" h="h-3.5" tone="bg-blue-600" />
              <Bar w="w-24" h="h-2" tone="bg-blue-200" />
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
              <Bar w="w-16" h="h-2" tone="bg-blue-300" />
              <Bar w="w-14" h="h-3.5" tone="bg-blue-600" />
            </div>
          </div>

          {/* 4 Filter Tabs */}
          <div className="flex gap-2 flex-wrap">
            {["[TẤT CẢ]", "[ĐANG ĐẶT]", "[HOÀN THÀNH]", "[ĐÃ HỦY]"].map((t, i) => (
              <Btn key={t} label={t} solid={i === 0} />
            ))}
          </div>

          {/* Order Cards */}
          <div className="space-y-3">
            {[1, 2, 3, 4].map((o) => (
              <div key={o} className="bg-white border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2.5">
                    <Bar w="w-20" h="h-3" tone="bg-blue-600" />
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 border border-blue-300 text-[9px] font-bold text-blue-700">
                      [TRẠNG THÁI]
                    </span>
                    <Bar w="w-24" h="h-2" tone="bg-blue-200" />
                  </div>
                  <Bar w="w-72" h="h-2.5" tone="bg-blue-400" />
                  <Bar w="w-56" h="h-2" tone="bg-blue-200" />
                </div>
                <div className="text-right space-y-1.5 shrink-0">
                  <Bar w="w-20" h="h-3.5" tone="bg-blue-600" />
                  <Bar w="w-16" h="h-2" tone="bg-blue-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <StorefrontFooter />
    </div>
  );
}

export default function WireframePage() {
  const [activeScreen, setActiveScreen] = useState("all");
  const [hideToolbar, setHideToolbar] = useState(false);

  const show = (id) => activeScreen === "all" || activeScreen === id;
  const isSingle = activeScreen !== "all";

  return (
    <div className="min-h-screen bg-slate-100 text-blue-900">
      {!hideToolbar ? (
        <div className="sticky top-0 z-30 bg-white border-b border-blue-200 px-6 py-3 flex items-center justify-between gap-3 flex-wrap shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-blue-700 mr-2">WIREFRAME (TRẮNG - XANH):</span>
            {SCREENS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveScreen(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  activeScreen === s.id
                    ? "bg-blue-600 text-white"
                    : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                {s.label}
              </button>
            ))}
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
        activeScreen !== "change_password_modal" &&
        activeScreen !== "forgot_password_modal" && (
          <button
            type="button"
            onClick={() => setHideToolbar(false)}
            className="fixed bottom-4 right-4 z-40 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-lg opacity-70 hover:opacity-100 cursor-pointer"
          >
            Hiện thanh chọn
          </button>
        )
      )}

      <div className={isSingle ? "w-full" : "max-w-7xl mx-auto px-4 py-6 space-y-10"}>
        {show("home") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">HOME — CỬA HÀNG (KHÁCH HÀNG)</div>
            )}
            <HomeWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("cart") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">GIỎ HÀNG &amp; ĐẶT HÀNG</div>
            )}
            <CartWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("orders") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — QUẢN LÝ ĐƠN HÀNG</div>
            )}
            <OrdersWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("inventory") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — QUẢN LÝ KHO</div>
            )}
            <InventoryWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("dashboard") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — TỔNG QUAN BÁO CÁO</div>
            )}
            <DashboardWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("purchase") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — NHẬP HÀNG</div>
            )}
            <PurchaseWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("create_purchase") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — TẠO ĐƠN NHẬP HÀNG</div>
            )}
            <CreatePurchaseWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("purchase_draft") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — ĐƠN NHẬP NHÁP</div>
            )}
            <PurchaseDetailWireframe fullBleed={isSingle} isApproved={false} />
          </section>
        )}

        {show("purchase_approved") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — ĐƠN NHẬP ĐÃ DUYỆT</div>
            )}
            <PurchaseDetailWireframe fullBleed={isSingle} isApproved={true} />
          </section>
        )}

        {show("products") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — DANH SÁCH SẢN PHẨM</div>
            )}
            <ProductsWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("add_product") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — THÊM SẢN PHẨM</div>
            )}
            <AddProductWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("view_variant") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — XEM SẢN PHẨM (KHO)</div>
            )}
            <ViewVariantWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("stock_check") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — PHIẾU KIỂM HÀNG</div>
            )}
            <StockCheckWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("create_stock_check") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — TẠO PHIẾU KIỂM HÀNG</div>
            )}
            <CreateStockCheckWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("stock_report") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — BÁO CÁO TỒN KHO</div>
            )}
            <StockReportWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("pos_branch") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">POS — CHỌN CHI NHÁNH</div>
            )}
            <PosBranchWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("pos_sell") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">POS — BÁN TẠI QUẦY</div>
            )}
            <PosSellWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("pos_invoice") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">POS — HÓA ĐƠN BÁN HÀNG</div>
            )}
            <PosInvoiceWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("create_online_order") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — TẠO ĐƠN ONLINE</div>
            )}
            <CreateOnlineOrderWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("sales_draft") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — ĐƠN BÁN NHÁP</div>
            )}
            <SalesOrderDetailWireframe fullBleed={isSingle} isApproved={false} />
          </section>
        )}

        {show("sales_approved") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — ĐƠN BÁN ĐÃ DUYỆT</div>
            )}
            <SalesOrderDetailWireframe fullBleed={isSingle} isApproved={true} />
          </section>
        )}

        {show("customer_returns") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — KHÁCH TRẢ HÀNG</div>
            )}
            <CustomerReturnsWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("select_return_order") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — CHỌN ĐƠN TRẢ HÀNG</div>
            )}
            <SelectReturnOrderWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("create_customer_return") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — TẠO ĐƠN TRẢ HÀNG</div>
            )}
            <CreateCustomerReturnWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("debt_tracking") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — THEO DÕI CÔNG NỢ</div>
            )}
            <DebtTrackingWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("debt_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — MODAL THU TIỀN CÔNG NỢ</div>
            )}
            <DebtModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("promotions") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — KHUYẾN MÃI &amp; XẢ HÀNG</div>
            )}
            <PromotionsWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("flash_sale") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — FLASH SALE XẢ KHO</div>
            )}
            <PromoFormWireframe fullBleed={isSingle} mode="flash" />
          </section>
        )}

        {show("promo_type_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — CHỌN LOẠI KHUYẾN MÃI</div>
            )}
            <PromoTypeModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("promo_discount") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — KHUYẾN MÃI CHIẾT KHẤU</div>
            )}
            <PromoFormWireframe fullBleed={isSingle} mode="discount" />
          </section>
        )}

        {show("promo_gift") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — KHUYẾN MÃI TẶNG SẢN PHẨM</div>
            )}
            <PromoFormWireframe fullBleed={isSingle} mode="gift" />
          </section>
        )}

        {show("admin_storefront") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — XEM CỬA HÀNG</div>
            )}
            <AdminStorefrontWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("customer_profile") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">KHÁCH HÀNG — THÔNG TIN TÀI KHOẢN</div>
            )}
            <CustomerProfileWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("customer_orders") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">KHÁCH HÀNG — ĐƠN HÀNG CỦA KHÁCH</div>
            )}
            <CustomerOrdersWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("login_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">CHUNG — MODAL ĐĂNG NHẬP</div>
            )}
            <LoginModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("admin_cart") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — GIỎ HÀNG CỬA HÀNG</div>
            )}
            <AdminCartWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("customer_product_detail") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">KHÁCH HÀNG — XEM CHI TIẾT SẢN PHẨM</div>
            )}
            <CustomerProductDetailWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("admin_product_detail") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — XEM CHI TIẾT SẢN PHẨM</div>
            )}
            <AdminProductDetailWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("add_supplier_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — MODAL THÊM MỚI NHÀ CUNG CẤP</div>
            )}
            <AddSupplierModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("permissions") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — PHÂN QUYỀN &amp; QUẢN LÝ TÀI KHOẢN</div>
            )}
            <PermissionsWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("role_permission_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — MODAL PHÂN QUYỀN NHÂN VIÊN</div>
            )}
            <RolePermissionModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("add_account_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — MODAL THÊM TÀI KHOẢN MỚI</div>
            )}
            <AddAccountModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("register_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">CHUNG — MODAL ĐĂNG KÝ TÀI KHOẢN</div>
            )}
            <RegisterModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("home_guest") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">KHÁCH HÀNG — TRANG CHỦ (CHƯA ĐĂNG NHẬP)</div>
            )}
            <HomeGuestWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("customer_order_detail") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">KHÁCH HÀNG — CHI TIẾT ĐƠN HÀNG</div>
            )}
            <CustomerOrderDetailWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("create_purchase_return") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — TẠO ĐƠN HOÀN TRẢ HÀNG NHÀ CUNG CẤP</div>
            )}
            <CreatePurchaseReturnWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("purchase_returned") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — ĐƠN NHẬP ĐÃ HOÀN TRẢ</div>
            )}
            <PurchaseOrderDetailStatusWireframe fullBleed={isSingle} mode="returned" />
          </section>
        )}

        {show("purchase_completed") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">ADMIN — ĐƠN NHẬP HOÀN THÀNH</div>
            )}
            <PurchaseOrderDetailStatusWireframe fullBleed={isSingle} mode="completed" />
          </section>
        )}

        {show("change_password_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">KHÁCH HÀNG — MODAL ĐỔI MẬT KHẨU</div>
            )}
            <ChangePasswordModalWireframe fullBleed={isSingle} />
          </section>
        )}

        {show("forgot_password_modal") && (
          <section className={isSingle ? "" : "space-y-2"}>
            {!isSingle && (
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider">CHUNG — MODAL QUÊN TÀI KHOẢN / TẠO MẬT KHẨU MỚI</div>
            )}
            <ForgotPasswordModalWireframe fullBleed={isSingle} />
          </section>
        )}
      </div>
    </div>
  );
}
