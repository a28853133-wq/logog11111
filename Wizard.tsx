import React, { useState } from "react";
import { User, Project, AIBranding, SiteSettings } from "../types";
import { ChevronLeft, ChevronRight, Sparkles, Check, Info, Upload, Trash2, ShieldCheck, Heart, AlertCircle, ArrowLeft, CreditCard, Wallet, Smartphone } from "lucide-react";

interface WizardProps {
  currentUser: User | null;
  onNavigate: (page: string) => void;
  onSubmitProject: (project: Partial<Project>) => void;
  settings?: SiteSettings;
}

export default function Wizard({ currentUser, onNavigate, onSubmitProject, settings }: WizardProps) {
  const [step, setStep] = useState(1);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiResult, setAiResult] = useState<AIBranding | null>(null);
  const [aiError, setAiError] = useState("");

  // Form states
  const [projectName, setProjectName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [country, setCountry] = useState("المملكة العربية السعودية");
  const [language, setLanguage] = useState("العربية");
  const [description, setDescription] = useState("");
  const [brandMessage, setBrandMessage] = useState("");
  const [brandVision, setBrandVision] = useState("");
  
  // Design details
  const [preferredColors, setPreferredColors] = useState<string[]>([]);
  const [avoidColors, setAvoidColors] = useState<string[]>([]);
  const [logoType, setLogoType] = useState("شعار مركب (أيقونة + نص خطي)");
  const [designStyle, setDesignStyle] = useState("Apple Style - Modern & Luxury");
  const [fontType, setFontType] = useState("خط تايبوغرافي عربي كلاسيكي راقي");
  
  // Asset state toggles
  const [hasPreviousLogo, setHasPreviousLogo] = useState("لا");
  const [hasWebsite, setHasWebsite] = useState("لا");
  const [hasDomain, setHasDomain] = useState("لا");
  const [hasSocial, setHasSocial] = useState("لا");

  // Notes & Speed
  const [notes, setNotes] = useState("");
  const [deliverySpeed, setDeliverySpeed] = useState("طبيعي (5-7 أيام)");
  const [contactMethod, setContactMethod] = useState("واتساب وإيميل");

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState("التواصل لاحقاً"); // 'التواصل لاحقاً' | 'كاش'
  const [cashSenderNumber, setCashSenderNumber] = useState("");
  const [paymentReceiptUrl, setPaymentReceiptUrl] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [receiptUploadError, setReceiptUploadError] = useState("");

  // Upload state
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string; date: string }[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Available colors presets
  const colorPresets = [
    { hex: "#0F172A", name: "كوزميك بلاك (Slate)" },
    { hex: "#3B82F6", name: "أزرق ملكي (Royal Blue)" },
    { hex: "#10B981", name: "أخضر نضر (Emerald)" },
    { hex: "#F59E0B", name: "أصفر عسلي (Amber)" },
    { hex: "#EF4444", name: "أحمر قرمزي (Crimson)" },
    { hex: "#8B5CF6", name: "بنفسجي ملكي (Purple)" },
    { hex: "#EC4899", name: "زهري فاقع (Pink)" },
    { hex: "#14B8A6", name: "أزرق تيل (Teal)" }
  ];

  const handleColorSelect = (hex: string, listType: "preferred" | "avoid") => {
    if (listType === "preferred") {
      if (preferredColors.includes(hex)) {
        setPreferredColors(preferredColors.filter(c => c !== hex));
      } else {
        setPreferredColors([...preferredColors, hex]);
        // Remove from avoid if added to preferred
        setAvoidColors(avoidColors.filter(c => c !== hex));
      }
    } else {
      if (avoidColors.includes(hex)) {
        setAvoidColors(avoidColors.filter(c => c !== hex));
      } else {
        setAvoidColors([...avoidColors, hex]);
        // Remove from preferred if added to avoid
        setPreferredColors(preferredColors.filter(c => c !== hex));
      }
    }
  };

  // Simulating drag & drop files
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      const items = files.map((f: any) => ({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`,
        date: new Date().toLocaleDateString("ar-EG")
      }));
      setUploadedFiles([...uploadedFiles, ...items]);
    }
  };

  const removeUploadedFile = (idx: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== idx));
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setReceiptUploadError("");
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setReceiptUploadError("حجم الملف كبير جداً! يرجى اختيار صورة أقل من 10 ميجابايت.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPaymentReceiptUrl(event.target.result as string);
          setReceiptFileName(file.name);
        }
      };
      reader.onerror = () => {
        setReceiptUploadError("حدث خطأ أثناء قراءة ملف الإيصال.");
      };
      reader.readAsDataURL(file);
    }
  };

  const generateAIProposal = async () => {
    if (!projectName || !businessType) {
      setAiError("يرجى تعبئة 'اسم المشروع' و'نوع النشاط' أولاً للتحليل.");
      return;
    }

    setAiError("");
    setLoadingAI(true);
    setAiResult(null);

    try {
      const res = await fetch("/api/ai/branding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName,
          brandName: brandName || projectName,
          businessType,
          targetAudience,
          preferredColors,
          designStyle
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAiResult(data);
    } catch (err: any) {
      setAiError(err.message || "فشل التحليل الإبداعي حالياً.");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!projectName || !businessType) {
        alert("يرجى تعبئة الحقول الأساسية: اسم المشروع ونوع النشاط.");
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const handleFinalSubmit = () => {
    if (!currentUser) {
      alert("يرجى تسجيل الدخول أولاً لإرسال المشروع وتتبع حالته.");
      onNavigate("auth-login");
      return;
    }

    if (paymentMethod === "كاش" || paymentMethod === "إنستا باي") {
      if (!cashSenderNumber.trim()) {
        alert(
          paymentMethod === "كاش" 
            ? "يرجى إدخال رقم الهاتف الذي قمت بالتحويل منه لتأكيد عملية الدفع." 
            : "يرجى إدخال اسم الحساب أو رقم التحويل على إنستا باي لتأكيد عملية الدفع."
        );
        return;
      }
      if (!paymentReceiptUrl) {
        alert("يرجى رفع لقطة الشاشة لإيصال الدفع (سكرين التحويل) لإثبات المعاملة.");
        return;
      }
    }

    const newProject: Partial<Project> = {
      projectName,
      brandName: brandName || projectName,
      businessType,
      targetAudience,
      country,
      language,
      description,
      brandMessage,
      brandVision,
      preferredColors,
      avoidColors,
      logoType,
      designStyle,
      fontType,
      hasPreviousLogo,
      hasWebsite,
      hasDomain,
      hasSocial,
      notes,
      deliverySpeed,
      contactMethod,
      paymentMethod,
      cashSenderNumber: (paymentMethod === "كاش" || paymentMethod === "إنستا باي") ? cashSenderNumber : undefined,
      paymentReceiptUrl: (paymentMethod === "كاش" || paymentMethod === "إنستا باي") ? paymentReceiptUrl : undefined,
      aiBranding: aiResult || undefined,
      files: uploadedFiles
    };

    onSubmitProject(newProject);
  };

  return (
    <div id="project-wizard-page" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
      {/* Progress Stepper bar */}
      <div className="flex items-center justify-between mb-12 max-w-xl mx-auto px-2">
        {[1, 2, 3, 4].map((num) => (
          <div key={num} className="flex items-center flex-1 last:flex-none">
            <div
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-[10px] sm:text-xs border transition-all duration-300 shrink-0 ${
                step === num
                  ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10 scale-110"
                  : step > num
                  ? "bg-emerald-500 text-white border-emerald-500"
                  : "bg-slate-950/40 text-slate-500 border-slate-900"
              }`}
            >
              {step > num ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : num}
            </div>
            {num < 4 && (
              <div
                className={`h-0.5 flex-grow mx-1 sm:mx-4 transition-all duration-300 ${
                  step > num ? "bg-emerald-500" : "bg-slate-900"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          {step === 1 && "الأساسيات وتفاصيل المشروع"}
          {step === 2 && "الأسلوب والهوية البصرية المفضلة"}
          {step === 3 && "الاستراتيجية الإبداعية ورفع الأصول"}
          {step === 4 && "المراجعة وتوليد اقتراحات الذكاء الاصطناعي"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2">
          {step === 1 && "يرجى إخبارنا باسم فكرتك والجمهور المستهدف ونشاطك العام لتهيئة الأفكار"}
          {step === 2 && "حدد تطلعاتك الجمالية، والألوان المفضلة، وأنواع الخطوط التي تعكس جودة علامتك"}
          {step === 3 && "أضف رسالة البراند وأرفق أي ملفات سابقة أو صور مرجعية لتوجيه المبدعين"}
          {step === 4 && "راجع تفاصيل طلبك بالكامل، واستعرض مقترحات الهوية الفورية المولدة بالذكاء الاصطناعي"}
        </p>
      </div>

      {/* Wizard Step Canvas */}
      <div className="glass-premium p-6 sm:p-10 rounded-3xl glow-blue border border-slate-800">
        
        {/* STEP 1: BASICS */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 Pr-1">اسم المشروع</label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="مثال: تطبيق زاد التكنولوجي"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">الاسم التجاري للبراند (إن وجد)</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="مثال: Zad App"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">نوع النشاط التجاري</label>
                <input
                  type="text"
                  required
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  placeholder="مثال: توصيل أغذية عضوية، عيادة أسنان، تكنولوجيا مالية"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">الجمهور المستهدف</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="مثال: رواد الأعمال، الأمهات، الشباب من ١٨-٣٠ سنة"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">الدولة الأساسية للنشاط</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="مثال: المملكة العربية السعودية، مصر، الإمارات"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">لغة البراند والخطوط</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option>العربية فقط</option>
                  <option>العربية والإنجليزية (ثنائي اللغة)</option>
                  <option>الإنجليزية فقط</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: STYLING & COLORS */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Preferred Colors Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-3 pr-1">الألوان المفضلة (اختر لونين أو أكثر)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {colorPresets.map((col) => {
                  const isSelected = preferredColors.includes(col.hex);
                  return (
                    <button
                      key={col.hex}
                      onClick={() => handleColorSelect(col.hex, "preferred")}
                      className={`p-3 rounded-xl border text-right text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? "border-blue-500 bg-blue-500/10 text-white"
                          : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-black" style={{ backgroundColor: col.hex }} />
                      <span className="line-clamp-1">{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Avoid Colors Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-3 pr-1">ألوان مستبعدة أو غير مرغوبة</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {colorPresets.map((col) => {
                  const isSelected = avoidColors.includes(col.hex);
                  return (
                    <button
                      key={col.hex}
                      onClick={() => handleColorSelect(col.hex, "avoid")}
                      className={`p-3 rounded-xl border text-right text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? "border-rose-500 bg-rose-500/10 text-white"
                          : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-black" style={{ backgroundColor: col.hex }} />
                      <span className="line-clamp-1">{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Design Type & Font */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">نوع الشعار المفضل</label>
                <select
                  value={logoType}
                  onChange={(e) => setLogoType(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option>شعار مركب (أيقونة + نص خطي)</option>
                  <option>شعار رمزي تجريدي (Iconic)</option>
                  <option>شعار تايبوغرافي / خطي (Wordmark)</option>
                  <option>شعار حرفي (Monogram)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">ستايل التصميم العام</label>
                <select
                  value={designStyle}
                  onChange={(e) => setDesignStyle(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option>Apple Style - Modern & Luxury & Flat</option>
                  <option>Glassmorphism - Vibrant Colors & Glass Blur</option>
                  <option>Minimalist - Bold & Pure Typography</option>
                  <option>Traditional / Arabic Calligraphy (خطي أصيل)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">نوع الخط المفضل للهوية</label>
                <select
                  value={fontType}
                  onChange={(e) => setFontType(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option>خط سانز عربي عصري ومستدير (Cairo, Tajawal)</option>
                  <option>خط تايبوغرافي كلاسيكي وراقي (Amiri, Sakkal)</option>
                  <option>خط كوفي هندسي متناسق وثقيل</option>
                  <option>خط ديواني أو ثلث يدوي فاخر</option>
                </select>
              </div>
            </div>

            {/* Asset presence toggles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1.5">هل يوجد لوجو سابق؟</label>
                <select
                  value={hasPreviousLogo}
                  onChange={(e) => setHasPreviousLogo(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-850 rounded-lg text-white"
                >
                  <option>لا</option>
                  <option>نعم (يرجى رفعه في الخطوة القادمة)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1.5">هل يوجد موقع إلكتروني؟</label>
                <select
                  value={hasWebsite}
                  onChange={(e) => setHasWebsite(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-850 rounded-lg text-white"
                >
                  <option>لا</option>
                  <option>نعم</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1.5">هل تمتلك دومين حجز؟</label>
                <select
                  value={hasDomain}
                  onChange={(e) => setHasDomain(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-850 rounded-lg text-white"
                >
                  <option>لا</option>
                  <option>نعم</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1.5">هل توجد حسابات نشطة؟</label>
                <select
                  value={hasSocial}
                  onChange={(e) => setHasSocial(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-850 rounded-lg text-white"
                >
                  <option>لا</option>
                  <option>نعم</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: STRATEGY & FILES */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">وصف مقتضب للنشاط وفكرتك</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="مثال: نريد تقديم تجربة شراء للبن الفاخر المحمص محلياً للعملاء المتذوقين بجودة عالية وخدمة اشتراك شهري متميزة."
                className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">رسالة العلامة والبراند (إن وجدت)</label>
                <input
                  type="text"
                  value={brandMessage}
                  onChange={(e) => setBrandMessage(e.target.value)}
                  placeholder="مثال: نوفر لك أجود أنواع البن في طقوس مريحة"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">رؤية العلامة وقيمها الأساسية</label>
                <input
                  type="text"
                  value={brandVision}
                  onChange={(e) => setBrandVision(e.target.value)}
                  placeholder="مثال: الفخامة، الأصالة، الجودة الفائقة"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Drag & Drop File Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2.5 pr-1">رفع صور مرجعية أو ملفات سابقة</label>
              
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed p-8 rounded-2xl text-center transition-all ${
                  dragOver
                    ? "border-blue-500 bg-blue-500/5"
                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                }`}
              >
                <Upload className="w-10 h-10 text-slate-500 mx-auto mb-4 animate-bounce" />
                <p className="text-xs font-bold text-slate-300 mb-1">اسحب الصور أو ملفات الهوية المرجعية هنا</p>
                <p className="text-[10px] text-slate-500">ندعم ملفات JPG, PNG, AI, SVG, ZIP, PSD حتى حجم 50MB</p>
                
                <input
                  type="file"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) {
                      const files = Array.from(e.target.files);
                      const items = files.map((f: any) => ({
                        name: f.name,
                        size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`,
                        date: new Date().toLocaleDateString("ar-EG")
                      }));
                      setUploadedFiles([...uploadedFiles, ...items]);
                    }
                  }}
                  id="file-upload-input"
                  className="hidden"
                />
                <label
                  htmlFor="file-upload-input"
                  className="mt-4 px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-lg inline-block cursor-pointer transition-colors"
                >
                  اختر الملف يدوياً
                </label>
              </div>

              {/* Uploaded Files Queue */}
              {uploadedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 pr-1">الملفات الجاهزة للرفع ({uploadedFiles.length}):</p>
                  {uploadedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/80 border border-slate-850 rounded-xl">
                      <span className="text-xs font-medium text-slate-200 line-clamp-1">{file.name} ({file.size})</span>
                      <button
                        type="button"
                        onClick={() => removeUploadedFile(idx)}
                        className="p-1.5 hover:bg-rose-500/10 text-rose-400 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Note, Delivery and Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">سرعة التنفيذ والتسليم</label>
                <select
                  value={deliverySpeed}
                  onChange={(e) => setDeliverySpeed(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option>طبيعي (5-7 أيام)</option>
                  <option>سريع (3 أيام) - رسوم إضافية</option>
                  <option>فائق السرعة (48 ساعة) - رسوم طارئة</option>
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">طريقة التواصل المفضلة</label>
                <select
                  value={contactMethod}
                  onChange={(e) => setContactMethod(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option>واتساب وإيميل</option>
                  <option>محادثة واتساب مباشرة فقط</option>
                  <option>اتصال هاتفي وإيميل</option>
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">ملاحظات إضافية للمصمم</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أية أفكار إضافية تود إضافتها..."
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Payment Section - Vodafone Cash / Wallet Transfer / InstaPay */}
            <div className="border-t border-slate-900/60 pt-8 mt-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 pr-1">
                <Wallet className="w-4 h-4 text-blue-400" />
                طريقة دفع الرسوم للبدء في الهوية البصرية
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("التواصل لاحقاً")}
                  className={`p-4 rounded-xl border text-right transition-all flex flex-col gap-1 cursor-pointer ${
                    paymentMethod === "التواصل لاحقاً"
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    التواصل لاحقاً لتحديد الدفع
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 leading-relaxed">يمكنك تأكيد طلبك وسنتواصل معك على واتساب لإرسال روابط الدفع لاحقاً.</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("كاش")}
                  className={`p-4 rounded-xl border text-right transition-all flex flex-col gap-1 cursor-pointer ${
                    paymentMethod === "كاش"
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400" />
                    الدفع الفوري فودافون كاش
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 leading-relaxed">حول مباشرة الآن وأرفق بيانات التحويل لبدء العمل على الفور دون انتظار!</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("إنستا باي")}
                  className={`p-4 rounded-xl border text-right transition-all flex flex-col gap-1 cursor-pointer ${
                    paymentMethod === "إنستا باي"
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400" />
                    الدفع عبر تطبيق إنستا باي
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 leading-relaxed">قم بالتحويل البنكي الفوري عبر InstaPay وأرفق لقطة الشاشة لبدء العمل!</span>
                </button>
              </div>

              {(paymentMethod === "كاش" || paymentMethod === "إنستا باي") && (
                <div className="p-5 bg-blue-600/5 border border-blue-500/10 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-950/80 border border-slate-850 rounded-xl">
                    {paymentMethod === "كاش" ? (
                      <>
                        <div>
                          <p className="text-xs font-bold text-slate-300">قم بتحويل مبلغ الرسوم إلى رقم الكاش التالي:</p>
                          <p className="text-sm font-black text-white mt-1 select-all font-mono tracking-wider">
                            {settings?.vodafoneCashNumber || "201021748231"}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-lg flex items-center gap-1 shrink-0">
                          <Smartphone className="w-3.5 h-3.5" />
                          محفظة كاش نشطة
                        </span>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-xs font-bold text-slate-300">قم بالتحويل عبر تطبيق InstaPay إلى العنوان التالي:</p>
                          <p className="text-sm font-black text-white mt-1 select-all font-mono tracking-wider">
                            {settings?.instaPayId || "logoup@instapay"}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-lg flex items-center gap-1 shrink-0">
                          <Wallet className="w-3.5 h-3.5" />
                          عنوان إنستا باي نشط
                        </span>
                      </>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">
                        {paymentMethod === "كاش" ? "رقم الهاتف المحول منه (محفظتك)" : "اسم الحساب أو رقم التحويل على إنستا باي"}
                      </label>
                      <input
                        type="text"
                        required
                        value={cashSenderNumber}
                        onChange={(e) => setCashSenderNumber(e.target.value)}
                        placeholder={paymentMethod === "كاش" ? "مثال: 01012345678" : "مثال: أحمد محمد / 0101234"}
                        className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">لقطة شاشة لإيصال التحويل (سكرين الدفع)</label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleReceiptUpload}
                          id="receipt-upload-input"
                          className="hidden"
                        />
                        <label
                          htmlFor="receipt-upload-input"
                          className="w-full px-4 py-3 bg-slate-950 border border-slate-850 hover:border-slate-700 text-slate-400 text-xs font-bold rounded-xl flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <span className="line-clamp-1">{receiptFileName || "اختر صورة الإيصال..."}</span>
                          <Upload className="w-4 h-4 text-slate-500" />
                        </label>
                      </div>
                      {receiptUploadError && (
                        <p className="text-[10px] text-rose-400 font-semibold mt-1.5 pr-1">{receiptUploadError}</p>
                      )}
                    </div>
                  </div>

                  {paymentReceiptUrl && (
                    <div className="pt-2">
                      <p className="text-[10px] font-bold text-slate-400 mb-2 pr-1">معاينة الإيصال المرفق:</p>
                      <div className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60 flex items-center justify-center">
                        <img
                          src={paymentReceiptUrl}
                          alt="إيصال الدفع"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentReceiptUrl("");
                            setReceiptFileName("");
                          }}
                          className="absolute top-1 right-1 p-1 bg-slate-950/80 hover:bg-rose-600 text-white rounded-md transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW & AI SUGGESTIONS */}
        {step === 4 && (
          <div className="space-y-8">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-xs flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>اكتملت جميع البيانات بنجاح! يمكنك الآن الاستعانة بالذكاء الاصطناعي لتوليد تصور كامل لهويتك البصرية قبل تأكيد الطلب.</span>
            </div>

            {/* AI Generator Action Block */}
            <div className="p-6 rounded-3xl bg-gradient-to-tr from-[#0f1d3a] to-[#0a1122] border border-blue-500/20 shadow-xl text-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl" />
              
              <h3 className="text-lg font-bold text-white mb-2 flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-400" />
                توليد اقتراحات الهوية بالذكاء الاصطناعي
              </h3>
              <p className="text-xs text-slate-400 max-w-lg mx-auto mb-6">
                سيقوم النظام فوراً بقراءة وتحليل نوع نشاطك ({businessType})، واسم فكرتك لتوليد Palette ألوان، شعارات (Slogans)، توجيهات الشعار، وتحليل SEO وقوة الاسم بالثواني!
              </p>

              {aiError && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center justify-center gap-2 max-w-md mx-auto">
                  <AlertCircle className="w-4 h-4" />
                  <span>{aiError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={generateAIProposal}
                disabled={loadingAI}
                className="px-8 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-bold text-xs rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {loadingAI ? "جاري تشغيل خوارزميات الذكاء الاصطناعي..." : "توليد تصور الهوية الذكي ✨"}
              </button>
            </div>

            {/* AI Generated Result Showcase Card */}
            {aiResult && (
              <div className="space-y-6 animate-fade-in text-right">
                <h3 className="text-lg font-bold text-white border-r-4 border-blue-500 pr-3">نتائج التحليل الإبداعي المقترح من AI</h3>

                {/* Brand Score stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl text-center">
                    <p className="text-2xl font-black text-blue-400">{aiResult.brandScore}%</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">قوة موثوقية العلامة (Brand Score)</p>
                  </div>
                  <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl text-center">
                    <p className="text-2xl font-black text-emerald-400">{aiResult.seoScore}%</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">قوة الأرشفة وتوافق الـ SEO</p>
                  </div>
                  <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl text-center col-span-2 sm:col-span-2">
                    <p className="text-[11px] text-slate-200 font-bold leading-relaxed">{aiResult.memorableIndex}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">سهولة التذكر والحضور البصري</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Palette Colors Suggested */}
                  <div className="p-6 bg-slate-950 border border-slate-850 rounded-2xl space-y-4">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
                      لوحة الألوان المقترحة (Palette Color)
                    </h4>
                    <div className="space-y-3">
                      {aiResult.palette.map((pal, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl border border-slate-800 shrink-0 shadow" style={{ backgroundColor: pal.color }} />
                          <div>
                            <p className="text-xs font-bold text-white">{pal.name} ({pal.color})</p>
                            <p className="text-[10px] text-slate-400">{pal.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Slogans Suggested */}
                  <div className="p-6 bg-slate-950 border border-slate-850 rounded-2xl space-y-4">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 bg-purple-500 rounded-full" />
                      شعارات لفظية مقترحة (Slogans)
                    </h4>
                    <div className="space-y-2.5">
                      {aiResult.slogans.map((slogan, idx) => (
                        <div key={idx} className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl text-xs font-semibold text-slate-300">
                          {slogan}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Logo Ideas and Typography guidelines */}
                <div className="p-6 bg-slate-950 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-sm font-bold text-white">أفكار مبتكرة لتصميم الشعار البصري</h4>
                  <ul className="space-y-3">
                    {aiResult.logoIdeas.map((idea, idx) => (
                      <li key={idx} className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-3 rounded-xl border border-slate-850">
                        ✨ <span className="font-semibold text-white">الفكرة {idx+1}:</span> {idea}
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 border-t border-slate-900/60 flex flex-wrap gap-4 text-xs font-medium text-slate-400">
                    <div>الخطوط الموصى بها: <span className="text-blue-400 font-semibold">{aiResult.typography}</span></div>
                    <div>سهولة النطق: <span className="text-emerald-400 font-semibold">{aiResult.pronunciationEase}</span></div>
                  </div>
                  
                  <div className="bg-blue-600/5 p-4 rounded-xl border border-blue-500/10 mt-4 text-xs text-slate-300 leading-relaxed">
                    <p className="font-bold text-white mb-1">التحليل الاستراتيجي للهوية المقترحة:</p>
                    {aiResult.identityAnalysis}
                  </div>
                </div>
              </div>
            )}

            {/* General Project Summary Review */}
            <div className="p-6 bg-[#0a0d16] border border-slate-850 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-white border-r-3 border-slate-600 pr-2">ملخص بيانات الطلب</h3>
              <div className="grid grid-cols-2 gap-4 text-xs text-slate-400 font-medium">
                <div>اسم المشروع: <span className="text-slate-200">{projectName}</span></div>
                <div>البراند: <span className="text-slate-200">{brandName || projectName}</span></div>
                <div>نوع النشاط: <span className="text-slate-200">{businessType}</span></div>
                <div>المستهدف: <span className="text-slate-200">{targetAudience || "عام"}</span></div>
                <div>سرعة التنفيذ: <span className="text-slate-200">{deliverySpeed}</span></div>
                <div>طريقة التواصل: <span className="text-slate-200">{contactMethod}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* Stepper Navigation Buttons */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-slate-850">
          {step > 1 ? (
            <button
              onClick={handlePrevStep}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold rounded-xl border border-slate-800 transition-all flex items-center gap-2 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={handleNextStep}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinalSubmit}
              className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-xs rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer"
            >
              إرسال المشروع وبدء التنفيذ 🚀
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
