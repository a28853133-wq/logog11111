import { useState, useEffect } from "react";
import { User, SiteSettings } from "../types";
import { 
  Award, Menu, X, LogIn, LayoutDashboard, Settings, LogOut, 
  Briefcase, Bell, BellRing, Trash2, MessageSquare, FileCode, CheckCircle 
} from "lucide-react";

interface NavbarProps {
  currentUser: User | null;
  onNavigate: (page: string) => void;
  activePage: string;
  onLogout: () => void;
  settings?: SiteSettings | null;
  notifications?: any[];
  onNotificationClick?: (notif: any) => void;
  onClearNotifications?: () => void;
}

export default function Navbar({ 
  currentUser, onNavigate, activePage, onLogout, settings,
  notifications = [], onNotificationClick, onClearNotifications 
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Count unread notifications
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header
      id="main-nav-header"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? "bg-[#0b0f19]/80 backdrop-blur-xl border-b border-slate-800/80 py-3 shadow-lg" : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo Brand */}
          <div
            id="nav-brand-logo"
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => handleLinkClick("home")}
          >
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.siteNameAr || "Logo Up"}
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain rounded-xl group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md group-hover:scale-105 transition-transform duration-300">
                <Award className="w-6 h-6" />
              </div>
            )}
            <div>
              <span className="text-xl font-black bg-gradient-to-l from-white to-blue-400 bg-clip-text text-transparent">
                {settings?.siteNameAr || "Logo Up"}
              </span>
              <span className="block text-[8px] tracking-widest text-blue-400/80 font-bold -mt-1 uppercase">
                {settings?.siteName || "Logo Up"}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => handleLinkClick("home")}
              className={`text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                activePage === "home" ? "text-blue-400" : "text-slate-300 hover:text-white"
              }`}
            >
              الرئيسية
            </button>
            <button
              onClick={() => handleLinkClick("contact")}
              className={`text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                activePage === "contact" ? "text-blue-400" : "text-slate-300 hover:text-white"
              }`}
            >
              اتصل بنا
            </button>
          </nav>

          {/* Right Area: Buttons & Profile Dropdown */}
          <div className="hidden md:flex items-center gap-4">
            {currentUser ? (
              <div className="flex items-center gap-3">
                {/* Real-time Notification Bell Action */}
                <div className="relative">
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className={`p-2.5 rounded-xl border relative transition-all cursor-pointer active:scale-95 ${
                      unreadCount > 0 
                        ? "bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20" 
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                    title="الإشعارات"
                  >
                    {unreadCount > 0 ? (
                      <BellRing className="w-5 h-5 text-blue-400" />
                    ) : (
                      <Bell className="w-5 h-5" />
                    )}
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[9px] font-black text-white rounded-full flex items-center justify-center shadow-md">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Admin Indicator or Client Dashboard Shortcut */}
                {currentUser.role === "super_admin" ? (
                  <button
                    onClick={() => handleLinkClick("admin-dashboard")}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl hover:bg-amber-500/20 transition-all cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 animate-spin-slow" />
                    لوحة الإدارة
                  </button>
                ) : (
                  <button
                    onClick={() => handleLinkClick("client-dashboard")}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl hover:bg-emerald-500/20 transition-all cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    لوحتي
                  </button>
                )}

                {/* User Info Avatar */}
                <div
                  onClick={() => handleLinkClick(currentUser.role === "super_admin" ? "admin-dashboard" : "client-dashboard")}
                  className="flex items-center gap-2 cursor-pointer p-1 pr-3 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
                >
                  <span className="text-xs font-semibold text-slate-200">{currentUser.name}</span>
                  <div className="w-8 h-8 rounded-full border border-slate-800 bg-slate-950 flex items-center justify-center text-blue-400 font-bold text-xs shrink-0">
                    {currentUser.name.charAt(0)}
                  </div>
                </div>

                {/* LogOut Action */}
                <button
                  onClick={onLogout}
                  title="تسجيل الخروج"
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 rounded-xl transition-all cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleLinkClick("auth-login")}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-200 hover:text-white transition-all cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  دخول
                </button>
                <button
                  onClick={() => handleLinkClick("auth-register")}
                  className="px-5 py-2 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  حساب جديد
                </button>
              </div>
            )}

            {/* Premium CTA button for Project Wizard */}
            <button
              onClick={() => handleLinkClick("wizard")}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-md hover:from-blue-500 hover:to-indigo-500 hover:shadow-lg transition-all transform active:scale-95 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              ابدأ مشروعك
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            {currentUser && (
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className={`p-2 rounded-xl border relative transition-all cursor-pointer active:scale-95 ${
                  unreadCount > 0 
                    ? "bg-blue-500/10 border-blue-500/20 text-blue-400" 
                    : "bg-slate-900 border-slate-800 text-slate-400"
                }`}
              >
                {unreadCount > 0 ? (
                  <BellRing className="w-5 h-5 text-blue-400" />
                ) : (
                  <Bell className="w-5 h-5" />
                )}
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[9px] font-black text-white rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => handleLinkClick("wizard")}
              className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-[11px] rounded-xl shadow active:scale-95 transition-all cursor-pointer"
            >
              ابدأ مشروعك
            </button>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800/80 cursor-pointer active:scale-95 transition-all"
              aria-label="القائمة"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Notification Dropdown Card */}
      {notifDropdownOpen && currentUser && (
        <div 
          className="absolute left-4 md:left-24 top-20 w-[360px] max-w-[92vw] bg-[#0c1221]/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl p-4 text-right z-50 animate-in fade-in slide-in-from-top-3 duration-200"
          dir="rtl"
        >
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-white">الإشعارات الأخيرة</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[9px] font-extrabold bg-blue-500 text-white rounded-full">
                  {unreadCount} جديدة
                </span>
              )}
            </div>
            {notifications.length > 0 && (
              <button
                onClick={() => {
                  onClearNotifications?.();
                  setNotifDropdownOpen(false);
                }}
                className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-rose-400 transition-colors cursor-pointer font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح الكل</span>
              </button>
            )}
          </div>

          <div className="space-y-1.5 max-h-[300px] overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-500/40 mx-auto" />
                <p className="text-xs text-slate-400 font-bold">لا توجد إشعارات جديدة</p>
                <p className="text-[10px] text-slate-600">سيتم تنبيهك هنا بتحديثات مشروعاتك في الوقت الفعلي.</p>
              </div>
            ) : (
              notifications.map((notif: any) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    onNotificationClick?.(notif);
                    setNotifDropdownOpen(false);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex gap-3 text-right hover:bg-slate-800/50 ${
                    notif.read 
                      ? "bg-slate-900/40 border-slate-800/40 text-slate-300" 
                      : "bg-blue-600/5 border-blue-500/10 text-white hover:border-blue-500/20"
                  }`}
                >
                  <div className="pt-0.5 shrink-0">
                    {notif.text.includes("💬") ? (
                      <MessageSquare className="w-4 h-4 text-blue-400" />
                    ) : notif.text.includes("📁") || notif.text.includes("file") ? (
                      <FileCode className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Bell className="w-4 h-4 text-indigo-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1 overflow-hidden">
                    <p className="text-xs font-semibold leading-relaxed break-words">
                      {notif.text}
                    </p>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
                      <span>{new Date(notif.time).toLocaleTimeString("ar-EG", {hour: '2-digit', minute:'2-digit'})}</span>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer (Slide-out Sidebar) with Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          {/* Dark Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Body - sliding from left (RTL: right side) */}
          <div className="relative w-80 max-w-[85vw] h-full bg-[#0b0f19] border-r border-slate-900 shadow-2xl p-6 flex flex-col justify-between transition-transform duration-350 overflow-y-auto">
            <div className="space-y-6">
              {/* Header inside drawer */}
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-black text-white">{settings?.siteNameAr || "Logo Up"}</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 hover:bg-slate-900 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleLinkClick("home")}
                  className={`w-full py-3.5 px-4 text-right text-xs font-bold rounded-xl transition-all flex items-center gap-3 ${
                    activePage === "home" 
                      ? "bg-blue-600/10 border border-blue-500/15 text-white" 
                      : "text-slate-300 hover:bg-slate-900/60"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  الرئيسية
                </button>
                
                <button
                  onClick={() => handleLinkClick("contact")}
                  className={`w-full py-3.5 px-4 text-right text-xs font-bold rounded-xl transition-all flex items-center gap-3 ${
                    activePage === "contact" 
                      ? "bg-blue-600/10 border border-blue-500/15 text-white" 
                      : "text-slate-300 hover:bg-slate-900/60"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  اتصل بنا
                </button>
              </div>

              {/* User Profile Info / Login State */}
              <div className="border-t border-slate-900 pt-5">
                {currentUser ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-900 rounded-2xl">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 border border-blue-400/20 flex items-center justify-center text-white font-extrabold text-sm shrink-0">
                        {currentUser.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-black text-white truncate">{currentUser.name}</p>
                        <p className="text-[9px] text-slate-500 truncate font-mono mt-0.5">{currentUser.email}</p>
                      </div>
                    </div>

                    {currentUser.role === "super_admin" ? (
                      <button
                        onClick={() => handleLinkClick("admin-dashboard")}
                        className="w-full py-3.5 px-4 text-center text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl hover:bg-amber-500/20 transition-all cursor-pointer"
                      >
                        🎛️ لوحة الإدارة العامة
                      </button>
                    ) : (
                      <button
                        onClick={() => handleLinkClick("client-dashboard")}
                        className="w-full py-3.5 px-4 text-center text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl hover:bg-emerald-500/20 transition-all cursor-pointer"
                      >
                        📁 لوحة تحكم مشاريعي
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <p className="text-[10px] font-bold text-slate-500 px-1">سجل الدخول لإدارة طلباتك وسلة مشاريعك:</p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => handleLinkClick("auth-login")}
                        className="py-3 px-4 text-center text-xs font-bold text-slate-300 border border-slate-850 rounded-xl hover:bg-slate-900 transition-all active:scale-95 cursor-pointer"
                      >
                        تسجيل دخول
                      </button>
                      <button
                        onClick={() => handleLinkClick("auth-register")}
                        className="py-3 px-4 text-center text-xs font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-all active:scale-95 cursor-pointer shadow-lg shadow-blue-500/10"
                      >
                        حساب جديد
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Logout/Footer action inside drawer */}
            {currentUser && (
              <div className="border-t border-slate-900 pt-4">
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-3 px-4 text-center text-xs font-bold text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 rounded-xl transition-all cursor-pointer"
                >
                  تسجيل الخروج من الحساب
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
