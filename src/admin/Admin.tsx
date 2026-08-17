import { useState } from "react";
import { I, type IconName } from "../components/icons";
import { Avatar, Badge, Logo } from "../components/ui";
import type { AdminPage } from "../lib/store";
import { useStore } from "../lib/store";
import { AdminDashboard, AnalyticsPage, TenantsPage, UsersPage, WebsitesPage } from "./AdminCore";
import { AdminMcpViewer } from "./AdminMcpViewer";
import {
  AIPage, DomainsPage, IntegrationsPage, LogsPage, PaymentsPage,
  PlansPage, ServicesPage, SettingsPage, SubsPage,
} from "./AdminOps";

const NAV: { group: string; items: { id: AdminPage; label: string; icon: IconName }[] }[] = [
  {
    group: "Principal",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "grid" },
      { id: "analytics", label: "Analytics", icon: "chart" },
      { id: "logs", label: "Logs", icon: "list" },
    ],
  },
  {
    group: "Tenants",
    items: [
      { id: "tenants", label: "Tenants", icon: "building" },
      { id: "users", label: "Usuarios", icon: "users" },
      { id: "websites", label: "Websites", icon: "browser" },
      { id: "domains", label: "Dominios", icon: "domain" },
    ],
  },
  {
    group: "Ingresos",
    items: [
      { id: "subs", label: "Suscripciones", icon: "refresh" },
      { id: "payments", label: "Pagos", icon: "card" },
      { id: "plans", label: "Planes", icon: "layers" },
      { id: "services", label: "Servicios", icon: "wrench" },
    ],
  },
  {
    group: "Plataforma",
    items: [
      { id: "integrations", label: "Integraciones", icon: "plug" },
      { id: "ai", label: "IA", icon: "spark" },
      { id: "settings", label: "Ajustes", icon: "gear" },
    ],
  },
];

const TITLES: Record<AdminPage, string> = {
  dashboard: "Dashboard",
  tenants: "Tenants",
  users: "Usuarios",
  websites: "Websites",
  domains: "Dominios y SSL",
  subs: "Suscripciones",
  payments: "Pagos y facturas",
  plans: "Planes y membresías",
  services: "Servicios adicionales",
  integrations: "Integraciones",
  ai: "Inteligencia artificial",
  analytics: "Analytics de plataforma",
  settings: "Configuración global",
  logs: "Audit log",
};

export function Admin() {
  const { adminPage, setAdminPage, enter, logs, tenants } = useStore();
  const [mobileNav, setMobileNav] = useState(false);
  const [bell, setBell] = useState(false);

  const go = (p: AdminPage) => {
    setAdminPage(p);
    setMobileNav(false);
    window.scrollTo({ top: 0 });
  };

  const Page = () => {
    switch (adminPage) {
      case "dashboard": return <AdminDashboard />;
      case "tenants": return <TenantsPage />;
      case "users": return <UsersPage />;
      case "websites": return <WebsitesPage />;
      case "domains": return <DomainsPage />;
      case "subs": return <SubsPage />;
      case "payments": return <PaymentsPage />;
      case "plans": return <PlansPage />;
      case "services": return <ServicesPage />;
      case "integrations": return <IntegrationsPage />;
      case "ai": return <AdminMcpViewer />;
      case "analytics": return <AnalyticsPage />;
      case "settings": return <SettingsPage />;
      case "logs": return <LogsPage />;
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
          <span className="font-mono text-[9.5px] uppercase tracking-widest text-amber bg-amber/15 border border-amber/30 rounded px-2 py-0.5 font-bold">
            super admin
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-4">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/80 font-bold px-3 mb-2">{g.group}</div>
              {g.items.map((it) => {
                const isActive = adminPage === it.id;
                return (
                  <button
                    key={it.id}
                    onClick={() => go(it.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-semibold transition-all relative group ${
                      isActive
                        ? "bg-moss/20 text-mint border-l-2 border-mint shadow-[0_0_12px_rgba(139,92,246,0.15)]"
                        : "text-tx/75 hover:text-tx hover:bg-pine/50"
                    }`}
                  >
                    <I name={it.icon} className={`w-[18px] h-[18px] ${isActive ? "text-mint" : "text-mut group-hover:text-tx"}`} />
                    {it.label}
                    {it.id === "tenants" && (
                      <span className="ml-auto font-mono text-[10.5px] font-bold bg-mint/15 text-mint border border-mint/25 px-2 py-0.5 rounded-full">
                        {tenants.length}
                      </span>
                    )}
                    {it.id === "logs" && <span className="ml-auto w-2 h-2 rounded-full bg-amber shadow-[0_0_8px_rgba(255,184,105,0.6)]" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-line/80 bg-sand/30">
          <div className="flex items-center gap-3">
            <Avatar name="Alex Rivera" size={34} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-bold text-tx truncate">Alex Rivera</div>
              <div className="font-mono text-[10.5px] text-mut">alex@vixoradigital.com</div>
            </div>
            <button onClick={() => enter("site")} title="Salir al sitio" className="p-2 rounded-lg text-mut hover:text-mint hover:bg-pine/60 transition-colors">
              <I name="logout" className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && <div className="fixed inset-0 z-40 bg-ink/75 backdrop-blur-sm lg:hidden" onClick={() => setMobileNav(false)} />}

      {/* -------- main -------- */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-paper/85 backdrop-blur-md border-b border-line flex items-center gap-4 px-5 lg:px-8">
          <button className="lg:hidden p-2 text-ink" onClick={() => setMobileNav(true)} aria-label="Abrir navegación">
            <I name="menu" />
          </button>
          <div>
            <h1 className="font-display font-bold text-ink text-lg leading-tight">{TITLES[adminPage]}</h1>
            <div className="font-mono text-[10.5px] text-mut">telar.vixoradigital.com/admin/{adminPage}</div>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <div className="relative">
              <button onClick={() => setBell(!bell)} className="relative p-2.5 rounded-md border border-line bg-card text-mut hover:text-ink hover:border-tx/25 transition-colors" aria-label="Notificaciones">
                <I name="bell" className="w-[18px] h-[18px]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber" />
              </button>
              {bell && (
                <div className="absolute right-0 mt-2 w-80 bg-card border border-line rounded-lg shadow-pop anim-fade-up overflow-hidden">
                  <div className="px-4 py-3 border-b border-line font-display font-bold text-ink text-sm">Notificaciones</div>
                  {logs.slice(0, 4).map((l) => (
                    <div key={l.id} className="px-4 py-3 border-b border-line last:border-0 hover:bg-foam/30 transition-colors">
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${l.severity === "crit" ? "bg-clay" : l.severity === "warn" ? "bg-amber" : "bg-moss"}`} />
                        <span className="font-mono text-[10.5px] text-moss">{l.action}</span>
                      </div>
                      <div className="text-[12.5px] text-ink mt-1">{l.detail}</div>
                      <div className="font-mono text-[10px] text-mut mt-1">{l.ts}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => enter("site")}
              className="hidden sm:inline-flex items-center gap-2 text-[13px] font-bold text-mut hover:text-ink border border-line bg-card rounded-md px-3.5 py-2.5 transition-colors"
            >
              <I name="external" className="w-4 h-4" /> Ver sitio público
            </button>
            <Badge tone="green" dot>prod</Badge>
          </div>
        </header>

        <main className="p-5 lg:p-8 max-w-[1280px]">
          <div key={adminPage} className="anim-fade-up">
            <Page />
          </div>
        </main>
      </div>
    </div>
  );
}
