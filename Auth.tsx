import React, { useState } from "react";
import { User } from "../types";
import { Eye, EyeOff, Lock, Mail, User as UserIcon, Sparkles, AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";

interface AuthProps {
  onAuthSuccess: (user: User) => void;
  onNavigate: (page: string) => void;
  initialMode: "login" | "register";
}

export default function Auth({ onAuthSuccess, onNavigate, initialMode }: AuthProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot" | "otp" | "reset">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Password strength check
  const getPasswordStrength = () => {
    if (!password) return { label: "", color: "bg-slate-800", percent: 0 };
    let score = 0;
    if (password.length > 6) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    switch (score) {
      case 0:
      case 1:
        return { label: "ضعيفة جداً", color: "bg-rose-500", percent: 25 };
      case 2:
        return { label: "متوسطة", color: "bg-amber-500", percent: 50 };
      case 3:
        return { label: "قوية", color: "bg-emerald-500", percent: 75 };
      case 4:
        return { label: "ممتازة (موصى بها)", color: "bg-blue-500", percent: 100 };
      default:
        return { label: "", color: "bg-slate-800", percent: 0 };
    }
  };

  const strength = getPasswordStrength();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "فشل تسجيل الدخول");
      }
      setSuccess("تم تسجيل الدخول بنجاح! جاري تحويلك...");
      setTimeout(() => {
        onAuthSuccess(data.user);
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (password.length < 6) {
      setError("كلمة المرور يجب أن لا تقل عن ٦ أحرف.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "فشل إنشاء الحساب");
      }
      
      // Navigate to OTP simulated step for verified flow
      setSuccess("تم إرسال كود التفعيل المبدئي إلى بريدك الإلكتروني بنجاح.");
      setTimeout(() => {
        setMode("otp");
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      // Simulate verification code (defaults to 1234 or any code)
      setSuccess("تم تأكيد وتفعيل حسابك بنجاح! جاري تسجيل الدخول...");
      setLoading(false);
      setTimeout(async () => {
        // Automatically login the newly verified user
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (data.success) {
            onAuthSuccess(data.user);
          } else {
            setMode("login");
          }
        } catch {
          setMode("login");
        }
      }, 1200);
    }, 1500);
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      setSuccess("تم إرسال تعليمات استعادة كلمة المرور إلى البريد المسجل.");
      setLoading(false);
      setTimeout(() => {
        setMode("reset");
      }, 2000);
    }, 1200);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      setSuccess("تم تعديل كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.");
      setLoading(false);
      setTimeout(() => {
        setMode("login");
      }, 1500);
    }, 1200);
  };

  return (
    <div id="auth-page" className="min-h-screen flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow ornaments */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[450px] h-[450px] rounded-full bg-blue-600/10 blur-[130px] pointer-events-none" />
      
      <div className="max-w-md w-full space-y-8 relative">
        <div className="text-center">
          <span className="inline-flex p-3 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 mb-4 animate-bounce">
            <Sparkles className="w-6 h-6" />
          </span>
          <h2 className="text-3xl font-extrabold text-white">
            {mode === "login" && "أهلاً بعودتك"}
            {mode === "register" && "إنشاء حساب جديد"}
            {mode === "forgot" && "استعادة كلمة المرور"}
            {mode === "otp" && "تأكيد بريدك الإلكتروني"}
            {mode === "reset" && "تعيين كلمة مرور جديدة"}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            {mode === "login" && "ادخل إلى لوحة التحكم لإدارة مشاريعك الإبداعية"}
            {mode === "register" && "انضم إلينا وابدأ بصناعة علامتك التجارية الفاخرة"}
            {mode === "forgot" && "أدخل بريدك الإلكتروني وسنرسل لك كود الاسترداد"}
            {mode === "otp" && "أدخل كود التحقق OTP المكون من ٤ أرقام المرسل لإيميلك"}
            {mode === "reset" && "أدخل كلمة المرور الجديدة لحسابك لتحديث البيانات"}
          </p>
        </div>

        {/* Auth Glass Card */}
        <div className="glass-premium p-8 rounded-3xl glow-blue border border-slate-800">
          {error && (
            <div className="mb-4 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Form State Routing */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 pr-1">البريد الإلكتروني</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-3 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5 pr-1">
                  <label className="block text-xs font-bold text-slate-300">كلمة المرور</label>
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-3 left-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
              >
                {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
              </button>

              <div className="text-center pt-2">
                <span className="text-[11px] text-slate-500">ليس لديك حساب؟ </span>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="text-[11px] text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  سجل الآن مجاناً
                </button>
              </div>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 pr-1">الاسم بالكامل</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: عمر فاروق"
                    className="w-full pl-3 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 pr-1">البريد الإلكتروني</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-3 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 pr-1">كلمة المرور</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل ٦ أحرف على الأقل"
                    className="w-full pl-10 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-3 left-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {password && (
                  <div className="mt-2.5">
                    <div className="flex justify-between items-center mb-1 text-[10px] font-bold text-slate-500">
                      <span>قوة الأمان:</span>
                      <span className="text-slate-300">{strength.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                        style={{ width: `${strength.percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  required
                  id="agree-terms"
                  className="w-3.5 h-3.5 rounded text-blue-500 bg-slate-950 border-slate-800"
                />
                <label htmlFor="agree-terms" className="text-[10px] text-slate-400 cursor-pointer">
                  أوافق على <span className="text-blue-400 hover:underline">شروط المنصة وسياسة حماية البيانات</span>.
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
              >
                {loading ? "جاري تهيئة الحساب..." : "إنشاء حساب مجاني"}
              </button>

              <div className="text-center pt-2">
                <span className="text-[11px] text-slate-500">لديك حساب بالفعل؟ </span>
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-[11px] text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  سجل دخولك
                </button>
              </div>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 pr-1">البريد الإلكتروني المسجل</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-3 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                {loading ? "جاري البحث عن حسابك..." : "استعادة كلمة المرور"}
              </button>

              <button
                type="button"
                onClick={() => setMode("login")}
                className="w-full py-2.5 bg-transparent border border-slate-850 hover:bg-slate-900 text-slate-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>العودة لتسجيل الدخول</span>
              </button>
            </form>
          )}

          {mode === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="p-3 bg-blue-500/5 border border-blue-500/10 text-slate-400 text-[10px] leading-relaxed rounded-xl text-center">
                كود التفعيل التجريبي للتحقق السريع هو: <span className="text-blue-400 font-mono font-bold text-xs">1234</span>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1 text-center">رمز OTP المكون من ٤ أرقام</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="1 2 3 4"
                  className="w-32 mx-auto py-3 text-center tracking-[0.75em] pl-3 font-mono font-black text-lg bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-colors block"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                {loading ? "جاري تفعيل الرمز..." : "تأكيد وتفعيل الحساب"}
              </button>

              <div className="text-center pt-2">
                <span className="text-[11px] text-slate-500">لم يصلك الكود؟ </span>
                <button
                  type="button"
                  onClick={() => setSuccess("تمت إعادة إرسال كود التحقق التجريبي بنجاح.")}
                  className="text-[11px] text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  إعادة إرسال
                </button>
              </div>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 pr-1">كلمة المرور الجديدة</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute top-3.5 right-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل كلمة مرور قوية جديدة"
                    className="w-full pl-3 pr-10 py-3 text-xs bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                {loading ? "جاري حفظ التعديل..." : "حفظ كلمة المرور والتحويل للرئيسية"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
