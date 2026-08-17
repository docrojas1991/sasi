import { useEffect } from "react";
import { I } from "./components/icons";
import { Admin } from "./admin/Admin";
import { StoreProvider, useStore } from "./lib/store";
import { Site } from "./site/Site";
import { Tenant } from "./tenant/Tenant";
import { TenantLivePreview } from "./tenant/TenantLivePreview";
import { GeminiAssistant } from "./components/GeminiAssistant";

function Shell() {
  const { view, toastMsg, activeTenant } = useStore();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  return (
    <>
      {view === "site" && <Site />}
      {view === "admin" && <Admin />}
      {view === "tenant" && <Tenant />}
      {view === "preview" && <TenantLivePreview />}

      {/* Gemini AI Copilot Floating Assistant for all views except standalone preview */}
      {view !== "preview" && (
        <GeminiAssistant
          tenantContext={{
            name: activeTenant?.name || "Telar",
            category: activeTenant?.category || "SaaS",
            city: activeTenant?.city || "Global",
            leadsCount: activeTenant?.leadsCount || 0,
            planId: activeTenant?.planId || "pro",
          }}
        />
      )}

      {/* toast global */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] transition-all duration-300 ${
          toastMsg ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        aria-live="polite"
      >
        <div className="flex items-center gap-3 bg-ink text-foam border border-pine2 rounded-lg shadow-pop pl-4 pr-5 py-3">
          <span className="w-6 h-6 rounded-full bg-moss/25 border border-mint/30 flex items-center justify-center shrink-0">
            <I name="check" className="w-3.5 h-3.5 text-mint" />
          </span>
          <span className="text-[13.5px] font-semibold">{toastMsg}</span>
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
