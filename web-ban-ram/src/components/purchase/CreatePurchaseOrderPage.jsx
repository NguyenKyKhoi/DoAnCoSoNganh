import { useState, useRef, useEffect, useMemo } from "react";
import { X, ChevronDown, Search, Plus, Package, CheckCircle2 } from "lucide-react";
import { ramProducts } from "../../data/ramData";
import { getStoredInventory } from "../../utils/inventorySync";
import AddSupplierModal from "./AddSupplierModal";
import { formatPrice, formatDateTime } from "../../utils/formatCurrency";
import {
  calculateActualCostPrice,
  calculateRetailPrice,
  POPULAR_MARGINS,
} from "../../utils/pricingUtils";

const BRANCHES = ["Chi nhánh Hà Nội"];
const PRICE_POLICIES = ["Giá nhập", "Giá bán lẻ"];
const TAX_OPTIONS = ["Giá chưa bao gồm thuế", "Giá đã bao gồm thuế", "Không tính thuế"];

function SupplierSearch({ suppliers, selected, onSelect, onAddNew }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = suppliers.filter((s) =>
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    s.phone.includes(query)
  );

  if (selected) {
    return (
      <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 w-fit">
        <span className="text-blue-700 font-medium text-sm">{selected.name}</span>
        <button
          onClick={() => onSelect(null)}
          className="text-blue-400 hover:text-blue-600 transition cursor-pointer ml-1"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white transition">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Tìm kiếm nhà cung cấp... (F4)"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder:text-gray-400"
        />
      </div>

      {open && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <button
            onClick={() => { setOpen(false); onAddNew(); }}
            className="flex items-center gap-2 w-full px-4 py-3 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition cursor-pointer border-b border-gray-100"
          >
            <Plus className="w-4 h-4" />
            Thêm mới nhà cung cấp
          </button>
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">Không có kết quả</div>
          ) : (
            <div className="max-h-48 overflow-y-auto">
              {filtered.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { onSelect(s); setOpen(false); setQuery(""); }}
                  className="flex flex-col items-start w-full px-4 py-2.5 hover:bg-gray-50 transition cursor-pointer border-b border-gray-50 last:border-0"
                >
                  <span className="text-sm font-medium text-gray-800">{s.name}</span>
                  <span className="text-xs text-gray-400">{s.phone} • {s.area}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ProductSearch({ items = [], onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const searchList = useMemo(() => {
    try {
      const inv = getStoredInventory();
      if (inv && inv.length > 0) {
        const map = new Map();
        inv.forEach((p) => {
          if (p && p.name) map.set(p.name.toLowerCase().trim(), p);
        });
        ramProducts.forEach((p) => {
          if (p && p.name) {
            const key = p.name.toLowerCase().trim();
            if (!map.has(key)) {
              map.set(key, p);
            }
          }
        });
        return Array.from(map.values());
      }
    } catch {}
    return ramProducts;
  }, [open]);

  const filtered = searchList.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.type && p.type.toLowerCase().includes(q)) ||
      (p.capacity && p.capacity.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q))
    );
  });

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500 bg-white transition">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm cần nhập... (F3)"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder:text-gray-400"
        />
      </div>

      {open && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-72 flex flex-col">
          {filtered.length === 0 ? (
            <div className="px-4 py-4 text-sm text-gray-400 text-center">
              Không tìm thấy sản phẩm phù hợp
            </div>
          ) : (
            <div className="overflow-y-auto flex-1">
              {filtered.map((p) => {
                const addedCount = items
                  .filter((i) => i.productId === p.id)
                  .reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => { onSelect(p); setOpen(false); setQuery(""); }}
                    className="flex items-center justify-between w-full px-4 py-2.5 hover:bg-gray-50 transition cursor-pointer border-b border-gray-50 last:border-0"
                  >
                    <div className="flex items-center gap-3 text-left flex-1 min-w-0 pr-2">
                      <Package className="w-4 h-4 text-blue-400 shrink-0" />
                      <div className="truncate">
                        <div className="text-sm font-medium text-gray-800 truncate">{p.name}</div>
                        <div className="text-xs text-gray-400">{p.brand} • {p.type || "RAM"} • {p.capacity || "Nhiều phiên bản"}</div>
                      </div>
                    </div>
                    {addedCount > 0 && (
                      <span className="text-[11px] bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded-full shrink-0">
                        Đã chọn ({addedCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                const newId = `SP_NEW_${Date.now()}`;
                const capMatch = query.match(/(\d+\s*GB|\d+\s*TB)/i);
                const capacity = capMatch ? capMatch[1].replace(/\s+/g, "").toUpperCase() : "16GB";
                const busMatch = query.match(/(\d{4,5}\s*MHz)/i);
                const bus = busMatch ? busMatch[1].replace(/\s+/g, "").toUpperCase() : "3200MHz";
                const isDdr5 = /ddr5/i.test(query);
                const isLaptop = /laptop/i.test(query);
                const brand = /corsair/i.test(query) ? "Corsair" : /kingston/i.test(query) ? "Kingston" : /g\.?skill/i.test(query) ? "G.Skill" : /crucial/i.test(query) ? "Crucial" : /teamgroup/i.test(query) ? "TeamGroup" : "Khác";

                onSelect({
                  id: newId,
                  name: query.trim(),
                  brand: brand,
                  type: isDdr5 ? "DDR5" : "DDR4",
                  category: isLaptop ? "Laptop" : "PC",
                  capacity: capacity,
                  bus: bus,
                  price: 1200000,
                  importPrice: 850000,
                  sku: `RAM-NEW-${Date.now().toString().slice(-4)}`
                });
                setOpen(false);
                setQuery("");
              }}
              className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-blue-600 bg-blue-50/80 hover:bg-blue-100 transition cursor-pointer border-t border-gray-100 shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="truncate">Nhập mặt hàng mới chưa có trong kho: <strong>"{query.trim()}"</strong></span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}


export default function CreatePurchaseOrderPage({
  suppliers,
  onAddSupplier,
  onSaveOrder,
  onCancel,
  initialOrder = null,
  isEditMode = false,
}) {
  const [selectedSupplier, setSelectedSupplier] = useState(() => {
    if (!initialOrder) return null;
    return (
      suppliers.find((s) => s.id === initialOrder.supplierId || s.name === initialOrder.supplierName) || {
        id: initialOrder.supplierId || "NCC_TEMP",
        name: initialOrder.supplierName,
        phone: initialOrder.supplierPhone || "0912 345 678",
        address: initialOrder.supplierAddress || initialOrder.branch || "Chi nhánh Hà Nội",
      }
    );
  });
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [branch, setBranch] = useState(initialOrder?.branch || "Chi nhánh Hà Nội");
  const [pricePolicy, setPricePolicy] = useState(initialOrder?.pricePolicy || "Giá nhập");
  const [taxPolicy, setTaxPolicy] = useState(initialOrder?.taxPolicy || "Giá chưa bao gồm thuế");
  const [reference, setReference] = useState(initialOrder?.reference || "");
  const [deliveryDate, setDeliveryDate] = useState(initialOrder?.deliveryDate || "");
  const [note, setNote] = useState(initialOrder?.note || "");
  const [shippingCost, setShippingCost] = useState(initialOrder?.shippingCost || 0);
  const [items, setItems] = useState(() => {
    if (!initialOrder?.items) return [];
    return initialOrder.items.map((it, idx) => ({
      ...it,
      lineId: it.lineId || `line_${it.productId || idx}_${Date.now()}_${idx}`,
    }));
  });
  const [showActionMenu, setShowActionMenu] = useState(false);

  // Quản lý địa chỉ xuất hàng & địa chỉ xuất hoá đơn
  const [shippingAddress, setShippingAddress] = useState(initialOrder?.shippingAddress || null);
  const [billingAddress, setBillingAddress] = useState(initialOrder?.billingAddress || null);
  const [editAddressModal, setEditAddressModal] = useState(null); // 'shipping' | 'billing' | null
  const [tempAddress, setTempAddress] = useState({ title: "", phone: "", address: "", area: "" });

  // Tự động đồng bộ cả 2 địa chỉ theo Nhà cung cấp được chọn/thêm mới
  useEffect(() => {
    if (selectedSupplier) {
      setShippingAddress({
        title: "Giao hàng",
        phone: selectedSupplier.phone || "",
        address: selectedSupplier.address || "",
        area: selectedSupplier.area || "",
      });
      setBillingAddress({
        title: "Hoá đơn VAT",
        phone: selectedSupplier.phone || "",
        address: selectedSupplier.address || "",
        area: selectedSupplier.area || "",
      });
    } else {
      setShippingAddress(null);
      setBillingAddress(null);
    }
  }, [selectedSupplier]);

  const currentShipping = shippingAddress || {
    title: "Giao hàng",
    phone: selectedSupplier?.phone || "",
    address: selectedSupplier?.address || "",
    area: selectedSupplier?.area || "",
  };

  const currentBilling = billingAddress || {
    title: "Hoá đơn VAT",
    phone: selectedSupplier?.phone || "",
    address: selectedSupplier?.address || "",
    area: selectedSupplier?.area || "",
  };

  const handleSaveAddress = () => {
    if (editAddressModal === "shipping") {
      setShippingAddress({ ...tempAddress });
    } else if (editAddressModal === "billing") {
      setBillingAddress({ ...tempAddress });
    }
    setEditAddressModal(null);
  };

  const addProduct = (product) => {
    // Nếu sản phẩm đã có trên bảng, cộng dồn số lượng thêm 1
    const existingIdx = items.findIndex((i) => i.productId === product.id);
    if (existingIdx !== -1) {
      setItems((prev) => {
        const updated = [...prev];
        const curQty = Number(updated[existingIdx].quantity) || 0;
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: curQty + 1,
        };
        return updated;
      });
      return;
    }

    // Nếu chưa có, thêm sản phẩm mới vào bảng
    const impPrice = product.importPrice || Math.round((product.price || product.salePrice || 1000000) * 0.75);
    const prodBrand = product.brand || "Khác";
    const prodType = product.type || "DDR4";
    const prodCap = product.capacity || "16GB";

    setItems((prev) => [
      ...prev,
      {
        lineId: `line_${product.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        productId: product.id,
        sku: product.sku || `RAM-${prodBrand.toUpperCase().replace(/\./g, "")}-${prodType}-${prodCap}`.replace(/\s/g, ""),
        name: product.name,
        brand: prodBrand,
        type: prodType,
        category: product.category || "PC",
        capacity: prodCap,
        bus: product.bus || "3200MHz",
        image: product.image,
        importPrice: impPrice,
        salePrice: product.salePrice || product.price,
        quantity: 1,
        discount: 0,
        tax: 10,
        serials: [],
      },
    ]);
  };

  const updateItem = (idx, field, value) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: value };
      return updated;
    });
  };

  const removeItem = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  // Tính toán tài chính
  const calcItemTotal = (item) => {
    const sub = item.importPrice * item.quantity;
    const afterDiscount = sub - (sub * item.discount) / 100;
    const taxAmount = taxPolicy === "Giá chưa bao gồm thuế" ? (afterDiscount * item.tax) / 100 : 0;
    return afterDiscount + taxAmount;
  };

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const totalItemAmount = items.reduce((s, i) => s + calcItemTotal(i), 0);
  const totalDiscount = items.reduce((s, i) => s + (i.importPrice * i.quantity * i.discount) / 100, 0);
  const totalAmount = totalItemAmount + (Number(shippingCost) || 0);
  const allocatedCostPerUnit = totalQty > 0 ? Math.round((Number(shippingCost) || 0) / totalQty) : 0;

  const handleSave = (mode) => {
    if (!selectedSupplier) { alert("Vui lòng chọn nhà cung cấp!"); return; }
    if (items.length === 0) { alert("Vui lòng thêm ít nhất 1 sản phẩm!"); return; }

    const order = {
      id: isEditMode ? initialOrder.id : `PON${String(Date.now()).slice(-5)}`,
      code: isEditMode ? initialOrder.code : `PON${String(Date.now()).slice(-5)}`,
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      supplierPhone: currentShipping.phone || selectedSupplier.phone,
      supplierAddress: currentShipping.address || selectedSupplier.address,
      supplierArea: currentShipping.area || selectedSupplier.area,
      shippingAddress: currentShipping,
      billingAddress: currentBilling,
      branch,
      pricePolicy,
      taxPolicy,
      reference,
      deliveryDate,
      note,
      shippingCost: Number(shippingCost) || 0,
      status: isEditMode
        ? initialOrder.status
        : (mode === "draft" ? "draft" : (mode === "ordered_approved" ? "delivering" : "ordered")),
      paymentStatus: isEditMode ? initialOrder.paymentStatus : "unpaid",
      warehouseStatus: isEditMode ? initialOrder.warehouseStatus : "pending",
      items,
      totalAmount,
      createdAt: isEditMode ? initialOrder.createdAt : formatDateTime(new Date()),
      createdBy: isEditMode ? initialOrder.createdBy : "admin",
      returns: isEditMode ? (initialOrder.returns || []) : [],
    };
    onSaveOrder(order, isEditMode);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header - Đồng bộ không kẻ ngang ở dưới, khoảng trống rộng rãi đều đặn */}
      <div className="bg-white px-8 py-5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex flex-col">
          <button
            onClick={onCancel}
            className="text-blue-600 hover:underline text-xs cursor-pointer w-fit mb-1 font-medium flex items-center gap-1"
          >
            ← Đơn nhập hàng
          </button>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">
            {isEditMode
              ? `Chỉnh sửa đơn nhập ${initialOrder?.code}`
              : initialOrder
              ? `Tạo đơn nhập hàng (Sao chép từ ${initialOrder?.code})`
              : "Tạo đơn nhập hàng"}
          </h1>
        </div>

        {/* Stepper rộng rãi, to và cân đối đồng bộ */}
        <div className="hidden md:flex items-center gap-1.5">
          {["Đặt hàng", "Duyệt", "Nhập kho", "Hoàn thành"].map((step, i) => (
            <div key={step} className="flex items-center gap-1.5">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                  i === 0
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-gray-300 text-gray-400 bg-white"
                }`}>
                  {i === 0 ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs mt-1.5 whitespace-nowrap ${i === 0 ? "text-blue-600 font-semibold" : "text-gray-400"}`}>
                  {step}
                </span>
              </div>
              {i < 3 && (
                <div className="w-20 h-0.5 mb-6 bg-gray-200" />
              )}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {isEditMode ? (
            <button
              onClick={() => handleSave("save_edit")}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition cursor-pointer shadow-sm"
            >
              Lưu thay đổi
            </button>
          ) : (
            <div className="relative">
              <div className="flex border border-blue-600 rounded-lg overflow-hidden shadow-sm">
                <button
                  onClick={() => handleSave("ordered_approved")}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 transition cursor-pointer"
                >
                  Đặt hàng và duyệt
                </button>
                <button
                  onClick={() => setShowActionMenu(!showActionMenu)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-2 border-l border-blue-500 transition cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
              {showActionMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowActionMenu(false)}></div>
                  <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 w-48 text-sm">
                    <button
                      onClick={() => { handleSave("draft"); setShowActionMenu(false); }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                    >
                      Đặt hàng (Nháp)
                    </button>
                    <button
                      onClick={() => { handleSave("ordered_approved"); setShowActionMenu(false); }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                    >
                      Đặt hàng và duyệt
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body: 2 cột */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cột trái: NCC + Sản phẩm */}
        <div className="lg:col-span-2 space-y-4">
          {/* Thông tin nhà cung cấp */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-5 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700">Thông tin nhà cung cấp</h2>
            </div>
            <div className="p-5 space-y-3">
              <SupplierSearch
                suppliers={suppliers}
                selected={selectedSupplier}
                onSelect={setSelectedSupplier}
                onAddNew={() => setShowAddSupplier(true)}
              />

              {/* Chi tiết NCC sau khi chọn */}
              {selectedSupplier && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100 mt-3">
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide mb-2">
                      Địa chỉ xuất hàng
                    </p>
                    <div className="text-xs text-gray-600 space-y-0.5">
                      <p className="font-semibold text-gray-700">{currentShipping.title || "Giao hàng"}</p>
                      <p>{currentShipping.phone}</p>
                      <p>{currentShipping.address}</p>
                      <p>{currentShipping.area}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setTempAddress({ ...currentShipping });
                          setEditAddressModal("shipping");
                        }}
                        className="text-blue-600 hover:underline text-xs mt-1.5 cursor-pointer font-medium block"
                      >
                        Thay đổi địa chỉ
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide mb-2">
                      Địa chỉ xuất hoá đơn
                    </p>
                    <div className="text-xs text-gray-600 space-y-0.5">
                      <p className="font-semibold text-gray-700">{currentBilling.title || "Hoá đơn VAT"}</p>
                      <p>{currentBilling.phone}</p>
                      <p>{currentBilling.address}</p>
                      <p>{currentBilling.area}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setTempAddress({ ...currentBilling });
                          setEditAddressModal("billing");
                        }}
                        className="text-blue-600 hover:underline text-xs mt-1.5 cursor-pointer font-medium block"
                      >
                        Thay đổi địa chỉ
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Thông tin sản phẩm */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-700">Thông tin sản phẩm</h2>
            </div>
            <div className="p-5 space-y-4">
              <ProductSearch
                items={items}
                onSelect={addProduct}
              />

              {/* Table sản phẩm */}
              {items.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left text-xs text-gray-500 font-medium py-2 pr-4 w-32">Mã SKU</th>
                        <th className="text-left text-xs text-gray-500 font-medium py-2 pr-4">Tên sản phẩm</th>
                        <th className="text-right text-xs text-gray-500 font-medium py-2 pr-4 w-28">Đơn giá nhập</th>
                        <th className="text-right text-xs text-gray-500 font-medium py-2 pr-4 w-20">SL</th>
                        <th className="text-right text-xs text-gray-500 font-medium py-2 pr-4 w-20">CK(%)</th>
                        <th className="text-right text-xs text-gray-500 font-medium py-2 pr-4 w-20">Thuế(%)</th>
                        <th className="text-right text-xs text-gray-500 font-medium py-2 w-28">Thành tiền</th>
                        <th className="w-8"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.map((item, idx) => (
                        <tr key={item.lineId || `${item.productId}-${idx}`} className="align-top">
                          <td className="py-3 pr-4">
                            <span className="text-xs font-mono text-blue-600">{item.sku}</span>
                            <div className="text-xs text-gray-400 mt-0.5">{item.type}</div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="text-sm font-medium text-gray-800 leading-snug">{item.name}</div>
                          </td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              value={item.importPrice}
                              onChange={(e) => updateItem(idx, "importPrice", Number(e.target.value))}
                              className="w-full border border-gray-200 rounded px-2 py-1 text-right text-xs focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 font-medium"
                            />
                            {(() => {
                              const actual = calculateActualCostPrice({
                                supplierPrice: item.importPrice,
                                discountPercent: item.discount,
                                totalShippingCost: shippingCost,
                                totalQuantity: totalQty,
                              });
                              return (
                                <div className="text-[10px] text-emerald-700 font-medium text-right mt-0.5 whitespace-nowrap" title="Giá nhập thực tế = Đơn giá NCC - Chiết khấu + (Chi phí / Tổng SL)">
                                  Giá vốn: {formatPrice(actual)}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))}
                              className="w-full border border-gray-200 rounded px-2 py-1 text-right text-xs focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                              min={0}
                            />
                          </td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              value={item.discount}
                              onChange={(e) => updateItem(idx, "discount", Number(e.target.value))}
                              className="w-full border border-gray-200 rounded px-2 py-1 text-right text-xs focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                              min={0} max={100}
                            />
                          </td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              value={item.tax}
                              onChange={(e) => updateItem(idx, "tax", Number(e.target.value))}
                              className="w-full border border-gray-200 rounded px-2 py-1 text-right text-xs focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                              min={0} max={100}
                            />
                          </td>
                          <td className="py-3 text-right text-sm font-semibold text-blue-700">
                            {formatPrice(calcItemTotal(item))}
                          </td>
                          <td className="py-3 text-center">
                            <button
                              onClick={() => removeItem(idx)}
                              className="text-gray-300 hover:text-red-500 transition cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-10 space-y-3">
                  <Package className="w-10 h-10 text-gray-300 mx-auto" />
                  <p className="text-sm text-gray-400">Đơn nhập chưa có sản phẩm nào</p>
                  <p className="text-xs text-gray-300">Tìm kiếm và thêm sản phẩm cần nhập ở ô tìm kiếm phía trên</p>
                </div>
              )}

              {/* Summary */}
              {items.length > 0 && (
                <div className="pt-4 border-t border-gray-100 space-y-2">
                  <div className="flex justify-end gap-8 text-sm">
                    <div className="text-right space-y-1.5 w-64">
                      <div className="flex justify-between text-gray-500">
                        <span>Số lượng</span>
                        <span className="font-medium text-gray-700">{totalQty}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>Tổng tiền hàng</span>
                        <span className="font-medium text-gray-700">
                          {formatPrice(items.reduce((s, i) => s + i.importPrice * i.quantity, 0))}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>Chiết khấu tổng</span>
                        <span className="text-orange-500 font-medium">-{formatPrice(totalDiscount)}</span>
                      </div>
                      <div className="flex justify-between items-center text-gray-600 pt-1">
                        <span className="text-xs">Chi phí nhập hàng</span>
                        <div className="w-28">
                          <input
                            type="number"
                            min="0"
                            value={shippingCost || ""}
                            onChange={(e) => setShippingCost(Number(e.target.value) || 0)}
                            placeholder="0"
                            className="w-full border border-gray-300 rounded px-2 py-1 text-right text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      {allocatedCostPerUnit > 0 && (
                        <div className="text-[11px] text-blue-600 text-right">
                          Phân bổ: +{formatPrice(allocatedCostPerUnit)}/sản phẩm
                        </div>
                      )}
                      <div className="flex justify-between font-semibold text-gray-800 text-base pt-1 border-t border-gray-200">
                        <span>Tổng chi phí đơn nhập</span>
                        <span className="text-blue-700">{formatPrice(totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cột phải: Thông tin đơn */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-5 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700">Thông tin đơn nhập hàng</h2>
            </div>
            <div className="p-5 space-y-4">
              {/* Chi nhánh */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">Chi nhánh</label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
                >
                  {BRANCHES.map((b) => <option key={b}>{b}</option>)}
                </select>
              </div>

              {/* Áp dụng thuế */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">Áp dụng thuế</label>
                <select
                  value={taxPolicy}
                  onChange={(e) => setTaxPolicy(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
                >
                  {TAX_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>

              {/* Ngày hẹn giao */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">Ngày hẹn giao hàng</label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* Ghi chú */}
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 font-medium">Ghi chú</label>
                <textarea
                  rows={3}
                  placeholder="Ghi chú nội bộ về đơn hàng này..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Supplier Modal */}
      {showAddSupplier && (
        <AddSupplierModal
          onClose={() => setShowAddSupplier(false)}
          onAdd={(newSupplier) => {
            onAddSupplier(newSupplier);
            setSelectedSupplier(newSupplier);
          }}
        />
      )}

      {/* Modal Thay đổi địa chỉ xuất hàng / xuất hoá đơn */}
      {editAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
              <h3 className="font-bold text-sm text-gray-800">
                {editAddressModal === "shipping"
                  ? "Thay đổi địa chỉ xuất hàng"
                  : "Thay đổi địa chỉ xuất hoá đơn"}
              </h3>
              <button
                type="button"
                onClick={() => setEditAddressModal(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Loại địa chỉ / Tên nhãn</label>
                <input
                  type="text"
                  value={tempAddress.title}
                  onChange={(e) => setTempAddress({ ...tempAddress, title: e.target.value })}
                  placeholder="Ví dụ: Giao hàng, Hoá đơn VAT, Kho trung tâm..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Số điện thoại liên hệ</label>
                <input
                  type="text"
                  value={tempAddress.phone}
                  onChange={(e) => setTempAddress({ ...tempAddress, phone: e.target.value })}
                  placeholder="Số điện thoại"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Địa chỉ chi tiết</label>
                <input
                  type="text"
                  value={tempAddress.address}
                  onChange={(e) => setTempAddress({ ...tempAddress, address: e.target.value })}
                  placeholder="Số nhà, đường, toà nhà..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-1">Khu vực / Tỉnh thành</label>
                <input
                  type="text"
                  value={tempAddress.area}
                  onChange={(e) => setTempAddress({ ...tempAddress, area: e.target.value })}
                  placeholder="Hà Nội, TP. Hồ Chí Minh..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditAddressModal(null)}
                className="px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition cursor-pointer"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={handleSaveAddress}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer shadow-xs"
              >
                Cập nhật địa chỉ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
