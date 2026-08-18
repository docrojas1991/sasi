/* ============================================================
   TELAR · Modelo de datos (simula el backend / fuente de verdad)
   Cada entidad de negocio mantiene su relación con el tenant.
   ============================================================ */

export type TenantStatus = "activo" | "trial" | "suspendido";
export type DomainStatus = "ninguno" | "pendiente" | "verificado";

export interface SectionScheduleItem {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface SiteSection {
  id: string;
  type: "hero" | "servicios" | "galeria" | "horarios" | "contacto" | "faq" | "texto" | string;
  heading: string;
  text: string;
  cta?: string;
  imageDisplayMode?: "carousel" | "grid" | "single";
  images?: string[];
  schedule?: SectionScheduleItem[];
}
export interface SitePage {
  id: string;
  name: string;
  sections: SiteSection[];
}
export interface TenantSite {
  template: string;
  published: boolean;
  themeColor: string;
  font: string;
  seoTitle: string;
  seoDesc: string;
  pages: SitePage[];
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  category: string;
  city: string;
  phone: string;
  email: string;
  owner: string;
  planId: string;
  billing: "mensual" | "anual";
  status: TenantStatus;
  createdAt: string;
  renewal: string;
  customDomain: string | null;
  domainStatus: DomainStatus;
  visits: number[];
  leadsCount: number;
  usersCount: number;
  site: TenantSite;
}

export type Role =
  | "Super Admin"
  | "Owner"
  | "Admin"
  | "Editor"
  | "Recepción"
  | "Marketing"
  | "Contabilidad";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  tenantId: string | null;
  lastAccess: string;
  status: "activo" | "invitado";
}

export interface Plan {
  id: string;
  name: string;
  monthly: number;
  yearly: number;
  tagline: string;
  features: string[];
  limits: string;
  highlight?: boolean;
}

export interface Invoice {
  id: string;
  tenantId: string;
  concept: string;
  amount: number;
  date: string;
  status: "pagado" | "pendiente" | "fallido";
  method: string;
}

export interface LogEntry {
  id: string;
  ts: string;
  actor: string;
  action: string;
  detail: string;
  severity: "info" | "warn" | "crit";
}

export interface Lead {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  source: string;
  date: string;
  status: "nuevo" | "contactado" | "convertido" | "descartado";
}

export interface ServiceItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  kind: "único" | "add-on" | "recurrente";
  demand: "alta" | "media";
}

export interface Connector {
  id: string;
  name: string;
  cat: string;
  desc: string;
  status: "estable" | "beta";
  flag?: string;
  enabled: boolean;
}

export interface Template {
  id: string;
  name: string;
  cat: string;
  img: string;
  tone: string;
}

/* ---------------- helpers ---------------- */

export const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const BASE_DOMAIN = "vixoradigital.com";

const P = (name: string, sections: [string, string, string, string][]) => ({
  id: slugify(name),
  name,
  sections: sections.map(([type, heading, text, cta], i) => ({
    id: `${slugify(name)}-s${i}`,
    type,
    heading,
    text,
    cta,
  })),
});

export function makeDefaultSite(t: {
  name: string;
  category: string;
  city: string;
}): TenantSite {
  return {
    template: "Obsidian Violet Pro",
    published: true,
    themeColor: "#8b5cf6",
    font: "Inter",
    seoTitle: `${t.name} — ${t.category} en ${t.city}`,
    seoDesc: `${t.name} · ${t.category}. Servicios profesionales, reserva o cotiza hoy en ${t.city}.`,
    pages: [
      P("Inicio", [
        ["hero", t.name, `${t.category} líder en ${t.city}. Servicio garantizado con atención personalizada.`, "Reservar Cita / Pedir"],
        ["servicios", "Especialidades y Servicios", "Nuestra oferta principal con los estándares más exigentes del sector.", "Ver detalles"],
        ["testimonios", "Opiniones Verificadas", "Más de 500 clientes satisfechos con 4.9★ de valoración promedio.", "Ver opiniones"],
        ["contacto", "Contacto Directo", "Estamos a tu servicio. Escríbenos o agenda tu cita ahora.", "Enviar consulta"],
      ]),
      P("Servicios", [
        ["hero", "Nuestros Servicios Destacados", "Transparencia, rapidez y calidad en cada tratamiento o proyecto.", "Solicitar información"],
        ["lista", "Catálogo Completo", "Explora todo nuestro portafolio sin sorpresas.", "Consultar precios"],
      ]),
      P("Nosotros", [
        ["hero", "Quiénes Somos", "Equipo profesional de amplia trayectoria atendiendo en tu ciudad.", "Conócenos"],
      ]),
      P("Contacto", [
        ["formulario", "Escríbenos Directamente", "Atendemos solicitudes en menos de 24 horas.", "Enviar mensaje"],
      ]),
    ],
  };
}

/* ---------------- planes (configurables desde Super Admin) ---------------- */

export const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Básico",
    monthly: 29,
    yearly: 278,
    tagline: "Para lanzar tu presencia digital hoy.",
    features: [
      "Subdominio incluido (.telar.app)",
      "Website con plantilla",
      "Hosting + SSL automático",
      "Panel de administración",
      "1 usuario incluido",
    ],
    limits: "3 páginas · 1 sitio · 500 visitas/mes",
  },
  {
    id: "pro",
    name: "Profesional",
    monthly: 59,
    yearly: 566,
    tagline: "El estándar para negocios que crecen.",
    features: [
      "Todo lo del plan Básico",
      "Dominio personalizado + SSL",
      "SEO y schema LocalBusiness",
      "Google Business Profile",
      "Herramientas de IA (contenido)",
      "Analytics avanzado",
      "5 usuarios · roles y permisos",
    ],
    limits: "10 páginas · 1 sitio · 10k visitas/mes",
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 119,
    yearly: 1142,
    tagline: "Automatización y potencia completa.",
    features: [
      "Todo lo del plan Profesional",
      "Automatizaciones y workflows",
      "CRM integrado",
      "Chatbot IA en tu sitio",
      "API + webhooks",
      "Integraciones avanzadas",
      "Soporte prioritario",
      "Usuarios ilimitados",
    ],
    limits: "Páginas ilimitadas · 3 sitios · tráfico sin tope",
  },
];

/* ---------------- tenants semilla ---------------- */

const T = (
  id: string,
  name: string,
  slug: string,
  category: string,
  city: string,
  owner: string,
  planId: string,
  status: TenantStatus,
  createdAt: string,
  renewal: string,
  customDomain: string | null,
  domainStatus: DomainStatus,
  template: string,
  color: string,
  visits: number[],
): Tenant => ({
  id,
  name,
  slug,
  category,
  city,
  phone: "+1 (555) 01" + id.slice(-2) + "-2210",
  email: `hola@${slug}.telar.vixoradigital.com`,
  owner,
  planId,
  billing: "mensual",
  status,
  createdAt,
  renewal,
  customDomain,
  domainStatus,
  visits,
  leadsCount: Math.round(visits[visits.length - 1] / 24),
  usersCount: planId === "premium" ? 6 : planId === "pro" ? 4 : 1,
  site: { ...makeDefaultSite({ name, category, city }), template, themeColor: color, published: status !== "suspendido" },
});

export const TENANTS: Tenant[] = [
  T("t_01", "La Brasa Restaurante", "labrasa", "Restaurante", "Austin, TX", "Mariana López", "pro", "activo", "2025-03-14", "2026-03-14", "labrasa.com", "verificado", "Restaurante", "#1e4d3b", [820, 940, 1010, 980, 1120, 1250, 1180, 1310, 1420, 1380, 1510, 1620]),
  T("t_02", "Fade & Co. Barbería", "fadeco", "Barbería", "Phoenix, AZ", "Derek James", "pro", "activo", "2025-04-02", "2026-04-02", null, "ninguno", "Barbería", "#2b2620", [540, 610, 590, 680, 720, 810, 860, 900, 940, 1010, 1080, 1150]),
  T("t_03", "Sparkle Pro Cleaning", "sparklepro", "Limpieza", "Dallas, TX", "Ana Ferreira", "premium", "activo", "2025-01-22", "2026-01-22", "sparklepro.dfw", "verificado", "Limpieza", "#0e7490", [1200, 1350, 1290, 1480, 1600, 1720, 1690, 1830, 1980, 2100, 2240, 2390]),
  T("t_04", "Clínica Sonrisa", "clinica-sonrisa", "Dental", "Houston, TX", "Dr. Raúl Vega", "pro", "activo", "2025-05-30", "2026-05-30", null, "ninguno", "Dental", "#0369a1", [430, 470, 520, 500, 560, 610, 640, 690, 730, 760, 810, 860]),
  T("t_05", "Casa Nova Estates", "casanova", "Inmobiliaria", "Miami, FL", "Lucía Herrera", "premium", "activo", "2025-02-11", "2026-02-11", "casanova.estate", "verificado", "Inmobiliaria", "#78552b", [980, 1040, 1180, 1120, 1260, 1350, 1480, 1520, 1610, 1720, 1800, 1930]),
  T("t_06", "Iron District Gym", "irondistrict", "Fitness", "Denver, CO", "Marcus Reid", "basic", "trial", "2026-02-01", "2026-03-01", null, "ninguno", "Fitness", "#c2410c", [120, 180, 240, 310, 390, 450, 520, 600, 680, 740, 810, 890]),
  T("t_07", "Construrama", "construrama", "Construcción", "San Antonio, TX", "Pedro Salinas", "pro", "activo", "2025-06-18", "2026-06-18", null, "pendiente", "Construcción", "#a16207", [310, 340, 380, 420, 470, 520, 560, 610, 650, 700, 760, 820]),
  T("t_08", "Bella Luna Beauty", "bellaluna", "Belleza", "Los Angeles, CA", "Camila Duarte", "basic", "activo", "2025-07-09", "2026-07-09", null, "ninguno", "Belleza", "#9d4e63", [260, 300, 350, 330, 380, 420, 460, 500, 540, 590, 630, 680]),
];

/* ---------------- usuarios ---------------- */

export const USERS: User[] = [
  { id: "u_01", name: "Alex Rivera", email: "alex@vixoradigital.com", role: "Super Admin", tenantId: null, lastAccess: "hoy · 09:42", status: "activo" },
  { id: "u_02", name: "Mariana López", email: "mariana@labrasa.com", role: "Owner", tenantId: "t_01", lastAccess: "hoy · 08:15", status: "activo" },
  { id: "u_03", name: "Derek James", email: "derek@fadeco.co", role: "Owner", tenantId: "t_02", lastAccess: "ayer · 19:03", status: "activo" },
  { id: "u_04", name: "Ana Ferreira", email: "ana@sparklepro.com", role: "Owner", tenantId: "t_03", lastAccess: "hoy · 07:51", status: "activo" },
  { id: "u_05", name: "Sofía Reyes", email: "sofia@labrasa.com", role: "Recepción", tenantId: "t_01", lastAccess: "hoy · 09:10", status: "activo" },
  { id: "u_06", name: "Tom Aguilar", email: "tom@sparklepro.com", role: "Marketing", tenantId: "t_03", lastAccess: "hace 2 días", status: "activo" },
  { id: "u_07", name: "Dr. Raúl Vega", email: "rvega@sonrisa.mx", role: "Owner", tenantId: "t_04", lastAccess: "hace 3 días", status: "activo" },
  { id: "u_08", name: "Lucía Herrera", email: "lucia@casanova.estate", role: "Owner", tenantId: "t_05", lastAccess: "hoy · 10:22", status: "activo" },
  { id: "u_09", name: "Elena Prieto", email: "elena@casanova.estate", role: "Contabilidad", tenantId: "t_05", lastAccess: "ayer · 16:40", status: "activo" },
  { id: "u_10", name: "Marcus Reid", email: "marcus@irondistrict.fit", role: "Owner", tenantId: "t_06", lastAccess: "hoy · 06:30", status: "activo" },
  { id: "u_11", name: "Jorge Peña", email: "jorge@construrama.mx", role: "Editor", tenantId: "t_07", lastAccess: "invitación pendiente", status: "invitado" },
  { id: "u_12", name: "Camila Duarte", email: "cami@bellaluna.studio", role: "Owner", tenantId: "t_08", lastAccess: "hace 5 días", status: "activo" },
];

/* ---------------- facturas / pagos ---------------- */

export const INVOICES: Invoice[] = [
  { id: "INV-2108", tenantId: "t_03", concept: "Plan Premium · mensual", amount: 119, date: "2026-02-22", status: "pagado", method: "Visa ·· 4421" },
  { id: "INV-2107", tenantId: "t_01", concept: "Plan Profesional · mensual", amount: 59, date: "2026-02-14", status: "pagado", method: "Amex ·· 3007" },
  { id: "INV-2106", tenantId: "t_05", concept: "Plan Premium · mensual", amount: 119, date: "2026-02-11", status: "pagado", method: "Visa ·· 9910" },
  { id: "INV-2105", tenantId: "t_07", concept: "Setup Google Business", amount: 99, date: "2026-02-10", status: "pagado", method: "Mastercard ·· 5518" },
  { id: "INV-2104", tenantId: "t_02", concept: "Plan Profesional · mensual", amount: 59, date: "2026-02-02", status: "fallido", method: "Visa ·· 1123" },
  { id: "INV-2103", tenantId: "t_04", concept: "Chatbot IA · add-on", amount: 29, date: "2026-01-29", status: "pagado", method: "Visa ·· 7745" },
  { id: "INV-2102", tenantId: "t_08", concept: "Plan Básico · mensual", amount: 29, date: "2026-01-09", status: "pendiente", method: "—" },
  { id: "INV-2101", tenantId: "t_01", concept: "SEO local · servicio", amount: 149, date: "2026-01-06", status: "pagado", method: "Amex ·· 3007" },
  { id: "INV-2100", tenantId: "t_03", concept: "Website a medida · servicio", amount: 490, date: "2025-12-18", status: "pagado", method: "Visa ·· 4421" },
  { id: "INV-2099", tenantId: "t_05", concept: "Plan Premium · mensual", amount: 119, date: "2026-01-11", status: "pagado", method: "Visa ·· 9910" },
];

/* ---------------- audit log ---------------- */

export const LOGS: LogEntry[] = [
  { id: "lg_14", ts: "2026-02-24 09:42", actor: "alex@vixoradigital.com", action: "auth.login", detail: "Inicio de sesión Super Admin (2FA ok)", severity: "info" },
  { id: "lg_13", ts: "2026-02-24 08:12", actor: "sistema", action: "billing.payment_failed", detail: "INV-2104 · Fade & Co. — reintento programado en 3 días", severity: "warn" },
  { id: "lg_12", ts: "2026-02-23 18:47", actor: "mariana@labrasa.com", action: "website.publish", detail: "labrasa.telar.vixoradigital.com publicado (v12)", severity: "info" },
  { id: "lg_11", ts: "2026-02-23 15:02", actor: "sistema", action: "domain.verified", detail: "sparklepro.dfw — DNS + SSL verificados", severity: "info" },
  { id: "lg_10", ts: "2026-02-22 11:30", actor: "webhook.stripe", action: "billing.invoice_paid", detail: "INV-2108 · $119 · Sparkle Pro Cleaning", severity: "info" },
  { id: "lg_09", ts: "2026-02-21 09:15", actor: "alex@vixoradigital.com", action: "tenant.create", detail: "Iron District Gym → irondistrict.telar.vixoradigital.com (trial 14d)", severity: "info" },
  { id: "lg_08", ts: "2026-02-20 17:26", actor: "sistema", action: "security.rate_limited", detail: "429 · 38 req/s desde 203.0.113.7 hacia /api/v1/auth", severity: "warn" },
  { id: "lg_07", ts: "2026-02-19 10:05", actor: "alex@telar.app", action: "plan.update", detail: "Profesional: $55 → $59/mes (efectivo próximo ciclo)", severity: "warn" },
  { id: "lg_06", ts: "2026-02-18 14:41", actor: "lucia@casanova.estate", action: "user.invite", detail: "Elena Prieto invitada como Contabilidad", severity: "info" },
  { id: "lg_05", ts: "2026-02-17 08:00", actor: "sistema", action: "cron.ssl_renewal", detail: "12 certificados renovados automáticamente", severity: "info" },
  { id: "lg_04", ts: "2026-02-15 19:22", actor: "alex@telar.app", action: "tenant.suspend", detail: "Tenant de prueba suspendido por impago (60d)", severity: "crit" },
  { id: "lg_03", ts: "2026-02-14 07:33", actor: "webhook.stripe", action: "billing.invoice_paid", detail: "INV-2107 · $59 · La Brasa Restaurante", severity: "info" },
  { id: "lg_02", ts: "2026-02-12 12:18", actor: "sistema", action: "ai.generation", detail: "Sitio generado para irondistrict (prompt: gimnasio en Denver)", severity: "info" },
  { id: "lg_01", ts: "2026-02-10 16:54", actor: "jorge@construrama.mx", action: "auth.login_failed", detail: "3 intentos fallidos — cuenta bloqueada 15 min", severity: "warn" },
];

/* ---------------- leads ---------------- */

export const LEADS: Lead[] = [
  { id: "ld_10", tenantId: "t_01", name: "Paula Méndez", email: "paula.m@gmail.com", source: "Formulario web", date: "2026-02-24", status: "nuevo" },
  { id: "ld_09", tenantId: "t_03", name: "Greg Olson", email: "golson@corp.com", source: "Chatbot IA", date: "2026-02-24", status: "nuevo" },
  { id: "ld_08", tenantId: "t_02", name: "Tyler Brooks", email: "tyler.b@outlook.com", source: "Google Business", date: "2026-02-23", status: "contactado" },
  { id: "ld_07", tenantId: "t_05", name: "Renata Fox", email: "renata@invest.co", source: "Formulario web", date: "2026-02-23", status: "contactado" },
  { id: "ld_06", tenantId: "t_04", name: "Iván Castro", email: "ivan.c@yahoo.com", source: "Llamada entrante", date: "2026-02-22", status: "convertido" },
  { id: "ld_05", tenantId: "t_03", name: "Misty Corp.", email: "ops@misty.com", source: "Campaña email", date: "2026-02-21", status: "convertido" },
  { id: "ld_04", tenantId: "t_08", name: "Jade Wilson", email: "jade.w@gmail.com", source: "Instagram", date: "2026-02-20", status: "nuevo" },
  { id: "ld_03", tenantId: "t_01", name: "Omar Haddad", email: "omar.h@corp.com", source: "Chatbot IA", date: "2026-02-19", status: "contactado" },
  { id: "ld_02", tenantId: "t_07", name: "Big Build LLC", email: "rfq@bigbuild.com", source: "Formulario web", date: "2026-02-18", status: "nuevo" },
  { id: "ld_01", tenantId: "t_06", name: "Kai Turner", email: "kai.t@gmail.com", source: "Google Ads", date: "2026-02-17", status: "descartado" },
];

/* ---------------- servicios adicionales ---------------- */

export const SERVICES: ServiceItem[] = [
  { id: "sv_01", name: "Website a medida", desc: "Diseño y desarrollo sobre tu tenant, listo para publicar.", price: 490, kind: "único", demand: "alta" },
  { id: "sv_02", name: "Setup de dominio + DNS", desc: "Configuración completa de dominio propio y SSL.", price: 79, kind: "único", demand: "alta" },
  { id: "sv_03", name: "Google Business Profile", desc: "Alta, verificación y optimización de ficha local.", price: 99, kind: "único", demand: "alta" },
  { id: "sv_04", name: "SEO local", desc: "Schema LocalBusiness, citas y optimización on-page.", price: 149, kind: "único", demand: "media" },
  { id: "sv_05", name: "Chatbot IA", desc: "Asistente entrenado con la info del negocio, en su sitio.", price: 29, kind: "recurrente", demand: "alta" },
  { id: "sv_06", name: "Paquete de contenido IA", desc: "30 publicaciones + descripciones generadas y editadas.", price: 120, kind: "único", demand: "media" },
  { id: "sv_07", name: "Sistema de citas", desc: "Reservas online con recordatorios automáticos.", price: 39, kind: "recurrente", demand: "alta" },
  { id: "sv_08", name: "Email marketing", desc: "Flujos de bienvenida, carritos y reactivación.", price: 25, kind: "recurrente", demand: "media" },
  { id: "sv_09", name: "Integración WhatsApp", desc: "Botón, catálogo y respuestas automáticas.", price: 19, kind: "recurrente", demand: "alta" },
  { id: "sv_10", name: "Automatización a medida", desc: "Workflows con triggers y acciones a tu medida.", price: 240, kind: "único", demand: "media" },
];

/* ---------------- conectores / integraciones ---------------- */

export const CONNECTORS: Connector[] = [
  { id: "cn_01", name: "Stripe", cat: "Pagos", desc: "Suscripciones, cobros y webhooks de facturación.", status: "estable", enabled: true },
  { id: "cn_02", name: "Google Business Profile", cat: "Presencia local", desc: "Sincroniza reseñas, horarios y publicaciones.", status: "estable", enabled: true },
  { id: "cn_03", name: "Google Analytics 4", cat: "Analytics", desc: "Eventos y conversiones por tenant.", status: "estable", enabled: true },
  { id: "cn_04", name: "Search Console", cat: "SEO", desc: "Indexación y rendimiento de búsqueda.", status: "estable", enabled: false },
  { id: "cn_05", name: "Google Maps", cat: "Presencia local", desc: "Mapas y fichas embebidas en cada sitio.", status: "estable", enabled: true },
  { id: "cn_06", name: "Gmail / Workspace", cat: "Email", desc: "Notificaciones transaccionales y SMTP.", status: "estable", enabled: true },
  { id: "cn_07", name: "Meta (Facebook/IG)", cat: "Marketing", desc: "Catálogo y campañas conectadas.", status: "beta", enabled: false },
  { id: "cn_08", name: "WhatsApp Business", cat: "Mensajería", desc: "Click-to-chat y respuestas automáticas.", status: "estable", enabled: true },
  { id: "cn_09", name: "Twilio", cat: "Mensajería", desc: "SMS transaccionales y recordatorios.", status: "estable", enabled: false },
  { id: "cn_10", name: "HubSpot CRM", cat: "CRM", desc: "Sincronización bidireccional de contactos.", status: "beta", flag: "CRM", enabled: false },
  { id: "cn_11", name: "Calendarios (Google/Outlook)", cat: "Productividad", desc: "Citas y disponibilidad en tiempo real.", status: "estable", flag: "APPOINTMENTS", enabled: true },
  { id: "cn_12", name: "Mailchimp", cat: "Email", desc: "Listas y campañas de email marketing.", status: "estable", enabled: false },
];

/* ---------------- plantillas ---------------- */

export const TEMPLATES: Template[] = [
  { id: "tp_01", name: "La Brasa", cat: "Restaurante", img: "https://image.qwenlm.ai/generated-images/81e79039-283f-49d2-b741-18a631463668/_result.png", tone: "Editorial oscuro con acentos ámbar" },
  { id: "tp_02", name: "Fade & Co.", cat: "Barbería", img: "https://image.qwenlm.ai/generated-images/24194028-e2a7-42fe-95db-7f5c34e0e29f/_result.png", tone: "Carbón + dorado, tipografía condensada" },
  { id: "tp_03", name: "Sparkle Pro", cat: "Limpieza", img: "https://image.qwenlm.ai/generated-images/75972133-6890-41a8-826e-882fe13698a1/_result.png", tone: "Blanco fresco con aguamarina" },
  { id: "tp_04", name: "Clínica Sonrisa", cat: "Dental", img: "https://image.qwenlm.ai/generated-images/53d7c203-152c-4fff-be61-c7dcd8d34036/_result.png", tone: "Clínico, confiable, azul cielo" },
  { id: "tp_05", name: "Casa Nova", cat: "Inmobiliaria", img: "https://image.qwenlm.ai/generated-images/4a65c2eb-023b-4ece-8063-5c0acdf89860/_result.png", tone: "Editorial cálido con listado de propiedades" },
  { id: "tp_06", name: "Iron District", cat: "Fitness", img: "https://image.qwenlm.ai/generated-images/68de6a60-8adf-4e9f-8475-20ad757c0c8c/_result.png", tone: "Energía oscura con naranja vibrante" },
  { id: "tp_07", name: "Construrama", cat: "Construcción", img: "https://image.qwenlm.ai/generated-images/c1e239e4-8bf1-4b97-a04b-2d38e78041aa/_result.png", tone: "Industrial: carbón + amarillo de obra" },
  { id: "tp_08", name: "Bella Luna", cat: "Belleza", img: "https://image.qwenlm.ai/generated-images/adb38fd3-1eb2-4c97-bae6-d0ce2619bee0/_result.png", tone: "Blush + esmeralda, serif elegante" },
];

/* ---------------- métricas de plataforma ---------------- */

export const MRR_SERIES = [4200, 4650, 5100, 5480, 6020, 6610, 7180, 7900, 8650, 9480, 10350, 11240];
export const VISITS_SERIES = [18200, 20100, 19400, 22800, 25100, 27900, 26800, 30200, 33400, 36100, 39800, 43600];
export const MONTHS = ["Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic", "Ene", "Feb"];

export const FAQS: [string, string][] = [
  [
    "¿El multi-tenant es real o es una app por cliente?",
    "Es multi-tenant lógico desde el diseño: una sola plataforma, un solo despliegue, y cada negocio opera en su tenant aislado con datos, usuarios, dominio, sitio y facturación propios. Un usuario del tenant A jamás puede leer datos del tenant B — el backend valida el acceso en cada petición, no solo el subdominio.",
  ],
  [
    "¿Puedo crear clientes manualmente desde el panel?",
    "Sí. El Super Admin puede crear tenants en segundos: eliges plan, el sistema genera el subdominio con SSL y el sitio base, y el cliente recibe credenciales por email. Ideal para ventas presenciales o clientes que no se registran solos.",
  ],
  [
    "¿Cómo funcionan los dominios propios?",
    "El cliente agrega su dominio, el sistema le muestra los registros DNS exactos (A y CNAME), verifica la propagación y emite SSL automáticamente. A partir de ahí, cada hostname resuelve a su tenant sin configuración manual.",
  ],
  [
    "¿Los pagos dependen del frontend?",
    "Nunca. La fuente de verdad es el backend vía webhooks de la pasarela (Stripe u otra). El frontend solo refleja el estado de la suscripción; si un pago falla, el sistema aplica la política que definas: reintento, aviso, grace period o suspensión.",
  ],
  [
    "¿Qué incluye la IA?",
    "Generación de sitios a partir de una descripción, textos, FAQs, descripciones de servicios, sugerencias de SEO y un chatbot entrenado con la información de cada negocio. La arquitectura usa adapters: hoy OpenAI o Anthropic, mañana otro proveedor, sin reescribir el producto.",
  ],
  [
    "¿Puedo vender servicios además de la membresía?",
    "Sí. La plataforma distingue tres líneas de ingreso: suscripciones recurrentes, servicios únicos (setup de dominio, SEO, sitio a medida) y add-ons recurrentes (chatbot IA, sistema de citas, WhatsApp). Cada uno con su propio flujo de cobro.",
  ],
  [
    "¿Sirve para escalar a cientos o miles de clientes?",
    "Esa es la idea central: build once, reuse many times. Cada nuevo cliente es un registro en la base de datos, no una aplicación nueva. Empiezas con un monolito modular y separas módulos solo cuando el crecimiento lo exija.",
  ],
];
