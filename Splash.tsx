import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Award } from "lucide-react";
import { SiteSettings } from "../types";

interface SplashProps {
  onComplete: () => void;
  settings?: SiteSettings | null;
}

export default function Splash({ onComplete, settings }: SplashProps) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("جاري جلب الخطوط والأصول الفاخرة...");

  useEffect(() => {
    // Progress interval
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 20);

    // Dynamic status text simulation
    const timer1 = setTimeout(() => setStatusText("جاري تهيئة خوارزميات الذكاء الاصطناعي..."), 600);
    const timer2 = setTimeout(() => setStatusText("تحميل باليتات الألوان والهويات المعيارية..."), 1200);
    const timer3 = setTimeout(() => setStatusText("إعداد لوحة التحكم الفاخرة Apple Style..."), 1800);

    return () => {
      clearInterval(interval);
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        id="splash-screen"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070b13] overflow-hidden"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        {/* Cinematic Backdrop Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] rounded-full bg-emerald-600/5 blur-[100px] pointer-events-none" />

        <div className="relative flex flex-col items-center max-w-md w-full px-6 text-center">
          {/* Logo Animation */}
          <motion.div
            id="splash-logo-container"
            className="relative mb-8 p-6 rounded-3xl glass-premium glow-blue"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.05, 1], opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          >
            <div className="absolute -top-3 -right-3 p-2 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl text-white shadow-lg shadow-blue-500/30">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            
            <div className="flex items-center gap-3">
              {settings?.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteNameAr || "Logo Up"}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain rounded-2xl animate-pulse"
                />
              ) : (
                <Award className="w-12 h-12 text-blue-400" />
              )}
              <div className="text-right">
                <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-l from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
                  {settings?.siteNameAr || "Logo Up"}
                </h1>
                <p className="text-xs text-blue-400/80 font-medium tracking-widest mt-0.5 uppercase">
                  {settings?.siteName || "Logo Up"}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            id="splash-tagline"
            className="text-lg font-medium text-slate-300 mb-8"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            مستقبل الهويات التجارية الراقية بالذكاء الاصطناعي
          </motion.p>

          {/* Progress Bar Container */}
          <div className="w-full bg-slate-900/80 border border-slate-800/80 p-1.5 rounded-full mb-4">
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden relative">
              <motion.div
                id="splash-progress-bar"
                className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 rounded-full"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear" }}
              />
            </div>
          </div>

          {/* Progress Percent and Status */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-mono text-blue-400 font-semibold">
              {progress}%
            </span>
            <motion.p
              id="splash-status-text"
              className="text-xs text-slate-400 font-medium tracking-wide h-4"
              key={statusText}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {statusText}
            </motion.p>
          </div>

          {/* Trigger screen completion on 100% */}
          {progress === 100 && (
            <motion.button
              id="splash-enter-btn"
              onClick={onComplete}
              className="mt-8 px-8 py-3 bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold rounded-2xl hover:from-blue-500 hover:to-emerald-400 transition-all duration-300 shadow-xl shadow-blue-500/20 active:scale-95"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 100 }}
            >
              دخول المنصة
            </motion.button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
