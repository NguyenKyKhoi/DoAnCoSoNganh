import { ShieldCheck, Truck, Headphones } from "lucide-react";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Features banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-slate-800 text-slate-300">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800/80">
            <ShieldCheck className="w-8 h-8 text-blue-400 shrink-0" />
            <div>
              <h4 className="font-semibold text-white">Chính Hãng 100%</h4>
              <p className="text-xs text-slate-400">Bảo hành 36 tháng 1 đổi 1</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800/80">
            <Truck className="w-8 h-8 text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-semibold text-white">Giao Hàng Siêu Tốc</h4>
              <p className="text-xs text-slate-400">Hỗ trợ ship COD toàn quốc</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800/80">
            <Headphones className="w-8 h-8 text-purple-400 shrink-0" />
            <div>
              <h4 className="font-semibold text-white">Tư Vấn Tận Tâm</h4>
              <p className="text-xs text-slate-400">Hỗ trợ chọn đúng chuẩn RAM</p>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-10">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-sm text-slate-400">
              Chuyên cung cấp bộ nhớ RAM PC, Laptop chính hãng Kingston, Corsair, G.Skill, Crucial giá tốt nhất.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Danh Mục</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-blue-400 transition cursor-pointer">RAM PC DDR4</span></li>
              <li><span className="hover:text-blue-400 transition cursor-pointer">RAM PC DDR5</span></li>
              <li><span className="hover:text-blue-400 transition cursor-pointer">RAM Laptop SODIMM</span></li>
              <li><span className="hover:text-blue-400 transition cursor-pointer">RAM Tản Nhiệt RGB</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Chính Sách</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-blue-400 transition cursor-pointer">Chính sách bảo hành</span></li>
              <li><span className="hover:text-blue-400 transition cursor-pointer">Quy định đổi trả</span></li>
              <li><span className="hover:text-blue-400 transition cursor-pointer">Phương thức thanh toán</span></li>
              <li><span className="hover:text-blue-400 transition cursor-pointer">Vận chuyển & Giao nhận</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Liên Hệ</h4>
            <p className="text-sm">Hotline: <strong className="text-white">1900 6868</strong></p>
            <p className="text-sm mt-1">Email: hotro@ramstore.vn</p>
            <p className="text-sm mt-1">Địa chỉ: Quận 1, TP. Hồ Chí Minh</p>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} RAMStore - Hệ thống phân phối bộ nhớ RAM chính hãng. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
