import { useEffect, useState } from "react";
import { I, type IconName } from "../components/icons";
import { Badge, Reveal, SectionHead, Spark } from "../components/ui";
import { CONNECTORS, FAQS, PLANS, SERVICES, TEMPLATES, money, type Plan } from "../lib/data";

/* =============== Pipeline: registro → publicación =============== */

const PIPE = [
  { icon: "users" as IconName, title: "El negocio se registra", desc: "Cuenta + confirmación por email. O lo creas tú desde el Super Admin en 30 segundos." },
  { icon: "layers" as IconName, title: "Se provisiona el tenant", desc: "Espacio aislado con sus datos, usuarios, roles y configuración. Nadie más puede tocarlo." },
  { icon: "globe" as IconName, title: "Subdominio + SSL", desc: "cliente.vixoradigital.com resuelve al tenant correcto, con certificado automático desde el minuto uno." },
  { icon: "zap" as IconName, title: "Sitio publicado", desc: "Plantilla por industria, personalización simple y publicación. Cobro recurrente activo." },
];

export function Pipeline() {
  return (
    <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
      <Reveal>
        <SectionHead
          eyebrow="El ciclo completo"
          title={<>De registro a publicación, <span className="text-moss">sin tocar una línea de código</span></>}
          desc="Cada negocio nuevo sigue el mismo riel automatizado. Tú construyes la plataforma una vez; el riel hace el resto, cien o mil veces."
        />
      </Reveal>
      <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
        {PIPE.map((s, i) => (
          <Reveal key={s.title} delay={i * 90}>
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] font-bold text-moss border border-moss/30 bg-foam/50 rounded px-2 py-0.5">
                  0{i + 1}
                </span>
                {i < PIPE.length - 1 && <div className="stitch text-moss flex-1 hidden lg:block" />}
              </div>
              <div className="mt-5 w-11 h-11 rounded-lg bg-ink text-mint flex items-center justify-center">
                <I name={s.icon} />
              </div>
              <h3 className="font-display font-bold text-lg text-ink mt-4">{s.title}</h3>
              <p className="text-[13.5px] text-mut leading-relaxed mt-2">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* =============== Bento de módulos =============== */

export function Bento() {
  return (
    <section id="producto" className="py-24 px-6 lg:px-12 bg-card border-y border-line">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <SectionHead
            eyebrow="La plataforma"
            title={<>SaaS + website builder + gestión + IA, <span className="text-moss">tejido en una sola infraestructura</span></>}
            desc="Módulos independientes sobre un mismo núcleo multi-tenant. Actívalos por plan, por cliente o con feature flags."
          />
        </Reveal>

        <div className="mt-14 grid lg:grid-cols-12 gap-4">
          {/* Website builder */}
          <Reveal className="lg:col-span-7 lg:row-span-2" >
            <div className="h-full bg-paper border border-line rounded-xl p-7 hover:shadow-lift transition-shadow group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-lg bg-moss text-foam flex items-center justify-center"><I name="browser" /></span>
                  <div>
                    <h3 className="font-display font-bold text-xl text-ink">Website builder</h3>
                    <p className="text-[12.5px] text-mut">Plantilla → tenant → personalización → publicación</p>
                  </div>
                </div>
                <Badge tone="green">Core</Badge>
              </div>
              {/* mini editor */}
              <div className="mt-6 grid grid-cols-[130px_1fr] gap-3 bg-card border border-line rounded-lg p-3">
                <div className="space-y-1.5">
                  {["Hero", "Servicios", "Galería", "Reseñas", "Contacto"].map((s, i) => (
                    <div key={s} className={`text-[11px] px-2.5 py-1.5 rounded font-medium transition-colors ${i === 1 ? "bg-moss text-foam" : "text-mut group-hover:bg-tx/4"}`}>
                      {s}
                    </div>
                  ))}
                  <div className="stitch text-mut my-2" />
                  <div className="flex gap-1.5 px-1">
                    {["#1e6b4e", "#a86f1a", "#0e7490", "#26262b"].map((c) => (
                      <span key={c} className="w-4 h-4 rounded-full border border-ink/10" style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div className="border border-line rounded-md overflow-hidden">
                  <div className="flex items-center gap-1.5 px-3 py-2 border-b border-line bg-paper">
                    <span className="w-2 h-2 rounded-full bg-clay/70" /><span className="w-2 h-2 rounded-full bg-amber/70" /><span className="w-2 h-2 rounded-full bg-moss/70" />
                    <span className="ml-2 font-mono text-[10px] text-mut">fadeco.vixoradigital.com</span>
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="h-14 rounded bg-ink/85 flex items-center px-4">
                      <div className="h-2.5 w-24 rounded-sm bg-mint/80" />
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[0, 1, 2].map((k) => (
                        <div key={k} className="rounded bg-tx/6 p-2 space-y-1.5">
                          <div className="h-1.5 w-3/4 rounded-sm bg-tx/25" />
                          <div className="h-1.5 w-1/2 rounded-sm bg-tx/15" />
                          <div className="h-4 w-12 rounded-sm bg-moss/70 mt-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[13.5px] text-mut mt-5 leading-relaxed">
                Páginas, secciones, textos, colores, tipografías, navegación, SEO y scripts — editable por el dueño del negocio sin conocimientos técnicos. Publicar toma un clic.
              </p>
            </div>
          </Reveal>

          {/* Aislamiento */}
          <Reveal className="lg:col-span-5" delay={80}>
            <div className="bg-ink rounded-xl p-7 h-full border border-pine">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-pine2 text-mint flex items-center justify-center"><I name="shield" /></span>
                <h3 className="font-display font-bold text-xl text-foam">Multi-tenant real</h3>
              </div>
              <div className="mt-5 font-mono text-[11.5px] leading-loose">
                <div className="text-foam/45">-- cada petición valida el tenant</div>
                <div><span className="text-amber">SELECT</span> <span className="text-mint">*</span> <span className="text-amber">FROM</span> customers</div>
                <div><span className="text-amber">WHERE</span> tenant_id <span className="text-mint">=</span> <span className="text-foam">'t_03'</span></div>
                <div><span className="text-amber">AND</span> user.tenant_id <span className="text-mint">=</span> <span className="text-foam">'t_03'</span> <span className="text-foam/45">-- ✓</span></div>
              </div>
              <p className="text-[13px] text-foam/60 mt-4 leading-relaxed">
                Aislamiento lógico desde el schema. RBAC con roles por tenant. El subdominio nunca es la única protección.
              </p>
            </div>
          </Reveal>

          {/* Dominios */}
          <Reveal className="lg:col-span-5" delay={140}>
            <div className="bg-paper border border-line rounded-xl p-7 h-full hover:shadow-lift transition-shadow">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-amber/15 text-amberd flex items-center justify-center"><I name="domain" /></span>
                <h3 className="font-display font-bold text-xl text-ink">Dominios + SSL</h3>
              </div>
              <div className="mt-5 space-y-2.5">
                {[
                  ["labrasa.vixoradigital.com", "subdominio", true],
                  ["labrasa.com", "propio · verificado", true],
                  ["construrama.mx", "propio · DNS pendiente", false],
                ].map(([d, s, ok]) => (
                  <div key={d as string} className="flex items-center justify-between bg-card border border-line rounded-md px-3.5 py-2.5">
                    <span className="font-mono text-[12px] text-ink">{d}</span>
                    <span className={`flex items-center gap-1.5 text-[11px] font-semibold ${ok ? "text-moss" : "text-amberd"}`}>
                      <I name={ok ? "lock" : "refresh"} className="w-3.5 h-3.5" /> {s}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[13px] text-mut mt-4">Cualquier hostname resuelve a su tenant. Verificación DNS y certificados automáticos.</p>
            </div>
          </Reveal>

          {/* IA */}
          <Reveal className="lg:col-span-4" delay={60}>
            <div className="bg-pine rounded-xl p-6 h-full border border-pine2 hover:border-mint/30 transition-colors">
              <div className="flex items-center gap-2.5">
                <I name="spark" className="w-6 h-6 text-mint" />
                <h3 className="font-display font-bold text-lg text-foam">IA integrada</h3>
              </div>
              <p className="text-[13px] text-foam/65 mt-3 leading-relaxed">Genera sitios, textos, FAQs y SEO por negocio. Adapters por proveedor: cambia de modelo sin tocar el producto.</p>
              <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] text-mint bg-ink/50 rounded px-2.5 py-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-mint anim-pulse-dot" /> provider: openai · anthropic · gemini
              </div>
            </div>
          </Reveal>

          {/* Automatizaciones */}
          <Reveal className="lg:col-span-4" delay={120}>
            <div className="bg-paper border border-line rounded-xl p-6 h-full hover:shadow-lift transition-shadow">
              <div className="flex items-center gap-2.5">
                <I name="zap" className="w-6 h-6 text-amberd" />
                <h3 className="font-display font-bold text-lg text-ink">Automatizaciones</h3>
              </div>
              <div className="mt-4 flex items-center gap-2 font-mono text-[10.5px]">
                <span className="bg-foam text-moss border border-moss/25 rounded px-2 py-1">nuevo lead</span>
                <I name="arrow" className="w-3.5 h-3.5 text-mut" />
                <span className="bg-amber/15 text-amberd border border-amber/30 rounded px-2 py-1">WhatsApp</span>
                <I name="arrow" className="w-3.5 h-3.5 text-mut" />
                <span className="bg-tx/6 text-ink border border-line rounded px-2 py-1">CRM</span>
              </div>
              <p className="text-[13px] text-mut mt-3.5">Triggers, acciones y tareas programadas. El negocio trabaja mientras duerme.</p>
            </div>
          </Reveal>

          {/* Analytics */}
          <Reveal className="lg:col-span-4" delay={180}>
            <div className="bg-paper border border-line rounded-xl p-6 h-full hover:shadow-lift transition-shadow">
              <div className="flex items-center gap-2.5">
                <I name="chart" className="w-6 h-6 text-moss" />
                <h3 className="font-display font-bold text-lg text-ink">Analytics por tenant</h3>
              </div>
              <div className="mt-3">
                <Spark data={[4, 6, 5, 8, 9, 8, 11, 13, 12, 15]} w={210} h={44} />
              </div>
              <p className="text-[13px] text-mut mt-2">Visitas, fuentes, páginas, dispositivos y conversiones. Agregado global para ti.</p>
            </div>
          </Reveal>

          {/* Pagos */}
          <Reveal className="lg:col-span-6" delay={80}>
            <div className="bg-paper border border-line rounded-xl p-6 h-full hover:shadow-lift transition-shadow">
              <div className="flex items-center gap-2.5">
                <I name="card" className="w-6 h-6 text-moss" />
                <h3 className="font-display font-bold text-lg text-ink">Facturación recurrente</h3>
                <Badge tone="green">Webhooks</Badge>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5 font-mono text-[11px]">
                <div className="bg-card border border-line rounded-md p-3"><div className="text-mut">MRR</div><div className="text-ink font-bold text-base mt-1">$11.2k</div></div>
                <div className="bg-card border border-line rounded-md p-3"><div className="text-mut">cobrado</div><div className="text-moss font-bold text-base mt-1">98.4%</div></div>
                <div className="bg-card border border-line rounded-md p-3"><div className="text-mut">reintentos</div><div className="text-amberd font-bold text-base mt-1">auto</div></div>
              </div>
              <p className="text-[13px] text-mut mt-3.5">Mensual, anual, trials, cupones, upgrades y add-ons. El backend es la fuente de verdad, siempre.</p>
            </div>
          </Reveal>

          {/* SEO local */}
          <Reveal className="lg:col-span-6" delay={140}>
            <div className="bg-paper border border-line rounded-xl p-6 h-full hover:shadow-lift transition-shadow">
              <div className="flex items-center gap-2.5">
                <I name="search" className="w-6 h-6 text-amberd" />
                <h3 className="font-display font-bold text-lg text-ink">SEO + presencia local</h3>
              </div>
              <div className="mt-4 bg-card border border-line rounded-md p-3.5 font-mono text-[11px] leading-relaxed">
                <span className="text-mut">"@type":</span> <span className="text-moss">"LocalBusiness"</span>,<br />
                <span className="text-mut">"name":</span> <span className="text-moss">"La Brasa"</span>, <span className="text-mut">"aggregateRating":</span> <span className="text-amberd">4.8 ★</span>
              </div>
              <p className="text-[13px] text-mut mt-3.5">Schema estructurado, sitemap, Open Graph, Google Business y Search Console por sitio.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* =============== Plantillas =============== */

export function Templates({ onUse }: { onUse: () => void }) {
  return (
    <section id="plantillas" className="py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-end justify-between gap-6 flex-wrap">
        <Reveal>
          <SectionHead
            eyebrow="Plantillas por industria"
            title={<>Nunca empieces <span className="text-moss">desde cero</span></>}
            desc="15+ plantillas listas: restaurante, barbería, limpieza, dental, construcción… Cada una se clona al tenant y se personaliza en minutos."
          />
        </Reveal>
        <Reveal delay={120}>
          <button onClick={onUse} className="inline-flex items-center gap-2 text-sm font-semibold text-moss hover:gap-3.5 transition-all">
            Probar con tu negocio <I name="arrow" className="w-4 h-4" />
          </button>
        </Reveal>
      </div>
      <div className="mt-12 flex gap-5 overflow-x-auto pb-6 px-6 lg:px-12 snap-x snap-mandatory" style={{ scrollbarWidth: "thin" }}>
        {TEMPLATES.map((t, i) => (
          <Reveal key={t.id} delay={(i % 4) * 70} className="snap-start shrink-0">
            <div className="group w-[300px] sm:w-[340px] bg-card border border-line rounded-xl overflow-hidden hover:shadow-pop hover:-translate-y-1.5 transition-all duration-300">
              <div className="relative overflow-hidden">
                <img src={t.img} alt={`Plantilla ${t.cat}`} loading="lazy" className="w-full aspect-[4/3] object-cover object-top group-hover:scale-[1.04] transition-transform duration-500" />
                <span className="absolute top-3 left-3 bg-ink/80 backdrop-blur-sm text-mint font-mono text-[10.5px] uppercase tracking-wider px-2.5 py-1 rounded">
                  {t.cat}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-ink">{t.name}</h3>
                  <button onClick={onUse} className="opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-moss">
                    Usar <I name="arrow" className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[12.5px] text-mut mt-1">{t.tone}</p>
              </div>
            </div>
          </Reveal>
        ))}
        <Reveal delay={280} className="snap-start shrink-0">
          <div className="w-[300px] sm:w-[340px] h-full min-h-[320px] rounded-xl border border-dashed border-moss/40 bg-foam/30 flex flex-col items-center justify-center text-center p-8">
            <I name="plus" className="w-8 h-8 text-moss" />
            <p className="font-display font-bold text-ink mt-4 text-lg">+7 industrias más</p>
            <p className="text-[13px] text-mut mt-2">Legal, fotografía, retail, autos, paisajismo, servicios profesionales…</p>
            <button onClick={onUse} className="mt-5 text-[13px] font-semibold text-moss underline underline-offset-4 hover:text-leaf">
              Clonar una ahora
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* =============== IA (sección oscura con chat animado) =============== */

const AI_SCRIPT = [
  { who: "user", text: "Quiero una página web para una barbería moderna en Phoenix." },
  { who: "ai", text: "Entendido. Categoría: Barbería · Mercado: Phoenix, AZ." },
  { who: "ai", text: "Generando: Hero, Servicios con precios, Galería, Reservas y FAQ…" },
  { who: "ai", text: "Paleta sugerida: carbón + dorado. Sitio listo en fadeco.vixoradigital.com ✓" },
];

export function AISection() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setStep((s) => (s + 1) % (AI_SCRIPT.length + 2)), 1700);
    return () => window.clearInterval(t);
  }, []);
  const visible = Math.min(step + 1, AI_SCRIPT.length);

  return (
    <section id="ia" className="py-24 px-6 lg:px-12 bg-ink grid-tex-dark relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-moss/15 blur-3xl anim-drift pointer-events-none" />
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center relative">
        <Reveal>
          <SectionHead
            dark
            eyebrow="Inteligencia artificial"
            title={<>Describe el negocio. <span className="text-mint">Telar genera el resto.</span></>}
            desc="La IA vive dentro de cada tenant: conoce su categoría, sus servicios y su tono. Genera el sitio completo, textos, FAQs y sugerencias de marketing — y entrena un chatbot con la información real del negocio."
          />
          <ul className="mt-8 space-y-3.5">
            {[
              "Generación de sitios completos desde un prompt",
              "Textos, descripciones y FAQs por industria",
              "Chatbot entrenado con los datos de cada negocio",
              "Sugerencias de SEO y marketing accionables",
              "Arquitectura de adapters: ningún proveedor te secuestra",
            ].map((f) => (
              <li key={f} className="flex items-start gap-3 text-[14.5px] text-foam/80">
                <span className="w-5 h-5 rounded bg-mint/15 border border-mint/30 flex items-center justify-center shrink-0 mt-0.5">
                  <I name="check" className="w-3 h-3 text-mint" />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={140}>
          <div className="bg-pine border border-pine2 rounded-xl shadow-pop overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-pine2 bg-ink/40">
              <div className="flex items-center gap-2.5">
                <I name="bot" className="w-5 h-5 text-mint" />
                <span className="text-[13px] font-semibold text-foam">Asistente Telar</span>
              </div>
              <Badge tone="dark">multi-provider</Badge>
            </div>
            <div className="p-5 space-y-3.5 min-h-[300px]">
              {AI_SCRIPT.slice(0, visible).map((m, i) => (
                <div key={i} className={`anim-fade-up flex ${m.who === "user" ? "justify-end" : ""}`}>
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-2.5 text-[13.5px] leading-relaxed ${
                      m.who === "user"
                        ? "bg-moss text-foam rounded-br-sm"
                        : "bg-ink/60 text-foam/85 border border-pine2 rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {visible < AI_SCRIPT.length && (
                <div className="flex gap-1.5 pl-1">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="w-1.5 h-1.5 rounded-full bg-mint/60 anim-blink" style={{ animationDelay: `${d * 0.2}s` }} />
                  ))}
                </div>
              )}
              {visible === AI_SCRIPT.length && (
                <div className="anim-fade-up bg-ink/60 border border-pine2 rounded-lg p-3 flex items-center gap-3">
                  <div className="w-16 h-11 rounded bg-gradient-to-br from-amber/70 to-amberd shrink-0" />
                  <div className="flex-1">
                    <div className="h-2 w-3/4 rounded-sm bg-foam/25" />
                    <div className="h-2 w-1/2 rounded-sm bg-foam/15 mt-1.5" />
                  </div>
                  <I name="check" className="w-5 h-5 text-mint" />
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* =============== Integraciones =============== */

export function Integrations() {
  return (
    <section className="py-24 px-6 lg:px-12 bg-card border-y border-line">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <SectionHead
            eyebrow="Ecosistema"
            title={<>Conectores, <span className="text-moss">no código pegado</span></>}
            desc="Cada integración es un módulo independiente con su adapter. Si una API cambia, se toca un archivo — no el producto entero."
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {CONNECTORS.map((c, i) => (
            <Reveal key={c.id} delay={(i % 4) * 60}>
              <div className="group bg-paper border border-line rounded-lg p-4.5 hover:border-moss/40 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-md bg-ink text-mint font-display font-bold text-sm flex items-center justify-center group-hover:bg-moss transition-colors">
                    {c.name.slice(0, 1)}
                  </span>
                  <span className={`text-[10.5px] font-mono uppercase tracking-wider ${c.status === "beta" ? "text-amberd" : "text-mut"}`}>
                    {c.status}
                  </span>
                </div>
                <div className="font-semibold text-[14px] text-ink mt-3">{c.name}</div>
                <div className="text-[11.5px] text-mut font-mono">{c.cat}</div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <p className="mt-8 text-center font-mono text-[12px] text-mut">
            /api/v1/tenants/{"{tenant_id}"}/customers — con rate limiting, API keys, OAuth y versionado
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* =============== Servicios =============== */

export function Services() {
  return (
    <section id="servicios" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-[380px_1fr] gap-14">
        <Reveal>
          <SectionHead
            eyebrow="Líneas de ingreso"
            title={<>Más allá de la <span className="text-moss">membresía</span></>}
            desc="Tres motores de ingreso: suscripción recurrente, servicios únicos y add-ons mensuales. El catálogo se administra desde el Super Admin — nada hardcodeado."
          />
          <div className="mt-8 bg-pine rounded-xl p-6">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-foam/50">Servicio → Precio → Cliente → Estado → Pago → Implementación</div>
            <p className="text-[13.5px] text-foam/75 mt-3 leading-relaxed">
              Cada servicio tiene su propio pipeline: se contrata desde el panel del cliente, se cobra y se implementa con seguimiento de estado.
            </p>
          </div>
        </Reveal>
        <div className="grid sm:grid-cols-2 gap-3.5 content-start">
          {SERVICES.map((s, i) => (
            <Reveal key={s.id} delay={(i % 2) * 70}>
              <div className="group bg-card border border-line rounded-lg p-5 hover:shadow-lift hover:border-moss/40 transition-all">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display font-bold text-[15.5px] text-ink">{s.name}</h3>
                  <span className="font-mono text-[13.5px] font-bold text-moss whitespace-nowrap">
                    {money(s.price)}{s.kind === "recurrente" ? "/mes" : ""}
                  </span>
                </div>
                <p className="text-[12.5px] text-mut mt-1.5 leading-relaxed">{s.desc}</p>
                <div className="flex items-center justify-between mt-3.5">
                  <Badge tone={s.kind === "recurrente" ? "green" : s.kind === "add-on" ? "amber" : "gray"}>{s.kind}</Badge>
                  <span className={`text-[11px] font-semibold ${s.demand === "alta" ? "text-moss" : "text-mut"}`}>
                    demanda {s.demand}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =============== Pricing =============== */

export function Pricing({ onChoose }: { onChoose: (planId: string) => void }) {
  const [annual, setAnnual] = useState(false);
  return (
    <section id="precios" className="py-24 px-6 lg:px-12 bg-ink grid-tex-dark relative overflow-hidden">
      <div className="absolute top-0 left-1/3 w-[480px] h-[480px] rounded-full bg-moss/10 blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto relative">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              dark
              eyebrow="Planes y membresías"
              title={<>Precios que escalan <span className="text-mint">con cada negocio</span></>}
              desc="Nombres, precios, features y límites 100% configurables desde el Super Admin. Aquí ves lo que el demo tiene cargado."
            />
            <div className="flex items-center gap-3 bg-pine border border-pine2 rounded-lg p-1.5">
              {(["Mensual", "Anual −20%"] as const).map((l, i) => (
                <button
                  key={l}
                  onClick={() => setAnnual(i === 1)}
                  className={`px-4 py-2 rounded-md text-[13px] font-semibold transition-colors ${
                    annual === (i === 1) ? "bg-mint text-ink" : "text-foam/60 hover:text-foam"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-14 grid lg:grid-cols-3 gap-5 items-stretch">
          {(["basic", "pro", "premium"] as const).map((pid, idx) => {
            const p = PLANS.find((x) => x.id === pid) as Plan;
            const price = annual ? Math.round(p.yearly / 12) : p.monthly;
            const featured = p.highlight;
            return (
              <Reveal key={p.id} delay={idx * 90} className={featured ? "lg:-my-5" : ""}>
                <div
                  className={`h-full rounded-xl p-7 flex flex-col relative ${
                    featured
                      ? "bg-paper text-ink border-2 border-mint shadow-pop"
                      : "bg-pine/70 border border-pine2 text-foam"
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3.5 left-7 bg-amber text-ink font-mono text-[10.5px] font-bold uppercase tracking-wider px-3 py-1 rounded">
                      Más elegido
                    </span>
                  )}
                  <div className="flex items-baseline justify-between">
                    <h3 className={`font-display font-bold text-2xl ${featured ? "text-ink" : "text-foam"}`}>{p.name}</h3>
                    <span className={`font-mono text-[11px] uppercase tracking-wider ${featured ? "text-mut" : "text-foam/50"}`}>{p.limits.split("·")[0]}</span>
                  </div>
                  <p className={`text-[13px] mt-1.5 ${featured ? "text-mut" : "text-foam/60"}`}>{p.tagline}</p>
                  <div className="mt-5 flex items-end gap-2">
                    <span className={`font-display font-bold text-5xl tracking-tight tabular-nums ${featured ? "text-ink" : "text-foam"}`}>
                      {money(price)}
                    </span>
                    <span className={`text-[13px] mb-1.5 ${featured ? "text-mut" : "text-foam/55"}`}>/mes{annual ? " · facturado anual" : ""}</span>
                  </div>
                  <ul className="mt-6 space-y-2.5 flex-1">
                    {p.features.map((f) => (
                      <li key={f} className={`flex items-start gap-2.5 text-[13.5px] ${featured ? "text-tx" : "text-foam/80"}`}>
                        <I name="check" className={`w-4 h-4 shrink-0 mt-0.5 ${featured ? "text-moss" : "text-mint"}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => onChoose(p.id)}
                    className={`mt-7 w-full rounded-md px-4 py-3 text-sm font-bold transition-all inline-flex items-center justify-center gap-2 group/btn ${
                      featured
                        ? "bg-ink text-mint hover:bg-pine"
                        : "bg-mint/10 text-mint border border-mint/30 hover:bg-mint hover:text-ink"
                    }`}
                  >
                    Empezar con {p.name}
                    <I name="arrow" className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={200}>
          <p className="mt-10 text-center text-[12.5px] text-foam/50 font-mono">
            14 días de prueba · cancela cuando quieras · el estado de pago lo dicta el webhook, no el botón
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* =============== FAQ =============== */

export function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="py-24 px-6 lg:px-12 max-w-7xl mx-auto grid lg:grid-cols-[380px_1fr] gap-14">
      <Reveal>
        <SectionHead
          eyebrow="Preguntas frecuentes"
          title={<>Lo que un dueño de negocio <span className="text-moss">necesita saber</span></>}
          desc="Respuestas directas sobre arquitectura, pagos, dominios e IA. Sin letra chica."
        />
        <div className="mt-8 flex items-center gap-3 text-[13.5px] text-mut">
          <span className="w-9 h-9 rounded-full bg-foam border border-moss/25 flex items-center justify-center">
            <I name="mail" className="w-4.5 h-4.5 text-moss" />
          </span>
          ¿Otra duda? <a className="font-semibold text-moss hover:underline underline-offset-4" href="#contacto">soporte@vixoradigital.com</a>
        </div>
      </Reveal>
      <div className="space-y-3">
        {FAQS.map(([q, a], i) => (
          <Reveal key={q} delay={i * 40}>
            <div className={`border rounded-lg overflow-hidden transition-colors ${open === i ? "border-moss/40 bg-card" : "border-line bg-card/60 hover:border-moss/25"}`}>
              <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-4 text-left px-5 py-4">
                <span className="font-display font-semibold text-[15.5px] text-ink">{q}</span>
                <span className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-all duration-300 ${open === i ? "bg-moss border-moss text-foam rotate-45" : "border-line text-mut"}`}>
                  <I name="plus" className="w-3.5 h-3.5" />
                </span>
              </button>
              <div className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-[14px] text-mut leading-relaxed">{a}</p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
