import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getStoredAccounts,
  saveStoredAccounts,
  makeAvatarText,
  DEFAULT_CUSTOMER_PERMISSIONS,
} from "../utils/accountsSync";

const AuthContext = createContext(null);
const SESSION_USER_KEY = "ramstore_session_user";

function loadSessionUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const accounts = getStoredAccounts();
    const latest = accounts.find((acc) => acc.id === parsed.id || acc.username === parsed.username);
    if (!latest || latest.status === "locked") return null;
    const { password: _, ...safeUser } = latest;
    return safeUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSessionUser); // null = chưa đăng nhập

  // Lưu/xóa phiên đăng nhập vào sessionStorage khi user thay đổi
  useEffect(() => {
    try {
      if (user) sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
      else sessionStorage.removeItem(SESSION_USER_KEY);
    } catch {}
  }, [user]);

  // Đồng bộ thông tin & quyền của user hiện tại khi Admin cập nhật phân quyền
  useEffect(() => {
    const syncCurrentUser = () => {
      setUser((prev) => {
        if (!prev) return null;
        const accounts = getStoredAccounts();
        const latest = accounts.find((acc) => acc.id === prev.id || acc.username === prev.username);
        if (!latest || latest.status === "locked") {
          return null;
        }
        const { password: _, ...safeUser } = latest;
        return safeUser;
      });
    };

    window.addEventListener("accounts_updated", syncCurrentUser);
    window.addEventListener("storage", syncCurrentUser);
    return () => {
      window.removeEventListener("accounts_updated", syncCurrentUser);
      window.removeEventListener("storage", syncCurrentUser);
    };
  }, []);

  const login = (username, password) => {
    const accounts = getStoredAccounts();
    const found = accounts.find(
      (acc) => acc.username === username && acc.password === password
    );
    if (!found) {
      return { success: false, message: "Tên đăng nhập hoặc mật khẩu không đúng!" };
    }
    if (found.status === "locked") {
      return { success: false, message: "Tài khoản này đã bị khóa. Vui lòng liên hệ Admin!" };
    }
    const { password: _, ...safeUser } = found;
    setUser(safeUser);
    return { success: true, user: safeUser };
  };

  const logout = () => {
    setUser(null);
    window.dispatchEvent(new Event("user_logged_out"));
  };

  const registerCustomer = ({ name, username, password, email = "", phone = "" }) => {
    const cleanName = String(name || "").trim();
    const cleanUsername = String(username || "").trim();
    const cleanEmail = String(email || "").trim();
    const cleanPhone = String(phone || "").trim();

    if (!cleanName || !cleanUsername || !password) {
      return { success: false, message: "Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu!" };
    }
    if (password.length < 4) {
      return { success: false, message: "Mật khẩu phải có ít nhất 4 ký tự!" };
    }

    const accounts = getStoredAccounts();
    const existsUsername = accounts.some(
      (acc) => acc.username.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (existsUsername) {
      return { success: false, message: "Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác!" };
    }
    if (
      cleanEmail &&
      accounts.some((acc) => String(acc.email || "").toLowerCase() === cleanEmail.toLowerCase())
    ) {
      return { success: false, message: "Email này đã được sử dụng cho tài khoản khác!" };
    }

    const newAccount = {
      id: Date.now(),
      username: cleanUsername,
      password,
      role: "customer",
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      avatar: makeAvatarText(cleanName, cleanUsername),
      status: "active",
      department: "Thành viên",
      permissions: DEFAULT_CUSTOMER_PERMISSIONS,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    saveStoredAccounts([...accounts, newAccount]);
    const { password: _, ...safeUser } = newAccount;
    setUser(safeUser);
    return { success: true, user: safeUser };
  };

  const resetPassword = ({ identifier, newPassword }) => {
    const cleanId = String(identifier || "").trim().toLowerCase();
    if (!cleanId || !newPassword) {
      return { success: false, message: "Vui lòng nhập thông tin tài khoản và mật khẩu mới!" };
    }
    if (newPassword.length < 4) {
      return { success: false, message: "Mật khẩu mới phải có ít nhất 4 ký tự!" };
    }

    const accounts = getStoredAccounts();
    const found = accounts.find(
      (acc) =>
        acc.username.toLowerCase() === cleanId ||
        String(acc.email || "").toLowerCase() === cleanId ||
        String(acc.phone || "").trim() === String(identifier || "").trim()
    );
    if (!found) {
      return { success: false, message: "Không tìm thấy tài khoản khớp với tên đăng nhập, email hoặc SĐT!" };
    }
    if (found.status === "locked") {
      return { success: false, message: "Tài khoản này đã bị khóa. Vui lòng liên hệ Admin!" };
    }

    const updated = accounts.map((acc) =>
      acc.id === found.id ? { ...acc, password: newPassword } : acc
    );
    saveStoredAccounts(updated);
    return {
      success: true,
      username: found.username,
      message: `Đã cập nhật mật khẩu mới cho tài khoản "${found.username}".`,
    };
  };

  const changePassword = ({ currentPassword, newPassword }) => {
    if (!user) {
      return { success: false, message: "Vui lòng đăng nhập để đổi mật khẩu!" };
    }
    if (!currentPassword || !newPassword) {
      return { success: false, message: "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới!" };
    }
    if (newPassword.length < 4) {
      return { success: false, message: "Mật khẩu mới phải có ít nhất 4 ký tự!" };
    }

    const accounts = getStoredAccounts();
    const found = accounts.find((acc) => acc.id === user.id || acc.username === user.username);
    if (!found) {
      return { success: false, message: "Không tìm thấy thông tin tài khoản!" };
    }
    if (found.password !== currentPassword) {
      return { success: false, message: "Mật khẩu hiện tại không đúng!" };
    }

    const updated = accounts.map((acc) =>
      acc.id === found.id ? { ...acc, password: newPassword } : acc
    );
    saveStoredAccounts(updated);
    return { success: true, message: "Đổi mật khẩu thành công!" };
  };

  const isAdmin = user?.role === "admin";
  const isStaff = user?.role === "staff";
  const canAccessAdmin = isAdmin || isStaff;
  const isLoggedIn = !!user;

  const hasPermission = useCallback(
    (permKey) => {
      if (!user) return false;
      if (user.role === "admin") return true;
      if (user.role === "staff") {
        if (permKey === "permissions" || permKey === "overview") return false;
        return Array.isArray(user.permissions) && user.permissions.includes(permKey);
      }
      return false;
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        registerCustomer,
        resetPassword,
        changePassword,
        isAdmin,
        isStaff,
        canAccessAdmin,
        hasPermission,
        isLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
