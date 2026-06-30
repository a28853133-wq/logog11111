import React, { useState, useEffect } from "react";
import { User, Project, Ticket, SiteSettings } from "../types";
import { LayoutDashboard, FolderOpen, Bell, MessageCircle, FileText, Settings, Key, AlertCircle, PlusCircle, ArrowLeft, Clock, ExternalLink, Check, CreditCard, Wallet, Smartphone, Upload, Trash2, X } from "lucide-react";

interface ClientDashboardProps {
  currentUser: User;
  onNavigate: (page: string) => void;
  projects: Project[];
  tickets: Ticket[];
  onSelectProject: (id: string) => void;
  onSelectTicket: (id: string) => void;
  onCreateTicket: (ticket: { projectId?: string; projectName?: string; subject: string; message: string }) => Promise<void>;
  onUpdateProfile: (name: string, avatar: string) => void;
  settings?: SiteSettings;
  onRefreshProjects?: () => Promise<void>;
  notifications?: any[];
}

export default function ClientDashboard({
  currentUser,
  onNavigate,
  projects,
  tickets,
  onSelectProject,
  onSelectTicket,
  onCreateTicket,
  onUpdateProfile,
  settings,
  onRefreshProjects,
  notifications = []
}: ClientDashboardProps) {
  const [activeTab, setActiveTab] = useState<"projects" | "tickets" | "invoices" | "profile" | "payment-proof">("projects");
  const [editingName, setEditingName] = useState(currentUser.name);
  const [editingAvatar, setEditingAvatar] = useState(currentUser.avatar);
  const [password, setPassword] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  // Payment proof states
  const [paymentProofProjectId, setPaymentProofProjectId] = useState("");
  const [proofPaymentMethod, setProofPaymentMethod] = useState<"كاش" | "إنستا باي">("كاش");
  const [proofSenderDetail, setProofSenderDetail] = useState("");
  const [proofReceiptUrl, setProofReceiptUrl] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [proofUploadError, setProofUploadError] = useState("");
  const [proofSuccessMessage, setProofSuccessMessage] = useState("");
  const [proofSubmitting, setProofSubmitting] = useState(false);

  // New Confirmation Modal states
  const [isConfirmProofModalOpen, setIsConfirmProofModalOpen] = useState(false);
  const [confirmPaymentMethod, setConfirmPaymentMethod] = useState<"كاش" | "إنستا باي">("كاش");

  // Initialize selected project if the user goes to the tab
  useEffect(() => {
    if (projects.length > 0 && !paymentProofProjectId) {
      setPaymentProofProjectId(projects[0].id);
    }
  }, [projects]);

  // Ticket creation states
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [ticketProject, setTicketProject] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketLoading, setTicketLoading] = useState(false);

  // Invoices mock
  const invoices = [
    { id: "INV-2026-001", description: "باقة الهوية المتكاملة - تطبيق زاد", amount: "$350", date: "2026-06-28", status: "مدفوعة" },
    { id: "INV-2026-002", description: "باقة الشعار الفاخر - مقهى سدر", amount: "$120", date: "2026-06-15", status: "مدفوعة" }
  ];

  const handleProofReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setProofUploadError("");
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setProofUploadError("حجم الصورة كبير جداً! الحد الأقصى المسموح به هو 5 ميجابايت.");
        return;
      }
      setProofFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setProofReceiptUrl(event.target.result as string);
        }
      };
      reader.onerror = () => {
        setProofUploadError("حدث خطأ أثناء قراءة ملف الصورة.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPaymentProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentProofProjectId) {
      setProofUploadError("يرجى اختيار مشروع مرتبط بالدفعة.");
      return;
    }
    if (!proofSenderDetail) {
      setProofUploadError(
        proofPaymentMethod === "كاش" 
          ? "يرجى كتابة رقم الهاتف المحول منه." 
          : "يرجى كتابة اسم الحساب المحول منه."
      );
      return;
    }
    if (!proofReceiptUrl) {
      setProofUploadError("يرجى رفع صورة إيصال التحويل (سكرين شوت).");
      return;
    }

    setConfirmPaymentMethod(proofPaymentMethod);
    setIsConfirmProofModalOpen(true);
  };

  const handleConfirmAndSendPaymentProof = async () => {
    setIsConfirmProofModalOpen(false);
    setProofSubmitting(true);
    setProofUploadError("");
    
    try {
      const response = await fetch(`/api/projects/${paymentProofProjectId}/payment-proof`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentMethod: confirmPaymentMethod,
          cashSenderNumber: proofSenderDetail,
          paymentReceiptUrl: proofReceiptUrl,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setProofSuccessMessage("تم رفع إثبات الدفع بنجاح! تم ربط الإيصال بالطلب وتحديث حالة المشروع تلقائياً إلى قيد المراجعة.");
        
        // Refresh projects list
        if (onRefreshProjects) {
          await onRefreshProjects();
        }

        // Reset fields
        setProofSenderDetail("");
        setProofReceiptUrl("");
        setProofFileName("");
        
        // Auto navigate back to projects list after 3 seconds
        setTimeout(() => {
          setProofSuccessMessage("");
          setActiveTab("projects");
        }, 3000);
      } else {
        setProofUploadError(data.error || "فشل رفع إثبات الدفع.");
      }
    } catch (err) {
      console.error(err);
      setProofUploadError("حدث خطأ في الاتصال بالخادم.");
    } finally {
      setProofSubmitting(false);
    }
  };

  const handleUpdateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(editingName, editingAvatar);
    setProfileSuccess("تم تحديث معلومات الحساب بنجاح.");
    setTimeout(() => setProfileSuccess(""), 3000);
  };

  const handleCreateTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;
    setTicketLoading(true);

    const proj = projects.find(p => p.id === ticketProject);

    await onCreateTicket({
      projectId: ticketProject,
      projectName: proj ? proj.projectName : "عام",
      subject: ticketSubject,
      message: ticketMessage
    });

    setTicketLoading(false);
    setShowNewTicketModal(false);
    setTicketSubject("");
    setTicketMessage("");
    setActiveTab("tickets");
  };

  return (
    <div id="client-dashboard-page" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 overflow-hidden flex flex-col">
      {/* Dashboard Grid Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full border-2 border-blue-500/30 bg-slate-950 flex items-center justify-center text-blue-400 font-bold text-2xl shrink-0">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <span className="px-2.5 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-full">حساب العميل المميز</span>
            <h1 className="text-2xl font-extrabold text-white mt-1">{currentUser.name}</h1>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{currentUser.email}</p>
          </div>
        </div>

        <button
          onClick={() => onNavigate("wizard")}
          className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>إنشاء مشروع جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation Tabs */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveTab("projects")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "projects"
                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10"
                : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            <FolderOpen className="w-4.5 h-4.5 shrink-0" />
            <span>مشاريعي ({projects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("tickets")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "tickets"
                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10"
                : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            <MessageCircle className="w-4.5 h-4.5 shrink-0" />
            <span>الدعم والتذاكر ({tickets.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("invoices")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "invoices"
                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10"
                : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText className="w-4.5 h-4.5 shrink-0" />
            <span>الفواتير والمالية ({invoices.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("payment-proof")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "payment-proof"
                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10"
                : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            <CreditCard className="w-4.5 h-4.5 shrink-0" />
            <span>إرسال إثبات الدفع 💳</span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-right flex items-center gap-3 border transition-all cursor-pointer ${
              activeTab === "profile"
                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10"
                : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Settings className="w-4.5 h-4.5 shrink-0" />
            <span>إعدادات الحساب</span>
          </button>
        </div>

        {/* Central Display Content Panel */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: PROJECTS */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">إحصائيات تتبع مشاريع الهوية</h2>
                <span className="text-xs text-slate-500">تم جلب البيانات من الخادم بنجاح</span>
              </div>

              {projects.length === 0 ? (
                <div className="p-12 text-center rounded-3xl border border-dashed border-slate-800 bg-[#0d1322]/20">
                  <FolderOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-sm font-bold text-slate-300">لم تقم بإنشاء أي مشروع بعد</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                    ابدأ مشروعك الآن واملأ نموذج الهوية، لتباشر فرق التصميم المتخصصة العمل فوراً.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      onClick={() => onSelectProject(proj.id)}
                      className="group cursor-pointer rounded-2xl border border-slate-900 bg-slate-950/40 hover:border-blue-500/30 p-6 transition-all shadow-lg flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-3">
                          <span className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-lg">
                            {proj.status}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">رقم الطلب: {proj.id}</span>
                        </div>

                        <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                          {proj.projectName}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-4">
                          نوع النشاط: {proj.businessType} • المظهر: {proj.designStyle}
                        </p>
                      </div>

                      <div className="space-y-3.5 pt-4 border-t border-slate-900/60">
                        {/* Completion rate progress bar */}
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                            <span>نسبة الإنجاز:</span>
                            <span className="text-blue-400">{proj.completionRate}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${proj.completionRate}%` }} />
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-500">
                          <span>المسؤول: {proj.assignedDesigner}</span>
                          <span className="text-blue-400 group-hover:translate-x-1 transition-transform">تتبع الطلب الشات ←</span>
                        </div>

                        {!proj.paymentReceiptUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPaymentProofProjectId(proj.id);
                              setActiveTab("payment-proof");
                            }}
                            className="w-full py-2 px-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 text-[10px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            تأكيد الدفع ورفع الإيصال الكاش / إنستا باي
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Notification Alerts Queue inside project panel */}
              <div className="p-6 bg-[#0a0d16] border border-slate-850 rounded-2xl">
                <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500 animate-swing" />
                  آخر الإشعارات والتحديثات
                </h3>
                <div className="space-y-3">
                  {notifications.map((notif, idx) => (
                    <div key={idx} className="flex gap-3 text-xs leading-relaxed border-b border-slate-900/60 pb-3 last:border-b-0 last:pb-0">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                      <div>
                        <p className="text-slate-300">{notif.text}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {notif.time && notif.time.includes('-') && notif.time.includes('T')
                            ? `${new Date(notif.time).toLocaleDateString('ar-EG')} ${new Date(notif.time).toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})}`
                            : notif.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SUPPORT TICKETS */}
          {activeTab === "tickets" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">تذاكر الدعم والطلبات المفتوحة</h2>
                <button
                  onClick={() => setShowNewTicketModal(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>فتح تذكرة جديدة</span>
                </button>
              </div>

              {tickets.length === 0 ? (
                <div className="p-12 text-center rounded-3xl border border-dashed border-slate-800 bg-[#0d1322]/20">
                  <MessageCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-sm font-bold text-slate-300">لا توجد تذاكر دعم نشطة</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                    هل تحتاج إلى استفسار فني أو متابعة التعديلات مع المصمم؟ افتح تذكرة جديدة وسيجيبك الدعم فوراً.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => onSelectTicket(t.id)}
                      className="p-5 rounded-xl border border-slate-900 bg-slate-950/40 hover:border-slate-800 transition-all flex items-center justify-between cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md ${
                            t.status === "مفتوح" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-500"
                          }`}>
                            {t.status}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">رقم التذكرة: {t.id}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white">{t.subject}</h4>
                        <p className="text-xs text-slate-400">المشروع المرتبط: <span className="text-slate-300">{t.projectName}</span></p>
                      </div>

                      <div className="text-left">
                        <span className="text-[10px] text-slate-500 block mb-1">الرسائل: {t.messages.length}</span>
                        <span className="text-[10px] text-blue-400 font-bold hover:underline">متابعة ←</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INVOICES */}
          {activeTab === "invoices" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-white">سجل الدفع والاشتراكات المالية</h2>
              
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-900 bg-[#070b13]/40">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-900 text-slate-400 font-bold">
                      <th className="p-4">رقم الفاتورة</th>
                      <th className="p-4">تفاصيل الطلب والخدمة</th>
                      <th className="p-4">التاريخ</th>
                      <th className="p-4">القيمة الإجمالية</th>
                      <th className="p-4 text-left">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 text-slate-300">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-900/40">
                        <td className="p-4 font-mono text-slate-400">{inv.id}</td>
                        <td className="p-4 font-semibold text-white">{inv.description}</td>
                        <td className="p-4">{inv.date}</td>
                        <td className="p-4 text-emerald-400 font-mono font-bold">{inv.amount}</td>
                        <td className="p-4 text-left">
                          <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md font-bold text-[10px]">
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-4">
                {invoices.map((inv) => (
                  <div key={inv.id} className="p-4 bg-[#070b13]/40 border border-slate-900 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                      <span className="text-[10px] text-slate-500 font-mono">رقم الفاتورة: {inv.id}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md font-bold text-[9px]">
                        {inv.status}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-white">{inv.description}</p>
                      <div className="flex items-center justify-between pt-1 text-[10px]">
                        <span className="text-slate-400">{inv.date}</span>
                        <span className="text-emerald-400 font-mono font-bold text-xs">{inv.amount}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PAYMENT PROOF */}
          {activeTab === "payment-proof" && (
            <div className="glass-premium p-6 sm:p-8 rounded-2xl border border-slate-850 space-y-6">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-bold text-white">إرسال إثبات الدفع ورسوم الهوية البصرية</h2>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed pr-1">
                قم برفع إيصال التحويل (لقطة الشاشة) الخاص بالمحفظة الكاش أو تطبيق إنستا باي لربطه بطلبك مباشرة. بمجرد رفع الإيصال بنجاح، سيتم تحديث حالة طلبك للبدء في التصميم فوراً.
              </p>

              {proofSuccessMessage && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2 pr-1 animate-pulse">
                  <Check className="w-5 h-5" />
                  <span className="font-bold">{proofSuccessMessage}</span>
                </div>
              )}

              {proofUploadError && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2 pr-1">
                  <AlertCircle className="w-5 h-5" />
                  <span className="font-semibold">{proofUploadError}</span>
                </div>
              )}

              {projects.length === 0 ? (
                <div className="p-12 text-center rounded-3xl border border-dashed border-slate-800 bg-[#0d1322]/20">
                  <FolderOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-sm font-bold text-slate-300">لا توجد مشاريع مسجلة في حسابك</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                    يجب إنشاء طلب مشروع أولاً لتتمكن من إرفاق لقطة شاشة لإثبات الدفع.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitPaymentProof} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">اختر المشروع المرتبط بالدفعة</label>
                      <select
                        value={paymentProofProjectId}
                        onChange={(e) => setPaymentProofProjectId(e.target.value)}
                        className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                      >
                        <option value="">-- اختر المشروع --</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.projectName} (رقم الطلب: {p.id})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">طريقة التحويل المستخدمة</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setProofPaymentMethod("كاش")}
                          className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            proofPaymentMethod === "كاش"
                              ? "border-blue-500 bg-blue-500/10 text-white"
                              : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                          }`}
                        >
                          <Smartphone className="w-4 h-4" />
                          محفظة كاش (فودافون كاش)
                        </button>
                        <button
                          type="button"
                          onClick={() => setProofPaymentMethod("إنستا باي")}
                          className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            proofPaymentMethod === "إنستا باي"
                              ? "border-blue-500 bg-blue-500/10 text-white"
                              : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                          }`}
                        >
                          <Wallet className="w-4 h-4" />
                          تطبيق إنستا باي (InstaPay)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Informational Guidelines container */}
                  <div className="p-5 bg-blue-600/5 border border-blue-500/10 rounded-2xl space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-950/80 border border-slate-850 rounded-xl">
                      {proofPaymentMethod === "كاش" ? (
                        <>
                          <div>
                            <p className="text-xs font-bold text-slate-400">قم بتحويل الرسوم إلى رقم فودافون كاش التالي:</p>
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
                            <p className="text-xs font-bold text-slate-400">قم بالتحويل عبر تطبيق InstaPay إلى العنوان التالي:</p>
                            <p className="text-sm font-black text-white mt-1 select-all font-mono tracking-wider">
                              {settings?.instaPayId || "logoup@instapay"}
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-lg flex items-center gap-1 shrink-0">
                            <Wallet className="w-3.5 h-3.5" />
                            InstaPay العنوان نشط
                          </span>
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">
                          {proofPaymentMethod === "كاش" 
                            ? "رقم الهاتف المحول منه (محفظتك الكاش)" 
                            : "اسم الحساب أو الرقم المحول منه (على إنستا باي)"}
                        </label>
                        <input
                          type="text"
                          required
                          value={proofSenderDetail}
                          onChange={(e) => setProofSenderDetail(e.target.value)}
                          placeholder={proofPaymentMethod === "كاش" ? "مثال: 01012345678" : "مثال: أحمد محمد / 0101234"}
                          className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">لقطة شاشة لإيصال التحويل (سكرين الدفع)</label>
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProofReceiptUpload}
                            id="proof-receipt-upload-input"
                            className="hidden"
                          />
                          <label
                            htmlFor="proof-receipt-upload-input"
                            className="w-full px-4 py-3 bg-slate-950 border border-slate-850 hover:border-slate-700 text-slate-400 text-xs font-bold rounded-xl flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <span className="line-clamp-1">{proofFileName || "اختر صورة الإيصال..."}</span>
                            <Upload className="w-4 h-4 text-slate-500" />
                          </label>
                        </div>
                      </div>
                    </div>

                    {proofReceiptUrl && (
                      <div className="pt-2">
                        <p className="text-[10px] font-bold text-slate-400 mb-2 pr-1">معاينة الإيصال المرفق:</p>
                        <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60 flex items-center justify-center">
                          <img
                            src={proofReceiptUrl}
                            alt="إيصال الدفع"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setProofReceiptUrl("");
                              setProofFileName("");
                            }}
                            className="absolute top-1 right-1 p-1 bg-slate-950/80 hover:bg-rose-600 text-white rounded-md transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      disabled={proofSubmitting}
                      className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
                    >
                      {proofSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>جاري رفع البيانات وتأكيد الدفع...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>إرسال إثبات الدفع وتأكيد الحجز</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE SETTINGS */}
          {activeTab === "profile" && (
            <div className="glass-premium p-6 sm:p-8 rounded-2xl border border-slate-850">
              <h2 className="text-lg font-bold text-white mb-6">إعدادات ملفك الشخصي</h2>

              {profileSuccess && (
                <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfileSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">الاسم بالكامل</label>
                    <input
                      type="text"
                      required
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">البريد الإلكتروني (غير قابل للتعديل)</label>
                  <input
                    type="email"
                    disabled
                    value={currentUser.email}
                    className="w-full px-4 py-3 text-xs bg-slate-950/40 border border-slate-900 rounded-xl text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">تعديل كلمة المرور</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="اتركها فارغة إذا لم تود تغييرها"
                    className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  حفظ التعديلات الحالية
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* NEW SUPPORT TICKET MODAL */}
      {showNewTicketModal && (
        <div id="new-ticket-dialog" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="max-w-md w-full bg-[#0b0f19] border border-slate-800 p-6 sm:p-8 rounded-3xl glow-blue text-right space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-blue-400" />
              فتح تذكرة دعم جديدة
            </h3>

            <form onSubmit={handleCreateTicketSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">المشروع المرتبط بالتذكرة</label>
                <select
                  value={ticketProject}
                  onChange={(e) => setTicketProject(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">استفسار عام (بدون مشروع)</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.projectName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">موضوع التذكرة</label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="مثال: طلب استعجال المسودات أو تعديل الألوان"
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 pr-1">الرسالة والاستفسار</label>
                <textarea
                  required
                  rows={4}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="يرجى كتابة جميع التفاصيل والملاحظات هنا بالتفصيل الممكن..."
                  className="w-full px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={ticketLoading}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  {ticketLoading ? "جاري إنشاء التذكرة..." : "إرسال التذكرة"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-5 py-3 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-800 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Payment Receipt Upload */}
      {isConfirmProofModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            onClick={() => setIsConfirmProofModalOpen(false)}
          />
          
          {/* Modal Container */}
          <div className="relative w-full max-w-md bg-[#0b0f19] border border-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl text-right overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-black text-white">تأكيد إثبات الدفع والتحويل</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsConfirmProofModalOpen(false)}
                className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-blue-600/5 border border-blue-500/10 rounded-2xl text-xs space-y-2.5">
                <p className="text-slate-400">يرجى التأكد من اختيار وسيلة الدفع التي قمت بالتحويل من خلالها لضمان مطابقة وتدقيق البيانات بشكل صحيح:</p>
                
                {/* Visual summary */}
                <div className="pt-2 border-t border-slate-900/60 space-y-1.5">
                  <div>
                    <span className="text-[10px] text-slate-500 block">المشروع المرتبط:</span>
                    <span className="font-bold text-white text-xs">
                      {projects.find(p => p.id === paymentProofProjectId)?.projectName || "مشروع غير معروف"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">تفاصيل المرسل:</span>
                    <span className="font-bold text-white font-mono text-xs">{proofSenderDetail}</span>
                  </div>
                  {proofFileName && (
                    <div>
                      <span className="text-[10px] text-slate-500 block">اسم ملف الإيصال المرفق:</span>
                      <span className="font-bold text-blue-400 text-xs truncate block">{proofFileName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Method Explicit Selector inside Modal */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300 pr-1">وسيلة الدفع المستخدمة فعلياً:</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmPaymentMethod("كاش")}
                    className={`p-3.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      confirmPaymentMethod === "كاش"
                        ? "border-emerald-500 bg-emerald-500/10 text-white"
                        : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4" />
                      <span>محفظة كاش (فودافون كاش)</span>
                    </div>
                    {confirmPaymentMethod === "كاش" && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmPaymentMethod("إنستا باي")}
                    className={`p-3.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      confirmPaymentMethod === "إنستا باي"
                        ? "border-emerald-500 bg-emerald-500/10 text-white"
                        : "border-slate-850 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4" />
                      <span>تطبيق إنستا باي (InstaPay)</span>
                    </div>
                    {confirmPaymentMethod === "إنستا باي" && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>
                </div>
              </div>

              {/* Confirmation Action buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleConfirmAndSendPaymentProof}
                  className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/10 active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>تأكيد الإرسال والتدقيق</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmProofModalOpen(false)}
                  className="px-5 py-3.5 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-800 cursor-pointer active:scale-95"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
