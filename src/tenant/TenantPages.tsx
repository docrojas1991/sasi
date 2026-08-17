import { useState } from "react";
import { I } from "../components/icons";
import { Badge, Field, Modal, Spark, Stat, Toggle, inputCls } from "../components/ui";
import { money, slugify } from "../lib/data";
import { useStore } from "../lib/store";

/* ================= INICIO ================= */

export function TenantInicio() {
  const { activeTenant: t, plans, invoices, leads, publishSite, toast, settings, setTenantPage } = useStore();
  const plan = plans.find((p) => p.id === t.planId);
  const myLeads = leads.filter((l) => l.tenantId === t.id);
  const myInvoices = invoices.filter((i) => i.tenantId === t.id);
  const next = myInvoices.find((i) => i.status === "pendiente");

  return (
    <div className="space-y-5">
      {/* estado del sitio */}
      <div className="bg-pine rounded-xl p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute inset-0 grid-tex-dark pointer-events-none" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-mint/70">Tu sitio</div>
            <div className="flex items-center gap-3 mt-2">
              <span className={`inline-flex items-center gap-2 font-mono text-[13.5px] font-bold ${t.site.published ? "text-mint" : "text-amber"}`}>
                <span className={`w-2 h-2 rounded-full ${t.site.published ? "bg-mint anim-pulse-dot" : "bg-amber"}`} />
                {t.site.published ? "PUBLICADO" : "BORRADOR"}
              </span>
              <span className="font-mono text-[12.5px] text-foam/60">
                {t.customDomain && t.domainStatus === "verificado" ? t.customDomain : `${t.slug}.${settings.baseDomain}`}
              </span>
            </div>
            <p className="text-[13px] text-foam/60 mt-2">Plantilla {t.site.template} · SSL activo · cambios en vivo al publicar</p>
          </div>
          <div className="flex gap-2.5">
            <button onClick={() => setTenantPage("sitio")} className="inline-flex items-center gap-2 bg-mint hover:bg-foam text-ink text-[13px] font-bold rounded-md px-5 py-2.5 transition-colors">
              <I name="edit" className="w-4 h-4" /> Editar sitio
            </button>
            <button
              onClick={() => { publishSite(t.id, !t.site.published); toast(t.site.published ? "Sitio despublicado" : "Sitio publicado ✓"); }}
              className="inline-flex items-center gap-2 border border-mint/35 text-mint hover:bg-mint/10 text-[13px] font-bold rounded-md px-5 py-2.5 transition-colors"
            >
              <I name={t.site.published ? "pause" : "play"} className="w-4 h-4" />
              {t.site.published ? "Despublicar" : "Publicar"}
            </button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Visitas · 30 días" value={(t.visits[t.visits.length - 1] * 30).toLocaleString("en-US")} delta="+12.4%">
          <div className="mt-3"><Spark data={t.visits} w={150} h={34} /></div>
        </Stat>
        <Stat label="Leads · 30 días" value={String(t.leadsCount)} delta="+3 nuevos" />
        <Stat label="Plan actual" value={plan?.name ?? "—"} delta={`${money(plan?.monthly ?? 0)}/mes`}>
          <div className="mt-3"><Badge tone="green" dot>{t.status}</Badge></div>
        </Stat>
        <Stat label="Próximo pago" value={next ? money(next.amount) : money(plan?.monthly ?? 0)} delta={t.renewal}>
          <div className="mt-3 font-mono text-[11px] text-mut">{next ? `${next.id} · pendiente` : "cargo automático"}</div>
        </Stat>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        {/* recomendaciones IA */}
        <div className="bg-card border border-line rounded-lg p-6">
          <div className="flex items-center gap-2.5">
            <I name="spark" className="w-5 h-5 text-moss" />
            <h3 className="font-display font-bold text-ink text-lg">Recomendaciones para {t.name}</h3>
          </div>
          <div className="mt-4 space-y-3">
            {[
              ["Responde a 2 reseñas nuevas en Google Business", "Los negocios que responden en <24h suben 0.3★ en promedio.", "alta"],
              ["Tu página de servicios no tiene precios", "Añadir rangos de precio reduce las consultas repetitivas un 22%.", "media"],
              ["Activa el chatbot IA", "Captura leads fuera de horario: el 38% de tus visitas son nocturnas.", "alta"],
            ].map(([title, desc, prio]) => (
              <div key={title as string} className="flex items-start gap-3.5 border border-line rounded-lg p-4 hover:border-moss/40 transition-colors group">
                <span className={`mt-0.5 shrink-0 w-2 h-2 rounded-full ${prio === "alta" ? "bg-moss" : "bg-amber"}`} />
                <div className="flex-1">
                  <div className="font-semibold text-ink text-[13.5px]">{title}</div>
                  <div className="text-[12.5px] text-mut mt-0.5">{desc}</div>
                </div>
                <button onClick={() => toast("Aplicado — verás el impacto en analytics")} className="opacity-0 group-hover:opacity-100 text-[12px] font-bold text-moss transition-opacity shrink-0">
                  Aplicar
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* leads recientes */}
        <div className="bg-card border border-line rounded-lg p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-ink text-lg">Leads recientes</h3>
            <button onClick={() => setTenantPage("leads")} className="text-[12px] font-bold text-moss hover:underline underline-offset-4">Ver todos →</button>
          </div>
          <div className="mt-4 space-y-3.5">
            {myLeads.slice(0, 4).map((l) => (
              <div key={l.id} className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-foam text-moss font-bold text-[12px] flex items-center justify-center shrink-0">
                  {l.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-ink text-[13px] truncate">{l.name}</div>
                  <div className="font-mono text-[10.5px] text-mut">{l.source} · {l.date}</div>
                </div>
                <Badge tone={l.status === "nuevo" ? "amber" : l.status === "convertido" ? "green" : "gray"}>{l.status}</Badge>
              </div>
            ))}
            {myLeads.length === 0 && <p className="text-[13px] text-mut">Aún no hay leads. Publica tu sitio para empezar a capturar.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= DOMINIOS ================= */

export function TenantDominios() {
  const { activeTenant: t, changeSlug, requestDomain, verifyDomain, removeDomain, toast, settings } = useStore();
  const [slugDraft, setSlugDraft] = useState(t.slug);
  const [newDomain, setNewDomain] = useState("");
  const [checking, setChecking] = useState(false);

  return (
    <div className="grid lg:grid-cols-2 gap-5 items-start">
      {/* subdominio */}
      <div className="bg-card border border-line rounded-lg p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-ink text-lg">Subdominio</h3>
          <Badge tone="green" dot>SSL wildcard activo</Badge>
        </div>
        <div className="mt-4 flex items-stretch">
          <input className={`${inputCls} rounded-r-none font-mono`} value={slugDraft} onChange={(e) => setSlugDraft(slugify(e.target.value))} />
          <span className="inline-flex items-center px-3 bg-tx/6 border border-l-0 border-line rounded-r-md font-mono text-[12.5px] text-mut">.{settings.baseDomain}</span>
        </div>
        <p className="text-[11.5px] text-mut mt-2">Se crea automáticamente con tu tenant. Cambiarlo redirige el anterior (301) para no perder SEO.</p>
        <button
          disabled={slugDraft === t.slug || slugDraft.length < 3}
          onClick={() => {
            if (changeSlug(t.id, slugDraft)) toast("Subdominio actualizado · redirección 301 creada");
            else toast("Ese subdominio ya está en uso");
          }}
          className="mt-4 inline-flex items-center gap-2 bg-ink hover:bg-pine disabled:opacity-40 text-mint text-[13px] font-bold rounded-md px-4 py-2.5 transition-colors"
        >
          <I name="check" className="w-4 h-4" /> Guardar subdominio
        </button>
        <div className="mt-5 pt-5 border-t border-line font-mono text-[11.5px] space-y-1.5">
          <div className="flex justify-between"><span className="text-mut">CNAME objetivo</span><span className="text-ink">edge.{settings.baseDomain}</span></div>
          <div className="flex justify-between"><span className="text-mut">certificado</span><span className="text-moss">*.vixoradigital.com · auto-renovado</span></div>
          <div className="flex justify-between"><span className="text-mut">resolver</span><span className="text-ink">hostname → tenant_id ✓</span></div>
        </div>
      </div>

      {/* dominio propio */}
      <div className="bg-card border border-line rounded-lg p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-ink text-lg">Dominio personalizado</h3>
          {t.customDomain ? (
            <Badge tone={t.domainStatus === "verificado" ? "green" : "amber"} dot>{t.domainStatus}</Badge>
          ) : (
            <Badge tone="gray">plan {t.planId === "basic" ? "— disponible en Profesional" : "incluido"}</Badge>
          )}
        </div>

        {!t.customDomain ? (
          <>
            <div className="mt-4 flex gap-2.5">
              <input className={`${inputCls} font-mono`} placeholder="www.minegocio.com" value={newDomain} onChange={(e) => setNewDomain(e.target.value)} />
            </div>
            <button
              disabled={newDomain.trim().length < 5}
              onClick={() => { requestDomain(t.id, newDomain.trim().toLowerCase()); setNewDomain(""); toast("Dominio añadido — sigue las instrucciones DNS"); }}
              className="mt-3.5 inline-flex items-center gap-2 bg-moss hover:bg-leaf disabled:opacity-40 text-card text-[13px] font-bold rounded-md px-4 py-2.5 transition-colors"
            >
              <I name="plus" className="w-4 h-4" /> Añadir dominio
            </button>
            <p className="text-[12px] text-mut mt-3">Disponible en plan Profesional y Premium. Apuntas tus DNS, nosotros verificamos y emitimos el SSL.</p>
          </>
        ) : (
          <>
            <div className="mt-4 flex items-center justify-between bg-paper border border-line rounded-md px-4 py-3">
              <span className="font-mono text-[13px] font-bold text-ink">{t.customDomain}</span>
              <button onClick={() => { removeDomain(t.id); toast("Dominio personalizado eliminado"); }} className="text-mut hover:text-clay transition-colors" title="Eliminar dominio">
                <I name="trash" className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4">
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-mut mb-2">Instrucciones DNS</div>
              <div className="bg-ink rounded-lg p-4 font-mono text-[12px] space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span><span className="text-amber">A</span> <span className="text-foam/60">@</span> <span className="text-mint">76.76.21.98</span></span>
                  <I name="copy" className="w-4 h-4 text-foam/40 hover:text-mint cursor-pointer" />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span><span className="text-amber">CNAME</span> <span className="text-foam/60">www</span> <span className="text-mint">edge.{settings.baseDomain}</span></span>
                  <I name="copy" className="w-4 h-4 text-foam/40 hover:text-mint cursor-pointer" />
                </div>
              </div>
            </div>
            {t.domainStatus === "pendiente" ? (
              <button
                disabled={checking}
                onClick={() => {
                  setChecking(true);
                  window.setTimeout(() => { verifyDomain(t.id); setChecking(false); toast("¡DNS propagado! SSL emitido automáticamente"); }, 1500);
                }}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-amber hover:bg-amberd text-ink text-[13px] font-bold rounded-md px-4 py-3 transition-colors disabled:opacity-60"
              >
                <I name="refresh" className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
                {checking ? "Consultando DNS…" : "Verificar propagación DNS"}
              </button>
            ) : (
              <div className="mt-4 flex items-center gap-2.5 bg-foam/60 border border-moss/25 rounded-md px-4 py-3 text-[13px] font-semibold text-moss">
                <I name="shield" className="w-4.5 h-4.5" /> Dominio verificado · SSL activo · resolviendo a tu tenant
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ================= LEADS ================= */

export function TenantLeads() {
  const { activeTenant: t, leads, updateLead } = useStore();
  const [filter, setFilter] = useState<"todos" | "nuevo" | "contactado" | "convertido" | "descartado">("todos");
  const mine = leads.filter((l) => l.tenantId === t.id && (filter === "todos" || l.status === filter));
  const counts = (s: string) => leads.filter((l) => l.tenantId === t.id && l.status === s).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["todos", "nuevo", "contactado", "convertido", "descartado"] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-bold capitalize transition-colors border ${filter === s ? "bg-ink text-mint border-ink" : "bg-card text-mut border-line hover:text-ink"}`}>
            {s} {s !== "todos" && <span className="font-mono font-normal opacity-60">{counts(s)}</span>}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11.5px] text-mut">fuentes: web · chatbot IA · Google Business · campañas</span>
      </div>
      <div className="bg-card border border-line rounded-lg overflow-x-auto">
        <table className="tbl w-full min-w-[640px]">
          <thead><tr><th>Lead</th><th>Fuente</th><th>Fecha</th><th>Estado</th></tr></thead>
          <tbody>
            {mine.map((l) => (
              <tr key={l.id}>
                <td>
                  <div className="font-semibold text-ink">{l.name}</div>
                  <div className="font-mono text-[10.5px] text-mut">{l.email}</div>
                </td>
                <td><Badge tone={l.source.includes("IA") ? "green" : "gray"}>{l.source}</Badge></td>
                <td className="font-mono text-[12px] text-mut">{l.date}</td>
                <td>
                  <select
                    value={l.status}
                    onChange={(e) => updateLead(l.id, e.target.value as typeof l.status)}
                    className={`text-[12px] font-bold rounded-md border px-2.5 py-1.5 outline-none cursor-pointer ${
                      l.status === "nuevo" ? "bg-amber/10 border-amber/40 text-amberd"
                      : l.status === "convertido" ? "bg-foam border-moss/30 text-moss"
                      : l.status === "descartado" ? "bg-tx/5 border-line text-mut"
                      : "bg-paper border-line text-ink"
                    }`}
                  >
                    {["nuevo", "contactado", "convertido", "descartado"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {mine.length === 0 && <tr><td colSpan={4} className="text-center py-12 text-mut">Sin leads en este estado.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= FACTURACIÓN ================= */

export function TenantFacturacion() {
  const { activeTenant: t, plans, invoices, changePlan } = useStore();
  const plan = plans.find((p) => p.id === t.planId);
  const mine = invoices.filter((i) => i.tenantId === t.id);
  const [upgrade, setUpgrade] = useState(false);

  return (
    <div className="space-y-5">
      <div className="grid lg:grid-cols-[1fr_1.3fr] gap-4">
        <div className="bg-pine rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-mint/70">Suscripción</div>
            <Badge tone="dark" dot>{t.status}</Badge>
          </div>
          <h3 className="font-display font-bold text-foam text-3xl mt-3">{plan?.name}</h3>
          <p className="text-[13px] text-foam/60 mt-1">{plan?.tagline}</p>
          <div className="mt-4 font-display font-bold text-foam text-4xl tabular-nums">
            {money(plan?.monthly ?? 0)}<span className="text-[14px] font-body font-semibold text-foam/50">/mes</span>
          </div>
          <div className="font-mono text-[11.5px] text-foam/50 mt-1.5">{plan?.limits}</div>
          <div className="mt-5 pt-5 border-t border-pine2 space-y-2.5 text-[12.5px]">
            <div className="flex justify-between"><span className="text-foam/55">Renovación</span><span className="font-mono text-foam">{t.renewal}</span></div>
            <div className="flex justify-between"><span className="text-foam/55">Método</span><span className="font-mono text-foam">Visa ·· 4242</span></div>
            <div className="flex justify-between"><span className="text-foam/55">Facturación</span><span className="font-mono text-foam capitalize">{t.billing}</span></div>
          </div>
          <button onClick={() => setUpgrade(true)} className="mt-6 w-full bg-mint hover:bg-foam text-ink text-[13px] font-bold rounded-md px-4 py-3 transition-colors">
            Cambiar de plan
          </button>
        </div>

        <div className="bg-card border border-line rounded-lg overflow-hidden">
          <div className="px-6 pt-5 pb-3 flex items-center justify-between">
            <h3 className="font-display font-bold text-ink text-lg">Historial de facturas</h3>
            <button className="inline-flex items-center gap-1.5 text-[12px] font-bold text-moss hover:underline underline-offset-4">
              <I name="invoice" className="w-3.5 h-3.5" /> Descargar PDF
            </button>
          </div>
          <table className="tbl w-full">
            <thead><tr><th>Factura</th><th>Concepto</th><th>Fecha</th><th>Importe</th><th>Estado</th></tr></thead>
            <tbody>
              {mine.map((i) => (
                <tr key={i.id}>
                  <td className="font-mono text-[11.5px] font-bold text-moss">{i.id}</td>
                  <td className="text-mut">{i.concept}</td>
                  <td className="font-mono text-[11.5px] text-mut">{i.date}</td>
                  <td className="font-mono font-bold">{money(i.amount)}</td>
                  <td><Badge tone={i.status === "pagado" ? "green" : i.status === "pendiente" ? "amber" : "red"} dot>{i.status}</Badge></td>
                </tr>
              ))}
              {mine.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-mut">Sin facturas todavía (estás en trial).</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={upgrade} onClose={() => setUpgrade(false)} title="Cambiar de plan">
        <div className="space-y-2.5">
          {plans.map((p) => (
            <button
              key={p.id}
              onClick={() => { changePlan(t.id, p.id); setUpgrade(false); }}
              className={`w-full flex items-center justify-between border rounded-lg px-4 py-3.5 transition-all ${p.id === t.planId ? "border-moss bg-foam/40" : "border-line hover:border-moss/40"}`}
            >
              <div className="text-left">
                <div className="font-display font-bold text-ink text-[14.5px]">{p.name} {p.id === t.planId && <span className="font-mono text-[10.5px] text-moss">· actual</span>}</div>
                <div className="text-[11.5px] text-mut mt-0.5">{p.tagline}</div>
              </div>
              <span className="font-mono font-bold text-ink">{money(p.monthly)}/m</span>
            </button>
          ))}
          <p className="text-[11.5px] text-mut pt-1">Los upgrades aplican de inmediato con prorrateo; los downgrades, en el próximo ciclo.</p>
        </div>
      </Modal>
    </div>
  );
}

/* ================= INTEGRACIONES (tenant) ================= */

export function TenantIntegraciones() {
  const { connectors, toggleConnector, toast, activeTenant } = useStore();
  return (
    <div className="space-y-5">
      <p className="text-[13.5px] text-mut">
        Conecta las herramientas de <strong className="text-ink">{activeTenant.name}</strong>. Cada conexión es por tenant — tus claves nunca se mezclan con las de otros negocios.
      </p>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {connectors.map((c) => (
          <div key={c.id} className={`bg-card border rounded-lg p-5 flex items-start justify-between gap-4 transition-colors ${c.enabled ? "border-moss/35" : "border-line"}`}>
            <div>
              <div className="flex items-center gap-2.5">
                <span className={`w-9 h-9 rounded-md font-display font-bold text-sm flex items-center justify-center ${c.enabled ? "bg-moss text-foam" : "bg-tx/8 text-mut"}`}>{c.name[0]}</span>
                <div>
                  <div className="font-semibold text-ink text-[14px]">{c.name}</div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-mut">{c.cat}</div>
                </div>
              </div>
              <p className="text-[12px] text-mut mt-2.5 leading-relaxed">{c.desc}</p>
            </div>
            <Toggle on={c.enabled} label={`toggle ${c.name}`} onChange={() => { toggleConnector(c.id); toast(`${c.name} ${c.enabled ? "desconectado" : "conectado"} para tu negocio`); }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= AJUSTES ================= */

export function TenantAjustes() {
  const { activeTenant: t, updateTenant, users, inviteUser, toast, enter } = useStore();
  const [f, setF] = useState({ name: t.name, category: t.category, city: t.city, phone: t.phone });
  const [inv, setInv] = useState(false);
  const [nf, setNf] = useState({ name: "", email: "", role: "Recepción" as const });
  const team = users.filter((u) => u.tenantId === t.id);

  return (
    <div className="grid lg:grid-cols-2 gap-5 items-start">
      <div className="space-y-5">
        <div className="bg-card border border-line rounded-lg p-6">
          <h3 className="font-display font-bold text-ink text-lg">Perfil del negocio</h3>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Nombre"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Categoría"><input className={inputCls} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></Field>
            <Field label="Ciudad"><input className={inputCls} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
            <Field label="Teléfono"><input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          </div>
          <button
            onClick={() => { updateTenant(t.id, f); toast("Perfil del negocio actualizado"); }}
            className="mt-5 inline-flex items-center gap-2 bg-ink hover:bg-pine text-mint text-[13px] font-bold rounded-md px-4 py-2.5 transition-colors"
          >
            <I name="check" className="w-4 h-4" /> Guardar perfil
          </button>
        </div>
        <div className="bg-card border border-line rounded-lg p-6">
          <h3 className="font-display font-bold text-ink text-lg">Horarios</h3>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
            {["Lun–Vie", "Sábado", "Domingo"].map((d, i) => (
              <div key={d} className="col-span-2 sm:col-span-1 flex items-center justify-between border border-line rounded-md px-3.5 py-2.5">
                <span className="text-[13px] font-semibold text-ink">{d}</span>
                <span className="font-mono text-[11.5px] text-mut">{i === 2 ? "cerrado" : "9:00 – 19:00"}</span>
              </div>
            ))}
          </div>
          <p className="text-[11.5px] text-mut mt-3">Estos horarios se publican en tu sitio y se sincronizan con Google Business.</p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="bg-card border border-line rounded-lg p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-ink text-lg">Equipo</h3>
            <button onClick={() => setInv(true)} className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-moss hover:text-leaf">
              <I name="plus" className="w-3.5 h-3.5" /> Invitar
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {team.map((u) => (
              <div key={u.id} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-foam text-moss font-bold text-[13px] flex items-center justify-center shrink-0">{u.name.slice(0, 1)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-ink text-[13.5px] truncate">{u.name}</div>
                  <div className="font-mono text-[10.5px] text-mut truncate">{u.email}</div>
                </div>
                <Badge tone={u.role === "Owner" ? "green" : "gray"}>{u.role}</Badge>
              </div>
            ))}
            {team.length === 0 && <p className="text-[13px] text-mut">Todavía no hay usuarios en este tenant.</p>}
          </div>
        </div>
        <div className="bg-card border border-clay/30 rounded-lg p-6">
          <h3 className="font-display font-bold text-clay text-lg">Zona de riesgo</h3>
          <p className="text-[12.5px] text-mut mt-1.5">Cancelar la suscripción despublica tu sitio al final del ciclo y libera el subdominio tras 30 días.</p>
          <button
            onClick={() => toast("Solicitud de cancelación enviada — recibirás un email de confirmación")}
            className="mt-4 inline-flex items-center gap-2 border border-clay/40 text-clay hover:bg-clay/10 text-[13px] font-bold rounded-md px-4 py-2.5 transition-colors"
          >
            <I name="pause" className="w-4 h-4" /> Cancelar suscripción
          </button>
        </div>
        <button onClick={() => enter("site")} className="w-full inline-flex items-center justify-center gap-2 border border-line bg-card text-mut hover:text-ink text-[13px] font-bold rounded-md px-4 py-3 transition-colors">
          <I name="logout" className="w-4 h-4" /> Cerrar sesión y volver al sitio
        </button>
      </div>

      <Modal open={inv} onClose={() => setInv(false)} title="Invitar a tu equipo">
        <div className="space-y-4">
          <Field label="Nombre"><input className={inputCls} value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} placeholder="Sofía Reyes" /></Field>
          <Field label="Email"><input className={inputCls} type="email" value={nf.email} onChange={(e) => setNf({ ...nf, email: e.target.value })} placeholder="sofia@tunegocio.com" /></Field>
          <Field label="Rol (RBAC)">
            <select className={inputCls} value={nf.role} onChange={(e) => setNf({ ...nf, role: e.target.value as typeof nf.role })}>
              {["Admin", "Editor", "Recepción", "Marketing", "Contabilidad"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <button
            disabled={nf.name.trim().length < 2 || !/\S+@\S+\.\S+/.test(nf.email)}
            onClick={() => { inviteUser(nf.name.trim(), nf.email.trim(), nf.role, t.id); setInv(false); setNf({ name: "", email: "", role: "Recepción" }); }}
            className="w-full bg-ink hover:bg-pine disabled:opacity-40 text-mint font-bold text-sm rounded-md px-4 py-3 transition-colors"
          >
            Enviar invitación
          </button>
        </div>
      </Modal>
    </div>
  );
}
