import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  UserCheck,
  Clock,
  Shield,
  ChevronRight,
  Minimize2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getChatConfig,
  getOrCreateCustomerConversation,
  sendCustomerMessage,
  markConversationRead,
  clearGuestChatSession,
} from "../utils/chatSync";
import { formatPrice } from "../utils/formatCurrency";

export default function CustomerChatWidget() {
  const { user, canAccessAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [config, setConfig] = useState(() => getChatConfig());
  const [conversation, setConversation] = useState(() =>
    getOrCreateCustomerConversation(user)
  );
  const messagesEndRef = useRef(null);

  // Đồng bộ hội thoại khi đổi tài khoản đăng nhập, đăng xuất, hoặc khi có tin nhắn từ tab Nhân viên/Admin
  useEffect(() => {
    const sync = () => {
      setConfig(getChatConfig());
      setConversation(getOrCreateCustomerConversation(user));
    };
    const handleLogout = () => {
      clearGuestChatSession();
      setConversation(getOrCreateCustomerConversation(null));
    };
    sync();
    window.addEventListener("chat_updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("user_logged_out", handleLogout);
    return () => {
      window.removeEventListener("chat_updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("user_logged_out", handleLogout);
    };
  }, [user]);

  useEffect(() => {
    if (isOpen && conversation?.id) {
      markConversationRead(conversation.id, "customer");
    }
  }, [isOpen, conversation?.id, conversation?.unreadByCustomer]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, conversation?.messages?.length]);

  const activeQuickQuestions = (config.knowledgeBase || [])
    .filter((item) => item.active !== false && item.quickQuestion)
    .slice(0, 5);

  const handleSend = (textToSend) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || !conversation) return;
    sendCustomerMessage(
      conversation.id,
      msg,
      user?.name || conversation.customerName,
      conversation
    );
    setInput("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  const statusMeta = (() => {
    if (!conversation) {
      return {
        label: "Trợ lý AI sẵn sàng",
        dot: "bg-emerald-400",
        icon: Bot,
      };
    }
    if (conversation.status === "human") {
      const isAdminAgent = conversation.assignedTo?.role === "admin";
      return {
        label: isAdminAgent
          ? `Admin ${conversation.assignedTo?.name} đang hỗ trợ`
          : `NV ${conversation.assignedTo?.name || "CSKH"} đang hỗ trợ`,
        dot: "bg-blue-400",
        icon: isAdminAgent ? Shield : UserCheck,
      };
    }
    if (conversation.status === "waiting") {
      return {
        label: "Đang chờ nhân viên phản hồi...",
        dot: "bg-amber-400 animate-pulse",
        icon: Clock,
      };
    }
    return {
      label: `${config.botName} • Tự động 24/7`,
      dot: "bg-emerald-400",
      icon: Bot,
    };
  })();

  const StatusIcon = statusMeta.icon;
  const unreadCount = conversation?.unreadByCustomer || 0;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Khung chat nổi */}
      {isOpen && (
        <div className="mb-3 w-[360px] sm:w-[390px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[80vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/50 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-4 py-3 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
                <StatusIcon className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold truncate">Hỗ trợ RAMStore</h3>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-blue-100 truncate">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dot}`} />
                  <span className="truncate">{statusMeta.label}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
                title="Thu nhỏ"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
                title="Đóng khung chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Thanh thông báo trạng thái khi đang chờ hoặc nhân viên đang tiếp nhận */}
          {conversation?.status === "waiting" && (
            <div className="px-3.5 py-2 bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-xs flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
              <span>Yêu cầu đã được chuyển tới nhân viên CSKH. Vui lòng chờ phản hồi...</span>
            </div>
          )}
          {conversation?.status === "human" && (
            <div className="px-3.5 py-2 bg-blue-500/15 border-b border-blue-500/30 text-blue-200 text-xs flex items-center gap-2">
              <UserCheck className="w-3.5 h-3.5 shrink-0 text-blue-400" />
              <span>
                Bạn đang trò chuyện trực tiếp với{" "}
                <strong>{conversation.assignedTo?.name || "Nhân viên CSKH"}</strong> (AI tạm ngưng).
              </span>
            </div>
          )}

          {/* Nội dung tin nhắn */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-950/60">
            {(conversation?.messages || [])
              .filter((msg) => msg.senderType !== "system")
              .map((msg) => {
              const isCustomer = msg.senderType === "customer";
              const isBot = msg.senderType === "bot";
              const isAdminMsg = msg.senderType === "admin";

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCustomer ? "items-end" : "items-start"}`}
                >
                  {!isCustomer && (
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      {isBot ? (
                        <Bot className="w-3 h-3 text-cyan-400" />
                      ) : isAdminMsg ? (
                        <Shield className="w-3 h-3 text-amber-400" />
                      ) : (
                        <UserCheck className="w-3 h-3 text-emerald-400" />
                      )}
                      <span className="text-[11px] font-medium text-slate-400">
                        {msg.senderName}
                      </span>
                      <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                      isCustomer
                        ? "bg-blue-600 text-white rounded-br-sm"
                        : isAdminMsg
                        ? "bg-amber-500/15 border border-amber-500/40 text-slate-100 rounded-bl-sm"
                        : isBot
                        ? "bg-slate-800 border border-slate-700/80 text-slate-100 rounded-bl-sm"
                        : "bg-emerald-600/20 border border-emerald-500/40 text-slate-100 rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Thẻ sản phẩm gợi ý từ AI (mock data kho) */}
                  {Array.isArray(msg.suggestedProducts) && msg.suggestedProducts.length > 0 && (
                    <div className="mt-2 space-y-1.5 w-[88%]">
                      {msg.suggestedProducts.map((sp) => (
                        <Link
                          key={sp.id}
                          to={`/product/${sp.id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-blue-500/60 transition group"
                        >
                          {sp.image && (
                            <img
                              src={sp.image}
                              alt={sp.name}
                              className="w-11 h-11 rounded-lg object-cover shrink-0 bg-slate-900"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-100 line-clamp-1 group-hover:text-blue-400 transition">
                              {sp.name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs font-bold text-cyan-400">
                                {formatPrice(sp.price)}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                                {sp.tag} • Kho: {sp.stock}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {isCustomer && (
                    <span className="text-[10px] text-slate-500 mt-1 px-1">
                      {msg.timestamp}
                    </span>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Gợi ý câu hỏi có sẵn (chỉ hiển thị khi chưa chuyển hẳn sang nhân viên) */}
          {conversation?.status !== "human" && activeQuickQuestions.length > 0 && (
            <div className="px-3 py-2 bg-slate-900 border-t border-slate-800 shrink-0">
              <div className="text-[11px] text-slate-400 mb-1.5">
                <span>Câu hỏi nhanh:</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                {activeQuickQuestions.map((kb) => (
                  <button
                    key={kb.id}
                    type="button"
                    onClick={() => handleSend(kb.quickQuestion)}
                    className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-blue-600/25 text-slate-200 hover:text-blue-300 border border-slate-700 hover:border-blue-500/50 transition cursor-pointer"
                  >
                    {kb.quickQuestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ô nhập tin nhắn */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-slate-900 border-t border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                conversation?.status === "human"
                  ? "Nhắn trực tiếp cho nhân viên..."
                  : "Nhập câu hỏi về RAM, giá, tồn kho..."
              }
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition cursor-pointer shrink-0"
              title="Gửi tin nhắn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {canAccessAdmin && (
            <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Đang xem với tài khoản nội bộ</span>
              <Link
                to="/admin/cham-soc-khach-hang"
                className="text-blue-400 hover:underline font-medium"
              >
                Mở Dashboard CSKH →
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Nút tròn mở ô chat */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="relative group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xl shadow-blue-900/40 transition-all cursor-pointer"
        aria-label="Mở hộp thoại tư vấn AI"
      >
        <div className="relative">
          {isOpen ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
          {!isOpen && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-blue-600" />
          )}
        </div>
        <span className="text-sm font-semibold hidden sm:inline">
          {isOpen ? "Đóng chat" : "Tư vấn"}
        </span>
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center shadow">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
