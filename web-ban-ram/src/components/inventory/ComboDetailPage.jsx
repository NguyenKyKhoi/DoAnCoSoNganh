import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft, Trash2, HelpCircle, Save, CheckCircle2,
  Package, ImageIcon, Box, Search, X, Info, Cpu, Layers,
  ExternalLink, Check, ChevronRight
} from "lucide-react";
import { formatPrice } from "../../utils/formatCurrency";
import InventoryHelpModal from "./InventoryHelpModal";

// Trích xuất hoặc lấy thông số kỹ thuật của thanh RAM
function getRamSpecs(item) {
  if (item?.specs) return item.specs;

  const name = item?.name || "";
  const isDdr5 = name.includes("DDR5") || (item?.type === "DDR5");
  const isDdr4 = name.includes("DDR4") || (item?.type === "DDR4") || (!isDdr5);

  let bus = "3200MHz";
  if (name.includes("6000MHz") || name.includes("6000")) bus = "6000MHz";
  else if (name.includes("5600MHz") || name.includes("5600")) bus = "5600MHz";
  else if (name.includes("3600MHz") || name.includes("3600")) bus = "3600MHz";
  else if (name.includes("3200MHz") || name.includes("3200")) bus = "3200MHz";
  else if (name.includes("2666MHz") || name.includes("2666")) bus = "2666MHz";

  let capacity = "16GB";
  if (name.includes("32GB")) capacity = "32GB";
  else if (name.includes("64GB")) capacity = "64GB";
  else if (name.includes("16GB")) capacity = "16GB";
  else if (name.includes("8GB")) capacity = "8GB";

  let brand = "Kingston";
  if (name.toLowerCase().includes("corsair")) brand = "Corsair";
  else if (name.toLowerCase().includes("g.skill")) brand = "G.Skill";
  else if (name.toLowerCase().includes("crucial")) brand = "Crucial";
  else if (name.toLowerCase().includes("teamgroup")) brand = "TeamGroup";

  const hasRgb = name.toLowerCase().includes("rgb");

  return {
    brand,
    model: name.split(" - ")[0] || name,
    capacity,
    type: isDdr5 ? "DDR5" : "DDR4",
    bus,
    latency: isDdr5 ? "CL30-36-36" : (bus === "3600MHz" ? "CL18-22-22" : "CL16-18-18"),
    voltage: isDdr5 ? "1.35V" : (bus === "2666MHz" ? "1.2V" : "1.35V"),
    rgb: hasRgb ? "LED RGB đồng bộ đa vùng" : "Không LED",
    heatsink: "Nhôm Anodized tản nhiệt cao cấp",
    formFactor: "288-Pin DDR4/DDR5 UDIMM (PC Desktop)",
    warranty: "36 Tháng chính hãng",
    ecc: "Non-ECC Unbuffered",
  };
}

export default function ComboDetailPage({
  combo,
  combosList = [],
  isAddMode = false,
  products = [],
  onSelectCombo,
  onSave,
  onCancel,
  onDelete,
}) {
  const searchRef = useRef(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [notice, setNotice] = useState("");

  const currentCombo = isAddMode ? null : (combo || combosList[0] || null);
  const activeCombosList = !isAddMode
    ? (combosList.length > 0 ? combosList : (currentCombo ? [currentCombo] : []))
    : [];
  const [showDescription, setShowDescription] = useState(!!currentCombo?.description);

  // State lưu linh kiện thành phần đang được xem chi tiết thông số
  // null = xem thông tin chung của combo; item object = xem thông số của linh kiện đó
  const [selectedComponent, setSelectedComponent] = useState(null);

  // Chuẩn bị toàn bộ phiên bản có thể thêm vào combo
  const allAvailableVariants = [];
  (products || []).forEach(p => {
    if (p.variants && p.variants.length > 0) {
      p.variants.forEach(v => {
        allAvailableVariants.push({
          id: v.id || `VAR-${p.id}-${v.sku}`,
          productId: p.id,
          name: `${p.name} - ${v.variantName || v.name}`,
          variantName: v.variantName || v.name,
          sku: v.sku || p.sku,
          barcode: v.barcode || p.barcode || "",
          salePrice: Number(v.salePrice) || Number(p.salePrice) || 0,
          importPrice: Number(v.importPrice) || Number(p.importPrice) || 0,
          image: v.image || p.image || "",
          specs: getRamSpecs(v),
        });
      });
    } else {
      allAvailableVariants.push({
        id: p.id,
        productId: p.id,
        name: p.name,
        variantName: p.name,
        sku: p.sku,
        barcode: p.barcode || "",
        salePrice: Number(p.salePrice) || 0,
        importPrice: Number(p.importPrice) || 0,
        image: p.image || "",
        specs: getRamSpecs(p),
      });
    }
  });

  const getLatestPrice = (item) => {
    const found = allAvailableVariants.find(v => v.sku === item.sku || v.id === item.id);
    return {
      salePrice: found ? found.salePrice : (Number(item.salePrice) || 0),
      importPrice: found ? found.importPrice : (Number(item.importPrice) || 0),
      image: found?.image || item.image || "",
      specs: found?.specs || getRamSpecs(item),
    };
  };

  // State các thành phần trong combo (đồng bộ giá mới nhất từ kho)
  const [items, setItems] = useState(() => {
    if (!isAddMode && currentCombo?.items && currentCombo.items.length > 0) {
      return currentCombo.items.map(i => {
        const latest = getLatestPrice(i);
        return {
          ...i,
          qty: Number(i.qty) || 1,
          salePrice: latest.salePrice,
          importPrice: latest.importPrice,
          image: latest.image,
          specs: latest.specs,
        };
      });
    }
    return [];
  });

  // Form state
  const [form, setForm] = useState(() => {
    if (isAddMode) {
      return {
        name: "",
        sku: `CMB-${Date.now().toString().slice(-6)}`,
        barcode: "",
        weight: 100,
        unit: "Bộ",
        description: "",
        retailPrice: 0,
        wholesalePrice: 0,
        importPrice: 0,
        allowSell: true,
        applyTax: true,
        image: "",
      };
    }
    const initItems = (currentCombo?.items || []).map(i => {
      const latest = getLatestPrice(i);
      return {
        ...i,
        qty: Number(i.qty) || 1,
        salePrice: latest.salePrice,
        importPrice: latest.importPrice,
      };
    });
    const initTotal = initItems.reduce((s, i) => s + i.salePrice * i.qty, 0);
    const initImport = initItems.reduce((s, i) => s + i.importPrice * i.qty, 0);

    return {
      name: currentCombo?.name || "",
      sku: currentCombo?.sku || "",
      barcode: currentCombo?.barcode || currentCombo?.sku || "",
      weight: currentCombo?.weight !== undefined ? currentCombo.weight : 100,
      unit: currentCombo?.unit || "Bộ",
      description: currentCombo?.description || "",
      retailPrice: currentCombo?.comboPrice || currentCombo?.retailPrice || initTotal,
      wholesalePrice: initTotal || currentCombo?.wholesalePrice || 0,
      importPrice: initImport || currentCombo?.importPrice || 0,
      allowSell: currentCombo?.allowSell !== false,
      applyTax: currentCombo?.applyTax !== false,
      image: currentCombo?.image || (currentCombo?.items?.[0]?.image || ""),
    };
  });

  // Cập nhật khi đổi combo xem chi tiết hoặc khi giá kho thay đổi
  useEffect(() => {
    if (currentCombo && !isAddMode) {
      const newItems = (currentCombo.items || []).map(i => {
        const latest = getLatestPrice(i);
        return {
          ...i,
          qty: Number(i.qty) || 1,
          salePrice: latest.salePrice,
          importPrice: latest.importPrice,
          image: latest.image,
          specs: latest.specs,
        };
      });

      const newTotal = newItems.reduce((s, it) => s + it.salePrice * it.qty, 0);
      const newImport = newItems.reduce((s, it) => s + it.importPrice * it.qty, 0);

      setItems(newItems);
      setForm({
        name: currentCombo.name || "",
        sku: currentCombo.sku || "",
        barcode: currentCombo.barcode || currentCombo.sku || "",
        weight: currentCombo.weight !== undefined ? currentCombo.weight : 100,
        unit: currentCombo.unit || "Bộ",
        description: currentCombo.description || "",
        retailPrice: currentCombo.comboPrice || currentCombo.retailPrice || newTotal,
        wholesalePrice: newTotal || currentCombo.wholesalePrice || 0,
        importPrice: newImport || currentCombo.importPrice || 0,
        allowSell: currentCombo.allowSell !== false,
        applyTax: currentCombo.applyTax !== false,
        image: currentCombo.image || (newItems[0]?.image || ""),
      });
      setShowDescription(!!currentCombo.description);
      setSelectedComponent(null);
      setNotice("");
    }
  }, [currentCombo?.id, isAddMode, products]);

  // Tính tổng tiền các sản phẩm thành phần
  const totalItemCost = items.reduce(
    (sum, item) => sum + (Number(item.salePrice) || 0) * (Number(item.qty) || 1),
    0
  );
  const totalImportCost = items.reduce(
    (sum, item) => sum + (Number(item.importPrice) || 0) * (Number(item.qty) || 1),
    0
  );

  // Tự động đồng bộ Giá niêm yết (Tổng giá mua lẻ) và Giá nhập (vốn) theo linh kiện
  useEffect(() => {
    setForm(prev => {
      const updates = {
        wholesalePrice: totalItemCost,
        importPrice: totalImportCost,
      };
      if (isAddMode && (!prev.retailPrice || Number(prev.retailPrice) === 0) && totalItemCost > 0) {
        updates.retailPrice = totalItemCost;
      }
      return { ...prev, ...updates };
    });
  }, [totalItemCost, totalImportCost, isAddMode]);

  const [search, setSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Lọc sản phẩm tìm kiếm
  const searchResults = search.trim()
    ? allAvailableVariants.filter(v =>
        (v.name.toLowerCase().includes(search.toLowerCase()) ||
         v.sku.toLowerCase().includes(search.toLowerCase())) &&
        !items.some(i => i.sku === v.sku || i.id === v.id)
      )
    : [];

  const handleAddItem = (v) => {
    const updated = [
      ...items,
      {
        id: v.id,
        productId: v.productId,
        name: v.name,
        variantName: v.variantName,
        sku: v.sku,
        barcode: v.barcode,
        salePrice: v.salePrice,
        importPrice: v.importPrice,
        image: v.image,
        qty: 1,
        specs: getRamSpecs(v),
      }
    ];
    setItems(updated);
    setSearch("");
    setIsSearching(false);

    if (!form.retailPrice || Number(form.retailPrice) === 0) {
      const newTotal = updated.reduce((s, it) => s + it.salePrice * it.qty, 0);
      setForm(prev => ({ ...prev, retailPrice: newTotal }));
    }
  };

  const handleUpdateQty = (idx, newQty) => {
    const val = Math.max(1, parseInt(newQty, 10) || 1);
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, qty: val } : item));
  };

  const handleRemoveItem = (idx) => {
    const itemToRemove = items[idx];
    if (selectedComponent && (selectedComponent.sku === itemToRemove.sku || selectedComponent.id === itemToRemove.id)) {
      setSelectedComponent(null);
    }
    setItems(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      alert("Vui lòng nhập tên combo sản phẩm");
      return;
    }
    if (items.length === 0) {
      alert("Vui lòng thêm ít nhất một sản phẩm thành phần vào combo");
      return;
    }

    const savedData = {
      id: (!isAddMode && currentCombo?.id) ? currentCombo.id : `CMB-${Date.now()}`,
      name: form.name.trim(),
      sku: form.sku.trim() || `CMB-${Date.now().toString().slice(-6)}`,
      barcode: form.barcode,
      weight: Number(form.weight) || 0,
      unit: form.unit || "Bộ",
      description: form.description,
      comboPrice: Number(form.retailPrice) || totalItemCost,
      retailPrice: Number(form.retailPrice) || totalItemCost,
      wholesalePrice: totalItemCost,
      importPrice: totalImportCost,
      allowSell: form.allowSell,
      applyTax: form.applyTax,
      image: form.image || (items[0]?.image || ""),
      items,
      createdAt: (!isAddMode && currentCombo?.createdAt) ? currentCombo.createdAt : new Date().toLocaleDateString("vi-VN"),
    };

    onSave(savedData);
    setNotice("Đã lưu thông tin combo thành công!");
    setTimeout(() => setNotice(""), 3000);
  };

  const handleDelete = () => {
    if (!currentCombo) return;
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa combo "${currentCombo.name || "này"}" không?\n\nThao tác này sẽ xóa combo khỏi kho sản phẩm.`
    );
    if (confirmed && onDelete) {
      onDelete(currentCombo.id);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-gray-800 pb-20">
      {/* Thông báo thao tác */}
      {notice && (
        <div className="max-w-6xl mx-auto px-6 pt-4">
          <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-xs font-medium text-green-700 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{notice}</span>
          </div>
        </div>
      )}

      {/* ===== HEADER TIÊU ĐỀ ===== */}
      <div className="max-w-6xl mx-auto px-6 pt-6 pb-2">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
          <button
            type="button"
            onClick={onCancel}
            className="hover:text-blue-600 transition cursor-pointer flex items-center gap-1 font-medium text-gray-500"
          >
            ← Danh sách combo
          </button>
          <span>/</span>
          <span className="text-gray-400">
            {selectedComponent
              ? `Chi tiết linh kiện [${currentCombo?.name || "Combo"}]`
              : (form.name || "Chi tiết combo sản phẩm")}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 leading-snug">
          {selectedComponent
            ? selectedComponent.name
            : (isAddMode ? "Thêm mới combo sản phẩm" : (form.name || "Chi tiết combo sản phẩm"))}
        </h1>
      </div>

      {/* ===== BỐ CỤC 2 CỘT CHÍNH ===== */}
      <div className="max-w-6xl mx-auto px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ==================== CỘT TRÁI (4 COLS) ==================== */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: COMBO ĐÃ CHỌN (CHỈ HIỆN COMBO ĐANG XEM) */}
          {!isAddMode && activeCombosList.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/70 flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Combo đã chọn
                </h4>
              </div>

              <div className="divide-y divide-gray-100 p-2 space-y-1 max-h-[300px] overflow-y-auto">
                {activeCombosList.map((c, idx) => {
                  const isActive = !isAddMode && Boolean(currentCombo?.id) && c.id === currentCombo.id;
                  return (
                    <div
                      key={c.id || idx}
                      onClick={() => {
                        if (onSelectCombo) onSelectCombo(c);
                        setSelectedComponent(null);
                      }}
                      className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition ${
                        isActive
                          ? "bg-blue-600 text-white shadow-sm"
                          : "hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      {/* Thumbnail */}
                      {c.image || (c.items && c.items[0]?.image) ? (
                        <img
                          src={c.image || c.items[0]?.image}
                          alt={c.name}
                          className={`w-9 h-9 rounded object-cover shrink-0 border ${
                            isActive ? "border-white/30" : "border-gray-200"
                          }`}
                        />
                      ) : (
                        <div className={`w-9 h-9 rounded flex items-center justify-center shrink-0 border ${
                          isActive ? "bg-white/10 border-white/20" : "bg-blue-50 border-blue-200"
                        }`}>
                          <Box className={`w-4 h-4 ${isActive ? "text-white" : "text-blue-600"}`} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-xs truncate" title={c.name}>
                          {c.name}
                        </div>
                        <div className={`text-[11px] mt-0.5 ${isActive ? "text-blue-100" : "text-gray-400"}`}>
                          {c.items?.length || 0} linh kiện • {formatPrice(c.comboPrice || c.retailPrice || 0)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Card: DANH SÁCH THÀNH PHẦN TRONG COMBO */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/70 flex items-center justify-between">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                Thành phần trong combo ({items.length})
              </h4>
            </div>

            <div className="p-2 space-y-1.5 max-h-[360px] overflow-y-auto">
              {/* Danh sách từng RAM / linh kiện thành phần */}
              {items.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-400 italic">
                  Chưa có sản phẩm thành phần
                </div>
              ) : (
                items.map((item, idx) => {
                  const specs = item.specs || getRamSpecs(item);
                  const isCompActive = selectedComponent && (selectedComponent.sku === item.sku || selectedComponent.id === item.id);

                  return (
                    <div
                      key={item.id || item.sku || idx}
                      onClick={() => {
                        if (isCompActive) {
                          setSelectedComponent(null);
                        } else {
                          setSelectedComponent({ ...item, specs });
                        }
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg cursor-pointer transition border ${
                        isCompActive
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-white hover:bg-gray-50 border-gray-200/90 text-gray-700"
                      }`}
                    >
                      {/* Thumbnail linh kiện */}
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className={`w-10 h-10 rounded object-cover shrink-0 border ${
                            isCompActive ? "border-white/30" : "border-gray-200"
                          }`}
                        />
                      ) : (
                        <div className={`w-10 h-10 rounded flex items-center justify-center shrink-0 border ${
                          isCompActive ? "bg-white/10 border-white/20" : "bg-gray-100 border-gray-200"
                        }`}>
                          <Cpu className={`w-4 h-4 ${isCompActive ? "text-white" : "text-gray-400"}`} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-xs truncate leading-snug" title={item.name}>
                          {item.name}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                            isCompActive ? "bg-white/20 text-white" : "bg-blue-50 text-blue-700 font-semibold"
                          }`}>
                            {specs.type} • {specs.bus}
                          </span>
                          <span className={`text-[10px] ${isCompActive ? "text-blue-100" : "text-gray-400"}`}>
                            SL: <strong className={isCompActive ? "text-white font-bold" : "text-gray-700"}>{item.qty || 1}</strong>
                          </span>
                        </div>
                      </div>

                      <ChevronRight className={`w-4 h-4 shrink-0 ${isCompActive ? "text-white" : "text-gray-300"}`} />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ==================== CỘT PHẢI (8 COLS) ==================== */}
        <div className="lg:col-span-8 space-y-6">

          {/* TRƯỜNG HỢP 1: ĐANG NHẤN XEM THÔNG SỐ CHI TIẾT CỦA MỘT THANH RAM THÀNH PHẦN */}
          {selectedComponent ? (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Thẻ Header thông số linh kiện */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Thông số kỹ thuật linh kiện thành phần
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedComponent(null)}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Quay lại thông tin chung combo</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {/* Ảnh to của thanh RAM */}
                  <div className="w-full sm:w-36 h-36 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                    {selectedComponent.image ? (
                      <img src={selectedComponent.image} alt={selectedComponent.name} className="w-full h-full object-cover" />
                    ) : (
                      <Cpu className="w-12 h-12 text-gray-300" />
                    )}
                  </div>

                  {/* Thông tin vắn tắt */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <h2 className="text-base font-bold text-gray-900 leading-snug">
                      {selectedComponent.name}
                    </h2>
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-mono px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        SKU: {selectedComponent.sku || "N/A"}
                      </span>
                      {selectedComponent.barcode && (
                        <span className="font-mono px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                          Barcode: {selectedComponent.barcode}
                        </span>
                      )}
                    </div>

                    <div className="pt-2 flex items-baseline gap-3">
                      <div>
                        <span className="text-xs text-gray-400 block">Đơn giá bán lẻ linh kiện:</span>
                        <span className="text-lg font-bold text-blue-600">
                          {formatPrice(selectedComponent.salePrice)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        Thành tiền ({selectedComponent.qty} thanh): <strong className="text-gray-700">{formatPrice((selectedComponent.salePrice || 0) * (selectedComponent.qty || 1))}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bảng Đặc Tả Thông Số Kỹ Thuật Chuyên Sâu Của Thanh RAM */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>Bảng đặc tả phần cứng chi tiết</span>
                </h3>

                {/* Grid 4 chỉ số chính nổi bật */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-center">
                    <span className="text-[11px] font-medium text-gray-500 block">Dung lượng</span>
                    <span className="text-base font-bold text-blue-700">{selectedComponent.specs?.capacity || "16GB"}</span>
                  </div>
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-center">
                    <span className="text-[11px] font-medium text-gray-500 block">Chuẩn thế hệ</span>
                    <span className="text-base font-bold text-indigo-700">{selectedComponent.specs?.type || "DDR4"}</span>
                  </div>
                  <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl text-center">
                    <span className="text-[11px] font-medium text-gray-500 block">Tốc độ Bus</span>
                    <span className="text-base font-bold text-emerald-700">{selectedComponent.specs?.bus || "3200MHz"}</span>
                  </div>
                  <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl text-center">
                    <span className="text-[11px] font-medium text-gray-500 block">Độ trễ CAS (Timing)</span>
                    <span className="text-base font-bold text-amber-700">{selectedComponent.specs?.latency || "CL16"}</span>
                  </div>
                </div>

                {/* Danh sách thông số chi tiết từng dòng */}
                <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100 text-xs">
                  <div className="grid grid-cols-3 p-3 bg-gray-50/60 font-semibold text-gray-500">
                    <span className="col-span-1">Thông số</span>
                    <span className="col-span-2 text-gray-800 font-bold">Giá trị chi tiết</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Thương hiệu / Nhà sản xuất</span>
                    <span className="col-span-2 text-gray-800 font-semibold">{selectedComponent.specs?.brand || "Kingston"}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Model / Dòng sản phẩm</span>
                    <span className="col-span-2 text-gray-800">{selectedComponent.specs?.model || selectedComponent.name}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Điện áp hoạt động (Voltage)</span>
                    <span className="col-span-2 text-gray-800 font-semibold">{selectedComponent.specs?.voltage || "1.35V"}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Đèn LED RGB</span>
                    <span className="col-span-2 text-gray-800">{selectedComponent.specs?.rgb || "Không LED"}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Hệ thống tản nhiệt</span>
                    <span className="col-span-2 text-gray-800">{selectedComponent.specs?.heatsink || "Nhôm Anodized"}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Chuẩn chân cắm (Form Factor)</span>
                    <span className="col-span-2 text-gray-800">{selectedComponent.specs?.formFactor || "288-Pin UDIMM"}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Hỗ trợ ép xung tự động</span>
                    <span className="col-span-2 text-emerald-700 font-semibold">Intel XMP 2.0 / 3.0 & AMD EXPO</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Tiêu chuẩn kiểm thử</span>
                    <span className="col-span-2 text-gray-800">{selectedComponent.specs?.ecc || "Non-ECC Unbuffered"}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 hover:bg-gray-50/50">
                    <span className="col-span-1 text-gray-500 font-medium">Chính sách bảo hành</span>
                    <span className="col-span-2 text-blue-600 font-semibold">{selectedComponent.specs?.warranty || "36 Tháng"}</span>
                  </div>
                </div>
              </div>


            </div>
          ) : (
            /* TRƯỜNG HỢP 2: ĐANG XEM THÔNG TIN TỔNG QUAN COMBO (ĐÃ BỎ ẢNH 1 & ẢNH 2) */
            <>
              {/* CARD 1: THÔNG TIN COMBO SẢN PHẨM (ĐÃ BỎ KHUNG ẢNH BÊN PHẢI) */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <h2 className="text-sm font-bold text-gray-800">Thông tin combo sản phẩm</h2>
                  <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                    Gói Combo RAM
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Tên combo sản phẩm <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="VD: Combo RAM Dual-Channel Kingston Fury..."
                      value={form.name}
                      onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1.5">
                        <span>Mã combo / SKU</span>
                        <Info className="w-3.5 h-3.5 text-gray-400" />
                      </label>
                      <input
                        type="text"
                        placeholder="Để trống sẽ tự sinh mã"
                        value={form.sku}
                        onChange={e => setForm(prev => ({ ...prev, sku: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono transition"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1 text-xs font-medium text-gray-700 mb-1.5">
                        <span>Mã vạch (Barcode)</span>
                        <Info className="w-3.5 h-3.5 text-gray-400" />
                      </label>
                      <input
                        type="text"
                        placeholder="Nhập mã vạch"
                        value={form.barcode}
                        onChange={e => setForm(prev => ({ ...prev, barcode: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Khối lượng
                      </label>
                      <div className="flex items-center border border-gray-300 rounded-lg px-3.5 py-2 focus-within:ring-1 focus-within:ring-blue-500 bg-white">
                        <input
                          type="number"
                          min="0"
                          value={form.weight}
                          onChange={e => setForm(prev => ({ ...prev, weight: e.target.value }))}
                          className="w-full text-xs focus:outline-none"
                        />
                        <span className="text-xs text-gray-400 font-medium ml-2">g</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Đơn vị tính
                      </label>
                      <input
                        type="text"
                        placeholder="VD: Bộ, Gói, Cái"
                        value={form.unit}
                        onChange={e => setForm(prev => ({ ...prev, unit: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                      />
                    </div>
                  </div>

                  {/* Mô tả */}
                  <div>
                    {!showDescription ? (
                      <button
                        type="button"
                        onClick={() => setShowDescription(true)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer transition"
                      >
                        + Thêm mô tả giới thiệu combo
                      </button>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-medium text-gray-700">Mô tả combo</label>
                          <button
                            type="button"
                            onClick={() => setShowDescription(false)}
                            className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                          >
                            Thu gọn
                          </button>
                        </div>
                        <textarea
                          rows={2.5}
                          placeholder="Nhập thông tin giới thiệu combo..."
                          value={form.description}
                          onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                          className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none transition"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* CARD 2: THÀNH PHẦN TRONG COMBO SẢN PHẨM */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-gray-800">Thành phần trong combo sản phẩm</h2>
                </div>

                {/* Ô tìm kiếm thêm linh kiện */}
                <div className="relative" ref={searchRef}>
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Tìm kiếm sản phẩm thành phần (tên, mã SKU...)"
                      value={search}
                      onFocus={() => setIsSearching(true)}
                      onChange={e => {
                        setSearch(e.target.value);
                        setIsSearching(true);
                      }}
                      className="w-full border border-gray-300 rounded-lg pl-10 pr-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition placeholder:text-gray-400"
                    />
                  </div>

                  {/* Popup kết quả tìm kiếm */}
                  {isSearching && search.trim() && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-20 max-h-60 overflow-y-auto divide-y divide-gray-100">
                      {searchResults.length === 0 ? (
                        <div className="p-4 text-center text-xs text-gray-400">
                          Không tìm thấy sản phẩm nào phù hợp với "{search}"
                        </div>
                      ) : (
                        searchResults.slice(0, 8).map(v => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => handleAddItem(v)}
                            className="w-full p-2.5 flex items-center justify-between hover:bg-blue-50/70 text-left transition cursor-pointer group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {v.image ? (
                                <img src={v.image} alt={v.name} className="w-9 h-9 rounded-md object-cover border border-gray-200 shrink-0" />
                              ) : (
                                <div className="w-9 h-9 rounded-md bg-gray-100 flex items-center justify-center shrink-0">
                                  <Package className="w-4 h-4 text-gray-400" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-gray-800 truncate group-hover:text-blue-600 transition">
                                  {v.name}
                                </div>
                                <div className="text-[11px] text-gray-400 mt-0.5">
                                  SKU: <span className="font-mono text-gray-600">{v.sku}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0 ml-3">
                              <div className="text-xs font-bold text-gray-800">{formatPrice(v.salePrice)}</div>
                              <div className="text-[10px] text-blue-600 font-semibold group-hover:underline">
                                + Thêm vào combo
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Bảng danh sách thành phần */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-semibold">
                      <tr>
                        <th className="px-3.5 py-2.5 text-center w-12">Ảnh</th>
                        <th className="px-3.5 py-2.5 text-left">Tên phiên bản</th>
                        <th className="px-3.5 py-2.5 text-center w-24">Số lượng</th>
                        <th className="px-3.5 py-2.5 text-right w-24">Giá bán lẻ</th>
                        <th className="px-3.5 py-2.5 text-right w-28">Thành tiền</th>
                        <th className="px-3 py-2.5 text-center w-28">Thông số</th>
                        <th className="px-2 py-2.5 w-8 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-xs text-gray-400 italic">
                            Combo sản phẩm chưa có sản phẩm thành phần nào
                          </td>
                        </tr>
                      ) : (
                        items.map((item, idx) => (
                          <tr key={idx} className="hover:bg-gray-50/60 transition">
                            <td className="px-3.5 py-2 text-center">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="w-8 h-8 rounded object-cover mx-auto border border-gray-100" />
                              ) : (
                                <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center mx-auto text-gray-400">
                                  <Package className="w-4 h-4" />
                                </div>
                              )}
                            </td>
                            <td className="px-3.5 py-2">
                              <div className="font-semibold text-gray-800">{item.name}</div>
                              {item.sku && <div className="text-[11px] font-mono text-gray-400">{item.sku}</div>}
                            </td>
                            <td className="px-3.5 py-2 text-center">
                              <input
                                type="number"
                                min="1"
                                value={item.qty}
                                onChange={e => handleUpdateQty(idx, e.target.value)}
                                className="w-16 text-center border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                              />
                            </td>
                            <td className="px-3.5 py-2 text-right font-medium text-gray-700">
                              {formatPrice(item.salePrice)}
                            </td>
                            <td className="px-3.5 py-2 text-right font-bold text-gray-900">
                              {formatPrice((item.salePrice || 0) * (item.qty || 1))}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => setSelectedComponent({ ...item, specs: item.specs || getRamSpecs(item) })}
                                className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition cursor-pointer"
                                title="Xem thông số kỹ thuật chi tiết của RAM này"
                              >
                                Xem thông số
                              </button>
                            </td>
                            <td className="px-2 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="text-gray-400 hover:text-red-500 p-1 transition cursor-pointer"
                                title="Xóa thành phần"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  {/* Dòng tổng tiền */}
                  {items.length > 0 && (
                    <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-700">Tổng tiền các sản phẩm thành phần:</span>
                      <span className="text-sm font-bold text-blue-600">
                        {formatPrice(totalItemCost)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* CARD 3: GIÁ COMBO SẢN PHẨM */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <h2 className="text-sm font-bold text-gray-800">Giá combo sản phẩm</h2>
                  <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                    Chính sách giá ưu đãi
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Ô 1: GIÁ BÁN COMBO (NHẬP TAY) */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1 text-xs font-semibold text-gray-800">
                      <span>Giá bán combo</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center border-2 border-blue-500 rounded-lg px-3.5 py-2 ring-2 ring-blue-500/10 bg-white">
                      <span className="text-sm text-blue-600 font-bold mr-2">₫</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={form.retailPrice}
                        onChange={e => setForm(prev => ({ ...prev, retailPrice: e.target.value }))}
                        className="w-full text-base font-bold text-gray-900 focus:outline-none"
                      />
                    </div>
                    {/* Các nút gợi ý giảm giá nhanh */}
                    {totalItemCost > 0 && (
                      <div className="flex items-center gap-1.5 pt-0.5 flex-wrap text-xs">
                        <button
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, retailPrice: totalItemCost }))}
                          className="text-[11px] px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium cursor-pointer transition"
                          title="Bán đúng bằng tổng giá mua lẻ các linh kiện"
                        >
                          Bằng giá gốc
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, retailPrice: Math.round((totalItemCost * 0.95) / 1000) * 1000 }))}
                          className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium cursor-pointer transition border border-emerald-200"
                          title="Giảm 5% so với tổng mua lẻ"
                        >
                          Giảm 5%
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, retailPrice: Math.round((totalItemCost * 0.9) / 1000) * 1000 }))}
                          className="text-[11px] px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium cursor-pointer transition border border-blue-200"
                          title="Giảm 10% so với tổng mua lẻ"
                        >
                          Giảm 10%
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Ô 2: GIÁ NIÊM YẾT */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1 text-xs font-semibold text-gray-700">
                      <span>Giá niêm yết (Tổng mua lẻ)</span>
                    </label>
                    <div className="flex items-center border border-gray-300 rounded-lg px-3.5 py-2 bg-gray-50/90 cursor-not-allowed">
                      <span className="text-xs text-gray-400 font-medium mr-2">₫</span>
                      <input
                        type="text"
                        readOnly
                        value={totalItemCost.toLocaleString("vi-VN")}
                        className="w-full text-sm font-semibold text-gray-700 focus:outline-none bg-transparent cursor-not-allowed"
                        title="Tự động tính từ tổng giá bán lẻ của các linh kiện trong combo"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  {/* Ô 3: GIÁ NHẬP / GIÁ VỐN */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1 text-xs font-semibold text-gray-700">
                      <span>Giá nhập (ước tính) / Giá vốn</span>
                    </label>
                    <div className="flex items-center border border-gray-300 rounded-lg px-3.5 py-2 bg-gray-50/90 cursor-not-allowed">
                      <span className="text-xs text-gray-400 font-medium mr-2">₫</span>
                      <input
                        type="text"
                        readOnly
                        value={totalImportCost.toLocaleString("vi-VN")}
                        className="w-full text-sm font-semibold text-gray-700 focus:outline-none bg-transparent cursor-not-allowed"
                        title="Tự động tính từ tổng giá nhập kho của các linh kiện"
                      />
                    </div>
                  </div>

                  {/* THẺ TÓM TẮT LỢI NHUẬN & TIẾT KIỆM */}
                  <div className="rounded-xl border border-gray-200 p-3.5 bg-gray-50/70 flex flex-col justify-center space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600 font-medium">Khách tiết kiệm:</span>
                      <span className="font-bold text-emerald-600">
                        {totalItemCost > Number(form.retailPrice) && Number(form.retailPrice) > 0
                          ? `${formatPrice(totalItemCost - Number(form.retailPrice))} (-${Math.round(((totalItemCost - Number(form.retailPrice)) / totalItemCost) * 100)}%)`
                          : "0 đ (0%)"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-200">
                      <span className="text-gray-600 font-medium">Lợi nhuận gộp dự kiến:</span>
                      {Number(form.retailPrice) >= totalImportCost ? (
                        <span className="font-bold text-blue-600">
                          +{formatPrice(Number(form.retailPrice) - totalImportCost)}
                        </span>
                      ) : (
                        <span className="font-bold text-red-600">
                          Lỗ {formatPrice(totalImportCost - Number(form.retailPrice))} (Dưới giá vốn!)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ===== ACTIONS BOTTOM ===== */}
              <div className="flex items-center justify-between gap-2 pt-2">
                {!isAddMode && onDelete ? (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa combo</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Lưu
                  </button>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Modal Trợ Giúp */}
      <InventoryHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
