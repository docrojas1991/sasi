import React, { useState } from "react";
import { I } from "../components/icons";
import { Badge, Reveal } from "../components/ui";
import type { Tenant, SectionScheduleItem } from "../lib/data";

interface TenantProTemplateProps {
  tenant: Tenant;
  onSendLead?: (name: string, contact: string, message: string) => void;
  isEditable?: boolean;
}

const DEFAULT_SCHEDULE_FALLBACK: SectionScheduleItem[] = [
  { day: "Lunes", open: "09:00", close: "19:00", closed: false },
  { day: "Martes", open: "09:00", close: "19:00", closed: false },
  { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
  { day: "Jueves", open: "09:00", close: "19:00", closed: false },
  { day: "Viernes", open: "09:00", close: "20:00", closed: false },
  { day: "Sábado", open: "10:00", close: "15:00", closed: false },
  { day: "Domingo", open: "10:00", close: "14:00", closed: true },
];

export function TenantProTemplate({ tenant: t, onSendLead }: TenantProTemplateProps) {
  const [activePage, setActivePage] = useState("inicio");
  const [selectedBookingItem, setSelectedBookingItem] = useState<string | null>(null);

  // Form states
  const [leadName, setLeadName] = useState("");
  const [leadContact, setLeadContact] = useState("");
  const [leadService, setLeadService] = useState("");
  const [leadDate, setLeadDate] = useState("");
  const [leadMsg, setLeadMsg] = useState("");
  const [leadSent, setLeadSent] = useState(false);

  // Gallery carousel index
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Floating Chatbot Widget (Customer Facing)
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "bot" | "user"; text: string }>>([
    { sender: "bot", text: `¡Hola! Bienvenido a ${t.name}. ¿Deseas agendar una cita, consultar precios, horarios o hablar por WhatsApp?` },
  ]);
  const [userChatInput, setUserChatInput] = useState("");

  // Checkout modal simulation
  const [checkoutModal, setCheckoutModal] = useState<{ open: boolean; item: any | null }>({ open: false, item: null });
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Integration configs from localStorage for this tenant
  const [configs] = useState<any>(() => {
    try {
      const saved = localStorage.getItem(`vixora_integrations_${t.id}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      cn_01: { apiKey: "pk_live_default", enabled: true },
      cn_08: { phoneNumber: t.phone || "+1 (555) 019-2210", enabled: true },
      cn_05: { enabled: true },
    };
  });

  const site = t.site;
  const currentPage = site.pages.find((p) => p.id === activePage) ?? site.pages[0];
  const whatsappNumber = configs?.cn_08?.phoneNumber || t.phone || "+15550192210";
  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, "");

  // Find custom added sections
  const scheduleSections = currentPage.sections.filter((s) => s.type === "horarios" || s.schedule);
  const gallerySections = currentPage.sections.filter((s) => s.type === "galeria" || (s.images && s.images.length > 0));
  const customTextSections = currentPage.sections.filter((s) => s.type === "texto" || s.type === "faq");

  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadContact.trim()) return;
    const fullMsg = `Servicio: ${leadService || selectedBookingItem || "General"} | Fecha: ${leadDate || "Inmediata"} | Detalle: ${leadMsg.trim() || "Solicitud web"}`;
    if (onSendLead) {
      onSendLead(leadName.trim(), leadContact.trim(), fullMsg);
    }
    setLeadSent(true);
    setTimeout(() => {
      setLeadName("");
      setLeadContact("");
      setLeadService("");
      setLeadDate("");
      setLeadMsg("");
      setLeadSent(false);
    }, 5000);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userChatInput.trim()) return;
    const query = userChatInput.trim();
    setChatMessages((prev) => [...prev, { sender: "user", text: query }]);
    setUserChatInput("");

    setTimeout(() => {
      let botResponse = `Con gusto te ayudamos en ${t.name}. Puedes dejarnos tus datos en el formulario de contacto o llamarnos directamente al ${t.phone || "nuestro teléfono"}.`;
      if (query.toLowerCase().includes("precio") || query.toLowerCase().includes("costo") || query.toLowerCase().includes("cuanto")) {
        botResponse = `Nuestros servicios profesionales tienen tarifas transparentes desde las más básicas hasta paquetes integrales. Puedes ver la lista completa en la sección 'Servicios' o agendar una llamada.`;
      } else if (query.toLowerCase().includes("cita") || query.toLowerCase().includes("reserva") || query.toLowerCase().includes("horario") || query.toLowerCase().includes("hora") || query.toLowerCase().includes("abierto")) {
        botResponse = `¡Perfecto! Atendemos de Lunes a Sábado. Puedes revisar el módulo de 'Horarios de Apertura' en nuestro sitio o reservar directamente tu turno aquí.`;
      } else if (query.toLowerCase().includes("donde") || query.toLowerCase().includes("ubicacion") || query.toLowerCase().includes("direccion")) {
        botResponse = `Estamos ubicados céntricamente en ${t.city}. Revisa el mapa interactivo de Google Maps al final de la página.`;
      }

      setChatMessages((prev) => [...prev, { sender: "bot", text: botResponse }]);
    }, 700);
  };

  // Category specific data generation
  const getCategoryData = () => {
    const cat = t.category.toLowerCase();
    if (cat.includes("restaurante") || cat.includes("gourmet") || cat.includes("comida") || cat.includes("bar")) {
      return {
        badge: "⭐ 4.9 · Experiencia Gastronómica Destacada",
        heroSubtitle: `Los mejores sabores e ingredientes frescos de ${t.city}. Reserva tu mesa en línea o pide para llevar en segundos.`,
        ctaText: "Reservar Mesa / Ordenar",
        itemsTitle: "Menú y Especialidades",
        items: [
          { id: "m1", name: "Corte Tomahawk Madurado", desc: "800g de corte premium a la brasa con patatas rústicas y sal marina ahumada.", price: 38.0, formatted: "$38.00", tag: "Especialidad" },
          { id: "m2", name: "Hamburguesa Trufada Artisan", desc: "Carne wagyu, queso brie fundido, cebolla caramelizada y salsa de trufa negra.", price: 18.5, formatted: "$18.50", tag: "Top Ventas" },
          { id: "m3", name: "Risotto de Setas & Parmesano", desc: "Arroz carnaroli con setas silvestres de temporada, aceite de trufa y virutas de queso.", price: 16.0, formatted: "$16.00", tag: "Vegetariano" },
          { id: "m4", name: "Tarta de Queso Fluida Artisan", desc: "Elaborada artesanalmente a diario con queso curado y coulis de frutos rojos.", price: 8.5, formatted: "$8.50", tag: "Postre Estrella" },
        ],
        reviews: [
          { name: "Carlos Mendoza", text: "La mejor carne de la ciudad. El servicio fue impecable y el ambiente extraordinario.", rating: 5 },
          { name: "Elena Ramos", text: "Pedimos por la web y la comida llegó caliente y puntual. Repetiremos seguro.", rating: 5 },
          { name: "Javier Pardo", text: "Reservamos mesa en 1 minuto. Todo riquísimo y atención insuperable.", rating: 5 },
        ],
      };
    }

    if (cat.includes("salud") || cat.includes("fisio") || cat.includes("médic") || cat.includes("dent") || cat.includes("clínica")) {
      return {
        badge: "🩺 100% Profesionales de Salud Colegiados",
        heroSubtitle: `Atención médica y bienestar de máxima confianza en ${t.city}. Tecnología diagnóstica y tratamientos de vanguardia.`,
        ctaText: "Pedir Cita Online",
        itemsTitle: "Tratamientos y Servicios Médicos",
        items: [
          { id: "s1", name: "Evaluación Diagnóstica Completa", desc: "Consulta exhaustiva con diagnóstico computarizado y plan terapéutico a medida.", price: 50.0, formatted: "$50.00", tag: "Primera Consulta" },
          { id: "s2", name: "Tratamiento Terapéutico Especializado", desc: "Sesión completa con aparatología avanzada y fisioterapia personalizada.", price: 45.0, formatted: "$45.00", tag: "Más Solicitado" },
          { id: "s3", name: "Rehabilitación Funcional 360", desc: "Reentrenamiento musculoesquelético y seguimiento clínico continuo.", price: 60.0, formatted: "$60.00", tag: "Recuperación" },
          { id: "s4", name: "Revisión Preventiva Anual", desc: "Chequeo integral con informe detallado y recomendaciones de hábitos.", price: 35.0, formatted: "$35.00", tag: "Preventivo" },
        ],
        reviews: [
          { name: "Dra. Sofía Blanco", text: "Excelente trato profesional. Aliviaron mi molestia desde la primera sesión.", rating: 5 },
          { name: "Manuel Gutiérrez", text: "Instalaciones impecables y doctores muy atentos. Muy recomendables.", rating: 5 },
          { name: "Laura Torres", text: "Puntualidad rigurosa y gran transparencia en los presupuestos.", rating: 5 },
        ],
      };
    }

    // Default / Services / Tech
    return {
      badge: "⚡ Servicio Profesional Garantizado",
      heroSubtitle: `Soluciones profesionales con garantía de calidad y atención rápida y directa en ${t.city}.`,
      ctaText: "Solicitar Presupuesto / Contactar",
      itemsTitle: "Nuestros Servicios Destacados",
      items: [
        { id: "g1", name: "Servicio Integral Estándar", desc: "Diagnóstico y ejecución completa con materiales de primera línea.", price: 49.0, formatted: "$49.00", tag: "Recomendado" },
        { id: "g2", name: "Mantenimiento Preventivo", desc: "Revisión técnica periódica con informe de estado y garantía por escrito.", price: 79.0, formatted: "$79.00", tag: "Popular" },
        { id: "g3", name: "Atención Prioritaria / Urgente", desc: "Respuesta inmediata en menos de 2 horas con técnico asignado en tu zona.", price: 120.0, formatted: "$120.00", tag: "Express" },
        { id: "g4", name: "Consultoría y Asesoría a Medida", desc: "Diseño y planificación adaptada exactamente a las necesidades de tu proyecto.", price: 95.0, formatted: "$95.00", tag: "Personalizado" },
      ],
      reviews: [
        { name: "Roberto Fuentes", text: "Cumplieron los plazos prometidos con una calidad excelente. Trato de 10.", rating: 5 },
        { name: "Marta Kramer", text: "Muy fáciles de contactar por WhatsApp y resolvieron todo en el mismo día.", rating: 5 },
        { name: "Diego Soto", text: "Gran relación calidad-precio. Los volveré a contratar sin dudarlo.", rating: 5 },
      ],
    };
  };

  const catData = getCategoryData();

  return (
    <div className="min-h-screen bg-[#0d0b12] text-[#f1edf7] font-sans selection:bg-[#8b5cf6] selection:text-white relative">
      {/* -------- NAVBAR PROFESIONAL -------- */}
      <header className="sticky top-0 z-40 bg-[#13101c]/90 backdrop-blur-xl border-b border-white/10 px-5 sm:px-10 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-xl font-bold text-white text-lg flex items-center justify-center shadow-lg"
            style={{ background: t.site.themeColor || "#8b5cf6" }}
          >
            {t.name.slice(0, 1)}
          </span>
          <div>
            <div className="font-bold text-base sm:text-lg text-white leading-tight">{t.name}</div>
            <div className="font-mono text-[11px] text-[#cbc3d7]">{t.category} · {t.city}</div>
          </div>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center gap-1 bg-[#1c1827] border border-white/10 p-1 rounded-full text-xs font-semibold">
          <button onClick={() => setActivePage("inicio")} className={`px-4 py-1.5 rounded-full transition-all ${activePage === "inicio" ? "bg-[#8b5cf6] text-white" : "text-[#cbc3d7] hover:text-white"}`}>Inicio</button>
          <a href="#servicios" className="px-4 py-1.5 rounded-full text-[#cbc3d7] hover:text-white transition-all">Servicios</a>
          <a href="#horarios" className="px-4 py-1.5 rounded-full text-[#cbc3d7] hover:text-white transition-all">Horarios</a>
          <a href="#galeria" className="px-4 py-1.5 rounded-full text-[#cbc3d7] hover:text-white transition-all">Galería</a>
          <a href="#testimonios" className="px-4 py-1.5 rounded-full text-[#cbc3d7] hover:text-white transition-all">Opiniones</a>
          <a href="#contacto" className="px-4 py-1.5 rounded-full text-[#cbc3d7] hover:text-white transition-all">Contacto</a>
        </div>

        {/* CTA Direct Contact */}
        <div className="flex items-center gap-2.5">
          <a
            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${t.name}, vi su sitio web y me gustaría información.`)}`}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#25D366] border border-[#25D366]/40 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm"
          >
            <I name="whatsapp" className="w-3.5 h-3.5 text-[#25D366]" /> WhatsApp Directo
          </a>
          <a
            href="#contacto"
            className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-xs px-4 py-2 rounded-full transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]"
          >
            {catData.ctaText}
          </a>
        </div>
      </header>

      {/* -------- HERO SECTION -------- */}
      <section className="relative pt-20 pb-28 px-6 sm:px-12 max-w-6xl mx-auto text-center overflow-hidden">
        <div className="inline-flex items-center gap-2 bg-[#8b5cf6]/15 border border-[#8b5cf6]/35 rounded-full px-4 py-1.5 text-xs font-semibold text-[#c4b5fd] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#8b5cf6] anim-pulse-dot" />
          {catData.badge}
        </div>

        <h1 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.1] max-w-4xl mx-auto">
          {t.site.pages[0]?.sections[0]?.heading || `Servicios de ${t.category} de Primera Calidad en ${t.city}`}
        </h1>

        <p className="mt-6 text-base sm:text-lg text-[#cbc3d7] max-w-2xl mx-auto leading-relaxed">
          {t.site.pages[0]?.sections[0]?.text || catData.heroSubtitle}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#servicios"
            className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-sm px-7 py-3.5 rounded-full shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all hover:scale-105 active:scale-95"
          >
            Explorar Servicios & Precios ↓
          </a>
          <a
            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${t.name}, deseo consultar sus servicios.`)}`}
            target="_blank"
            rel="noreferrer"
            className="bg-[#1f1a2e] hover:bg-[#2a243d] text-white border border-white/15 font-bold text-sm px-6 py-3.5 rounded-full transition-all flex items-center gap-2"
          >
            <I name="whatsapp" className="w-4 h-4 text-[#25D366]" /> Escribir por WhatsApp
          </a>
        </div>
      </section>

      {/* -------- SERVICIOS CON CHECKOUT STRIPE -------- */}
      <section id="servicios" className="py-20 px-6 sm:px-12 bg-[#13101c] border-y border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-white">{catData.itemsTitle}</h2>
            <p className="text-sm text-[#cbc3d7] mt-3">Precios claros, sin cargos ocultos. Puedes reservar con cita o pagar directamente con tarjeta.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {catData.items.map((item) => (
              <div
                key={item.id}
                className="bg-[#1a1626] border border-white/10 hover:border-[#8b5cf6]/50 rounded-2xl p-6 flex flex-col justify-between transition-all group hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#a78bfa] bg-[#8b5cf6]/15 border border-[#8b5cf6]/30 px-2.5 py-0.5 rounded-full">
                      {item.tag}
                    </span>
                    <span className="font-mono font-black text-lg text-white">{item.formatted}</span>
                  </div>
                  <h3 className="font-bold text-base text-white group-hover:text-[#c4b5fd] transition-colors">{item.name}</h3>
                  <p className="text-xs text-[#cbc3d7] mt-2 leading-relaxed">{item.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
                  <button
                    onClick={() => {
                      setCheckoutModal({ open: true, item });
                      setPaymentSuccess(false);
                    }}
                    className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <I name="card" className="w-3.5 h-3.5" /> Pagar Online (Stripe)
                  </button>
                  <a
                    href="#contacto"
                    onClick={() => {
                      setSelectedBookingItem(item.name);
                      setLeadService(item.name);
                    }}
                    className="w-full text-center block text-xs font-semibold text-[#cbc3d7] hover:text-white py-1.5 hover:underline"
                  >
                    O pedir cita previa →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------- SECCIÓN HORARIOS FLEXIBLES & EDITABLES -------- */}
      <section id="horarios" className="py-20 px-6 sm:px-12 max-w-6xl mx-auto">
        {scheduleSections.length > 0 ? (
          scheduleSections.map((sec) => {
            const sched = sec.schedule || DEFAULT_SCHEDULE_FALLBACK;
            return (
              <div key={sec.id} className="bg-[#15121f] border border-white/10 rounded-3xl p-8 sm:p-12 shadow-xl">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#a78bfa] uppercase tracking-widest bg-[#8b5cf6]/15 border border-[#8b5cf6]/30 px-3 py-1 rounded-full mb-3">
                      ⏰ Disponibilidad & Apertura
                    </div>
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">{sec.heading || "Horarios de Atención"}</h2>
                    <p className="text-sm text-[#cbc3d7] mt-3 leading-relaxed">
                      {sec.text || `Atendemos de forma continua en nuestras instalaciones de ${t.city}. Te recomendamos agendar tu cita con antelación para una atención sin esperas.`}
                    </p>
                    <div className="mt-6 flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-emerald-400 anim-pulse-dot" />
                      <span className="font-mono text-xs text-emerald-300 font-semibold">Abierto hoy · Reserva tu turno online</span>
                    </div>
                  </div>

                  <div className="bg-[#0e0b16] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-2.5">
                    {sched.map((item) => (
                      <div key={item.day} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0">
                        <span className="font-semibold text-white">{item.day}</span>
                        {item.closed ? (
                          <span className="font-mono text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">Cerrado</span>
                        ) : (
                          <span className="font-mono text-[12px] text-[#c4b5fd] font-bold">
                            {item.open} - {item.close}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          /* Default Schedules fallback if none explicitly created yet */
          <div className="bg-[#15121f] border border-white/10 rounded-3xl p-8 sm:p-12 shadow-xl">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#a78bfa] uppercase tracking-widest bg-[#8b5cf6]/15 border border-[#8b5cf6]/30 px-3 py-1 rounded-full mb-3">
                  ⏰ Horarios de Atención
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Horarios de Atención Semanal</h2>
                <p className="text-sm text-[#cbc3d7] mt-3 leading-relaxed">
                  Visítanos en {t.city} o comunícate directamente por teléfono o WhatsApp para coordinar tu cita o consulta.
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 anim-pulse-dot" />
                  <span className="font-mono text-xs text-emerald-300 font-semibold">Abierto hoy · Servicio Activo</span>
                </div>
              </div>

              <div className="bg-[#0e0b16] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-2.5">
                {DEFAULT_SCHEDULE_FALLBACK.map((item) => (
                  <div key={item.day} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0">
                    <span className="font-semibold text-white">{item.day}</span>
                    {item.closed ? (
                      <span className="font-mono text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">Cerrado</span>
                    ) : (
                      <span className="font-mono text-[12px] text-[#c4b5fd] font-bold">
                        {item.open} - {item.close}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* -------- SECCIÓN GALERÍA / CARRUSEL DINÁMICO -------- */}
      <section id="galeria" className="py-20 px-6 sm:px-12 bg-[#13101c] border-y border-white/10">
        <div className="max-w-6xl mx-auto">
          {gallerySections.length > 0 ? (
            gallerySections.map((sec) => {
              const imgs = sec.images && sec.images.length > 0 ? sec.images : [
                "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
                "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
                "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
              ];
              const mode = sec.imageDisplayMode || "carousel";

              return (
                <div key={sec.id} className="space-y-8">
                  <div className="text-center max-w-2xl mx-auto">
                    <div className="font-mono text-xs text-[#a78bfa] uppercase tracking-widest">Fotos & Trabajos</div>
                    <h2 className="font-display font-bold text-2xl sm:text-4xl text-white mt-1">{sec.heading || "Galería de Instalaciones"}</h2>
                    <p className="text-sm text-[#cbc3d7] mt-2">{sec.text || "Conoce nuestros espacios, acabados y experiencia en fotos reales."}</p>
                  </div>

                  {mode === "carousel" ? (
                    <div className="relative rounded-3xl overflow-hidden max-w-4xl mx-auto border border-white/15 shadow-2xl group">
                      <img
                        src={imgs[carouselIndex % imgs.length]}
                        alt="Galeria"
                        className="w-full aspect-[16/9] object-cover transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-6">
                        <div className="font-mono text-xs text-white/90 bg-black/50 px-3 py-1.5 rounded-full backdrop-blur-md">
                          Foto {((carouselIndex % imgs.length) + 1)} de {imgs.length}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setCarouselIndex((prev) => (prev > 0 ? prev - 1 : imgs.length - 1))}
                            className="w-10 h-10 rounded-full bg-black/60 hover:bg-[#8b5cf6] text-white flex items-center justify-center backdrop-blur-md transition-all shadow-lg"
                          >
                            ←
                          </button>
                          <button
                            onClick={() => setCarouselIndex((prev) => (prev + 1) % imgs.length)}
                            className="w-10 h-10 rounded-full bg-black/60 hover:bg-[#8b5cf6] text-white flex items-center justify-center backdrop-blur-md transition-all shadow-lg"
                          >
                            →
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Grid Display Mode */
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {imgs.map((url, idx) => (
                        <div key={idx} className="rounded-2xl overflow-hidden border border-white/10 group hover:border-[#8b5cf6]/50 transition-all">
                          <img src={url} alt="Gallery item" className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-300" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            /* Default Gallery Fallback */
            <div className="space-y-8">
              <div className="text-center max-w-2xl mx-auto">
                <div className="font-mono text-xs text-[#a78bfa] uppercase tracking-widest">Nuestras Instalaciones</div>
                <h2 className="font-display font-bold text-2xl sm:text-4xl text-white mt-1">Galería de Espacios & Trabajos</h2>
                <p className="text-sm text-[#cbc3d7] mt-2">Ambiente profesional cuidado al detalle para brindarte la mejor experiencia.</p>
              </div>

              <div className="grid sm:grid-cols-3 gap-6">
                {[
                  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
                  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
                ].map((url, idx) => (
                  <div key={idx} className="rounded-2xl overflow-hidden border border-white/10 group hover:border-[#8b5cf6]/50 transition-all shadow-lg">
                    <img src={url} alt="Gallery item" className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* -------- OPINIONES VERIFICADAS -------- */}
      <section id="testimonios" className="py-20 px-6 sm:px-12 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="font-mono text-xs text-[#a78bfa] uppercase tracking-widest">Google Reviews · 4.9 ★</div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">Lo que opinan nuestros clientes</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {catData.reviews.map((r, i) => (
            <div key={i} className="bg-[#15121f] border border-white/10 rounded-2xl p-6 relative">
              <div className="flex text-amber-400 text-sm mb-3">{"★".repeat(r.rating)}</div>
              <p className="text-xs sm:text-sm text-[#e2dcee] italic leading-relaxed">"{r.text}"</p>
              <div className="mt-4 pt-3 border-t border-white/10 font-bold text-xs text-white flex items-center justify-between">
                <span>{r.name}</span>
                <span className="text-[#a78bfa] font-mono text-[10px]">Cliente Verificado ✓</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* -------- FORMULARIO DE RESERVA / CRM -------- */}
      <section id="contacto" className="py-20 px-6 sm:px-12 bg-[#13101c] border-t border-white/10">
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#1a1626] border border-white/15 rounded-3xl p-6 sm:p-10 shadow-2xl">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Solicita tu Cita o Presupuesto</h2>
              <p className="text-xs sm:text-sm text-[#cbc3d7] mt-2">
                Completa tus datos y nos pondremos en contacto contigo en menos de 1 hora.
              </p>
            </div>

            {leadSent ? (
              <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-2xl p-8 text-center space-y-2">
                <div className="text-3xl">🎉</div>
                <div className="font-bold text-lg">¡Solicitud recibida correctamente!</div>
                <p className="text-xs text-emerald-200">
                  El equipo de <strong>{t.name}</strong> te responderá a la brevedad. Tu solicitud ya quedó registrada en el CRM del negocio.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitLead} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#cbc3d7] mb-1.5 uppercase">Nombre Completo *</label>
                    <input
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Ej. Laura Gómez"
                      className="w-full bg-[#0d0b12] border border-white/15 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#8b5cf6] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#cbc3d7] mb-1.5 uppercase">Teléfono o WhatsApp *</label>
                    <input
                      required
                      value={leadContact}
                      onChange={(e) => setLeadContact(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-[#0d0b12] border border-white/15 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#8b5cf6] transition-all"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-[#cbc3d7] mb-1.5 uppercase">Servicio Seleccionado</label>
                    <select
                      value={leadService}
                      onChange={(e) => setLeadService(e.target.value)}
                      className="w-full bg-[#0d0b12] border border-white/15 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#8b5cf6]"
                    >
                      <option value="">Selecciona un servicio...</option>
                      {catData.items.map((it) => (
                        <option key={it.id} value={it.name} className="bg-[#1a1626]">
                          {it.name} ({it.formatted})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#cbc3d7] mb-1.5 uppercase">Fecha Deseada</label>
                    <input
                      type="date"
                      value={leadDate}
                      onChange={(e) => setLeadDate(e.target.value)}
                      className="w-full bg-[#0d0b12] border border-white/15 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#8b5cf6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#cbc3d7] mb-1.5 uppercase">Comentarios adicionales</label>
                  <textarea
                    rows={3}
                    value={leadMsg}
                    onChange={(e) => setLeadMsg(e.target.value)}
                    placeholder="Escribe aquí cualquier preferencia o consulta..."
                    className="w-full bg-[#0d0b12] border border-white/15 rounded-xl p-4 text-sm text-white outline-none focus:border-[#8b5cf6] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl font-bold text-sm text-white bg-[#8b5cf6] hover:bg-[#7c3aed] shadow-[0_0_25px_rgba(139,92,246,0.5)] transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  Confirmar Reserva / Enviar Mensaje →
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* -------- GOOGLE MAPS & FOOTER -------- */}
      <footer className="py-12 px-6 sm:px-12 bg-[#0a080f] border-t border-white/10 text-xs text-[#9d96aa]">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-2">
            <div className="font-bold text-base text-white">{t.name}</div>
            <div>{t.category} · {t.city}</div>
            <div className="font-mono text-[11px] text-[#8b5cf6]">Atención Directa: {t.phone} · {t.email}</div>
            <p className="text-[11px] text-[#716a7e] pt-2">
              © {new Date().getFullYear()} {t.name}. Todos los derechos reservados. Certificado SSL Activo y Seguro.
            </p>
          </div>

          {/* Simulated Google Maps Card */}
          <div className="bg-[#15121f] border border-white/10 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#8b5cf6]/20 border border-[#8b5cf6]/40 flex items-center justify-center text-xl shrink-0">
              📍
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-white text-xs">Ubicación & Ficha Google Maps</div>
              <div className="text-[11px] text-[#cbc3d7] truncate">{t.city} · Ficha Verificada</div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${t.name} ${t.city}`)}`}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-[#a78bfa] hover:underline"
              >
                Ver cómo llegar en Google Maps →
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* -------- FLOATING WIDGETS (WhatsApp & AI Chatbot) -------- */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {/* WhatsApp Floating Button */}
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${t.name}, me interesa cotizar un servicio.`)}`}
          target="_blank"
          rel="noreferrer"
          className="w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shadow-[0_4px_20px_rgba(37,211,102,0.4)] transition-all hover:scale-110"
          title="Chatear por WhatsApp"
        >
          <I name="whatsapp" className="w-7 h-7 text-white" />
        </a>

        {/* AI Chatbot Floating Trigger */}
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="w-13 h-13 rounded-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white flex items-center justify-center shadow-[0_4px_20px_rgba(139,92,246,0.5)] transition-all hover:scale-110"
          title="Asistente Virtual"
        >
          <I name={chatOpen ? "x" : "spark"} className="w-6 h-6 text-white" />
        </button>

        {/* Floating Chat Box */}
        {chatOpen && (
          <div className="w-[340px] sm:w-[380px] bg-[#161224] border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col anim-fade-up">
            <div className="bg-[#8b5cf6] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">AI</span>
                <div>
                  <div className="font-bold text-xs">Asistente de {t.name}</div>
                  <div className="font-mono text-[10px] text-white/80">Responde al instante 24/7</div>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-white/80 hover:text-white">✕</button>
            </div>

            <div className="p-4 h-64 overflow-y-auto space-y-3 bg-[#0f0c18] text-xs">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      msg.sender === "user"
                        ? "bg-[#8b5cf6] text-white rounded-br-none"
                        : "bg-[#1f1a2e] text-[#e0daec] border border-white/10 rounded-bl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="p-3 bg-[#161224] border-t border-white/10 flex gap-2">
              <input
                value={userChatInput}
                onChange={(e) => setUserChatInput(e.target.value)}
                placeholder="Escribe tu consulta..."
                className="flex-1 bg-[#0d0a15] border border-white/10 rounded-full px-4 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]"
              />
              <button type="submit" className="bg-[#8b5cf6] text-white rounded-full px-4 py-2 text-xs font-bold hover:bg-[#7c3aed]">
                Enviar
              </button>
            </form>
          </div>
        )}
      </div>

      {/* -------- CHECKOUT MODAL (STRIPE SIMULATOR) -------- */}
      {checkoutModal.open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181427] border border-white/15 rounded-3xl max-w-md w-full p-6 text-white shadow-2xl relative anim-fade-up">
            <button
              onClick={() => setCheckoutModal({ open: false, item: null })}
              className="absolute top-4 right-4 text-white/60 hover:text-white"
            >
              ✕
            </button>

            {paymentSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto text-3xl">
                  ✓
                </div>
                <h3 className="font-bold text-lg">¡Pago Procesado con Éxito!</h3>
                <p className="text-xs text-[#cbc3d7]">
                  Recibo enviado a tu email. El cobro por <strong>{checkoutModal.item?.formatted}</strong> ha sido acreditado en la cuenta Stripe de {t.name}.
                </p>
                <button
                  onClick={() => setCheckoutModal({ open: false, item: null })}
                  className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-xs font-bold px-6 py-2.5 rounded-full mt-4"
                >
                  Cerrar
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#a78bfa]">
                  <I name="lock" className="w-3.5 h-3.5" /> Pasarela Segura Stripe Connect
                </div>
                <h3 className="font-bold text-lg">{checkoutModal.item?.name}</h3>
                <div className="flex justify-between items-center bg-[#0e0c15] p-3.5 rounded-xl border border-white/10">
                  <span className="text-xs text-[#cbc3d7]">Total a pagar:</span>
                  <span className="font-mono font-bold text-xl text-white">{checkoutModal.item?.formatted}</span>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-mono text-[#cbc3d7] mb-1">Nombre en la tarjeta</label>
                    <input defaultValue="Laura Gómez" className="w-full bg-[#0e0c15] border border-white/15 rounded-lg px-3 py-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-[#cbc3d7] mb-1">Número de tarjeta</label>
                    <input defaultValue="4242 •••• •••• 4242" className="w-full bg-[#0e0c15] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-mono text-[#cbc3d7] mb-1">Caducidad</label>
                      <input defaultValue="12/28" className="w-full bg-[#0e0c15] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-[#cbc3d7] mb-1">CVC</label>
                      <input defaultValue="123" className="w-full bg-[#0e0c15] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono" />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setPaymentSuccess(true)}
                  className="w-full py-3 rounded-xl font-bold text-xs text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg transition-all"
                >
                  Pagar {checkoutModal.item?.formatted} con Tarjeta
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
