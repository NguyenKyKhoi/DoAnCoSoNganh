import { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck, Users, UserCog, UserCheck, Plus, Search,
  Lock, Unlock, Edit3, Trash2, KeyRound, CheckCircle2, X, ShieldAlert
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  ACCOUNT_ROLES,
  STAFF_PERMISSIONS,
  CUSTOMER_PERMISSIONS,
  DEFAULT_STAFF_PERMISSIONS,
  DEFAULT_CUSTOMER_PERMISSIONS,
  getStoredAccounts,
  saveStoredAccounts,
  makeAvatarText,
} from "../utils/accountsSync";

const ROLE_TABS = [
  { key: "all", label: "Tất cả tài khoản", icon: Users },
  { key: "admin", label: "Admin (Phân quyền)", icon: ShieldCheck },
  { key: "staff", label: "Tài khoản nhân viên", icon: UserCog },
  { key: "customer", label: "Tài khoản khách hàng", icon: UserCheck },
];

export default function PermissionsPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const [accounts, setAccounts] = useState(getStoredAccounts);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Modal tạo / sửa tài khoản
  const [accountModal, setAccountModal] = useState(null); // null | { mode: 'create' | 'edit', data: ... }
  const [formError, setFormError] = useState("");

  // Modal phân quyền chi tiết
  const [permModal, setPermModal] = useState(null); // null | account object

  // Thông báo nhanh
  const [toast, setToast] = useState("");

  useEffect(() => {
    const sync = () => setAccounts(getStoredAccounts());
    window.addEventListener("accounts_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("accounts_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const counts = useMemo(() => ({
    all: accounts.length,
    admin: accounts.filter((a) => a.role === "admin").length,
    staff: accounts.filter((a) => a.role === "staff").length,
    customer: accounts.filter((a) => a.role === "customer").length,
  }), [accounts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (activeTab !== "all" && acc.role !== activeTab) return false;
      if (filterStatus && acc.status !== filterStatus) return false;
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.username.toLowerCase().includes(q) ||
        (acc.email && acc.email.toLowerCase().includes(q)) ||
        (acc.phone && acc.phone.toLowerCase().includes(q))
      );
    });
  }, [accounts, activeTab, filterStatus, search]);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-md text-center space-y-3">
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Không có quyền truy cập</h2>
          <p className="text-sm text-gray-500">
            Chỉ tài khoản <span className="font-semibold text-blue-600">Admin</span> mới có quyền quản lý và phân quyền tài khoản nhân viên, khách hàng.
          </p>
        </div>
      </div>
    );
  }

  const openCreateModal = (defaultRole = activeTab === "all" ? "staff" : activeTab) => {
    setFormError("");
    setAccountModal({
      mode: "create",
      data: {
        name: "",
        username: "",
        password: "",
        email: "",
        phone: "",
        role: defaultRole,
        department: defaultRole === "admin" ? "Ban quản trị" : defaultRole === "staff" ? "Nhân viên cửa hàng" : "Thành viên",
        status: "active",
        permissions:
          defaultRole === "admin"
            ? STAFF_PERMISSIONS.map((p) => p.key)
            : defaultRole === "staff"
            ? [...DEFAULT_STAFF_PERMISSIONS]
            : [...DEFAULT_CUSTOMER_PERMISSIONS],
      },
    });
  };

  const openEditModal = (acc) => {
    setFormError("");
    setAccountModal({
      mode: "edit",
      data: {
        ...acc,
        password: "", // để trống nếu không đổi mật khẩu
      },
    });
  };

  const handleSaveAccount = (e) => {
    e.preventDefault();
    const d = accountModal.data;
    if (!d.name.trim() || !d.username.trim()) {
      setFormError("Vui lòng nhập đầy đủ họ tên và tên đăng nhập.");
      return;
    }
    if (accountModal.mode === "create" && !d.password.trim()) {
      setFormError("Vui lòng nhập mật khẩu cho tài khoản mới.");
      return;
    }

    const normalizedUsername = d.username.trim();
    const duplicate = accounts.find(
      (a) => a.username.toLowerCase() === normalizedUsername.toLowerCase() && a.id !== d.id
    );
    if (duplicate) {
      setFormError("Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.");
      return;
    }

    if (accountModal.mode === "create") {
      const nextId = accounts.reduce((max, a) => Math.max(max, Number(a.id) || 0), 0) + 1;
      const now = new Date();
      const createdAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const newAcc = {
        id: nextId,
        username: normalizedUsername,
        password: d.password.trim(),
        role: d.role,
        name: d.name.trim(),
        email: d.email.trim(),
        phone: d.phone.trim(),
        avatar: makeAvatarText(d.name, normalizedUsername),
        status: d.status || "active",
        department: d.department.trim() || ACCOUNT_ROLES[d.role]?.label,
        permissions:
          d.role === "admin"
            ? STAFF_PERMISSIONS.map((p) => p.key)
            : d.permissions || [],
        createdAt,
      };
      const updated = [newAcc, ...accounts];
      setAccounts(updated);
      saveStoredAccounts(updated);
      showToast(`Đã tạo tài khoản ${ACCOUNT_ROLES[d.role]?.label}: ${newAcc.name}`);
    } else {
      const updated = accounts.map((a) => {
        if (a.id !== d.id) return a;
        return {
          ...a,
          name: d.name.trim(),
          username: normalizedUsername,
          password: d.password.trim() ? d.password.trim() : a.password,
          email: d.email.trim(),
          phone: d.phone.trim(),
          role: d.role,
          department: d.department.trim(),
          avatar: makeAvatarText(d.name, normalizedUsername),
          permissions:
            d.role === "admin"
              ? STAFF_PERMISSIONS.map((p) => p.key)
              : d.permissions || [],
        };
      });
      setAccounts(updated);
      saveStoredAccounts(updated);
      showToast(`Đã cập nhật tài khoản ${d.name}`);
    }
    setAccountModal(null);
  };

  const handleToggleStatus = (acc) => {
    if (acc.id === currentUser?.id) return;
    const nextStatus = acc.status === "active" ? "locked" : "active";
    const updated = accounts.map((a) => (a.id === acc.id ? { ...a, status: nextStatus } : a));
    setAccounts(updated);
    saveStoredAccounts(updated);
    showToast(nextStatus === "locked" ? `Đã khóa tài khoản ${acc.name}` : `Đã mở khóa tài khoản ${acc.name}`);
  };

  const handleDeleteAccount = (acc) => {
    if (acc.id === currentUser?.id) return;
    if (!window.confirm(`Bạn có chắc muốn xóa tài khoản "${acc.name}" (@${acc.username})?`)) return;
    const updated = accounts.filter((a) => a.id !== acc.id);
    setAccounts(updated);
    saveStoredAccounts(updated);
    showToast(`Đã xóa tài khoản ${acc.name}`);
  };

  const handleRoleChangeInModal = (newRole, targetSetter, prevObj) => {
    let nextPerms = [];
    if (newRole === "admin") nextPerms = STAFF_PERMISSIONS.map((p) => p.key);
    else if (newRole === "staff") nextPerms = prevObj.role === "staff" ? prevObj.permissions : [...DEFAULT_STAFF_PERMISSIONS];
    else nextPerms = prevObj.role === "customer" ? prevObj.permissions : [...DEFAULT_CUSTOMER_PERMISSIONS];

    targetSetter({
      ...prevObj,
      role: newRole,
      permissions: nextPerms,
    });
  };

  const handleSavePermissions = () => {
    if (!permModal) return;
    const updated = accounts.map((a) => {
      if (a.id !== permModal.id) return a;
      return {
        ...a,
        role: permModal.role,
        permissions:
          permModal.role === "admin"
            ? STAFF_PERMISSIONS.map((p) => p.key)
            : permModal.permissions || [],
      };
    });
    setAccounts(updated);
    saveStoredAccounts(updated);
    showToast(`Đã lưu phân quyền cho ${permModal.name}`);
    setPermModal(null);
  };

  const togglePermKey = (key, currentPerms, setter, obj) => {
    const exists = currentPerms.includes(key);
    const next = exists ? currentPerms.filter((k) => k !== key) : [...currentPerms, key];
    setter({ ...obj, permissions: next });
  };

  const renderPermissionSummary = (acc) => {
    if (acc.role === "admin") {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
          <ShieldCheck className="w-3.5 h-3.5" />
          Toàn quyền hệ thống & Phân quyền
        </span>
      );
    }

    const catalog = acc.role === "staff" ? STAFF_PERMISSIONS : CUSTOMER_PERMISSIONS;
    const perms = Array.isArray(acc.permissions) ? acc.permissions : [];
    if (perms.length === 0) {
      return <span className="text-xs text-gray-400 italic">Chưa cấp quyền nào</span>;
    }

    const labels = perms
      .map((k) => catalog.find((c) => c.key === k)?.label)
      .filter(Boolean);

    return (
      <div className="flex flex-wrap gap-1">
        {labels.slice(0, 3).map((lbl) => (
          <span key={lbl} className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
            {lbl}
          </span>
        ))}
        {labels.length > 3 && (
          <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-600 font-medium">
            +{labels.length - 3} quyền khác
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              Phân quyền & Quản lý tài khoản
            </h1>
          </div>
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm tài khoản
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
        {/* 3 thẻ tổng quan theo 3 loại tài khoản */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("admin")}
            className={`text-left bg-white rounded-xl border p-4 shadow-sm transition cursor-pointer ${
              activeTab === "admin" ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-200 hover:border-blue-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">Admin (Người phân quyền)</span>
              <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-800 mt-2">{counts.admin}</div>
            <div className="text-xs text-gray-400 mt-0.5">Toàn quyền hệ thống & quản lý phân quyền</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("staff")}
            className={`text-left bg-white rounded-xl border p-4 shadow-sm transition cursor-pointer ${
              activeTab === "staff" ? "border-indigo-500 ring-2 ring-indigo-100" : "border-gray-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">Tài khoản nhân viên</span>
              <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <UserCog className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-800 mt-2">{counts.staff}</div>
            <div className="text-xs text-gray-400 mt-0.5">Phân quyền chi tiết theo từng nghiệp vụ</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("customer")}
            className={`text-left bg-white rounded-xl border p-4 shadow-sm transition cursor-pointer ${
              activeTab === "customer" ? "border-emerald-500 ring-2 ring-emerald-100" : "border-gray-200 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">Tài khoản khách hàng</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-800 mt-2">{counts.customer}</div>
            <div className="text-xs text-gray-400 mt-0.5">Tài khoản mua hàng & theo dõi đơn hàng</div>
          </button>
        </div>

        {/* Tabs + Bộ lọc */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4 space-y-4">
          <div className="flex items-center gap-2 flex-wrap border-b border-gray-100 pb-3">
            {ROLE_TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                      active ? "bg-white/20 text-white" : "bg-white text-gray-600"
                    }`}
                  >
                    {counts[key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-60">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo họ tên, tên đăng nhập, email, số điện thoại..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đã khóa</option>
            </select>
          </div>
        </div>

        {/* Bảng danh sách tài khoản */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">
              Danh sách tài khoản · <span className="text-blue-600">{filtered.length} tài khoản</span>
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3 w-12">STT</th>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3">Tài khoản</th>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3">Loại tài khoản</th>
                  <th className="text-left text-xs text-gray-500 font-semibold px-5 py-3">Quyền hạn</th>
                  <th className="text-center text-xs text-gray-500 font-semibold px-5 py-3">Trạng thái</th>
                  <th className="text-right text-xs text-gray-500 font-semibold px-5 py-3">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-14 text-gray-400">
                      <Users className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                      <div className="text-sm">Không tìm thấy tài khoản nào phù hợp</div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((acc, idx) => {
                    const roleInfo = ACCOUNT_ROLES[acc.role] || ACCOUNT_ROLES.customer;
                    const isSelf = acc.id === currentUser?.id;
                    return (
                      <tr key={acc.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5 text-xs text-gray-400">{idx + 1}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                                acc.role === "admin"
                                  ? "bg-blue-600"
                                  : acc.role === "staff"
                                  ? "bg-indigo-600"
                                  : "bg-emerald-600"
                              }`}
                            >
                              {acc.avatar || makeAvatarText(acc.name, acc.username)}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-800 flex items-center gap-1.5">
                                <span>{acc.name}</span>
                                {isSelf && (
                                  <span className="text-[11px] font-medium px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">
                                    Đang đăng nhập
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-400 mt-0.5">
                                @{acc.username}
                                {acc.phone ? ` · ${acc.phone}` : ""}
                                {acc.email ? ` · ${acc.email}` : ""}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${roleInfo.badgeClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${roleInfo.dotClass}`} />
                            {roleInfo.label}
                          </span>
                          {acc.department && (
                            <div className="text-xs text-gray-400 mt-1">{acc.department}</div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 max-w-xs">{renderPermissionSummary(acc)}</td>
                        <td className="px-5 py-3.5 text-center">
                          {acc.status === "active" ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                              Hoạt động
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                              Đã khóa
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPermModal({ ...acc, permissions: [...(acc.permissions || [])] })}
                              disabled={isSelf}
                              title={isSelf ? "Không thể tự thay đổi quyền của tài khoản đang đăng nhập" : "Phân quyền"}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                                isSelf
                                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                                  : "border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-100 cursor-pointer"
                              }`}
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              Phân quyền
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(acc)}
                              title="Chỉnh sửa thông tin"
                              className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(acc)}
                              disabled={isSelf}
                              title={acc.status === "active" ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                              className={`p-1.5 rounded-lg border transition ${
                                isSelf
                                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                                  : acc.status === "active"
                                  ? "border-amber-200 text-amber-600 hover:bg-amber-50 cursor-pointer"
                                  : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                              }`}
                            >
                              {acc.status === "active" ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAccount(acc)}
                              disabled={isSelf}
                              title="Xóa tài khoản"
                              className={`p-1.5 rounded-lg border transition ${
                                isSelf
                                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                                  : "border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Phân quyền chi tiết */}
      {permModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div>
                <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  Phân quyền tài khoản
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {permModal.name} (@{permModal.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPermModal(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Chọn loại tài khoản */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Loại tài khoản
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.values(ACCOUNT_ROLES).map((r) => {
                    const selected = permModal.role === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => handleRoleChangeInModal(r.key, setPermModal, permModal)}
                        className={`px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                          selected
                            ? "border-blue-500 bg-blue-50/70 ring-2 ring-blue-100"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="text-xs font-bold text-gray-800">{r.label}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5 leading-snug">{r.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Danh sách quyền theo loại */}
              {permModal.role === "admin" ? (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-800 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Tài khoản Admin có toàn quyền hệ thống
                  </div>
                  <p className="text-blue-700">
                    Admin được truy cập tất cả chức năng quản trị và có quyền phân quyền cho tài khoản nhân viên, khách hàng.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-gray-700">
                      {permModal.role === "staff"
                        ? "Quyền truy cập nghiệp vụ của nhân viên"
                        : "Quyền sử dụng của khách hàng"}
                    </label>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          const allKeys = (permModal.role === "staff" ? STAFF_PERMISSIONS : CUSTOMER_PERMISSIONS).map((p) => p.key);
                          setPermModal({ ...permModal, permissions: allKeys });
                        }}
                        className="text-blue-600 hover:underline cursor-pointer"
                      >
                        Chọn tất cả
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        type="button"
                        onClick={() => setPermModal({ ...permModal, permissions: [] })}
                        className="text-gray-500 hover:underline cursor-pointer"
                      >
                        Bỏ chọn
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(permModal.role === "staff" ? STAFF_PERMISSIONS : CUSTOMER_PERMISSIONS).map((perm) => {
                      const checked = (permModal.permissions || []).includes(perm.key);
                      return (
                        <label
                          key={perm.key}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition ${
                            checked
                              ? "bg-blue-50/70 border-blue-300 text-blue-900 font-medium"
                              : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              togglePermKey(perm.key, permModal.permissions || [], setPermModal, permModal)
                            }
                            className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                          <span>{perm.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPermModal(null)}
                className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Lưu phân quyền
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tạo / Sửa tài khoản */}
      {accountModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-base font-bold text-gray-800">
                {accountModal.mode === "create" ? "Thêm tài khoản mới" : "Chỉnh sửa tài khoản"}
              </h3>
              <button
                type="button"
                onClick={() => setAccountModal(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto text-sm">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Họ và tên *</label>
                  <input
                    type="text"
                    value={accountModal.data.name}
                    onChange={(e) =>
                      setAccountModal({ ...accountModal, data: { ...accountModal.data, name: e.target.value } })
                    }
                    placeholder="Ví dụ: Nguyễn Văn B"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Tên đăng nhập *</label>
                  <input
                    type="text"
                    value={accountModal.data.username}
                    onChange={(e) =>
                      setAccountModal({ ...accountModal, data: { ...accountModal.data, username: e.target.value } })
                    }
                    placeholder="Ví dụ: nhanvien3"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {accountModal.mode === "create" ? "Mật khẩu *" : "Mật khẩu mới (để trống nếu giữ nguyên)"}
                  </label>
                  <input
                    type="password"
                    value={accountModal.data.password}
                    onChange={(e) =>
                      setAccountModal({ ...accountModal, data: { ...accountModal.data, password: e.target.value } })
                    }
                    placeholder="Nhập mật khẩu"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Loại tài khoản</label>
                  <select
                    value={accountModal.data.role}
                    disabled={accountModal.data.id === currentUser?.id}
                    onChange={(e) =>
                      handleRoleChangeInModal(
                        e.target.value,
                        (nextData) => setAccountModal({ ...accountModal, data: nextData }),
                        accountModal.data
                      )
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:bg-gray-100"
                  >
                    <option value="admin">Admin (Người phân quyền)</option>
                    <option value="staff">Tài khoản nhân viên</option>
                    <option value="customer">Tài khoản khách hàng</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={accountModal.data.email}
                    onChange={(e) =>
                      setAccountModal({ ...accountModal, data: { ...accountModal.data, email: e.target.value } })
                    }
                    placeholder="email@ramstore.vn"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    value={accountModal.data.phone}
                    onChange={(e) =>
                      setAccountModal({ ...accountModal, data: { ...accountModal.data, phone: e.target.value } })
                    }
                    placeholder="0901234567"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Bộ phận / Nhóm</label>
                <input
                  type="text"
                  value={accountModal.data.department}
                  onChange={(e) =>
                    setAccountModal({ ...accountModal, data: { ...accountModal.data, department: e.target.value } })
                  }
                  placeholder="VD: Nhân viên bán hàng, Nhân viên kho, Thành viên VIP..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {accountModal.data.role === "staff" && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Quyền hạn của nhân viên
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {STAFF_PERMISSIONS.map((perm) => {
                      const checked = (accountModal.data.permissions || []).includes(perm.key);
                      return (
                        <label
                          key={perm.key}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer ${
                            checked ? "bg-blue-50 border-blue-300 text-blue-900" : "border-gray-200 text-gray-600"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              togglePermKey(
                                perm.key,
                                accountModal.data.permissions || [],
                                (nextData) => setAccountModal({ ...accountModal, data: nextData }),
                                accountModal.data
                              )
                            }
                            className="rounded text-blue-600 cursor-pointer"
                          />
                          <span>{perm.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAccountModal(null)}
                  className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  {accountModal.mode === "create" ? "Tạo tài khoản" : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
