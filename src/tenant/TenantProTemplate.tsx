import { useState } from "react";
import { I } from "../components/icons";
import { Avatar, Badge, Reveal } from "../components/ui";
import type { Tenant } from "../lib/data";

interface TenantProTemplateProps {
  tenant: Tenant;
  onSendLead?: (name: string, contact: string, message: string) => void;
  isEditable?: boolean;
}

export function TenantProTemplate({ tenant: t, onSendLead }: TenantProTemplateProps) {
  const [activePage, setActivePage] = useState("inicio");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("todos");

  // Lead form
  const [leadName, setLeadName] = useState("");
  const [leadContact, setLeadContact] = useState("");
  const [leadService, setLeadService] = useState("");
  const [leadMsg, setLeadMsg] = useState("");
  const [leadSent, setLeadSent] = useState(false);

  const site = t.site;
  const page = site.pages.find((p) => p.id === activePage) ?? site.pages[0];

  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadContact.trim()) return;
    const fullMsg = `Servicio: ${leadService || "General"} | ${leadMsg.trim() || "Consulta desde la web"}`;
    if (onSendLead) {
      onSendLead(leadName.trim(), leadContact.trim(), fullMsg);
    }
    setLeadSent(true);
    setTimeout(() => {
      setLeadName("");
      setLeadContact("");
      setLeadService("");
      setLeadMsg("");
      setLeadSent(false);
    }, 4500);
  };

  // Category specific data generation
  const getCategoryData = () => {
    const cat = t.category.toLowerCase();
    if (cat.includes("restaurante") || cat.includes("gourmet") || cat.includes("comida") || cat.includes("reposter")) {
      return {
        badge: "⭐ 4.9 · La mejor experiencia gastronómica",
        ctaText: "Reservar Mesa / Pedir",
        itemsTitle: "Nuestras Especialidades y Menú",
        items: [
          { name: "Corte de Tomahawk a la Brasa", desc: "800g de carne madurada 30 días, patatas rústicas y sal marina.", price: "$38.00", tag: "Especialidad", icon: "fire" },
          { name: "Hamburguesa Trufada Artisan", desc: "Carne de wagyu, queso brie fundido, cebolla caramelizada y salsa de trufa.", price: "$18.50", tag: "Top Ventas", icon: "sparkles" },
          { name: "Risotto de Setas & Parmesano", desc: "Arroz carnaroli con setas silvestres, aceite de trufa y virutas de queso.", price: "$16.00", tag: "Vegetariano", icon: "check" },
          { name: "Tarta de Queso Fluida Artisan", desc: "Elaborada a diario con queso cremoso curado y mermelada de frutos rojos.", price: "$8.50", tag: "Postre Estrella", icon: "heart" },
        ],
        reviews: [
          { name: "Carlos M.", text: "¡La mejor carne de la ciudad! El ambiente es espectacular y el servicio de primera.", rating: 5 },
          { name: "Elena R.", text: "Impresionante la tarta de queso y la atención. Volveremos sin duda esta semana.", rating: 5 },
          { name: "Javier P.", text: "Reservamos online en 1 minuto. Todo riquísimo y la carne a punto perfecto.", rating: 5 },
        ],
      };
    }

    if (cat.includes("salud") || cat.includes("fisio") || cat.includes("médic") || cat.includes("dent")) {
      return {
        badge: "🩺 100% Profesionales Certificados",
        ctaText: "Solicitar Cita Previa",
        itemsTitle: "Tratamientos y Servicios Médicos",
        items: [
          { name: "Evaluación Fisioterapéutica Completa", desc: "Diagnóstico personalizado, ecografía musculoesquelética y plan terapéutico.", price: "$50.00", tag: "Primera Cita", icon: "activity" },
          { name: "Terapia Manual & Osteopatía", desc: "Alivio del dolor de espalda, cervicales y lesiones deportivas avanzadas.", price: "$45.00", tag: "Más Demandado", icon: "shield" },
          { name: "Rehabilitación Funcional 360", desc: "Recuperación post-quirúrgica y reentrenamiento muscular supervisado.", price: "$60.00", tag: "Especializado", icon: "zap" },
          { name: "Electrolisis Percutánea Terapéutica", desc: "Tratamiento invasivo guiado por ecografía para tendinopatías crónicas.", price: "$65.00", tag: "Tecnología Avanzada", icon: "cpu" },
        ],
        reviews: [
          { name: "Dra. Sofía B.", text: "Llegué con un dolor lumbar agudo y en 3 sesiones volví a entrenar sin molestias.", rating: 5 },
          { name: "Manuel G.", text: "Trato súper humano y profesional. El equipo de fisioterapeutas es de 10.", rating: 5 },
          { name: "Laura T.", text: "Puntualidad, instalaciones pulcras y tecnología de vanguardia.", rating: 5 },
        ],
      };
    }

    if (cat.includes("moda") || cat.includes("boutique") || cat.includes("ropa")) {
      return {
        badge: "✨ Nueva Colección 2026 · Edición Limitada",
        ctaText: "Agendar Asesoría VIP",
        itemsTitle: "Piezas Destacadas & Alta Costura",
        items: [
          { name: "Vestido de Noche Velvet Noir", desc: "Confección artesanal en seda y terciopelo importado de Milán.", price: "$240.00", tag: "Exclusivo", icon: "sparkles" },
          { name: "Chaqueta Blazer Tailored Fit", desc: "Corte entallado de diseño italiano con botones bañados en oro.", price: "$195.00", tag: "Tendencia", icon: "heart" },
          { name: "Conjunto Lino Pure Summer", desc: "Pantalón de tiro alto y top asimétrico en lino 100% orgánico.", price: "$140.00", tag: "Eco Luxury", icon: "sun" },
          { name: "Bolso de Mano Cuero Artisan", desc: "Piel legítima hecha a mano con acabados metálicos satinados.", price: "$160.00", tag: "Accesorios", icon: "bag" },
        ],
        reviews: [
          { name: "Patricia V.", text: "La confección es insuperable. El vestido me quedó exacto a medida.", rating: 5 },
          { name: "Lucía A.", text: "La experiencia de atención VIP en el atelier fue mágica. Recomendada 100%.", rating: 5 },
          { name: "Carla D.", text: "Ropa elegante y con una calidad de materiales premium que no se encuentra fácil.", rating: 5 },
        ],
      };
    }

    // General / Tech / Servicios
    return {
      badge: "⚡ Servicio Profesional · Garantía de Satisfacción",
      ctaText: "Pedir Presupuesto Gratuito",
      itemsTitle: "Nuestros Servicios Destacados",
      items: [
        { name: "Servicio Integral Express", desc: "Diagnóstico técnico en 15 min con presupuesto transparente e inmediato.", price: "Desde $35", tag: "Rápido", icon: "zap" },
        { name: "Mantenimiento Preventivo 360", desc: "Revisión completa de sistemas, calibración y garantía por escrito.", price: "Desde $65", tag: "Recomendado", icon: "shield" },
        { name: "Asesoría & Consultoría Especializada", desc: "Atención personalizada para proyectos a medida de cualquier escala.", price: "Desde $90", tag: "A Medida", icon: "cpu" },
        { name: "Soporte Técnico Prioritario", desc: "Resolución de incidencias 24/7 con técnico asignado en tu ubicación.", price: "Desde $120", tag: "Premium", icon: "activity" },
      ],
      reviews: [
        { name: "Roberto F.", text: "Resolvieron mi problema en menos de 2 horas. Claridad total en el precio.", rating: 5 },
        { name: "Marta K.", text: "Atención fantástica. El equipo es súper honesto y profesional.", rating: 5 },
        { name: "Diego S.", text: "Excelente relación calidad-precio y garantía real por escrito.", rating: 5 },
      ],
    };
  };

  const catData = getCategoryData();

  return (
    <div className="min-h-screen bg-[#0f0d15] text-[#e7e0ed] font-sans selection:bg-[#8b5cf6] selection:text-white">
      {/* -------- TOP BRAND NAVBAR (Glassmorphic) -------- */}
      <header className="sticky top-0 z-40 bg-[#15121b]/80 backdrop-blur-xl border-b border-white/10 px-6 lg:px-12 py-4 flex items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-3.5">
          <span
            className="w-10 h-10 rounded-xl font-bold text-white text-lg flex items-center justify-center shadow-lg"
            style={{ background: t.site.themeColor || "#8b5cf6" }}
          >
            {t.name.slice(0, 1)}
          </span>
          <div>
            <div className="font-bold text-lg leading-none text-white tracking-tight">{t.name}</div>
            <div className="font-mono text-[11px] text-[#cbc3d7] mt-0.5">{t.category} · {t.city}</div>
          </div>
        </div>

        {/* Page Nav */}
        <div className="hidden md:flex items-center gap-1 bg-[#1d1a23] border border-white/10 p-1.5 rounded-full">
          {site.pages.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePage(p.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activePage === p.id
                  ? "bg-[#8b5cf6] text-white shadow-[0_0_15px_rgba(139,92,246,0.4)]"
                  : "text-[#cbc3d7] hover:text-white hover:bg-white/5"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* CTA Header Button */}
        <a
          href="#contacto"
          className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all hover:scale-105 active:scale-95"
          style={{ background: t.site.themeColor || "#8b5cf6" }}
        >
          {catData.ctaText} →
        </a>
      </header>

      {/* -------- HERO SECTION -------- */}
      <section className="relative py-20 lg:py-28 px-6 lg:px-12 overflow-hidden bg-grid-tex">
        {/* Glow backdrop blobs */}
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full blur-[140px] opacity-25 pointer-events-none"
          style={{ background: t.site.themeColor || "#8b5cf6" }}
        />

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <Reveal>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 bg-white/5 backdrop-blur-md font-mono text-xs text-[#d0bcff] font-semibold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#d0bcff] anim-pulse-dot" />
              {catData.badge}
            </span>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-[1.08]">
              {page.sections[0]?.heading || t.name}
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="text-lg sm:text-xl text-[#cbc3d7] max-w-2xl mx-auto leading-relaxed">
              {page.sections[0]?.text || `Bienvenido a ${t.name}. Ofrecemos los mejores servicios de ${t.category.toLowerCase()} en ${t.city}.`}
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#contacto"
                className="px-8 py-4 rounded-full font-bold text-sm text-white shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                style={{ background: t.site.themeColor || "#8b5cf6" }}
              >
                {page.sections[0]?.cta || catData.ctaText} →
              </a>
              <a
                href={`tel:${t.phone}`}
                className="px-6 py-4 rounded-full font-semibold text-sm border border-white/15 bg-white/5 text-white hover:bg-white/10 transition-colors"
              >
                📞 Contactar ({t.phone})
              </a>
            </div>
          </Reveal>
        </div>

        {/* Featured Visual Canvas (Glassmorphic Mockup) */}
        <Reveal delay={400} className="mt-14 max-w-4xl mx-auto">
          <div className="rounded-2xl border border-white/15 bg-[#1d1a23]/90 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-hidden">
            <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ffb4ab]/80" />
                <span className="w-3 h-3 rounded-full bg-[#ffb869]/80" />
                <span className="w-3 h-3 rounded-full bg-[#d0bcff]/80" />
              </div>
              <div className="font-mono text-xs text-[#cbc3d7]">
                {t.slug}.vixoradigital.com · {t.city}
              </div>
              <Badge tone="green" dot>Negocio Verificado</Badge>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-[#211e27] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-[#958ea0] font-mono uppercase">Calificación</div>
                <div className="text-2xl font-bold text-white mt-1">⭐ 4.9 / 5.0</div>
                <div className="text-[11px] text-[#d0bcff] mt-0.5">Basado en 850+ opiniones</div>
              </div>
              <div className="bg-[#211e27] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-[#958ea0] font-mono uppercase">Ubicación</div>
                <div className="text-2xl font-bold text-white mt-1">{t.city}</div>
                <div className="text-[11px] text-[#cbc3d7] mt-0.5">Atención presencial & online</div>
              </div>
              <div className="bg-[#211e27] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-[#958ea0] font-mono uppercase">Garantía</div>
                <div className="text-2xl font-bold text-white mt-1">100% Calidad</div>
                <div className="text-[11px] text-emerald-400 mt-0.5">✓ Servicio garantizado</div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* -------- FEATURED PRODUCTS / SERVICES GRID -------- */}
      <section className="py-20 px-6 lg:px-12 bg-[#15121b] relative border-t border-white/10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="font-mono text-xs text-[#d0bcff] uppercase tracking-widest font-bold">Catálogo Destacado</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">{catData.itemsTitle}</h2>
            <p className="text-[#cbc3d7] text-sm">
              Descubre nuestra oferta principal diseñada para ofrecerte la máxima calidad.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {catData.items.map((item, idx) => (
              <Reveal key={item.name} delay={idx * 100}>
                <div className="lens-card rounded-2xl p-6 h-full flex flex-col justify-between group">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-[#8b5cf6]/15 border border-[#8b5cf6]/30 text-[#d0bcff] flex items-center justify-center">
                        <I name={item.icon as any} className="w-5 h-5" />
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-[#d0bcff]/15 text-[#d0bcff] border border-[#d0bcff]/30 px-2.5 py-1 rounded-full">
                        {item.tag}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-white group-hover:text-[#d0bcff] transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#cbc3d7] mt-2 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 mt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="font-mono font-bold text-lg text-white">{item.price}</span>
                    <a
                      href="#contacto"
                      className="text-xs font-bold text-[#d0bcff] hover:text-white transition-colors"
                    >
                      Reservar →
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------- TESTIMONIALS SECTION -------- */}
      <section className="py-20 px-6 lg:px-12 bg-[#0f0d15] relative border-t border-white/10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="font-mono text-xs text-[#ffb869] uppercase tracking-widest font-bold">Opiniones Verificadas</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Lo que dicen nuestros clientes</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {catData.reviews.map((rev, i) => (
              <Reveal key={i} delay={i * 120}>
                <div className="bg-[#1d1a23] border border-white/10 rounded-2xl p-6 space-y-4 hover:border-white/20 transition-all">
                  <div className="flex items-center gap-1 text-[#ffb869] text-sm">
                    {"★".repeat(rev.rating)}
                  </div>
                  <p className="text-sm text-[#cbc3d7] italic leading-relaxed">
                    "{rev.text}"
                  </p>
                  <div className="flex items-center gap-3 pt-2">
                    <Avatar name={rev.name} size={32} />
                    <div>
                      <div className="text-xs font-bold text-white">{rev.name}</div>
                      <div className="text-[10.5px] text-emerald-400 font-mono">✓ Cliente Verificado</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------- DYNAMIC CUSTOM SECTIONS EDITED IN EDITOR -------- */}
      {page.sections.slice(1).map((sec, idx) => (
        <section key={sec.id || idx} className="py-16 px-6 lg:px-12 bg-[#0f0d15] relative border-t border-white/10">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <Reveal>
              <span className="font-mono text-xs text-[#d0bcff] uppercase tracking-widest font-bold bg-[#8b5cf6]/15 border border-[#8b5cf6]/30 px-3 py-1 rounded-full">
                {sec.type || "Sección"}
              </span>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{sec.heading}</h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-base sm:text-lg text-[#cbc3d7] max-w-2xl mx-auto leading-relaxed">{sec.text}</p>
            </Reveal>
            {sec.cta && (
              <Reveal delay={300}>
                <div className="pt-2">
                  <a
                    href="#contacto"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-white shadow-lg transition-transform hover:scale-105"
                    style={{ background: t.site.themeColor || "#8b5cf6" }}
                  >
                    {sec.cta} →
                  </a>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      ))}

      {/* -------- INTERACTIVE LEAD CONTACT & BOOKING FORM -------- */}
      <section id="contacto" className="py-20 px-6 lg:px-12 bg-[#15121b] border-t border-white/10 relative">
        <div className="max-w-2xl mx-auto">
          <Reveal>
            <div className="lens-card rounded-3xl p-8 sm:p-10 border border-white/15 bg-[#1d1a23]">
              <div className="text-center space-y-2 mb-8">
                <span className="font-mono text-xs text-[#d0bcff] uppercase tracking-widest font-bold">
                  Reserva o Consulta Directa
                </span>
                <h2 className="text-3xl font-bold text-white">Contacta con {t.name}</h2>
                <p className="text-xs sm:text-sm text-[#cbc3d7]">
                  Completa el formulario y nos pondremos en contacto en menos de 24 horas.
                </p>
              </div>

              {leadSent ? (
                <div className="p-6 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-center space-y-2">
                  <div className="text-2xl font-bold">🎉 ¡Solicitud Enviada con Éxito!</div>
                  <p className="text-xs text-emerald-200">
                    El equipo de <strong>{t.name}</strong> ha recibido tu mensaje. Si estás en modo prueba, el lead ya aparece registrado en tu CRM.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitLead} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#cbc3d7] mb-2">
                        Tu Nombre Completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Ej. María García"
                        className="w-full bg-[#0f0d15] border border-white/15 rounded-full px-4 py-3 text-sm text-white placeholder:text-[#958ea0] outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#cbc3d7] mb-2">
                        Teléfono o Email *
                      </label>
                      <input
                        type="text"
                        required
                        value={leadContact}
                        onChange={(e) => setLeadContact(e.target.value)}
                        placeholder="+34 600 123 456 / maria@email.com"
                        className="w-full bg-[#0f0d15] border border-white/15 rounded-full px-4 py-3 text-sm text-white placeholder:text-[#958ea0] outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#cbc3d7] mb-2">
                      Servicio de Interés
                    </label>
                    <select
                      value={leadService}
                      onChange={(e) => setLeadService(e.target.value)}
                      className="w-full bg-[#0f0d15] border border-white/15 rounded-full px-4 py-3 text-sm text-white outline-none focus:border-[#8b5cf6] cursor-pointer"
                    >
                      <option value="">Selecciona una opción...</option>
                      {catData.items.map((item) => (
                        <option key={item.name} value={item.name} className="bg-[#15121b] text-white">
                          {item.name} ({item.price})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#cbc3d7] mb-2">
                      Detalles o Mensaje
                    </label>
                    <textarea
                      rows={3}
                      value={leadMsg}
                      onChange={(e) => setLeadMsg(e.target.value)}
                      placeholder="Dinos la fecha deseada, hora o cualquier consulta..."
                      className="w-full bg-[#0f0d15] border border-white/15 rounded-2xl p-4 text-sm text-white placeholder:text-[#958ea0] outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 rounded-full font-bold text-sm text-white shadow-[0_0_25px_rgba(139,92,246,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                    style={{ background: t.site.themeColor || "#8b5cf6" }}
                  >
                    Confirmar & Enviar Solicitar →
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------- FOOTER -------- */}
      <footer className="py-12 px-6 lg:px-12 bg-[#0f0d15] border-t border-white/10 text-xs text-[#cbc3d7]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="font-bold text-sm text-white">{t.name}</div>
            <div>{t.category} · {t.city}</div>
            <div className="font-mono text-[11px] text-[#958ea0]">Contacto: {t.email} · {t.phone}</div>
          </div>
          <div className="font-mono text-[11px] text-[#958ea0]">
            Sitio web impulsado por <strong className="text-white">Telar Platform</strong> · SSL Activo
          </div>
        </div>
      </footer>
    </div>
  );
}
