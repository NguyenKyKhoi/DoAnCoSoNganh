import { useState, useEffect, useRef, useMemo } from "react";
import {
  MessageSquare,
  Bot,
  UserCheck,
  Shield,
  Send,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  FileText,
  Upload,
  Sliders,
  Phone,
  Tag,
  Power,
  X,
  Check,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  BOT_TONES,
  getChatConfig,
  saveChatConfig,
  getChatConversations,
  takeOverConversation,
  sendAgentMessage,
  markConversationRead,
} from "../utils/chatSync";

const STATUS_BADGE = {
  waiting: {
    label: "Chờ tiếp nhận",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500 animate-pulse",
  },
  human: {
    label: "Đang chat trực tiếp",
    cls: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  bot: {
    label: "AI đang xử lý",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  resolved: {
    label: "Đã xử lý",
    cls: "bg-gray-100 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
  },
};

export default function LiveChatPage() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState("inbox"); // "inbox" | "knowledge"
  const [conversations, setConversations] = useState(() => getChatConversations());
  const [config, setConfig] = useState(() => getChatConfig());
  const [selectedId, setSelectedId] = useState(() => getChatConversations()[0]?.id || null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [replyText, setReplyText] = useState("");
  const [toast, setToast] = useState("");

  // State cho Tab Quản lý tri thức (Admin)
  const [newKeyword, setNewKeyword] = useState("");
  const [editingRule, setEditingRule] = useState(null); // null | rule object
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [ruleForm, setRuleForm] = useState({
    title: "",
    category: "Tư vấn kỹ thuật",
    quickQuestion: "",
    keywords: "",
    answer: "",
    attachProducts: "",
    active: true,
  });
  const [newDocName, setNewDocName] = useState("");
  const [newDocCategory, setNewDocCategory] = useState("Bảng giá");

  const messagesEndRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  useEffect(() => {
    const sync = () => {
      const latestConvs = getChatConversations();
      setConversations(latestConvs);
      setConfig(getChatConfig());
    };
    window.addEventListener("chat_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("chat_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedId) || conversations[0] || null,
    [conversations, selectedId]
  );

  useEffect(() => {
    if (activeTab === "inbox" && selectedConv?.id) {
      markConversationRead(selectedConv.id, "staff");
    }
  }, [activeTab, selectedConv?.id, selectedConv?.unreadByStaff]);

  useEffect(() => {
    if (activeTab === "inbox") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTab, selectedConv?.id, selectedConv?.messages?.length]);

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        c.customerName.toLowerCase().includes(q) ||
        (c.customerPhone || "").toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        (c.messages || []).some((m) => m.text.toLowerCase().includes(q))
      );
    });
  }, [conversations, statusFilter, searchTerm]);

  const waitingCount = conversations.filter((c) => c.status === "waiting").length;
  const humanCount = conversations.filter((c) => c.status === "human").length;
  const botCount = conversations.filter((c) => c.status === "bot").length;

  const isAssignedToMe =
    selectedConv?.status === "human" &&
    selectedConv?.assignedTo &&
    (selectedConv.assignedTo.id === user?.id || selectedConv.assignedTo.name === user?.name);

  const isAssignedToOther =
    selectedConv?.status === "human" &&
    selectedConv?.assignedTo &&
    !isAssignedToMe;

  const canReplyDirectly = isAssignedToMe;

  const handleTakeOver = (isIntervention = false) => {
    if (!selectedConv || !user) return;
    takeOverConversation(selectedConv.id, user, isIntervention);
    showToast(
      isIntervention
        ? `Admin đã can thiệp trực tiếp vào hội thoại ${selectedConv.id}`
        : `Đã tiếp nhận hội thoại ${selectedConv.id}`
    );
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedConv || !user || !canReplyDirectly) return;
    sendAgentMessage(selectedConv.id, user, replyText);
    setReplyText("");
  };

  // --- Admin Config Handlers ---
  const handleSaveGeneralConfig = (patch) => {
    const next = { ...config, ...patch };
    setConfig(next);
    saveChatConfig(next);
    showToast("Đã lưu cấu hình Chatbot AI!");
  };

  const handleAddHandoverKeyword = (e) => {
    e.preventDefault();
    const kw = newKeyword.trim().toLowerCase();
    if (!kw) return;
    if ((config.autoHandoverKeywords || []).includes(kw)) {
      showToast("Từ khóa này đã tồn tại!");
      return;
    }
    handleSaveGeneralConfig({
      autoHandoverKeywords: [...(config.autoHandoverKeywords || []), kw],
    });
    setNewKeyword("");
  };

  const handleRemoveHandoverKeyword = (kw) => {
    handleSaveGeneralConfig({
      autoHandoverKeywords: (config.autoHandoverKeywords || []).filter((k) => k !== kw),
    });
  };

  const openNewRuleModal = () => {
    setEditingRule(null);
    setRuleForm({
      title: "",
      category: "Tư vấn kỹ thuật",
      quickQuestion: "",
      keywords: "",
      answer: "",
      attachProducts: "",
      active: true,
    });
    setShowRuleForm(true);
  };

  const openEditRuleModal = (rule) => {
    setEditingRule(rule);
    setRuleForm({
      title: rule.title || "",
      category: rule.category || "Tư vấn kỹ thuật",
      quickQuestion: rule.quickQuestion || "",
      keywords: (rule.keywords || []).join(", "),
      answer: rule.answer || "",
      attachProducts: rule.attachProducts || "",
      active: rule.active !== false,
    });
    setShowRuleForm(true);
  };

  const handleSaveRule = (e) => {
    e.preventDefault();
    if (!ruleForm.title.trim() || !ruleForm.answer.trim()) return;
    const parsedKeywords = ruleForm.keywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const ruleObj = {
      id: editingRule ? editingRule.id : `KB-${Date.now().toString().slice(-3)}`,
      title: ruleForm.title.trim(),
      category: ruleForm.category,
      quickQuestion: ruleForm.quickQuestion.trim(),
      keywords: parsedKeywords,
      answer: ruleForm.answer.trim(),
      attachProducts: ruleForm.attachProducts || null,
      active: ruleForm.active,
    };

    const nextKb = editingRule
      ? config.knowledgeBase.map((r) => (r.id === editingRule.id ? ruleObj : r))
      : [ruleObj, ...(config.knowledgeBase || [])];

    handleSaveGeneralConfig({ knowledgeBase: nextKb });
    setShowRuleForm(false);
    setEditingRule(null);
  };

  const handleToggleRule = (id) => {
    const nextKb = config.knowledgeBase.map((r) =>
      r.id === id ? { ...r, active: r.active === false } : r
    );
    handleSaveGeneralConfig({ knowledgeBase: nextKb });
  };

  const handleDeleteRule = (id) => {
    const nextKb = config.knowledgeBase.filter((r) => r.id !== id);
    handleSaveGeneralConfig({ knowledgeBase: nextKb });
  };

  const handleAddMockDoc = (e) => {
    e.preventDefault();
    if (!newDocName.trim()) return;
    const today = new Date().toLocaleDateString("vi-VN");
    const doc = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      name: newDocName.trim(),
      category: newDocCategory,
      size: `${Math.floor(80 + Math.random() * 900)} KB`,
      uploadedAt: today,
      status: "Đã nạp tri thức",
    };
    handleSaveGeneralConfig({
      uploadedDocs: [doc, ...(config.uploadedDocs || [])],
    });
    setNewDocName("");
  };

  const handleRemoveDoc = (id) => {
    handleSaveGeneralConfig({
      uploadedDocs: (config.uploadedDocs || []).filter((d) => d.id !== id),
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6">
      {/* Toast thông báo */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
              Trung tâm Live Chat & Trợ lý AI
            </h1>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                isAdmin
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-indigo-50 text-indigo-700 border-indigo-200"
              }`}
            >
              {isAdmin ? "Chế độ Admin" : "Chế độ Nhân viên CSKH"}
            </span>
          </div>
        </div>

        {/* Chuyển Tab */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-gray-200 shadow-sm w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("inbox")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === "inbox"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Hộp thư Live Chat</span>
            {waitingCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === "inbox" ? "bg-white text-blue-600" : "bg-amber-500 text-white"
                }`}
              >
                {waitingCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab("knowledge")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === "knowledge"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Tri thức & Cấu hình AI</span>
            </button>
          )}
        </div>
      </div>

      {/* ==================== TAB 1: LIVE CHAT INBOX ==================== */}
      {activeTab === "inbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-175px)] min-h-[580px]">
          {/* Cột trái: Danh sách hội thoại */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-3 border-b border-gray-100 space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm khách hàng, SĐT, nội dung..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { key: "all", label: `Tất cả (${conversations.length})` },
                  { key: "waiting", label: `Chờ (${waitingCount})` },
                  { key: "human", label: `Trực tiếp (${humanCount})` },
                  { key: "bot", label: `AI (${botCount})` },
                  { key: "resolved", label: "Đã xong" },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setStatusFilter(f.key)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                      statusFilter === f.key
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {filteredConversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  Không có hội thoại nào khớp bộ lọc.
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const lastMsg = conv.messages?.[conv.messages.length - 1];
                  const badge = STATUS_BADGE[conv.status] || STATUS_BADGE.bot;
                  const active = selectedConv?.id === conv.id;

                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setSelectedId(conv.id)}
                      className={`w-full text-left p-3 transition cursor-pointer ${
                        active ? "bg-blue-50/80 border-l-4 border-l-blue-600" : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {conv.customerAvatar}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-gray-900 truncate">
                                {conv.customerName}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-400">{conv.updatedAt}</span>
                          </div>
                        </div>
                        {conv.unreadByStaff > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                            {conv.unreadByStaff}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-gray-500 line-clamp-1 mt-1.5">
                        {lastMsg?.text || "Chưa có tin nhắn"}
                      </p>

                      <div className="flex items-center justify-between gap-1 mt-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {badge.label}
                        </span>
                        {conv.assignedTo && (
                          <span className="text-[10px] text-gray-500 truncate">
                            {conv.assignedTo.role === "admin" ? "Admin" : "NV"}: {conv.assignedTo.name}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Cột giữa: Khung hội thoại trực tiếp + Nút cướp quyền (Human Handover) */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
            {selectedConv ? (
              <>
                {/* Thanh tiêu đề hội thoại & Hành động Handover */}
                <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/70 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                      {selectedConv.customerAvatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-gray-900">
                          {selectedConv.customerName}
                        </h2>
                        <span className="text-[11px] text-gray-400">#{selectedConv.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-gray-500">
                        <span>{selectedConv.customerTier}</span>
                        <span>•</span>
                        <span>
                          {selectedConv.status === "human"
                            ? `Đang phụ trách: ${selectedConv.assignedTo?.name}`
                            : selectedConv.status === "waiting"
                            ? "Khách đang chờ nhân viên phản hồi"
                            : selectedConv.status === "resolved"
                            ? "Hội thoại đã hoàn tất"
                            : "AI đang tự động tiếp chuyện"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Nút Tiếp nhận / Can thiệp */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(selectedConv.status === "bot" ||
                      selectedConv.status === "waiting" ||
                      selectedConv.status === "resolved") && (
                      <button
                        type="button"
                        onClick={() => handleTakeOver(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Tiếp nhận hội thoại</span>
                      </button>
                    )}

                    {isAssignedToOther && isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleTakeOver(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Admin can thiệp trực tiếp</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Banner trạng thái AI / Handover */}
                {selectedConv.status === "waiting" && (
                  <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      Khách hàng hỏi câu ngoài kịch bản AI hoặc chứa từ khóa chuyển tiếp. Bấm{" "}
                      <strong>"Tiếp nhận hội thoại"</strong> để chat trực tiếp ngay!
                    </span>
                  </div>
                )}

                {/* Lịch sử tin nhắn */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                  {(selectedConv.messages || [])
                    .filter((msg) => msg.senderType !== "system")
                    .map((msg) => {
                    const isCustomer = msg.senderType === "customer";
                    const isBot = msg.senderType === "bot";
                    const isAdminMsg = msg.senderType === "admin";

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isCustomer ? "items-start" : "items-end"}`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 px-1">
                          {isBot && <Bot className="w-3.5 h-3.5 text-emerald-600" />}
                          {isAdminMsg && <Shield className="w-3.5 h-3.5 text-amber-600" />}
                          {msg.senderType === "staff" && (
                            <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                          )}
                          <span className="text-[11px] font-semibold text-gray-600">
                            {msg.senderName}
                            {isBot ? " (Tự động)" : isAdminMsg ? " (Admin)" : ""}
                          </span>
                          <span className="text-[10px] text-gray-400">{msg.timestamp}</span>
                        </div>

                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-sm ${
                            isCustomer
                              ? "bg-white border border-gray-200 text-gray-800 rounded-tl-sm"
                              : isBot
                              ? "bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-tr-sm"
                              : isAdminMsg
                              ? "bg-amber-600 text-white rounded-tr-sm"
                              : "bg-blue-600 text-white rounded-tr-sm"
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Ô nhập tin nhắn phản hồi */}
                <form
                  onSubmit={handleSendReply}
                  className="p-3 bg-white border-t border-gray-200 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={!canReplyDirectly}
                    placeholder={
                      canReplyDirectly
                        ? "Nhập tin nhắn gửi trực tiếp tới khách hàng..."
                        : isAssignedToOther
                        ? isAdmin
                          ? "Bấm 'Admin can thiệp trực tiếp' ở trên để nhắn tin..."
                          : "Hội thoại đang được nhân viên khác xử lý..."
                        : "Bấm 'Tiếp nhận hội thoại' ở trên để chat trực tiếp..."
                    }
                    className="flex-1 px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-400"
                  />
                  <button
                    type="submit"
                    disabled={!canReplyDirectly || !replyText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Gửi</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
                Chọn một cuộc hội thoại để xem chi tiết
              </div>
            )}
          </div>

          {/* Cột phải: Thông tin khách hàng & bối cảnh */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-200 shadow-sm p-4 overflow-y-auto space-y-4">
            {selectedConv ? (
              <>
                <div className="text-center pb-4 border-b border-gray-100">
                  <div className="w-14 h-14 mx-auto rounded-full bg-slate-900 text-white text-lg font-bold flex items-center justify-center mb-2">
                    {selectedConv.customerAvatar}
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">{selectedConv.customerName}</h3>
                  <span className="inline-block mt-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {selectedConv.customerTier}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" /> SĐT
                    </span>
                    <span className="font-semibold text-gray-800">
                      {selectedConv.customerPhone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Bắt đầu
                    </span>
                    <span className="font-medium text-gray-700">{selectedConv.createdAt}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <div className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-blue-600" />
                    <span>Nhãn phân loại</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedConv.tags || []).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 border border-gray-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ADMIN KNOWLEDGE BASE & AI CONFIG ==================== */}
      {activeTab === "knowledge" && isAdmin && (
        <div className="space-y-5">
          {/* Hàng 1: Cấu hình chung & Luật chuyển tiếp */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Cấu hình giọng điệu & câu chào */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-bold text-gray-900">
                  Cấu hình nhân cách & Phản hồi AI
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tên hiển thị của Bot
                  </label>
                  <input
                    type="text"
                    value={config.botName}
                    onChange={(e) => setConfig({ ...config, botName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Giọng điệu tư vấn của Bot
                  </label>
                  <select
                    value={config.tone}
                    onChange={(e) => setConfig({ ...config, tone: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 bg-white"
                  >
                    {BOT_TONES.map((t) => (
                      <option key={t.key} value={t.key}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Lời chào mặc định khi khách mở chat
                </label>
                <textarea
                  rows={2}
                  value={config.welcomeMessage}
                  onChange={(e) => setConfig({ ...config, welcomeMessage: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Câu trả lời khi khách hỏi ngoài kịch bản có sẵn
                </label>
                <textarea
                  rows={2}
                  value={config.fallbackMessage}
                  onChange={(e) => setConfig({ ...config, fallbackMessage: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="button"
                onClick={() => handleSaveGeneralConfig(config)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Lưu cấu hình AI</span>
              </button>
            </div>

            {/* Luật chuyển tiếp tự động & Nạp tài liệu */}
            <div className="space-y-5">
              {/* Luật chuyển tiếp tự động */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <h2 className="text-base font-bold text-gray-900">
                    Luật chuyển tiếp tự động (Auto-Handover)
                  </h2>
                </div>
                <p className="text-xs text-gray-500">
                  Khi tin nhắn của khách chứa bất kỳ từ khóa nào dưới đây, hệ thống sẽ tự động gắn
                  cờ ưu tiên và đẩy thẳng sang hàng chờ của Nhân viên CSKH.
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(config.autoHandoverKeywords || []).map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200"
                    >
                      <span>{kw}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveHandoverKeyword(kw)}
                        className="hover:text-red-600 cursor-pointer"
                        title="Xóa từ khóa"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <form onSubmit={handleAddHandoverKeyword} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Thêm từ khóa chuyển tiếp (vd: đền bù, báo lỗi...)"
                    className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    + Thêm
                  </button>
                </form>
              </div>

              {/* Tài liệu tri thức giả lập */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base font-bold text-gray-900">
                    Tài liệu nạp tri thức cho AI (Mock Knowledge Files)
                  </h2>
                </div>

                <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                  {(config.uploadedDocs || []).map((doc) => (
                    <div
                      key={doc.id}
                      className="px-3 py-2.5 flex items-center justify-between gap-2 bg-gray-50/50 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-800 truncate">{doc.name}</div>
                        <div className="text-[11px] text-gray-400">
                          {doc.category} • {doc.size} • {doc.uploadedAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {doc.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDoc(doc.id)}
                          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer"
                          title="Gỡ tài liệu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddMockDoc} className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    placeholder="Tên file tài liệu (vd: Bang_Gia_DDR5_T12.pdf)"
                    className="flex-1 min-w-[180px] px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                  <select
                    value={newDocCategory}
                    onChange={(e) => setNewDocCategory(e.target.value)}
                    className="px-2.5 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="Bảng giá">Bảng giá</option>
                    <option value="Chính sách">Chính sách</option>
                    <option value="Sản phẩm mới">Sản phẩm mới</option>
                    <option value="Khuyến mãi & Xả kho">Khuyến mãi & Xả kho</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Nạp file</span>
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Hàng 2: Kho kịch bản hỏi - đáp tự động */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Kho kịch bản hỏi – đáp tự động ({(config.knowledgeBase || []).length} kịch bản)
                </h2>
                <p className="text-xs text-gray-500">
                  Các câu hỏi gợi ý ở đây sẽ hiển thị trực tiếp trên khung chat của khách hàng. Khi
                  khách hỏi đúng form hoặc từ khóa, AI sẽ phản hồi ngay lập tức.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewRuleModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm kịch bản mới</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 bg-gray-50">
                    <th className="py-2.5 px-3 font-semibold">Chủ đề & Câu hỏi gợi ý</th>
                    <th className="py-2.5 px-3 font-semibold">Từ khóa nhận diện</th>
                    <th className="py-2.5 px-3 font-semibold">Câu trả lời chuẩn form</th>
                    <th className="py-2.5 px-3 font-semibold">Trạng thái</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(config.knowledgeBase || []).map((rule) => (
                    <tr key={rule.id} className="hover:bg-gray-50/80">
                      <td className="py-3 px-3 align-top max-w-[230px]">
                        <div className="font-bold text-gray-900">{rule.title}</div>
                        <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 mt-1">
                          {rule.category}
                        </span>
                        {rule.quickQuestion && (
                          <div className="text-[11px] text-gray-500 mt-1 italic">
                            "{rule.quickQuestion}"
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 align-top max-w-[200px]">
                        <div className="flex flex-wrap gap-1">
                          {(rule.keywords || []).map((k) => (
                            <span
                              key={k}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3 align-top max-w-[320px]">
                        <p className="text-gray-700 whitespace-pre-line line-clamp-3">
                          {rule.answer}
                        </p>
                      </td>
                      <td className="py-3 px-3 align-top">
                        <button
                          type="button"
                          onClick={() => handleToggleRule(rule.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                            rule.active !== false
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-gray-100 text-gray-500 border border-gray-200"
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{rule.active !== false ? "Đang bật" : "Đang tắt"}</span>
                        </button>
                      </td>
                      <td className="py-3 px-3 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditRuleModal(rule)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                          title="Chỉnh sửa"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa kịch bản Knowledge Base (Admin) */}
      {showRuleForm && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900">
                {editingRule ? "Chỉnh sửa kịch bản AI" : "Thêm kịch bản tri thức AI mới"}
              </h3>
              <button
                type="button"
                onClick={() => setShowRuleForm(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Tiêu đề kịch bản *</label>
                  <input
                    type="text"
                    required
                    value={ruleForm.title}
                    onChange={(e) => setRuleForm({ ...ruleForm, title: e.target.value })}
                    placeholder="Vd: Báo giá RAM DDR5 mới"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Danh mục</label>
                  <select
                    value={ruleForm.category}
                    onChange={(e) => setRuleForm({ ...ruleForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="Giá bán">Giá bán</option>
                    <option value="Tồn kho">Tồn kho</option>
                    <option value="Khuyến mãi">Khuyến mãi</option>
                    <option value="Tư vấn kỹ thuật">Tư vấn kỹ thuật</option>
                    <option value="Chính sách">Chính sách</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Câu hỏi gợi ý hiển thị bên khung chat khách hàng
                </label>
                <input
                  type="text"
                  value={ruleForm.quickQuestion}
                  onChange={(e) => setRuleForm({ ...ruleForm, quickQuestion: e.target.value })}
                  placeholder="Vd: RAM DDR5 6000MHz giá bao nhiêu?"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Từ khóa nhận diện (ngăn cách bởi dấu phẩy)
                </label>
                <input
                  type="text"
                  value={ruleForm.keywords}
                  onChange={(e) => setRuleForm({ ...ruleForm, keywords: e.target.value })}
                  placeholder="Vd: ddr5, 6000mhz, giá ddr5"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Câu trả lời chuẩn form của AI *
                </label>
                <textarea
                  rows={4}
                  required
                  value={ruleForm.answer}
                  onChange={(e) => setRuleForm({ ...ruleForm, answer: e.target.value })}
                  placeholder="Nhập nội dung AI sẽ phản hồi đúng theo form này..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Đính kèm thẻ sản phẩm từ kho (tùy chọn)
                </label>
                <select
                  value={ruleForm.attachProducts}
                  onChange={(e) => setRuleForm({ ...ruleForm, attachProducts: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white"
                >
                  <option value="">Không đính kèm sản phẩm</option>
                  <option value="clearance">Gợi ý hàng Xả kho / DDR3 / Tồn lâu</option>
                  <option value="ddr5">Gợi ý sản phẩm RAM DDR5</option>
                  <option value="ddr4">Gợi ý sản phẩm RAM DDR4</option>
                  <option value="laptop">Gợi ý RAM Laptop SODIMM</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRuleForm(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                >
                  {editingRule ? "Cập nhật kịch bản" : "Lưu kịch bản"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
