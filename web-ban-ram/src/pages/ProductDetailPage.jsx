import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getStorefrontProducts, getStoredInventory, getStockStatusDisplay } from "../utils/inventorySync";
import { ramProducts } from "../data/ramData";
import { formatPrice } from "../utils/formatCurrency";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingCart, ArrowLeft, ShieldCheck, Cpu, Star,
  FileText, MessageSquare, CheckCircle2, Send
} from "lucide-react";

const REVIEW_STORAGE_PREFIX = "ram_product_reviews_";

function loadProductReviews(productId) {
  try {
    const raw = localStorage.getItem(`${REVIEW_STORAGE_PREFIX}${productId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

export default function ProductDetailPage({ onAddToCart, productId, onBack }) {
  const { id } = useParams();
  const { user } = useAuth();
  const targetId = productId ?? id;

  // Tìm trong danh sách cửa hàng đồng bộ động
  const allStoreProducts = getStorefrontProducts();
  let product = allStoreProducts.find((p) => String(p.id) === String(targetId));
  if (!product) {
    const allInv = getStoredInventory();
    const foundInv = allInv.find((p) => String(p.id) === String(targetId));
    if (foundInv) {
      product = {
        ...foundInv,
        price: Number(foundInv.salePrice || foundInv.price || 0),
        originalPrice: foundInv.originalPrice || (foundInv.salePrice ? Math.round(Number(foundInv.salePrice) * 1.15) : undefined),
        stock: foundInv.stockQty ?? 0,
      };
    }
  }
  if (!product) {
    product = ramProducts.find((p) => String(p.id) === String(targetId));
  }

  const [reviews, setReviews] = useState(() => loadProductReviews(targetId));
  const [reviewAuthor, setReviewAuthor] = useState(() => user?.name || "");
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    setReviews(loadProductReviews(targetId));
  }, [targetId]);

  useEffect(() => {
    if (user?.name && !reviewAuthor) {
      setReviewAuthor(user.name);
    }
  }, [user]);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      alert("Vui lòng nhập nội dung đánh giá!");
      return;
    }
    const now = new Date();
    const timeStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const newRev = {
      id: `rev-${Date.now()}`,
      author: reviewAuthor.trim() || "Khách hàng",
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: timeStr,
    };
    const next = [newRev, ...reviews];
    setReviews(next);
    try {
      localStorage.setItem(`${REVIEW_STORAGE_PREFIX}${targetId}`, JSON.stringify(next));
    } catch (err) {}
    setReviewComment("");
    setReviewRating(5);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
    : "0.0";

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Không tìm thấy sản phẩm!</h2>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-blue-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại cửa hàng
          </button>
        ) : (
          <Link to="/" className="inline-flex items-center gap-2 text-blue-400 hover:underline">
            <ArrowLeft className="w-4 h-4" /> Quay lại trang chủ
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách sản phẩm</span>
        </button>
      ) : (
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách sản phẩm</span>
        </Link>
      )}

      <div className="bg-slate-800 border border-slate-700/80 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 p-4 sm:p-8">
        {/* Product Image */}
        <div className="bg-slate-900/60 rounded-xl p-5 sm:p-8 flex items-center justify-center min-h-[200px] sm:min-h-[260px]">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="max-h-80 object-contain drop-shadow-xl"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500 py-12">
              <Cpu className="w-20 h-20 text-slate-600 mb-3 stroke-[1.5]" />
              <span className="text-sm text-slate-400">Chưa có ảnh sản phẩm</span>
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="bg-blue-600/90 text-white text-xs font-semibold px-2.5 py-0.5 rounded">
                {product.type}
              </span>
              <span className="bg-slate-700 text-slate-200 text-xs font-semibold px-2.5 py-0.5 rounded">
                Dành cho {product.category}
              </span>
              {(() => {
                const st = getStockStatusDisplay(product.stock ?? product.stockQty);
                return (
                  <span className={`${st.badgeCls} text-xs font-semibold px-2.5 py-0.5 rounded`}>
                    {st.label}
                  </span>
                );
              })()}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
              {product.name}
            </h1>

            <div className="space-y-1">
              <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-blue-400">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-slate-500 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                <span className="text-xs text-slate-400 font-normal">
                  (Đã bao gồm VAT)
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {product.description}
            </p>

            {/* Specifications */}
            <div className="border-t border-slate-700 pt-4 space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Thông số kỹ thuật</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-900/50 p-2.5 rounded border border-slate-700/50">
                  <span className="text-slate-400">Thương hiệu: </span>
                  <span className="text-white font-medium">{product.brand}</span>
                </div>
                <div className="bg-slate-900/50 p-2.5 rounded border border-slate-700/50">
                  <span className="text-slate-400">Dung lượng: </span>
                  <span className="text-white font-medium">{product.capacity}</span>
                </div>
                <div className="bg-slate-900/50 p-2.5 rounded border border-slate-700/50">
                  <span className="text-slate-400">Tốc độ Bus: </span>
                  <span className="text-white font-medium">{product.bus}</span>
                </div>
                <div className="bg-slate-900/50 p-2.5 rounded border border-slate-700/50">
                  <span className="text-slate-400">Bảo hành: </span>
                  <span className="text-emerald-400 font-medium">{product.warranty || "36 tháng 1 đổi 1"}</span>
                </div>
              </div>
            </div>

            {product.isCombo && Array.isArray(product.comboItems) && product.comboItems.length > 0 && (
              <div className="border-t border-slate-700 pt-4 space-y-2">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Thành phần trong gói Combo
                </h3>
                <div className="space-y-1.5 text-xs">
                  {product.comboItems.map((ci, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-slate-900/60 border border-slate-700/60 rounded-lg px-3 py-2"
                    >
                      <span className="text-slate-200 font-medium">{ci.name}</span>
                      <span className="text-blue-400 font-bold shrink-0 ml-2">x{ci.qty}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action button */}
          <div className="pt-4 border-t border-slate-700">
            <button
              onClick={() => onAddToCart && onAddToCart(product)}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg shadow-blue-600/30 cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Thêm Vào Giỏ Hàng</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mô tả chi tiết sản phẩm */}
      <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-700 pb-3">
          <FileText className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">Mô Tả Sản Phẩm</h2>
        </div>

        <div className="text-sm text-slate-300 leading-relaxed space-y-3">
          <p>
            {product.description
              ? product.description
              : `${product.name} là dòng bộ nhớ RAM chính hãng đến từ thương hiệu ${product.brand || "uy tín"}, được thiết kế tối ưu cho hệ thống ${product.category || "PC & Laptop"} với chuẩn ${product.type || "DDR4/DDR5"}, dung lượng ${product.capacity || "tiêu chuẩn"} và tốc độ Bus ${product.bus || "cao"}.`}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-3.5 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white text-xs">Hiệu năng ổn định</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Đáp ứng mượt mà nhu cầu làm việc đa nhiệm, chơi game và đồ họa.
                </div>
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-3.5 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white text-xs">Tương thích rộng rãi</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Hỗ trợ tốt hầu hết bo mạch chủ chuẩn {product.type} cho {product.category}.
                </div>
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-3.5 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white text-xs">Bảo hành chính hãng</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {product.warranty || "Bảo hành 36 tháng 1 đổi 1"} nếu phát sinh lỗi kỹ thuật.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Đánh giá sản phẩm */}
      <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">Đánh Giá Sản Phẩm</h2>
          </div>
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2">
            <span className="text-xl font-extrabold text-amber-400">{avgRating}</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= Math.round(Number(avgRating))
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-600"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-slate-400">({reviews.length} đánh giá)</span>
          </div>
        </div>

        {/* Form gửi đánh giá */}
        <form onSubmit={handleSubmitReview} className="bg-slate-900/60 border border-slate-700/70 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold">Đánh giá của bạn:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setReviewRating(star)}
                    className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= (hoverRating || reviewRating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={reviewAuthor}
              onChange={(e) => setReviewAuthor(e.target.value)}
              placeholder="Tên của bạn..."
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 sm:w-56"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi đánh giá</span>
            </button>
          </div>
        </form>

        {/* Danh sách đánh giá */}
        {reviews.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400">
            Chưa có đánh giá nào cho sản phẩm này.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-slate-900/40 border border-slate-700/60 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-blue-600/30 text-blue-300 text-xs font-bold flex items-center justify-center">
                      {(rev.author || "K").charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-semibold text-white">{rev.author}</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-600"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400">{rev.createdAt}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
