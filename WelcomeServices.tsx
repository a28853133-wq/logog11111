import React from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  Award, 
  Share2, 
  BookOpen, 
  Contact, 
  Package, 
  Globe, 
  Layout, 
  Tv, 
  Video, 
  Printer, 
  ArrowLeft 
} from "lucide-react";

interface WelcomeServicesProps {
  onSelectService: (serviceKey: string) => void;
  onSkipToHome: () => void;
}

export interface ServiceItem {
  key: string;
  title: string;
  englishTitle: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  glowColor: string;
}

export default function WelcomeServices({ onSelectService, onSkipToHome }: WelcomeServicesProps) {
  const servicesList: ServiceItem[] = [
    {
      key: "logo-design",
      title: "تصميم شعار",
      englishTitle: "Logo Design",
      description: "شعار بسيط، مبتكر، وفريد يعلق بالأذهان ويعكس جوهر علامتك التجارية بدقة متناهية.",
      icon: <Sparkles className="w-8 h-8" />,
      color: "from-blue-500 to-indigo-600",
      glowColor: "rgba(59, 130, 246, 0.15)"
    },
    {
      key: "brand-identity",
      title: "تصميم الهوية البصرية الكاملة",
      englishTitle: "Full Brand Identity",
      description: "دليل هوية متكامل يشمل الألوان، الخطوط، المطبوعات، وقوالب السوشيال ميديا بأسلوب راقٍ.",
      icon: <Award className="w-8 h-8" />,
      color: "from-emerald-500 to-teal-600",
      glowColor: "rgba(16, 185, 129, 0.15)"
    },
    {
      key: "social-media",
      title: "تصميم بوستات السوشيال ميديا",
      englishTitle: "Social Media Posts",
      description: "تصاميم إبداعية لشبكات التواصل الاجتماعي تجذب العملاء وتزيد من التفاعل والانتشار لبراندك.",
      icon: <Share2 className="w-8 h-8" />,
      color: "from-pink-500 to-rose-600",
      glowColor: "rgba(236, 72, 153, 0.15)"
    },
    {
      key: "company-profile",
      title: "تصميم بروفايل الشركات",
      englishTitle: "Company Profile",
      description: "صياغة وتصميم بروفايل احترافي يروي قصة نجاح شركتك، رؤيتها، وخدماتها بأسلوب إقناعي فاخر.",
      icon: <BookOpen className="w-8 h-8" />,
      color: "from-purple-500 to-violet-600",
      glowColor: "rgba(139, 92, 246, 0.15)"
    },
    {
      key: "business-card",
      title: "تصميم بزنس كارد",
      englishTitle: "Business Card",
      description: "بطاقة عمل شخصية ذات طابع بصري فريد يترك انطباعاً أولياً مذهلاً لدى كبار الشخصيات والشركاء.",
      icon: <Contact className="w-8 h-8" />,
      color: "from-amber-500 to-orange-600",
      glowColor: "rgba(245, 158, 11, 0.15)"
    },
    {
      key: "packaging",
      title: "تصميم التغليف Packaging",
      englishTitle: "Packaging Design",
      description: "ابتكار وتصميم علب وأكياس المنتجات بطرق عصرية لتبدو ممتازة على الرفوف وتجذب المشتري.",
      icon: <Package className="w-8 h-8" />,
      color: "from-cyan-500 to-blue-600",
      glowColor: "rgba(6, 182, 212, 0.15)"
    },
    {
      key: "web-development",
      title: "تصميم وتطوير المواقع",
      englishTitle: "Web Design & Development",
      description: "برمجة وتصميم مواقع تعريفية ومتاجر إلكترونية حديثة سريعة ومتوافقة مع الهواتف بلمسة آبل.",
      icon: <Globe className="w-8 h-8" />,
      color: "from-blue-600 to-sky-500",
      glowColor: "rgba(37, 99, 235, 0.15)"
    },
    {
      key: "ui-ux",
      title: "تصميم واجهات التطبيقات (UI/UX)",
      englishTitle: "UI/UX App Design",
      description: "هندسة وتصميم واجهات وتجربة مستخدم لتطبيقات الموبايل والويب بتفاعل سلس وتفاصيل مريحة.",
      icon: <Layout className="w-8 h-8" />,
      color: "from-indigo-500 to-purple-600",
      glowColor: "rgba(99, 102, 241, 0.15)"
    },
    {
      key: "logo-animation",
      title: "موشن لوجو (Logo Animation)",
      englishTitle: "Logo Animation",
      description: "تحريك شعارك بأسلوب سينمائي ثلاثي الأبعاد أو مسطح مع مؤثرات صوتية لافتة لمقاطع الفيديو.",
      icon: <Tv className="w-8 h-8" />,
      color: "from-red-500 to-rose-600",
      glowColor: "rgba(239, 68, 68, 0.15)"
    },
    {
      key: "intro-outro",
      title: "فيديو Intro / Outro",
      englishTitle: "Intro/Outro Video",
      description: "تصميم مقدمات وخاتمات فيديو فخمة للقنوات، البرامج، والعروض التقديمية لعلامتك التجارية.",
      icon: <Video className="w-8 h-8" />,
      color: "from-fuchsia-500 to-pink-600",
      glowColor: "rgba(217, 70, 239, 0.15)"
    },
    {
      key: "print-materials",
      title: "تصميم المطبوعات",
      englishTitle: "Print Materials",
      description: "تصميم البروشورات، الفلايرات، المنيوهات، والرول أب، جاهزة تماماً للطباعة الفورية وبأعلى دقة.",
      icon: <Printer className="w-8 h-8" />,
      color: "from-emerald-400 to-green-600",
      glowColor: "rgba(52, 211, 153, 0.15)"
    }
  ];

  // Container variants for staggering animation
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <div id="welcome-services-page" className="relative min-h-screen bg-[#070b13] text-white flex flex-col justify-between overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Cinematic Lighting */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/5 blur-[130px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-blue-950/5 blur-[180px] pointer-events-none" />

      {/* Skip button / logo header */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between mb-8 z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/25">
            L
          </div>
          <span className="text-lg font-black bg-gradient-to-l from-white to-slate-300 bg-clip-text text-transparent">Logo Up</span>
        </div>
        <button
          onClick={onSkipToHome}
          className="px-4 py-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <span>تصفح الموقع الرئيسي</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main welcome message */}
      <div className="max-w-4xl mx-auto text-center mb-12 z-10 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold rounded-full mb-4"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>مرحباً بك في مستقبل البراندينج الذكي</span>
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.8 }}
          className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4"
        >
          مرحبًا بك في <span className="bg-gradient-to-l from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">Logo Up 👋</span>
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed"
        >
          اختر الخدمة التي ترغب في تنفيذها لنبدأ فوراً في صياغة هوية بصرية مذهلة تناسب فلسفة علامتك التجارية.
        </motion.p>
      </div>

      {/* Services Grid Container */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-7xl mx-auto w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 z-10 mb-12"
      >
        {servicesList.map((service) => (
          <motion.div
            key={service.key}
            variants={itemVariants}
            onClick={() => onSelectService(service.key)}
            whileHover={{ 
              y: -8, 
              scale: 1.02,
              boxShadow: `0 15px 30px -5px ${service.glowColor}`,
              borderColor: "rgba(255, 255, 255, 0.15)"
            }}
            whileTap={{ scale: 0.98 }}
            className="group relative rounded-3xl glass-premium p-6 border border-slate-900 bg-slate-950/20 hover:bg-[#0c1324]/40 transition-all duration-300 text-right cursor-pointer flex flex-col justify-between min-h-[190px] overflow-hidden"
          >
            {/* Hover card border glow light */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none rounded-3xl" />
            
            <div className="space-y-3 relative z-10">
              {/* Icon Container with glowing background */}
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-2xl bg-gradient-to-tr ${service.color} text-white shadow-lg`}>
                  {service.icon}
                </div>
                <span className="text-[10px] font-bold text-slate-600 font-mono tracking-widest uppercase group-hover:text-blue-400 transition-colors">
                  {service.englishTitle}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5 pt-2">
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  {service.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                  {service.description}
                </p>
              </div>
            </div>

            {/* Click CTA Indicator */}
            <div className="flex items-center justify-end text-[10px] font-bold text-blue-500/80 group-hover:text-blue-400 pt-3 border-t border-slate-900/40 mt-3 relative z-10 transition-colors">
              <span>تعبئة طلب الخدمة ←</span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Footer copyright */}
      <div className="max-w-7xl mx-auto w-full text-center text-[10px] text-slate-600 z-10 border-t border-slate-950 pt-6">
        <p>© {new Date().getFullYear()} Logo Up. منصة بناء الهويات التجارية الفاخرة.</p>
      </div>
    </div>
  );
}
