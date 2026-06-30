import React, { useState } from "react";
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter, Send, CheckCircle2 } from "lucide-react";
import { SiteSettings } from "../types";

interface ContactProps {
  settings: SiteSettings;
  onNavigate: (page: string) => void;
}

export default function Contact({ settings, onNavigate }: ContactProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate support inquiry submission or direct to WhatsApp
    const whatsappText = `مرحباً، أنا ${name}. بريدي الإلكتروني: ${email}.\nالموضوع: ${subject}\nالرسالة: ${message}`;
    const encodedText = encodeURIComponent(whatsappText);
    const cleanPhone = (settings.contactPhone || "201021748231").replace(/[+\s]/g, "");
    
    setSubmitted(true);
    setTimeout(() => {
      // Open WhatsApp with the message details
      window.open(`https://wa.me/${cleanPhone}?text=${encodedText}`, "_blank");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setSubmitted(false);
    }, 1500);
  };

  return (
    <div id="contact-page" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 text-right">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-400 rounded-full">
          تواصل معنا المباشر
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white mt-4 mb-4 leading-tight">
          نحن هنا لتجسيد <span className="text-blue-400">رؤيتك الإبداعية</span>
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          لديك استفسار عن خدماتنا أو تريد مناقشة فكرة مشروعك؟ تواصل معنا مباشرة عبر القنوات الرسمية أو أرسل رسالتك الفورية وسنتواصل معك فوراً.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Contact Info Cards (Left/Right depending on direction - managed with grid) */}
        <div className="lg:col-span-5 space-y-6">
          <h2 className="text-xl font-bold text-white mb-6">قنوات الاتصال الرسمية</h2>
          
          {/* Phone Number card */}
          <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-900 hover:border-blue-500/20 transition-all duration-300 flex items-start gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-300 mb-1">الهاتف والواتساب</h3>
              <p className="text-xs text-slate-500 mb-2">متاح للرد والاستشارات على مدار الساعة</p>
              <a 
                href={`https://wa.me/${(settings.contactPhone || "+201021748231").replace(/[+\s]/g, "")}`}
                target="_blank" 
                rel="noopener noreferrer"
                className="text-base font-bold text-white hover:text-blue-400 transition-colors font-mono tracking-wide"
                dir="ltr"
              >
                {settings.contactPhone || "+201021748231"}
              </a>
            </div>
          </div>

          {/* Email card */}
          <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-900 hover:border-blue-500/20 transition-all duration-300 flex items-start gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-300 mb-1">البريد الإلكتروني</h3>
              <p className="text-xs text-slate-500 mb-2">للمراسلات الرسمية والشركات الكبرى</p>
              <a 
                href={`mailto:${settings.contactEmail || "info@logoup.com"}`}
                className="text-sm font-bold text-white hover:text-blue-400 transition-colors font-mono"
                dir="ltr"
              >
                {settings.contactEmail || "info@logoup.com"}
              </a>
            </div>
          </div>

          {/* Location card */}
          <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-900 hover:border-blue-500/20 transition-all duration-300 flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-300 mb-1">المقر الرئيسي</h3>
              <p className="text-xs text-slate-500 mb-2">تفضل بزيارتنا بعد تنسيق موعد مسبق</p>
              <span className="text-sm font-bold text-white">
                {settings.contactAddress || "القاهرة، جمهورية مصر العربية"}
              </span>
            </div>
          </div>

          {/* Social Links card */}
          <div className="p-6 rounded-2xl bg-[#0c101b]/60 border border-slate-900">
            <h3 className="text-sm font-bold text-slate-300 mb-4">تابعنا على شبكات التواصل</h3>
            <div className="flex gap-4">
              {settings.contactFacebook && (
                <a 
                  href={settings.contactFacebook} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-3 bg-slate-900 hover:bg-blue-600 hover:text-white text-slate-400 rounded-xl transition-all duration-300"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {settings.contactInstagram && (
                <a 
                  href={settings.contactInstagram} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-3 bg-slate-900 hover:bg-pink-600 hover:text-white text-slate-400 rounded-xl transition-all duration-300"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {settings.contactTwitter && (
                <a 
                  href={settings.contactTwitter} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-3 bg-slate-900 hover:bg-sky-500 hover:text-white text-slate-400 rounded-xl transition-all duration-300"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Instant Message Form */}
        <div className="lg:col-span-7 bg-[#0b0f19]/80 border border-slate-850 rounded-3xl p-8 sm:p-10 glow-blue">
          <h2 className="text-2xl font-extrabold text-white mb-2">أرسل رسالة فورية</h2>
          <p className="text-xs text-slate-400 mb-8">سيتواصل معك فريق الدعم والخبراء فوراً عبر البريد الإلكتروني أو الواتساب.</p>

          {submitted ? (
            <div className="py-16 text-center space-y-4">
              <div className="inline-flex p-4 bg-emerald-500/10 text-emerald-400 rounded-full mb-2">
                <CheckCircle2 className="w-12 h-12 animate-bounce" />
              </div>
              <h3 className="text-xl font-bold text-white">تم تجهيز رسالتك الفاخرة!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                جاري توجيهك مباشرة لمحادثة الواتساب الرسمية لإرسال البيانات مباشرة إلى مستشار التصميم الخاص بك...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">الاسم الكريم</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: أحمد محمد"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">البريد الإلكتروني</label>
                  <input
                    type="email"
                    required
                    placeholder="example@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono focus:outline-none focus:border-blue-500 transition-colors"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">موضوع الرسالة</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: استفسار حول تصميم هوية شركة تقنية"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">تفاصيل الاستفسار أو الفكرة</label>
                <textarea
                  rows={5}
                  required
                  placeholder="اكتب فكرتك أو استفسارك هنا بكل أريحية..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>أرسل وباشر المحادثة فورا</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
