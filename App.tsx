import { useState, useEffect } from "react";
import { User, Project, Ticket, WhatsAppNumber, SiteSettings, AdCampaign, AdminStats, PortfolioItem, BlogItem } from "./types";
import Splash from "./components/Splash";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Wizard from "./components/Wizard";
import Auth from "./components/Auth";
import ClientDashboard from "./components/ClientDashboard";
import AdminDashboard from "./components/AdminDashboard";
import ProjectDetails from "./components/ProjectDetails";
import Contact from "./components/Contact";
import WelcomeServices from "./components/WelcomeServices";
import ServiceWizard from "./components/ServiceWizard";
import FloatingSmartButton from "./components/FloatingSmartButton";
import { AlertCircle, Flame, Check, Info } from "lucide-react";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState<string>("home");
  const [selectedServiceKey, setSelectedServiceKey] = useState<string>("logo-design");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // DB Shared State
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [whatsappNumbers, setWhatsappNumbers] = useState<WhatsAppNumber[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Selection states
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<PortfolioItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Initial Fetch Setup
  useEffect(() => {
    async function loadInitialData() {
      try {
        // Fetch Settings
        const settingsRes = await fetch("/api/settings");
        const settingsData = await settingsRes.json();
        setSiteSettings(settingsData);

        // Fetch WhatsApp list
        const waRes = await fetch("/api/whatsapp-numbers");
        const waData = await waRes.json();
        setWhatsappNumbers(waData);

        // Fetch Portfolio
        const portRes = await fetch("/api/portfolio");
        const portData = await portRes.json();
        setPortfolio(portData);

        // Fetch Blogs
        const blogsRes = await fetch("/api/blogs");
        const blogsData = await blogsRes.json();
        setBlogs(blogsData);

        // Fetch Ads
        const adsRes = await fetch("/api/ads");
        const adsData = await adsRes.json();
        setAds(adsData);

        // Restore active user session from localStorage
        const storedUser = localStorage.getItem("logoup_session");
        if (storedUser) {
          const userObj = JSON.parse(storedUser);
          setCurrentUser(userObj);
          
          // Load user-specific projects & tickets
          await loadUserSubData(userObj);
        }

        // Fetch Admin specific stats & users list
        const adminStatsRes = await fetch("/api/admin/stats");
        const adminStatsData = await adminStatsRes.json();
        setAdminStats(adminStatsData);

        // Load complete users list from the server
        const usersListRes = await fetch("/api/admin/users");
        if (usersListRes.ok) {
          const usersListData = await usersListRes.json();
          setUsers(usersListData);
        } else {
          setUsers([
            { id: "admin-1", name: "المدير العام", email: "admin@logoup.com", role: "super_admin", avatar: "https://picsum.photos/seed/admin/200/200" },
            { id: "client-1", name: "عمر فاروق", email: "omar@example.com", role: "client", avatar: "https://picsum.photos/seed/omar/200/200" }
          ]);
        }

      } catch (err) {
        console.error("Failed to load initial full-stack data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Sync document title with site settings
  useEffect(() => {
    if (siteSettings) {
      document.title = siteSettings.siteNameAr || "Logo Up";
    }
  }, [siteSettings]);

  // Real-Time WebSocket Channel Sync with automatic Polling Fallback
  useEffect(() => {
    if (!currentUser) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    let socket: WebSocket | null = null;
    let reconnectTimer: any = null;
    let fallbackPollTimer: any = null;
    let isConnected = false;

    const connect = () => {
      // Connect to WebSocket with clean, non-disruptive error trapping
      try {
        socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          isConnected = true;
          // Clear fallback polling since WS is active
          if (fallbackPollTimer) {
            clearInterval(fallbackPollTimer);
            fallbackPollTimer = null;
          }
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.type === "NEW_NOTIFICATION") {
              if (data.targetUserId === currentUser.id) {
                setNotifications(prev => {
                  if (prev.some(n => n.id === data.notification.id)) return prev;
                  return [data.notification, ...prev];
                });
              }
            } else if (data.type === "NOTIFICATION_READ") {
              setNotifications(prev => prev.map(n => n.id === data.notificationId ? { ...n, read: true } : n));
            } else if (data.type === "PROJECT_CREATED" || data.type === "PROJECT_UPDATED") {
              loadUserSubData(currentUser);
              if (selectedProject && selectedProject.id === data.projectId) {
                setSelectedProject(data.project);
              }
            } else if (data.type === "TICKET_UPDATED") {
              setTickets(prev => prev.map(t => t.id === data.ticketId ? data.ticket : t));
            }
          } catch (err) {
            // Quiet parsing fallback
          }
        };

        socket.onclose = () => {
          isConnected = false;
          triggerFallbackPolling();
          reconnectTimer = setTimeout(connect, 6000);
        };

        socket.onerror = () => {
          // Silent catch to prevent console exceptions, trigger fallback
          isConnected = false;
          triggerFallbackPolling();
          socket?.close();
        };
      } catch (e) {
        isConnected = false;
        triggerFallbackPolling();
      }
    };

    const triggerFallbackPolling = () => {
      if (fallbackPollTimer) return;
      // High-performance polling every 4 seconds as a bulletproof real-time fallback
      fallbackPollTimer = setInterval(() => {
        loadUserSubData(currentUser);
      }, 4000);
    };

    // Initial connection attempt
    connect();

    // Start fallback polling right away just in case connection is slow or blocked
    triggerFallbackPolling();

    return () => {
      if (socket) {
        socket.close();
      }
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (fallbackPollTimer) {
        clearInterval(fallbackPollTimer);
      }
    };
  }, [currentUser, selectedProject]);

  // Helper to load user-dependent entities
  const loadUserSubData = async (user: User) => {
    try {
      const projRes = await fetch(`/api/projects?clientId=${user.id}&role=${user.role}`);
      const projData = await projRes.json();
      setProjects(projData);

      const ticketRes = await fetch(`/api/tickets?clientId=${user.id}&role=${user.role}`);
      const ticketData = await ticketRes.json();
      setTickets(ticketData);

      // Fetch Notifications
      const notifRes = await fetch(`/api/notifications?userId=${user.id}`);
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData);
      }
    } catch (err) {
      console.error("Failed to fetch user specific projects & tickets:", err);
    }
  };

  // Auth Handling
  const handleAuthSuccess = async (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("logoup_session", JSON.stringify(user));
    await loadUserSubData(user);
    
    if (user.role === "super_admin") {
      setActivePage("admin-dashboard");
    } else {
      setActivePage("client-dashboard");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setProjects([]);
    setTickets([]);
    localStorage.removeItem("logoup_session");
    setActivePage("home");
  };

  // Submit new design request wizard
  const handleSubmitProject = async (projectData: Partial<Project>) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...projectData,
          clientId: currentUser.id,
        })
      });
      const data = await res.json();
      if (data.success) {
        alert("تم تقديم طلبك بنجاح! سيتم تحويلك الآن إلى الواتساب للتواصل المباشر والبدء الفوري.");
        
        // WhatsApp Redirect
        const rawPhone = siteSettings?.wizardWhatsappNumber || "201021748231";
        const cleanPhone = rawPhone.replace(/\D/g, "");
        
        let msg = `السلام عليكم ورحمة الله وبركاته، لقد قمت بتقديم طلب هوية جديدة من منصة ${siteSettings?.siteNameAr || 'Logo Up'}:\n\n`;
        msg += `* اسم المشروع/الشركة: ${projectData.projectName || 'غير محدد'}\n`;
        msg += `* الاسم التجاري للشعار: ${projectData.brandName || 'غير محدد'}\n`;
        msg += `* النشاط ومجال العمل: ${projectData.businessType || 'غير محدد'}\n`;
        if (projectData.preferredColors && projectData.preferredColors.length > 0) {
          msg += `* الألوان المفضلة: ${Array.isArray(projectData.preferredColors) ? projectData.preferredColors.join(' - ') : projectData.preferredColors}\n`;
        }
        if (projectData.designStyle) msg += `* نمط التصميم: ${projectData.designStyle}\n`;
        if (projectData.logoType) msg += `* نوع الشعار: ${projectData.logoType}\n`;
        if (projectData.fontType) msg += `* نوع الخطوط: ${projectData.fontType}\n`;
        if (projectData.deliverySpeed) msg += `* سرعة التسليم: ${projectData.deliverySpeed === 'fast' ? 'مستعجل (24-48 ساعة)' : 'عادي (3-5 أيام)'}\n`;
        if (projectData.notes) msg += `* تفاصيل إضافية: ${projectData.notes}\n`;

        const encodedMsg = encodeURIComponent(msg);
        const waUrl = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
        
        // Open in new tab
        window.open(waUrl, "_blank");

        // Refresh local projects list
        await loadUserSubData(currentUser);
        setActivePage("client-dashboard");
      }
    } catch (err) {
      console.error("Failed to submit project:", err);
    }
  };

  // Support thread message submission
  const handleAddChatMessage = async (ticketId: string, text: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/tickets/${ticketId}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: currentUser.id,
          senderName: currentUser.name,
          text
        })
      });
      const data = await res.json();
      if (data.success) {
        // Refresh support ticket thread
        await loadUserSubData(currentUser);
        
        // Auto-refresh selected project if open
        if (selectedProject) {
          const updatedProjRes = await fetch(`/api/projects/${selectedProject.id}`);
          const updatedProj = await updatedProjRes.json();
          setSelectedProject(updatedProj);
        }
      }
    } catch (err) {
      console.error("Failed to add chat message:", err);
    }
  };

  // Update design assets files
  const handleUploadProjectFile = async (projectId: string, fileName: string, fileSize: string) => {
    if (!currentUser) return;
    try {
      const matchedProj = projects.find(p => p.id === projectId);
      if (!matchedProj) return;

      const updatedFiles = [
        ...matchedProj.files,
        { name: fileName, size: fileSize, url: "#", date: new Date().toLocaleDateString("ar-EG") }
      ];

      const res = await fetch(`/api/projects/${projectId}/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: updatedFiles
        })
      });
      const data = await res.json();
      if (data.success) {
        await loadUserSubData(currentUser);
        setSelectedProject(data.project);
      }
    } catch (err) {
      console.error("Failed to upload project asset file:", err);
    }
  };

  const handleNotificationClick = async (notif: any) => {
    // Mark as read
    try {
      await fetch(`/api/notifications/${notif.id}/read`, { method: "POST" });
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
    } catch (err) {
      console.error("Failed to mark notification read:", err);
    }

    if (notif.projectId) {
      try {
        const res = await fetch(`/api/projects/${notif.projectId}`);
        if (res.ok) {
          const proj = await res.json();
          setSelectedProject(proj);
          setActivePage("project-details");
        }
      } catch (err) {
        console.error("Failed to fetch project for notification navigate:", err);
      }
    }
  };

  const handleClearNotifications = async () => {
    if (!currentUser) return;
    try {
      await fetch(`/api/notifications/clear`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id })
      });
      setNotifications([]);
    } catch (err) {
      console.error("Failed to clear notifications:", err);
    }
  };

  // Admin Panel callbacks
  const handleUpdateProjectAdmin = async (id: string, updates: Partial<Project>) => {
    try {
      const res = await fetch(`/api/projects/${id}/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success && currentUser) {
        await loadUserSubData(currentUser);
      }
    } catch (err) {
      console.error("Failed to update project details from admin workspace:", err);
    }
  };

  const handleUpdateSettings = async (updates: Partial<SiteSettings>) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success) {
        setSiteSettings(data.settings);
      }
    } catch (err) {
      console.error("Failed to save customization settings:", err);
    }
  };

  const handleUpdateWhatsApp = async (num: Partial<WhatsAppNumber>) => {
    try {
      const res = await fetch("/api/whatsapp-numbers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(num)
      });
      const data = await res.json();
      if (data.success) {
        setWhatsappNumbers(data.list);
      }
    } catch (err) {
      console.error("Failed to save WhatsApp channel:", err);
    }
  };

  const handleDeleteWhatsApp = async (id: string) => {
    try {
      const res = await fetch(`/api/whatsapp-numbers/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setWhatsappNumbers(data.list);
      }
    } catch (err) {
      console.error("Failed to delete WhatsApp channel:", err);
    }
  };

  const handleUpdateAd = async (adData: Partial<AdCampaign>) => {
    try {
      const res = await fetch("/api/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adData)
      });
      const data = await res.json();
      if (data.success) {
        setAds(data.ads);
      }
    } catch (err) {
      console.error("Failed to update advertising banner:", err);
    }
  };

  const handleDeleteAd = async (id: string) => {
    try {
      const res = await fetch(`/api/ads/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setAds(data.ads);
      }
    } catch (err) {
      console.error("Failed to delete ad campaign:", err);
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/toggle-block`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setUsers(prev => prev.map(u => u.id === userId ? { ...u, blocked: data.user.blocked } : u));
        }
      } else {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, blocked: !u.blocked } : u));
      }
    } catch (err) {
      console.error("Failed to toggle user block status:", err);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, blocked: !u.blocked } : u));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setUsers(prev => prev.filter(u => u.id !== userId));
          const adminStatsRes = await fetch("/api/admin/stats");
          if (adminStatsRes.ok) {
            const adminStatsData = await adminStatsRes.json();
            setAdminStats(adminStatsData);
          }
        }
      }
    } catch (err) {
      console.error("Failed to delete user account:", err);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      const res = await fetch(`/api/admin/projects/${projectId}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setProjects(prev => prev.filter(p => p.id !== projectId));
          const adminStatsRes = await fetch("/api/admin/stats");
          if (adminStatsRes.ok) {
            const adminStatsData = await adminStatsRes.json();
            setAdminStats(adminStatsData);
          }
        }
      }
    } catch (err) {
      console.error("Failed to delete project:", err);
    }
  };

  const handleSupportTicketCreation = async (ticketData: { projectId?: string; projectName?: string; subject: string; message: string }) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...ticketData,
          clientId: currentUser.id,
          senderName: currentUser.name
        })
      });
      const data = await res.json();
      if (data.success) {
        alert("تم فتح تذكرة دعم فني جديدة بنجاح. سيجيبك المصمم المسؤول قريباً جداً.");
        await loadUserSubData(currentUser);
      }
    } catch (err) {
      console.error("Failed to create support ticket:", err);
    }
  };

  // Render Splash Loading
  if (loading) {
    return <Splash onComplete={() => {
      setLoading(false);
      setActivePage("welcome");
    }} settings={siteSettings} />;
  }

  // Support System Maintenance mode check
  if (siteSettings?.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#070b13] flex items-center justify-center p-4 text-center text-white">
        <div className="max-w-md space-y-6">
          <span className="inline-flex p-4 rounded-3xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-4 animate-bounce">
            <Flame className="w-8 h-8" />
          </span>
          <h1 className="text-3xl font-black">الموقع قيد التطوير والصيانة</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            نعمل حالياً على إطلاق تحديثات الذكاء الاصطناعي الفائقة بالمنصة لتقديم تجارب براندينج خيالية. سنعود للعمل قريباً جداً.
          </p>
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-500">
            للتواصل العاجل: support@logoup.com
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b13] text-right" dir="rtl">
      {/* Dynamic Theme Color Stylesheet */}
      <style>{`
        body, .bg-\\[\\#070b13\\], .bg-slate-950 {
          background-color: ${siteSettings?.primaryColor || '#070b13'} !important;
        }
        .text-blue-400, .text-blue-500, .text-accent-custom {
          color: ${siteSettings?.accentColor || '#3B82F6'} !important;
        }
        .bg-blue-600, .bg-blue-500, .bg-accent-custom {
          background-color: ${siteSettings?.accentColor || '#3B82F6'} !important;
        }
        .border-blue-600, .border-blue-500, .border-accent-custom {
          border-color: ${siteSettings?.accentColor || '#3B82F6'} !important;
        }
        .hover\\:bg-blue-500:hover, .hover\\:bg-blue-600:hover, .hover\\:bg-accent-custom:hover {
          background-color: ${siteSettings?.accentColor || '#3B82F6'}cc !important;
        }
        .shadow-blue-500\\/10 {
          --tw-shadow-color: ${(siteSettings?.accentColor || '#3B82F6')}1a !important;
        }
        .shadow-blue-500\\/20 {
          --tw-shadow-color: ${(siteSettings?.accentColor || '#3B82F6')}33 !important;
        }
        .from-blue-900\\/90 {
          --tw-gradient-from: ${(siteSettings?.accentColor || '#3B82F6')}1a !important;
        }
      `}</style>

      {/* Dynamic Header Navbar */}
      <Navbar
        currentUser={currentUser}
        onNavigate={(page) => {
          setSelectedCaseStudy(null);
          setSelectedProject(null);
          setActivePage(page);
        }}
        activePage={activePage}
        onLogout={handleLogout}
        settings={siteSettings}
        notifications={notifications}
        onNotificationClick={handleNotificationClick}
        onClearNotifications={handleClearNotifications}
      />

      {/* Main Pages Router wrapper */}
      <main className="min-h-screen">
        {activePage === "home" && (
          <Home
            portfolio={portfolio}
            blogs={blogs}
            settings={siteSettings || {
              siteName: "Logo Up",
              siteNameAr: "Logo Up",
              logoText: "Logo Up",
              primaryColor: "#0F172A",
              accentColor: "#3B82F6",
              themeMode: "dark",
              fontFamily: "Cairo",
              seoTitle: "Logo Up | اصنع هوية تجارية لا تُنسى",
              seoDescription: "المنصة العربية المتكاملة لتصميم الشعارات وبناء الهويات البصرية الاحترافية بأعلى معايير الجودة.",
              googleAnalyticsId: "",
              maintenanceMode: false,
              smtpHost: "",
              smtpUser: "",
              loaderEnabled: true,
              splashEnabled: true,
              wizardWhatsappNumber: "201021748231",
              logoUrl: "",
              contactPhone: "+201021748231",
              contactEmail: "info@logoup.com",
              contactAddress: "القاهرة، جمهورية مصر العربية",
              contactFacebook: "https://facebook.com",
              contactInstagram: "https://instagram.com",
              contactTwitter: "https://twitter.com"
            }}
            onNavigate={(page) => {
              setSelectedCaseStudy(null);
              setSelectedProject(null);
              setActivePage(page);
            }}
            onSelectBlog={(blog) => {
              alert(`تصفح تدوينة: ${blog.title}\n\n${blog.content}`);
            }}
            onSelectPortfolio={(item) => {
              setSelectedCaseStudy(item);
              setActivePage("portfolio");
            }}
          />
        )}

        {activePage === "welcome" && (
          <WelcomeServices
            onSelectService={(key) => {
              setSelectedServiceKey(key);
              setActivePage("service-wizard");
            }}
            onSkipToHome={() => setActivePage("home")}
          />
        )}

        {activePage === "service-wizard" && (
          <ServiceWizard
            currentUser={currentUser}
            onNavigate={setActivePage}
            onSubmitProject={handleSubmitProject}
            settings={siteSettings || undefined}
            selectedServiceKey={selectedServiceKey}
          />
        )}

        {activePage === "wizard" && (
          <Wizard
            currentUser={currentUser}
            onNavigate={setActivePage}
            onSubmitProject={handleSubmitProject}
            settings={siteSettings || undefined}
          />
        )}

        {activePage === "auth-login" && (
          <Auth
            onAuthSuccess={handleAuthSuccess}
            onNavigate={setActivePage}
            initialMode="login"
          />
        )}

        {activePage === "auth-register" && (
          <Auth
            onAuthSuccess={handleAuthSuccess}
            onNavigate={setActivePage}
            initialMode="register"
          />
        )}

        {activePage === "contact" && (
          <Contact
            settings={siteSettings || {
              siteName: "Logo Up",
              siteNameAr: "Logo Up",
              logoText: "Logo Up",
              primaryColor: "#0F172A",
              accentColor: "#3B82F6",
              themeMode: "dark",
              fontFamily: "Cairo",
              seoTitle: "Logo Up | اصنع هوية تجارية لا تُنسى",
              seoDescription: "المنصة العربية المتكاملة لتصميم الشعارات وبناء الهويات البصرية الاحترافية بأعلى معايير الجودة.",
              googleAnalyticsId: "",
              maintenanceMode: false,
              smtpHost: "",
              smtpUser: "",
              loaderEnabled: true,
              splashEnabled: true,
              wizardWhatsappNumber: "201021748231",
              logoUrl: "",
              contactPhone: "+201021748231",
              contactEmail: "info@logoup.com",
              contactAddress: "القاهرة، جمهورية مصر العربية",
              contactFacebook: "https://facebook.com",
              contactInstagram: "https://instagram.com",
              contactTwitter: "https://twitter.com"
            }}
            onNavigate={setActivePage}
          />
        )}

        {activePage === "client-dashboard" && currentUser && (
          <ClientDashboard
            currentUser={currentUser}
            onNavigate={setActivePage}
            projects={projects}
            tickets={tickets}
            settings={siteSettings || undefined}
            notifications={notifications}
            onRefreshProjects={async () => {
              await loadUserSubData(currentUser);
            }}
            onSelectProject={(id) => {
              const proj = projects.find(p => p.id === id);
              if (proj) {
                setSelectedProject(proj);
                setActivePage("project-details");
              }
            }}
            onSelectTicket={(id) => {
              const tick = tickets.find(t => t.id === id);
              if (tick) {
                setSelectedTicket(tick);
                // Can open inside client panel directly
              }}
            }
            onCreateTicket={handleSupportTicketCreation}
            onUpdateProfile={(name, avatar) => {
              const updated = { ...currentUser, name, avatar };
              setCurrentUser(updated);
              localStorage.setItem("logoup_session", JSON.stringify(updated));
            }}
          />
        )}

        {activePage === "project-details" && currentUser && selectedProject && (
          <ProjectDetails
            currentUser={currentUser}
            project={selectedProject}
            tickets={tickets}
            onBack={() => {
              setSelectedProject(null);
              setActivePage("client-dashboard");
            }}
            onNavigate={setActivePage}
            onAddChatMessage={handleAddChatMessage}
            whatsappNumbers={whatsappNumbers}
            onUploadProjectFile={handleUploadProjectFile}
          />
        )}

        {activePage === "admin-dashboard" && currentUser && currentUser.role === "super_admin" && (
          <AdminDashboard
            currentUser={currentUser}
            projects={projects}
            users={users}
            whatsappNumbers={whatsappNumbers}
            settings={siteSettings || {
              siteName: "Logo Up", siteNameAr: "Logo Up", logoText: "Logo Up", primaryColor: "#0F172A", accentColor: "#3B82F6", themeMode: "dark", fontFamily: "Cairo",
              seoTitle: "Logo Up | اصنع هوية تجارية لا تُنسى", seoDescription: "شعار", maintenanceMode: false, loaderEnabled: true, splashEnabled: true, wizardWhatsappNumber: "201021748231",
              logoUrl: "", contactPhone: "+201021748231", contactEmail: "info@logoup.com", contactAddress: "القاهرة، جمهورية مصر العربية",
              contactFacebook: "https://facebook.com", contactInstagram: "https://instagram.com", contactTwitter: "https://twitter.com"
            }}
            ads={ads}
            stats={adminStats || { totalUsers: 2, totalProjects: 1, pendingProjects: 0, activeProjects: 1, completedProjects: 0, activeTickets: 1, revenues: 18450, visitors: 3420, latestActivities: [] }}
            tickets={tickets}
            onUpdateProjectAdmin={handleUpdateProjectAdmin}
            onUpdateSettings={handleUpdateSettings}
            onUpdateWhatsApp={handleUpdateWhatsApp}
            onDeleteWhatsApp={handleDeleteWhatsApp}
            onUpdateAd={handleUpdateAd}
            onDeleteAd={handleDeleteAd}
            onToggleUserStatus={handleToggleUserStatus}
            onDeleteProject={handleDeleteProject}
            onDeleteUser={handleDeleteUser}
            onNavigate={setActivePage}
            onLogout={handleLogout}
            onSelectProject={(proj) => {
              setSelectedProject(proj);
              setActivePage("project-details");
            }}
          />
        )}
      </main>

      {/* Floating Smart Action Button */}
      <FloatingSmartButton 
        settings={siteSettings || undefined} 
        onNavigate={setActivePage} 
      />
    </div>
  );
}
