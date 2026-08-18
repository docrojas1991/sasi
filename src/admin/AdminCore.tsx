import { useMemo, useState } from "react";
import { BorderBeam } from "../components/BorderBeam";
import { I } from "../components/icons";
import { AreaChart, Avatar, Badge, Donut, Field, Modal, Spark, Stat, inputCls } from "../components/ui";
import { MONTHS, MRR_SERIES, TEMPLATES, money, slugify, type Tenant } from "../lib/data";
import { useStore } from "../lib/store";

/* ================= DASHBOARD ================= */

export function AdminDashboard() {
  const { tenants, plans, invoices, logs, setAdminPage, settings } = useStore();
  const active = tenants.filter((t) => t.status === "activo").length;
  const trials = tenants.filter((t) => t.status === "trial").length;
  const suspended = tenants.filter((t) => t.status === "suspendido").length;
  const mrr = tenants
    .filter((t) => t.status !== "suspendido")
    .reduce((a, t) => a + (plans.find((p) => p.id === t.planId)?.monthly ?? 0), 0);
  const collected = invoices.filter((i) => i.status === "pagado").reduce((a, i) => a + i.amount, 0);
  const failed = invoices.filter((i) => i.status === "fallido").length;

  const byPlan = plans.map((p, i) => ({
    value: tenants.filter((t) => t.planId === p.id).length,
    color: ["#8b5cf6", "#e8a33d", "#0e7490"][i] ?? "#5c6b61",
  }));

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="MRR" value={money(mrr)} delta="+8.6%" />
        <Stat label="ARR proyectado" value={money(mrr * 12)} delta="+8.6%" />
        <Stat label="Tenants" value={String(tenants.length)} delta={`+${trials} trial`}>
          <div className="flex gap-1.5 mt-3">
            <Badge tone="green" dot>{active} activos</Badge>
            <Badge tone="amber" dot>{trials} trial</Badge>
            {suspended > 0 && <Badge tone="red" dot>{suspended}</Badge>}
          </div>
        </Stat>
        <Stat label="Cobrado" value={money(collected)} delta={`${failed} fallido`} up={failed === 0}>
          <div className="mt-3 font-mono text-[11px] text-mut">churn 30d: <span className="text-moss font-bold">1.9%</span></div>
        </Stat>
      </div>

      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
        <div className="relative bg-card border border-line rounded-xl p-6 shadow-pop overflow-hidden">
          <BorderBeam lightColor="#8b5cf6" duration={10} />
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-[#e7e0ed] text-lg">Crecimiento de MRR</h3>
              <p className="text-[12.5px] text-[#cbc3d7] mt-0.5">Últimos 12 meses · suscripciones + add-ons</p>
            </div>
            <Badge tone="green" dot>tendencia sana</Badge>
          </div>
          <div className="mt-4">
            <AreaChart data={MRR_SERIES} labels={MONTHS} format={(n) => money(n)} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-line rounded-lg p-6">
            <h3 className="font-display font-bold text-ink text-lg">Mix de planes</h3>
            <div className="mt-4">
              <Donut
                segments={byPlan}
                label={`${tenants.length}`}
                sub="tenants por plan"
              />
            </div>
            <div className="mt-4 space-y-1.5">
              {plans.map((p, i) => (
                <div key={p.id} className="flex items-center gap-2.5 text-[12.5px]">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ["#1e6b4e", "#e8a33d", "#0e7490"][i] }} />
                  <span className="text-mut flex-1">{p.name}</span>
                  <span className="font-mono font-bold text-ink">{tenants.filter((t) => t.planId === p.id).length}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-line rounded-lg p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-ink text-lg">Salud</h3>
              <span className="font-mono text-[11px] text-mut">feb 2026</span>
            </div>
            {[
              ["Uptime", "99.98%", 99],
              ["SSL automáticos", "100%", 100],
              ["Pagos fallidos", `${failed} · reintento auto`, failed === 0 ? 100 : 70],
            ].map(([k, v, w]) => (
              <div key={k as string} className="mt-3">
                <div className="flex justify-between text-[12px] mb-1">
                  <span className="text-mut">{k}</span>
                  <span className="font-mono font-bold text-ink">{v}</span>
                </div>
                <div className="h-1.5 bg-tx/6 rounded-full overflow-hidden">
                  <div className="h-full bg-moss rounded-full" style={{ width: `${w}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4">
        <div className="bg-card border border-line rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h3 className="font-display font-bold text-ink text-lg">Tenants recientes</h3>
            <button onClick={() => setAdminPage("tenants")} className="text-[12.5px] font-bold text-moss hover:underline underline-offset-4">
              Ver todos →
            </button>
          </div>
          <table className="tbl w-full">
            <thead><tr><th>Negocio</th><th>Plan</th><th>MRR</th><th>Estado</th></tr></thead>
            <tbody>
              {tenants.slice(0, 5).map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={t.name} size={28} />
                      <div>
                        <div className="font-semibold text-[#e7e0ed]">{t.name}</div>
                        <div className="font-mono text-[10.5px] text-moss">{t.slug}.{settings.baseDomain}</div>
                      </div>
                    </div>
                  </td>
                  <td><Badge tone={t.planId === "premium" ? "amber" : t.planId === "pro" ? "green" : "gray"}>{t.planId}</Badge></td>
                  <td className="font-mono font-semibold">{money(plans.find((p) => p.id === t.planId)?.monthly ?? 0)}</td>
                  <td><Badge tone={t.status === "activo" ? "green" : t.status === "trial" ? "amber" : "red"} dot>{t.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-card border border-line rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h3 className="font-display font-bold text-ink text-lg">Actividad reciente</h3>
            <button onClick={() => setAdminPage("logs")} className="text-[12.5px] font-bold text-moss hover:underline underline-offset-4">
              Audit log →
            </button>
          </div>
          <div className="px-6 pb-5 space-y-4">
            {logs.slice(0, 6).map((l) => (
              <div key={l.id} className="flex gap-3">
                <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${l.severity === "crit" ? "bg-clay" : l.severity === "warn" ? "bg-amber" : "bg-moss"}`} />
                <div className="min-w-0">
                  <div className="font-mono text-[11px] text-moss">{l.action}</div>
                  <div className="text-[12.5px] text-ink truncate">{l.detail}</div>
                  <div className="font-mono text-[10.5px] text-mut mt-0.5">{l.ts} · {l.actor}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= TENANTS ================= */

const CATEGORIES = ["Restaurante", "Barbería", "Limpieza", "Dental", "Inmobiliaria", "Fitness", "Construcción", "Belleza", "Legal", "Otro"];

export function CreateTenantModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createTenant, slugTaken, settings, toast, plans } = useStore();
  const [f, setF] = useState({ name: "", owner: "", email: "", category: "Restaurante", city: "", planId: "pro" });
  const slug = slugify(f.name) || "mi-negocio";
  const free = !slugTaken(slug);
  const valid = f.name.trim().length > 1 && f.owner.trim().length > 1 && /\S+@\S+\.\S+/.test(f.email) && free;

  const submit = () => {
    if (!valid) return;
    const t = createTenant({ ...f, slug });
    toast(`Tenant creado: ${t.slug}.${settings.baseDomain}`);
    setF({ name: "", owner: "", email: "", category: "Restaurante", city: "", planId: "pro" });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear tenant manualmente" wide>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Nombre del negocio">
          <input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="La Brasa Restaurante" />
        </Field>
        <Field label="Categoría">
          <select className={inputCls} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Dueño / contacto">
          <input className={inputCls} value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })} placeholder="Mariana López" />
        </Field>
        <Field label="Email">
          <input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="mariana@negocio.com" />
        </Field>
        <Field label="Ciudad">
          <input className={inputCls} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Austin, TX" />
        </Field>
        <Field label="Plan inicial">
          <select className={inputCls} value={f.planId} onChange={(e) => setF({ ...f, planId: e.target.value })}>
            {plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {money(p.monthly)}/mes</option>)}
          </select>
        </Field>
      </div>
      <div className="mt-4 bg-paper border border-line rounded-md px-4 py-3 flex items-center justify-between">
        <span className="font-mono text-[12px] text-mut">subdominio:</span>
        <span className={`font-mono text-[12.5px] font-bold flex items-center gap-2 ${free ? "text-moss" : "text-clay"}`}>
          <I name={free ? "check" : "x"} className="w-3.5 h-3.5" /> {slug}.{settings.baseDomain}
        </span>
      </div>
      <div className="flex justify-end gap-3 mt-6">
        <button onClick={onClose} className="px-4 py-2.5 rounded-md border border-line text-sm font-semibold text-mut hover:text-ink transition-colors">Cancelar</button>
        <button disabled={!valid} onClick={submit} className="inline-flex items-center gap-2 bg-moss hover:bg-leaf disabled:opacity-40 text-card font-bold text-sm rounded-md px-5 py-2.5 transition-colors">
          <I name="plus" className="w-4 h-4" /> Crear tenant
        </button>
      </div>
    </Modal>
  );
}

export function TenantsPage() {
  const {
    tenants, plans, settings, enter, setTenantStatus, deleteTenant,
    tenantFilter, setTenantFilter, tenantQuery, setTenantQuery, toast,
  } = useStore();
  const [create, setCreate] = useState(false);
  const [selected, setSelected] = useState<Tenant | null>(null);
  const [confirmDel, setConfirmDel] = useState<Tenant | null>(null);

  const list = useMemo(() => {
    const q = tenantQuery.trim().toLowerCase();
    return tenants.filter(
      (t) =>
        (tenantFilter === "todos" || t.status === tenantFilter) &&
        (!q || t.name.toLowerCase().includes(q) || t.slug.includes(q) || t.owner.toLowerCase().includes(q)),
    );
  }, [tenants, tenantFilter, tenantQuery]);

  const tabs: { id: typeof tenantFilter; label: string; n: number }[] = [
    { id: "todos", label: "Todos", n: tenants.length },
    { id: "activo", label: "Activos", n: tenants.filter((t) => t.status === "activo").length },
    { id: "trial", label: "Trial", n: tenants.filter((t) => t.status === "trial").length },
    { id: "suspendido", label: "Suspendidos", n: tenants.filter((t) => t.status === "suspendido").length },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-1.5 bg-card border border-line rounded-lg p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTenantFilter(t.id)}
              className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-bold transition-colors ${
                tenantFilter === t.id ? "bg-ink text-mint" : "text-mut hover:text-ink"
              }`}
            >
              {t.label} <span className="font-mono font-normal opacity-60">{t.n}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <I name="search" className="w-4 h-4 text-mut absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={tenantQuery}
              onChange={(e) => setTenantQuery(e.target.value)}
              placeholder="Buscar negocio, slug, dueño…"
              className={`${inputCls} pl-9 w-64`}
            />
          </div>
          <button onClick={() => setCreate(true)} className="inline-flex items-center gap-2 bg-moss hover:bg-leaf text-card font-bold text-[13px] rounded-md px-4 py-2.5 transition-colors">
            <I name="plus" className="w-4 h-4" /> Crear tenant
          </button>
        </div>
      </div>

      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[860px]">
          <thead>
            <tr><th>Negocio</th><th>Categoría</th><th>Plan</th><th>MRR</th><th>Sitio</th><th>Estado</th><th className="text-right">Acciones</th></tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.id}>
                <td>
                  <button onClick={() => setSelected(t)} className="flex items-center gap-3 text-left group">
                    <Avatar name={t.name} size={34} />
                    <div>
                      <div className="font-semibold text-ink group-hover:text-moss transition-colors">{t.name}</div>
                      <div className="font-mono text-[10.5px] text-mut">{t.slug}.{settings.baseDomain}</div>
                    </div>
                  </button>
                </td>
                <td className="text-mut">{t.category}</td>
                <td><Badge tone={t.planId === "premium" ? "amber" : t.planId === "pro" ? "green" : "gray"}>{t.planId}</Badge></td>
                <td className="font-mono font-semibold">{money(plans.find((p) => p.id === t.planId)?.monthly ?? 0)}</td>
                <td>
                  <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${t.site.published ? "text-moss" : "text-mut"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${t.site.published ? "bg-moss anim-pulse-dot" : "bg-tx/25"}`} />
                    {t.site.published ? "online" : "off"}
                  </span>
                </td>
                <td><Badge tone={t.status === "activo" ? "green" : t.status === "trial" ? "amber" : "red"} dot>{t.status}</Badge></td>
                <td>
                  <div className="flex items-center justify-end gap-1">
                    <IconBtn title="Ver detalle" icon="eye" onClick={() => setSelected(t)} />
                    <IconBtn
                      title={t.status === "suspendido" ? "Reactivar" : "Suspender"}
                      icon={t.status === "suspendido" ? "play" : "pause"}
                      onClick={() => {
                        const next = t.status === "suspendido" ? "activo" : "suspendido";
                        setTenantStatus(t.id, next);
                        toast(next === "suspendido" ? `${t.name} suspendido — sitio despublicado` : `${t.name} reactivado`);
                      }}
                    />
                    <IconBtn title="Impersonar (modo soporte)" icon="users" accent onClick={() => enter("tenant", t.id, true)} />
                    <IconBtn title="Eliminar" icon="trash" danger onClick={() => setConfirmDel(t)} />
                  </div>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={7} className="text-center py-12 text-mut">Sin resultados para este filtro.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <CreateTenantModal open={create} onClose={() => setCreate(false)} />

      {/* drawer detalle */}
      {selected && (
        <div className="fixed inset-0 z-[80]">
          <div className="absolute inset-0 bg-ink/45 anim-fade-in" onClick={() => setSelected(null)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-card border-l border-line shadow-pop overflow-y-auto anim-fade-up" style={{ animationDuration: "0.3s" }}>
            <div className="bg-pine p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <Avatar name={selected.name} size={46} />
                  <div>
                    <h3 className="font-display font-bold text-foam text-xl leading-tight">{selected.name}</h3>
                    <div className="font-mono text-[11.5px] text-mint mt-1">{selected.slug}.{settings.baseDomain}</div>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-md text-foam/60 hover:text-foam hover:bg-foam/10"><I name="x" /></button>
              </div>
              <div className="flex gap-2 mt-4">
                <Badge tone={selected.status === "activo" ? "dark" : selected.status === "trial" ? "amber" : "red"} dot>{selected.status}</Badge>
                <Badge tone="dark">{selected.planId}</Badge>
                {selected.customDomain && <Badge tone="dark">{selected.customDomain}</Badge>}
              </div>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Dueño", selected.owner],
                  ["Email", selected.email],
                  ["Teléfono", selected.phone],
                  ["Ciudad", selected.city],
                  ["Alta", selected.createdAt],
                  ["Renovación", selected.renewal],
                  ["Usuarios", String(selected.usersCount)],
                  ["Leads 30d", String(selected.leadsCount)],
                ].map(([k, v]) => (
                  <div key={k} className="bg-paper border border-line rounded-md px-3.5 py-2.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-mut">{k}</div>
                    <div className="text-[13px] font-semibold text-ink mt-0.5 truncate">{v}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-wider text-mut mb-2">Visitas · 12 semanas</div>
                <Spark data={selected.visits} w={330} h={56} />
              </div>
              <div className="flex flex-col gap-2.5">
                <button onClick={() => { enter("tenant", selected.id, true); }} className="inline-flex items-center justify-center gap-2 bg-ink hover:bg-pine text-mint font-bold text-[13.5px] rounded-md px-4 py-3 transition-colors">
                  <I name="users" className="w-4 h-4" /> Entrar como soporte (impersonation)
                </button>
                <button
                  onClick={() => { setTenantStatus(selected.id, selected.status === "suspendido" ? "activo" : "suspendido"); }}
                  className={`inline-flex items-center justify-center gap-2 font-bold text-[13.5px] rounded-md px-4 py-3 border transition-colors ${
                    selected.status === "suspendido"
                      ? "border-moss/40 text-moss hover:bg-foam/50"
                      : "border-amber/50 text-amberd hover:bg-amber/10"
                  }`}
                >
                  <I name={selected.status === "suspendido" ? "play" : "pause"} className="w-4 h-4" />
                  {selected.status === "suspendido" ? "Reactivar tenant" : "Suspender tenant"}
                </button>
              </div>
              <p className="text-[11.5px] text-mut leading-relaxed border-t border-line pt-4">
                La impersonation queda registrada en el audit log con tu identidad y expira en 30 minutos. El cliente recibe un aviso por email.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* confirm delete */}
      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="¿Eliminar tenant?">
        {confirmDel && (
          <>
            <p className="text-[14px] text-mut leading-relaxed">
              Vas a eliminar <strong className="text-ink">{confirmDel.name}</strong> ({confirmDel.slug}.{settings.baseDomain}).
              Se aplica soft-delete: los datos se retienen 30 días antes del borrado definitivo, por si hay pagos en disputa.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setConfirmDel(null)} className="px-4 py-2.5 rounded-md border border-line text-sm font-semibold text-mut hover:text-ink transition-colors">Cancelar</button>
              <button
                onClick={() => { deleteTenant(confirmDel.id); setConfirmDel(null); }}
                className="bg-clay hover:bg-clay/85 text-card font-bold text-sm rounded-md px-5 py-2.5 transition-colors"
              >
                Sí, eliminar
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function IconBtn({
  title, icon, onClick, danger = false, accent = false,
}: { title: string; icon: "eye" | "play" | "pause" | "users" | "trash"; onClick: () => void; danger?: boolean; accent?: boolean }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`p-2 rounded-md transition-colors ${
        danger ? "text-mut hover:text-clay hover:bg-clay/10"
        : accent ? "text-mut hover:text-moss hover:bg-foam"
        : "text-mut hover:text-ink hover:bg-tx/6"
      }`}
    >
      <I name={icon} className="w-4 h-4" />
    </button>
  );
}

/* ================= USERS ================= */

export function UsersPage() {
  const { users, tenants, inviteUser } = useStore();
  const [invite, setInvite] = useState(false);
  const [f, setF] = useState({ name: "", email: "", role: "Recepción" as const, tenantId: "t_01" });
  const roleTone = (r: string) => (r === "Super Admin" ? "amber" : r === "Owner" ? "green" : "gray") as "amber" | "green" | "gray";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13.5px] text-mut">
          RBAC: cada usuario existe <em>dentro</em> de un tenant. Los permisos se derivan del rol — nunca del frontend.
        </p>
        <button onClick={() => setInvite(true)} className="inline-flex items-center gap-2 bg-moss hover:bg-leaf text-card font-bold text-[13px] rounded-md px-4 py-2.5 transition-colors shrink-0">
          <I name="plus" className="w-4 h-4" /> Invitar usuario
        </button>
      </div>
      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[720px]">
          <thead><tr><th>Usuario</th><th>Rol</th><th>Tenant</th><th>Último acceso</th><th>Estado</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} size={32} />
                    <div>
                      <div className="font-semibold text-ink">{u.name}</div>
                      <div className="font-mono text-[10.5px] text-mut">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td><Badge tone={roleTone(u.role)}>{u.role}</Badge></td>
                <td className="font-mono text-[12px] text-mut">{u.tenantId ? tenants.find((t) => t.id === u.tenantId)?.slug ?? "—" : "plataforma"}</td>
                <td className="text-mut">{u.lastAccess}</td>
                <td><Badge tone={u.status === "activo" ? "green" : "amber"} dot>{u.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={invite} onClose={() => setInvite(false)} title="Invitar usuario">
        <div className="space-y-4">
          <Field label="Nombre"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Sofía Reyes" /></Field>
          <Field label="Email"><input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="sofia@negocio.com" /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Rol">
              <select className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as typeof f.role })}>
                {["Admin", "Editor", "Recepción", "Marketing", "Contabilidad"].map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Tenant">
              <select className={inputCls} value={f.tenantId} onChange={(e) => setF({ ...f, tenantId: e.target.value })}>
                {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Field>
          </div>
          <button
            disabled={f.name.trim().length < 2 || !/\S+@\S+\.\S+/.test(f.email)}
            onClick={() => { inviteUser(f.name.trim(), f.email.trim(), f.role, f.tenantId); setInvite(false); setF({ name: "", email: "", role: "Recepción", tenantId: "t_01" }); }}
            className="w-full bg-ink hover:bg-pine disabled:opacity-40 text-mint font-bold text-sm rounded-md px-4 py-3 transition-colors"
          >
            Enviar invitación
          </button>
        </div>
      </Modal>
    </div>
  );
}

/* ================= WEBSITES ================= */

export function WebsitesPage() {
  const { tenants, settings, enter, updateSite, toast } = useStore();
  const published = tenants.filter((t) => t.site.published).length;

  const quickAddSection = (tenantId: string, type: "horarios" | "galeria" | "testimonios") => {
    const t = tenants.find((item) => item.id === tenantId);
    if (!t) return;
    const page = t.site.pages[0];
    if (!page) return;

    let newSec: any = {
      id: `sec-${Date.now()}`,
      type,
      heading: type === "horarios" ? "Horarios de Atención" : type === "galeria" ? "Galería de Fotos & Instalaciones" : "Opiniones de Clientes",
      text: type === "horarios" ? "Disponibilidad de atención presencial y citas previas." : "Imágenes reales de nuestros espacios y trabajos.",
      cta: "Contactar",
    };

    if (type === "horarios") {
      newSec.schedule = [
        { day: "Lunes", open: "09:00", close: "19:00", closed: false },
        { day: "Martes", open: "09:00", close: "19:00", closed: false },
        { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
        { day: "Jueves", open: "09:00", close: "19:00", closed: false },
        { day: "Viernes", open: "09:00", close: "20:00", closed: false },
        { day: "Sábado", open: "10:00", close: "15:00", closed: false },
        { day: "Domingo", open: "10:00", close: "14:00", closed: true },
      ];
    } else if (type === "galeria") {
      newSec.images = [
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
      ];
      newSec.imageDisplayMode = "carousel";
    }

    const pages = t.site.pages.map((p, idx) => (idx === 0 ? { ...p, sections: [...p.sections, newSec] } : p));
    updateSite(tenantId, { pages });
    toast(`¡Sección de ${type} añadida al sitio de ${t.name}!`);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-[13.5px] text-mut">
          <strong className="text-ink">{published}</strong> de <strong className="text-ink">{tenants.length}</strong> sitios publicados · todos con SSL, horarios flexibles y galerías activas.
        </p>
        <button onClick={() => toast("Super Admin puede entrar a cualquier tenant para personalizar secciones e imágenes")} className="text-[12.5px] font-bold text-moss hover:underline underline-offset-4">
          Control Total: Secciones · Horarios · Carruseles
        </button>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {tenants.map((t) => {
          const tpl = TEMPLATES.find((x) => x.name === t.site.template) ?? TEMPLATES.find((x) => x.cat === t.category) ?? TEMPLATES[0];
          return (
            <div key={t.id} className="group bg-card border border-line rounded-lg overflow-hidden hover:shadow-pop hover:-translate-y-1 transition-all duration-300">
              <div className="relative overflow-hidden">
                <img src={tpl.img} alt={t.name} loading="lazy" className="w-full aspect-[16/9] object-cover object-top group-hover:scale-[1.03] transition-transform duration-500" />
                <span className={`absolute top-3 left-3 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold px-2.5 py-1 rounded ${t.site.published ? "bg-moss text-foam" : "bg-ink/80 text-amber"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${t.site.published ? "bg-mint anim-pulse-dot" : "bg-amber"}`} />
                  {t.site.published ? "PUBLICADO" : "BORRADOR"}
                </span>
                <span className="absolute bottom-2 right-2 bg-ink/80 text-white font-mono text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">
                  {t.site.pages[0]?.sections?.length || 1} secciones
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-ink truncate">{t.name}</h3>
                    <div className="font-mono text-[11px] text-mut truncate">{t.slug}.{settings.baseDomain}</div>
                  </div>
                  <Spark data={t.visits.slice(-8)} w={70} h={26} />
                </div>

                {/* Quick Add Section shortcuts from Super Admin */}
                <div className="mt-3 pt-3 border-t border-line/60 flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono text-[10px] text-mut">+ Sección:</span>
                  <button
                    onClick={() => quickAddSection(t.id, "horarios")}
                    className="text-[10px] font-semibold bg-tx/5 hover:bg-foam hover:text-moss text-mut px-2 py-0.5 rounded border border-line transition-colors"
                  >
                    ⏰ Horarios
                  </button>
                  <button
                    onClick={() => quickAddSection(t.id, "galeria")}
                    className="text-[10px] font-semibold bg-tx/5 hover:bg-foam hover:text-moss text-mut px-2 py-0.5 rounded border border-line transition-colors"
                  >
                    🖼️ Carrusel
                  </button>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <Badge tone="gray">{t.site.template}</Badge>
                  <button onClick={() => enter("tenant", t.id, true)} className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-moss hover:gap-2.5 transition-all">
                    Gestionar Sitio <I name="arrow" className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= ANALYTICS ================= */

export function AnalyticsPage() {
  const { tenants } = useStore();
  const total = tenants.reduce((a, t) => a + t.visits[t.visits.length - 1] * 30, 0);
  const top = [...tenants].sort((a, b) => b.visits[b.visits.length - 1] - a.visits[a.visits.length - 1]).slice(0, 6);
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Visitas plataforma · 30d" value={total.toLocaleString("en-US")} delta="+11.2%" />
        <Stat label="Leads · 30d" value={String(tenants.reduce((a, t) => a + t.leadsCount, 0))} delta="+6.4%" />
        <Stat label="Conversión media" value="3.1%" delta="+0.3pt" />
      </div>
      <div className="bg-card border border-line rounded-lg p-6">
        <h3 className="font-display font-bold text-ink text-lg">Top tenants por tráfico</h3>
        <p className="text-[12.5px] text-mut mb-5">Visitas de la última semana</p>
        <div className="max-w-2xl">
          {(() => {
            const max = Math.max(...top.map((t) => t.visits[t.visits.length - 1]), 1);
            return (
              <div className="space-y-3">
                {top.map((t) => (
                  <div key={t.id} className="flex items-center gap-3">
                    <div className="w-32 shrink-0 text-[12.5px] font-semibold text-ink truncate text-right">{t.name}</div>
                    <div className="flex-1 h-6 bg-tx/5 rounded-sm overflow-hidden">
                      <div className="h-full rounded-sm transition-all duration-700" style={{ width: `${(t.visits[t.visits.length - 1] / max) * 100}%`, background: t.site.themeColor }} />
                    </div>
                    <div className="w-16 shrink-0 font-mono text-[11.5px] text-ink tabular-nums">{t.visits[t.visits.length - 1].toLocaleString("en-US")}</div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
      <div className="bg-card border border-line rounded-lg p-6">
        <h3 className="font-display font-bold text-ink text-lg mb-5">Fuentes de tráfico (agregado)</h3>
        <div className="grid sm:grid-cols-4 gap-4">
          {[
            ["Orgánico / SEO", 46, "bg-moss"],
            ["Google Business", 27, "bg-amber"],
            ["Directo", 17, "bg-pine2"],
            ["Social / Ads", 10, "bg-clay/80"],
          ].map(([k, v, c]) => (
            <div key={k as string}>
              <div className="flex justify-between text-[12.5px] mb-1.5">
                <span className="font-semibold text-ink">{k}</span>
                <span className="font-mono text-mut">{v}%</span>
              </div>
              <div className="h-2 bg-tx/6 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${c}`} style={{ width: `${v}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
