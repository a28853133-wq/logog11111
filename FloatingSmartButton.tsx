import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageCircle, 
  X, 
  Send, 
  PhoneCall, 
  Sparkles, 
  Compass, 
  Mail, 
  Facebook, 
  Instagram, 
  ChevronUp,
  ChevronDown,
  Loader2,
  CheckCircle,
  HelpCircle,
  Bell
} from "lucide-react";
import { SiteSettings } from "../types";

interface FloatingSmartButtonProps {
  settings?: SiteSettings;
  onNavigate: (page: string) => void;
}

interface ChatMessage {
  role: "user" | "model";
  text: string;
  time: string;
}

export default function FloatingSmartButton({ settings, onNavigate }: FloatingSmartButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [hasBadge, setHasBadge] = useState(true); // Small unread notification badge

  // AI Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { 
      role: "model", 
      text: "مرحباً بك في Logo Up! 👋 أنا مستشارك الإبداعي المدعوم بالذكاء الاصطناعي. كيف يمكنني مساعدتك في تصميم وتطوير هويتك البصرية الفاخرة اليوم؟", 
      time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) 
    }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Callback form states
  const [callbackName, setCallbackName] = useState("");
  const [callbackPhone, setCallbackPhone] = useState("");
  const [callbackTime, setCallbackTime] = useState("صباحاً (9:00 - 12:00)");
  const [callbackSuccess, setCallbackSuccess] = useState(false);
  const [callbackLoading, setCallbackLoading] = useState(false);

  // Scroll detection to hide/reveal FAB smoothly
  let lastScrollY = useRef(0);
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 200) {
        // Scrolling down, shrink/hide slightly to avoid obstruction
        setIsVisible(false);
      } else {
        // Scrolling up, show
        setIsVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll AI chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, showAiChat]);

  // Clean WhatsApp format
  const rawPhone = settings?.wizardWhatsappNumber || "201021748231";
  const cleanPhone = rawPhone.replace(/\D/g, "");
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent("السلام عليكم ورحمة الله وبركاته، أود الاستفسار عن باقات تصميم الهويات والخدمات الإبداعية في Logo Up.")}`;

  // AI Chat Submission
  const handleSendAiMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || aiLoading) return;

    const userMsg: ChatMessage = {
      role: "user",
      text: chatInput,
      time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
    };

    setChatHistory(prev => [...prev, userMsg]);
    setChatInput("");
    setAiLoading(true);

    try {
      // Map history to server format
      const formattedHistory = chatHistory.map(h => ({
        role: h.role === "user" ? "user" : "model",
        text: h.text
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          history: formattedHistory
        })
      });

      const data = await res.json();
      const modelMsg: ChatMessage = {
        role: "model",
        text: data.reply || "عذراً، لم أتمكن من صياغة الرد حالياً. يرجى المحاولة بعد قليل.",
        time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
      };
      setChatHistory(prev => [...prev, modelMsg]);
    } catch (err) {
      console.error("AI Chat error:", err);
      setChatHistory(prev => [...prev, {
        role: "model",
        text: "حدث خطأ أثناء الاتصال بالخادم الذكي. يرجى التحقق من اتصالك بالإنترنت والعودة.",
        time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
      }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Submit Callback Request
  const handleRequestCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackName.trim() || !callbackPhone.trim() || callbackLoading) return;

    setCallbackLoading(true);
    setTimeout(() => {
      setCallbackLoading(false);
      setCallbackSuccess(true);
      setCallbackName("");
      setCallbackPhone("");
    }, 1500);
  };

  return (
    <>
      {/* Smart action button and overlays container */}
      <div 
        id="floating-smart-button"
        className={`fixed bottom-6 left-6 z-50 flex flex-col items-start gap-4 transition-all duration-500 text-right select-none ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-40 translate-y-2 hover:opacity-100 hover:translate-y-0"
        }`}
      >
        
        {/* Expanded Floating Panels (AI Chat & Callback) */}
        <AnimatePresence>
          {showAiChat && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="w-[340px] sm:w-[380px] h-[500px] glass-premium rounded-3xl border border-slate-900 shadow-2xl flex flex-col overflow-hidden relative"
            >
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-blue-950/40 to-slate-950/40 border-b border-slate-900 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-600/15 border border-blue-500/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white">مستشار Logo Up الذكي</h3>
                    <span className="text-[9px] text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      نشط بالذكاء الاصطناعي
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAiChat(false)}
                  className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat History Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-right custom-scrollbar">
                {chatHistory.map((msg, index) => {
                  const isUser = msg.role === "user";
                  return (
                    <div 
                      key={index} 
                      className={`flex ${isUser ? "justify-start" : "justify-end"} items-end gap-2`}
                    >
                      {!isUser && (
                        <div className="w-6 h-6 rounded-lg bg-blue-600/10 border border-blue-500/10 flex items-center justify-center text-[10px] text-blue-400 font-bold font-mono shrink-0">
                          AI
                        </div>
                      )}
                      <div className="flex flex-col max-w-[80%]">
                        <div className={`p-3 rounded-2xl text-xs font-medium leading-relaxed ${
                          isUser 
                            ? "bg-blue-600 text-white rounded-br-none" 
                            : "bg-slate-950/80 border border-slate-900 text-slate-200 rounded-bl-none"
                        }`}>
                          {msg.text}
                        </div>
                        <span className="text-[8px] text-slate-500 mt-1 px-1">{msg.time}</span>
                      </div>
                    </div>
                  );
                })}
                {aiLoading && (
                  <div className="flex justify-end items-end gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-600/10 border border-blue-500/10 flex items-center justify-center text-[10px] text-blue-400 shrink-0">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <div className="p-3 bg-slate-950/80 border border-slate-900 text-slate-500 rounded-2xl rounded-bl-none text-xs flex items-center gap-2">
                      <span>جاري صياغة الاستشارة الذكية...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Footer Form */}
              <form onSubmit={handleSendAiMessage} className="p-3 bg-slate-950/60 border-t border-slate-900/60 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="اسألني عن ستايلات الشعارات، الهويات أو الأسعار..."
                  className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-2xl focus:border-blue-500 focus:outline-none text-white text-xs placeholder-slate-600 font-medium"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || aiLoading}
                  className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Send className="w-4 h-4 transform rotate-180" />
                </button>
              </form>
            </motion.div>
          )}

          {showCallbackForm && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="w-[320px] sm:w-[350px] p-5 glass-premium rounded-3xl border border-slate-900 shadow-2xl space-y-4 relative"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-black text-white">طلب حجز مكالمة استشارية</h3>
                </div>
                <button 
                  onClick={() => { setShowCallbackForm(false); setCallbackSuccess(false); }}
                  className="p-1 hover:bg-slate-900 text-slate-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {callbackSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                    <CheckCircle className="w-6 h-6 animate-bounce" />
                  </div>
                  <h4 className="text-xs font-bold text-white">تم استلام طلب المكالمة بنجاح!</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed px-2">سيقوم أحد مستشاري الهويات التجارية في Logo Up بالتواصل معك هاتفياً في الموعد المفضل الذي حددته.</p>
                  <button 
                    onClick={() => { setShowCallbackForm(false); setCallbackSuccess(false); }}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    حسناً، شكراً لك
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRequestCallbackSubmit} className="space-y-4">
                  <p className="text-[10px] text-slate-400 leading-relaxed">أدخل اسمك ورقم هاتفك، وسيقوم فريق المبيعات الفنية لدينا بالاتصال بك فوراً مجاناً للرد على كافة أسئلتك.</p>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 mb-1.5">الاسم الكريم</label>
                    <input
                      type="text"
                      required
                      value={callbackName}
                      onChange={(e) => setCallbackName(e.target.value)}
                      placeholder="مثال: أ. عبد الرحمن"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white text-[11px] placeholder-slate-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 mb-1.5">رقم الجوال مع رمز الدولة</label>
                    <input
                      type="tel"
                      required
                      value={callbackPhone}
                      onChange={(e) => setCallbackPhone(e.target.value)}
                      placeholder="مثال: +966 50 000 0000"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white text-[11px] placeholder-slate-600 text-left font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 mb-1.5">الوقت المفضل للاتصال</label>
                    <select
                      value={callbackTime}
                      onChange={(e) => setCallbackTime(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-slate-300 text-[11px]"
                    >
                      <option>صباحاً (9:00 - 12:00)</option>
                      <option>ظهراً (12:00 - 4:00)</option>
                      <option>مساءً (4:00 - 9:00)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={callbackLoading}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-bold transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    {callbackLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>جاري إرسال الطلب الفخم...</span>
                      </>
                    ) : (
                      <>
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>طلب حجز اتصالات مجاني</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Radial/Expandable Menu Options */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.9 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="p-3 bg-slate-950/80 backdrop-blur-xl border border-slate-900 rounded-3xl shadow-xl flex flex-col gap-1.5 min-w-[210px]"
            >
              <div className="px-2.5 py-1.5 border-b border-slate-900 mb-1">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">خيارات تواصل ذكية:</span>
              </div>

              {/* ⭐ View Services Page */}
              <button
                onClick={() => { onNavigate("welcome"); setIsOpen(false); }}
                className="w-full px-2.5 py-2 hover:bg-blue-600/10 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 cursor-pointer text-right"
              >
                <Compass className="w-4 h-4 text-blue-400" />
                <span>⭐ تصفح واختيار الخدمات</span>
              </button>

              {/* 🤖 AI Assistant */}
              <button
                onClick={() => { setShowAiChat(true); setShowCallbackForm(false); setIsOpen(false); setHasBadge(false); }}
                className="w-full px-2.5 py-2 hover:bg-blue-600/10 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 cursor-pointer text-right"
              >
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span>🤖 مساعد الذكاء الاصطناعي</span>
              </button>

              {/* 📞 Request Call Back */}
              <button
                onClick={() => { setShowCallbackForm(true); setShowAiChat(false); setIsOpen(false); }}
                className="w-full px-2.5 py-2 hover:bg-blue-600/10 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 cursor-pointer text-right"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <span>📞 طلب اتصال مجاني</span>
              </button>

              {/* 💚 WhatsApp */}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="w-full px-2.5 py-2 hover:bg-emerald-600/10 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 text-right cursor-pointer"
              >
                <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-[10px] shrink-0 font-sans">W</span>
                <span>واتساب مبيعات الهويات</span>
              </a>

              {/* 📘 Facebook */}
              {settings?.contactFacebook && (
                <a
                  href={settings.contactFacebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="w-full px-2.5 py-2 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <Facebook className="w-4 h-4 text-blue-500" />
                  <span>فيسبوك Logo Up</span>
                </a>
              )}

              {/* 📸 Instagram */}
              {settings?.contactInstagram && (
                <a
                  href={settings.contactInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="w-full px-2.5 py-2 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <Instagram className="w-4 h-4 text-pink-500" />
                  <span>إنستجرام Logo Up</span>
                </a>
              )}

              {/* 🎵 TikTok */}
              {settings?.contactTikTok && (
                <a
                  href={settings.contactTikTok}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="w-full px-2.5 py-2 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <span className="w-4 h-4 font-mono font-black text-white bg-slate-950 flex items-center justify-center rounded-lg text-[9px] border border-slate-800">TT</span>
                  <span>تيك توك Logo Up</span>
                </a>
              )}

              {/* 📧 Email */}
              {settings?.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  onClick={() => setIsOpen(false)}
                  className="w-full px-2.5 py-2 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>البريد الإلكتروني المباشر</span>
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Floating Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white flex items-center justify-center shadow-xl shadow-blue-500/10 cursor-pointer relative transition-all duration-300 hover:scale-110 active:scale-95 border border-blue-400/20"
        >
          {isOpen ? (
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
          )}

          {/* Glowing pulse aura effect */}
          <span className="absolute inset-0 rounded-full border border-blue-500/30 animate-ping pointer-events-none scale-105" />

          {/* Unread Message Badge Indicator */}
          {hasBadge && !isOpen && (
            <span className="absolute -top-1 -left-1 w-4 h-4 bg-emerald-500 border border-slate-950 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-md animate-pulse">
              1
            </span>
          )}
        </button>

      </div>
    </>
  );
}
