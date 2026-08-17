import { useMemo, useState } from "react";
import { BorderBeam } from "../components/BorderBeam";
import { I } from "../components/icons";
import { Badge, Field, Modal, Stat, Toggle, inputCls } from "../components/ui";
import { money, type Plan, type ServiceItem } from "../lib/data";
import { useStore } from "../lib/store";

/* ================= DOMAINS ================= */

export function DomainsPage() {
  const { tenants, settings, verifyDomain, requestDomain, toast } = useStore();
  const [verifying, setVerifying] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ tenantId: "t_01", domain: "" });

  const rows = useMemo(
    () =>
      tenants.flatMap((t) => [
        { key: t.id + "-sub", tenant: t, domain: `${t.slug}.${settings.baseDomain}`, kind: "subdominio" as const, status: t.status === "suspendido" ? ("suspendido" as const) : ("activo" as const) },
        ...(t.customDomain
          ? [{ key: t.id + "-cus", tenant: t, domain: t.customDomain, kind: "propio" as const, status: t.domainStatus === "verificado" ? ("activo" as const) : ("pendiente" as const) }]
          : []),
      ]),
    [tenants, settings],
  );

  const doVerify = (id: string) => {
    setVerifying(id);
    window.setTimeout(() => {
      verifyDomain(id);
      setVerifying(null);
      toast("Dominio verificado · SSL emitido automáticamente");
    }, 1400);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13.5px] text-mut">
          Wildcard <span className="font-mono text-[12px] bg-card border border-line rounded px-1.5 py-0.5">*.{settings.baseDomain}</span> resuelve todos los subdominios. Los dominios propios se verifican por DNS.
        </p>
        <button onClick={() => setAdd(true)} className="inline-flex items-center gap-2 bg-moss hover:bg-leaf text-card font-bold text-[13px] rounded-md px-4 py-2.5 transition-colors">
          <I name="plus" className="w-4 h-4" /> Añadir dominio
        </button>
      </div>
      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[760px]">
          <thead><tr><th>Dominio</th><th>Tenant</th><th>Tipo</th><th>SSL</th><th>Estado</th><th className="text-right">Acción</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td className="font-mono text-[12.5px] font-semibold text-ink">{r.domain}</td>
                <td className="text-mut">{r.tenant.name}</td>
                <td><Badge tone={r.kind === "subdominio" ? "gray" : "amber"}>{r.kind}</Badge></td>
                <td>
                  <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${r.status === "activo" ? "text-moss" : "text-mut"}`}>
                    <I name="lock" className="w-3.5 h-3.5" /> {r.status === "activo" ? "activo" : "en espera"}
                  </span>
                </td>
                <td>
                  <Badge tone={r.status === "activo" ? "green" : r.status === "pendiente" ? "amber" : "red"} dot>{r.status}</Badge>
                </td>
                <td className="text-right">
                  {r.kind === "propio" && r.status === "pendiente" && (
                    <button
                      onClick={() => doVerify(r.tenant.id)}
                      disabled={verifying === r.tenant.id}
                      className="inline-flex items-center gap-1.5 text-[12px] font-bold text-moss hover:text-leaf disabled:opacity-50"
                    >
                      <I name={verifying === r.tenant.id ? "refresh" : "check"} className={`w-3.5 h-3.5 ${verifying === r.tenant.id ? "animate-spin" : ""}`} />
                      Verificar DNS
                    </button>
                  )}
                  {r.kind === "propio" && r.status === "activo" && (
                    <span className="text-[12px] font-mono text-mut">DNS OK · 200</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={add} onClose={() => setAdd(false)} title="Vincular dominio propio">
        <div className="space-y-4">
          <Field label="Tenant">
            <select value={f.tenantId} onChange={(e) => setF({ ...f, tenantId: e.target.value })} className={inputCls}>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.slug})</option>
              ))}
            </select>
          </Field>
          <Field label="Dominio (ej. midominio.com)">
            <input value={f.domain} onChange={(e) => setF({ ...f, domain: e.target.value })} placeholder="ejemplo.com" className={`${inputCls} font-mono`} />
          </Field>
          <div className="bg-pine/50 border border-line rounded p-3 text-[12px] text-mut space-y-1">
            <div className="font-semibold text-ink">Registro DNS requerido:</div>
            <div className="font-mono text-[11.5px]">CNAME @ → cname.{settings.baseDomain}</div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setAdd(false)} className="px-3.5 py-2 text-mut hover:text-ink text-sm">Cancelar</button>
            <button
              onClick={() => {
                if (!f.domain.trim()) return;
                requestDomain(f.tenantId, f.domain.trim());
                setAdd(false);
                setF({ tenantId: "t_01", domain: "" });
              }}
              className="bg-moss hover:bg-leaf text-card font-bold text-sm px-4 py-2 rounded-md transition-colors"
            >
              Guardar y verificar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ================= SUBSCRIPTIONS ================= */

export function SubsPage() {
  const { tenants, plans, changePlan } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState("pro");

  return (
    <div className="space-y-4">
      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[720px]">
          <thead><tr><th>Tenant</th><th>Plan</th><th>Facturación</th><th>Precio</th><th>Próxima renovación</th><th className="text-right">Acción</th></tr></thead>
          <tbody>
            {tenants.map((t) => {
              const p = plans.find((x) => x.id === t.planId);
              const price = t.billing === "anual" ? (p?.yearly ?? 0) : (p?.monthly ?? 0);
              return (
                <tr key={t.id}>
                  <td className="font-semibold text-ink">{t.name}</td>
                  <td><Badge tone={t.planId === "starter" ? "gray" : t.planId === "pro" ? "green" : "amber"}>{p?.name}</Badge></td>
                  <td className="text-mut capitalize">{t.billing}</td>
                  <td className="font-mono font-bold text-ink">{money(price)}/{t.billing === "anual" ? "año" : "mes"}</td>
                  <td className="font-mono text-mut">{t.renewal}</td>
                  <td className="text-right">
                    <button
                      onClick={() => { setEditing(t.id); setSelectedPlan(t.planId); }}
                      className="text-[12px] font-bold text-moss hover:text-leaf"
                    >
                      Cambiar plan
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Cambiar plan de suscripción">
        <div className="space-y-4">
          <Field label="Seleccionar nuevo plan">
            <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)} className={inputCls}>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {money(p.monthly)}/mes</option>
              ))}
            </select>
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setEditing(null)} className="px-3.5 py-2 text-mut hover:text-ink text-sm">Cancelar</button>
            <button
              onClick={() => {
                if (editing) changePlan(editing, selectedPlan);
                setEditing(null);
              }}
              className="bg-moss hover:bg-leaf text-card font-bold text-sm px-4 py-2 rounded-md"
            >
              Confirmar cambio
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ================= PAYMENTS ================= */

export function PaymentsPage() {
  const { invoices, tenants } = useStore();
  const total = invoices.filter((i) => i.status === "pagado").reduce((a, b) => a + b.amount, 0);
  const pending = invoices.filter((i) => i.status === "pendiente").reduce((a, b) => a + b.amount, 0);
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Total cobrado (YTD)" value={money(total)} delta="+18.4%" />
        <Stat label="Pendiente de cobro" value={money(pending)} delta={`${invoices.filter((i) => i.status === "pendiente").length} facturas`} />
        <Stat label="Pasarela" value="Stripe Connect" delta="100% operativo" up />
      </div>
      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[700px]">
          <thead><tr><th>ID</th><th>Tenant</th><th>Fecha</th><th>Importe</th><th>Método</th><th>Estado</th></tr></thead>
          <tbody>
            {invoices.map((i) => {
              const t = tenants.find((x) => x.id === i.tenantId);
              return (
                <tr key={i.id}>
                  <td className="font-mono text-[12px] text-mut">{i.id}</td>
                  <td className="font-semibold text-ink">{t?.name ?? i.tenantId}</td>
                  <td className="font-mono text-mut">{i.date}</td>
                  <td className="font-mono font-bold text-ink">{money(i.amount)}</td>
                  <td className="font-mono text-[12px] text-mut">{i.method}</td>
                  <td>
                    <Badge tone={i.status === "pagado" ? "green" : i.status === "pendiente" ? "amber" : "red"} dot>
                      {i.status}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= PLANS ================= */

export function PlansPage() {
  const { plans, updatePlan, toast } = useStore();
  const [editing, setEditing] = useState<Plan | null>(null);
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((p) => (
          <div key={p.id} className={`bg-card border rounded-xl p-6 flex flex-col justify-between ${p.highlight ? "border-moss shadow-lift" : "border-line"}`}>
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-ink text-xl">{p.name}</h3>
                {p.highlight && <Badge tone="green">popular</Badge>}
              </div>
              <p className="text-[12.5px] text-mut mt-1">{p.tagline}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono font-extrabold text-3xl text-ink">{money(p.monthly)}</span>
                <span className="text-mut text-sm">/mes</span>
              </div>
              <div className="text-[12px] text-mut font-mono mt-0.5">o {money(p.yearly)}/año (2 meses gratis)</div>
              <ul className="mt-5 space-y-2 text-[13px]">
                {p.features?.map((f: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-ink">
                    <I name="check" className="w-3.5 h-3.5 text-moss shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => setEditing(p)}
              className="mt-6 w-full py-2.5 rounded-md font-bold text-xs bg-foam hover:bg-moss text-tx border border-line transition-colors"
            >
              Editar plan
            </button>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Editar ${editing?.name}`}>
        {editing && (
          <div className="space-y-4">
            <Field label="Nombre"><input className={inputCls} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Tagline"><input className={inputCls} value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Precio mensual ($)">
                <input type="number" className={inputCls} value={editing.monthly} onChange={(e) => setEditing({ ...editing, monthly: +e.target.value })} />
              </Field>
              <Field label="Precio anual ($)">
                <input type="number" className={inputCls} value={editing.yearly} onChange={(e) => setEditing({ ...editing, yearly: +e.target.value })} />
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditing(null)} className="px-3.5 py-2 text-mut text-sm">Cancelar</button>
              <button
                onClick={() => {
                  updatePlan(editing.id, editing);
                  setEditing(null);
                  toast(`Plan ${editing.name} actualizado`);
                }}
                className="bg-moss hover:bg-leaf text-card font-bold text-sm px-4 py-2 rounded-md"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ================= SERVICES ================= */

export function ServicesPage() {
  const { services, addService } = useStore();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<{ name: string; desc: string; price: number; kind: ServiceItem["kind"]; demand: ServiceItem["demand"] }>({
    name: "",
    desc: "",
    price: 290,
    kind: "único",
    demand: "alta",
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-[13.5px] text-mut">Servicios profesionales adicionales que puedes vender a tus tenants como upsell.</p>
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 bg-moss hover:bg-leaf text-card font-bold text-[13px] rounded-md px-4 py-2.5 transition-colors">
          <I name="plus" className="w-4 h-4" /> Nuevo servicio
        </button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => (
          <div key={s.id} className="bg-card border border-line rounded-lg p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display font-bold text-ink text-base">{s.name}</h4>
                <Badge tone={s.kind === "recurrente" ? "green" : "gray"}>{s.kind}</Badge>
              </div>
              <p className="text-[12.5px] text-mut mt-2 leading-relaxed">{s.desc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-line flex items-center justify-between">
              <div>
                <span className="font-mono font-bold text-lg text-ink">{money(s.price)}</span>
                <span className="text-mut text-xs">{s.kind === "recurrente" ? "/mes" : " pago único"}</span>
              </div>
              <span className="text-[11.5px] font-mono text-mut flex items-center gap-1">
                <I name="activity" className="w-3.5 h-3.5" /> demanda {s.demand}
              </span>
            </div>
          </div>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Añadir servicio al catálogo">
        <div className="space-y-3.5">
          <Field label="Nombre del servicio"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="ej. Fotografía Profesional de Menú" /></Field>
          <Field label="Descripción"><textarea rows={2} className={inputCls} value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Precio ($)"><input type="number" className={inputCls} value={f.price} onChange={(e) => setF({ ...f, price: +e.target.value })} /></Field>
            <Field label="Modalidad">
              <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as any })} className={inputCls}>
                <option value="único">Pago Único</option>
                <option value="recurrente">Recurrente</option>
                <option value="add-on">Add-on</option>
              </select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setOpen(false)} className="px-3.5 py-2 text-mut text-sm">Cancelar</button>
            <button
              onClick={() => {
                if (!f.name.trim()) return;
                addService(f);
                setOpen(false);
                setF({ name: "", desc: "", price: 290, kind: "único", demand: "alta" });
              }}
              className="bg-moss hover:bg-leaf text-card font-bold text-sm px-4 py-2 rounded-md"
            >
              Guardar servicio
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ================= INTEGRATIONS ================= */

export function IntegrationsPage() {
  const { connectors, toggleConnector, toast } = useStore();
  const cats = [...new Set(connectors.map((c) => c.cat))];
  return (
    <div className="space-y-6">
      <div className="relative bg-pine rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 overflow-hidden shadow-pop">
        <BorderBeam lightColor="#8b5cf6" duration={9} />
        <div>
          <h3 className="font-display font-bold text-foam text-lg">Arquitectura de adapters</h3>
          <p className="text-[13px] text-foam/60 mt-1 max-w-xl">Cada conector implementa una interfaz común. Actívalos globalmente con feature flags; cada tenant decide luego cuáles usa.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {connectors.filter((c) => c.flag).map((c) => (
            <span key={c.id} className="font-mono text-[11px] bg-ink/50 border border-mint/20 text-mint rounded px-2.5 py-1.5">
              {c.flag} = {c.enabled ? "true" : "false"}
            </span>
          ))}
        </div>
      </div>
      {cats.map((cat) => (
        <div key={cat}>
          <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-mut mb-3">{cat}</h4>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {connectors.filter((c) => c.cat === cat).map((c) => (
              <div key={c.id} className={`bg-card border rounded-lg p-5 flex items-start justify-between gap-4 transition-colors ${c.enabled ? "border-moss/35" : "border-line"}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`w-8 h-8 rounded-md font-display font-bold text-sm flex items-center justify-center ${c.enabled ? "bg-moss text-foam" : "bg-tx/8 text-mut"}`}>
                      {c.name[0]}
                    </span>
                    <div>
                      <div className="font-semibold text-ink text-[14px]">{c.name}</div>
                      <div className={`font-mono text-[10px] uppercase tracking-wider ${c.status === "beta" ? "text-amberd" : "text-mut"}`}>{c.status}</div>
                    </div>
                  </div>
                  <p className="text-[12px] text-mut mt-2.5 leading-relaxed">{c.desc}</p>
                </div>
                <Toggle
                  on={c.enabled}
                  label={`toggle ${c.name}`}
                  onChange={() => { toggleConnector(c.id); toast(`${c.name} ${c.enabled ? "desactivado" : "activado"} para todos los tenants`); }}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ================= AI ================= */

export function AIPage() {
  const { toast, addLog } = useStore();
  const [provider, setProvider] = useState("google");
  const [temp, setTemp] = useState(0.7);
  const providers = [
    { id: "google", name: "Google · Gemini SDK", status: "activo", usage: 75, model: "gemini-3.5-flash / pro / image" },
    { id: "openai", name: "OpenAI · GPT-4o", status: "standby", usage: 20, model: "gpt-4o" },
    { id: "anthropic", name: "Anthropic · Claude", status: "standby", usage: 5, model: "claude-sonnet" },
  ];
  return (
    <div className="space-y-5">
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        <div className="bg-card border border-line rounded-lg p-6">
          <h3 className="font-display font-bold text-ink text-lg">Providers de IA (Multi-Model Hub)</h3>
          <p className="text-[12.5px] text-mut mt-0.5 mb-5">Integración nativa con Google GenAI SDK (@google/genai) para generación de contenidos, Grounding con Google Search y Maps, y creación visual.</p>
          <div className="space-y-3">
            {providers.map((p) => (
              <div key={p.id} className={`border rounded-lg p-4 ${provider === p.id ? "border-moss bg-foam/30" : "border-line"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${p.status === "activo" ? "bg-moss anim-pulse-dot" : "bg-tx/25"}`} />
                    <div>
                      <div className="font-semibold text-ink text-[14px]">{p.name}</div>
                      <div className="font-mono text-[11px] text-mut">{p.model}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => { setProvider(p.id); addLog("ai.provider", `Provider por defecto → ${p.name}`); toast(`Provider por defecto: ${p.name}`); }}
                    className={`text-[12px] font-bold px-3 py-1.5 rounded-md transition-colors ${provider === p.id ? "bg-moss text-foam" : "text-moss hover:bg-foam"}`}
                  >
                    {provider === p.id ? "por defecto" : "usar"}
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-tx/6 rounded-full overflow-hidden">
                    <div className="h-full bg-moss rounded-full" style={{ width: `${p.usage}%` }} />
                  </div>
                  <span className="font-mono text-[11px] text-mut">{p.usage}% del tráfico</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-card border border-line rounded-lg p-6">
            <h3 className="font-display font-bold text-ink text-lg">Parámetros</h3>
            <div className="mt-4">
              <div className="flex justify-between text-[12.5px] mb-1.5">
                <span className="text-mut">Temperatura</span>
                <span className="font-mono font-bold text-ink">{temp.toFixed(1)}</span>
              </div>
              <input type="range" min={0} max={1} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} className="w-full" />
            </div>
            <Field label="Presupuesto mensual de tokens">
              <input className={`${inputCls} font-mono`} defaultValue="5,000,000" />
            </Field>
            <button onClick={() => toast("Configuración de IA guardada")} className="mt-4 w-full bg-moss hover:bg-leaf text-white font-bold text-sm rounded-md px-4 py-2.5 transition-colors">
              Guardar
            </button>
          </div>
          <div className="bg-pine rounded-lg p-6">
            <h3 className="font-display font-bold text-foam text-lg">Casos de uso activos</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Generador de sitios", "Google Maps Grounding", "Google Search Grounding", "Gemini Chatbot Copilot", "Generador y Editor de Imágenes", "Análisis de leads"].map((c) => (
                <span key={c} className="font-mono text-[11px] bg-ink/50 border border-mint/20 text-mint rounded px-2.5 py-1.5">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= LOGS ================= */

export function LogsPage() {
  const { logs, addLog, toast } = useStore();
  const [filter, setFilter] = useState<string>("todos");
  const [query, setQuery] = useState("");

  const filtered = logs.filter((l) => {
    if (filter !== "todos" && l.severity !== filter) return false;
    if (query && !l.detail.toLowerCase().includes(query.toLowerCase()) && !l.action.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {["todos", "info", "warn", "crit"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize transition-colors ${
                filter === s ? "bg-moss text-white" : "bg-card text-mut hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar en logs..."
          className={`${inputCls} max-w-xs text-xs`}
        />
      </div>

      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[700px]">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Severidad</th>
              <th>Acción</th>
              <th>Actor</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="font-mono text-xs text-mut whitespace-nowrap">{l.ts}</td>
                <td>
                  <Badge tone={l.severity === "info" ? "gray" : l.severity === "warn" ? "amber" : "red"} dot>
                    {l.severity}
                  </Badge>
                </td>
                <td className="font-mono text-xs font-bold text-ink">{l.action}</td>
                <td className="text-xs text-mut">{l.actor}</td>
                <td className="text-xs text-ink max-w-md truncate">{l.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= SETTINGS ================= */

export function SettingsPage() {
  const { settings, updateSettings, toast } = useStore();
  const [f, setF] = useState(settings);
  return (
    <div className="grid lg:grid-cols-2 gap-5 items-start">
      <div className="space-y-5">
        <div className="bg-card border border-line rounded-lg p-6">
          <h3 className="font-display font-bold text-ink text-lg">Plataforma</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Nombre"><input className={inputCls} value={f.platformName} onChange={(e) => setF({ ...f, platformName: e.target.value })} /></Field>
            <Field label="Dominio base"><input className={`${inputCls} font-mono`} value={f.baseDomain} onChange={(e) => setF({ ...f, baseDomain: e.target.value })} /></Field>
          </div>
          <div className="mt-3">
            <Field label="Email de soporte"><input className={inputCls} value={f.supportEmail} onChange={(e) => setF({ ...f, supportEmail: e.target.value })} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-3">
            <Field label="Días de trial"><input type="number" className={inputCls} value={f.trialDays} onChange={(e) => setF({ ...f, trialDays: +e.target.value })} /></Field>
            <Field label="Moneda"><input className={inputCls} value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })} /></Field>
          </div>
        </div>
      </div>
      <div className="space-y-5">
        <div className="bg-card border border-line rounded-lg p-6">
          <h3 className="font-display font-bold text-ink text-lg">SMTP & Emails</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Host SMTP"><input className={inputCls} value={f.smtpHost} onChange={(e) => setF({ ...f, smtpHost: e.target.value })} /></Field>
            <Field label="Puerto"><input className={inputCls} value={f.smtpPort} onChange={(e) => setF({ ...f, smtpPort: e.target.value })} /></Field>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div>
              <div className="font-semibold text-ink text-sm">Emisión automática SSL</div>
              <div className="text-xs text-mut">Let's Encrypt para subdominios</div>
            </div>
            <Toggle on={f.autoSsl} label="SSL" onChange={() => setF({ ...f, autoSsl: !f.autoSsl })} />
          </div>
          <button
            onClick={() => {
              updateSettings(f);
              toast("Configuración global guardada");
            }}
            className="mt-6 w-full bg-moss hover:bg-leaf text-white font-bold text-sm rounded-md px-4 py-2.5 transition-colors"
          >
            Guardar Configuración
          </button>
        </div>
      </div>
    </div>
  );
}
