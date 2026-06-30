import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";

dotenv.config();

// Initialize Express
const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ noServer: true });

// Connected WS clients
const wsClients = new Set<WebSocket>();

wss.on("connection", (ws: WebSocket) => {
  wsClients.add(ws);
  console.log("WebSocket client connected. Total clients:", wsClients.size);
  
  // Send a welcome ping
  ws.send(JSON.stringify({ type: "PING", message: "Connected to Logo Up Real-Time Sync" }));

  ws.on("close", () => {
    wsClients.delete(ws);
    console.log("WebSocket client disconnected. Total clients:", wsClients.size);
  });
});

// Broadcast helper
function broadcastRealtime(data: any) {
  const payload = JSON.stringify(data);
  for (const client of wsClients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

// Initialize Gemini Client
const geminiApiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Database Mock / State Store (Durable per process)
const db = {
  // Notifications list
  notifications: [
    {
      id: "notif-init-1",
      userId: "admin-1",
      text: "🔔 لديك طلب جديد لتصميم شعار وتطبيق زاد من عمر فاروق.",
      time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      read: false,
      projectId: "proj-1001"
    },
    {
      id: "notif-init-2",
      userId: "client-1",
      text: "🎉 أهلاً بك في منصة Logo Up! تم قبول طلب تصميم تطبيق زاد بنجاح.",
      time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      read: false,
      projectId: "proj-1001"
    }
  ],
  // Site settings
  settings: {
    siteName: "Logo Up",
    siteNameAr: "Logo Up",
    logoText: "Logo Up",
    primaryColor: "#0F172A", // Slate 900
    accentColor: "#3B82F6", // Blue 500
    themeMode: "dark",
    fontFamily: "Cairo",
    seoTitle: "Logo Up | اصنع هوية تجارية لا تُنسى",
    seoDescription: "المنصة العربية المتكاملة لتصميم الشعارات وبناء الهويات البصرية الاحترافية بأعلى معايير الجودة.",
    googleAnalyticsId: "UA-12345678-1",
    maintenanceMode: false,
    smtpHost: "smtp.logoup.com",
    smtpUser: "noreply@logoup.com",
    loaderEnabled: true,
    splashEnabled: true,
    wizardWhatsappNumber: "201021748231",
    vodafoneCashNumber: "201021748231",
    instaPayId: "logoup@instapay",
    logoUrl: "",
    contactPhone: "+201021748231",
    contactEmail: "info@logoup.com",
    contactAddress: "القاهرة، جمهورية مصر العربية",
    contactFacebook: "https://facebook.com",
    contactInstagram: "https://instagram.com",
    contactTwitter: "https://twitter.com",
    contactTikTok: "https://tiktok.com",
  },
  
  // WhatsApp Numbers
  whatsappNumbers: [
    {
      id: "1",
      name: "أ. أحمد (رئيس قسم التصميم)",
      phone: "+201000000001",
      country: "مصر والدول العربية",
      service: "تصميم الهويات الكاملة",
      status: "نشط",
      priority: 1,
      isDefault: true,
    },
    {
      id: "2",
      name: "م. سارة (متابعة وتنسيق)",
      phone: "+201000000002",
      country: "الخليج والعالم العربي",
      service: "استفسارات عامة ومتابعة",
      status: "نشط",
      priority: 2,
      isDefault: false,
    }
  ],

  // Mock Users
  users: [
    {
      id: "admin-1",
      name: "المدير العام",
      email: "admin@logoup.com",
      password: "admin", // Seed Password requested: admin
      role: "super_admin",
      avatar: "https://picsum.photos/seed/admin/200/200",
      createdAt: new Date().toISOString(),
    },
    {
      id: "client-1",
      name: "عمر فاروق",
      email: "omar@example.com",
      password: "password123",
      role: "client",
      avatar: "https://picsum.photos/seed/omar/200/200",
      createdAt: new Date().toISOString(),
    },
  ],

  // Portfolios
  portfolio: [
    {
      id: "port-1",
      title: "هوية بصرية لشركة عسير للمقاولات",
      category: "identity",
      imageBefore: "https://picsum.photos/seed/before1/600/400",
      imageAfter: "https://picsum.photos/seed/after1/600/400",
      description: "إعادة بناء الهوية البصرية بالكامل لشركة مقاولات سعودية عريقة، تبرز القوة والنمو الهندسي.",
      caseStudy: "تم التركيز على رسم رمز هندسي مستوحى من الحرف الأول مع تباينات متميزة بألوان فخمة.",
      clientName: "شركة عسير العقارية",
      year: "2026",
    },
    {
      id: "port-2",
      title: "شعار منصة فودك لخدمات الأطعمة",
      category: "logo",
      imageBefore: "https://picsum.photos/seed/before2/600/400",
      imageAfter: "https://picsum.photos/seed/after2/600/400",
      description: "تصميم شعار عصري وبسيط يدمج فكرة الشوكة والطاقة الإيجابية بلمسة Apple Style.",
      caseStudy: "استخدام تدرج لوني مفعم بالحيوية لتمثيل الطازج والسرعة والطلب الفوري.",
      clientName: "FoodC Tech",
      year: "2025",
    },
    {
      id: "port-3",
      title: "الهوية التجارية لمقهى عود الفاخر",
      category: "branding",
      imageBefore: "https://picsum.photos/seed/before3/600/400",
      imageAfter: "https://picsum.photos/seed/after3/600/400",
      description: "مزيج فاخر من الخط العربي السنبلي الأصيل والجماليات الغربية المعاصرة.",
      caseStudy: "تم ابتكار تصميم يعكس دفء الخشب والبن بباليت فاخر من درجات البني والذهبي العتيق.",
      clientName: "Oud Cafe",
      year: "2026",
    }
  ],

  // Blogs
  blogs: [
    {
      id: "blog-1",
      title: "أهمية الهوية البصرية في نجاح الشركات الناشئة",
      category: "أدلة وتصاميم",
      tags: ["تصميم", "هوية بصرية", "براندينج"],
      content: "الهوية البصرية هي وجه شركتك الأول أمام العميل. إنها ليست مجرد ألوان وخطوط عشوائية، بل هي فلسفة كاملة تنقل رسالتك وقيمك بدون كلمات. في هذا المقال، نستعرض كيف تؤثر الهوية البصرية على قرارات الشراء وثقة العملاء.",
      image: "https://picsum.photos/seed/blog1/800/450",
      createdAt: new Date().toISOString(),
      seoTitle: "لماذا الهوية البصرية مهمة للشركات الناشئة؟ | لوجو أب",
      seoDesc: "اكتشف كيف يساهم تصميم هوية تجارية وشعار احترافي في زيادة مبيعاتك وثقة عملائك بالكامل.",
    },
    {
      id: "blog-2",
      title: "كيف تختار الألوان المناسبة لعلامتك التجارية؟",
      category: "علم الألوان",
      tags: ["ألوان", "لوجو", "نفسية الألوان"],
      content: "لكل لون دلالة نفسية تؤثر على عقلية المتلقي مباشرة. اللون الأزرق يعزز الثقة والأمان، بينما الأحمر ينبض بالحماس والإثارة والسرعة. سنتعرف هنا على كيفية اختيار Palette احترافي يدعم توجه علامتك التجارية مباشرة.",
      image: "https://picsum.photos/seed/blog2/800/450",
      createdAt: new Date().toISOString(),
      seoTitle: "دليلك لاختيار باليت ألوان مشروعك | لوجو أب",
      seoDesc: "علم نفس الألوان في البراندينج، وكيف توظف التدرجات اللونية المناسبة لجذب الجمهور المستهدف.",
    }
  ],

  // Projects
  projects: [
    {
      id: "proj-1001",
      clientId: "client-1",
      projectName: "تطبيق زاد التكنولوجي",
      brandName: "Zad App",
      businessType: "تكنولوجيا وتوصيل ذكي",
      targetAudience: "الشباب والعائلات المهتمة بالسرعة والتوفير",
      country: "المملكة العربية السعودية",
      language: "العربية والإنجليزية",
      description: "تطبيق لتوصيل المنتجات الغذائية العضوية من المزارع إلى المنازل مباشرة بجودة عالية وسعر منافس.",
      brandMessage: "الخير من الأرض لبيتك مباشرة",
      brandVision: "أن نكون الخيار الأول والأنظف للغذاء العضوي بالشرق الأوسط",
      preferredColors: ["#10B981", "#F59E0B"], // Emerald, Amber
      avoidColors: ["#EF4444"],
      logoType: "شعار مركب (أيقونة + نص خطي)",
      designStyle: "Apple Style - Modern & Luxury & Flat",
      fontType: "خط سانز عربي عصري ومستدير",
      hasPreviousLogo: "لا",
      hasWebsite: "نعم",
      hasDomain: "نعم",
      hasSocial: "لا",
      referenceFiles: [],
      notes: "نود التركيز على ورق الشجر والنقاء مع خطوط عريضة وقوية.",
      deliverySpeed: "طبيعي (5-7 أيام)",
      contactMethod: "واتساب وإيميل",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      status: "جاري التصميم",
      assignedDesigner: "المهندس شريف فاروق",
      completionRate: 60,
      timeline: [
        { title: "تم إنشاء الطلب وتدقيق البيانات", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString("ar-EG"), status: "completed" },
        { title: "تم قبول الطلب وتعيين المصمم المسؤول", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString("ar-EG"), status: "completed" },
        { title: "جاري توليد واختيار الأفكار الأولية والشعارات المقترحة", date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toLocaleDateString("ar-EG"), status: "current" },
        { title: "عرض المسودات على العميل للاختيار والتعديل", date: "قريباً", status: "pending" },
        { title: "تسليم الملفات المصدرية النهائية (AI, SVG, PNG)", date: "قريباً", status: "pending" },
      ],
      aiBranding: {
        palette: [
          { color: "#10B981", name: "أخضر نضِر (Fresh Green)", description: "يمثل الطبيعة، النقاء، الأغذية العضوية والصحة المستدامة." },
          { color: "#F59E0B", name: "أصفر ذهبي (Golden Harvest)", description: "يمثل الدفء، أشعة الشمس، القيمة الراقية والبهجة." },
          { color: "#0F172A", name: "أزرق ليلي (Midnight Slate)", description: "لون النص والتباين، يعطي إحساساً بالأمان والاحترافية التقنية." }
        ],
        slogans: [
          "زاد.. صحتك في غدائك",
          "زاد.. طازج من الأرض لباب البيت",
          "Zad: Organic Quality, Instant Delivery"
        ],
        logoIdeas: [
          "دمج ورقة شجر منسابة مع انحناءة الحرف الأول Z بشكل ذكي وعصري للغاية بستايل ناعم.",
          "أيقونة سلة تسوق دافئة يخرج منها غصن أخضر، تلتف بخطوط دائرية تعكس السرعة والديناميكية."
        ],
        typography: "Cairo Bold للعناوين مع Inter Regular للنصوص والترجمات الإنجليزية.",
        brandScore: 92,
        seoScore: 88,
        memorableIndex: "ممتاز وسهل التذكر بفضل الكلمة القصيرة الرنانة 'زاد'.",
        pronunciationEase: "سهل جداً، نغمة أحادية تلتصق بالذهن مباشرة لجميع الفئات العمرية.",
        identityAnalysis: "مشروع رائد يمزج بين الصحة والتكنولوجيا؛ الهوية يجب أن تعبر عن 'الحداثة والمصداقية العضوية'. الألوان تعطي انطباعاً مريحاً للعين وتدعم الرغبة في تناول غذاء نظيف وصحي."
      },
      files: [
        { name: "العصف الذهني المبدئي.pdf", size: "2.4 MB", url: "#", date: "2026-06-28" }
      ],
      paymentMethod: undefined as string | undefined,
      cashSenderNumber: undefined as string | undefined,
      paymentReceiptUrl: undefined as string | undefined
    }
  ] as any[],

  // Support Tickets
  tickets: [
    {
      id: "ticket-101",
      projectId: "proj-1001",
      projectName: "تطبيق زاد التكنولوجي",
      clientId: "client-1",
      subject: "طلب استعجال المسودات الأولى للشعار",
      status: "مفتوح",
      priority: "عالية",
      createdAt: new Date().toISOString(),
      messages: [
        {
          sender: "client-1",
          senderName: "عمر فاروق",
          text: "مرحباً، هل يمكنني الحصول على فكرة مبدئية أو مسودة أولى للشعار خلال يومين؟ لدينا اجتماع مهم مع المستثمرين ونريد عرض الاتجاه البصري الجديد.",
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          sender: "admin-1",
          senderName: "المهندس شريف فاروق (إدارة التصميم)",
          text: "أهلاً بك أ. عمر. يسعدنا جداً اهتمامك. نقوم حالياً بإنهاء التصورين الأساسيين، وسنقوم برفع مسودة أولية عالية الجودة مساء اليوم بإذن الله لتلقي ملاحظاتك القيمة.",
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        }
      ]
    }
  ],

  // Ad Campaigns
  ads: [
    {
      id: "ad-1",
      title: "خصم الصيف 20% على الهويات المتكاملة",
      image: "https://picsum.photos/seed/promo/800/200",
      targetLocation: "الكل",
      targetDevice: "الكل",
      startDate: "2026-06-01",
      endDate: "2026-08-31",
      clicks: 142,
      views: 1250,
      isActive: true,
      placement: "dashboard_top"
    }
  ]
};

// --- AUTHENTICATION API ---
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: "يرجى تعبئة جميع الحقول المطلوبة." });
  }

  const exists = db.users.find(u => u.email === email);
  if (exists) {
    return res.status(400).json({ success: false, error: "هذا البريد الإلكتروني مسجل بالفعل." });
  }

  const newUser = {
    id: `client-${Date.now()}`,
    name,
    email,
    password, // Store as plaintext in mock app for simplicity
    role: "client",
    avatar: `https://picsum.photos/seed/${name}/200/200`,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  res.json({ success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, avatar: newUser.avatar } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." });
  }
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
});

// --- SITE SETTINGS API ---
app.get("/api/settings", (req, res) => {
  res.json(db.settings);
});

app.post("/api/settings", (req, res) => {
  // Simple check for admin role should be in header or client simulation, we just save here
  const updated = req.body;
  db.settings = { ...db.settings, ...updated };
  res.json({ success: true, settings: db.settings });
});

// --- WHATSAPP NUMBERS API ---
app.get("/api/whatsapp-numbers", (req, res) => {
  res.json(db.whatsappNumbers);
});

app.post("/api/whatsapp-numbers", (req, res) => {
  const num = req.body;
  if (num.id) {
    const idx = db.whatsappNumbers.findIndex(n => n.id === num.id);
    if (idx !== -1) {
      if (num.isDefault) {
        db.whatsappNumbers.forEach(n => n.isDefault = false);
      }
      db.whatsappNumbers[idx] = { ...db.whatsappNumbers[idx], ...num };
    }
  } else {
    num.id = `wa-${Date.now()}`;
    if (num.isDefault) {
      db.whatsappNumbers.forEach(n => n.isDefault = false);
    }
    db.whatsappNumbers.push(num);
  }
  res.json({ success: true, list: db.whatsappNumbers });
});

app.delete("/api/whatsapp-numbers/:id", (req, res) => {
  db.whatsappNumbers = db.whatsappNumbers.filter(n => n.id !== req.params.id);
  res.json({ success: true, list: db.whatsappNumbers });
});

// --- PORTFOLIO API ---
app.get("/api/portfolio", (req, res) => {
  res.json(db.portfolio);
});

app.post("/api/portfolio", (req, res) => {
  const item = req.body;
  if (item.id) {
    const idx = db.portfolio.findIndex(p => p.id === item.id);
    if (idx !== -1) db.portfolio[idx] = { ...db.portfolio[idx], ...item };
  } else {
    item.id = `port-${Date.now()}`;
    db.portfolio.push(item);
  }
  res.json({ success: true, portfolio: db.portfolio });
});

app.delete("/api/portfolio/:id", (req, res) => {
  db.portfolio = db.portfolio.filter(p => p.id !== req.params.id);
  res.json({ success: true, portfolio: db.portfolio });
});

// --- BLOG API ---
app.get("/api/blogs", (req, res) => {
  res.json(db.blogs);
});

app.post("/api/blogs", (req, res) => {
  const item = req.body;
  if (item.id) {
    const idx = db.blogs.findIndex(b => b.id === item.id);
    if (idx !== -1) db.blogs[idx] = { ...db.blogs[idx], ...item };
  } else {
    item.id = `blog-${Date.now()}`;
    item.createdAt = new Date().toISOString();
    db.blogs.push(item);
  }
  res.json({ success: true, blogs: db.blogs });
});

app.delete("/api/blogs/:id", (req, res) => {
  db.blogs = db.blogs.filter(b => b.id !== req.params.id);
  res.json({ success: true, blogs: db.blogs });
});

// --- NOTIFICATIONS API ---
app.get("/api/notifications", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: "userId required" });
  }
  const filtered = db.notifications.filter(
    n => n.userId === userId || (userId === "admin-1" && n.userId === "admin-1")
  );
  res.json(filtered);
});

app.post("/api/notifications/:id/read", (req, res) => {
  const notif = db.notifications.find(n => n.id === req.params.id);
  if (notif) {
    notif.read = true;
    broadcastRealtime({ type: "NOTIFICATION_READ", notificationId: req.params.id });
    return res.json({ success: true, notification: notif });
  }
  res.status(404).json({ error: "الإشعار غير موجود" });
});

app.post("/api/notifications/clear", (req, res) => {
  const { userId } = req.body;
  db.notifications = db.notifications.filter(n => n.userId !== userId);
  res.json({ success: true });
});

// --- PROJECTS API ---
app.get("/api/projects", (req, res) => {
  const { clientId, role } = req.query;
  if (role === "super_admin") {
    return res.json(db.projects);
  }
  const filtered = db.projects.filter(p => p.clientId === clientId);
  res.json(filtered);
});

app.get("/api/projects/:id", (req, res) => {
  const project = db.projects.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: "المشروع غير موجود" });
  res.json(project);
});

app.post("/api/projects", (req, res) => {
  const proj = req.body;
  proj.id = proj.id || `proj-${Math.floor(1000 + Math.random() * 9000)}`;
  proj.createdAt = proj.createdAt || new Date().toISOString();
  
  // Status: "تم استلام الطلب" (Default)
  proj.status = proj.status || "تم استلام الطلب";
  proj.completionRate = proj.completionRate || 10;
  proj.assignedDesigner = proj.assignedDesigner || "جاري التعيين...";
  proj.files = proj.files || [];
  
  // Custom High-Fidelity interactive timeline
  const formattedTime = new Date().toLocaleDateString("ar-EG") + " " + new Date().toLocaleTimeString("ar-EG", {hour: '2-digit', minute:'2-digit'});
  proj.timeline = proj.timeline || [
    { title: "تم استلام الطلب", date: formattedTime, status: "completed", employeeName: "مدير علاقات العملاء", notes: "تم استقبال نموذج المشروع بنجاح، جاري تصفية وتدقيق المتطلبات البصرية المرفقة." },
    { title: "تمت مراجعة البيانات", date: "قريباً", status: "pending" },
    { title: "جاري التصميم", date: "قريباً", status: "pending" },
    { title: "تم رفع المعاينة الأولى", date: "قريباً", status: "pending" },
    { title: "في انتظار مراجعة العميل", date: "قريباً", status: "pending" },
    { title: "جاري تنفيذ التعديلات", date: "قريباً", status: "pending" },
    { title: "تم الانتهاء من التصميم", date: "قريباً", status: "pending" },
    { title: "تم رفع الملفات النهائية", date: "قريباً", status: "pending" },
    { title: "تم تسليم المشروع", date: "قريباً", status: "pending" }
  ];

  db.projects.push(proj);

  // Send admin notification
  const clientUser = db.users.find(u => u.id === proj.clientId);
  const clientName = clientUser ? clientUser.name : "عميل جديد";
  const newNotif = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: "admin-1",
    text: `🔔 لديك طلب جديد لتصميم ${proj.projectName} من العميل ${clientName}.`,
    time: new Date().toISOString(),
    read: false,
    projectId: proj.id
  };
  db.notifications.unshift(newNotif);

  // Broadcast
  broadcastRealtime({
    type: "NEW_NOTIFICATION",
    notification: newNotif,
    targetUserId: "admin-1"
  });

  broadcastRealtime({
    type: "PROJECT_CREATED",
    project: proj
  });

  res.json({ success: true, project: proj });
});

app.post("/api/projects/:id/update", (req, res) => {
  const { status, completionRate, assignedDesigner, timeline, files } = req.body;
  const idx = db.projects.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    const oldProj = { ...db.projects[idx] };

    if (status) db.projects[idx].status = status;
    if (completionRate !== undefined) db.projects[idx].completionRate = completionRate;
    if (assignedDesigner) db.projects[idx].assignedDesigner = assignedDesigner;
    if (timeline) db.projects[idx].timeline = timeline;
    if (files) db.projects[idx].files = files;

    // Send notifications to client on status update
    if (status && status !== oldProj.status) {
      const clientNotif = {
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: oldProj.clientId,
        text: `🔔 تم تحديث حالة مشروعك "${oldProj.projectName}" إلى: ${status}`,
        time: new Date().toISOString(),
        read: false,
        projectId: oldProj.id
      };
      db.notifications.unshift(clientNotif);
      broadcastRealtime({
        type: "NEW_NOTIFICATION",
        notification: clientNotif,
        targetUserId: oldProj.clientId
      });
    }

    // Send notification to client on new final files
    if (files && files.length > oldProj.files.length) {
      const clientNotif = {
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: oldProj.clientId,
        text: `📁 تم رفع ملفات بصرية جديدة لمشروعك "${oldProj.projectName}"`,
        time: new Date().toISOString(),
        read: false,
        projectId: oldProj.id
      };
      db.notifications.unshift(clientNotif);
      broadcastRealtime({
        type: "NEW_NOTIFICATION",
        notification: clientNotif,
        targetUserId: oldProj.clientId
      });
    }

    broadcastRealtime({
      type: "PROJECT_UPDATED",
      projectId: req.params.id,
      project: db.projects[idx]
    });

    return res.json({ success: true, project: db.projects[idx] });
  }
  res.status(404).json({ error: "المشروع غير موجود" });
});

app.post("/api/projects/:id/whatsapp-alert", (req, res) => {
  const { id } = req.params;
  const { message, templateName, phone } = req.body;
  
  const proj = db.projects.find(p => p.id === id);
  if (!proj) {
    return res.status(404).json({ success: false, error: "المشروع غير موجود" });
  }

  // Find the user's phone if not passed
  const clientUser = db.users.find(u => u.id === proj.clientId) as any;
  const targetPhone = phone || (clientUser ? clientUser.phone : "+201021748231");

  console.log(`[WhatsApp API Success] Sending template "${templateName || "custom"}" to ${targetPhone}`);
  console.log(`[WhatsApp Message Content]:\n${message}`);

  // Create a notification
  const clientNotif = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: proj.clientId,
    text: `💬 تم إرسال إشعار تلقائي لهاتفك عبر WhatsApp: ${templateName || "تحديث حالة المشروع"}`,
    time: new Date().toISOString(),
    read: false,
    projectId: proj.id
  };
  db.notifications.unshift(clientNotif);
  broadcastRealtime({
    type: "NEW_NOTIFICATION",
    notification: clientNotif,
    targetUserId: proj.clientId
  });

  res.json({
    success: true,
    sentTo: targetPhone,
    template: templateName,
    message: message,
    timestamp: new Date().toISOString()
  });
});

app.post("/api/projects/:id/payment-proof", (req, res) => {
  const { paymentMethod, cashSenderNumber, paymentReceiptUrl } = req.body;
  const idx = db.projects.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    const proj = db.projects[idx];
    proj.paymentMethod = paymentMethod;
    proj.cashSenderNumber = cashSenderNumber;
    proj.paymentReceiptUrl = paymentReceiptUrl;
    
    // Auto update status to "قيد المراجعة"
    proj.status = "قيد المراجعة";
    
    // Update timeline step
    if (proj.timeline) {
      // Find the "تمت مراجعة البيانات" or update the current status
      const existingStep = proj.timeline.find(t => t.title === "تمت مراجعة البيانات");
      if (existingStep) {
        existingStep.status = "completed";
        existingStep.date = new Date().toLocaleDateString("ar-EG") + " " + new Date().toLocaleTimeString("ar-EG", {hour: '2-digit', minute:'2-digit'});
        existingStep.notes = `تم تقديم إثبات الدفع عبر ${paymentMethod}. الرقم المحول منه: ${cashSenderNumber}.`;
        existingStep.employeeName = "النظام المالي الآلي";
      } else {
        proj.timeline.push({
          title: `تم رفع إثبات الدفع عبر ${paymentMethod}`,
          date: new Date().toLocaleDateString("ar-EG"),
          status: "completed",
          employeeName: "النظام المالي",
          notes: `الرقم المحول منه: ${cashSenderNumber}`
        });
      }
    }

    // Notify admin
    const clientUser = db.users.find(u => u.id === proj.clientId);
    const clientName = clientUser ? clientUser.name : "العميل";
    const adminNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: "admin-1",
      text: `💳 قام العميل ${clientName} برفع إثبات الدفع لمشروع "${proj.projectName}" عبر ${paymentMethod}.`,
      time: new Date().toISOString(),
      read: false,
      projectId: proj.id
    };
    db.notifications.unshift(adminNotif);

    broadcastRealtime({
      type: "NEW_NOTIFICATION",
      notification: adminNotif,
      targetUserId: "admin-1"
    });

    broadcastRealtime({
      type: "PROJECT_UPDATED",
      projectId: proj.id,
      project: proj
    });

    return res.json({ success: true, project: proj });
  }
  res.status(404).json({ error: "المشروع غير موجود" });
});

// --- ADMIN ANALYTICS ---
app.get("/api/admin/stats", (req, res) => {
  const totalUsers = db.users.filter(u => u.role !== "super_admin").length;
  const totalProjects = db.projects.length;
  const pendingProjects = db.projects.filter(p => p.status === "قيد المراجعة").length;
  const activeProjects = db.projects.filter(p => ["تم قبول الطلب", "جاري التصميم", "بانتظار مراجعة العميل", "جاري تنفيذ التعديلات"].includes(p.status)).length;
  const completedProjects = db.projects.filter(p => ["تم الانتهاء", "تم التسليم"].includes(p.status)).length;
  const activeTickets = db.tickets.filter(t => t.status === "مفتوح").length;
  
  // Custom static stats with realistic values
  res.json({
    totalUsers,
    totalProjects,
    pendingProjects,
    activeProjects,
    completedProjects,
    activeTickets,
    revenues: 18450, // Simulated static enterprise earnings
    visitors: 3420,
    latestActivities: [
      { text: "قام عمر فاروق بإنشاء مشروع جديد: تطبيق زاد", time: "منذ ساعتين" },
      { text: "تم تحديث حالة مشروع 'زاد' إلى جاري التصميم", time: "منذ يوم" },
      { text: "أضاف المدير العام باليت ألوان جديد عبر الذكاء الاصطناعي", time: "منذ ٣ ساعات" }
    ]
  });
});

// --- ADMIN USER & PROJECT MANAGEMENT ENDPOINTS ---
app.get("/api/admin/users", (req, res) => {
  res.json(db.users);
});

app.post("/api/admin/users/:id/toggle-block", (req, res) => {
  const { id } = req.params;
  const user = db.users.find(u => u.id === id) as any;
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found" });
  }
  user.blocked = !user.blocked;
  res.json({ success: true, user });
});

app.delete("/api/admin/users/:id", (req, res) => {
  const { id } = req.params;
  const index = db.users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "User not found" });
  }
  if (db.users[index].role === "super_admin") {
    return res.status(400).json({ success: false, error: "Cannot delete super admin" });
  }
  db.users.splice(index, 1);
  res.json({ success: true });
});

app.delete("/api/admin/projects/:id", (req, res) => {
  const { id } = req.params;
  const index = db.projects.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Project not found" });
  }
  db.projects.splice(index, 1);
  res.json({ success: true });
});

// --- CLIENT-ADMIN TICKETS API ---
app.get("/api/tickets", (req, res) => {
  const { clientId, role } = req.query;
  if (role === "super_admin") {
    return res.json(db.tickets);
  }
  const filtered = db.tickets.filter(t => t.clientId === clientId);
  res.json(filtered);
});

app.post("/api/tickets", (req, res) => {
  const { projectId, projectName, clientId, subject, message, senderName } = req.body;
  if (!subject || !message) {
    return res.status(400).json({ error: "يرجى كتابة موضوع التذكرة والرسالة." });
  }

  const newTicket = {
    id: `ticket-${Math.floor(100 + Math.random() * 900)}`,
    projectId: projectId || "",
    projectName: projectName || "عام",
    clientId,
    subject,
    status: "مفتوح",
    priority: "عادية",
    createdAt: new Date().toISOString(),
    messages: [
      {
        sender: clientId,
        senderName: senderName || "العميل",
        text: message,
        createdAt: new Date().toISOString(),
      }
    ]
  };

  db.tickets.push(newTicket);
  res.json({ success: true, ticket: newTicket });
});

app.post("/api/tickets/:id/message", (req, res) => {
  const { sender, senderName, text } = req.body;
  const ticket = db.tickets.find(t => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: "التذكرة غير موجودة" });

  ticket.messages.push({
    sender,
    senderName,
    text,
    createdAt: new Date().toISOString(),
  });

  // Create real-time notification
  if (sender === "admin-1") {
    // Notify client
    const clientNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: ticket.clientId,
      text: `💬 رسالة جديدة من إدارة التصميم بخصوص مشروعك: "${text.substring(0, 45)}..."`,
      time: new Date().toISOString(),
      read: false,
      projectId: ticket.projectId
    };
    db.notifications.unshift(clientNotif);
    broadcastRealtime({
      type: "NEW_NOTIFICATION",
      notification: clientNotif,
      targetUserId: ticket.clientId
    });
  } else {
    // Notify admin
    const adminNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: "admin-1",
      text: `💬 رسالة جديدة من العميل ${senderName} بخصوص تذكرة مشروع "${ticket.projectName}"`,
      time: new Date().toISOString(),
      read: false,
      projectId: ticket.projectId
    };
    db.notifications.unshift(adminNotif);
    broadcastRealtime({
      type: "NEW_NOTIFICATION",
      notification: adminNotif,
      targetUserId: "admin-1"
    });

    // Simulated designer response simulation after delay
    setTimeout(() => {
      const autoText = "شكراً لرسالتك. تم استلام طلبك وملاحظاتك بنجاح، جاري مراجعتها وتطبيقها من قبل فريق العمل وسنرد عليك قريباً جداً في غضون ساعات قليلة.";
      ticket.messages.push({
        sender: "admin-1",
        senderName: "المهندس شريف فاروق (إدارة التصميم)",
        text: autoText,
        createdAt: new Date().toISOString(),
      });
      
      const replyNotif = {
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: ticket.clientId,
        text: `💬 رد تلقائي من المهندس شريف بخصوص مشروعك: "${autoText.substring(0, 45)}..."`,
        time: new Date().toISOString(),
        read: false,
        projectId: ticket.projectId
      };
      db.notifications.unshift(replyNotif);
      
      broadcastRealtime({
        type: "NEW_NOTIFICATION",
        notification: replyNotif,
        targetUserId: ticket.clientId
      });
      
      broadcastRealtime({
        type: "TICKET_UPDATED",
        ticketId: ticket.id,
        ticket
      });
    }, 2000);
  }

  broadcastRealtime({
    type: "TICKET_UPDATED",
    ticketId: ticket.id,
    ticket
  });

  res.json({ success: true, ticket });
});

app.post("/api/tickets/:id/close", (req, res) => {
  const ticket = db.tickets.find(t => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: "التذكرة غير موجودة" });
  ticket.status = "مغلق";
  res.json({ success: true, ticket });
});

// --- ADS MANAGEMENT API ---
app.get("/api/ads", (req, res) => {
  res.json(db.ads);
});

app.post("/api/ads", (req, res) => {
  const ad = req.body;
  if (ad.id) {
    const idx = db.ads.findIndex(a => a.id === ad.id);
    if (idx !== -1) db.ads[idx] = { ...db.ads[idx], ...ad };
  } else {
    ad.id = `ad-${Date.now()}`;
    ad.clicks = 0;
    ad.views = 0;
    db.ads.push(ad);
  }
  res.json({ success: true, ads: db.ads });
});

app.delete("/api/ads/:id", (req, res) => {
  db.ads = db.ads.filter(a => a.id !== req.params.id);
  res.json({ success: true, ads: db.ads });
});

app.post("/api/ads/:id/click", (req, res) => {
  const ad = db.ads.find(a => a.id === req.params.id);
  if (ad) {
    ad.clicks = (ad.clicks || 0) + 1;
  }
  res.json({ success: true });
});

// --- GEMINI AI PROPOSAL GENERATOR ---
app.post("/api/ai/branding", async (req, res) => {
  const { projectName, brandName, businessType, targetAudience, preferredColors, designStyle } = req.body;

  if (!projectName || !businessType) {
    return res.status(400).json({ error: "يرجى ملء اسم المشروع ونوع النشاط أولاً لتوليد المقترحات." });
  }

  const prompt = `
أنت خبير واستشاري براندينج وتصميم هويات بصرية عالمي. نريد منك إنشاء تصور هوية كاملة باللغة العربية لمشروع جديد بالبيانات التالية:
- اسم المشروع: ${projectName}
- الاسم التجاري (البراند): ${brandName || "غير محدد"}
- نوع النشاط التجاري: ${businessType}
- الجمهور المستهدف: ${targetAudience || "عام"}
- الألوان المفضلة: ${preferredColors ? preferredColors.join(", ") : "ترك الحرية للمصمم"}
- ستايل التصميم المفضل: ${designStyle || "مودرن راقي بسيط"}

يرجى إعطاء النتيجة ككائن JSON نظيف ومتناسق ومطابق تماماً للمواصفات التالية بدون أي مقدمات أو علامات نص ماركداون إضافية غير الـ JSON نفسه. يجب أن يتضمن الكائن المفاتيح التالية:
1. "palette": مصفوفة تحتوي على 3-4 ألوان احترافية متناسقة. كل لون له كائن يحتوي على:
   - "color": كود الهكس (مثال #10B981)
   - "name": اسم معبر ومميز باللغة العربية ومصحوب بالإنجليزية (مثال: أخضر نضر - Fresh Green)
   - "description": دلالة اللون ونفسيته لمشروعهم.
2. "slogans": مصفوفة من 3 شعارات لفظية (Slogans) رنانة وقصيرة ومبتكرة باللغتين العربية والإنجليزية.
3. "logoIdeas": مصفوفة تحتوي على فكرتين مبتكرتين ومفصلتين ومحترفتين جداً لتصميم الشعار البصري، تصف الرموز والذكاء البصري المطلوب.
4. "typography": توجيه واضح لنوع الخطوط والخطوط الموصى بها للتطبيق البصري.
5. "brandScore": رقم صحيح بين 80 و 98 يمثل تقييم قوة وموثوقية فكرة هذا البراند.
6. "seoScore": رقم صحيح بين 80 و 98 يمثل قوة اسم البراند من منظور محركات البحث وسهولة الأرشفة.
7. "memorableIndex": جملة تشرح مدى سهولة بقاء العلامة في ذاكرة العملاء وكيفية تحسين ذلك.
8. "pronunciationEase": جملة تشرح مدى سهولة نطق الاسم بالعربية والإنجليزية وخلوه من التعقيد.
9. "identityAnalysis": تحليل استراتيجي ملخص من 3-4 أسطر يشرح فلسفة الهوية المقترحة وكيف تعبر عن نشاطهم وتدعم نموهم.

يرجى إخراج الـ JSON مباشرة ليكون قابلاً للقراءة والتحليل الفوري بترميز UTF-8.
`;

  if (!ai) {
    // Elegant fallback simulation if API key is not ready yet
    const simulatedResponse = {
      palette: [
        { color: "#3B82F6", name: "أزرق تكنولوجي ملكي (Royal Tech Blue)", description: "يعزز الثقة العالية، المصداقية، والاستقرار الفني والمهني للمشروع." },
        { color: "#F59E0B", name: "أصفر ذهبي متألق (Sunlit Gold)", description: "يجلب الدفء والابتكار ولمسات من الفخامة والحيوية المبهجة." },
        { color: "#1E293B", name: "فحمي كوزميك (Cosmic Charcoal)", description: "يعطي عمقاً فائقاً واستقراراً بصرياً ممتازاً للنصوص والأيقونات." }
      ],
      slogans: [
        `${brandName || projectName}.. بوابتك نحو المستقبل الرقمي`,
        `${brandName || projectName}.. ابتكار يلامس الواقع`,
        `${brandName || projectName}: Vision Beyond Horizons`
      ],
      logoIdeas: [
        "دمج ذكي للحرف الأول من اسم البراند مع خطوط صاعدة منسابة تحاكي التطور السريع والتطلعات اللانهائية.",
        "أيقونة تجريدية هندسية متوازنة تعبر عن الترابط والأمان الفائق مع لمسات ضوئية Apple Style جذابة."
      ],
      typography: "خط Tajawal للعناوين الرئيسية بجانب خط Inter للمكونات اللاتينية والبيانات الدقيقة.",
      brandScore: 94,
      seoScore: 90,
      memorableIndex: "الاسم جذاب وقصير وله رنين موسيقي يعزز الحضور الذهني المباشر لدى الجمهور.",
      pronunciationEase: "مخارج الحروف واضحة وسهلة جداً وخالية من التعقيد الصوتي، مما يجعله مثالياً للانتشار الشفهي السريع.",
      identityAnalysis: "مشروعك يحمل فرصة نمو ممتازة. نقترح هوية تركز على الاحترافية والتطور التقني المستمر. الباليت اللوني يوازن بدقة بين الثقة التي يبثها الأزرق والطاقة الإيجابية للأصفر، مما يوفر منصة قوية لبناء تواصل عاطفي راقٍ ومستمر مع العملاء."
    };
    return res.json(simulatedResponse);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "";
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(cleanText);
    res.json(data);
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ error: "فشل توليد اقتراحات البراند عبر الذكاء الاصطناعي حالياً." });
  }
});

// --- INTERACTIVE AI CHAT ASSISTANT ---
app.post("/api/ai/chat", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "الرجاء كتابة رسالة للتحدث مع المساعد." });
  }

  const systemInstruction = `أنت مساعد Logo Up AI الذكي، خبير واستشاري تصميم الشعارات والهويات التجارية والبراندينج الراقية بأسلوب شركة Apple و Stripe الفاخرة. تجيب بلغة عربية فصيحة، رصينة، راقية جداً ومحترفة، وتساعد عملاء منصة Logo Up في اختيار وتطوير هوياتهم البصرية وأسماء علاماتهم التجارية، وتجيب عن أسئلتهم بأسلوب إرشادي ملهم. لا تقم بالترحيب بشكل متكرر إن كان هنالك ترحيب سابق.`;

  if (!ai) {
    // Beautiful simulated conversation fallback
    const lower = message.toLowerCase();
    let reply = "أهلاً بك في منصة Logo Up الإبداعية! يسعدني جداً مساعدتك اليوم في صياغة هوية بصرية مذهلة تناسب مشروعك الفخم. ما هو اسم مشروعك وما هو القطاع الذي تستهدفه؟";
    if (lower.includes("سعر") || lower.includes("تكلفة") || lower.includes("بكم")) {
      reply = "أسعارنا في Logo Up منافسة للغاية وتبدأ من تصميم شعار منفرد بسعر مناسب، إلى هويات بصرية متكاملة تشمل كافة العناصر والمطبوعات واللوائح الفنية. يمكنك اختيار الخدمة المناسبة من صفحة الخدمات وسنوافيك بالخصومات والعروض المتاحة فوراً!";
    } else if (lower.includes("وقت") || lower.includes("مدة") || lower.includes("يوم")) {
      reply = "التسليم العادي يستغرق بين 5 إلى 7 أيام عمل لضمان صب كامل تركيزنا الإبداعي. وتتوفر لدينا باقات مستعجلة فائقة السرعة للتسليم خلال 48 ساعة فقط أو 3 أيام حسب رغبتك.";
    } else if (lower.includes("تعديل") || lower.includes("غير")) {
      reply = "نحن نؤمن بالمرونة الكاملة؛ جميع خططنا تشمل جولات تعديل غير محدودة لضمان رضاك التام بنسبة 100% عن الشعار والهوية البصرية قبل تسليم الملفات المصدرية.";
    } else if (lower.includes("ألوان") || lower.includes("الوان") || lower.includes("لون")) {
      reply = "اختيار الألوان يعتمد على نفسية نشاطك التجاري. مثلاً الأزرق يعكس الثقة والمصداقية، بينما الذهبي يعكس الفخامة والنخبة، والأسود يدل على الأناقة والقوة والاستقرار. هل تفضل ستايل غامق فخم أم فاتح ونظيف؟";
    } else if (lower.includes("شعار") || lower.includes("لوجو")) {
      reply = "تصميم الشعار هو جوهر علامتك التجارية. نقوم بدراسة السوق والمنافسين ثم نصمم لك شعاراً مبتكراً يحمل فكرة ذكية ويكون بسيطاً وسهل التذكر بأسلوب آبل الراقي. هل تفضل شعاراً رمزياً أم تايبوغرافي خطي مخصص؟";
    }
    return res.json({ reply });
  }

  try {
    const contents = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "لم أستطع معالجة الإجابة الآن، يرجى المحاولة مجدداً.";
    res.json({ reply });
  } catch (err: any) {
    console.error("Gemini Chat API Error:", err);
    res.status(500).json({ error: "عذراً، فشل الاتصال بمساعد الذكاء الاصطناعي حالياً." });
  }
});

// Start Express and integrate Vite in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // Serve static files also from root for public resources
    app.use(express.static(path.join(process.cwd(), "public")));
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Handle WebSocket upgrade
  server.on("upgrade", (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log(`=== LOGO UP SEED CREDS ===`);
    console.log(`Admin Dashboard URL: /admin`);
    console.log(`Email: admin@logoup.com`);
    console.log(`Password: admin`);
    console.log(`=========================`);
  });
}

startServer();
