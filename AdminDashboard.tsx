import React, { useState } from "react";
import { User, Project, Ticket, WhatsAppNumber, SiteSettings, AdCampaign, AdminStats } from "../types";
import { 
  LayoutDashboard, FolderKanban, Users, Phone, Settings, FileImage, ShieldCheck, 
  PlusCircle, Trash2, Edit, Check, AlertCircle, Ban, ArrowUpRight, TrendingUp, Sparkles, LogOut, Upload, Eye
} from "lucide-react";

interface AdminDashboardProps {
  currentUser: User;
  projects: Project[];
  users: User[];
  whatsappNumbers: WhatsAppNumber[];
  settings: SiteSettings;
  ads: AdCampaign[];
  stats: AdminStats;
  tickets: Ticket[];
  
  onUpdateProjectAdmin: (id: string, updates: Partial<Project>) => Promise<void>;
  onUpdateSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  onUpdateWhatsApp: (num: Partial<WhatsAppNumber>) => Promise<void>;
  onDeleteWhatsApp: (id: string) => Promise<void>;
  onUpdateAd: (ad: Partial<AdCampaign>) => Promise<void>;
  onDeleteAd: (id: string) => Promise<void>;
  onToggleUserStatus: (userId: string) => void;
  onDeleteProject?: (id: string) => Promise<void>;
  onDeleteUser?: (id: string) => Promise<void>;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  onSelectProject?: (proj: Project) => void;
}

export default function AdminDashboard({
  currentUser,
  projects,
  users,
  whatsappNumbers,
  settings,
  ads,
  stats,
  tickets,
  onUpdateProjectAdmin,
  onUpdateSettings,
  onUpdateWhatsApp,
  onDeleteWhatsApp,
  onUpdateAd,
  onDeleteAd,
  onToggleUserStatus,
  onDeleteProject,
  onDeleteUser,
  onNavigate,
  onLogout,
  onSelectProject
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "projects" | "users" | "whatsapp" | "customization" | "ads">("overview");

  // Project Editing State
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [pStatus, setPStatus] = useState("");
  const [pRate, setPRate] = useState(0);
  const [pDesigner, setPDesigner] = useState("");
  const [pFileName, setPFileName] = useState("");
  const [pTimeline, setPTimeline] = useState<any[]>([]);
  const [newTimelineTitle, setNewTimelineTitle] = useState("");
  const [newTimelineEmployee, setNewTimelineEmployee] = useState("");
  const [newTimelineNotes, setNewTimelineNotes] = useState("");

  const [sendWhatsAppAlert, setSendWhatsAppAlert] = useState(false);
  const [whatsAppTemplate, setWhatsAppTemplate] = useState("status_change");
  const [alertSuccessMsg, setAlertSuccessMsg] = useState("");

  // WhatsApp Editing State
  const [editingWaId, setEditingWaId] = useState<string | null>(null);
  const [waName, setWaName] = useState("");
  const [waPhone, setWaPhone] = useState("");
  const [waCountry, setWaCountry] = useState("");
  const [waService, setWaService] = useState("");
  const [waStatus, setWaStatus] = useState("نشط");
  const [waPriority, setWaPriority] = useState(1);
  const [waIsDefault, setWaIsDefault] = useState(false);
  const [showWaForm, setShowWaForm] = useState(false);
  const [deleteConfirmWaId, setDeleteConfirmWaId] = useState<string | null>(null);

  // Ad Campaign Editing State
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [deleteConfirmAdId, setDeleteConfirmAdId] = useState<string | null>(null);
  const [deleteConfirmProjId, setDeleteConfirmProjId] = useState<string | null>(null);
  const [deleteConfirmUserId, setDeleteConfirmUserId] = useState<string | null>(null);
  const [adTitle, setAdTitle] = useState("");
  const [adImage, setAdImage] = useState("");
  const [adPlacement, setAdPlacement] = useState("dashboard_top");
  const [adActive, setAdActive] = useState(true);
  const [showAdForm, setShowAdForm] = useState(false);

  // Site Customization Forms
  const [siteNameAr, setSiteNameAr] = useState(settings.siteNameAr);
  const [seoTitle, setSeoTitle] = useState(settings.seoTitle);
  const [seoDescription, setSeoDescription] = useState(settings.seoDescription);
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode);
  const [wizardWhatsappNumber, setWizardWhatsappNumber] = useState(settings.wizardWhatsappNumber || "201021748231");
  const [vodafoneCashNumber, setVodafoneCashNumber] = useState(settings.vodafoneCashNumber || "201021748231");
  const [instaPayId, setInstaPayId] = useState(settings.instaPayId || "logoup@instapay");
  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor || "#070b13");
  const [accentColor, setAccentColor] = useState(settings.accentColor || "#3B82F6");
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || "");
  const [contactPhone, setContactPhone] = useState(settings.contactPhone || "+201021748231");
  const [contactEmail, setContactEmail] = useState(settings.contactEmail || "info@logoup.com");
  const [contactAddress, setContactAddress] = useState(settings.contactAddress || "القاهرة، جمهورية مصر العربية");
  const [contactFacebook, setContactFacebook] = useState(settings.contactFacebook || "https://facebook.com");
  const [contactInstagram, setContactInstagram] = useState(settings.contactInstagram || "https://instagram.com");
  const [contactTwitter, setContactTwitter] = useState(settings.contactTwitter || "https://twitter.com");
  const [contactTikTok, setContactTikTok] = useState(settings.contactTikTok || "https://tiktok.com");
  const [customSuccess, setCustomSuccess] = useState("");

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("حجم الملف كبير جداً! يرجى اختيار صورة أقل من 5 ميجابايت.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLogoUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProjectSave = async (id: string) => {
    const updates: Partial<Project> = {
      status: pStatus,
      completionRate: pRate,
      assignedDesigner: pDesigner,
      timeline: pTimeline,
    };

    if (pFileName) {
      updates.files = [
        ...projects.find(p => p.id === id)!.files,
        { name: pFileName, size: "4.8 MB", url: "#", date: new Date().toLocaleDateString("ar-EG") }
      ];
    }

    await onUpdateProjectAdmin(id, updates);

    // If sendWhatsAppAlert is enabled, send the alert via the API!
    if (sendWhatsAppAlert) {
      let msgText = "";
      const projObj = projects.find(p => p.id === id)!;
      const clientUser = users.find(u => u.id === projObj.clientId);
      const clientName = clientUser ? clientUser.name : "عميلنا العزيز";
      
      if (whatsAppTemplate === "status_change") {
        msgText = `أهلاً بك أ. ${clientName}،\nيسعدنا إبلاغك بأنه تم تحديث حالة مشروعك "${projObj.projectName}" بنجاح إلى: *${pStatus}*.\nنسبة الإنجاز الحالية: ${pRate}%\nتابع تفاصيل المشروع والمسودات مباشرة من لوحة التحكم الخاصة بك.\nشكرًا لثقتك بـ Logo Up! 🚀`;
      } else {
        const latestStep = pTimeline[pTimeline.length - 1];
        msgText = `أهلاً بك أ. ${clientName}،\nيسعدنا إبلاغك بأن مشروعك "${projObj.projectName}" قد وصل لمرحلة جديدة في مخطط التنفيذ: *${latestStep ? latestStep.title : "مرحلة جديدة"}*.\nملاحظات المصمم: ${latestStep && latestStep.notes ? latestStep.notes : "جاري العمل بأعلى معايير الدقة"}\nيمكنك مراجعة التصاميم وطلب أي تعديلات من لوحة التحكم الخاصة بك.\nمع تحيات فريق Logo Up! ✨`;
      }

      try {
        const res = await fetch(`/api/projects/${id}/whatsapp-alert`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: msgText,
            templateName: whatsAppTemplate === "status_change" ? "تحديث حالة المشروع" : "تحديث خطة العمل (Timeline)",
            phone: clientUser ? clientUser.phone : undefined
          })
        });
        if (res.ok) {
          setAlertSuccessMsg("تم إرسال رسالة WhatsApp التلقائية للعميل بنجاح عبر الـ API!");
          setTimeout(() => setAlertSuccessMsg(""), 5000);
        }
      } catch (err) {
        console.error("Failed to trigger WhatsApp API alert:", err);
      }
    }

    setEditingProjectId(null);
    setPFileName("");
    alert("تم تحديث حالة وعناصر المشروع بنجاح!");
  };

  const handleWhatsAppSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateWhatsApp({
      id: editingWaId || undefined,
      name: waName,
      phone: waPhone,
      country: waCountry,
      service: waService,
      status: waStatus,
      priority: Number(waPriority),
      isDefault: waIsDefault
    });
    setEditingWaId(null);
    setShowWaForm(false);
    // clear fields
    setWaName(""); setWaPhone(""); setWaCountry(""); setWaService("");
  };

  const handleAdSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateAd({
      id: editingAdId || undefined,
      title: adTitle,
      image: adImage,
      placement: adPlacement,
      isActive: adActive,
      startDate: new Date().toISOString().split('T')[0],
      endDate: "2026-12-31"
    });
    setEditingAdId(null);
    setShowAdForm(false);
    setAdTitle(""); setAdImage("");
  };

  const handleCustomizationSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings({
      siteNameAr,
      seoTitle,
      seoDescription,
      maintenanceMode,
      wizardWhatsappNumber,
      vodafoneCashNumber,
      instaPayId,
      primaryColor,
      accentColor,
      logoUrl,
      contactPhone,
      contactEmail,
      contactAddress,
      contactFacebook,
      contactInstagram,
      contactTwitter,
      contactTikTok
    });
    setCustomSuccess("تم تحديث إعدادات النظام وخصائص الـ SEO الفاخرة بنجاح.");
    setTimeout(() => setCustomSuccess(""), 3000);
  };

  return (
    <div id="admin-dashboard-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
      {/* Admin Title Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-900 pb-6 mb-8 gap-4">
        <div>
          <span className="px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-full">
            Enterprise Admin Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">لوحة التحكم والمتابعة الفنية</h1>
          <p className="text-xs text-slate-400">إدارة طلبات الهويات البصرية، إعدادات الذكاء الاصطناعي، وشؤون العملاء بالكامل.</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onNavigate("home")}
            className="px-4 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-800 cursor-pointer"
          >
            الرئيسية للموقع
          </button>
          <button
            onClick={onLogout}
            className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold rounded-xl hover:bg-rose-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Admin Navigation Left Rails */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:flex lg:flex-col gap-2.5 lg:col-span-1">
          <button
            onClick={() => setActiveTab("overview")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "overview" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-blue-400" />
            <span>نظرة عامة وإحصائيات</span>
          </button>

          <button
            onClick={() => setActiveTab("projects")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "projects" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <FolderKanban className="w-4 h-4 text-indigo-400" />
            <span>إدارة المشاريع ({projects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "users" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4 text-emerald-400" />
            <span>إدارة الحسابات ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("whatsapp")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "whatsapp" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <Phone className="w-4 h-4 text-purple-400" />
            <span>أرقام الواتساب ({whatsappNumbers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("customization")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "customization" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <Settings className="w-4 h-4 text-amber-400" />
            <span>إعدادات وتخصيص الموقع</span>
          </button>

          <button
            onClick={() => setActiveTab("ads")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "ads" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <FileImage className="w-4 h-4 text-rose-400" />
            <span>إعلانات وعروض المنصة ({ads.length})</span>
          </button>
        </div>

        {/* Central Panel Content Area */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats Cards bento layout */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/40">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">إجمالي العملاء</p>
                  <p className="text-3xl font-black text-white mt-1">{stats.totalUsers}</p>
                </div>
                <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/40">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">إجمالي المشاريع</p>
                  <p className="text-3xl font-black text-blue-400 mt-1">{stats.totalProjects}</p>
                </div>
                <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/40">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">التذاكر النشطة</p>
                  <p className="text-3xl font-black text-amber-400 mt-1">{stats.activeTickets}</p>
                </div>
                <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950/40">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">إجمالي الأرباح</p>
                  <p className="text-3xl font-black text-emerald-400 mt-1 font-mono">${stats.revenues}</p>
                </div>
              </div>

              {/* Financial Traffic Progress Visualizer */}
              <div className="p-6 rounded-3xl border border-slate-900 bg-slate-950/40 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    مؤشر التدفق والمتابعة المالية (أرباح الشهور الأخيرة)
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">النمو: +12.4%</span>
                </div>
                
                {/* Clean Custom SVG Bar Chart */}
                <div className="h-48 flex items-end gap-6 pt-4 px-4 bg-slate-950 border border-slate-900 rounded-2xl justify-around relative">
                  <div className="absolute top-4 right-4 text-[10px] text-slate-500">أرباح الهويات البصرية والشعارات المقارنة</div>
                  
                  {[
                    { month: "يناير", val: 50 },
                    { month: "فبراير", val: 70 },
                    { month: "مارس", val: 90 },
                    { month: "أبريل", val: 60 },
                    { month: "مايو", val: 120 },
                    { month: "يونيو", val: 180 }
                  ].map((m, idx) => (
                    <div key={idx} className="flex flex-col items-center flex-grow max-w-[50px] group">
                      <span className="text-[9px] font-bold font-mono text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity mb-1">${m.val * 100}</span>
                      <div
                        className="w-full bg-gradient-to-t from-blue-600 via-indigo-600 to-emerald-500 rounded-t-lg transition-all duration-1000 group-hover:scale-x-105"
                        style={{ height: `${m.val}px` }}
                      />
                      <span className="text-[10px] text-slate-500 font-medium mt-2">{m.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest activity logs */}
              <div className="p-6 rounded-3xl border border-slate-900 bg-slate-950/40 space-y-3">
                <h3 className="text-sm font-bold text-white">سجل العمليات الأخير</h3>
                <div className="space-y-3">
                  {stats.latestActivities.map((act, idx) => (
                    <div key={idx} className="flex gap-3 text-xs border-b border-slate-900/40 pb-3 last:border-0 last:pb-0">
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                      <div className="flex-grow flex justify-between items-center gap-4">
                        <p className="text-slate-300 font-medium">{act.text}</p>
                        <span className="text-[10px] text-slate-500 font-mono">{act.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROJECTS MANAGEMENT */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-white">إدارة وتحديث طلبات العملاء</h2>

              {alertSuccessMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span>{alertSuccessMsg}</span>
                </div>
              )}

              <div className="space-y-4">
                {projects.map((proj) => {
                  const isEditing = editingProjectId === proj.id;
                  return (
                    <div key={proj.id} className="p-6 rounded-2xl border border-slate-900 bg-[#0c101b]/60 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-900">
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono">رقم المشروع: {proj.id}</span>
                          <h3 className="text-base font-bold text-white">{proj.projectName}</h3>
                          <p className="text-xs text-slate-400">العميل: عمر فاروق • النشاط: {proj.businessType}</p>
                        </div>

                        {!isEditing ? (
                          <div className="flex items-center gap-2">
                            {deleteConfirmProjId === proj.id ? (
                              <div className="flex items-center gap-1.5 bg-rose-950/40 border border-rose-900/50 p-1 rounded-lg animate-in fade-in zoom-in-95 duration-150">
                                <span className="text-[10px] font-bold text-rose-300 px-1">متأكد؟</span>
                                <button
                                  onClick={async () => {
                                    if (onDeleteProject) {
                                      await onDeleteProject(proj.id);
                                    }
                                    setDeleteConfirmProjId(null);
                                  }}
                                  className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold transition-colors cursor-pointer"
                                >
                                  تأكيد الحذف
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmProjId(null)}
                                  className="px-2 py-1 bg-slate-900 text-slate-400 hover:text-white rounded text-[10px] font-bold transition-colors cursor-pointer"
                                >
                                  إلغاء
                                </button>
                              </div>
                            ) : (
                              <>
                                {onSelectProject && (
                                  <button
                                    onClick={() => onSelectProject(proj)}
                                    className="px-3 py-1.5 bg-blue-950/40 hover:bg-blue-900/50 text-blue-400 hover:text-blue-300 rounded-lg border border-blue-900/25 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                    title="عرض المحادثة والملفات والـ Timeline"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>التفاصيل والمحادثة</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setEditingProjectId(proj.id);
                                    setPStatus(proj.status);
                                    setPRate(proj.completionRate);
                                    setPDesigner(proj.assignedDesigner);
                                    setPTimeline(proj.timeline || []);
                                    setSendWhatsAppAlert(false);
                                  }}
                                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg border border-slate-800 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                  <span>تعديل ومتابعة</span>
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmProjId(proj.id)}
                                  className="p-2 bg-rose-950/20 hover:bg-rose-950/50 text-rose-400 hover:text-rose-300 rounded-lg border border-rose-900/30 text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                                  title="حذف المشروع"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleProjectSave(proj.id)}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>حفظ التعديل</span>
                            </button>
                            <button
                              onClick={() => setEditingProjectId(null)}
                              className="px-3.5 py-1.5 bg-slate-900 text-slate-400 rounded-lg text-xs font-bold"
                            >
                              إلغاء
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Display values OR edit input values */}
                      {!isEditing ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-400">
                          <div>الحالة الحالية: <span className="text-blue-400 font-bold">{proj.status}</span></div>
                          <div>نسبة تقدم العمل: <span className="text-white font-bold">{proj.completionRate}%</span></div>
                          <div>المصمم المسؤول: <span className="text-white font-bold">{proj.assignedDesigner}</span></div>
                          <div>الملفات المرفقة: <span className="text-white font-bold">{proj.files.length} ملفات</span></div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold mb-1">تحديث الحالة</label>
                            <select
                              value={pStatus}
                              onChange={(e) => setPStatus(e.target.value)}
                              className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                            >
                              <option>قيد المراجعة</option>
                              <option>تم قبول الطلب</option>
                              <option>جاري التصميم</option>
                              <option>بانتظار مراجعة العميل</option>
                              <option>جاري تنفيذ التعديلات</option>
                              <option>تم الانتهاء</option>
                              <option>تم التسليم</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold mb-1">نسبة تقدم العمل (0-100)</label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={pRate}
                              onChange={(e) => setPRate(Number(e.target.value))}
                              className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold mb-1">تحديد المصمم المسؤول</label>
                            <input
                              type="text"
                              value={pDesigner}
                              onChange={(e) => setPDesigner(e.target.value)}
                              className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold mb-1">رفع ملف تصاميم نهائي (صيغة اسم الملف)</label>
                            <input
                              type="text"
                              value={pFileName}
                              onChange={(e) => setPFileName(e.target.value)}
                              placeholder="مثال: الشعار النهائي بالمتجهات.ai"
                              className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
                            />
                          </div>

                          <div className="col-span-1 sm:col-span-4 p-4 rounded-xl border border-slate-900 bg-slate-950/40 space-y-4 mt-2">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                                <FolderKanban className="w-4 h-4 text-blue-400" />
                                <span>الجدول الزمني ومراحل المشروع (Timeline)</span>
                              </h4>
                              <span className="text-[10px] text-slate-500">مراحل التنفيذ التفاعلية للعميل</span>
                            </div>

                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                              {pTimeline.map((step, sIdx) => (
                                <div key={sIdx} className="p-2.5 rounded-lg border border-slate-900 bg-slate-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className={`w-2 h-2 rounded-full ${
                                        step.status === "completed" ? "bg-emerald-500" : step.status === "current" ? "bg-blue-500 animate-pulse" : "bg-slate-800"
                                      }`} />
                                      <span className="font-bold text-slate-200">{step.title}</span>
                                      <span className="text-[10px] text-slate-500">({step.date})</span>
                                    </div>
                                    {step.notes && <p className="text-[10px] text-slate-400 font-mono">الوصف: {step.notes}</p>}
                                    {step.employeeName && <p className="text-[10px] text-slate-500">المسؤول: {step.employeeName}</p>}
                                  </div>

                                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                                    <select
                                      value={step.status}
                                      onChange={(e) => {
                                        const updated = [...pTimeline];
                                        updated[sIdx] = { ...step, status: e.target.value };
                                        setPTimeline(updated);
                                      }}
                                      className="p-1 bg-slate-900 border border-slate-800 rounded text-[10px] text-white focus:outline-none"
                                    >
                                      <option value="completed">مكتمل</option>
                                      <option value="current">الحالي</option>
                                      <option value="pending">انتظار</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPTimeline(pTimeline.filter((_, i) => i !== sIdx));
                                      }}
                                      className="p-1 bg-rose-950/20 text-rose-400 hover:text-rose-300 rounded hover:bg-rose-950/40 cursor-pointer"
                                      title="حذف المرحلة"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                              {pTimeline.length === 0 && (
                                <p className="text-[10px] text-slate-500 text-center py-2">لا توجد مراحل مضافة بعد لهذا المشروع.</p>
                              )}
                            </div>

                            <div className="p-3 bg-[#0a0d16] border border-slate-900 rounded-lg space-y-3">
                              <p className="text-[10px] font-bold text-slate-400">إضافة مرحلة جديدة للجدول الزمني</p>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  placeholder="عنوان المرحلة (مثال: تقديم النماذج الأولى)"
                                  value={newTimelineTitle}
                                  onChange={(e) => setNewTimelineTitle(e.target.value)}
                                  className="p-2 bg-slate-950 border border-slate-850 rounded text-xs text-white placeholder-slate-600"
                                />
                                <input
                                  type="text"
                                  placeholder="الموظف المسؤول (اختياري)"
                                  value={newTimelineEmployee}
                                  onChange={(e) => setNewTimelineEmployee(e.target.value)}
                                  className="p-2 bg-slate-950 border border-slate-850 rounded text-xs text-white placeholder-slate-600"
                                />
                                <input
                                  type="text"
                                  placeholder="ملاحظات / وصف المرحلة (اختياري)"
                                  value={newTimelineNotes}
                                  onChange={(e) => setNewTimelineNotes(e.target.value)}
                                  className="p-2 bg-slate-950 border border-slate-850 rounded text-xs text-white placeholder-slate-600"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!newTimelineTitle.trim()) return;
                                  const newStep = {
                                    title: newTimelineTitle,
                                    date: new Date().toLocaleDateString("ar-EG"),
                                    status: "current",
                                    employeeName: newTimelineEmployee || undefined,
                                    notes: newTimelineNotes || undefined
                                  };
                                  
                                  const updated = pTimeline.map(step => step.status === "current" ? { ...step, status: "completed" } : step);
                                  setPTimeline([...updated, newStep]);
                                  
                                  setNewTimelineTitle("");
                                  setNewTimelineEmployee("");
                                  setNewTimelineNotes("");
                                  
                                  setSendWhatsAppAlert(true);
                                  setWhatsAppTemplate("timeline_update");
                                }}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 self-start"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                <span>إضافة المرحلة وتحديث الحالي</span>
                              </button>
                            </div>
                          </div>

                          <div className="col-span-1 sm:col-span-4 p-4 rounded-xl border border-slate-900 bg-slate-950/40 space-y-3 mt-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id="send_wa"
                                checked={sendWhatsAppAlert}
                                onChange={(e) => setSendWhatsAppAlert(e.target.checked)}
                                className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                              <label htmlFor="send_wa" className="text-xs font-bold text-white cursor-pointer select-none">
                                تفعيل إرسال إشعار تلقائي عبر WhatsApp API للعميل عند حفظ التعديلات
                              </label>
                            </div>

                            {sendWhatsAppAlert && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
                                <div>
                                  <label className="block text-[10px] text-slate-400 font-bold mb-1">قالب الرسالة التلقائية</label>
                                  <select
                                    value={whatsAppTemplate}
                                    onChange={(e) => setWhatsAppTemplate(e.target.value)}
                                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                                  >
                                    <option value="status_change">تحديث حالة المشروع العامة (Status Change)</option>
                                    <option value="timeline_update">إشعار مرحلة جديدة في الـ Timeline (Timeline Step)</option>
                                  </select>
                                </div>

                                <div className="p-3 bg-slate-950 rounded-lg border border-slate-900 space-y-1">
                                  <span className="text-[10px] text-slate-500 font-bold block">معاينة الرسالة الافتراضية (Live API Template Preview)</span>
                                  <p className="text-[10px] text-emerald-400 whitespace-pre-line leading-relaxed font-mono">
                                    {whatsAppTemplate === "status_change" 
                                      ? `أهلاً بك أ. [اسم العميل]،\nتم تحديث حالة مشروعك "${proj.projectName}" بنجاح إلى: *${pStatus}*.\nنسبة الإنجاز الحالية: ${pRate}%\nتابع التفاصيل من لوحة التحكم. 🚀`
                                      : `أهلاً بك أ. [اسم العميل]،\nوصل مشروعك "${proj.projectName}" لمرحلة جديدة: *[عنوان المرحلة]*.\nملاحظات المصمم: [الوصف]\nتابع التفاصيل من لوحة التحكم. ✨`
                                    }
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {proj.paymentMethod && (
                        <div className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div>
                              <span className="text-slate-500 font-bold">طريقة الدفع: </span>
                              <span className="font-bold text-white">
                                {proj.paymentMethod === "كاش" 
                                  ? "💰 تحويل فودافون كاش" 
                                  : proj.paymentMethod === "إنستا باي"
                                  ? "⚡ تطبيق إنستا باي"
                                  : "⏱️ دفع لاحقاً / غير محدد"}
                              </span>
                            </div>
                            {(proj.paymentMethod === "كاش" || proj.paymentMethod === "إنستا باي") && (
                              <div>
                                <span className="text-slate-500 font-bold">
                                  {proj.paymentMethod === "كاش" ? "رقم الهاتف المحول منه: " : "الحساب / الرقم المحول منه: "}
                                </span>
                                <span className="font-bold text-blue-400 font-mono select-all">{proj.cashSenderNumber}</span>
                              </div>
                            )}
                          </div>
                          {(proj.paymentMethod === "كاش" || proj.paymentMethod === "إنستا باي") && proj.paymentReceiptUrl && (
                            <div className="pt-2 border-t border-slate-900/60">
                              <span className="block text-[10px] font-bold text-slate-500 mb-1.5">إيصال الدفع المرفق (سكرين شوت الدفع):</span>
                              <div className="relative w-28 h-28 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/40">
                                <img
                                  src={proj.paymentReceiptUrl}
                                  alt="إيصال الدفع"
                                  className="w-full h-full object-cover cursor-zoom-in"
                                  onClick={() => {
                                    const win = window.open();
                                    if (win) {
                                      win.document.write(`<img src="${proj.paymentReceiptUrl}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                                    }
                                  }}
                                />
                              </div>
                              <p className="text-[8px] text-slate-500 mt-1">اضغط على الصورة لفتح الإيصال بالحجم الكامل</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: CUSTOMERS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-white">شؤون وإدارة الحسابات والعملاء</h2>

              {/* Desktop view */}
              <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-900 bg-[#070b13]/40">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-900 text-slate-400 font-bold">
                      <th className="p-4">العميل</th>
                      <th className="p-4">البريد الإلكتروني</th>
                      <th className="p-4">الدور</th>
                      <th className="p-4">تاريخ التسجيل</th>
                      <th className="p-4 text-left">إجراءات الحساب</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 text-slate-300">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-900/40">
                        <td className="p-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-blue-400 font-bold shrink-0">
                            {u.name.charAt(0)}
                          </div>
                          <span className="font-bold text-white">{u.name}</span>
                        </td>
                        <td className="p-4 font-mono">{u.email}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.role === "super_admin" ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400"
                          }`}>
                            {u.role === "super_admin" ? "مدير نظام" : "عميل مسجل"}
                          </span>
                        </td>
                        <td className="p-4">{new Date(u.createdAt || Date.now()).toLocaleDateString("ar-EG")}</td>
                        <td className="p-4 text-left">
                          {u.role !== "super_admin" && (
                            <div className="flex items-center justify-end gap-2">
                              {deleteConfirmUserId === u.id ? (
                                <div className="flex items-center gap-1.5 bg-rose-950/40 border border-rose-900/50 p-1 rounded-lg animate-in fade-in zoom-in-95 duration-150">
                                  <span className="text-[10px] font-bold text-rose-300 px-1">حذف الحساب؟</span>
                                  <button
                                    onClick={async () => {
                                      if (onDeleteUser) {
                                        await onDeleteUser(u.id);
                                      }
                                      setDeleteConfirmUserId(null);
                                    }}
                                    className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[9px] font-bold transition-colors cursor-pointer"
                                  >
                                    تأكيد
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmUserId(null)}
                                    className="px-2 py-1 bg-slate-900 text-slate-400 hover:text-white rounded text-[9px] font-bold transition-colors cursor-pointer"
                                  >
                                    إلغاء
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => {
                                      onToggleUserStatus(u.id);
                                    }}
                                    className={`px-2.5 py-1 font-semibold text-[10px] rounded-lg cursor-pointer ${
                                      u.blocked 
                                        ? "bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400" 
                                        : "bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-400"
                                    }`}
                                  >
                                    {u.blocked ? "إلغاء الحظر" : "حظر الحساب"}
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmUserId(u.id)}
                                    className="p-1.5 bg-rose-950/20 hover:bg-rose-950/50 text-rose-400 hover:text-rose-300 rounded-lg border border-rose-900/30 text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                                    title="حذف الحساب"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile view */}
              <div className="md:hidden space-y-4">
                {users.map((u) => (
                  <div key={u.id} className="p-4 bg-[#070b13]/40 border border-slate-900 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center text-blue-400 font-bold shrink-0 text-xs">
                          {u.name.charAt(0)}
                        </div>
                        <span className="font-bold text-white text-xs">{u.name}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        u.role === "super_admin" ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400"
                      }`}>
                        {u.role === "super_admin" ? "مدير نظام" : "عميل"}
                      </span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <p className="text-slate-400 font-mono text-[10px]">{u.email}</p>
                      <p className="text-[10px] text-slate-500">التسجيل: {new Date(u.createdAt || Date.now()).toLocaleDateString("ar-EG")}</p>
                    </div>
                    {u.role !== "super_admin" && (
                      <div className="pt-2 border-t border-slate-900/60 flex items-center justify-end gap-2 text-left">
                        {deleteConfirmUserId === u.id ? (
                          <div className="flex items-center gap-1.5 bg-rose-950/40 border border-rose-900/50 p-1 rounded-lg animate-in fade-in zoom-in-95 duration-150">
                            <span className="text-[10px] font-bold text-rose-300 px-1">حذف الحساب؟</span>
                            <button
                              onClick={async () => {
                                if (onDeleteUser) {
                                  await onDeleteUser(u.id);
                                }
                                setDeleteConfirmUserId(null);
                              }}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[9px] font-bold transition-colors cursor-pointer"
                            >
                              تأكيد
                            </button>
                            <button
                              onClick={() => setDeleteConfirmUserId(null)}
                              className="px-2 py-1 bg-slate-900 text-slate-400 hover:text-white rounded text-[9px] font-bold transition-colors cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                onToggleUserStatus(u.id);
                              }}
                              className={`px-3 py-1.5 font-bold text-[10px] rounded-lg cursor-pointer active:scale-95 ${
                                u.blocked 
                                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" 
                                  : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                              }`}
                            >
                              {u.blocked ? "إلغاء الحظر" : "تعديل حالة الحظر"}
                            </button>
                            <button
                              onClick={() => setDeleteConfirmUserId(u.id)}
                              className="p-1.5 bg-rose-950/20 hover:bg-rose-950/50 text-rose-400 hover:text-rose-300 rounded-lg border border-rose-900/30 text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: WHATSAPP NUMBER MANAGER */}
          {activeTab === "whatsapp" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">إدارة قنوات التواصل والمسؤولين (WhatsApp)</h2>
                <button
                  onClick={() => {
                    setEditingWaId(null);
                    setShowWaForm(true);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>إضافة رقم تواصل</span>
                </button>
              </div>

              {/* Add / Edit Form WhatsApp Panel */}
              {showWaForm && (
                <form onSubmit={handleWhatsAppSave} className="p-6 bg-slate-950 border border-slate-900 rounded-2xl space-y-4 text-right">
                  <h3 className="text-sm font-bold text-white">{editingWaId ? "تعديل بيانات الرقم" : "إضافة مسؤول واتساب جديد"}</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">اسم المسؤول</label>
                      <input
                        type="text"
                        required
                        value={waName}
                        onChange={(e) => setWaName(e.target.value)}
                        placeholder="مثال: أ. أحمد (رئيس قسم الهويات)"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">رقم الواتساب بالصيغة الدولية</label>
                      <input
                        type="text"
                        required
                        value={waPhone}
                        onChange={(e) => setWaPhone(e.target.value)}
                        placeholder="مثال: +201000000001"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">نطاق الخدمة والدولة</label>
                      <input
                        type="text"
                        required
                        value={waCountry}
                        onChange={(e) => setWaCountry(e.target.value)}
                        placeholder="الخليج ومصر"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">تخصص المسؤول</label>
                      <input
                        type="text"
                        required
                        value={waService}
                        onChange={(e) => setWaService(e.target.value)}
                        placeholder="متابعة التعديلات الفنية"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">الحالة</label>
                      <select
                        value={waStatus}
                        onChange={(e) => setWaStatus(e.target.value)}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      >
                        <option>نشط</option>
                        <option>غير نشط</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 pt-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="wa-is-default"
                        checked={waIsDefault}
                        onChange={(e) => setWaIsDefault(e.target.checked)}
                        className="w-4 h-4 text-blue-500 bg-slate-900 border-slate-800 rounded"
                      />
                      <label htmlFor="wa-is-default" className="text-xs text-slate-300 cursor-pointer">تعيين كرقم التواصل الافتراضي بالمنصة</label>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 ml-2">أولوية الظهور:</label>
                      <input
                        type="number"
                        min={1}
                        value={waPriority}
                        onChange={(e) => setWaPriority(Number(e.target.value))}
                        className="w-16 p-1 bg-slate-900 border border-slate-800 text-xs text-white text-center rounded-md"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl">حفظ</button>
                    <button type="button" onClick={() => setShowWaForm(false)} className="px-5 py-2.5 bg-slate-900 text-slate-400 font-bold text-xs rounded-xl">إلغاء</button>
                  </div>
                </form>
              )}

              {/* Numbers list */}
              <div className="space-y-3">
                {whatsappNumbers.map((num) => (
                  <div key={num.id} className="p-4 rounded-xl border border-slate-900 bg-slate-950/40 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{num.name}</span>
                        {num.isDefault && <span className="px-2 py-0.5 bg-blue-500/15 border border-blue-500/25 text-blue-400 text-[9px] font-bold rounded">الافتراضي</span>}
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${num.status === "نشط" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-400"}`}>{num.status}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-1">{num.phone} • الدولة: {num.country}</p>
                      <p className="text-[11px] text-slate-500">التخصص: {num.service}</p>
                    </div>

                    <div className="flex gap-2 items-center">
                      <button
                        onClick={() => {
                          setEditingWaId(num.id);
                          setWaName(num.name);
                          setWaPhone(num.phone);
                          setWaCountry(num.country);
                          setWaService(num.service);
                          setWaStatus(num.status);
                          setWaPriority(num.priority);
                          setWaIsDefault(num.isDefault);
                          setShowWaForm(true);
                        }}
                        className="p-2 hover:bg-slate-900 text-slate-300 rounded-lg cursor-pointer"
                        title="تعديل"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      
                      {deleteConfirmWaId === num.id ? (
                        <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-lg border border-rose-500/20">
                          <button
                            onClick={() => {
                              onDeleteWhatsApp(num.id);
                              setDeleteConfirmWaId(null);
                            }}
                            className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold rounded cursor-pointer"
                          >
                            تأكيد الحذف ⚠️
                          </button>
                          <button
                            onClick={() => setDeleteConfirmWaId(null)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] rounded cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmWaId(num.id)}
                          className="p-2 hover:bg-rose-500/10 text-rose-400 rounded-lg cursor-pointer"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: WEBSITE CUSTOMIZATION PANEL */}
          {activeTab === "customization" && (
            <form onSubmit={handleCustomizationSave} className="glass-premium p-6 sm:p-8 rounded-2xl border border-slate-850 space-y-6 text-right">
              <h2 className="text-lg font-bold text-white border-r-3 border-amber-500 pr-2">تخصيص معايير وهوية موقع Logo Up</h2>

              {customSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>{customSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">اسم الموقع باللغة العربية</label>
                  <input
                    type="text"
                    required
                    value={siteNameAr}
                    onChange={(e) => setSiteNameAr(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">تفعيل وضع الصيانة Maintenance Mode</label>
                  <select
                    value={maintenanceMode ? "true" : "false"}
                    onChange={(e) => setMaintenanceMode(e.target.value === "true")}
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none"
                  >
                    <option value="false">نشط ومتاح للجميع (الوضع الطبيعي)</option>
                    <option value="true">وضع الصيانة قيد العمل (إيقاف واجهة العميل)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">شعار الموقع (Logo Website)</label>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-slate-950/60 border border-slate-900 rounded-2xl">
                    {logoUrl ? (
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <img
                          src={logoUrl}
                          alt="Current Logo"
                          className="w-16 h-16 object-contain bg-slate-900 p-2 rounded-xl border border-slate-800"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={() => setLogoUrl("")}
                          className="px-2 py-1 text-[10px] font-bold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-md transition-all cursor-pointer"
                        >
                          إزالة الشعار
                        </button>
                      </div>
                    ) : (
                      <div className="w-16 h-16 flex items-center justify-center bg-slate-900 rounded-xl border border-dashed border-slate-800 text-slate-500 text-[10px] shrink-0 font-bold">
                        لا يوجد شعار
                      </div>
                    )}

                    <div className="flex-1 w-full">
                      <label className="relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-850 hover:border-blue-500/40 rounded-xl cursor-pointer bg-slate-950 hover:bg-slate-900/40 transition-all duration-300">
                        <div className="flex flex-col items-center justify-center pt-4 pb-4 px-4 text-center">
                          <Upload className="w-5 h-5 text-slate-400 mb-1" />
                          <p className="text-xs text-slate-300 font-bold">اضغط هنا لرفع اللوجو من جهازك</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">PNG, JPG, SVG (بحد أقصى 5 ميجابايت)</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2">شعار مخصص ليظهر في الهيدر العلوي، الفوتر، وصفحة اللودر عند فتح الموقع.</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-900/60 space-y-4">
                <h3 className="text-sm font-bold text-white">إعدادات التحويل المباشر للواتساب، الكاش، وإنستا باي والألوان</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رقم واتساب تحويل طلبات اللوجو</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: 201021748231"
                      value={wizardWhatsappNumber}
                      onChange={(e) => setWizardWhatsappNumber(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">رقم الواتساب لتحويل العميل إليه بعد خطوات المعالج.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رقم فودافون كاش للدفع المباشر</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: 201021748231"
                      value={vodafoneCashNumber}
                      onChange={(e) => setVodafoneCashNumber(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">الرقم الذي يقوم العميل بتحويل كاش إليه لإتمام الدفع الفوري.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">عنوان الدفع إنستا باي (InstaPay IPA)</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: logoup@instapay"
                      value={instaPayId}
                      onChange={(e) => setInstaPayId(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">معرّف إنستا باي المالي لاستلام المدفوعات البنكية الفورية.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">اللون الأساسي للموقع</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-12 h-10 p-1 bg-slate-950 border border-slate-850 rounded-xl cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        required
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="flex-1 px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white font-mono text-left"
                        dir="ltr"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">اللون الأساسي للخلفيات والصفحات.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">اللون الفرعي والتأثيرات (Accent Color)</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="w-12 h-10 p-1 bg-slate-950 border border-slate-850 rounded-xl cursor-pointer"
                      />
                      <input
                        type="text"
                        required
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="flex-1 px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white font-mono text-left"
                        dir="ltr"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">لون الأزرار، التمييز، والنصوص الفاخرة (مثال: #3B82F6).</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-900/60 space-y-4">
                <h3 className="text-sm font-bold text-white">خيارات تهيئة محركات البحث (SEO Premium Setup)</h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Meta Title (العنوان الرئيسي لمحرك البحث)</label>
                  <input
                    type="text"
                    required
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Meta Description (وصف محرك البحث)</label>
                  <textarea
                    rows={3}
                    required
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white leading-relaxed"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-900/60 space-y-4">
                <h3 className="text-sm font-bold text-white">بيانات ومعلومات "اتصل بنا" وحسابات التواصل الاجتماعي</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رقم هاتف / واتساب التواصل</label>
                    <input
                      type="text"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">البريد الإلكتروني للاتصال</label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">العنوان / الموقع الجغرافي</label>
                    <input
                      type="text"
                      required
                      value={contactAddress}
                      onChange={(e) => setContactAddress(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رابط حساب فيسبوك Facebook</label>
                    <input
                      type="text"
                      value={contactFacebook}
                      onChange={(e) => setContactFacebook(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                      placeholder="https://facebook.com/your-page"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رابط حساب إنستغرام Instagram</label>
                    <input
                      type="text"
                      value={contactInstagram}
                      onChange={(e) => setContactInstagram(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                      placeholder="https://instagram.com/your-profile"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رابط حساب تويتر Twitter / X</label>
                    <input
                      type="text"
                      value={contactTwitter}
                      onChange={(e) => setContactTwitter(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                      placeholder="https://twitter.com/your-handle"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">رابط حساب تيك توك TikTok</label>
                    <input
                      type="text"
                      value={contactTikTok}
                      onChange={(e) => setContactTikTok(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white text-left font-mono"
                      dir="ltr"
                      placeholder="https://tiktok.com/@your-profile"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
              >
                تحديث وحفظ خيارات المنصة الفاخرة
              </button>
            </form>
          )}

          {/* TAB 6: ADVERT CAMPAIGN MANAGER */}
          {activeTab === "ads" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">إدارة الحملات الإعلانية ومساحات العروض الترويجية</h2>
                <button
                  onClick={() => {
                    setEditingAdId(null);
                    setShowAdForm(true);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>إضافة حملة إعلانية</span>
                </button>
              </div>

              {showAdForm && (
                <form onSubmit={handleAdSave} className="p-6 bg-slate-950 border border-slate-900 rounded-2xl space-y-4 text-right">
                  <h3 className="text-sm font-bold text-white">{editingAdId ? "تعديل بيانات الإعلان" : "إنشاء حملة إعلانية ترويجية"}</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">عنوان العرض الترويجي</label>
                      <input
                        type="text"
                        required
                        value={adTitle}
                        onChange={(e) => setAdTitle(e.target.value)}
                        placeholder="خصم ٢٠٪ على باقة الهوية المتكاملة بمناسبة الصيف"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">رابط صورة البانر (إعلان مستطيل)</label>
                      <input
                        type="text"
                        required
                        value={adImage}
                        onChange={(e) => setAdImage(e.target.value)}
                        placeholder="https://picsum.photos/seed/banner/800/200"
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">مكان الظهور بالموقع</label>
                      <select
                        value={adPlacement}
                        onChange={(e) => setAdPlacement(e.target.value)}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      >
                        <option value="dashboard_top">أعلى لوحة التحكم بالعميل</option>
                        <option value="sidebar">القائمة الجانبية</option>
                        <option value="footer">الفوتر السفلي</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 font-bold mb-1">حالة الحملة الإعلانية</label>
                      <select
                        value={adActive ? "true" : "false"}
                        onChange={(e) => setAdActive(e.target.value === "true")}
                        className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      >
                        <option value="true">نشطة وتتلقى الانطباعات والنقرات</option>
                        <option value="false">متوقفة مؤقتاً</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl">حفظ الإعلان</button>
                    <button type="button" onClick={() => setShowAdForm(false)} className="px-5 py-2.5 bg-slate-900 text-slate-400 font-bold text-xs rounded-xl">إلغاء</button>
                  </div>
                </form>
              )}

              {/* Ads List queue */}
              <div className="space-y-4">
                {ads.map((ad) => (
                  <div key={ad.id} className="p-4 rounded-xl border border-slate-900 bg-slate-950/40 space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-900/60">
                      <div>
                        <h4 className="text-xs font-bold text-white">{ad.title}</h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">الظهور: {ad.placement} • الحالة: {ad.isActive ? "نشط" : "متوقف"}</p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingAdId(ad.id);
                            setAdTitle(ad.title);
                            setAdImage(ad.image);
                            setAdPlacement(ad.placement);
                            setAdActive(ad.isActive);
                            setShowAdForm(true);
                          }}
                          className="p-1.5 hover:bg-slate-900 text-slate-300 rounded-lg cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        {deleteConfirmAdId === ad.id ? (
                          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded border border-rose-500/20">
                            <button
                              onClick={() => {
                                onDeleteAd(ad.id);
                                setDeleteConfirmAdId(null);
                              }}
                              className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white text-[9px] font-bold rounded cursor-pointer"
                            >
                              حذف ⚠️
                            </button>
                            <button
                              onClick={() => setDeleteConfirmAdId(null)}
                              className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[9px] rounded cursor-pointer"
                            >
                              لا
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmAdId(ad.id)}
                            className="p-1.5 hover:bg-rose-500/15 text-rose-400 rounded-lg cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="aspect-[4/1] rounded-lg overflow-hidden bg-slate-900">
                      <img src={ad.image} alt={ad.title} className="w-full h-full object-cover" />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 text-center text-[10px] text-slate-400 font-mono">
                      <div className="p-2 bg-slate-900 rounded-lg">إجمالي المشاهدات: <span className="text-white font-bold">{ad.views}</span></div>
                      <div className="p-2 bg-slate-900 rounded-lg">إجمالي النقرات: <span className="text-emerald-400 font-bold">{ad.clicks}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
