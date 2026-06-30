export interface User {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "client";
  avatar: string;
  createdAt?: string;
  blocked?: boolean;
  phone?: string;
}

export interface SiteSettings {
  siteName: string;
  siteNameAr: string;
  logoText: string;
  primaryColor: string;
  accentColor: string;
  themeMode: string;
  fontFamily: string;
  seoTitle: string;
  seoDescription: string;
  googleAnalyticsId: string;
  maintenanceMode: boolean;
  smtpHost: string;
  smtpUser: string;
  loaderEnabled: boolean;
  splashEnabled: boolean;
  wizardWhatsappNumber?: string;
  vodafoneCashNumber?: string;
  instaPayId?: string;
  logoUrl?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
  contactFacebook?: string;
  contactInstagram?: string;
  contactTwitter?: string;
  contactTikTok?: string;
}

export interface WhatsAppNumber {
  id: string;
  name: string;
  phone: string;
  country: string;
  service: string;
  status: string; // 'نشط' | 'غير نشط'
  priority: number;
  isDefault: boolean;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string; // 'identity' | 'logo' | 'branding'
  imageBefore: string;
  imageAfter: string;
  description: string;
  caseStudy: string;
  clientName: string;
  year: string;
}

export interface BlogItem {
  id: string;
  title: string;
  category: string;
  tags: string[];
  content: string;
  image: string;
  createdAt: string;
  seoTitle: string;
  seoDesc: string;
}

export interface TimelineEvent {
  title: string;
  date: string;
  status: "completed" | "current" | "pending";
  employeeName?: string;
  notes?: string;
}

export interface FileItem {
  name: string;
  size: string;
  url: string;
  date: string;
}

export interface PaletteColor {
  color: string;
  name: string;
  description: string;
}

export interface AIBranding {
  palette: PaletteColor[];
  slogans: string[];
  logoIdeas: string[];
  typography: string;
  brandScore: number;
  seoScore: number;
  memorableIndex: string;
  pronunciationEase: string;
  identityAnalysis: string;
}

export interface Project {
  id: string;
  clientId: string;
  projectName: string;
  brandName: string;
  businessType: string;
  targetAudience: string;
  country: string;
  language: string;
  description: string;
  brandMessage: string;
  brandVision: string;
  preferredColors: string[];
  avoidColors: string[];
  logoType: string;
  designStyle: string;
  fontType: string;
  hasPreviousLogo: string;
  hasWebsite: string;
  hasDomain: string;
  hasSocial: string;
  notes: string;
  deliverySpeed: string;
  contactMethod: string;
  paymentMethod?: string;
  cashSenderNumber?: string;
  paymentReceiptUrl?: string;
  createdAt: string;
  status: string; // قيد المراجعة | تم قبول الطلب | جاري التصميم | بانتظار مراجعة العميل | جاري تنفيذ التعديلات | تم الانتهاء | تم التسليم
  assignedDesigner: string;
  completionRate: number;
  timeline: TimelineEvent[];
  aiBranding?: AIBranding;
  files: FileItem[];
}

export interface TicketMessage {
  sender: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  projectId: string;
  projectName: string;
  clientId: string;
  subject: string;
  status: "مفتوح" | "مغلق";
  priority: "عادية" | "عالية" | "منخفضة";
  createdAt: string;
  messages: TicketMessage[];
}

export interface AdCampaign {
  id: string;
  title: string;
  image: string;
  targetLocation: string;
  targetDevice: string;
  startDate: string;
  endDate: string;
  clicks: number;
  views: number;
  isActive: boolean;
  placement: string; // 'dashboard_top' | 'sidebar' | 'footer'
}

export interface AdminStats {
  totalUsers: number;
  totalProjects: number;
  pendingProjects: number;
  activeProjects: number;
  completedProjects: number;
  activeTickets: number;
  revenues: number;
  visitors: number;
  latestActivities: { text: string; time: string }[];
}
