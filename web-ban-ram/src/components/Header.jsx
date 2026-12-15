import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Cpu, Search, LogOut, Settings, ChevronDown, User, Package, X, Gift, CheckCircle2, AlertCircle, Lock, Eye, EyeOff, Mail, KeyRound } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getDefaultAdminPath } from "../utils/accountsSync";
import LoginModal from "./LoginModal";
import BrandLogo from "./BrandLogo";
import { getCustomerProfile, saveCustomerProfile, getCustomerPoints } from "../utils/customerSync";

export default function Header({ cartCount = 0, searchQuery = "", onSearchChange }) {
  const { user, logout, changePassword, isAdmin, isStaff, canAccessAdmin, isLoggedIn } = useAuth();
  const roleLabel = isAdmin ? "Quản trị viên" : isStaff ? "Nhân viên" : "Khách hàng";
  const roleBadgeIcon = isAdmin ? "🛡️" : isStaff ? "🧑‍💼" : "👤";
  const avatarBgClass = isAdmin ? "bg-blue-600 text-white" : isStaff ? "bg-indigo-600 text-white" : "bg-emerald-600 text-white";
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogin, setShowLogin] = useState(false);
  const [loginMode, setLoginMode] = useState("login");
  const [loginHint, setLoginHint] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accName, setAccName] = useState("");
  const [accEmail, setAccEmail] = useState("");
  const [accPhone, setAccPhone] = useState("");
  const [accAddress, setAccAddress] = useState("");
  const [accSavedMsg, setAccSavedMsg] = useState(false);
  const [accTab, setAccTab] = useState("profile"); // "profile" | "password"
  const [pwdCurrent, setPwdCurrent] = useState("");
  const [pwdNew, setPwdNew] = useState("");
  const [pwdConfirm, setPwdConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");
  const [pwdEmail, setPwdEmail] = useState("");
  const [pwdOtpInput, setPwdOtpInput] = useState("");
  const [pwdSentOtp, setPwdSentOtp] = useState("");
  const [pwdOtpNotice, setPwdOtpNotice] = useState("");
  const [pwdCooldown, setPwdCooldown] = useState(0);
  const userMenuRef = useRef(null);

  useEffect(() => {
    if (pwdCooldown <= 0) return;
    const t = setTimeout(() => setPwdCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [pwdCooldown]);

  const openAccountModal = () => {
    setShowUserMenu(false);
    const saved = user ? getCustomerProfile(user.username) : null;
    setAccName(saved?.name || user?.name || "");
    setAccEmail(saved?.email || user?.email || "");
    setAccPhone(saved?.phone || user?.phone || "");
    setAccAddress(saved?.address || user?.address || "");
    setAccSavedMsg(false);
    setAccTab("profile");
    setPwdCurrent("");
    setPwdNew("");
    setPwdConfirm("");
    setPwdError("");
    setPwdSuccess("");
    setPwdEmail(saved?.email || user?.email || "");
    setPwdOtpInput("");
    setPwdSentOtp("");
    setPwdOtpNotice("");
    setPwdCooldown(0);
    setShowAccountModal(true);
  };

  const handleSendPasswordOtp = () => {
    setPwdError("");
    setPwdSuccess("");
    const cleanEmail = pwdEmail.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setPwdError("Vui lòng nhập địa chỉ email hợp lệ để nhận mã!");
      return;
    }
    const registeredEmail = String(user?.email || "").trim().toLowerCase();
    if (registeredEmail && cleanEmail.toLowerCase() !== registeredEmail) {
      setPwdError(`Email phải trùng với email đã đăng ký (${user.email})!`);
      return;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setPwdSentOtp(otp);
    setPwdCooldown(60);
    setPwdOtpNotice(`Đã gửi mã xác nhận về ${cleanEmail} (Mã OTP demo: ${otp})`);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwdError("");
    setPwdSuccess("");
    if (!pwdSentOtp) {
      setPwdError("Vui lòng nhập email và bấm \"Gửi mã\" để nhận mã xác nhận!");
      return;
    }
    if (pwdOtpInput.trim() !== pwdSentOtp) {
      setPwdError("Mã xác nhận OTP không đúng! Vui lòng kiểm tra lại.");
      return;
    }
    if (!pwdCurrent || !pwdNew || !pwdConfirm) {
      setPwdError("Vui lòng nhập đầy đủ các trường mật khẩu!");
      return;
    }
    if (pwdNew !== pwdConfirm) {
      setPwdError("Mật khẩu mới xác nhận không khớp!");
      return;
    }
    const res = changePassword({ currentPassword: pwdCurrent, newPassword: pwdNew });
    if (res.success) {
      setPwdSuccess(res.message);
      setPwdCurrent("");
      setPwdNew("");
      setPwdConfirm("");
      setPwdOtpInput("");
      setPwdSentOtp("");
      setPwdOtpNotice("");
    } else {
      setPwdError(res.message);
    }
  };

  const handleSaveAccount = (e) => {
    e.preventDefault();
    if (!user) return;
    if (accPhone.trim() && !/^(09|02)\d{9}$/.test(accPhone.trim())) {
      alert("Số điện thoại phải gồm đúng 11 chữ số và bắt đầu bằng 09 hoặc 02!");
      return;
    }
    saveCustomerProfile(user.username, {
      name: accName.trim() || user.name,
      email: accEmail.trim() || user.email,
      phone: accPhone.trim(),
      address: accAddress.trim(),
    });
    setAccSavedMsg(true);
    setTimeout(() => setAccSavedMsg(false), 2000);
  };

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    let timer;
    const handleRequireLogin = (e) => {
      const msg = e.detail?.message || "Vui lòng đăng nhập để tiếp tục!";
      setAuthNotice(msg);
      setLoginHint(msg);
      setLoginMode("login");
      setShowLogin(true);
      clearTimeout(timer);
      timer = setTimeout(() => setAuthNotice(""), 3500);
    };
    window.addEventListener("require_login", handleRequireLogin);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("require_login", handleRequireLogin);
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
            {/* Logo */}
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="hover:opacity-90 transition shrink-0"
            >
              <BrandLogo />
            </Link>

            {/* Search bar */}
            <div className="hidden md:flex flex-1 max-w-md relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange && onSearchChange(e.target.value);
                  if (location.pathname !== "/") navigate("/");
                }}
                placeholder="Tìm kiếm RAM Kingston, Corsair, DDR4, DDR5..."
                className="w-full bg-slate-800 text-slate-200 pl-10 pr-8 py-2 rounded-lg border border-slate-700 text-sm focus:outline-none focus:border-blue-500 transition placeholder:text-slate-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange && onSearchChange("")}
                  className="text-slate-400 hover:text-white absolute right-2.5 top-2.5 cursor-pointer"
                  title="Xóa tìm kiếm"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Nav */}
            <nav className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Link
                to="/"
                className="text-sm font-medium text-slate-300 hover:text-white transition hidden sm:block"
              >
                Trang Chủ
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                onClick={(e) => {
                  if (!isLoggedIn) {
                    e.preventDefault();
                    const msg = "Vui lòng đăng nhập để xem giỏ hàng!";
                    setAuthNotice(msg);
                    setLoginHint(msg);
                    setLoginMode("login");
                    setShowLogin(true);
                    setTimeout(() => setAuthNotice(""), 3500);
                  }
                }}
                className="flex items-center gap-1.5 sm:gap-2 bg-blue-600 hover:bg-blue-500 text-white px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition shadow-md shadow-blue-500/20"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Giỏ hàng</span>
                {cartCount > 0 && (
                  <span className="bg-red-500 text-white text-xs px-1.5 sm:px-2 py-0.5 rounded-full font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Auth area */}
              {isLoggedIn ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-sm transition cursor-pointer"
                  >
                    {/* Avatar */}
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${avatarBgClass}`}>
                      {user.avatar}
                    </span>
                    <span className="hidden sm:block max-w-24 truncate">{user.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                      {/* User info */}
                      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                        <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                          isAdmin
                            ? "bg-blue-100 text-blue-700"
                            : isStaff
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {roleBadgeIcon} {roleLabel}
                        </span>
                      </div>

                      {/* Admin / Staff link */}
                      {canAccessAdmin && (
                        <Link
                          to={getDefaultAdminPath(user)}
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-blue-600 hover:bg-blue-50 transition cursor-pointer border-b border-gray-100"
                        >
                          <Settings className="w-4 h-4" />
                          Vào trang quản trị
                        </Link>
                      )}

                      {/* Profile */}
                      <button
                        onClick={openAccountModal}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition cursor-pointer border-b border-gray-100"
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        Thông tin tài khoản
                      </button>

                      {/* Customer Orders */}
                      <Link
                        to="/orders"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition cursor-pointer border-b border-gray-100"
                      >
                        <Package className="w-4 h-4 text-gray-400" />
                        Thông tin đơn hàng
                      </Link>

                      {/* Logout */}
                      <button
                        onClick={() => {
                          logout();
                          setShowUserMenu(false);
                          navigate("/");
                        }}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setLoginHint("");
                      setLoginMode("login");
                      setShowLogin(true);
                    }}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span>Đăng nhập</span>
                  </button>
                  <button
                    onClick={() => {
                      setLoginHint("");
                      setLoginMode("register");
                      setShowLogin(true);
                    }}
                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer whitespace-nowrap"
                  >
                    <span>Đăng ký</span>
                  </button>
                </div>
              )}
            </nav>
          </div>

          {/* Search bar trên điện thoại (< md) */}
          <div className="md:hidden pb-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange && onSearchChange(e.target.value);
                  if (location.pathname !== "/") navigate("/");
                }}
                placeholder="Tìm kiếm RAM Kingston, Corsair, DDR4, DDR5..."
                className="w-full bg-slate-800 text-slate-200 pl-9 pr-8 py-2 rounded-lg border border-slate-700 text-sm focus:outline-none focus:border-blue-500 transition placeholder:text-slate-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange && onSearchChange("")}
                  className="text-slate-400 hover:text-white absolute right-2.5 top-2.5 cursor-pointer"
                  title="Xóa tìm kiếm"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Thông báo yêu cầu đăng nhập */}
      {authNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-2rem)] flex items-center gap-2 bg-amber-500 text-slate-950 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xl border border-amber-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{authNotice}</span>
        </div>
      )}

      {/* Login Modal */}
      {showLogin && (
        <LoginModal
          initialMode={loginMode}
          hint={loginHint}
          onClose={() => {
            setShowLogin(false);
            setLoginHint("");
          }}
          onSuccess={(loggedUser) => {
            setShowLogin(false);
            setLoginHint("");
            setAuthNotice("");
            if (loggedUser.role === "admin" || loggedUser.role === "staff") {
              navigate(getDefaultAdminPath(loggedUser));
            } else {
              navigate("/");
            }
          }}
        />
      )}

      {/* Modal Thông Tin Tài Khoản */}
      {showAccountModal && user && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 text-gray-800">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${avatarBgClass}`}>
                  {user.avatar}
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Thông Tin Tài Khoản</h3>
                  <p className="text-xs text-gray-500">
                    @{user.username} • {roleLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAccountModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAccTab("profile");
                    setPwdError("");
                    setPwdSuccess("");
                  }}
                  className={`py-2 rounded-lg transition cursor-pointer ${
                    accTab === "profile" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  Thông tin cá nhân
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccTab("password");
                    setAccSavedMsg(false);
                  }}
                  className={`py-2 rounded-lg transition cursor-pointer ${
                    accTab === "password" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  Đổi mật khẩu
                </button>
              </div>
            </div>

            {accTab === "profile" ? (
            <form onSubmit={handleSaveAccount} className="p-6 space-y-4 text-sm">
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-amber-800">
                  <Gift className="w-4 h-4 text-amber-600" /> Điểm tích lũy hiện có
                </span>
                <span className="font-bold text-amber-700 text-sm">
                  {getCustomerPoints(user.username)} điểm
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Họ và tên</label>
                  <input
                    type="text"
                    value={accName}
                    onChange={(e) => setAccName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Số điện thoại</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={accPhone}
                    onChange={(e) => setAccPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    placeholder="VD: 09xxxxxxxxx hoặc 02xxxxxxxxx"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={accEmail}
                    onChange={(e) => setAccEmail(e.target.value)}
                    placeholder="Nhập email..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Địa chỉ giao hàng mặc định</label>
                  <input
                    type="text"
                    value={accAddress}
                    onChange={(e) => setAccAddress(e.target.value)}
                    placeholder="Nhập địa chỉ..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {accSavedMsg && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Đã lưu thông tin tài khoản!
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAccountModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Lưu thông tin
                </button>
              </div>
            </form>
            ) : (
            <form onSubmit={handleChangePassword} autoComplete="off" className="p-6 space-y-4 text-sm">
              {pwdError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{pwdError}</span>
                </div>
              )}
              {pwdSuccess && (
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-3 py-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{pwdSuccess}</span>
                </div>
              )}
              {pwdOtpNotice && (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-lg px-3 py-2.5">
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{pwdOtpNotice}</span>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Email nhận mã xác nhận</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                      <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="email"
                        name="pwd_otp_email"
                        autoComplete="off"
                        value={pwdEmail}
                        onChange={(e) => { setPwdEmail(e.target.value); setPwdError(""); }}
                        placeholder="Nhập email của bạn"
                        className="flex-1 outline-none text-sm text-gray-800 bg-transparent min-w-0"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={pwdCooldown > 0}
                      onClick={handleSendPasswordOtp}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                        pwdCooldown > 0
                          ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                          : "bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 cursor-pointer"
                      }`}
                    >
                      {pwdCooldown > 0 ? `Gửi lại (${pwdCooldown}s)` : "Gửi mã"}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Mã xác nhận (OTP)</label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <KeyRound className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pwdOtpInput}
                      onChange={(e) => { setPwdOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6)); setPwdError(""); }}
                      placeholder="Nhập mã 6 số từ email"
                      className="flex-1 outline-none text-sm text-gray-800 bg-transparent tracking-widest font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Mật khẩu hiện tại</label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type={showPwd ? "text" : "password"}
                      name="pwd_current"
                      autoComplete="new-password"
                      value={pwdCurrent}
                      onChange={(e) => { setPwdCurrent(e.target.value); setPwdError(""); }}
                      placeholder="Nhập mật khẩu hiện tại"
                      className="flex-1 outline-none text-sm text-gray-800 bg-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Mật khẩu mới</label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type={showPwd ? "text" : "password"}
                      name="pwd_new"
                      autoComplete="new-password"
                      value={pwdNew}
                      onChange={(e) => { setPwdNew(e.target.value); setPwdError(""); }}
                      placeholder="Ít nhất 4 ký tự"
                      className="flex-1 outline-none text-sm text-gray-800 bg-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Xác nhận mật khẩu mới</label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type={showPwd ? "text" : "password"}
                      name="pwd_confirm"
                      autoComplete="new-password"
                      value={pwdConfirm}
                      onChange={(e) => { setPwdConfirm(e.target.value); setPwdError(""); }}
                      placeholder="Nhập lại mật khẩu mới"
                      className="flex-1 outline-none text-sm text-gray-800 bg-transparent"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAccountModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cập nhật mật khẩu
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
