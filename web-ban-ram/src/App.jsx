import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";
import HomePage from "./pages/HomePage";
import CartPage from "./pages/CartPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CustomerOrdersPage from "./pages/CustomerOrdersPage";
import PurchaseOrdersPage from "./pages/PurchaseOrdersPage";
import ProductsPage from "./pages/ProductsPage";
import InventoryPage from "./pages/InventoryPage";
import ComboProductsPage from "./components/inventory/ComboProductsPage";
import StockCheckPage from "./components/inventory/StockCheckPage";
import StockReportPage from "./components/inventory/StockReportPage";
import StorefrontPreviewPage from "./pages/StorefrontPreviewPage";
import SalesOrdersPage from "./pages/SalesOrdersPage";
import CustomerReturnsPage from "./pages/CustomerReturnsPage";
import PromotionsPage from "./pages/PromotionsPage";
import DashboardOverviewPage from "./pages/DashboardOverviewPage";
import DebtTrackingPage from "./pages/DebtTrackingPage";
import PermissionsPage from "./pages/PermissionsPage";
import LiveChatPage from "./pages/LiveChatPage";
import WireframePage from "./pages/WireframePage";

function PlaceholderPage({ title }) {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-2xl">🚧</div>
        <h2 className="text-xl font-bold text-gray-700">{title}</h2>
        <p className="text-sm text-gray-400">Module này đang được phát triển...</p>
      </div>
    </div>
  );
}

function AdminWrapper() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}

function ProtectedCart({ isLoggedIn, children }) {
  useEffect(() => {
    if (!isLoggedIn) {
      window.dispatchEvent(
        new CustomEvent("require_login", {
          detail: { message: "Vui lòng đăng nhập để xem giỏ hàng!" },
        })
      );
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  const { isLoggedIn } = useAuth();
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const handleLogout = () => setCart([]);
    window.addEventListener("user_logged_out", handleLogout);
    return () => window.removeEventListener("user_logged_out", handleLogout);
  }, []);

  const handleAddToCart = (product) => {
    if (!isLoggedIn) {
      window.dispatchEvent(
        new CustomEvent("require_login", {
          detail: { message: "Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!" },
        })
      );
      return;
    }
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) { handleRemoveFromCart(id); return; }
    setCart((prevCart) =>
      prevCart.map((item) => item.id === id ? { ...item, quantity: newQuantity } : item)
    );
  };

  const handleRemoveFromCart = (id) => setCart((prev) => prev.filter((item) => item.id !== id));
  const handleClearCart = () => setCart([]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/wireframe" element={<WireframePage />} />
        <Route
          path="/"
          element={
            <MainLayout
              cartCount={totalCartCount}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          }
        >
          <Route index element={<HomePage onAddToCart={handleAddToCart} searchQuery={searchQuery} />} />
          <Route
            path="cart"
            element={
              <ProtectedCart isLoggedIn={isLoggedIn}>
                <CartPage
                  cart={cart}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveFromCart={handleRemoveFromCart}
                  onClearCart={handleClearCart}
                />
              </ProtectedCart>
            }
          />
          <Route path="product/:id" element={<ProductDetailPage onAddToCart={handleAddToCart} />} />
          <Route path="orders" element={<CustomerOrdersPage />} />
        </Route>

        <Route path="/admin" element={<AdminWrapper />}>
          <Route path="tong-quan" element={<DashboardOverviewPage />} />
          <Route path="nhap-hang" element={<PurchaseOrdersPage />} />
          <Route path="san-pham" element={<ProductsPage />} />
          <Route path="kho" element={<InventoryPage />} />
          <Route path="kho/combo" element={<ComboProductsPage />} />
          <Route path="kho/kiem-hang" element={<StockCheckPage />} />
          <Route path="kho/bao-cao" element={<StockReportPage />} />
          <Route path="ban-hang" element={<SalesOrdersPage />} />
          <Route path="tra-hang" element={<CustomerReturnsPage />} />
          <Route path="cong-no" element={<DebtTrackingPage />} />
          <Route path="khuyen-mai" element={<PromotionsPage />} />
          <Route path="cham-soc-khach-hang" element={<LiveChatPage />} />
          <Route path="phan-quyen" element={<PermissionsPage />} />
          <Route path="cua-hang" element={<StorefrontPreviewPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
