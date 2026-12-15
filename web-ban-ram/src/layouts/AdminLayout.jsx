import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ShoppingCart, Package, TruckIcon, Tag, MessageSquare,
  Menu, X, Store, List, ClipboardCheck, BarChart3, RotateCcw, LogOut, Wallet, ShieldCheck, ShieldAlert
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";
import { getChatConversations } from "../utils/chatSync";

const NAV_ITEMS = [
  { to: "/admin/tong-quan",       icon: LayoutDashboard, label: "Tổng quan",            permKey: "overview", adminOnly: true },
  { to: "/admin/nhap-hang",       icon: TruckIcon,      label: "Nhập hàng",            permKey: "purchase" },
  { to: "/admin/san-pham",        icon: List,           label: "Danh sách sản phẩm",   permKey: "products" },
  { to: "/admin/kho",             icon: Package,        label: "Quản lý kho",          permKey: "inventory", exact: true },
  { to: "/admin/kho/kiem-hang",   icon: ClipboardCheck, label: "Phiếu kiểm hàng",      permKey: "stock_check" },
  { to: "/admin/kho/bao-cao",     icon: BarChart3,      label: "Báo cáo tồn kho",      permKey: "stock_report" },
  { to: "/admin/ban-hang",        icon: ShoppingCart,   label: "Đơn bán hàng",         permKey: "sales" },
  { to: "/admin/tra-hang",        icon: RotateCcw,      label: "Khách trả hàng",       permKey: "returns" },
  { to: "/admin/cong-no",         icon: Wallet,         label: "Theo dõi công nợ",     permKey: "debt" },
  { to: "/admin/khuyen-mai",      icon: Tag,            label: "Khuyến mãi & Xả hàng", permKey: "promotions" },
  { to: "/admin/cham-soc-khach-hang", icon: MessageSquare, label: "Live Chat",           permKey: "live_chat" },
  { to: "/admin/phan-quyen",      icon: ShieldCheck,    label: "Phân quyền",           permKey: "permissions", adminOnly: true },
];

export default function AdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user, isAdmin, isStaff, canAccessAdmin, hasPermission } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navKey, setNavKey] = useState(0);
  const [waitingChatCount, setWaitingChatCount] = useState(() =>
    getChatConversations().filter((c) => c.status === "waiting" || c.unreadByStaff > 0).length
  );

  useEffect(() => {
    const syncChats = () => {
      setWaitingChatCount(
        getChatConversations().filter((c) => c.status === "waiting" || c.unreadByStaff > 0).length
      );
    };
    window.addEventListener("chat_updated", syncChats);
    window.addEventListener("storage", syncChats);
    return () => {
      window.removeEventListener("chat_updated", syncChats);
      window.removeEventListener("storage", syncChats);
    };
  }, []);

  // Chưa đăng nhập hoặc tài khoản khách hàng: không hiển thị trang quản trị, chuyển về trang cửa hàng
  if (!user || !canAccessAdmin) {
    return <Navigate to="/" replace />;
  }

  // Lọc menu theo quyền (Admin thấy tất cả; Nhân viên chỉ thấy mục được cấp quyền)
  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (!user || isAdmin) return !item.adminOnly || isAdmin;
    if (item.adminOnly) return false;
    return hasPermission(item.permKey);
  });

  // Kiểm tra quyền truy cập route hiện tại đối với nhân viên
  const matchedNavItem = NAV_ITEMS.find((item) =>
    item.exact
      ? location.pathname === item.to || location.pathname === `${item.to}/`
      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  );
  const isRouteAllowed =
    !user ||
    isAdmin ||
    location.pathname === "/admin/cua-hang" ||
    !matchedNavItem ||
    (!matchedNavItem.adminOnly && hasPermission(matchedNavItem.permKey));

  // Khi click vào mục menu bên sidebar: nếu đang ở mục đó thì reset về màn hình danh sách mặc định ban đầu
  const handleNavClick = (e, to, exact) => {
    setMobileMenuOpen(false);
    const isCurrent = exact
      ? location.pathname === to || location.pathname === `${to}/`
      : location.pathname === to || location.pathname.startsWith(`${to}/`);

    if (isCurrent) {
      e.preventDefault();
      if (location.pathname !== to) {
        navigate(to);
      }
      setNavKey(k => k + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const showFullNav = sidebarOpen || mobileMenuOpen;
  const defaultHomePath = isAdmin ? "/admin/tong-quan" : (visibleNavItems[0]?.to || "/admin/cua-hang");

  // Nhân viên không được truy cập /admin/tong-quan -> tự chuyển về trang nghiệp vụ đầu tiên
  if (isStaff && (location.pathname === "/admin/tong-quan" || location.pathname === "/admin/tong-quan/")) {
    return <Navigate to={defaultHomePath} replace />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100 font-sans">
      {/* Topbar trên điện thoại (< md) */}
      <header className="md:hidden sticky top-0 z-30 bg-slate-900 text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:text-white cursor-pointer"
            aria-label="Mở menu quản trị"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link
            to={defaultHomePath}
            onClick={(e) => handleNavClick(e, defaultHomePath, false)}
          >
            <BrandLogo subtitle={isStaff ? "Nhân viên" : "Quản trị"} showText={true} size="sm" />
          </Link>
        </div>
        <Link
          to="/admin/cua-hang"
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:text-white border border-slate-700"
        >
          <Store className="w-3.5 h-3.5" />
          <span>Cửa hàng</span>
        </Link>
      </header>

      {/* Lớp phủ tối khi mở drawer trên mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - cố định trên desktop, trượt ngang (drawer) trên mobile */}
      <aside
        className={`${
          mobileMenuOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0"
        } ${sidebarOpen ? "md:w-56" : "md:w-14"} bg-slate-900 text-white flex flex-col transition-all duration-200 shrink-0 fixed top-0 left-0 h-screen z-50 md:z-40`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-3 py-3.5 border-b border-slate-800">
          <Link
            to={defaultHomePath}
            onClick={(e) => handleNavClick(e, defaultHomePath, false)}
            className="hover:opacity-90 transition"
            title={isAdmin ? "Về trang Tổng quan" : "Về trang quản trị"}
          >
            <BrandLogo subtitle={isStaff ? "Nhân viên" : "Quản trị"} showText={showFullNav} size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => {
              if (mobileMenuOpen) setMobileMenuOpen(false);
              else setSidebarOpen(!sidebarOpen);
            }}
            className="ml-auto text-slate-400 hover:text-white transition cursor-pointer"
          >
            {showFullNav ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          <div className={`text-xs text-slate-500 uppercase tracking-wider mb-2 px-2 ${!showFullNav && "hidden"}`}>
            Nghiệp vụ
          </div>

          {visibleNavItems.map(({ to, icon: Icon, label, exact }) => {
            const active = exact
              ? location.pathname === to || location.pathname === `${to}/`
              : location.pathname.startsWith(to);

            return (
              <Link
                key={to}
                to={to}
                onClick={(e) => handleNavClick(e, to, exact)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {showFullNav && <span className="flex-1 truncate">{label}</span>}
                {showFullNav && to === "/admin/cham-soc-khach-hang" && waitingChatCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                    {waitingChatCount}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="pt-4 mt-2 border-t border-slate-800">
            <div className={`text-xs text-slate-500 uppercase tracking-wider mb-2 px-2 ${!showFullNav && "hidden"}`}>
              Cửa hàng
            </div>
            <Link
              to="/admin/cua-hang"
              onClick={(e) => handleNavClick(e, "/admin/cua-hang", true)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                location.pathname === "/admin/cua-hang"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Store className="w-4 h-4 shrink-0" />
              {showFullNav && <span>Xem cửa hàng</span>}
            </Link>
          </div>
        </nav>

        {/* Logout ở dưới cùng thanh bên trái */}
        <div className="border-t border-slate-800 p-2">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              logout();
              navigate("/");
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-white hover:bg-red-600/20 transition cursor-pointer"
            title="Đăng xuất"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {showFullNav && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Main content - trên mobile full width (ml-0), trên desktop đẩy sang phải bằng margin */}
      <main className={`flex-1 min-w-0 overflow-x-hidden ${sidebarOpen ? "md:ml-56" : "md:ml-14"} transition-all duration-200`}>
        <div key={`${location.pathname}-${navKey}`} className="min-h-full">
          {isRouteAllowed ? (
            children
          ) : (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-md text-center space-y-3">
                <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h2 className="text-lg font-bold text-gray-800">Không có quyền truy cập</h2>
                <p className="text-sm text-gray-500">
                  Tài khoản nhân viên của bạn chưa được Admin cấp quyền sử dụng chức năng này.
                </p>
                {visibleNavItems[0] && (
                  <Link
                    to={visibleNavItems[0].to}
                    className="inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                  >
                    Về mục {visibleNavItems[0].label}
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
