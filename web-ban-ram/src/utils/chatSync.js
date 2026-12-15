import { getStoredInventory, getDaysInStock } from "./inventorySync";

const CHAT_CONVERSATIONS_KEY = "ramstore_chat_conversations_v1";
const CHAT_CONFIG_KEY = "ramstore_chat_config_v1";
const GUEST_ID_KEY = "ramstore_chat_guest_id";

export const BOT_TONES = [
  {
    key: "friendly",
    label: "Thân thiện & Nhiệt tình",
    prefix: "Chào bạn nha! 😊 ",
    suffix: "\n\nNếu cần tư vấn thêm cứ nhắn mình nhé!",
  },
  {
    key: "professional",
    label: "Chuyên nghiệp & Súc tích",
    prefix: "Xin chào Quý khách. ",
    suffix: "\n\nTrân trọng hỗ trợ Quý khách.",
  },
  {
    key: "sales",
    label: "Tư vấn chốt đơn chủ động",
    prefix: "Dạ chào anh/chị ạ! 🔥 ",
    suffix: "\n\nAnh/chị muốn mình giữ suất ưu đãi và lên đơn ngay không ạ?",
  },
];

export const DEFAULT_CHAT_CONFIG = {
  botName: "RAMStore AI Assistant",
  tone: "friendly",
  welcomeMessage:
    "Xin chào! Tôi là trợ lý ảo RAMStore AI. Bạn có thể chọn nhanh câu hỏi bên dưới hoặc nhập thắc mắc về giá RAM, tồn kho, khuyến mãi xả kho, bảo hành...",
  fallbackMessage:
    "Cảm ơn bạn đã nhắn tin! Hiện câu hỏi này chưa có trong kịch bản trả lời tự động. Xin vui lòng chờ trong giây lát, nhân viên CSKH sẽ trực tiếp phản hồi bạn ngay ạ.",
  handoverMessage:
    "Hệ thống nhận thấy yêu cầu của bạn cần nhân viên CSKH trực tiếp hỗ trợ. Hội thoại đã được chuyển ưu tiên đến nhân viên, xin vui lòng chờ trong giây lát ạ!",
  autoHandoverKeywords: [
    "khiếu nại",
    "hỏng",
    "lỗi",
    "chập chờn",
    "đổi trả",
    "hoàn tiền",
    "chốt đơn",
    "mua số lượng",
    "gặp nhân viên",
    "gặp quản lý",
    "tư vấn viên",
  ],
  uploadedDocs: [
    {
      id: "DOC-1",
      name: "Bang_Gia_RAM_Cap_Nhat_2026.xlsx",
      category: "Bảng giá",
      size: "245 KB",
      uploadedAt: "10/12/2026",
      status: "Đã nạp tri thức",
    },
    {
      id: "DOC-2",
      name: "Chinh_Sach_Bao_Hanh_Doi_Tra_36Thang.pdf",
      category: "Chính sách",
      size: "1.1 MB",
      uploadedAt: "08/12/2026",
      status: "Đã nạp tri thức",
    },
    {
      id: "DOC-3",
      name: "Danh_Muc_Xa_Kho_DDR3_Ton_Lau.csv",
      category: "Khuyến mãi & Xả kho",
      size: "86 KB",
      uploadedAt: "12/12/2026",
      status: "Đã nạp tri thức",
    },
  ],
  knowledgeBase: [
    {
      id: "KB-01",
      title: "Báo giá RAM phổ biến (DDR4 & DDR5)",
      category: "Giá bán",
      quickQuestion: "Bảng giá RAM DDR4 và DDR5 hiện tại?",
      keywords: ["giá", "bao nhiêu", "bảng giá", "ddr4", "ddr5", "báo giá"],
      answer:
        "Hiện tại RAMStore đang có các mức giá tham khảo như sau:\n• RAM PC DDR4 16GB (3200MHz): từ 2.690.000đ\n• RAM Laptop DDR4 16GB SODIMM: từ 2.490.000đ\n• RAM PC DDR5 32GB (6000MHz RGB): từ 4.890.000đ\n• Combo Dual-Channel tiết kiệm đến 10% so với mua lẻ.",
      attachProducts: "ddr5",
      active: true,
    },
    {
      id: "KB-02",
      title: "Khuyến mãi & Xả kho hàng tồn lâu / DDR3",
      category: "Khuyến mãi",
      quickQuestion: "Shop đang có khuyến mãi xả kho nào không?",
      keywords: ["khuyến mãi", "giảm giá", "xả kho", "voucher", "mã giảm", "ddr3", "sale"],
      answer:
        "Shop hiện có 2 chương trình ưu đãi nổi bật:\n1. Flash Sale Xả Kho (Mã XAKHO40): Giảm ngay 40% cho các dòng RAM DDR3 và lô hàng lưu kho trên 90 ngày.\n2. Ưu đãi nâng cấp (Mã RAM50K): Giảm 50.000đ cho đơn từ 500.000đ.\nBạn có thể xem nhanh các mẫu đang xả kho ngay bên dưới!",
      attachProducts: "clearance",
      active: true,
    },
    {
      id: "KB-03",
      title: "Kiểm tra tình trạng còn hàng / Tồn kho",
      category: "Tồn kho",
      quickQuestion: "RAM Kingston / Corsair còn hàng không?",
      keywords: ["còn hàng", "tồn kho", "sẵn hàng", "hết hàng", "kingston", "corsair", "g.skill"],
      answer:
        "Các dòng RAM chủ lực như Kingston Fury Beast, Corsair Vengeance RGB và G.Skill Trident Z5 hiện đều đang có sẵn tại kho Hà Nội & TP.HCM. Bạn có thể bấm trực tiếp vào sản phẩm bên dưới để xem số lượng tồn thực tế và đặt mua ngay.",
      attachProducts: "ddr4",
      active: true,
    },
    {
      id: "KB-04",
      title: "Tư vấn chọn RAM cho Laptop / PC",
      category: "Tư vấn kỹ thuật",
      quickQuestion: "Nâng cấp RAM cho Laptop cần chọn loại nào?",
      keywords: ["laptop", "sodimm", "nâng cấp", "tương thích", "chọn ram", "bus"],
      answer:
        "Để chọn đúng RAM nâng cấp cho Laptop/PC, bạn cần kiểm tra 3 thông số:\n1. Chuẩn khe cắm: Laptop dùng SODIMM (thanh ngắn), PC dùng DIMM (thanh dài).\n2. Thế hệ RAM: DDR3, DDR4 hoặc DDR5 (phải trùng với mainboard).\n3. Bus hỗ trợ: Nên chọn cùng bus (ví dụ 3200MHz hoặc 5600MHz) để chạy Dual-Channel tối ưu.",
      attachProducts: "laptop",
      active: true,
    },
    {
      id: "KB-05",
      title: "Chính sách bảo hành & vận chuyển",
      category: "Chính sách",
      quickQuestion: "Chính sách bảo hành và giao hàng thế nào?",
      keywords: ["bảo hành", "giao hàng", "ship", "vận chuyển", "bao lâu", "chính sách"],
      answer:
        "Chính sách tại RAMStore:\n• Bảo hành chính hãng 36 tháng (1 đổi 1 trong 30 ngày đầu nếu lỗi nhà sản xuất).\n• Giao hàng hỏa tốc 2h nội thành, 1–3 ngày toàn quốc.\n• Miễn phí vận chuyển cho đơn hàng từ 1.000.000đ.",
      attachProducts: null,
      active: true,
    },
  ],
};

function nowTimeStr() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${hh}:${mm} ${dd}/${mo}`;
}

export const DEFAULT_CONVERSATIONS = [
  {
    id: "CONV-1001",
    customerId: "4",
    customerUsername: "khachhang",
    customerName: "Nguyễn Văn A",
    customerAvatar: "NV",
    customerPhone: "0912345678",
    customerTier: "Thành viên",
    status: "waiting", // "bot" | "waiting" | "human" | "resolved"
    assignedTo: null,
    priority: "normal",
    tags: ["Hỏi giá", "Chờ tư vấn"],
    unreadByStaff: 1,
    unreadByCustomer: 0,
    avgResponseSec: 45,
    qualityRating: null,
    adminNote: "",
    createdAt: "08:05 15/12",
    updatedAt: "08:08 15/12",
    messages: [
      {
        id: "M-1",
        senderType: "bot",
        senderName: "RAMStore AI Assistant",
        text: DEFAULT_CHAT_CONFIG.welcomeMessage,
        timestamp: "08:05 15/12",
      },
      {
        id: "M-2",
        senderType: "customer",
        senderName: "Nguyễn Văn A",
        text: "Bảng giá RAM DDR4 và DDR5 hiện tại?",
        timestamp: "08:06 15/12",
      },
      {
        id: "M-3",
        senderType: "bot",
        senderName: "RAMStore AI Assistant",
        text: "Chào bạn nha! 😊 Hiện tại RAMStore đang có các mức giá tham khảo như sau:\n• RAM PC DDR4 16GB (3200MHz): từ 2.690.000đ\n• RAM Laptop DDR4 16GB SODIMM: từ 2.490.000đ\n• RAM PC DDR5 32GB (6000MHz RGB): từ 4.890.000đ\n• Combo Dual-Channel tiết kiệm đến 10% so với mua lẻ.\n\nNếu cần tư vấn thêm cứ nhắn mình nhé!",
        timestamp: "08:06 15/12",
        matchedRuleId: "KB-01",
      },
      {
        id: "M-4",
        senderType: "customer",
        senderName: "Nguyễn Văn A",
        text: "Mainboard B550M của mình đang lắp 1 thanh 8GB bus 3200, giờ muốn mua thêm 1 thanh 16GB có lắp chung chạy ổn không shop?",
        timestamp: "08:08 15/12",
      },
      {
        id: "M-5",
        senderType: "bot",
        senderName: "RAMStore AI Assistant",
        text: DEFAULT_CHAT_CONFIG.fallbackMessage,
        timestamp: "08:08 15/12",
      },
    ],
  },
  {
    id: "CONV-1002",
    customerId: "5",
    customerUsername: "khachhang2",
    customerName: "Phạm Thị B",
    customerAvatar: "PB",
    customerPhone: "0987654321",
    customerTier: "Thành viên",
    status: "human",
    assignedTo: { id: 2, name: "Trần Minh Tuấn", role: "staff" },
    priority: "high",
    tags: ["Khiếu nại", "Chuyển tiếp tự động"],
    unreadByStaff: 1,
    unreadByCustomer: 0,
    avgResponseSec: 95,
    qualityRating: 4,
    adminNote: "Khách báo RAM bị lỗi màn hình xanh, theo dõi tiến độ đổi mới.",
    createdAt: "07:40 15/12",
    updatedAt: "07:52 15/12",
    messages: [
      {
        id: "M-201",
        senderType: "customer",
        senderName: "Phạm Thị B",
        text: "Shop ơi mình mới mua cặp RAM Corsair tuần trước mà gắn vào máy bị lỗi không lên hình, muốn khiếu nại đổi trả gấp!",
        timestamp: "07:40 15/12",
      },
      {
        id: "M-202",
        senderType: "bot",
        senderName: "RAMStore AI Assistant",
        text: DEFAULT_CHAT_CONFIG.handoverMessage,
        timestamp: "07:40 15/12",
      },
      {
        id: "M-203",
        senderType: "system",
        senderName: "Hệ thống",
        text: "Nhân viên Trần Minh Tuấn đã tiếp nhận hội thoại (AI tạm ngưng).",
        timestamp: "07:42 15/12",
      },
      {
        id: "M-204",
        senderType: "staff",
        senderName: "Trần Minh Tuấn",
        text: "Dạ em chào chị B ạ! Em rất xin lỗi vì sự cố này. Chị cho em xin mã đơn hàng để em kiểm tra và hỗ trợ đổi mới 1-1 ngay trong hôm nay cho chị nhé.",
        timestamp: "07:43 15/12",
      },
      {
        id: "M-205",
        senderType: "customer",
        senderName: "Phạm Thị B",
        text: "Đơn của mình là DH-2026-089, mình cần đổi gấp trong sáng nay vì chiều phải giao máy cho khách.",
        timestamp: "07:52 15/12",
      },
    ],
  },
  {
    id: "CONV-1003",
    customerId: "guest-301",
    customerUsername: null,
    customerName: "Lê Hoàng Nam",
    customerAvatar: "LN",
    customerPhone: "0934567890",
    customerTier: "Khách vãng lai",
    status: "bot",
    assignedTo: null,
    priority: "normal",
    tags: ["Khuyến mãi", "AI tự xử lý"],
    unreadByStaff: 0,
    unreadByCustomer: 0,
    avgResponseSec: 2,
    qualityRating: 5,
    adminNote: "AI trả lời chính xác chương trình xả kho XAKHO40.",
    createdAt: "07:15 15/12",
    updatedAt: "07:16 15/12",
    messages: [
      {
        id: "M-301",
        senderType: "customer",
        senderName: "Lê Hoàng Nam",
        text: "Shop đang có khuyến mãi xả kho nào không?",
        timestamp: "07:15 15/12",
      },
      {
        id: "M-302",
        senderType: "bot",
        senderName: "RAMStore AI Assistant",
        text: "Chào bạn nha! 😊 Shop hiện có 2 chương trình ưu đãi nổi bật:\n1. Flash Sale Xả Kho (Mã XAKHO40): Giảm ngay 40% cho các dòng RAM DDR3 và lô hàng lưu kho trên 90 ngày.\n2. Ưu đãi nâng cấp (Mã RAM50K): Giảm 50.000đ cho đơn từ 500.000đ.\nBạn có thể xem nhanh các mẫu đang xả kho ngay bên dưới!\n\nNếu cần tư vấn thêm cứ nhắn mình nhé!",
        timestamp: "07:15 15/12",
        matchedRuleId: "KB-02",
      },
    ],
  },
  {
    id: "CONV-1004",
    customerId: "guest-402",
    customerUsername: null,
    customerName: "Đỗ Quốc Bảo",
    customerAvatar: "QB",
    customerPhone: "0966123456",
    customerTier: "Thành viên",
    status: "resolved",
    assignedTo: { id: 2, name: "Trần Minh Tuấn", role: "staff" },
    priority: "normal",
    tags: ["Chốt đơn", "Đã xử lý"],
    unreadByStaff: 0,
    unreadByCustomer: 0,
    avgResponseSec: 38,
    qualityRating: 5,
    adminNote: "Chốt đơn thành công 2 thanh DDR5 32GB.",
    createdAt: "16:20 14/12",
    updatedAt: "16:35 14/12",
    messages: [
      {
        id: "M-401",
        senderType: "customer",
        senderName: "Đỗ Quốc Bảo",
        text: "Mình muốn chốt đơn 2 thanh G.Skill DDR5 6000MHz giao trong chiều nay",
        timestamp: "16:20 14/12",
      },
      {
        id: "M-402",
        senderType: "system",
        senderName: "Hệ thống",
        text: "Nhân viên Trần Minh Tuấn đã tiếp nhận hội thoại (AI tạm ngưng).",
        timestamp: "16:21 14/12",
      },
      {
        id: "M-403",
        senderType: "staff",
        senderName: "Trần Minh Tuấn",
        text: "Dạ em đã lên đơn và áp mã giảm 50K cho anh Bảo rồi ạ. Shipper sẽ giao trong 2 giờ tới!",
        timestamp: "16:22 14/12",
      },
      {
        id: "M-404",
        senderType: "system",
        senderName: "Hệ thống",
        text: "Hội thoại đã được đánh dấu hoàn tất.",
        timestamp: "16:35 14/12",
      },
    ],
  },
];

function normalizeText(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function getChatConfig() {
  try {
    const raw = localStorage.getItem(CHAT_CONFIG_KEY);
    if (!raw) {
      localStorage.setItem(CHAT_CONFIG_KEY, JSON.stringify(DEFAULT_CHAT_CONFIG));
      return DEFAULT_CHAT_CONFIG;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CHAT_CONFIG,
      ...parsed,
      knowledgeBase: Array.isArray(parsed.knowledgeBase)
        ? parsed.knowledgeBase
        : DEFAULT_CHAT_CONFIG.knowledgeBase,
      autoHandoverKeywords: Array.isArray(parsed.autoHandoverKeywords)
        ? parsed.autoHandoverKeywords
        : DEFAULT_CHAT_CONFIG.autoHandoverKeywords,
      uploadedDocs: Array.isArray(parsed.uploadedDocs)
        ? parsed.uploadedDocs
        : DEFAULT_CHAT_CONFIG.uploadedDocs,
    };
  } catch {
    return DEFAULT_CHAT_CONFIG;
  }
}

export function saveChatConfig(config) {
  try {
    localStorage.setItem(CHAT_CONFIG_KEY, JSON.stringify(config));
    window.dispatchEvent(new Event("chat_updated"));
  } catch {}
}

export function getChatConversations() {
  try {
    const raw = localStorage.getItem(CHAT_CONVERSATIONS_KEY);
    if (!raw) {
      localStorage.setItem(CHAT_CONVERSATIONS_KEY, JSON.stringify(DEFAULT_CONVERSATIONS));
      return DEFAULT_CONVERSATIONS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(CHAT_CONVERSATIONS_KEY, JSON.stringify(DEFAULT_CONVERSATIONS));
      return DEFAULT_CONVERSATIONS;
    }
    // Bỏ phân hạng VIP cũ nếu đã lưu trong localStorage
    let cleaned = false;
    const normalized = parsed.map((c) => {
      const hasVipTag = Array.isArray(c.tags) && c.tags.includes("VIP");
      if (c.customerTier === "VIP" || c.priority === "vip" || hasVipTag) {
        cleaned = true;
        return {
          ...c,
          customerTier: c.customerTier === "VIP" ? "Thành viên" : c.customerTier,
          priority: c.priority === "vip" ? "high" : c.priority,
          tags: hasVipTag ? c.tags.filter((t) => t !== "VIP") : c.tags,
        };
      }
      return c;
    });
    if (cleaned) {
      localStorage.setItem(CHAT_CONVERSATIONS_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return DEFAULT_CONVERSATIONS;
  }
}

export function saveChatConversations(conversations) {
  try {
    localStorage.setItem(CHAT_CONVERSATIONS_KEY, JSON.stringify(conversations));
    window.dispatchEvent(new Event("chat_updated"));
  } catch {}
}

export function getOrCreateGuestId() {
  try {
    let gid = sessionStorage.getItem(GUEST_ID_KEY);
    if (!gid) {
      gid = `guest-${Date.now().toString().slice(-4)}-${Math.floor(100 + Math.random() * 900)}`;
      sessionStorage.setItem(GUEST_ID_KEY, gid);
    }
    return gid;
  } catch {
    return "guest-demo";
  }
}

export function clearGuestChatSession() {
  try {
    sessionStorage.removeItem(GUEST_ID_KEY);
  } catch {}
}

function getSuggestedProducts(attachType) {
  if (!attachType) return [];
  try {
    const inventory = getStoredInventory();
    if (!Array.isArray(inventory) || inventory.length === 0) return [];
    let filtered = [];
    if (attachType === "clearance") {
      filtered = inventory.filter(
        (p) =>
          String(p.type || p.name || "").toUpperCase().includes("DDR3") ||
          getDaysInStock(p) >= 90
      );
    } else if (attachType === "ddr5") {
      filtered = inventory.filter((p) =>
        String(p.type || p.name || "").toUpperCase().includes("DDR5")
      );
    } else if (attachType === "ddr4") {
      filtered = inventory.filter((p) =>
        String(p.type || p.name || "").toUpperCase().includes("DDR4")
      );
    } else if (attachType === "laptop") {
      filtered = inventory.filter(
        (p) =>
          String(p.category || p.name || "").toLowerCase().includes("laptop") ||
          String(p.name || "").toLowerCase().includes("sodimm")
      );
    }
    if (filtered.length === 0) filtered = inventory.slice(0, 2);
    return filtered.slice(0, 2).map((p) => ({
      id: p.id,
      name: p.name,
      price: p.salePrice || p.price || 0,
      stock: p.stock ?? 0,
      image: p.image || "",
      tag: attachType === "clearance" ? "Xả kho -40%" : p.type || "Sẵn hàng",
    }));
  } catch {
    return [];
  }
}

function buildInitialConversation(user, config, customerId) {
  return {
    id: `CONV-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 89)}`,
    customerId,
    customerUsername: user?.username || null,
    customerName: user?.name || "Khách vãng lai",
    customerAvatar: user?.avatar || "KH",
    customerPhone: user?.phone || "Chưa cập nhật",
    customerTier: user ? "Thành viên" : "Khách vãng lai",
    status: "bot",
    assignedTo: null,
    priority: "normal",
    tags: ["Mới"],
    unreadByStaff: 0,
    unreadByCustomer: 0,
    avgResponseSec: 2,
    qualityRating: null,
    adminNote: "",
    createdAt: nowTimeStr(),
    updatedAt: nowTimeStr(),
    messages: [
      {
        id: `M-${Date.now()}`,
        senderType: "bot",
        senderName: config.botName,
        text: config.welcomeMessage,
        timestamp: nowTimeStr(),
      },
    ],
  };
}

export function getOrCreateCustomerConversation(user) {
  const conversations = getChatConversations();
  const config = getChatConfig();

  // Trường hợp 1: Khách hàng ĐÃ đăng nhập
  if (user) {
    const customerId = String(user.id);
    let activeGuestId = null;
    try {
      activeGuestId = sessionStorage.getItem(GUEST_ID_KEY);
    } catch {}

    const userConv = conversations.find(
      (c) =>
        String(c.customerId) === customerId ||
        (user.username && c.customerUsername === user.username)
    );
    const guestConv = activeGuestId
      ? conversations.find((c) => String(c.customerId) === String(activeGuestId))
      : null;

    const guestHasCustomerMsgs =
      guestConv && (guestConv.messages || []).some((m) => m.senderType === "customer");

    // Nếu tài khoản này đã có lịch sử chat từ trước
    if (userConv) {
      if (guestHasCustomerMsgs && guestConv.id !== userConv.id) {
        // Gộp tin nhắn khách vừa hỏi lúc chưa đăng nhập vào lịch sử của tài khoản
        const extraMsgs = (guestConv.messages || [])
          .slice(1)
          .map((m) =>
            m.senderType === "customer" ? { ...m, senderName: user.name || userConv.customerName } : m
          );
        const mergedConv = {
          ...userConv,
          status: guestConv.status === "waiting" ? "waiting" : userConv.status,
          priority: guestConv.priority === "high" ? "high" : userConv.priority,
          tags: Array.from(new Set([...(userConv.tags || []), ...(guestConv.tags || [])])),
          unreadByStaff: (userConv.unreadByStaff || 0) + (guestConv.unreadByStaff || 0),
          updatedAt: guestConv.updatedAt || userConv.updatedAt,
          messages: [...(userConv.messages || []), ...extraMsgs],
        };
        const nextList = conversations
          .filter((c) => c.id !== guestConv.id && c.id !== userConv.id);
        saveChatConversations([mergedConv, ...nextList]);
        clearGuestChatSession();
        return mergedConv;
      }

      if (guestConv && guestConv.id !== userConv.id) {
        saveChatConversations(conversations.filter((c) => c.id !== guestConv.id));
      }
      clearGuestChatSession();
      return userConv;
    }

    // Nếu là tài khoản mới chưa có lịch sử, nhưng trước đó khách chưa đăng nhập đã hỏi -> chuyển toàn bộ lịch sử đó sang acc này
    if (guestHasCustomerMsgs) {
      const claimedConv = {
        ...guestConv,
        customerId,
        customerUsername: user.username || null,
        customerName: user.name || guestConv.customerName,
        customerAvatar: user.avatar || guestConv.customerAvatar || "KH",
        customerPhone: user.phone || guestConv.customerPhone || "Chưa cập nhật",
        customerTier: "Thành viên",
        messages: (guestConv.messages || []).map((m) =>
          m.senderType === "customer" ? { ...m, senderName: user.name || m.senderName } : m
        ),
      };
      const nextList = conversations.map((c) => (c.id === guestConv.id ? claimedConv : c));
      saveChatConversations(nextList);
      clearGuestChatSession();
      return claimedConv;
    }

    clearGuestChatSession();
    return buildInitialConversation(user, config, customerId);
  }

  // Trường hợp 2: Khách hàng CHƯA đăng nhập (Guest)
  const guestId = getOrCreateGuestId();
  const existingGuest = conversations.find((c) => String(c.customerId) === String(guestId));
  if (existingGuest) return existingGuest;

  return buildInitialConversation(null, config, guestId);
}

export function sendCustomerMessage(
  conversationId,
  text,
  customerName = "Khách hàng",
  fallbackConv = null
) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return null;

  const existingConversations = getChatConversations();
  const hasConv = existingConversations.some((c) => c.id === conversationId);
  const conversations =
    hasConv || !fallbackConv
      ? existingConversations
      : [fallbackConv, ...existingConversations];
  const config = getChatConfig();
  const ts = nowTimeStr();
  const normInput = normalizeText(cleanText);

  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;

    const customerMsg = {
      id: `M-${Date.now()}-c`,
      senderType: "customer",
      senderName: customerName || conv.customerName,
      text: cleanText,
      timestamp: ts,
    };

    const nextMessages = [...conv.messages, customerMsg];
    let nextStatus = conv.status;
    let nextPriority = conv.priority;
    const nextTags = new Set(conv.tags || []);
    let unreadInc = 1;

    // Nếu nhân viên / Admin đã tiếp nhận hội thoại -> AI tạm ngưng hoàn toàn
    if (conv.status === "human") {
      return {
        ...conv,
        messages: nextMessages,
        updatedAt: ts,
        unreadByStaff: (conv.unreadByStaff || 0) + 1,
      };
    }

    // 1. Kiểm tra luật chuyển tiếp tự động (từ khóa nhạy cảm / khiếu nại / chốt đơn)
    const matchedHandoverKw = (config.autoHandoverKeywords || []).find((kw) => {
      const nkw = normalizeText(kw);
      return nkw && normInput.includes(nkw);
    });

    if (matchedHandoverKw) {
      nextStatus = "waiting";
      nextPriority = "high";
      nextTags.add("Chuyển tiếp tự động");
      if (["khieu nai", "hong", "loi", "doi tra", "hoan tien"].includes(normalizeText(matchedHandoverKw))) {
        nextTags.add("Khiếu nại");
      }
      if (normalizeText(matchedHandoverKw).includes("chot don")) {
        nextTags.add("Chốt đơn");
      }

      nextMessages.push({
        id: `M-${Date.now()}-b`,
        senderType: "bot",
        senderName: config.botName,
        text: config.handoverMessage,
        timestamp: ts,
      });

      return {
        ...conv,
        status: nextStatus,
        priority: nextPriority,
        tags: Array.from(nextTags),
        messages: nextMessages,
        updatedAt: ts,
        unreadByStaff: (conv.unreadByStaff || 0) + 1,
      };
    }

    // 2. So khớp câu hỏi có sẵn trong Knowledge Base (đúng câu hỏi mẫu hoặc từ khóa)
    const activeRules = (config.knowledgeBase || []).filter((r) => r.active !== false);
    const matchedRule = activeRules.find((rule) => {
      const normQuick = normalizeText(rule.quickQuestion || "");
      if (normQuick && normInput === normQuick) return true;
      return (rule.keywords || []).some((kw) => {
        const nkw = normalizeText(kw);
        return nkw && normInput.includes(nkw);
      });
    });

    if (matchedRule) {
      const toneObj = BOT_TONES.find((t) => t.key === config.tone) || BOT_TONES[0];
      const formattedReply = `${toneObj.prefix}${matchedRule.answer}${toneObj.suffix}`;
      const suggestedProducts = getSuggestedProducts(matchedRule.attachProducts);

      nextStatus = "bot";
      nextTags.add(matchedRule.category || "AI tự xử lý");
      unreadInc = 0;

      nextMessages.push({
        id: `M-${Date.now()}-b`,
        senderType: "bot",
        senderName: config.botName,
        text: formattedReply,
        timestamp: ts,
        matchedRuleId: matchedRule.id,
        suggestedProducts,
      });
    } else {
      // 3. Không khớp câu có sẵn -> báo xin vui lòng chờ nhân viên phản hồi
      nextStatus = "waiting";
      nextTags.add("Chờ nhân viên");
      nextMessages.push({
        id: `M-${Date.now()}-b`,
        senderType: "bot",
        senderName: config.botName,
        text: config.fallbackMessage,
        timestamp: ts,
      });
    }

    return {
      ...conv,
      status: nextStatus,
      priority: nextPriority,
      tags: Array.from(nextTags),
      messages: nextMessages,
      updatedAt: ts,
      unreadByStaff: (conv.unreadByStaff || 0) + unreadInc,
    };
  });

  // Đẩy hội thoại vừa có tin nhắn mới lên đầu danh sách
  const target = updated.find((c) => c.id === conversationId);
  const rest = updated.filter((c) => c.id !== conversationId);
  const sorted = target ? [target, ...rest] : updated;

  saveChatConversations(sorted);
  return target;
}

export function takeOverConversation(conversationId, agentUser) {
  const conversations = getChatConversations();
  const ts = nowTimeStr();

  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    return {
      ...conv,
      status: "human",
      assignedTo: { id: agentUser.id, name: agentUser.name, role: agentUser.role },
      unreadByStaff: 0,
      updatedAt: ts,
    };
  });

  saveChatConversations(updated);
}

export function handBackToBot(conversationId, agentUser) {
  const conversations = getChatConversations();
  const ts = nowTimeStr();
  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    return {
      ...conv,
      status: "bot",
      assignedTo: null,
      updatedAt: ts,
      messages: [
        ...conv.messages,
        {
          id: `M-${Date.now()}-sys`,
          senderType: "system",
          senderName: "Hệ thống",
          text: `${agentUser.name} đã bật lại chế độ trả lời tự động AI.`,
          timestamp: ts,
        },
      ],
    };
  });
  saveChatConversations(updated);
}

export function resolveConversation(conversationId, agentUser) {
  const conversations = getChatConversations();
  const ts = nowTimeStr();
  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    const nextTags = Array.from(new Set([...(conv.tags || []), "Đã xử lý"]));
    return {
      ...conv,
      status: "resolved",
      tags: nextTags,
      unreadByStaff: 0,
      updatedAt: ts,
      messages: [
        ...conv.messages,
        {
          id: `M-${Date.now()}-sys`,
          senderType: "system",
          senderName: "Hệ thống",
          text: `${agentUser.name} đã đánh dấu hội thoại hoàn tất.`,
          timestamp: ts,
        },
      ],
    };
  });
  saveChatConversations(updated);
}

export function sendAgentMessage(conversationId, agentUser, text) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return;
  const conversations = getChatConversations();
  const ts = nowTimeStr();

  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    return {
      ...conv,
      status: "human",
      assignedTo: { id: agentUser.id, name: agentUser.name, role: agentUser.role },
      unreadByStaff: 0,
      unreadByCustomer: (conv.unreadByCustomer || 0) + 1,
      updatedAt: ts,
      messages: [
        ...conv.messages,
        {
          id: `M-${Date.now()}-a`,
          senderType: agentUser.role === "admin" ? "admin" : "staff",
          senderName: agentUser.name,
          text: cleanText,
          timestamp: ts,
        },
      ],
    };
  });

  saveChatConversations(updated);
}

export function markConversationRead(conversationId, reader = "staff") {
  const conversations = getChatConversations();
  let changed = false;
  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    if (reader === "staff" && conv.unreadByStaff > 0) {
      changed = true;
      return { ...conv, unreadByStaff: 0 };
    }
    if (reader === "customer" && conv.unreadByCustomer > 0) {
      changed = true;
      return { ...conv, unreadByCustomer: 0 };
    }
    return conv;
  });
  if (changed) saveChatConversations(updated);
}

export function updateConversationAudit(conversationId, { qualityRating, adminNote }) {
  const conversations = getChatConversations();
  const updated = conversations.map((conv) => {
    if (conv.id !== conversationId) return conv;
    return {
      ...conv,
      qualityRating: qualityRating ?? conv.qualityRating,
      adminNote: adminNote ?? conv.adminNote,
    };
  });
  saveChatConversations(updated);
}
