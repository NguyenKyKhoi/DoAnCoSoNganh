import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Home, CheckCircle2, User, LogOut, Search, X } from "lucide-react";
import HomePage from "./HomePage";
import CartPage from "./CartPage";
import ProductDetailPage from "./ProductDetailPage";
import CustomerOrdersPage from "./CustomerOrdersPage";
import Footer from "../components/Footer";
import LoginModal from "../components/LoginModal";
import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";

export default function StorefrontPreviewPage() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [currentView, setCurrentView] = useState("home"); // "home" | "cart" | "product" | "orders"
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [previewOrder, setPreviewOrder] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [loginMode, setLoginMode] = useState("login");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const handleLogout = () => {
      setCart([]);
      setCurrentView("home");
    };
    window.addEventListener("user_logged_out", handleLogout);
    return () => window.removeEventListener("user_logged_out", handleLogout);
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setToastMsg(`Đã thêm "${product.name}" vào giỏ hàng`);
    setTimeout(() => setToastMsg(""), 2200);
  };

  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQuantity } : item))
    );
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => setCart([]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
      {/* Header của cửa hàng */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setCurrentView("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="hover:opacity-90 transition cursor-pointer shrink-0"
          >
            <BrandLogo />
          </button>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (currentView !== "home") setCurrentView("home");
              }}
              placeholder="Tìm kiếm RAM Kingston, Corsair, DDR4, DDR5..."
              className="w-full bg-slate-800 text-slate-200 pl-10 pr-8 py-2 rounded-lg border border-slate-700 text-sm focus:outline-none focus:border-blue-500 transition placeholder:text-slate-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-slate-400 hover:text-white absolute right-2.5 top-2.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentView("home")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                currentView === "home"
                  ? "bg-slate-800 text-white"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Trang chủ</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView("cart")}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                currentView === "cart"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Giỏ hàng</span>
              {totalCartCount > 0 && (
                <span className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {totalCartCount}
                </span>
              )}
            </button>

            {isLoggedIn ? (
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-blue-300 hover:text-red-300 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"
                title="Bấm để đăng xuất"
              >
                <span>{user?.name}</span>
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode("login");
                    setShowLogin(true);
                  }}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode("register");
                    setShowLogin(true);
                  }}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                  <span>Đăng ký</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Toast thông báo thêm giỏ hàng */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="flex-1">
        {currentView === "home" && (
          <HomePage
            onAddToCart={handleAddToCart}
            searchQuery={searchQuery}
            onViewProduct={(id) => {
              setSelectedProductId(id);
              setCurrentView("product");
            }}
          />
        )}
        {currentView === "product" && selectedProductId && (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => setCurrentView("home")}
            onAddToCart={handleAddToCart}
          />
        )}
        {currentView === "cart" && (
          <CartPage
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onBackToShop={() => setCurrentView("home")}
            onViewMyOrders={(ord) => {
              setPreviewOrder(ord);
              setCurrentView("orders");
            }}
            isPreview
          />
        )}
        {currentView === "orders" && (
          <CustomerOrdersPage
            initialOrder={previewOrder}
            onBackToShop={() => setCurrentView("home")}
          />
        )}
      </main>

      <Footer />

      {showLogin && (
        <LoginModal
          initialMode={loginMode}
          hint="Đăng nhập để tích điểm, dùng mã khuyến mãi và lưu thông tin đặt hàng"
          onClose={() => setShowLogin(false)}
          onSuccess={(loggedUser) => {
            setShowLogin(false);
            if (loggedUser?.role !== "admin") {
              navigate("/");
            }
          }}
        />
      )}
    </div>
  );
}
