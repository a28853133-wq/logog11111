import { Award, ShieldCheck, Sparkles, MessageSquare, Zap, ChevronDown, CheckCircle, ArrowLeft, Star, FileText, Send, Calendar, ArrowUpRight, HelpCircle } from "lucide-react";
import { PortfolioItem, BlogItem, SiteSettings } from "../types";
import { useState } from "react";

interface HomeProps {
  onNavigate: (page: string) => void;
  portfolio: PortfolioItem[];
  blogs: BlogItem[];
  settings: SiteSettings;
  onSelectBlog: (blog: BlogItem) => void;
  onSelectPortfolio: (item: PortfolioItem) => void;
}

export default function Home({ onNavigate, portfolio, blogs, settings, onSelectBlog, onSelectPortfolio }: HomeProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const services = [
    {
      title: "تصميم الهويات البصرية الكاملة",
      desc: "نصمم دليلاً متكاملاً لعلامتك التجارية يشمل الألوان، الخطوط، المطبوعات، وقوالب السوشيال ميديا بأسلوب آبل الراقي.",
      icon: <Award className="w-8 h-8 text-blue-400" />,
      tag: "الرائدة"
    },
    {
      title: "تصميم الشعارات الاحترافية",
      desc: "شعار ذكي، بسيط، وفريد يلتصق بالأذهان ويعبر عن رمزية نشاطك وفلسفة علامتك التجارية بدقة متناهية.",
      icon: <Sparkles className="w-8 h-8 text-purple-400" />,
      tag: "الأكثر طلباً"
    },
    {
      title: "تطوير استراتيجية البراند والـ Slogans",
      desc: "نصيغ رسالة وقيم علامتك التجارية مع ابتكار شعارات لفظية رنانة باللغتين العربية والإنجليزية.",
      icon: <Zap className="w-8 h-8 text-amber-400" />,
      tag: "بالذكاء الاصطناعي"
    }
  ];

  const features = [
    { title: "سرعة تنفيذ فائقة", desc: "خيارات تسليم مرنة تبدأ من 48 ساعة فقط للهويات المستعجلة." },
    { title: "إشراف نخبة من المصممين", desc: "نعمل بجد واحترافية لنقدم لك خيارات تصميم مبتكرة تليق بعلامتك." },
    { title: "دعم الذكاء الاصطناعي", desc: "نظام ذكي يقترح عليك الألوان، والـ Slogans، ويحلل قوة اسم مشروعك قبل البدء." },
    { title: "ملفات مصدرية كاملة", desc: "تستلم جميع الملفات بجودة لامتناهية بجميع الصيغ المطلوبة (AI, SVG, PDF, PNG)." }
  ];

  const stats = [
    { value: "+1,200", label: "شعار وهوية مصممة" },
    { value: "99.2%", label: "نسبة رضا العملاء" },
    { value: "+15", label: "دولة عربية وأجنبية" },
    { value: "24/7", label: "دعم ومتابعة مستمرة" }
  ];

  const faqs = [
    { q: "ما هي المدة المستغرقة لتصميم الشعار والهوية؟", a: "تستغرق المدة العادية من 5 إلى 7 أيام عمل، بينما تتوفر باقات للتسليم المستعجل خلال 48 ساعة أو 3 أيام فقط حسب رغبتك في نموذج تعبئة المشروع." },
    { q: "هل أحصل على ملفات مفتوحة ومصدرية للتصاميم؟", a: "نعم بالتأكيد! عند انتهاء المشروع وتسليمه، ستحصل على ملفات الهوية والشعار كاملة بالصيغ المصدرية المفتوحة (AI, PSD) بجانب الصيغ المتجهية والشفافة (SVG, PDF, PNG) الجاهزة للطباعة والاستخدام الرقمي." },
    { q: "ما هو دور الذكاء الاصطناعي في المنصة؟", a: "يساعدك الذكاء الاصطناعي في Logo Up على توليد مقترحات ألوان ذكية تليق بنشاطك، وتوليد شعارات لفظية (Slogans)، وتوجيه الأفكار الأولية لتسريع عجلة الإبداع وتسهيل تعبئة الطلب بدقة." },
    { q: "ماذا لو لم تعجبني المسودات الأولى المقترحة؟", a: "نحن نضمن رضاءك بنسبة 100%. ستحصل على جولات مراجعة وتعديل مفتوحة ومدرجة حسب باقة العمل، لمناقشة التفاصيل وتطوير الخيار المفضل لديك حتى نصل للنتيجة المثالية." }
  ];

  const testimonials = [
    {
      name: "عبدالرحمن بن خالد",
      role: "الرئيس التنفيذي | منصة مسار",
      text: "تجربة تصميم الهوية البصرية مع Logo Up فاقت التوقعات. النظام ذكي جداً، والمصممين متعاونون لأقصى درجة، والنتيجة النهائية حازت على إعجاب المستثمرين والعملاء منذ اليوم الأول للتدشين.",
      rating: 5,
      avatar: "https://picsum.photos/seed/user1/100/100"
    },
    {
      name: "ليلى الهاشمي",
      role: "المؤسس | عيادات سكين كير",
      text: "أعجبني جداً دمج الذكاء الاصطناعي في توليد السلوجان واقتراح الألوان المتناسقة. سهلت علينا صياغة ما نريد بدقة، وخدمة العملاء عبر الواتساب سريعة ومحترفة.",
      rating: 5,
      avatar: "https://picsum.photos/seed/user2/100/100"
    }
  ];

  return (
    <div id="home-landing-page" className="relative pt-24 pb-16">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <section id="hero" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-8 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>منصة الـ Branding العربية المتكاملة بالذكاء الاصطناعي</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto mb-6">
          اصنع هوية تجارية <span className="bg-gradient-to-l from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">لا تُنسى</span>
        </h1>
        
        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
          في <span className="text-white font-semibold">Logo Up</span>، ندمج ذكاء التكنولوجيا بلمسة خبراء التصميم الإبداعي لنمنح علامتك التجارية حضوراً بصرياً مبهراً ومحترفاً ينافس البراندات العالمية.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={() => onNavigate("wizard")}
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
          >
            ابدأ مشروعك الآن
          </button>
        </div>

        {/* Dashboard Preview / Showcase Frameless Banner */}
        <div className="relative max-w-5xl mx-auto rounded-3xl p-1.5 bg-gradient-to-tr from-slate-800/80 via-blue-500/30 to-indigo-500/40 shadow-2xl overflow-hidden group">
          <div className="absolute inset-0 bg-[#070b13]/80 rounded-3xl -z-10" />
          <img
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80"
            alt="Branding Showcase"
            className="w-full h-[300px] sm:h-[450px] object-cover rounded-[22px] opacity-90 group-hover:scale-102 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-4 sm:p-8 text-right">
            <span className="text-[10px] sm:text-xs font-bold text-blue-400 uppercase tracking-widest mb-1 sm:mb-2">هويات ملهمة</span>
            <h3 className="text-xl sm:text-3xl font-extrabold text-white leading-snug">إبداع بصري ينبض برؤيتك الاستراتيجية</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 sm:mt-2 max-w-xl line-clamp-3 sm:line-clamp-none">
              تصفح تصاميمنا الفاخرة التي مكنت مئات المشاريع والشركات الناشئة من السيطرة البصرية على أسواقهم.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Logo Up Section (لماذا Logo Up) */}
      <section id="why-us" className="bg-slate-950/40 border-y border-slate-900/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block mb-3">القيمة والتميز</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6 leading-tight">
                لماذا يعتمد مئات الرواد على منصة <span className="text-blue-400">Logo Up</span>؟
              </h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                لسنا مجرد موقع لتصميم لوجو مجهول المصدر. نحن نقدم استراتيجية Branding شاملة وحوكمة كاملة لهويتك لتنافس بقوة وتترك بصمة فريدة.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {features.map((feat, idx) => (
                  <div key={idx} className="flex gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-1" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-200 mb-1">{feat.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              {/* Premium Floating Elements Card */}
              <div className="relative bg-[#0d1322] border border-slate-800/80 rounded-3xl p-8 glow-blue max-w-lg mx-auto">
                <div className="absolute -top-4 -left-4 p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/20">
                  <ShieldCheck className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-lg font-bold text-white mb-4">آبل كواليتي & خدمات Enterprise</h4>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <p className="text-xs text-blue-400 font-bold mb-1">تحليل الهوية الذكي</p>
                    <p className="text-xs text-slate-300">يتم فحص مخرجات الهوية من حيث قابلية الأرشفة والـ SEO لسهولة وصول عملائك إليك.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <p className="text-xs text-purple-400 font-bold mb-1">لوحة متابعة تفاعلية</p>
                    <p className="text-xs text-slate-300">تتبع خطوات تصميم الهوية خطوة بخطوة بالتواريخ والمصمم المسؤول مع تحميل آمن للملفات.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Statistics Section (إحصائيات) */}
      <section id="statistics" className="bg-gradient-to-r from-blue-950/20 via-indigo-950/15 to-emerald-950/10 border-y border-slate-900/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {stats.map((stat, idx) => (
              <div key={idx} className="p-4">
                <p className="text-4xl sm:text-5xl font-black bg-gradient-to-l from-white via-blue-200 to-blue-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-slate-400 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (آراء العملاء) */}
      <section id="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">شركاء النجاح يتحدثون</h2>
          <p className="text-slate-400 leading-relaxed">ثقة عملائنا هي كنزنا الأكبر. هكذا يرى رواد الأعمال والمؤسسون هوياتهم الجديدة.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {testimonials.map((test, idx) => (
            <div key={idx} className="p-8 rounded-3xl glass-premium relative">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full border-2 border-blue-500/30 bg-slate-900 flex items-center justify-center text-blue-400 font-bold shrink-0">
                  {test.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{test.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{test.role}</p>
                </div>
                <div className="mr-auto flex gap-0.5">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                &ldquo;{test.text}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">الأسئلة الشائعة</h2>
          <p className="text-slate-400">كل ما تود معرفته عن خدمات تصميم الهوية البصرية والمتابعة في Logo Up.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-900 bg-[#0c101b]/60 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-right font-bold text-slate-200 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-blue-400 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 shrink-0 ${isOpen ? "rotate-180 text-blue-400" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-400 leading-relaxed border-t border-slate-900/60 bg-[#090d16]/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Call To Action Section */}
      <section id="cta" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="relative rounded-3xl glass-premium p-10 sm:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-950/30 via-transparent to-indigo-950/20 pointer-events-none" />
          <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

          <h2 className="text-2xl sm:text-4xl font-black text-white mb-4 leading-tight">
            هل أنت جاهز لتغيير ملامح هويتك التجارية؟
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
            أنشئ مشروعك الجديد الآن، واستمتع بتجربة إبداعية ذكية وفريدة مدعومة بأحدث تقنيات الذكاء الاصطناعي وبأفضل جودة تنفيذية.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate("wizard")}
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              ابدأ مشروعك الآن
            </button>
            <button
              onClick={() => onNavigate("contact")}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-bold rounded-xl border border-slate-800 transition-all cursor-pointer"
            >
              تحدث مع مستشار تصميم
            </button>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer id="footer" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 pt-12 border-t border-slate-900/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              {settings?.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteNameAr || "Logo Up"}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-contain rounded-xl"
                />
              ) : (
                <Award className="w-8 h-8 text-blue-500" />
              )}
              <span className="text-2xl font-black text-white">{settings?.siteNameAr || "Logo Up"}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              المنصة العربية المتكاملة لتصميم الشعارات وبناء الهويات البصرية والبراندينج بأحدث تقنيات الذكاء الاصطناعي والخبراء الإبداعيين.
            </p>
          </div>
          
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-4 font-sans">روابط سريعة</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => onNavigate("home")} className="hover:text-blue-400 transition-colors">الرئيسية</button></li>
              <li><button onClick={() => onNavigate("contact")} className="hover:text-blue-400 transition-colors">اتصل بنا</button></li>
              <li><button onClick={() => onNavigate("wizard")} className="hover:text-blue-400 transition-colors">ابدأ تصميم هوية جديدة</button></li>
              <li><button onClick={() => onNavigate("auth-login")} className="hover:text-blue-400 transition-colors">تسجيل الدخول</button></li>
              <li><button onClick={() => onNavigate("auth-register")} className="hover:text-blue-400 transition-colors">حساب جديد</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-4">الاتصال والدعم</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>الدعم الفني المباشر</li>
              <li>محادثة واتساب مدمجة</li>
              <li dir="ltr" className="text-right">البريد: {settings?.contactEmail || "info@logoup.com"}</li>
              <li dir="ltr" className="text-right">الهاتف: {settings?.contactPhone || "+201021748231"}</li>
              {settings?.contactAddress && <li>المقر: {settings.contactAddress}</li>}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900/40 py-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Logo Up. جميع الحقوق محفوظة.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-300 transition-colors">سياسة الخصوصية</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-300 transition-colors">شروط الاستخدام</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
