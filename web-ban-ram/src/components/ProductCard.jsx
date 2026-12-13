import { Link } from "react-router-dom";
import { ShoppingCart, Cpu, GitCompare, Eye } from "lucide-react";
import { formatPrice } from "../utils/formatCurrency";
import { getStockStatusDisplay } from "../utils/inventorySync";

export default function ProductCard({
  product,
  onAddToCart,
  onViewProduct,
  onToggleCompare,
  isCompared = false,
}) {
  const handleAddToCart = () => {
    onAddToCart && onAddToCart(product);
  };

  const titleNode = (
    <h3 className="text-white font-semibold text-sm line-clamp-2 mt-1 hover:text-blue-400 transition">
      {product.name}
    </h3>
  );

  return (
    <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700/80 hover:border-blue-500/60 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 flex flex-col group">
      {/* Product Image */}
      <div className="relative h-48 bg-slate-900/60 p-4 flex items-center justify-center overflow-hidden">
        {onViewProduct ? (
          <button
            type="button"
            onClick={() => onViewProduct(product.id)}
            className="w-full h-full flex items-center justify-center cursor-pointer"
          >
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="max-h-full object-contain group-hover:scale-105 transition duration-300"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500 py-6">
                <Cpu className="w-12 h-12 stroke-[1.5] text-slate-600 mb-1" />
                <span className="text-xs text-slate-400">Chưa có ảnh</span>
              </div>
            )}
          </button>
        ) : (
          <Link to={`/product/${product.id}`} className="w-full h-full flex items-center justify-center">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="max-h-full object-contain group-hover:scale-105 transition duration-300"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500 py-6">
                <Cpu className="w-12 h-12 stroke-[1.5] text-slate-600 mb-1" />
                <span className="text-xs text-slate-400">Chưa có ảnh</span>
              </div>
            )}
          </Link>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.isCombo && (
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-extrabold px-2 py-0.5 rounded shadow">
              COMBO
            </span>
          )}
          <span className="bg-blue-600/90 text-white text-xs font-semibold px-2 py-0.5 rounded">
            {product.type}
          </span>
          <span className="bg-slate-700/90 text-slate-200 text-xs font-semibold px-2 py-0.5 rounded">
            {product.category}
          </span>
        </div>

        {/* Nút So sánh nhanh */}
        {onToggleCompare && (
          <button
            type="button"
            onClick={() => onToggleCompare(product)}
            className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition cursor-pointer ${
              isCompared
                ? "bg-amber-500 text-slate-900 shadow"
                : "bg-slate-800/90 text-slate-300 hover:bg-slate-700 border border-slate-600"
            }`}
            title="So sánh sản phẩm"
          >
            <GitCompare className="w-3 h-3" />
            <span>{isCompared ? "Đã chọn" : "So sánh"}</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs text-blue-400 font-medium">{product.brand}</span>
          {onViewProduct ? (
            <button
              type="button"
              onClick={() => onViewProduct(product.id)}
              className="block text-left w-full cursor-pointer"
            >
              {titleNode}
            </button>
          ) : (
            <Link to={`/product/${product.id}`}>{titleNode}</Link>
          )}
          <div className="flex flex-wrap items-center gap-2 my-2.5 text-xs text-slate-400">
            <span className="bg-slate-700/50 px-2 py-1 rounded">Bus {product.bus}</span>
            <span className="bg-slate-700/50 px-2 py-1 rounded">{product.capacity}</span>
            {(() => {
              const st = getStockStatusDisplay(product.stock ?? product.stockQty);
              return (
                <span className={`px-2 py-1 rounded font-semibold ${st.badgeCls}`}>
                  {st.label}
                </span>
              );
            })()}
          </div>
        </div>

        {/* Price + Actions */}
        <div className="pt-3 border-t border-slate-700/60 flex items-center justify-between gap-2 mt-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-blue-400 font-bold text-base">{formatPrice(product.price)}</span>
              <span className="text-[10px] text-slate-400 font-normal">(VAT)</span>
            </div>
            {product.originalPrice && (
              <div className="text-xs text-slate-500 line-through">{formatPrice(product.originalPrice)}</div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onViewProduct ? (
              <button
                type="button"
                onClick={() => onViewProduct(product.id)}
                className="p-1.5 rounded-lg bg-slate-700/70 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                title="Xem chi tiết"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to={`/product/${product.id}`}
                className="p-1.5 rounded-lg bg-slate-700/70 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                title="Xem chi tiết"
              >
                <Eye className="w-3.5 h-3.5" />
              </Link>
            )}

            <button
              type="button"
              onClick={handleAddToCart}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Thêm</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
