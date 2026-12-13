import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  X, Box, Plus, Trash2, Search, Package, ChevronRight, ArrowLeft,
  Tag, Layers, CheckCircle2, HelpCircle, Info, Image as ImageIcon,
  Upload, ChevronDown, Check, Printer, Eye, Save
} from "lucide-react";
import { initialProducts, PRODUCT_TYPES, PRODUCT_BRANDS } from "../../data/productsData";
import { getStoredInventory } from "../../utils/inventorySync";
import { formatPrice } from "../../utils/formatCurrency";
import InventoryHelpModal from "./InventoryHelpModal";
import ComboDetailPage from "./ComboDetailPage";

// Dữ liệu mẫu combo phong phú và thực tế
const INITIAL_COMBOS = [
  {
    id: "CMB-001",
    sku: "CMB-DUAL-KF-16GB",
    name: "Combo Dual-Channel Kingston Fury Beast 16GB (2x8GB) DDR4 3200MHz",
    comboPrice: 899000,
    createdAt: "18/03/2024",
    description: "Bộ đôi RAM Kingston chạy kênh đôi Dual-channel tối ưu tốc độ cho PC chơi game eSports và đa nhiệm mượt mà.",
    items: [
      {
        productId: "SP001",
        sku: "RAM-KINGSTON-DDR4-8GB",
        name: "RAM Kingston Fury Beast 8GB (1x8GB) DDR4 3200MHz",
        qty: 2,
        salePrice: 490000,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "CMB-002",
    sku: "CMB-CORSAIR-RGB-32GB",
    name: "Combo Streamer Pro: Corsair Vengeance RGB 32GB (2x16GB) DDR4 3600MHz",
    comboPrice: 2290000,
    createdAt: "20/03/2024",
    description: "Dung lượng 32GB kèm dải LED RGB iCUE sống động, đáp ứng đa nhiệm livestream và dựng video chuyên nghiệp.",
    items: [
      {
        productId: "SP002",
        sku: "RAM-CORSAIR-RGB-16GB",
        name: "RAM Corsair Vengeance RGB Pro 16GB (1x16GB) DDR4 3600MHz",
        qty: 2,
        salePrice: 1250000,
        image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "CMB-003",
    sku: "CMB-GSKILL-Z5-64GB",
    name: "Combo Flagship DDR5: G.Skill Trident Z5 RGB 64GB (2x32GB) 6000MHz",
    comboPrice: 6390000,
    createdAt: "22/03/2024",
    description: "Gói combo DDR5 tốc độ siêu cao 6000MHz dành cho dàn máy Intel Gen 14 & AMD Ryzen 7000/9000 series.",
    items: [
      {
        productId: "SP003",
        sku: "RAM-GSKILL-DDR5-32GB",
        name: "RAM G.Skill Trident Z5 RGB 32GB (1x32GB) DDR5 6000MHz",
        qty: 2,
        salePrice: 3490000,
        image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "CMB-004",
    sku: "CMB-QUAD-KF-64GB",
    name: "Combo Quái Thú Workstation: Kingston Fury 64GB (4x16GB) DDR4 3200MHz",
    comboPrice: 3190000,
    createdAt: "25/03/2024",
    description: "Gói 4 thanh RAM lấp đầy 4 khe bo mạch chủ, siêu bền bỉ cho máy trạm kiến trúc và đồ họa 3D nặng.",
    items: [
      {
        productId: "SP001",
        sku: "RAM-KINGSTON-DDR4-16GB",
        name: "RAM Kingston Fury Beast 16GB (1x16GB) DDR4 3200MHz",
        qty: 4,
        salePrice: 890000,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "CMB-005",
    sku: "CMB-CRUCIAL-OFFICE-16GB",
    name: "Combo Nâng Cấp Văn Phòng: Crucial Basics 16GB (2x8GB) DDR4 2666MHz",
    comboPrice: 690000,
    createdAt: "28/03/2024",
    description: "Giải pháp nâng cấp tiết kiệm, hoạt động 24/7 ổn định cho dàn máy kế toán và khối văn phòng doanh nghiệp.",
    items: [
      {
        productId: "SP004",
        sku: "RAM-CRUCIAL-DDR4-8GB",
        name: "RAM Crucial 8GB (1x8GB) DDR4 2666MHz",
        qty: 2,
        salePrice: 380000,
        image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&auto=format&fit=crop&q=60"
      }
    ]
  },
  {
    id: "CMB-006",
    sku: "CMB-HYBRID-CREATOR-32GB",
    name: "Combo Đồ Họa Đa Kênh: Kingston Fury 16GB + Corsair Vengeance 16GB DDR4",
    comboPrice: 2050000,
    createdAt: "29/03/2024",
    description: "Gói kết hợp 2 thanh RAM chuyên dụng: 1 thanh Kingston Fury Beast 16GB 3200MHz và 1 thanh Corsair Vengeance RGB 16GB 3600MHz tối ưu render đồ họa và đa nhiệm.",
    items: [
      {
        productId: "SP001",
        sku: "RAM-KINGSTON-DDR4-16GB",
        name: "RAM Kingston Fury Beast 16GB (1x16GB) DDR4 3200MHz",
        qty: 1,
        salePrice: 890000,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop&q=60",
        specs: {
          brand: "Kingston",
          model: "Fury Beast Black",
          capacity: "16GB",
          type: "DDR4",
          bus: "3200MHz",
          latency: "CL16-18-18",
          voltage: "1.35V",
          rgb: "Không LED",
          heatsink: "Nhôm sơn tĩnh điện đen",
          formFactor: "288-Pin DDR4 UDIMM",
          warranty: "36 Tháng chính hãng",
          ecc: "Non-ECC Unbuffered"
        }
      },
      {
        productId: "SP002",
        sku: "RAM-CORSAIR-RGB-16GB",
        name: "RAM Corsair Vengeance RGB Pro 16GB (1x16GB) DDR4 3600MHz",
        qty: 1,
        salePrice: 1250000,
        image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&auto=format&fit=crop&q=60",
        specs: {
          brand: "Corsair",
          model: "Vengeance RGB PRO",
          capacity: "16GB",
          type: "DDR4",
          bus: "3600MHz",
          latency: "CL18-22-22",
          voltage: "1.35V",
          rgb: "LED RGB Đa vùng iCUE sống động",
          heatsink: "Nhôm Anodized tản nhiệt cao cấp",
          formFactor: "288-Pin DDR4 UDIMM",
          warranty: "36 Tháng chính hãng",
          ecc: "Non-ECC Unbuffered"
        }
      }
    ]
  }
];

export default function ComboProductsPage({
  embedded = false,
  resetTrigger = 0,
  selectedComboIds: externalSelectedIds,
  onSelectComboIds: externalOnSelectIds,
  viewingComboId = null,
  onClearViewingCombo = () => {},
}) {
  const [combos, setCombos] = useState(() => {
    try {
      const saved = localStorage.getItem("ram_combo_products");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Chuẩn hóa và làm sạch ID nếu có combo bị trùng ID hoặc thiếu ID
          const seenIds = new Set();
          let hasDuplicate = false;
          const cleaned = parsed.map((c, idx) => {
            let id = c.id;
            if (!id || seenIds.has(id)) {
              hasDuplicate = true;
              id = `CMB-CUSTOM-${Date.now().toString().slice(-4)}-${idx + 1}`;
            }
            seenIds.add(id);
            return { ...c, id };
          });
          if (hasDuplicate) {
            try {
              localStorage.setItem("ram_combo_products", JSON.stringify(cleaned));
            } catch (e) {}
          }
          return cleaned;
        }
      }
    } catch (e) {}
    return INITIAL_COMBOS;
  });

  const [comboSearch, setComboSearch] = useState("");
  const [view, setView] = useState("list"); // list | add | edit
  const [editingCombo, setEditingCombo] = useState(null);

  // Đọc danh sách sản phẩm thực tế từ kho lưu trữ chung
  const [inventoryProducts, setInventoryProducts] = useState(getStoredInventory);

  // Lắng nghe sự kiện đồng bộ kho khi giá hoặc tồn kho thay đổi
  useEffect(() => {
    const handleSync = () => {
      setInventoryProducts(getStoredInventory());
    };
    window.addEventListener("inventory_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("inventory_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Lấy đơn giá bán lẻ mới nhất của linh kiện từ kho
  const getComponentSalePrice = (item) => {
    for (const p of inventoryProducts) {
      if (p.variants && p.variants.length > 0) {
        const v = p.variants.find(v => v.sku === item.sku || v.id === item.id);
        if (v) return Number(v.salePrice) || 0;
      }
      if (p.sku === item.sku || p.id === item.id) return Number(p.salePrice) || 0;
    }
    return Number(item.salePrice) || 0;
  };

  const filteredCombos = combos.filter(c =>
    c.name.toLowerCase().includes(comboSearch.toLowerCase()) ||
    (c.sku && c.sku.toLowerCase().includes(comboSearch.toLowerCase()))
  );

  // Lắng nghe khi có yêu cầu xem từ nút header "Xem sản phẩm"
  useEffect(() => {
    if (viewingComboId) {
      const found = combos.find(c => c.id === viewingComboId);
      if (found) {
        setEditingCombo(found);
        setView("edit");
      }
      onClearViewingCombo();
    }
  }, [viewingComboId]);

  // Khi người dùng bấm lại vào tab "Combo sản phẩm" trên thanh điều hướng -> reset về danh sách combo
  useEffect(() => {
    setView("list");
    setEditingCombo(null);
  }, [resetTrigger]);

  const saveCombos = (newCombos) => {
    setCombos(newCombos);
    try {
      localStorage.setItem("ram_combo_products", JSON.stringify(newCombos));
      localStorage.setItem("ram_combo_seeded_2026_v2", "true");
      window.dispatchEvent(new Event("inventory_updated"));
    } catch (e) {}
  };

  if (view === "add" || view === "edit") {
    const currentActiveCombo = editingCombo || combos[0];
    return (
      <ComboDetailPage
        combo={view === "add" ? null : currentActiveCombo}
        combosList={view === "add" ? [] : (currentActiveCombo ? [currentActiveCombo] : [])}
        isAddMode={view === "add"}
        products={inventoryProducts}
        onSelectCombo={(c) => setEditingCombo(c)}
        onSave={(savedCombo) => {
          if (view === "edit") {
            saveCombos(combos.map(c => c.id === savedCombo.id ? savedCombo : c));
          } else {
            saveCombos([savedCombo, ...combos]);
          }
          setEditingCombo(null);
          setView("list");
        }}
        onDelete={(deletedComboId) => {
          const nextCombos = combos.filter(c => c.id !== deletedComboId);
          saveCombos(nextCombos);
          if (editingCombo?.id === deletedComboId) {
            setEditingCombo(null);
          }
          if (nextCombos.length > 0) {
            setEditingCombo(nextCombos[0]);
          } else {
            setView("list");
          }
        }}
        onCancel={() => { setEditingCombo(null); setView("list"); }}
      />
    );
  }

  const content = (
    <div className={embedded ? "py-4" : "max-w-5xl mx-auto px-6 py-8"}>
      {combos.length === 0 ? (
        // Empty state
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-20 text-center">
          <div className="w-28 h-28 mb-6 opacity-80">
            <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="100" cy="100" r="90" fill="#EFF6FF"/>
              <rect x="55" y="70" width="90" height="70" rx="10" fill="#BFDBFE"/>
              <rect x="65" y="55" width="70" height="20" rx="6" fill="#93C5FD"/>
              <rect x="80" y="90" width="40" height="8" rx="4" fill="#3B82F6"/>
              <rect x="85" y="108" width="30" height="6" rx="3" fill="#93C5FD"/>
              <circle cx="140" cy="145" r="22" fill="#3B82F6"/>
              <line x1="134" y1="145" x2="146" y2="145" stroke="white" strokeWidth="3" strokeLinecap="round"/>
              <line x1="140" y1="139" x2="140" y2="151" stroke="white" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-700 mb-2">Cửa hàng của bạn chưa có combo sản phẩm nào</h2>
          <p className="text-sm text-gray-400 mb-6">Thêm mới hoặc nhập danh sách combo sản phẩm của bạn.</p>
          <button
            onClick={() => { setEditingCombo(null); setView("add"); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-md shadow-blue-500/25 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm mới combo
          </button>
        </div>
      ) : (
        // Danh sách combo
        <div className="space-y-4">
          {/* Thanh công cụ tìm kiếm và Thêm mới */}
          <div className="bg-white rounded-xl border border-gray-200 p-3.5 flex items-center justify-between gap-4 shadow-2xs">
            {/* Ô tìm kiếm kéo dài sát nút Thêm mới combo */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Tìm kiếm theo tên combo hoặc SKU..."
                value={comboSearch}
                onChange={e => setComboSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
              />
              {comboSearch && (
                <button
                  type="button"
                  onClick={() => setComboSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => { setEditingCombo(null); setView("add"); }}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm mới combo
            </button>
          </div>

          {/* Danh sách các thẻ Combo */}
          <div className="grid grid-cols-1 gap-4">
            {filteredCombos.map(combo => {
              const originalTotal = (combo.items || []).reduce((sum, item) => sum + getComponentSalePrice(item) * (Number(item.qty) || 1), 0);
              const discountAmount = Math.max(0, originalTotal - combo.comboPrice);
              const discountPercent = originalTotal > 0 ? Math.round((discountAmount / originalTotal) * 100) : 0;

              return (
                <div
                  key={combo.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition p-5 space-y-4"
                >
                  {/* Header card: Icon, Tên combo, SKU, Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3.5">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                        <Box className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            onClick={() => { setEditingCombo(combo); setView("edit"); }}
                            className="font-bold text-gray-900 text-sm hover:text-blue-600 cursor-pointer transition"
                            title="Nhấp để xem và chỉnh sửa thông tin combo"
                          >
                            {combo.name}
                          </span>
                          {combo.sku && (
                            <span className="text-[11px] font-mono px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                              {combo.sku}
                            </span>
                          )}
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Còn hàng
                          </span>
                        </div>
                        {combo.description && (
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{combo.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => { setEditingCombo(combo); setView("edit"); }}
                        className="px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition cursor-pointer"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCombos(combos.filter(c => c.id !== combo.id))}
                        className="p-1.5 rounded-lg border border-gray-200 hover:border-red-200 hover:bg-red-50 text-gray-400 hover:text-red-500 transition cursor-pointer"
                        title="Xóa combo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Danh sách linh kiện trong combo */}
                  <div className="bg-gray-50/70 border border-gray-100 rounded-xl p-3">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-gray-400" />
                      <span>Sản phẩm thành phần ({combo.items?.length || 0})</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {combo.items?.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2.5 bg-white p-2 rounded-lg border border-gray-200/80">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-8 h-8 rounded-md object-cover border border-gray-100 shrink-0" />
                          ) : (
                            <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-gray-800 truncate" title={item.name}>
                              {item.name}
                            </div>
                            <div className="text-[11px] text-gray-400">
                              SL: <strong className="text-gray-700 font-semibold">{item.qty || 1}</strong> × {formatPrice(getComponentSalePrice(item))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer card: Giá gốc vs Giá combo & Tiết kiệm */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="text-xs text-gray-400">
                      Ngày tạo: {combo.createdAt || "Hôm nay"}
                    </div>
                    <div className="flex items-center gap-3">
                      {discountAmount > 0 && (
                        <div className="text-right">
                          <span className="text-xs text-gray-400 line-through">
                            {formatPrice(originalTotal)}
                          </span>
                          <span className="ml-1.5 text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                            Tiết kiệm {formatPrice(discountAmount)} (-{discountPercent}%)
                          </span>
                        </div>
                      )}
                      <div className="text-right">
                        <span className="text-xs text-gray-500 block">Giá combo:</span>
                        <span className="text-base font-bold text-blue-600">
                          {formatPrice(combo.comboPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <Link
              to="/admin/kho"
              className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quản lý kho</span>
            </Link>
            <h1 className="text-xl font-bold text-gray-800">Combo sản phẩm</h1>
            <p className="text-xs text-gray-500 mt-0.5">Quản lý và thiết lập các gói combo RAM ưu đãi cho khách hàng</p>
          </div>
        </div>
      </div>
      {content}
    </div>
  );
}
