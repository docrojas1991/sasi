import { useState } from "react";
import { I } from "../components/icons";
import { Badge, Field, Toggle, inputCls } from "../components/ui";
import type { TenantSite as TSite } from "../lib/data";
import { useStore } from "../lib/store";
import { TenantProTemplate } from "./TenantProTemplate";

const PALETTES = ["#8b5cf6", "#1e6b4e", "#17382c", "#0e7490", "#a86f1a", "#9d4e63", "#26262b"];
const FONTS = ["Inter", "Editorial", "Condensada"];

export function TenantSite() {
  const { activeTenant: t, updateSite, publishSite, toast, settings, enter } = useStore();
  const [pageId, setPageId] = useState(t.site.pages[0]?.id ?? "inicio");
  const [selSection, setSelSection] = useState(0);
  const [tab, setTab] = useState<"contenido" | "tema" | "seo">("contenido");

  const site = t.site;
  const page = site.pages.find((p) => p.id === pageId) ?? site.pages[0];
  const section = page.sections[Math.min(selSection, page.sections.length - 1)];

  const patchSection = (patch: Partial<(typeof page.sections)[number]>) => {
    const pages = site.pages.map((p) =>
      p.id === page.id
        ? { ...p, sections: p.sections.map((s) => (s.id === section.id ? { ...s, ...patch } : s)) }
        : p,
    );
    updateSite(t.id, { pages } as Partial<TSite>);
  };

  return (
    <div className="grid xl:grid-cols-[220px_1fr_300px] gap-4 items-start">
      {/* -------- páginas y secciones -------- */}
      <div className="bg-card border border-line rounded-lg p-4 xl:sticky xl:top-24">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mut px-1.5 mb-2">Páginas</div>
        <div className="space-y-1">
          {site.pages.map((p) => (
            <button
              key={p.id}
              onClick={() => { setPageId(p.id); setSelSection(0); }}
              className={`w-full text-left px-3 py-2 rounded-md text-[13px] font-semibold transition-colors ${
                pageId === p.id ? "bg-ink text-mint" : "text-mut hover:text-ink hover:bg-tx/5"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="stitch text-mut my-3.5" />
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mut px-1.5 mb-2">Secciones · {page.name}</div>
        <div className="space-y-1">
          {page.sections.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setSelSection(i)}
              className={`w-full text-left px-3 py-2 rounded-md text-[12.5px] font-medium transition-colors ${
                selSection === i ? "bg-foam text-moss border border-moss/30" : "text-mut hover:text-ink hover:bg-tx/5"
              }`}
            >
              <span className="font-mono text-[10px] opacity-60 mr-1.5">{s.type}</span>
              {s.heading.slice(0, 18)}{s.heading.length > 18 ? "…" : ""}
            </button>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-line">
          <div className="flex items-center justify-between px-1">
            <div>
              <div className="text-[12.5px] font-bold text-ink">{site.published ? "Sitio publicado" : "Borrador"}</div>
              <div className="font-mono text-[10.5px] text-mut">{t.slug}.{settings.baseDomain}</div>
            </div>
            <Toggle
              on={site.published}
              label="Publicar sitio"
              onChange={() => {
                publishSite(t.id, !site.published);
                toast(site.published ? "Sitio despublicado" : "¡Sitio publicado! Los cambios ya están en línea");
              }}
            />
          </div>
        </div>
      </div>

      {/* -------- preview en vivo -------- */}
      <div className="bg-card border border-line rounded-xl overflow-hidden shadow-pop">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-line bg-paper">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-clay/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-moss/70" />
            <div className="mx-2 flex items-center gap-2 bg-card border border-line rounded-md px-3 py-1">
              <I name="lock" className="w-3 h-3 text-moss shrink-0" />
              <span className="font-mono text-[11px] text-mut truncate">
                {t.customDomain && t.domainStatus === "verificado" ? t.customDomain : `${t.slug}.${settings.baseDomain}`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => enter("preview")}
              className="text-[11.5px] font-bold text-mint bg-moss/20 border border-mint/30 rounded-lg px-2.5 py-1 hover:bg-moss/30 transition-colors"
            >
              🌐 Probar Fullscreen →
            </button>
            <Badge tone={site.published ? "green" : "amber"} dot>{site.published ? "live" : "draft"}</Badge>
          </div>
        </div>

        <div className="max-h-[680px] overflow-y-auto">
          <TenantProTemplate tenant={t} />
        </div>
      </div>

      {/* -------- inspector -------- */}
      <div className="space-y-4 xl:sticky xl:top-24">
        <div className="bg-card border border-line rounded-lg overflow-hidden">
          <div className="flex border-b border-line">
            {(["contenido", "tema", "seo"] as const).map((tb) => (
              <button
                key={tb}
                onClick={() => setTab(tb)}
                className={`flex-1 py-2.5 text-[12px] font-bold uppercase tracking-wider transition-colors ${
                  tab === tb ? "text-moss bg-foam/40 border-b-2 border-moss" : "text-mut hover:text-ink"
                }`}
              >
                {tb}
              </button>
            ))}
          </div>
          <div className="p-5 space-y-4">
            {tab === "contenido" && (
              <>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mut">
                  Sección: <span className="text-moss">{section.type}</span> · {page.name}
                </div>
                <Field label="Título">
                  <input className={inputCls} value={section.heading} onChange={(e) => patchSection({ heading: e.target.value })} />
                </Field>
                <Field label="Texto">
                  <textarea className={`${inputCls} min-h-[84px] resize-y`} value={section.text} onChange={(e) => patchSection({ text: e.target.value })} />
                </Field>
                <Field label="Botón (CTA)">
                  <input className={inputCls} value={section.cta} onChange={(e) => patchSection({ cta: e.target.value })} />
                </Field>
                <p className="text-[11.5px] text-mut flex items-center gap-2">
                  <I name="spark" className="w-4 h-4 text-moss shrink-0" />
                  <button onClick={() => { patchSection({ text: `${t.name} combina ${t.category.toLowerCase()} de primer nivel con atención personalizada en ${t.city}. Reserva hoy y nota la diferencia desde tu primera visita.` }); toast("Texto reescrito con IA"); }} className="font-semibold text-moss hover:underline underline-offset-4 text-left">
                    Reescribir con IA
                  </button>
                </p>
              </>
            )}
            {tab === "tema" && (
              <>
                <Field label="Color principal">
                  <div className="flex gap-2.5 flex-wrap">
                    {PALETTES.map((c) => (
                      <button
                        key={c}
                        onClick={() => { updateSite(t.id, { themeColor: c }); toast("Tema actualizado en vivo"); }}
                        className={`w-9 h-9 rounded-lg border-2 transition-transform hover:scale-110 ${site.themeColor === c ? "border-ink scale-110" : "border-transparent"}`}
                        style={{ background: c }}
                        aria-label={`color ${c}`}
                      />
                    ))}
                  </div>
                </Field>
                <Field label="Tipografía">
                  <div className="grid grid-cols-3 gap-2">
                    {FONTS.map((fnt) => (
                      <button
                        key={fnt}
                        onClick={() => updateSite(t.id, { font: fnt })}
                        className={`rounded-md border px-2 py-2.5 text-[12px] font-semibold transition-colors ${
                          site.font === fnt ? "border-moss bg-foam/50 text-moss" : "border-line text-mut hover:border-moss/40"
                        }`}
                        style={{ fontFamily: fnt === "Editorial" ? "Georgia, serif" : undefined }}
                      >
                        {fnt}
                      </button>
                    ))}
                  </div>
                </Field>
                <div className="bg-paper border border-line rounded-md px-3.5 py-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-mut">Plantilla base</div>
                  <div className="text-[13px] font-semibold text-ink mt-0.5">{site.template} · {t.category}</div>
                </div>
              </>
            )}
            {tab === "seo" && (
              <>
                <Field label="Meta title" hint={`${site.seoTitle.length}/60 caracteres`}>
                  <input className={inputCls} value={site.seoTitle} onChange={(e) => updateSite(t.id, { seoTitle: e.target.value })} />
                </Field>
                <Field label="Meta description" hint={`${site.seoDesc.length}/155 caracteres`}>
                  <textarea className={`${inputCls} min-h-[72px] resize-y`} value={site.seoDesc} onChange={(e) => updateSite(t.id, { seoDesc: e.target.value })} />
                </Field>
                <div className="bg-paper border border-line rounded-md p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-mut mb-2">Vista en Google</div>
                  <div className="text-[12.5px] text-moss truncate">{t.customDomain ?? `${t.slug}.${settings.baseDomain}`}</div>
                  <div className="text-[13.5px] font-semibold text-ink leading-snug">{site.seoTitle}</div>
                  <div className="text-[12px] text-mut leading-snug mt-0.5 line-clamp-2">{site.seoDesc}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["sitemap.xml ✓", "robots.txt ✓", "LocalBusiness ✓", "Open Graph ✓"].map((c) => (
                    <span key={c} className="font-mono text-[10.5px] bg-foam/60 text-moss border border-moss/20 rounded px-2 py-1">{c}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <div className="bg-pine rounded-lg p-5">
          <div className="flex items-center gap-2.5">
            <I name="spark" className="w-5 h-5 text-mint" />
            <span className="font-display font-bold text-foam text-[14.5px]">Sugerencia de IA</span>
          </div>
          <p className="text-[12.5px] text-foam/70 mt-2 leading-relaxed">
            Los negocios de {t.category.toLowerCase()} con sección de reseñas convierten 31% más. ¿La agrego a tu página de inicio?
          </p>
          <button
            onClick={() => {
              const pages = site.pages.map((p) =>
                p.id === page.id
                  ? {
                      ...p,
                      sections: [
                        ...p.sections,
                        {
                          id: `sec-rev-${Date.now()}`,
                          type: "testimonios",
                          heading: "Opiniones de Nuestros Clientes",
                          text: "Reseñas reales verificadas con 4.9★ de promedio en Google.",
                          cta: "Ver todas las opiniones",
                        },
                      ],
                    }
                  : p,
              );
              updateSite(t.id, { pages } as Partial<TSite>);
              toast("¡Sección de reseñas 5★ añadida al sitio web!");
            }}
            className="mt-3 w-full bg-mint hover:bg-foam text-ink text-[12.5px] font-bold rounded-md px-3 py-2.5 transition-colors shadow-lift"
          >
            Sí, añadir sección de reseñas 5★
          </button>
        </div>
      </div>
    </div>
  );
}
