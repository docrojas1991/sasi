import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  CONNECTORS,
  INVOICES,
  LEADS,
  LOGS,
  PLANS,
  SERVICES,
  TENANTS,
  USERS,
  makeDefaultSite,
  slugify,
  type Connector,
  type Invoice,
  type Lead,
  type LogEntry,
  type Plan,
  type ServiceItem,
  type Tenant,
  type TenantStatus,
  type User,
} from "./data";
import { db, collection, doc, setDoc, getDocs } from "./firebase";

export type View = "site" | "admin" | "tenant" | "preview";
export type AdminPage =
  | "dashboard" | "tenants" | "users" | "websites" | "domains"
  | "subs" | "payments" | "plans" | "services" | "integrations"
  | "ai" | "analytics" | "settings" | "logs";
export type TenantPage =
  | "inicio" | "sitio" | "dominios" | "leads" | "facturacion" | "integraciones" | "ajustes";

interface NewTenantInput {
  name: string;
  slug: string;
  category: string;
  city: string;
  owner: string;
  email: string;
  planId: string;
}

interface Settings {
  platformName: string;
  baseDomain: string;
  supportEmail: string;
  trialDays: number;
  currency: string;
  smtpHost: string;
  smtpPort: string;
  autoSsl: boolean;
  publicSignup: boolean;
}

interface Store {
  view: View;
  adminPage: AdminPage;
  tenantPage: TenantPage;
  activeTenantId: string;
  supportMode: boolean;
  tenants: Tenant[];
  users: User[];
  plans: Plan[];
  invoices: Invoice[];
  logs: LogEntry[];
  leads: Lead[];
  services: ServiceItem[];
  connectors: Connector[];
  settings: Settings;
  toastMsg: string | null;
  tenantFilter: TenantStatus | "todos";
  tenantQuery: string;

  activeTenant: Tenant;
  selectTenant: (id: string) => void;
  enter: (v: View, tenantId?: string, support?: boolean) => void;
  setAdminPage: (p: AdminPage) => void;
  setTenantPage: (p: TenantPage) => void;
  setTenantFilter: (f: TenantStatus | "todos") => void;
  setTenantQuery: (q: string) => void;
  toast: (m: string) => void;
  addLog: (action: string, detail: string, severity?: LogEntry["severity"], actor?: string) => void;

  createTenant: (input: NewTenantInput) => Tenant;
  setTenantStatus: (id: string, status: TenantStatus) => void;
  deleteTenant: (id: string) => void;
  updateTenant: (id: string, patch: Partial<Tenant>) => void;
  changePlan: (id: string, planId: string) => void;
  changeSlug: (id: string, slug: string) => boolean;
  requestDomain: (id: string, domain: string) => void;
  verifyDomain: (id: string) => void;
  removeDomain: (id: string) => void;
  publishSite: (id: string, published: boolean) => void;
  updateSite: (id: string, patch: Partial<Tenant["site"]>) => void;
  toggleConnector: (id: string) => void;
  addLead: (tenantId: string, name: string, contact: string, message: string) => void;
  updateLead: (id: string, status: Lead["status"]) => void;
  updatePlan: (id: string, patch: Partial<Plan>) => void;
  addService: (s: Omit<ServiceItem, "id">) => void;
  inviteUser: (name: string, email: string, role: User["role"], tenantId: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  slugTaken: (slug: string, exceptId?: string) => boolean;
}

const Ctx = createContext<Store | null>(null);

let seq = 100;
const nid = (p: string) => `${p}_${++seq}`;
const now = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>("site");
  const [adminPage, setAdminPage] = useState<AdminPage>("dashboard");
  const [tenantPage, setTenantPage] = useState<TenantPage>("inicio");
  const [activeTenantId, setActiveTenantId] = useState("t_01");
  const [supportMode, setSupportMode] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    try {
      const saved = localStorage.getItem("vixora_tenants");
      if (saved) {
        const parsed = JSON.parse(saved);
        const ids = new Set(parsed.map((t: any) => t.id));
        const extra = TENANTS.filter((t) => !ids.has(t.id));
        return [...parsed, ...extra];
      }
    } catch (err) {
      console.error("Error reading vixora_tenants from localStorage:", err);
    }
    return TENANTS;
  });

  // Try fetching remote tenants from Firestore on mount
  useEffect(() => {
    async function loadFirestoreTenants() {
      try {
        const querySnapshot = await getDocs(collection(db, "tenants"));
        if (!querySnapshot.empty) {
          const remoteList: Tenant[] = [];
          querySnapshot.forEach((docSnap) => {
            remoteList.push(docSnap.data() as Tenant);
          });
          if (remoteList.length > 0) {
            setTenants((prev) => {
              const remoteIds = new Set(remoteList.map((r) => r.id));
              const localRemaining = prev.filter((p) => !remoteIds.has(p.id));
              return [...remoteList, ...localRemaining];
            });
          }
        }
      } catch (err) {
        console.warn("Firestore tenants sync offline fallback:", err);
      }
    }
    loadFirestoreTenants();
  }, []);

  // Persist tenants array to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("vixora_tenants", JSON.stringify(tenants));
    } catch (err) {
      console.error("Error saving vixora_tenants to localStorage:", err);
    }
  }, [tenants]);

  const [users, setUsers] = useState<User[]>(USERS);
  const [plans, setPlans] = useState<Plan[]>(PLANS);
  const [invoices, setInvoices] = useState<Invoice[]>(INVOICES);
  const [logs, setLogs] = useState<LogEntry[]>(LOGS);
  const [leads, setLeads] = useState<Lead[]>(LEADS);
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [connectors, setConnectors] = useState<Connector[]>(CONNECTORS);
  const [settings, setSettings] = useState<Settings>({
    platformName: "Telar",
    baseDomain: "vixoradigital.com",
    supportEmail: "soporte@vixoradigital.com",
    trialDays: 14,
    currency: "USD",
    smtpHost: "smtp.resend.com",
    smtpPort: "587",
    autoSsl: true,
    publicSignup: true,
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [tenantFilter, setTenantFilter] = useState<TenantStatus | "todos">("todos");
  const [tenantQuery, setTenantQuery] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const addLog = useCallback(
    (action: string, detail: string, severity: LogEntry["severity"] = "info", actor = "alex@vixoradigital.com") => {
      setLogs((l) => [{ id: nid("lg"), ts: now(), actor, action, detail, severity }, ...l]);
    },
    [],
  );

  // Automatic Subdomain & Edge Resolver for production deployments (Dokploy & Cloudflare)
  useEffect(() => {
    try {
      const host = window.location.hostname.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const tenantParam = params.get("tenant") || params.get("site") || params.get("s");

      // 1. Check URL query parameters (e.g. https://vixoradigital.com/?tenant=labrasa)
      if (tenantParam) {
        const matchByParam = tenants.find((t) => t.slug === tenantParam || t.id === tenantParam);
        if (matchByParam) {
          setActiveTenantId(matchByParam.id);
          setView("preview");
          return;
        }
      }

      // 2. Skip if local IP or exact base domain without subdomain
      if (host === "localhost" || host === "127.0.0.1" || host === settings.baseDomain) return;

      // 3. Extract subdomain prefix (e.g. 'labrasa' from 'labrasa.vixoradigital.com')
      const sub = host.split(".")[0];
      const matchByHost = tenants.find((t) => {
        if (t.customDomain && t.customDomain.toLowerCase() === host) return true;
        if (t.slug.toLowerCase() === sub) return true;
        const prefix = `${t.slug}.`;
        return host.startsWith(prefix);
      });

      if (matchByHost) {
        setActiveTenantId(matchByHost.id);
        setView("preview");
      }
    } catch (err) {
      console.error("Subdomain resolver error:", err);
    }
  }, [tenants, settings.baseDomain]);

  const enter = useCallback((v: View, tenantId?: string, support = false) => {
    setView(v);
    if (tenantId) setActiveTenantId(tenantId);
    setSupportMode(support);
    setTenantPage("inicio");
    window.scrollTo({ top: 0 });
  }, []);

  const slugTaken = useCallback(
    (slug: string, exceptId?: string) => tenants.some((t) => t.slug === slug && t.id !== exceptId),
    [tenants],
  );

  const createTenant = useCallback(
    (input: NewTenantInput): Tenant => {
      const t: Tenant = {
        id: nid("t"),
        name: input.name,
        slug: input.slug,
        category: input.category,
        city: input.city || "—",
        phone: "—",
        email: input.email,
        owner: input.owner,
        planId: input.planId,
        billing: "mensual",
        status: "trial",
        createdAt: new Date().toISOString().slice(0, 10),
        renewal: "—",
        customDomain: null,
        domainStatus: "ninguno",
        visits: [0, 0, 0, 0, 2, 5, 9, 14, 21, 27, 34, 41],
        leadsCount: 0,
        usersCount: 1,
        site: makeDefaultSite({ name: input.name, category: input.category, city: input.city || "tu ciudad" }),
      };
      setTenants((ts) => [t, ...ts]);
      setUsers((us) => [
        ...us,
        { id: nid("u"), name: input.owner, email: input.email, role: "Owner", tenantId: t.id, lastAccess: "ahora", status: "activo" },
      ]);
      
      // Sync to Firestore in background
      try {
        setDoc(doc(db, "tenants", t.id), t).catch((err) => console.warn("Firestore setDoc tenant warning:", err));
      } catch (e) {
        // ignore
      }

      addLog("tenant.create", `${t.name} → ${t.slug}.${settings.baseDomain} (trial ${settings.trialDays}d)`);
      return t;
    },
    [addLog, settings],
  );

  const updateTenant = useCallback((id: string, patch: Partial<Tenant>) => {
    setTenants((ts) => {
      const updated = ts.map((t) => (t.id === id ? { ...t, ...patch } : t));
      const target = updated.find((t) => t.id === id);
      if (target) {
        try {
          setDoc(doc(db, "tenants", id), target, { merge: true }).catch(() => {});
        } catch (e) {}
      }
      return updated;
    });
  }, []);

  const setTenantStatus = useCallback(
    (id: string, status: TenantStatus) => {
      const t = tenants.find((x) => x.id === id);
      setTenants((ts) =>
        ts.map((x) =>
          x.id === id ? { ...x, status, site: { ...x.site, published: status === "suspendido" ? false : x.site.published } } : x,
        ),
      );
      addLog(
        status === "suspendido" ? "tenant.suspend" : "tenant.activate",
        `${t?.name ?? id} ${status === "suspendido" ? "suspendido — sitio despublicado" : "reactivado"}`,
        status === "suspendido" ? "crit" : "info",
      );
    },
    [tenants, addLog],
  );

  const deleteTenant = useCallback(
    (id: string) => {
      const t = tenants.find((x) => x.id === id);
      setTenants((ts) => ts.filter((x) => x.id !== id));
      addLog("tenant.delete", `${t?.name ?? id} eliminado (soft-delete, retenido 30d)`, "crit");
      toast("Tenant eliminado (soft-delete)");
    },
    [tenants, addLog, toast],
  );

  const changePlan = useCallback(
    (id: string, planId: string) => {
      const t = tenants.find((x) => x.id === id);
      const p = plans.find((x) => x.id === planId);
      updateTenant(id, { planId });
      addLog("subscription.change", `${t?.name}: plan → ${p?.name}`);
      toast(`Plan actualizado a ${p?.name}`);
    },
    [tenants, plans, updateTenant, addLog, toast],
  );

  const changeSlug = useCallback(
    (id: string, slug: string) => {
      const clean = slugify(slug);
      if (!clean || slugTaken(clean, id)) return false;
      const t = tenants.find((x) => x.id === id);
      updateTenant(id, { slug: clean });
      addLog("domain.update", `${t?.name}: subdominio → ${clean}.${settings.baseDomain}`);
      return true;
    },
    [tenants, slugTaken, updateTenant, addLog, settings],
  );

  const requestDomain = useCallback(
    (id: string, domain: string) => {
      const t = tenants.find((x) => x.id === id);
      updateTenant(id, { customDomain: domain, domainStatus: "pendiente" });
      addLog("domain.request", `${t?.name}: ${domain} añadido — verificación DNS pendiente`, "warn");
    },
    [tenants, updateTenant, addLog],
  );

  const verifyDomain = useCallback(
    (id: string) => {
      const t = tenants.find((x) => x.id === id);
      updateTenant(id, { domainStatus: "verificado" });
      addLog("domain.verified", `${t?.customDomain} — DNS + SSL verificados`);
    },
    [tenants, updateTenant, addLog],
  );

  const removeDomain = useCallback(
    (id: string) => {
      const t = tenants.find((x) => x.id === id);
      updateTenant(id, { customDomain: null, domainStatus: "ninguno" });
      addLog("domain.remove", `${t?.name}: dominio personalizado eliminado`, "warn");
    },
    [tenants, updateTenant, addLog],
  );

  const publishSite = useCallback(
    (id: string, published: boolean) => {
      const t = tenants.find((x) => x.id === id);
      setTenants((ts) => ts.map((x) => (x.id === id ? { ...x, site: { ...x.site, published } } : x)));
      addLog("website.publish", `${t?.slug}.${settings.baseDomain} ${published ? "publicado" : "despublicado"}`);
    },
    [tenants, addLog, settings],
  );

  const updateSite = useCallback((id: string, patch: Partial<Tenant["site"]>) => {
    setTenants((ts) => ts.map((x) => (x.id === id ? { ...x, site: { ...x.site, ...patch } } : x)));
  }, []);

  const toggleConnector = useCallback(
    (id: string) => {
      const c = connectors.find((x) => x.id === id);
      setConnectors((cs) => cs.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)));
      addLog("integration.toggle", `${c?.name} ${c?.enabled ? "desconectado" : "conectado"}`, "info", supportMode ? "tenant" : "alex@telar.app");
    },
    [connectors, addLog, supportMode],
  );

  const updateLead = useCallback(
    (id: string, status: Lead["status"]) => {
      setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));
      addLog("lead.update", `Lead ${id.toUpperCase()} → ${status}`, "info", "tenant");
    },
    [addLog],
  );

  const updatePlan = useCallback(
    (id: string, patch: Partial<Plan>) => {
      const p = plans.find((x) => x.id === id);
      setPlans((ps) => ps.map((x) => (x.id === id ? { ...x, ...patch } : x)));
      addLog("plan.update", `${p?.name}: configuración actualizada`, "warn");
    },
    [plans, addLog],
  );

  const addService = useCallback(
    (s: Omit<ServiceItem, "id">) => {
      setServices((ss) => [...ss, { ...s, id: nid("sv") }]);
      addLog("service.create", `${s.name} · $${s.price} (${s.kind})`);
      toast("Servicio añadido al catálogo");
    },
    [addLog, toast],
  );

  const inviteUser = useCallback(
    (name: string, email: string, role: User["role"], tenantId: string) => {
      setUsers((us) => [...us, { id: nid("u"), name, email, role, tenantId, lastAccess: "invitación enviada", status: "invitado" }]);
      addLog("user.invite", `${name} invitado como ${role}`, "info", email);
      toast(`Invitación enviada a ${email}`);
    },
    [addLog, toast],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((s) => ({ ...s, ...patch }));
      addLog("settings.update", "Configuración global actualizada", "warn");
    },
    [addLog],
  );

  const activeTenant = useMemo(
    () => tenants.find((t) => t.id === activeTenantId) ?? tenants[0],
    [tenants, activeTenantId],
  );

  const selectTenant = useCallback((id: string) => {
    setActiveTenantId(id);
  }, []);

  const addLead = useCallback(
    (tenantId: string, name: string, contact: string, message: string) => {
      const newLead: Lead = {
        id: nid("ld"),
        tenantId,
        name,
        email: contact,
        source: "Formulario Web Directo",
        date: now(),
        status: "nuevo",
      };
      setLeads((ls) => [newLead, ...ls]);
      setTenants((ts) =>
        ts.map((t) => (t.id === tenantId ? { ...t, leadsCount: t.leadsCount + 1 } : t)),
      );
      
      // Save lead in Firestore
      try {
        setDoc(doc(db, "leads", newLead.id), newLead).catch((err) => console.warn("Firestore addLead warning:", err));
      } catch (e) {}

      addLog("lead.created", `Nuevo lead recibido para ${name} (${contact}): "${message}"`, "info", name);
    },
    [addLog],
  );

  const value: Store = {
    view, adminPage, tenantPage, activeTenantId, supportMode,
    tenants, users, plans, invoices, logs, leads, services, connectors, settings,
    toastMsg, tenantFilter, tenantQuery, activeTenant, selectTenant, addLead,
    enter, setAdminPage, setTenantPage, setTenantFilter, setTenantQuery,
    toast, addLog, createTenant, setTenantStatus, deleteTenant, updateTenant,
    changePlan, changeSlug, requestDomain, verifyDomain, removeDomain,
    publishSite, updateSite, toggleConnector, updateLead, updatePlan, addService,
    inviteUser, updateSettings, slugTaken,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore fuera de StoreProvider");
  return s;
}
