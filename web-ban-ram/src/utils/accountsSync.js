const ACCOUNTS_STORAGE_KEY = "ramstore_accounts_v1";

export const ACCOUNT_ROLES = {
  admin: {
    key: "admin",
    label: "Admin",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-600",
    description: "Toàn quyền hệ thống và quản lý phân quyền",
  },
  staff: {
    key: "staff",
    label: "Nhân viên",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClass: "bg-indigo-600",
    description: "Truy cập các nghiệp vụ quản trị được Admin cấp quyền",
  },
  customer: {
    key: "customer",
    label: "Khách hàng",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-600",
    description: "Tài khoản mua sắm và theo dõi đơn hàng",
  },
};

export const STAFF_PERMISSIONS = [
  { key: "purchase", label: "Nhập hàng", path: "/admin/nhap-hang" },
  { key: "products", label: "Danh sách sản phẩm", path: "/admin/san-pham" },
  { key: "inventory", label: "Quản lý kho", path: "/admin/kho" },
  { key: "stock_check", label: "Phiếu kiểm hàng", path: "/admin/kho/kiem-hang" },
  { key: "stock_report", label: "Báo cáo tồn kho", path: "/admin/kho/bao-cao" },
  { key: "sales", label: "Đơn bán hàng", path: "/admin/ban-hang" },
  { key: "returns", label: "Khách trả hàng", path: "/admin/tra-hang" },
  { key: "debt", label: "Theo dõi công nợ", path: "/admin/cong-no" },
  { key: "promotions", label: "Khuyến mãi & Xả hàng", path: "/admin/khuyen-mai" },
  { key: "live_chat", label: "Live Chat", path: "/admin/cham-soc-khach-hang" },
];

export const CUSTOMER_PERMISSIONS = [
  { key: "buy_online", label: "Đặt hàng trực tuyến" },
  { key: "use_promo", label: "Sử dụng mã khuyến mãi" },
  { key: "loyalty_points", label: "Tích & đổi điểm thành viên" },
  { key: "return_request", label: "Gửi yêu cầu trả hàng" },
];

export const DEFAULT_STAFF_PERMISSIONS = ["products", "sales", "inventory", "live_chat"];
export const DEFAULT_CUSTOMER_PERMISSIONS = CUSTOMER_PERMISSIONS.map((p) => p.key);

export const DEFAULT_ACCOUNTS = [
  {
    id: 1,
    username: "admin",
    password: "admin123",
    role: "admin",
    name: "Quản trị viên",
    email: "admin@ramstore.vn",
    phone: "0901000001",
    avatar: "AD",
    status: "active",
    department: "Ban quản trị",
    permissions: STAFF_PERMISSIONS.map((p) => p.key),
    createdAt: "2026-01-01",
  },
  {
    id: 2,
    username: "nhanvien1",
    password: "nv123",
    role: "staff",
    name: "Trần Minh Tuấn",
    email: "tuan.tm@ramstore.vn",
    phone: "0902345678",
    avatar: "MT",
    status: "active",
    department: "Nhân viên bán hàng",
    permissions: ["products", "sales", "returns", "promotions", "live_chat"],
    createdAt: "2026-02-10",
  },
  {
    id: 3,
    username: "nhanvien2",
    password: "nv123",
    role: "staff",
    name: "Lê Thị Hương",
    email: "huong.lt@ramstore.vn",
    phone: "0903456789",
    avatar: "LH",
    status: "active",
    department: "Nhân viên kho",
    permissions: ["purchase", "products", "inventory", "stock_check", "stock_report"],
    createdAt: "2026-02-15",
  },
  {
    id: 4,
    username: "khachhang",
    password: "kh123",
    role: "customer",
    name: "Nguyễn Văn A",
    email: "nguyenvana@gmail.com",
    phone: "0912345678",
    avatar: "NV",
    status: "active",
    department: "Thành viên",
    permissions: DEFAULT_CUSTOMER_PERMISSIONS,
    createdAt: "2026-03-01",
  },
  {
    id: 5,
    username: "khachhang2",
    password: "kh123",
    role: "customer",
    name: "Phạm Thị B",
    email: "phamthib@gmail.com",
    phone: "0987654321",
    avatar: "PB",
    status: "active",
    department: "Thành viên",
    permissions: DEFAULT_CUSTOMER_PERMISSIONS,
    createdAt: "2026-03-18",
  },
];

export function makeAvatarText(name = "", username = "") {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return String(username || "U").slice(0, 2).toUpperCase();
}

export function getStoredAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    // Bổ sung quyền live_chat cho admin/nhanvien1 và gỡ quyền overview khỏi nhân viên (chỉ Admin được xem Tổng quan)
    let migrated = false;
    const upgraded = parsed.map((acc) => {
      if (acc.role === "admin" && Array.isArray(acc.permissions) && !acc.permissions.includes("live_chat")) {
        migrated = true;
        return { ...acc, permissions: [...acc.permissions, "live_chat"] };
      }
      if (acc.role === "staff" && Array.isArray(acc.permissions)) {
        let nextPerms = acc.permissions;
        if (nextPerms.includes("overview")) {
          nextPerms = nextPerms.filter((p) => p !== "overview");
          migrated = true;
        }
        if (acc.username === "nhanvien1" && !nextPerms.includes("live_chat")) {
          nextPerms = [...nextPerms, "live_chat"];
          migrated = true;
        }
        if (nextPerms !== acc.permissions) {
          return { ...acc, permissions: nextPerms };
        }
      }
      return acc;
    });
    if (migrated) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(upgraded));
    }
    return upgraded;
  } catch (e) {
    return DEFAULT_ACCOUNTS;
  }
}

export function saveStoredAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    window.dispatchEvent(new Event("accounts_updated"));
  } catch (e) {}
}

export function getDefaultAdminPath(user) {
  if (!user) return "/";
  if (user.role === "admin") return "/admin/tong-quan";
  if (user.role === "staff") {
    const perms = Array.isArray(user.permissions) ? user.permissions : [];
    const firstAllowed = STAFF_PERMISSIONS.find((p) => perms.includes(p.key));
    return firstAllowed ? firstAllowed.path : "/admin/cua-hang";
  }
  return "/";
}
