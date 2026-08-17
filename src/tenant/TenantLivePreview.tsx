import { useState } from "react";
import { I } from "../components/icons";
import { Badge } from "../components/ui";
import { useStore } from "../lib/store";
import { TenantProTemplate } from "./TenantProTemplate";

export function TenantLivePreview() {
  const { activeTenant, tenants, selectTenant, enter, settings, addLead } = useStore();
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [cleanMode, setCleanMode] = useState<boolean>(() => {
    // Automatically default to 100% clean mode if accessed on a subdomain or via ?tenant= parameter
    const host = window.location.hostname.toLowerCase();
    const isSubdomain = host !== "localhost" && host !== "127.0.0.1" && host !== settings.baseDomain;
    const isQueryParam = new URLSearchParams(window.location.search).has("tenant") || new URLSearchParams(window.location.search).has("site");
    return isSubdomain || isQueryParam;
  });

  const t = activeTenant;

  // 100% Clean Mode for Clients & Public Visitors (Full Screen, Auto-Responsive)
  if (cleanMode) {
    return (
      <div className="min-h-screen bg-[#0d0b12] text-white selection:bg-purple-500/30">
        <TenantProTemplate
          tenant={t}
          onSendLead={(name, contact, message) => addLead(t.id, name, contact, message)}
        />
      </div>
    );
  }

  // Admin Simulator Mode (with device switcher frame)
  const deviceWidths = {
    desktop: "w-full max-w-6xl",
    tablet: "w-[768px]",
    mobile: "w-[375px]",
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      {/* -------- Header Bar (Telar Edge Simulator) -------- */}
      <header className="sticky top-0 z-50 bg-card border-b border-line px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-pop">
        <div className="flex items-center gap-3">
          <button
            onClick={() => enter("tenant")}
            className="flex items-center gap-2 text-[12.5px] font-bold text-mut hover:text-tx bg-paper border border-line rounded-lg px-3 py-1.5 transition-colors"
          >
            <I name="arrowLeft" className="w-4 h-4" />
            Volver al Panel
          </button>
          <span className="h-4 w-px bg-line" />
          <span className="font-mono text-[10.5px] uppercase tracking-widest text-mint bg-moss/20 border border-mint/30 rounded-md px-2.5 py-1 font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-mint anim-pulse-dot" />
            Simulador Telar Edge Pro
          </span>
        </div>

        {/* Address & Tenant Selector */}
        <div className="flex-1 max-w-lg mx-2 flex items-center gap-2 bg-paper border border-line rounded-lg px-3 py-1.5">
          <I name="lock" className="w-3.5 h-3.5 text-moss shrink-0" />
          <select
            value={t.id}
            onChange={(e) => selectTenant(e.target.value)}
            className="bg-transparent text-[12.5px] font-mono text-tx font-semibold outline-none cursor-pointer flex-1"
          >
            {tenants.map((item) => (
              <option key={item.id} value={item.id} className="bg-card text-tx">
                {item.name} ({item.slug}.{settings.baseDomain})
              </option>
            ))}
          </select>
          <Badge tone={t.site.published ? "green" : "amber"} dot>
            {t.site.published ? "publicado" : "borrador"}
          </Badge>
        </div>

        {/* Controls & Device Switcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCleanMode(true)}
            className="text-[12px] font-bold text-mint bg-moss/30 border border-mint/40 rounded-lg px-3 py-1.5 hover:bg-moss/50 transition-colors flex items-center gap-1.5"
          >
            ✨ Vista Limpia (Cliente)
          </button>

          <div className="bg-paper border border-line rounded-lg p-1 flex items-center gap-1">
            <button
              onClick={() => setDevice("desktop")}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors ${
                device === "desktop" ? "bg-moss text-white shadow-lift" : "text-mut hover:text-tx"
              }`}
              title="Escritorio"
            >
              🖥️ <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              onClick={() => setDevice("tablet")}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors ${
                device === "tablet" ? "bg-moss text-white shadow-lift" : "text-mut hover:text-tx"
              }`}
              title="Tablet"
            >
              💻 <span className="hidden sm:inline">Tablet</span>
            </button>
            <button
              onClick={() => setDevice("mobile")}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors ${
                device === "mobile" ? "bg-moss text-white shadow-lift" : "text-mut hover:text-tx"
              }`}
              title="Móvil"
            >
              📱 <span className="hidden sm:inline">Móvil</span>
            </button>
          </div>
        </div>
      </header>

      {/* -------- Main Preview Workspace -------- */}
      <main className="flex-1 p-4 sm:p-8 flex items-start justify-center overflow-x-auto bg-grid-tex">
        <div
          className={`${deviceWidths[device]} transition-all duration-300 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden border border-white/10`}
        >
          <TenantProTemplate
            tenant={t}
            onSendLead={(name, contact, message) => addLead(t.id, name, contact, message)}
          />
        </div>
      </main>
    </div>
  );
}
