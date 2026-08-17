import { useMemo, useState } from "react";
import { BorderBeam } from "../components/BorderBeam";
import { I } from "../components/icons";
import { Badge, Logo, Modal, Reveal } from "../components/ui";
import { BASE_DOMAIN, money } from "../lib/data";
import { useStore } from "../lib/store";
import { AuthModal } from "./AuthModal";
import { Onboarding } from "./Onboarding";
import { AISection, Bento, FAQ, Integrations, Pipeline, Pricing, Services, Templates } from "./SiteSections";

/* ---------------- Hero + resolver de hostname ---------------- */

function Resolver() {
  const { tenants, settings, selectTenant, enter } = useStore();
  const [host, setHost] = useState("labrasa");
  const match = useMemo(
    () => tenants.find((t) => t.slug === host.trim().toLowerCase() || t.customDomain === host.trim().toLowerCase()),
    [tenants, host],
  );
  const partial = useMemo(
    () => !match && host.trim().length > 1 ? tenants.find((t) => t.slug.startsWith(host.trim().toLowerCase())) : undefined,
    [tenants, host, match],
  );
  const shown = match ?? partial;
  const clean = host.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
  const validNew = !shown && clean.length > 2;

  return (
    <div className="relative bg-card border border-line rounded-xl shadow-pop overflow-hidden w-full max-w-md">
      <BorderBeam lightColor="#8b5cf6" duration={8} />
      <div className="flex items-center gap-2 px-4 py-3 border-b border-line bg-paper">
        <span className="w-2.5 h-2.5 rounded-full bg-clay/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-moss/70" />
        <div className="flex-1 mx-2 flex items-center gap-2 bg-card border border-line rounded-md px-3 py-1.5">
          <I name="lock" className="w-3.5 h-3.5 text-moss shrink-0" />
          <input
            value={host}
            onChange={(e) => setHost(e.target.value)}
            className="w-full bg-transparent outline-none font-mono text-[12.5px] text-ink"
            spellCheck={false}
            aria-label="Subdominio a resolver"
          />
          <span className="font-mono text-[12.5px] text-mut shrink-0">.{settings.baseDomain}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mut flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-moss anim-pulse-dot" />
          edge resolver · hostname → tenant
        </div>

        {shown ? (
          <div className="mt-4 anim-fade-up" key={shown.id}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg flex items-center justify-center font-display font-bold text-card" style={{ background: shown.site.themeColor }}>
                  {shown.name.slice(0, 1)}
                </span>
                <div>
                  <div className="font-display font-bold text-ink leading-tight">{shown.name}</div>
                  <div className="font-mono text-[11px] text-mut">{shown.category} · {shown.city}</div>
                </div>
              </div>
              <Badge tone={shown.status === "activo" ? "green" : shown.status === "trial" ? "amber" : "red"} dot>
                {shown.status}
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="bg-paper border border-line rounded-md px-3 py-2">
                <div className="text-mut">tenant_id</div>
                <div className="text-ink font-semibold">{shown.id}</div>
              </div>
              <div className="bg-paper border border-line rounded-md px-3 py-2">
                <div className="text-mut">plan</div>
                <div className="text-ink font-semibold capitalize">{shown.planId}</div>
              </div>
              <div className="bg-paper border border-line rounded-md px-3 py-2">
                <div className="text-mut">ssl</div>
                <div className="text-moss font-semibold">✓ wildcard activo</div>
              </div>
              <div className="bg-paper border border-line rounded-md px-3 py-2">
                <div className="text-mut">sitio</div>
                <div className={`font-semibold ${shown.site.published ? "text-moss" : "text-amberd"}`}>
                  {shown.site.published ? "publicado" : "borrador"}
                </div>
              </div>
            </div>
            {!match && partial && (
              <p className="mt-3 text-[11.5px] text-amberd font-medium">Coincidencia parcial — prueba el slug exacto:</p>
            )}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tenants.slice(0, 5).filter((t) => t.id !== shown.id).map((t) => (
                <button key={t.id} onClick={() => setHost(t.slug)} className="font-mono text-[10.5px] px-2 py-1 rounded bg-tx/5 text-mut hover:bg-foam hover:text-moss transition-colors">
                  {t.slug}
                </button>
              ))}
            </div>
            <button
              onClick={() => { selectTenant(shown.id); enter("preview"); }}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-moss hover:bg-leaf text-white font-bold text-[13px] rounded-lg px-4 py-2.5 shadow-lift transition-all"
            >
              🌐 Ver vista previa en vivo de {shown.name} →
            </button>
          </div>
        ) : (
          <div className="mt-4 anim-fade-up" key="free">
            {validNew ? (
              <div className="bg-foam/50 border border-moss/25 rounded-lg p-4 text-center">
                <I name="check" className="w-6 h-6 text-moss mx-auto" />
                <p className="font-display font-bold text-ink mt-2">{clean}.{settings.baseDomain}</p>
                <p className="text-[12.5px] text-mut mt-1">está disponible. Reclámalo en el registro.</p>
              </div>
            ) : (
              <div className="bg-paper border border-dashed border-line rounded-lg p-4 text-center">
                <p className="font-mono text-[12px] text-mut">
                  prueba: <span className="text-moss">labrasa</span> · <span className="text-moss">fadeco</span> · <span className="text-moss">sparklepro</span>
                </p>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tenants.slice(0, 5).map((t) => (
                <button key={t.id} onClick={() => setHost(t.slug)} className="font-mono text-[10.5px] px-2 py-1 rounded bg-tx/5 text-mut hover:bg-foam hover:text-moss transition-colors">
                  {t.slug}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Header ---------------- */

function Header({ onLogin, onStart }: { onLogin: () => void; onStart: () => void }) {
  const [open, setOpen] = useState(false);
  const links: [string, string][] = [
    ["Producto", "#producto"],
    ["Plantillas", "#plantillas"],
    ["IA", "#ia"],
    ["Servicios", "#servicios"],
    ["Precios", "#precios"],
    ["FAQ", "#faq"],
  ];
  return (
    <header className="sticky top-0 z-50 bg-paper/85 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between gap-6">
        <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <Logo />
        </a>
        <nav className="hidden lg:flex items-center gap-7">
          {links.map(([l, h]) => (
            <a key={l} href={h} className="nav-link text-[13.5px] font-semibold text-mut hover:text-ink transition-colors">
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          <button onClick={onLogin} className="hidden sm:inline-flex text-[13.5px] font-semibold text-ink px-3.5 py-2 rounded-md hover:bg-tx/6 transition-colors">
            Iniciar sesión
          </button>
          <button onClick={onStart} className="inline-flex items-center gap-2 bg-ink hover:bg-pine text-mint text-[13.5px] font-bold px-4 py-2 rounded-md transition-colors">
            Empezar gratis <I name="arrow" className="w-3.5 h-3.5" />
          </button>
          <button className="lg:hidden p-2 text-ink" onClick={() => setOpen(!open)} aria-label="Menú">
            <I name={open ? "x" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-line bg-card px-6 py-4 grid gap-1 anim-fade-in">
          {links.map(([l, h]) => (
            <a key={l} href={h} onClick={() => setOpen(false)} className="py-2.5 text-[14px] font-semibold text-ink border-b border-line last:border-0">
              {l}
            </a>
          ))}
          <button onClick={() => { setOpen(false); onLogin(); }} className="py-2.5 text-left text-[14px] font-semibold text-moss">
            Iniciar sesión →
          </button>
        </nav>
      )}
    </header>
  );
}

/* ---------------- Marquee ---------------- */

function Marquee() {
  const { tenants, settings } = useStore();
  const items = tenants.flatMap((t) => [`${t.slug}.${settings.baseDomain}`, ...(t.customDomain ? [t.customDomain] : [])]);
  const row = [...items, ...items];
  return (
    <div className="border-y border-line bg-card py-3.5 overflow-hidden">
      <div className="flex w-max anim-marquee gap-3">
        {row.map((d, i) => (
          <span key={i} className="inline-flex items-center gap-2 font-mono text-[12px] text-mut bg-paper border border-line rounded-full px-3.5 py-1.5 whitespace-nowrap">
            <I name="lock" className="w-3 h-3 text-moss" /> {d}
            <span className="text-moss">·</span> <span className="text-moss font-semibold">200 OK</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Login modal ---------------- */

function LoginModal({ open, onClose, onStart }: { open: boolean; onClose: () => void; onStart: () => void }) {
  const { tenants, enter, toast } = useStore();
  const [tenantPick, setTenantPick] = useState("t_01");
  const picked = tenants.find((t) => t.id === tenantPick) ?? tenants[0];

  const Row = ({
    icon, title, desc, action, cta,
  }: { icon: "shield" | "building" | "users"; title: string; desc: string; action: () => void; cta: string }) => (
    <button
      onClick={action}
      className="w-full flex items-center gap-4 border border-line rounded-lg p-4 text-left hover:border-moss hover:bg-foam/30 transition-all group"
    >
      <span className="w-11 h-11 rounded-lg bg-ink text-mint flex items-center justify-center shrink-0 group-hover:bg-moss transition-colors">
        <I name={icon} />
      </span>
      <span className="flex-1">
        <span className="block font-display font-bold text-ink text-[15px]">{title}</span>
        <span className="block text-[12.5px] text-mut mt-0.5">{desc}</span>
      </span>
      <span className="text-[12.5px] font-bold text-moss opacity-0 group-hover:opacity-100 transition-opacity shrink-0">{cta} →</span>
    </button>
  );

  return (
    <Modal open={open} onClose={onClose} title="Entrar a la plataforma">
      <div className="space-y-3">
        <Row
          icon="shield"
          title="Super Admin"
          desc="Panel global: tenants, MRR, dominios, planes, logs…"
          action={() => enter("admin")}
          cta="Entrar"
        />
        <div className="border border-line rounded-lg p-4">
          <div className="flex items-center gap-4">
            <span className="w-11 h-11 rounded-lg bg-ink text-mint flex items-center justify-center shrink-0">
              <I name="building" />
            </span>
            <div className="flex-1">
              <div className="font-display font-bold text-ink text-[15px]">Tenant Admin</div>
              <div className="text-[12.5px] text-mut mt-0.5">El panel del dueño del negocio</div>
            </div>
          </div>
          <div className="mt-3.5 flex gap-2.5">
            <select
              value={tenantPick}
              onChange={(e) => setTenantPick(e.target.value)}
              className="flex-1 bg-paper border border-line rounded-md px-3 py-2 text-[13px] outline-none focus:border-moss"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <button
              onClick={() => enter("tenant", picked.id)}
              className="bg-moss hover:bg-leaf text-card text-[13px] font-bold px-4 rounded-md transition-colors"
            >
              Entrar
            </button>
          </div>
        </div>
        <Row
          icon="users"
          title="Staff / Recepción"
          desc="Acceso limitado por rol (RBAC) dentro de un tenant"
          action={() => {
            enter("tenant", picked.id);
            toast("Sesión de staff: permisos limitados aplicados (RBAC)");
          }}
          cta="Entrar"
        />
        <p className="text-[12px] text-mut text-center pt-1">
          ¿No tienes cuenta?{" "}
          <button onClick={() => { onClose(); onStart(); }} className="font-semibold text-moss hover:underline underline-offset-4">
            Registra tu negocio
          </button>
        </p>
      </div>
    </Modal>
  );
}

/* ---------------- Sitio completo ---------------- */

export function Site() {
  const { tenants, settings } = useStore();
  const [onboard, setOnboard] = useState(false);
  const [login, setLogin] = useState(false);
  const [prePlan, setPrePlan] = useState<string | undefined>(undefined);

  const mrr = tenants.filter((t) => t.status !== "suspendido").reduce((a, t) => a + (t.planId === "premium" ? 119 : t.planId === "pro" ? 59 : 29), 0);
  const published = tenants.filter((t) => t.site.published).length;

  const startOnboard = (plan?: string) => {
    setPrePlan(plan);
    setOnboard(true);
  };

  return (
    <div className="min-h-screen bg-paper">
      <Header onLogin={() => setLogin(true)} onStart={() => startOnboard()} />

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-tex pointer-events-none" />
        <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-moss/10 blur-3xl pointer-events-none anim-drift" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 pt-16 pb-20 lg:pt-24 lg:pb-24 grid lg:grid-cols-[1.15fr_0.85fr] gap-14 items-center">
          <div>
            <Reveal>
              <div className="inline-flex items-center gap-2.5 bg-card border border-line rounded-full pl-2 pr-4 py-1.5">
                <span className="bg-foam text-moss font-mono text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">Multi-tenant</span>
                <span className="text-[12.5px] font-semibold text-mut">Websites · dominios · cobros · IA para pymes</span>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <h1 className="font-display font-bold tracking-tight text-ink text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.98] mt-6">
                Una plataforma.
                <br />
                Cientos de negocios.
                <br />
                <span className="text-moss">Un solo riel.</span>
              </h1>
            </Reveal>
            <Reveal delay={170}>
              <p className="mt-6 text-[16.5px] leading-relaxed text-mut max-w-xl">
                Telar registra cada negocio, le asigna un <strong className="text-ink font-semibold">tenant aislado</strong> con su subdominio, SSL, sitio web y cobro recurrente — y a ti te da un solo panel para operarlos todos.
              </p>
            </Reveal>
            <Reveal delay={250}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={() => startOnboard()}
                  className="inline-flex items-center gap-2.5 bg-ink hover:bg-pine text-mint font-bold text-[15px] px-6 py-3.5 rounded-md transition-colors shadow-lift"
                >
                  Crear mi negocio <I name="arrow" className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => setLogin(true)}
                  className="inline-flex items-center gap-2.5 bg-card hover:bg-foam/60 border border-line text-ink font-bold text-[15px] px-6 py-3.5 rounded-md transition-colors"
                >
                  <I name="eye" className="w-4.5 h-4.5 text-moss" /> Ver los paneles
                </button>
              </div>
            </Reveal>
            <Reveal delay={330}>
              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[12px] text-mut">
                <span><strong className="text-ink text-[14px]">{tenants.length * 6}</strong> tenants activos</span>
                <span><strong className="text-ink text-[14px]">{money(mrr * 6)}</strong> MRR</span>
                <span><strong className="text-ink text-[14px]">{published * 39}</strong> sitios publicados</span>
                <span className="inline-flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-moss anim-pulse-dot" /> 99.98% uptime</span>
              </div>
            </Reveal>
          </div>

          <Reveal delay={200} className="justify-self-center lg:justify-self-end w-full max-w-md">
            <Resolver />
            <p className="text-center font-mono text-[11px] text-mut mt-3.5">
              ↑ escribe un subdominio — así resuelve el edge cada hostname a su tenant
            </p>
          </Reveal>
        </div>
        <Marquee />
      </section>

      <Pipeline />
      <Bento />
      <Templates onUse={() => startOnboard()} />
      <AISection />
      <Integrations />
      <Services />
      <Pricing onChoose={(p) => startOnboard(p)} />
      <FAQ />

      {/* ---------- CTA final ---------- */}
      <section id="contacto" className="px-6 lg:px-12 pb-24">
        <Reveal>
          <div className="max-w-7xl mx-auto relative bg-pine rounded-2xl overflow-hidden">
            <div className="absolute inset-0 grid-tex-dark" />
            <div className="absolute -right-20 -bottom-24 w-80 h-80 rounded-full bg-amber/15 blur-3xl pointer-events-none" />
            <div className="relative px-8 py-14 lg:px-16 lg:py-16 grid lg:grid-cols-[1fr_auto] gap-10 items-center">
              <div>
                <div className="stitch text-mint w-40 mb-6" />
                <h2 className="font-display font-bold text-foam text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.05] tracking-tight">
                  El primer tenant se crea en 3 minutos.<br />
                  <span className="text-mint">El negocio, en una tarde.</span>
                </h2>
                <p className="text-foam/65 mt-4 max-w-xl text-[15px] leading-relaxed">
                  {settings.trialDays} días de prueba, sin tarjeta. Subdominio, SSL y sitio base incluidos desde el primer clic.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3.5">
                <button
                  onClick={() => startOnboard()}
                  className="inline-flex items-center justify-center gap-2.5 bg-mint hover:bg-foam text-ink font-bold text-[15px] px-7 py-3.5 rounded-md transition-colors"
                >
                  Registrar mi negocio <I name="arrow" className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => setLogin(true)}
                  className="inline-flex items-center justify-center gap-2.5 border border-mint/35 text-mint hover:bg-mint/10 font-bold text-[15px] px-7 py-3.5 rounded-md transition-colors"
                >
                  Explorar el Super Admin
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="bg-ink text-foam">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-14 grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo dark />
            <p className="text-[13px] text-foam/55 mt-4 max-w-[240px] leading-relaxed">
              La infraestructura que convierte negocios locales en productos digitales. Build once, reuse many times.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 font-mono text-[11.5px] text-mint bg-pine border border-pine2 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-mint anim-pulse-dot" /> todos los sistemas operativos
            </div>
          </div>
          {[
            ["Producto", ["Website builder", "Plantillas", "Dominios y SSL", "Automatizaciones", "API"]],
            ["Plataforma", ["Super Admin", "RBAC", "Feature flags", "Audit logs", "Status"]],
            ["Recursos", ["Documentación", "Guía de onboarding", "Changelog", "Soporte"]],
            ["Empresa", ["Nosotros", "Contacto", "Términos", "Privacidad"]],
          ].map(([title, items]) => (
            <div key={title as string}>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-foam/40">{title as string}</div>
              <ul className="mt-4 space-y-2.5">
                {(items as string[]).map((it) => (
                  <li key={it}>
                    <a href="#" onClick={(e) => e.preventDefault()} className="text-[13.5px] text-foam/70 hover:text-mint transition-colors">
                      {it}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-pine2">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[11.5px] text-foam/40">
            <span>© 2026 Telar Inc. · {BASE_DOMAIN}</span>
            <span>v0.9.4 · tejido para escalar</span>
          </div>
        </div>
      </footer>

      <Onboarding open={onboard} onClose={() => setOnboard(false)} preselectedPlan={prePlan} />
      <AuthModal isOpen={login} onClose={() => setLogin(false)} />
    </div>
  );
}
