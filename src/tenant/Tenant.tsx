import { useState } from "react";
import { I, type IconName } from "../components/icons";
import { Badge, Logo } from "../components/ui";
import type { TenantPage } from "../lib/store";
import { useStore } from "../lib/store";
import { TenantSite } from "./TenantSite";
import {
  TenantAjustes, TenantDominios, TenantFacturacion, TenantInicio,
  TenantIntegraciones, TenantLeads,
} from "./TenantPages";

const NAV: { id: TenantPage; label: string; icon: IconName }[] = [
  { id: "inicio", label: "Inicio", icon: "grid" },
  { id: "sitio", label: "Mi sitio", icon: "browser" },
  { id: "dominios", label: "Dominios", icon: "domain" },
  { id: "leads", label: "Leads", icon: "users" },
  { id: "facturacion", label: "Facturación", icon: "card" },
  { id: "integraciones", label: "Integraciones", icon: "plug" },
  { id: "ajustes", label: "Ajustes", icon: "gear" },
];

const TITLES: Record<TenantPage, string> = {
  inicio: "Panel de control",
  sitio: "Editor de sitio",
  dominios: "Dominios y SSL",
  leads: "Leads",
  facturacion: "Facturación y plan",
  integraciones: "Integraciones",
  ajustes: "Ajustes del negocio",
};

export function Tenant() {
  const { activeTenant: t, tenantPage, setTenantPage, enter, supportMode, plans, settings, toast } = useStore();
  const [mobileNav, setMobileNav] = useState(false);
  const plan = plans.find((p) => p.id === t.planId);

  const go = (p: TenantPage) => {
    setTenantPage(p);
    setMobileNav(false);
    window.scrollTo({ top: 0 });
  };

  const Page = () => {
    switch (tenantPage) {
      case "inicio": return <TenantInicio />;
      case "sitio": return <TenantSite />;
      case "dominios": return <TenantDominios />;
      case "leads": return <TenantLeads />;
      case "facturacion": return <TenantFacturacion />;
      case "integraciones": return <TenantIntegraciones />;
      case "ajustes": return <TenantAjustes />;
    }
  };

  return (
    <div className="min-h-screen bg-paper flex">
      {/* -------- sidebar -------- */}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-screen w-60 bg-card border-r border-line/80 flex flex-col transition-transform duration-300 ${
          mobileNav ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="px-5 h-16 flex items-center justify-between border-b border-line/80 bg-sand/30">
          <Logo dark small />
          <span className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm text-card" style={{ background: t.site.themeColor }}>
            {t.name.slice(0, 1)}
          </span>
        </div>
        <div className="px-5 py-4 border-b border-line/80 bg-sand/20">
          <div className="font-display font-bold text-tx text-[15px] leading-tight truncate">{t.name}</div>
          <div className="font-mono text-[10.5px] text-mint/80 mt-1 truncate">{t.slug}.{settings.baseDomain}</div>
          <div className="flex gap-1.5 mt-2.5">
            <Badge tone="dark">{plan?.name}</Badge>
            <Badge tone={t.status === "activo" ? "dark" : t.status === "trial" ? "amber" : "red"} dot>{t.status}</Badge>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV.map((it) => {
            const isActive = tenantPage === it.id;
            return (
              <button
                key={it.id}
                onClick={() => go(it.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-semibold transition-all relative group ${
                  isActive
                    ? "bg-moss/20 text-mint border-l-2 border-mint shadow-[0_0_12px_rgba(139,92,246,0.15)]"
                    : "text-tx/75 hover:text-tx hover:bg-pine/50"
                }`}
              >
                <I name={it.icon} className={`w-[18px] h-[18px] ${isActive ? "text-mint" : "text-mut group-hover:text-tx"}`} />
                {it.label}
                {it.id === "leads" && t.leadsCount > 0 && (
                  <span className="ml-auto font-mono text-[10.5px] font-bold bg-mint/15 text-mint border border-mint/25 rounded-full px-2 py-0.5">
                    {Math.min(t.leadsCount, 99)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-line/80 bg-sand/30">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-moss/20 border border-mint/30 text-mint font-bold text-[12px] flex items-center justify-center shrink-0">
              {t.owner.split(" ").map((p) => p[0]).slice(0, 2).join("")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-bold text-tx truncate">{t.owner}</div>
              <div className="font-mono text-[10px] text-mut">Tenant Admin</div>
            </div>
            <button onClick={() => enter("site")} title="Cerrar sesión" className="p-2 rounded-lg text-mut hover:text-mint hover:bg-pine/60 transition-colors">
              <I name="logout" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && <div className="fixed inset-0 z-40 bg-ink/75 backdrop-blur-sm lg:hidden" onClick={() => setMobileNav(false)} />}

      {/* -------- main -------- */}
      <div className="flex-1 min-w-0">
        {supportMode && (
          <div className="bg-amber text-ink px-5 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[12.5px] font-bold">
              <I name="shield" className="w-4 h-4" />
              Modo soporte — estás dentro de {t.name} como Super Admin. Cada acción queda auditada.
            </div>
            <button onClick={() => enter("admin")} className="shrink-0 bg-ink text-amber text-[12px] font-bold rounded px-3 py-1.5 hover:bg-ink/85 transition-colors">
              Salir y volver al Super Admin →
            </button>
          </div>
        )}
        <header className="sticky top-0 z-30 h-16 bg-paper/85 backdrop-blur-md border-b border-line flex items-center gap-4 px-5 lg:px-8">
          <button className="lg:hidden p-2 text-ink" onClick={() => setMobileNav(true)} aria-label="Abrir navegación">
            <I name="menu" />
          </button>
          <div>
            <h1 className="font-display font-bold text-ink text-lg leading-tight">{TITLES[tenantPage]}</h1>
            <div className="font-mono text-[10.5px] text-mut">app.telar.vixoradigital.com/{t.slug}/{tenantPage}</div>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <button
              onClick={() => {
                toast("¡Cambios del sitio guardados en vivo en el servidor!");
              }}
              className="inline-flex items-center gap-2 text-[13px] font-bold text-white bg-moss hover:bg-leaf border border-mint/40 rounded-lg px-4 py-2 transition-all shadow-lift active:scale-95"
            >
              💾 Guardar Cambios
            </button>
            <button
              onClick={() => enter("preview")}
              className="hidden sm:inline-flex items-center gap-2 text-[13px] font-bold text-mint hover:text-white border border-mint/30 bg-moss/20 rounded-lg px-3.5 py-2 transition-all shadow-lift"
            >
              <I name="external" className="w-4 h-4 text-mint" />
              🌐 Ver Sitio Web
            </button>
            <Badge tone={t.site.published ? "green" : "amber"} dot>{t.site.published ? "sitio online" : "borrador"}</Badge>
          </div>
        </header>

        <main className="p-5 lg:p-8 max-w-[1280px]">
          <div key={tenantPage} className="anim-fade-up">
            <Page />
          </div>
        </main>
      </div>
    </div>
  );
}
