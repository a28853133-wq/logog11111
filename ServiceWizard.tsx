import React, { useState } from "react";
import { motion } from "motion/react";
import { User, Project, SiteSettings } from "../types";
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Check, 
  Info, 
  Upload, 
  Trash2, 
  ShieldCheck, 
  AlertCircle, 
  ArrowLeft, 
  CreditCard, 
  Wallet, 
  Smartphone,
  CheckCircle,
  HelpCircle,
  Clock,
  MessageCircle,
  CheckSquare
} from "lucide-react";

interface ServiceWizardProps {
  currentUser: User | null;
  onNavigate: (page: string) => void;
  onSubmitProject: (project: Partial<Project>) => void;
  settings?: SiteSettings;
  selectedServiceKey: string;
}

interface ServiceMeta {
  title: string;
  fields: {
    id: string;
    label: string;
    type: "text" | "textarea" | "select" | "checkbox" | "multiselect";
    placeholder?: string;
    options?: string[];
    required?: boolean;
    tooltip?: string;
  }[];
}

export default function ServiceWizard({ 
  currentUser, 
  onNavigate, 
  onSubmitProject, 
  settings, 
  selectedServiceKey 
}: ServiceWizardProps) {
  const [step, setStep] = useState(1);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiSlogans, setAiSlogans] = useState<string[]>([]);
  const [aiError, setAiError] = useState("");

  // Step 1: Dynamic service-specific form state
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [preferredColors, setPreferredColors] = useState<string[]>([]);
  const [avoidColors, setAvoidColors] = useState<string[]>([]);

  // Step 2: Delivery & Assets
  const [notes, setNotes] = useState("");
  const [deliverySpeed, setDeliverySpeed] = useState("طبيعي (5-7 أيام)");
  const [contactMethod, setContactMethod] = useState("واتساب وإيميل");
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string; date: string; url: string }[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Step 3: Checkout/Payment
  const [paymentMethod, setPaymentMethod] = useState("التواصل لاحقاً");
  const [cashSenderNumber, setCashSenderNumber] = useState("");
  const [paymentReceiptUrl, setPaymentReceiptUrl] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [receiptUploadError, setReceiptUploadError] = useState("");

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

  // Definition of the 11 forms matching user specifications
  const servicesConfig: Record<string, ServiceMeta> = {
    "logo-design": {
      title: "تصميم شعار (Logo Design)",
      fields: [
        { id: "brandName", label: "اسم البراند / الشركة الكريمة", type: "text", placeholder: "مثال: لوجو أب / Logo Up", required: true, tooltip: "الاسم الذي سيكتب في الشعار الرئيسي" },
        { id: "businessType", label: "نوع النشاط التجاري ومجاله", type: "text", placeholder: "مثال: مقهى بريميوم، متجر عطور، شركة برمجيات", required: true },
        { id: "description", label: "وصف موجز لفكرة ومفهوم النشاط", type: "textarea", placeholder: "أخبرنا عن قصة مشروعك ورؤيتك ليجسدها الشعار بدقة...", required: true },
        { id: "targetAudience", label: "الجمهور المستهدف بالتحديد", type: "text", placeholder: "مثال: الشباب من 18-30 سنة، سيدات الأعمال، الشركات التقنية" },
        { id: "designStyle", label: "نمط التصميم المفضل", type: "select", options: ["Apple Style - عصري وبسيط جداً", "كلاسيكي فاخر - ذهبي وأنيق", "هندسي وذكي (Geometric)", "تايبوغرافي (خطي راقي)", "تجريدي ومبتكر (Abstract)"], required: true },
        { id: "logoType", label: "نوع الشعار المفضل", type: "select", options: ["شعار رمزي (أيقونة فقط)", "شعار خطي (نص مخصص)", "شعار مركب (أيقونة + نص خطي)", "حرف تجريدي (Monogram)"] }
      ]
    },
    "brand-identity": {
      title: "تصميم الهوية البصرية الكاملة",
      fields: [
        { id: "brandName", label: "اسم البراند الرئيسي", type: "text", placeholder: "مثال: مجموعة جسور الاستثمارية", required: true },
        { id: "businessType", label: "مجال عمل العلامة التجارية", type: "text", placeholder: "مثال: عقارات، أزياء فاخرة، أغذية ومشروبات", required: true },
        { id: "description", label: "القيم والرؤية التي تود إبرازها", type: "textarea", placeholder: "شرح تفصيلي لقيم وهوية العلامة...", required: true },
        { id: "targetAudience", label: "الفئة المستهدفة للخدمات", type: "text", placeholder: "مثال: النخبة وكبار المستثمرين، العائلات" },
        { id: "identityItems", label: "العناصر المطلوبة لتضمينها في الهوية البصرية", type: "multiselect", options: ["البزنس كارد", "ورق المراسلات والأظرف (Letterhead)", "الزي الموحد (Uniform)", "رول أب ولوحات معارض", "قوالب السوشيال ميديا", "أكياس وعلب التغليف", "لوحة المحل الخارجية"] },
        { id: "designStyle", label: "نمط الهوية العام", type: "select", options: ["مودرن ونظيف (Minimalist)", "مؤسسي فاخر ورسمي", "حيوي ومليء بالألوان والجرأة"] }
      ]
    },
    "social-media": {
      title: "تصميم بوستات السوشيال ميديا",
      fields: [
        { id: "brandName", label: "اسم المشروع أو حساب التواصل", type: "text", placeholder: "مثال: عيادات تجميل ديرما", required: true },
        { id: "platforms", label: "المنصات المستهدفة للنشر", type: "text", placeholder: "مثال: إنستغرام، سناب شات، تيك توك", required: true },
        { id: "postTypes", label: "نوع وتصنيف البوستات المطلوبة", type: "select", options: ["بوستات إعلانية ترويجية للعروض", "محتوى تعليمي وتثقيفي قيم", "تهنئة ومناسبات عامة وخاصة", "مزيج متكامل من جميع ما سبق"] },
        { id: "postCount", label: "عدد التصاميم المطلوبة في الباقة", type: "select", options: ["باقة تجريبية (3 تصاميم)", "الباقة الأساسية (10 تصاميم)", "الباقة الفاخرة (30 تصميم شهري)", "عدد مخصص (سيتم الاتفاق عليه)"], required: true },
        { id: "texts", label: "العناوين أو العبارات المحددة المراد كتابتها (إن وجدت)", type: "textarea", placeholder: "اكتب النصوص المطلوب تضمينها داخل التصاميم..." }
      ]
    },
    "company-profile": {
      title: "تصميم بروفايل الشركات (Company Profile)",
      fields: [
        { id: "brandName", label: "اسم الشركة الرسمي", type: "text", placeholder: "مثال: شركة إنماء للمقاولات العامة", required: true },
        { id: "businessType", label: "مجال عمل الشركة وقطاعها", type: "text", placeholder: "مثال: المقاولات والتطوير العقاري، الخدمات اللوجستية", required: true },
        { id: "pageCount", label: "عدد صفحات البروفايل التقريبية", type: "select", options: ["بروفايل سريع (4-8 صفحات)", "بروفايل متوسط (12-16 صفحة)", "بروفايل شامل (+20 صفحة)"], required: true },
        { id: "hasContent", label: "هل المحتوى النصي للبروفايل جاهز؟", type: "select", options: ["نعم، المحتوى جاهز بالكامل وسأرفقه", "لا، أود من فريق Logo Up كتابة وصياغة المحتوى باحترافية"], required: true },
        { id: "sections", label: "الأقسام الرئيسية المطلوبة بالبروفايل", type: "text", placeholder: "مثال: من نحن، رؤيتنا، كلمتنا، خدماتنا، مشاريعنا السابقة، تواصل معنا" }
      ]
    },
    "business-card": {
      title: "تصميم بزنس كارد (Business Card)",
      fields: [
        { id: "cardName", label: "الاسم المراد كتابته بالبطاقة", type: "text", placeholder: "مثال: م. أحمد عبد الرحمن", required: true },
        { id: "jobTitle", label: "المسمى الوظيفي والصفة", type: "text", placeholder: "مثال: الرئيس التنفيذي / المؤسس", required: true },
        { id: "contactInfo", label: "بيانات الاتصال (الهاتف، الإيميل، الموقع، وسائل التواصل)", type: "textarea", placeholder: "الرجاء كتابة البيانات بدقة كما تظهر بالبطاقة...", required: true },
        { id: "cardStyle", label: "نمط وتأثير الكارت المفضل", type: "select", options: ["مودرن ونظيف (Minimalist)", "ملكي فاخر مع تأثير مذهب", "ذو ملمس كربوني / تقني غامق", "شفاف ومبتكر"] },
        { id: "sides", label: "وجه كارت العمل المطلوب", type: "select", options: ["وجه واحد فقط", "وجهين (عربي وإنجليزي)", "وجهين بلغة واحدة لتفاصيل أكثر"] }
      ]
    },
    "packaging": {
      title: "تصميم التغليف والعلب (Packaging)",
      fields: [
        { id: "productName", label: "اسم المنتج وهويته", type: "text", placeholder: "مثال: شاي جافا السيلاني الأسود", required: true },
        { id: "packagingType", label: "نوع التغليف المطلوب تصميمه", type: "select", options: ["علبة كرتونية (Box)", "كيس ورقي أو بلاستيكي (Pouch)", "ملصق زجاجة أو برطمان (Label)", "تغليف هدايا فاخر مخصص"], required: true },
        { id: "dimensions", label: "أبعاد المنتج أو مقاسات الصندوق الفنية (إن وجد)", type: "text", placeholder: "الطول × العرض × الارتفاع بالـ مم أو سم" },
        { id: "requiredTexts", label: "النصوص والبيانات الإلزامية على العبوة", type: "textarea", placeholder: "المكونات، طريقة التحضير، الباركود، التحذيرات..." }
      ]
    },
    "web-development": {
      title: "تصميم وتطوير المواقع الفاخرة",
      fields: [
        { id: "webType", label: "نوع الموقع المطلوب", type: "select", options: ["موقع تعريفي للشركة (Corporate Website)", "متجر إلكتروني متكامل للبيع (E-Commerce)", "منصة حجز خدمات ومواعيد", "هبوط تسويقية مخصصة (Landing Page)"], required: true },
        { id: "pageCount", label: "عدد الصفحات التقريبية للموقع", type: "select", options: ["صفحة واحدة طويلة مع أقسام متتالية", "من 3 إلى 5 صفحات رئيسية", "من 6 إلى 10 صفحات شاملة", "أكثر من 10 صفحات وبلوق مدمج"], required: true },
        { id: "hasDashboard", label: "هل تحتاج لوحة تحكم ذكية لإدارة المحتوى؟", type: "select", options: ["نعم، أحتاج للتحكم بكل النصوص والصور والمنتجات", "لا، موقع ساكن ولا أحتاج للتغيير المستمر"], required: true },
        { id: "hasStore", label: "هل يتوفر متجر سلة مشتريات وبوابات دفع؟", type: "select", options: ["نعم، بوابات دفع فيزا ومدى وأبل باي ومتجر", "لا، موقع عرض وخدمات فقط"], required: true },
        { id: "hasLogin", label: "هل يتطلب الموقع نظام تسجيل دخول للمستخدمين؟", type: "select", options: ["نعم، حسابات مستخدمين ولوحة عميل", "لا، تصفح عام فقط"], required: true },
        { id: "competitors", label: "روابط مواقع منافسة أو ملهمة لك", type: "textarea", placeholder: "ضع روابط لمواقع تعجبك من حيث التصميم أو الفكرة..." },
        { id: "features", label: "المميزات الإضافية المطلوبة بالتفصيل", type: "textarea", placeholder: "مثال: ربط مع نظام شحن، دردشة حية واتساب، لغات متعددة (عربي/إنجليزي)..." }
      ]
    },
    "ui-ux": {
      title: "تصميم واجهات التطبيقات (UI/UX Design)",
      fields: [
        { id: "appName", label: "اسم التطبيق وفكرته الرئيسية", type: "text", placeholder: "مثال: تطبيق توصيل شحنات سريع", required: true },
        { id: "targetOS", label: "نظام التشغيل والمنصات المستهدفة", type: "select", options: ["تطبيق موبايل لنظام iOS و Android معا", "واجهات لوحة ويب معقدة (Web App)", "تطبيق لوحي مخصص"], required: true },
        { id: "screenCount", label: "عدد الشاشات المتوقع تصميمها", type: "select", options: ["من 1 إلى 5 شاشات تجريبية", "من 10 إلى 20 شاشة باقة متوسطة", "أكثر من 20 شاشة للمنصات الكبرى"], required: true },
        { id: "hasWireframe", label: "هل يتوفر رسم كروكي أو مخطط أولي (Wireframes)؟", type: "select", options: ["لا، أحتاج من فريق التصميم التخطيط من الصفر", "نعم، قمت برسم مبدئي وسأرفقه"], required: true },
        { id: "competitors", label: "تطبيقات ملهمة في تجربة الاستخدام", type: "textarea", placeholder: "تطبيقات تعجبك سلاستها وأسلوب واجهاتها..." }
      ]
    },
    "logo-animation": {
      title: "موشن لوجو سينمائي (Logo Animation)",
      fields: [
        { id: "brandName", label: "اسم البراند للشعار", type: "text", placeholder: "اسم الشعار المطلوب تحريكه", required: true },
        { id: "animationStyle", label: "نوع الحركة السينمائية المفضلة", type: "select", options: ["سينمائي غامض مع إضاءة خفية", "عصري مسطح وسريع (2D Minimalist)", "ثلاثي الأبعاد وتأثير ميتاليك معدني (3D)", "تحريك تايبوغرافي مرن ومرح"], required: true },
        { id: "hasSound", label: "هل تود إضافة مؤثرات صوتية وموسيقى مطابقة للتحريك؟", type: "select", options: ["نعم، مؤثرات صوتية راقية (SFX)", "لا، تحريك صامت تماماً"], required: true },
        { id: "aspectRatio", label: "مقاسات وأبعاد الفيديو المطلوبة", type: "select", options: ["مقاس يوتيوب العريض (16:9)", "مقاس إنستغرام وتيك توك الطولي (9:16)", "مقاس مربع لمنصات التواصل (1:1)", "جميع المقاسات لسهولة النشر"], required: true },
        { id: "animationIdeas", label: "أفكار أو تخيلات معينة للتحريك تود تنفيذها", type: "textarea", placeholder: "أخبرنا كيف تفضل أن يظهر الشعار من الفراغ..." }
      ]
    },
    "intro-outro": {
      title: "فيديو Intro / Outro احترافي",
      fields: [
        { id: "videoTitle", label: "عنوان الفيديو أو اسم القناة/الشركة", type: "text", placeholder: "العنوان الرئيسي الذي سيظهر بالفيديو", required: true },
        { id: "duration", label: "مدة الفيديو المطلوبة بالثواني", type: "select", options: ["فيديو قصير سريع (5-8 ثوانٍ)", "فيديو متوسط (10-15 ثانية)", "فيديو مخصص أطول"], required: true },
        { id: "videoStyle", label: "أسلوب وثيم الفيديو المفضل", type: "select", options: ["سينمائي وجرافيكس فخم", "تقني تكنولوجي حديث", "مؤسسي جاد وبسيط", "ألعاب ومؤثرات بصرية حماسية"] },
        { id: "texts", label: "العبارات المطلوب كتابتها داخل الفيديو", type: "textarea", placeholder: "مثال: اشترك الآن، موقعنا الإلكتروني، شعار لفظي..." }
      ]
    },
    "print-materials": {
      title: "تصميم المطبوعات الاحترافية",
      fields: [
        { id: "printType", label: "نوع المطبوعات المطلوبة", type: "select", options: ["كتيب أو بروشور تعريفي (Brochure)", "منيو طعام (Menu Folder)", "فلاير أو بوستر إعلاني (Flyer)", "لوحة رول أب للمعارض (Rollup Banner)"], required: true },
        { id: "dimensions", label: "المقاس والأبعاد الفنية للمطبوعات", type: "text", placeholder: "مثال: مقاس A4 مطوي، أو 85×200 سم للرول أب", required: true },
        { id: "printContent", label: "المحتوى النصي المطلوب طباعته بالكامل", type: "textarea", placeholder: "اكتب هنا جميع الكلمات والعناوين وقائمة الأسعار والخدمات المطلوبة بدقة...", required: true },
        { id: "readyToPrint", label: "هل تحتاج الملف جاهزاً تماماً للمطبعة بصيغة CMYK؟", type: "select", options: ["نعم، أحتاج للملف المصدر مع هوامش القص للطباعة الفورية", "لا، أريده للاستخدام الرقمي فقط"] }
      ]
    }
  };

  const currentService = servicesConfig[selectedServiceKey] || servicesConfig["logo-design"];

  // Handle color preset selection
  const handleColorSelect = (hex: string, listType: "preferred" | "avoid") => {
    if (listType === "preferred") {
      if (preferredColors.includes(hex)) {
        setPreferredColors(preferredColors.filter(c => c !== hex));
      } else {
        setPreferredColors([...preferredColors, hex]);
        setAvoidColors(avoidColors.filter(c => c !== hex));
      }
    } else {
      if (avoidColors.includes(hex)) {
        setAvoidColors(avoidColors.filter(c => c !== hex));
      } else {
        setAvoidColors([...avoidColors, hex]);
        setPreferredColors(preferredColors.filter(c => c !== hex));
      }
    }
  };

  // Simulating dragging files
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      uploadSimulate(files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      uploadSimulate(files);
    }
  };

  const uploadSimulate = (files: any[]) => {
    const items = files.map((f: any) => ({
      name: f.name,
      size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`,
      date: new Date().toLocaleDateString("ar-EG"),
      url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80" // Simulation URL
    }));
    setUploadedFiles(prev => [...prev, ...items]);
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  // Receipt upload simulator for payment step
  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setReceiptUploadError("حجم إيصال الدفع كبير جداً! الحد الأقصى 5 ميجابايت.");
        return;
      }
      setReceiptUploadError("");
      setReceiptFileName(file.name);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPaymentReceiptUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Dynamic AI Slogan & Ideas helper (simulated with creative intelligence)
  const generateAISuggestions = () => {
    setLoadingAI(true);
    setAiError("");
    setTimeout(() => {
      const brand = formValues["brandName"] || "علامتك التجارية";
      const activity = formValues["businessType"] || "نشاطك الإبداعي";
      setAiSlogans([
        `${brand} - الريادة في تفاصيل ${activity}`,
        `فلسفة جديدة في عالم ${activity} مع ${brand}`,
        `${brand}.. بساطة تجذب الأنظار وتدوم في الأذهان`
      ]);
      setLoadingAI(false);
    }, 1200);
  };

  const handleNextStep = () => {
    // Basic validation for Step 1
    if (step === 1) {
      let isStepValid = true;
      currentService.fields.forEach(field => {
        if (field.required && !formValues[field.id]) {
          isStepValid = false;
        }
      });
      if (!isStepValid) {
        alert("يرجى تعبئة جميع الحقول المطلوبة لضمان دقة التنفيذ الإبداعي.");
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
      alert("يرجى تسجيل الدخول أو إنشاء حساب أولاً لإرسال طلب المشروع وحفظه في لوحة تحكمك.");
      onNavigate("auth-login");
      return;
    }

    // Prepare description by aggregating all custom form answers beautifully!
    let aggregatedDesc = `### تفاصيل خدمة: ${currentService.title}\n\n`;
    currentService.fields.forEach(f => {
      const val = formValues[f.id];
      const valDisplay = Array.isArray(val) ? val.join("، ") : val || "غير محدد";
      aggregatedDesc += `* **${f.label}**: ${valDisplay}\n`;
    });

    if (preferredColors.length > 0) {
      aggregatedDesc += `* **الألوان المفضلة**: ${preferredColors.join(", ")}\n`;
    }
    if (avoidColors.length > 0) {
      aggregatedDesc += `* **ألوان يجب تجنبها**: ${avoidColors.join(", ")}\n`;
    }

    const firstFieldVal = formValues["brandName"] || formValues["videoTitle"] || formValues["cardName"] || "مشروع جديد";

    const newProject: Partial<Project> = {
      projectName: `${currentService.title} - ${firstFieldVal}`,
      brandName: firstFieldVal,
      businessType: formValues["businessType"] || formValues["webType"] || formValues["printType"] || "خدمة مخصصة",
      targetAudience: formValues["targetAudience"] || "الجمهور العام",
      country: "المملكة العربية السعودية",
      language: "العربية",
      description: aggregatedDesc,
      brandMessage: formValues["texts"] || formValues["requiredTexts"] || "يرجى الرجوع للتفاصيل",
      brandVision: formValues["values"] || "تواصل إبداعي متكامل",
      preferredColors,
      avoidColors,
      logoType: formValues["logoType"] || "غير متاح",
      designStyle: formValues["designStyle"] || formValues["cardStyle"] || formValues["videoStyle"] || "Apple Style الفاخر",
      fontType: "خطوط عربية كلاسيكية راقية تتناسب مع الهوية",
      hasPreviousLogo: formValues["hasWireframe"] || "لا",
      hasWebsite: formValues["hasStore"] || "لا",
      hasDomain: "نعم",
      hasSocial: "نعم",
      notes: notes || "لا توجد ملاحظات إضافية",
      deliverySpeed,
      contactMethod,
      paymentMethod,
      cashSenderNumber: (paymentMethod === "كاش" || paymentMethod === "إنستا باي") ? cashSenderNumber : undefined,
      paymentReceiptUrl: (paymentMethod === "كاش" || paymentMethod === "إنستا باي") ? paymentReceiptUrl : undefined,
      files: uploadedFiles
    };

    onSubmitProject(newProject);
  };

  return (
    <div id="service-wizard-page" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 text-right">
      
      {/* Back button */}
      <button 
        onClick={() => onNavigate("welcome")}
        className="mb-8 flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>العودة لشاشة اختيار الخدمات الفاخرة</span>
      </button>

      {/* Progress Stepper bar */}
      <div className="flex items-center justify-between mb-12 max-w-xl mx-auto px-2">
        {[1, 2, 3].map((num) => (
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
              {step > num ? <Check className="w-3.5 h-3.5 sm:w-4 h-4" /> : num}
            </div>
            {num < 3 && (
              <div
                className={`h-0.5 mx-2 sm:mx-4 flex-1 rounded-full transition-all duration-500 ${
                  step > num ? "bg-emerald-500" : "bg-slate-900"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="text-center mb-10">
        <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center justify-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-400 animate-pulse" />
          <span>تعبئة طلب: {currentService.title}</span>
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-lg mx-auto">
          الخطوة {step} من 3: {step === 1 ? "تفاصيل طلبك المخصص" : step === 2 ? "خيارات التسليم والمرفقات" : "تأكيد الطلب والدفع الفوري"}
        </p>
      </div>

      <div className="glass-premium rounded-3xl border border-slate-900 p-6 sm:p-10 relative overflow-hidden">
        
        {/* Step 1: Dynamic Form Fields based on Selected Service */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-900 pb-4 mb-6">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-blue-400" />
                المعطيات والخصائص الفنية اللازمة للعمل
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">يرجى كتابة أدق التفاصيل لنمنح علامتك تميزاً يليق بها.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {currentService.fields.map((field) => {
                const isFullWidth = field.type === "textarea" || field.id === "competitors" || field.id === "features";
                return (
                  <div key={field.id} className={`${isFullWidth ? "md:col-span-2" : ""}`}>
                    <label className="block text-xs font-bold text-slate-300 mb-2 pr-1 flex items-center gap-1.5">
                      <span>{field.label}</span>
                      {field.required && <span className="text-red-500 text-xs">*</span>}
                      {field.tooltip && (
                        <span className="group relative cursor-pointer text-slate-500 hover:text-slate-300 transition-colors">
                          <Info className="w-3.5 h-3.5" />
                          <span className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 w-48 p-2 bg-slate-950 border border-slate-800 text-[10px] text-slate-300 rounded-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity leading-relaxed shadow-xl z-20">
                            {field.tooltip}
                          </span>
                        </span>
                      )}
                    </label>

                    {field.type === "text" && (
                      <input
                        type="text"
                        required={field.required}
                        value={formValues[field.id] || ""}
                        onChange={(e) => setFormValues({ ...formValues, [field.id]: e.target.value })}
                        placeholder={field.placeholder}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-white rounded-2xl text-xs placeholder-slate-600 transition-all font-medium"
                      />
                    )}

                    {field.type === "textarea" && (
                      <textarea
                        required={field.required}
                        rows={4}
                        value={formValues[field.id] || ""}
                        onChange={(e) => setFormValues({ ...formValues, [field.id]: e.target.value })}
                        placeholder={field.placeholder}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-white rounded-2xl text-xs placeholder-slate-600 transition-all font-medium leading-relaxed"
                      />
                    )}

                    {field.type === "select" && (
                      <select
                        value={formValues[field.id] || ""}
                        required={field.required}
                        onChange={(e) => setFormValues({ ...formValues, [field.id]: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-slate-300 rounded-2xl text-xs transition-all font-medium"
                      >
                        <option value="">-- يرجى الاختيار --</option>
                        {field.options?.map((opt, idx) => (
                          <option key={idx} value={opt} className="bg-slate-950 text-white">{opt}</option>
                        ))}
                      </select>
                    )}

                    {field.type === "multiselect" && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                        {field.options?.map((opt, idx) => {
                          const currentArr = formValues[field.id] || [];
                          const isSelected = currentArr.includes(opt);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                const nextArr = isSelected 
                                  ? currentArr.filter((item: string) => item !== opt)
                                  : [...currentArr, opt];
                                setFormValues({ ...formValues, [field.id]: nextArr });
                              }}
                              className={`px-3 py-2.5 rounded-xl border text-right text-[10px] font-bold transition-all cursor-pointer ${
                                isSelected 
                                  ? "border-blue-600 bg-blue-500/10 text-white shadow-md shadow-blue-500/5" 
                                  : "border-slate-850 bg-slate-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-300"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Premium Colors palette picker */}
            <div className="border-t border-slate-900/60 pt-6 mt-8 space-y-4">
              <h4 className="text-xs font-bold text-slate-300">اختر لوحة الألوان المفضلة لمشروعك (إن وجد)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {colorPresets.map((color, idx) => {
                  const isPreferred = preferredColors.includes(color.hex);
                  const isAvoided = avoidColors.includes(color.hex);
                  return (
                    <div key={idx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-2xl flex flex-col items-center gap-2">
                      <div className="w-8 h-8 rounded-full border border-slate-850 shadow-inner" style={{ backgroundColor: color.hex }} />
                      <span className="text-[10px] font-bold text-slate-300 font-sans">{color.name}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleColorSelect(color.hex, "preferred")}
                          className={`px-2 py-1 text-[8px] font-bold rounded-lg cursor-pointer transition-colors ${
                            isPreferred ? "bg-blue-600 text-white" : "bg-slate-900 text-slate-500 hover:bg-slate-800"
                          }`}
                        >
                          مفضل
                        </button>
                        <button
                          type="button"
                          onClick={() => handleColorSelect(color.hex, "avoid")}
                          className={`px-2 py-1 text-[8px] font-bold rounded-lg cursor-pointer transition-colors ${
                            isAvoided ? "bg-red-600 text-white" : "bg-slate-900 text-slate-500 hover:bg-slate-800"
                          }`}
                        >
                          تجنب
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Assist Module for Name/Slogan help */}
            {(selectedServiceKey === "logo-design" || selectedServiceKey === "brand-identity") && (
              <div className="border-t border-slate-900/60 pt-6 mt-8">
                <div className="p-5 bg-gradient-to-tr from-blue-950/20 to-indigo-950/10 border border-blue-500/10 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
                    <h4 className="text-xs font-black text-white">مساعد صياغة الشعارات اللفظية (Slogans) الذكي</h4>
                  </div>
                  <p className="text-[10px] text-slate-400">إذا كنت تواجه صعوبة في العثور على شعار لفظي لبراندك، دع ذكاء Logo Up الاصطناعي يقترح عليك أفكاراً رنانة على الفور.</p>
                  
                  <button
                    type="button"
                    disabled={loadingAI}
                    onClick={generateAISuggestions}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl text-[10px] font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    {loadingAI ? "جاري التفكير الذكي..." : "توليد سلوجان بالذكاء الاصطناعي"}
                  </button>

                  {aiSlogans.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2 mt-3 text-right"
                    >
                      <span className="block text-[9px] font-bold text-blue-400 uppercase tracking-widest mb-1">المقترحات المقترحة:</span>
                      {aiSlogans.map((slogan, sIdx) => (
                        <div key={sIdx} className="text-xs text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-2" onClick={() => {
                          setFormValues({ ...formValues, texts: slogan });
                          alert("تم نسخ وتثبيت المقترح كشعار لفظي للمشروع!");
                        }}>
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{slogan}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Delivery, Files and Assets */}
        {step === 2 && (
          <div className="space-y-8">
            <div className="border-b border-slate-900 pb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                تحديد جدول التنفيذ ورفع المواد والأمثلة
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">ارفع شعار براندك الحالي، أو أمثلة تصاميم تعجبك، وحدد سرعة التسليم.</p>
            </div>

            {/* Drag & Drop File Upload Field */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-300 mb-1 pr-1">رفع الملفات والملهمات والمواد الداعمة</label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 relative ${
                  dragOver ? "border-blue-500 bg-blue-500/5 scale-[0.99]" : "border-slate-850 bg-slate-950/40 hover:border-slate-700"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-white transition-colors">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-300">قم بسحب وإفلات الملفات هنا، أو اضغط للتصفح اليدوي</p>
                  <p className="text-[10px] text-slate-500 mt-1">الحد الأقصى للملف: 20 ميجابايت. يدعم: AI, PSD, PDF, PNG, JPG, ZIP</p>
                </div>
                <input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>

              {/* Uploaded Files Queue */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2 max-w-xl">
                  <span className="block text-[10px] font-bold text-slate-400">الملفات التي سيتم إرفاقها بالمشروع ({uploadedFiles.length}):</span>
                  <div className="divide-y divide-slate-900 bg-slate-950/50 border border-slate-900 rounded-xl overflow-hidden">
                    {uploadedFiles.map((file, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between text-xs gap-3">
                        <div className="flex items-center gap-2 truncate">
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="text-slate-200 truncate font-mono">{file.name}</span>
                          <span className="text-[9px] text-slate-500 font-mono">({file.size})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          className="p-1.5 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Speed selection */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-300 pr-1">سرعة تنفيذ وتسليم المشروع</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { title: "طبيعي (5-7 أيام)", desc: "جدولة عادية، مثالية للمشاريع التي تبنى بروقان وروية.", price: "الرسوم العادية" },
                  { title: "مستعجل (3 أيام)", desc: "الأولوية لطلبك للعمل الفوري والتسليم السريع.", price: "+50% رسوم أولوية" },
                  { title: "فائق السرعة (48 ساعة)", desc: "فريق مخصص يعمل ليل نهار لإنهاء طلبك الفخم فوراً.", price: "+100% تسليم طوارئ" }
                ].map((speed, sIdx) => {
                  const isSelected = deliverySpeed === speed.title;
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => setDeliverySpeed(speed.title)}
                      className={`p-4 rounded-xl border text-right transition-all flex flex-col justify-between cursor-pointer ${
                        isSelected 
                          ? "border-blue-500 bg-blue-500/10 text-white" 
                          : "border-slate-850 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-white block mb-1">{speed.title}</span>
                        <span className="text-[10px] text-slate-400 leading-relaxed block">{speed.desc}</span>
                      </div>
                      <span className="text-[9px] font-bold text-blue-400 mt-3 block">{speed.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact Method selection */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-300 pr-1">طريقة التواصل المفضلة للمتابعة والتعديلات</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {["واتساب وإيميل", "الواتساب فقط", "الإيميل فقط"].map((method, mIdx) => (
                  <button
                    key={mIdx}
                    type="button"
                    onClick={() => setContactMethod(method)}
                    className={`p-3 rounded-xl border text-center transition-all text-xs font-bold cursor-pointer ${
                      contactMethod === method
                        ? "border-blue-500 bg-blue-500/10 text-white"
                        : "border-slate-850 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Additional general notes */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">هل توجد أي ملاحظات أو شروط إضافية تود إخبارنا بها؟</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اكتب أي معلومات إضافية تود من المصمم الانتباه إليها..."
                className="w-full px-4 py-3 bg-slate-950 border border-slate-850 focus:border-blue-500 focus:outline-none text-white rounded-2xl text-xs placeholder-slate-600 transition-all font-medium leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* Step 3: Payment & Checkout */}
        {step === 3 && (
          <div className="space-y-8">
            <div className="border-b border-slate-900 pb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-400" />
                طريقة سداد الدفعة الأولى أو الرسوم لتأكيد الحجز
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">اختر الطريقة الأنسب لك، وارفق إيصال التحويل لبدء العمل فوراً.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod("التواصل لاحقاً")}
                className={`p-4 rounded-xl border text-right transition-all flex flex-col gap-1 cursor-pointer ${
                  paymentMethod === "التواصل لاحقاً"
                    ? "border-blue-500 bg-blue-500/10 text-white"
                    : "border-slate-850 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                }`}
              >
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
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
                    : "border-slate-850 bg-slate-950/40 text-slate-400 hover:border-slate-700"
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
                    : "border-slate-850 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                }`}
              >
                <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  الدفع عبر تطبيق إنستا باي
                </span>
                <span className="text-[10px] text-slate-400 mt-1 leading-relaxed">قم بالتحويل البنكي الفوري عبر InstaPay وأرفق لقطة الشاشة لبدء العمل!</span>
              </button>
            </div>

            {/* Vodafone Cash & InstaPay Instructions */}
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
                    <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">إثبات التحويل (سكرين شوت لرسالة التحويل)</label>
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={handleReceiptUpload}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                      />
                      <div className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 hover:border-slate-700 rounded-xl text-slate-400 flex items-center justify-between transition-colors min-h-[46px]">
                        <span className="truncate max-w-[200px]">{receiptFileName || "اضغط لاختيار صورة الإيصال..."}</span>
                        <Upload className="w-4 h-4 text-slate-500" />
                      </div>
                    </div>
                    {receiptUploadError && <p className="text-[10px] text-red-500 mt-1">{receiptUploadError}</p>}
                  </div>
                </div>

                {/* Receipt Image Preview */}
                {paymentReceiptUrl && (
                  <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl flex items-center justify-between gap-3 max-w-sm mt-3">
                    <div className="flex items-center gap-2.5">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                        <img src={paymentReceiptUrl} alt="Receipt Preview" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-white">إيصال الدفع المرفق جاهز</span>
                        <span className="block text-[9px] text-slate-500 font-mono">تم التحميل محلياً بنجاح</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentReceiptUrl("");
                        setReceiptFileName("");
                      }}
                      className="p-1.5 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Double Check Info Alert */}
            <div className="flex gap-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl items-start">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">أعلى معايير الخصوصية والحماية بالمنصة</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">تخضع جميع مدفوعاتك وبياناتك الفنية لحماية مشفرة كاملة. يتم العمل على الهويات بإشراف مصممين بريميوم لضمان أعلى مستويات الابتكار.</p>
              </div>
            </div>
          </div>
        )}

        {/* Card Actions Navigation */}
        <div className="flex items-center justify-between border-t border-slate-900/60 pt-6 mt-8">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-xs rounded-xl border border-slate-800 transition-all flex items-center gap-2 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>التالي لمتابعة التسليم</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-bold text-xs rounded-xl shadow-xl shadow-blue-500/10 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>إرسال وتأكيد حجز مشروعك الفخم</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
