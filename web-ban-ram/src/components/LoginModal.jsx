import { useState, useEffect } from "react";
import {
  X,
  Eye,
  EyeOff,
  Cpu,
  AlertCircle,
  CheckCircle2,
  User,
  Lock,
  Mail,
  Phone,
  KeyRound,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getStoredAccounts } from "../utils/accountsSync";

export default function LoginModal({ onClose, onSuccess, hint, initialMode = "login" }) {
  const { login, registerCustomer, resetPassword } = useAuth();
  const [mode, setMode] = useState(initialMode); // "login" | "register" | "forgot"
  const [form, setForm] = useState({
    name: "",
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
    phone: "",
    identifier: "",
    forgotEmail: "",
    forgotOtp: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [forgotSentOtp, setForgotSentOtp] = useState("");
  const [forgotOtpNotice, setForgotOtpNotice] = useState("");
  const [forgotCooldown, setForgotCooldown] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (forgotCooldown <= 0) return;
    const t = setTimeout(() => setForgotCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [forgotCooldown]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
    setForgotOtpNotice("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password.trim()) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!");
      return;
    }
    setLoading(true);
    setError("");
    setSuccessMsg("");

    await new Promise((r) => setTimeout(r, 300));

    const result = login(form.username.trim(), form.password);
    setLoading(false);

    if (result.success) {
      onSuccess?.(result.user);
      onClose();
    } else {
      setError(result.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.username.trim() || !form.password.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu!");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");
    await new Promise((r) => setTimeout(r, 300));

    const result = registerCustomer({
      name: form.name,
      username: form.username,
      password: form.password,
      email: form.email,
      phone: form.phone,
    });
    setLoading(false);

    if (result.success) {
      onSuccess?.(result.user);
      onClose();
    } else {
      setError(result.message);
    }
  };

  const handleSendForgotOtp = () => {
    setError("");
    setSuccessMsg("");
    const cleanId = form.identifier.trim().toLowerCase();
    const cleanEmail = form.forgotEmail.trim();
    if (!cleanId) {
      setError("Vui lòng nhập tên đăng nhập hoặc số điện thoại trước!");
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Vui lòng nhập địa chỉ email hợp lệ để nhận mã!");
      return;
    }

    const accounts = getStoredAccounts();
    const found = accounts.find(
      (acc) =>
        acc.username.toLowerCase() === cleanId ||
        String(acc.email || "").toLowerCase() === cleanId ||
        String(acc.phone || "").trim() === form.identifier.trim()
    );
    if (!found) {
      setError("Không tìm thấy tài khoản phù hợp trong hệ thống!");
      return;
    }
    if (found.status === "locked") {
      setError("Tài khoản này đang bị khóa. Vui lòng liên hệ Admin!");
      return;
    }
    if (found.email && found.email.toLowerCase() !== cleanEmail.toLowerCase()) {
      setError(`Email không khớp với email đã đăng ký của tài khoản (${found.email})!`);
      return;
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setForgotSentOtp(otp);
    setForgotCooldown(60);
    setForgotOtpNotice(`Đã gửi mã xác nhận về ${cleanEmail} (Mã OTP demo: ${otp})`);
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!form.identifier.trim() || !form.forgotEmail.trim() || !form.newPassword.trim()) {
      setError("Vui lòng nhập đầy đủ tài khoản, email và mật khẩu mới!");
      return;
    }
    if (!forgotSentOtp) {
      setError("Vui lòng bấm \"Gửi mã\" để nhận mã xác nhận qua email!");
      return;
    }
    if (form.forgotOtp.trim() !== forgotSentOtp) {
      setError("Mã xác nhận OTP không đúng! Vui lòng kiểm tra lại.");
      return;
    }
    if (form.newPassword !== form.confirmNewPassword) {
      setError("Mật khẩu mới xác nhận không khớp!");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");
    await new Promise((r) => setTimeout(r, 300));

    const result = resetPassword({
      identifier: form.identifier,
      newPassword: form.newPassword,
    });
    setLoading(false);

    if (result.success) {
      setForm((prev) => ({
        ...prev,
        username: result.username,
        password: "",
        forgotEmail: "",
        forgotOtp: "",
        newPassword: "",
        confirmNewPassword: "",
      }));
      setForgotSentOtp("");
      setForgotOtpNotice("");
      setForgotCooldown(0);
      setMode("login");
      setSuccessMsg(`${result.message} Vui lòng đăng nhập lại.`);
    } else {
      setError(result.message);
    }
  };

  const headerSubtitle =
    mode === "register"
      ? "Tạo tài khoản khách hàng để tích điểm & theo dõi đơn hàng"
      : mode === "forgot"
      ? "Khôi phục tài khoản & tạo mật khẩu mới"
      : hint || "Đăng nhập để tiếp tục mua hàng";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-br from-slate-900 to-blue-900 px-6 py-7 text-center relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-white/60 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center justify-center gap-2 mb-1">
            <Cpu className="w-7 h-7 text-blue-400" />
            <span className="text-xl font-bold text-blue-400">
              RAM<span className="text-white">Store</span>
            </span>
          </div>
          <p className="text-slate-300 text-xs mt-1">{headerSubtitle}</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Tab chuyển đổi Đăng nhập / Đăng ký */}
          {mode !== "forgot" && (
            <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  mode === "register"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Đăng ký
              </button>
            </div>
          )}

          {/* Success */}
          {successMsg && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-3 py-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Tên đăng nhập
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <User className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Nhập tên đăng nhập"
                    value={form.username}
                    onChange={(e) => {
                      setForm({ ...form, username: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-gray-600">
                    Mật khẩu
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    Quên tài khoản / mật khẩu?
                  </button>
                </div>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Nhập mật khẩu"
                    value={form.password}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className={`py-2.5 rounded-xl text-sm font-semibold text-white transition ${
                    loading
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md shadow-blue-500/30"
                  }`}
                >
                  {loading ? "Đang xử lý..." : "Đăng nhập"}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="py-2.5 rounded-xl text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition cursor-pointer"
                >
                  Đăng ký
                </button>
              </div>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={handleRegister} autoComplete="off" className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <User className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="VD: Nguyễn Văn B"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Tên đăng nhập <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <User className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="VD: nguyenvanb"
                    value={form.username}
                    onChange={(e) => {
                      setForm({ ...form, username: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Số điện thoại
                  </label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                    <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="text"
                      placeholder="09xxxxxxxx"
                      value={form.phone}
                      onChange={(e) => {
                        setForm({ ...form, phone: e.target.value });
                        setError("");
                      }}
                      className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent min-w-0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Email
                  </label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                    <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="email"
                      name="reg_email"
                      autoComplete="off"
                      placeholder="email@gmail.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        setError("");
                      }}
                      className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent min-w-0"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Mật khẩu <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                    <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type={showPass ? "text" : "password"}
                      name="reg_password"
                      autoComplete="new-password"
                      placeholder="Ít nhất 4 ký tự"
                      value={form.password}
                      onChange={(e) => {
                        setForm({ ...form, password: e.target.value });
                        setError("");
                      }}
                      className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent min-w-0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Xác nhận mật khẩu <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                    <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type={showPass ? "text" : "password"}
                      name="reg_confirm_password"
                      autoComplete="new-password"
                      placeholder="Nhập lại mật khẩu"
                      value={form.confirmPassword}
                      onChange={(e) => {
                        setForm({ ...form, confirmPassword: e.target.value });
                        setError("");
                      }}
                      className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold text-white transition ${
                  loading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md shadow-blue-500/30"
                }`}
              >
                {loading ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgot} autoComplete="off" className="space-y-3.5">
              {forgotOtpNotice && (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-lg px-3 py-2.5">
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{forgotOtpNotice}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Tên đăng nhập hoặc Số điện thoại <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <User className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    name="forgot_identifier"
                    autoComplete="off"
                    placeholder="VD: khachhang hoặc 0912345678"
                    value={form.identifier}
                    onChange={(e) => {
                      setForm({ ...form, identifier: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Email nhận mã xác nhận <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                    <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="email"
                      name="forgot_email"
                      autoComplete="off"
                      placeholder="Nhập email đã đăng ký"
                      value={form.forgotEmail}
                      onChange={(e) => {
                        setForm({ ...form, forgotEmail: e.target.value });
                        setError("");
                      }}
                      className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent min-w-0"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={forgotCooldown > 0}
                    onClick={handleSendForgotOtp}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      forgotCooldown > 0
                        ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                        : "bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 cursor-pointer"
                    }`}
                  >
                    {forgotCooldown > 0 ? `Gửi lại (${forgotCooldown}s)` : "Gửi mã"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Mã xác nhận (OTP) <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <KeyRound className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    name="forgot_otp"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Nhập mã 6 số từ email"
                    value={form.forgotOtp}
                    onChange={(e) => {
                      setForm({ ...form, forgotOtp: e.target.value.replace(/\D/g, "").slice(0, 6) });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent tracking-widest font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Mật khẩu mới <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type={showPass ? "text" : "password"}
                    name="forgot_new_password"
                    autoComplete="new-password"
                    placeholder="Nhập mật khẩu mới (ít nhất 4 ký tự)"
                    value={form.newPassword}
                    onChange={(e) => {
                      setForm({ ...form, newPassword: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Xác nhận mật khẩu mới <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                  <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type={showPass ? "text" : "password"}
                    name="forgot_confirm_password"
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu mới"
                    value={form.confirmNewPassword}
                    onChange={(e) => {
                      setForm({ ...form, confirmNewPassword: e.target.value });
                      setError("");
                    }}
                    className="flex-1 outline-none text-sm text-gray-800 placeholder:text-gray-400 bg-transparent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold text-white transition ${
                  loading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md shadow-blue-500/30"
                }`}
              >
                {loading ? "Đang cập nhật..." : "Tạo mật khẩu mới"}
              </button>

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full py-2 rounded-lg text-xs font-medium text-gray-600 hover:text-blue-600 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Quay lại đăng nhập
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
