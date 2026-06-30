import React, { useState, useEffect, useRef } from "react";
import { User, Project, Ticket, WhatsAppNumber } from "../types";
import { ChevronLeft, Clock, Award, Shield, CheckCircle, FileText, Download, Send, Phone, MessageSquare, AlertCircle, Sparkles } from "lucide-react";

interface ProjectDetailsProps {
  currentUser: User;
  project: Project;
  tickets: Ticket[];
  onBack: () => void;
  onNavigate: (page: string) => void;
  onAddChatMessage: (ticketId: string, text: string) => Promise<void>;
  whatsappNumbers: WhatsAppNumber[];
  onUploadProjectFile: (projectId: string, fileName: string, fileSize: string) => void;
}

export default function ProjectDetails({
  currentUser,
  project,
  tickets,
  onBack,
  onNavigate,
  onAddChatMessage,
  whatsappNumbers,
  onUploadProjectFile
}: ProjectDetailsProps) {
  const [activeTab, setActiveTab] = useState<"details" | "timeline" | "chat" | "files">("details");
  const [chatMessage, setChatMessage] = useState("");
  const [selectedWa, setSelectedWa] = useState(whatsappNumbers[0]?.phone || "");
  
  // Simulated visual states for the chat
  const [isTyping, setIsTyping] = useState(false);
  const [chatFile, setChatFile] = useState<{ name: string; size: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Find or use a default ticket for this project's chat
  const projectTicket = tickets.find(t => t.projectId === project.id) || tickets[0];

  useEffect(() => {
    // Auto-scroll chat to bottom
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [projectTicket?.messages, activeTab]);

  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage && !chatFile) return;

    const messageText = chatFile 
      ? `📎 [ملف مرفق: ${chatFile.name} (${chatFile.size})] ${chatMessage}`
      : chatMessage;

    if (!projectTicket) {
      alert("يرجى فتح تذكرة دعم أو مراسلتنا لحل مشاكل هذا المشروع.");
      return;
    }

    setChatMessage("");
    setChatFile(null);
    setIsTyping(true);

    await onAddChatMessage(projectTicket.id, messageText);

    // Simulate typing feedback indicator
    setTimeout(() => {
      setIsTyping(false);
    }, 2000);
  };

  // Build the WhatsApp formatted message
  const triggerWhatsAppRedirect = () => {
    const waPhone = selectedWa.replace(/\s+/g, "");
    
    // Formatting fully comprehensive Arabic parameters beautifully
    const msg = `أهلاً ومرحباً بكم في Logo Up.
أنا العميل: *${currentUser.name}*
أود المتابعة بخصوص مشروعي المفتوح:

*رقم المشروع:* ${project.id}
*اسم البراند:* ${project.brandName}
*نوع النشاط:* ${project.businessType}
*الدولة:* ${project.country}
*سرعة التسليم المطلوبة:* ${project.deliverySpeed}
*ستايل التصميم المفضل:* ${project.designStyle}
*تفضيل الألوان:* ${project.preferredColors.join(", ") || "اختيار الذكاء الاصطناعي والمصمم"}
*حالة الطلب الحالية:* ${project.status}

يرجى مراجعة وتأكيد الخطوات القادمة. شكراً جزيلاً لجهودكم الراقية.`;

    const encodedMsg = encodeURIComponent(msg);
    const waUrl = `https://wa.me/${waPhone}?text=${encodedMsg}`;
    
    // Safe iframe popup handling
    window.open(waUrl, "_blank");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const name = file.name;
      const size = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
      onUploadProjectFile(project.id, name, size);
      alert(`تم رفع الملف المرجعي بنجاح: ${name}`);
    }
  };

  return (
    <div id="project-details-page" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 overflow-hidden flex flex-col">
      {/* Back to Dashboard */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 mb-6 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 text-xs font-bold transition-all cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 rotate-180" />
        <span>العودة للوحة التحكم</span>
      </button>

      {/* Hero Header Card */}
      <div className="glass-premium p-6 sm:p-8 rounded-3xl border border-slate-800 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold rounded-lg">
              {project.status}
            </span>
            <span className="text-xs text-slate-500 font-mono">رقم المشروع: {project.id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">{project.projectName}</h1>
          <p className="text-xs text-slate-400 mt-1">تاريخ إنشاء الطلب: {new Date(project.createdAt).toLocaleDateString("ar-EG")}</p>
        </div>

        {/* Progress and completion percentage gauge */}
        <div className="w-full sm:w-48 space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-400">
            <span>نسبة تقدم التصميم:</span>
            <span className="text-blue-400">{project.completionRate}%</span>
          </div>
          <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: `${project.completionRate}%` }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Tabs bar */}
        <div className="space-y-2 lg:col-span-1">
          <button
            onClick={() => setActiveTab("details")}
            className={`w-full p-3 text-xs font-bold text-right rounded-xl border transition-all cursor-pointer ${
              activeTab === "details" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            تفاصيل ومواصفات المشروع
          </button>
          
          <button
            onClick={() => setActiveTab("timeline")}
            className={`w-full p-3 text-xs font-bold text-right rounded-xl border transition-all cursor-pointer ${
              activeTab === "timeline" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            مخطط التنفيذ (Timeline)
          </button>

          <button
            onClick={() => setActiveTab("chat")}
            className={`w-full p-3 text-xs font-bold text-right rounded-xl border transition-all cursor-pointer ${
              activeTab === "chat" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            المحادثة المباشرة وتعديلاتي
          </button>

          <button
            onClick={() => setActiveTab("files")}
            className={`w-full p-3 text-xs font-bold text-right rounded-xl border transition-all cursor-pointer ${
              activeTab === "files" ? "bg-blue-600 border-blue-600 text-white" : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            تحميل الملفات النهائية ({project.files.length})
          </button>

          {/* Quick WhatsApp Support Trigger Box */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-900 space-y-4 pt-6">
            <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" />
              تواصل سريع عبر واتساب
            </h4>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              اختر الرقم وسيقوم النظام تلقائياً بنسخ كامل مواصفات مشروعك لإرسالها بضغطة زر.
            </p>

            <select
              value={selectedWa}
              onChange={(e) => setSelectedWa(e.target.value)}
              className="w-full p-2.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
            >
              {whatsappNumbers.map(n => (
                <option key={n.id} value={n.phone}>{n.name}</option>
              ))}
            </select>

            <button
              onClick={triggerWhatsAppRedirect}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>افتح WhatsApp الآن</span>
            </button>
          </div>
        </div>

        {/* Display Panel Content */}
        <div className="lg:col-span-3">
          
          {/* TAB 1: DETAILS */}
          {activeTab === "details" && (
            <div className="glass-premium p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="text-lg font-bold text-white border-r-3 border-blue-500 pr-2">مواصفات علامتك التجارية</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
                <div>
                  <span className="block text-slate-500 font-bold mb-1">الاسم التجاري (البراند):</span>
                  <span className="font-semibold text-white">{project.brandName || "غير محدد"}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">نوع النشاط والتخصص:</span>
                  <span className="font-semibold text-white">{project.businessType}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">الجمهور والمستهلك المستهدف:</span>
                  <span className="font-semibold text-white">{project.targetAudience}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">الدولة واللغة:</span>
                  <span className="font-semibold text-white">{project.country} • {project.language}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">نوع الشعار المفضل:</span>
                  <span className="font-semibold text-white">{project.logoType}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">الستايل الفني العام:</span>
                  <span className="font-semibold text-white">{project.designStyle}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">نوع الخطوط المرجحة:</span>
                  <span className="font-semibold text-white">{project.fontType}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-bold mb-1">سرعة تسليم ومستشار التواصل:</span>
                  <span className="font-semibold text-white">{project.deliverySpeed} • {project.contactMethod}</span>
                </div>
              </div>

              {project.paymentMethod && (
                <div className="pt-4 border-t border-slate-900/60">
                  <h3 className="text-sm font-bold text-white mb-3">حالة الدفع ورسوم الهوية</h3>
                  <div className="p-4 bg-[#0a0d16] border border-slate-850 rounded-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-slate-400">طريقة الدفع المختارة: </span>
                        <span className="font-bold text-white">
                          {project.paymentMethod === "كاش" 
                            ? "تحويل كاش فوري (فودافون كاش)" 
                            : project.paymentMethod === "إنستا باي"
                            ? "تحويل بنكي فوري (إنستا باي)"
                            : "التواصل لاحقاً لتحديد الدفع"}
                        </span>
                      </div>
                      {(project.paymentMethod === "كاش" || project.paymentMethod === "إنستا باي") && (
                        <div>
                          <span className="text-slate-400">
                            {project.paymentMethod === "كاش" ? "رقم الهاتف المحول منه: " : "الحساب / الرقم المحول منه: "}
                          </span>
                          <span className="font-bold text-blue-400 font-mono">{project.cashSenderNumber}</span>
                        </div>
                      )}
                    </div>

                    {(project.paymentMethod === "كاش" || project.paymentMethod === "إنستا باي") && project.paymentReceiptUrl && (
                      <div className="pt-2 border-t border-slate-900/40">
                        <span className="block text-[10px] font-bold text-slate-400 mb-2">إيصال الدفع المرفق (سكرين شوت):</span>
                        <div className="relative w-36 h-36 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60">
                          <img
                            src={project.paymentReceiptUrl}
                            alt="إيصال الدفع"
                            className="w-full h-full object-cover cursor-zoom-in"
                            onClick={() => {
                              const win = window.open();
                              if (win) {
                                win.document.write(`<img src="${project.paymentReceiptUrl}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                              }
                            }}
                          />
                        </div>
                        <p className="text-[8px] text-slate-500 mt-1">اضغط على الصورة لفتحها بالحجم الكامل</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Brand Strategy */}
              <div className="pt-4 border-t border-slate-900/60 space-y-4">
                <h3 className="text-sm font-bold text-white">الرسالة والرؤية الاستراتيجية</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-400">
                  <div className="p-4 bg-[#0a0d16] border border-slate-850 rounded-xl">
                    <p className="font-bold text-slate-300 mb-1">رسالة علامتك:</p>
                    <p className="italic">&ldquo;{project.brandMessage || "لم تحدد بعد"}&rdquo;</p>
                  </div>
                  <div className="p-4 bg-[#0a0d16] border border-slate-850 rounded-xl">
                    <p className="font-bold text-slate-300 mb-1">رؤية البراند وقيمه:</p>
                    <p className="italic">&ldquo;{project.brandVision || "لم تحدد بعد"}&rdquo;</p>
                  </div>
                </div>
              </div>

              {/* Color Balances */}
              <div className="pt-4 border-t border-slate-900/60 flex flex-wrap gap-12">
                <div>
                  <span className="block text-xs font-bold text-slate-500 mb-2">الألوان المرغوبة:</span>
                  <div className="flex gap-2">
                    {project.preferredColors.length === 0 ? (
                      <span className="text-xs text-slate-400">ترك خيار الألوان لخبراء المنصة</span>
                    ) : (
                      project.preferredColors.map((c, i) => (
                        <span key={i} className="px-3 py-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded-lg flex items-center gap-1.5 font-mono">
                          <span className="w-2.5 h-2.5 rounded-full border border-black inline-block" style={{ backgroundColor: c }} />
                          {c}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-500 mb-2">ألوان مستبعدة:</span>
                  <div className="flex gap-2">
                    {project.avoidColors.length === 0 ? (
                      <span className="text-xs text-slate-500">لا توجد ألوان مستبعدة</span>
                    ) : (
                      project.avoidColors.map((c, i) => (
                        <span key={i} className="px-3 py-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded-lg flex items-center gap-1.5 font-mono">
                          <span className="w-2.5 h-2.5 rounded-full border border-black inline-block" style={{ backgroundColor: c }} />
                          {c}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* AI Branding Integration if exists */}
              {project.aiBranding && (
                <div className="p-6 bg-gradient-to-tr from-blue-950/10 to-transparent border border-blue-500/10 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    المقترحات المعتمدة من مساعد الذكاء الاصطناعي بالمنصة
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-white mb-1.5">الـ Slogans المقترحة:</p>
                      <ul className="list-disc pr-4 space-y-1 text-slate-400">
                        {project.aiBranding.slogans.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="font-bold text-white mb-1.5">الشعارات البصرية والأفكار المفضلة:</p>
                      <ul className="list-disc pr-4 space-y-1 text-slate-400">
                        {project.aiBranding.logoIdeas.slice(0, 2).map((li, i) => <li key={i} className="line-clamp-2">{li}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TIMELINE */}
          {activeTab === "timeline" && (
            <div className="glass-premium p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-8">
              <h2 className="text-lg font-bold text-white border-r-3 border-blue-500 pr-2">تاريخ تقدم الطلب والخطوات الزمنية</h2>
              
              <div className="relative border-r-2 border-slate-900 mr-4 space-y-8 pb-4">
                {project.timeline.map((evt, idx) => (
                  <div key={idx} className="relative pr-8">
                    {/* Circle tracker flag */}
                    <div className={`absolute top-1 -right-[11px] w-5 h-5 rounded-full border-2 flex items-center justify-center bg-[#070b13] ${
                      evt.status === "completed" 
                        ? "border-emerald-500 text-emerald-500" 
                        : evt.status === "current" 
                        ? "border-blue-500 text-blue-500 animate-pulse" 
                        : "border-slate-800 text-slate-700"
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${
                        evt.status === "completed" ? "bg-emerald-500" : evt.status === "current" ? "bg-blue-500" : "bg-slate-900"
                      }`} />
                    </div>

                    <div className="space-y-1 text-right">
                      <span className={`text-[10px] font-bold ${
                        evt.status === "completed" ? "text-emerald-400" : evt.status === "current" ? "text-blue-400" : "text-slate-500"
                      }`}>
                        {evt.status === "completed" ? "مكتمل" : evt.status === "current" ? "الخطوة الحالية" : "انتظار"} • {evt.date}
                      </span>
                      <h4 className="text-sm font-bold text-white">{evt.title}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CHAT */}
          {activeTab === "chat" && (
            <div className="glass-premium p-4 sm:p-6 rounded-3xl border border-slate-800 h-[600px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                  <div>
                    <h3 className="text-sm font-bold text-white">دردشة الهوية البصرية والتعديلات</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">المصمم المعين: <span className="text-blue-400 font-semibold">{project.assignedDesigner}</span></p>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                    المصمم نشط الآن
                  </span>
                </div>
              </div>

              {/* Chat Message Board Scrollable */}
              <div className="flex-grow overflow-y-auto py-4 space-y-4 px-1 min-h-[300px]">
                {projectTicket ? (
                  projectTicket.messages.map((msg, idx) => {
                    const isMe = msg.sender === currentUser.id;
                    return (
                      <div key={idx} className={`flex ${isMe ? "justify-start" : "justify-end"} text-right`}>
                        <div className={`max-w-[75%] p-3.5 rounded-2xl ${
                          isMe 
                            ? "bg-blue-600 text-white rounded-tr-none" 
                            : "bg-slate-900/90 text-slate-200 rounded-tl-none border border-slate-850"
                        }`}>
                          <p className="text-[10px] font-extrabold mb-1 opacity-75">{isMe ? "أنا" : msg.senderName}</p>
                          <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                          
                          <div className="flex justify-end gap-1 items-center mt-1 text-[8px] opacity-60">
                            <span>{new Date(msg.createdAt).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" })}</span>
                            {!isMe && <span>• تم القراءة</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center text-slate-500 text-xs">
                    يرجى مراجعة لوحة الدعم الفني لفتح تذكرة نقاش أولاً.
                  </div>
                )}

                {/* Animated Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-end text-right">
                    <div className="bg-slate-900 border border-slate-850 p-3 rounded-2xl rounded-tl-none flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <span>جاري كتابة رد من المصمم المسؤول</span>
                      <span className="flex gap-1">
                        <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" />
                        <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Attachment preview box if exists */}
              {chatFile && (
                <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl mb-3 flex items-center justify-between text-xs text-slate-300 font-medium">
                  <span>📎 ملف مرفق: {chatFile.name} ({chatFile.size})</span>
                  <button onClick={() => setChatFile(null)} className="text-rose-400 text-[10px] hover:underline">إلغاء</button>
                </div>
              )}

              {/* Chat Send Form */}
              <form onSubmit={handleSendMessageSubmit} className="pt-3 border-t border-slate-900 flex items-center gap-3">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="اكتب رسالتك أو تعديلاتك المطلوبة هنا..."
                  className="flex-grow px-4 py-3 text-xs bg-slate-950 border border-slate-850 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />

                <input
                  type="file"
                  id="chat-file-input"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setChatFile({ name: e.target.files[0].name, size: `${(e.target.files[0].size/1024).toFixed(1)} KB` });
                    }
                  }}
                />
                <label
                  htmlFor="chat-file-input"
                  title="مرفقات وصور"
                  className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  📎
                </label>

                <button
                  type="submit"
                  className="p-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/10"
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: FILES */}
          {activeTab === "files" && (
            <div className="glass-premium p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white border-r-3 border-blue-500 pr-2">أصول وملفات الهوية النهائية المسلمة</h2>
                
                <input
                  type="file"
                  id="project-detail-upload"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <label
                  htmlFor="project-detail-upload"
                  className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  رفع ملف إضافي
                </label>
              </div>

              {project.files.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs border border-dashed border-slate-850 rounded-2xl bg-slate-950/20">
                  <FileText className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  لم يتم رفع ملفات مصدرية رسمية لمشروعك بعد. سيقوم المصمم برفعها مباشرة بمجرد اعتماد الهوية.
                </div>
              ) : (
                <div className="space-y-3">
                  {project.files.map((file, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-900 hover:border-slate-850 transition-all flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white line-clamp-1">{file.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">الحجم: {file.size} • تاريخ الرفع: {file.date || "٢٨-٠٦-٢٠٢٦"}</p>
                        </div>
                      </div>

                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); alert("جاري تحميل الملف المصدري للتصميم بالصيغة الأساسية..."); }}
                        className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl transition-colors cursor-pointer"
                        title="تحميل الملف"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
