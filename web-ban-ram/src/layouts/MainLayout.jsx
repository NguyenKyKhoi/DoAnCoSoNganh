import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CustomerChatWidget from "../components/CustomerChatWidget";

export default function MainLayout({ cartCount, searchQuery, onSearchChange }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100 font-sans">
      <Header
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CustomerChatWidget />
    </div>
  );
}
