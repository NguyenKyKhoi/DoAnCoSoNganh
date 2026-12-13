import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { getStorefrontProducts, getStockStatusDisplay } from "../utils/inventorySync";
import { getStoredOrders } from "../utils/salesSync";
import { formatPrice } from "../utils/formatCurrency";
import { Cpu, Zap, PackageOpen, GitCompare, X, ShoppingCart, Flame } from "lucide-react";

export default function HomePage({ onAddToCart, onViewProduct, searchQuery = "" }) {
  const [filterType, setFilterType] = useState("ALL");
  const [products, setProducts] = useState(getStorefrontProducts);
  const [compareItems, setCompareItems] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const handleToggleCompare = (product) => {
    setCompareItems((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 2) return [prev[0], product];
      return [...prev, product];
    });
  };

  // Lắng nghe đồng bộ từ Danh Sách Sản Phẩm & Kho hàng
  useEffect(() => {
    const handleUpdate = () => {
      setProducts(getStorefrontProducts());
    };
    window.addEventListener("inventory_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("inventory_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const bestSellerProduct = useMemo(() => {
    if (!products || products.length === 0) return null;
    const orders = getStoredOrders().filter((o) => o.status !== "cancelled");
    const soldMap = new Map();
    orders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const key = String(it.productId || it.id || "");
        if (key) soldMap.set(key, (soldMap.get(key) || 0) + (Number(it.quantity) || 0));
      });
    });

    let top = null;
    let maxSold = -1;
    products.forEach((p) => {
      const qty = soldMap.get(String(p.id)) || 0;
      if (qty > maxSold) {
        maxSold = qty;
        top = p;
      }
    });
    if (maxSold <= 0) {
      return products.find((p) => p.image) || products[0];
    }
    return top || products[0];
  }, [products]);

  const filteredProducts = products.filter((item) => {
    const matchTab =
      filterType === "ALL" ||
      (filterType === "PC" && item.category === "PC") ||
      (filterType === "Laptop" && item.category === "Laptop") ||
      (filterType === "DDR4" && item.type === "DDR4") ||
      (filterType === "DDR5" && item.type === "DDR5");

    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.brand && item.brand.toLowerCase().includes(q)) ||
      (item.type && item.type.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.capacity && item.capacity.toLowerCase().includes(q)) ||
      (item.bus && String(item.bus).toLowerCase().includes(q)) ||
      (item.sku && item.sku.toLowerCase().includes(q));

    return matchTab && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-7 sm:space-y-10">
      {/* Hero Banner: Ảnh sản phẩm bán chạy nhất làm nền với chữ nổi ở trên */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 min-h-[250px] sm:min-h-[340px] flex items-center p-5 sm:p-12 border border-blue-500/20 shadow-2xl">
        {/* Ảnh sản phẩm bán chạy nhất phủ trong khuôn banner */}
        {bestSellerProduct?.image && (
          <img
            src={bestSellerProduct.image}
            alt={bestSellerProduct.name}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-45 pointer-events-none"
          />
        )}
        {/* Lớp phủ gradient để chữ nổi bật trên ảnh */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/30 pointer-events-none" />

        {/* Chữ nổi ở trên */}
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/90 to-orange-500/90 text-white text-xs font-extrabold px-3.5 py-1 rounded-full shadow-lg">
            <Flame className="w-3.5 h-3.5" />
            <span>SẢN PHẨM BÁN CHẠY NHẤT</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight drop-shadow">
            {bestSellerProduct ? bestSellerProduct.name : "Bộ Nhớ RAM Chính Hãng Cho PC & Laptop"}
          </h1>

          <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-xl">
            {bestSellerProduct
              ? bestSellerProduct.description ||
                `Chuẩn ${bestSellerProduct.type} • Dung lượng ${bestSellerProduct.capacity} • Tốc độ Bus ${bestSellerProduct.bus}. Bảo hành 36 tháng 1 đổi 1.`
              : "Đa dạng dung lượng từ 8GB đến 64GB, chuẩn DDR4 & DDR5 tốc độ cao. Bảo hành 36 tháng 1 đổi 1."}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {bestSellerProduct && (
              <span className="text-xl sm:text-2xl font-extrabold text-blue-400 mr-2 drop-shadow">
                {formatPrice(bestSellerProduct.price)}
              </span>
            )}

            {bestSellerProduct && (
              onViewProduct ? (
                <button
                  type="button"
                  onClick={() => onViewProduct(bestSellerProduct.id)}
                  className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  <span>Xem Chi Tiết</span>
                </button>
              ) : (
                <Link
                  to={`/product/${bestSellerProduct.id}`}
                  className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/30"
                >
                  <span>Xem Chi Tiết</span>
                </Link>
              )
            )}

            <a
              href="#products-section"
              className="inline-flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 border border-slate-600 text-white font-medium px-4 py-2.5 rounded-lg text-sm transition"
            >
              <span>Xem Tất Cả Sản Phẩm</span>
            </a>
          </div>
        </div>
      </section>

      {/* Filter Tabs & Products Grid */}
      <section id="products-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Danh Sách RAM Nổi Bật</h2>
            <p className="text-xs text-slate-400">Hiển thị {filteredProducts.length} sản phẩm</p>
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: "Tất cả" },
              { id: "PC", label: "RAM PC" },
              { id: "Laptop", label: "RAM Laptop" },
              { id: "DDR4", label: "Chuẩn DDR4" },
              { id: "DDR5", label: "Chuẩn DDR5" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  filterType === tab.id
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onViewProduct={onViewProduct}
                onToggleCompare={handleToggleCompare}
                isCompared={compareItems.some((p) => p.id === product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-12 text-center space-y-3">
            <PackageOpen className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-lg font-bold text-slate-200">Không có sản phẩm nào đang đăng bán</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Chưa có sản phẩm nào thuộc mục này hoặc các sản phẩm đã được chuyển sang chế độ tạm ngừng kinh doanh trong Danh Sách Sản Phẩm.
            </p>
          </div>
        )}
      </section>

      {/* Thanh so sánh 2 sản phẩm nổi dưới cùng */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-800 border border-blue-500/50 shadow-2xl rounded-2xl p-3 sm:px-4 sm:py-3 flex items-center gap-2.5 sm:gap-4 flex-wrap max-w-2xl w-[94%]">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
            <GitCompare className="w-4 h-4" />
            <span>So sánh ({compareItems.length}/2)</span>
          </div>
          <div className="flex-1 flex items-center gap-2 flex-wrap">
            {compareItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-lg max-w-[140px] sm:max-w-[200px]"
              >
                <span className="truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleCompare(item)}
                  className="text-slate-400 hover:text-red-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareItems([])}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 cursor-pointer"
            >
              Xóa
            </button>
            <button
              type="button"
              disabled={compareItems.length < 2}
              onClick={() => setShowCompareModal(true)}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400 text-white transition cursor-pointer"
            >
              So sánh ngay
            </button>
          </div>
        </div>
      )}

      {/* Modal So sánh 2 sản phẩm */}
      {showCompareModal && compareItems.length === 2 && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
              <div className="flex items-center gap-2 text-white font-bold text-lg">
                <GitCompare className="w-5 h-5 text-blue-400" />
                <span>So Sánh 2 Sản Phẩm RAM</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="py-3 px-4 text-slate-400 font-medium w-40">Thông số</th>
                    {compareItems.map((item) => (
                      <th key={item.id} className="py-3 px-4 text-white font-bold">
                        <div className="flex flex-col items-center text-center gap-2">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="h-24 object-contain rounded bg-slate-900/60 p-2" />
                          ) : (
                            <div className="h-24 w-24 rounded bg-slate-900/60 flex items-center justify-center text-slate-500">
                              <Cpu className="w-10 h-10" />
                            </div>
                          )}
                          <span className="text-sm leading-snug">{item.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/70 text-xs">
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Giá bán</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center font-bold text-blue-400 text-base">
                        {formatPrice(item.price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Thương hiệu</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center text-white font-medium">
                        {item.brand || "---"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Dòng máy hỗ trợ</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center text-white font-medium">
                        {item.category || "---"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Chuẩn RAM</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center text-white font-medium">
                        {item.type || "---"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Dung lượng</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center text-white font-medium">
                        {item.capacity || "---"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Tốc độ Bus</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center text-white font-medium">
                        Bus {item.bus || "---"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Tình trạng</td>
                    {compareItems.map((item) => {
                      const st = getStockStatusDisplay(item.stock ?? item.stockQty);
                      return (
                        <td key={item.id} className={`py-3 px-4 text-center font-semibold ${st.textCls}`}>
                          {st.label}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Bảo hành</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center text-slate-200">
                        {item.warranty || "36 tháng 1 đổi 1"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Mô tả</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-slate-300 leading-relaxed">
                        {item.description || "Đang cập nhật mô tả..."}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Thao tác</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart && onAddToCart(item);
                            setShowCompareModal(false);
                          }}
                          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Thêm vào giỏ</span>
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
