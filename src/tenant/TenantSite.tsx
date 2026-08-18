import React, { useState } from "react";
import { I } from "../components/icons";
import { Badge, Field, Modal, Toggle, inputCls } from "../components/ui";
import type { TenantSite as TSite, SiteSection, SectionScheduleItem } from "../lib/data";
import { useStore } from "../lib/store";
import { TenantProTemplate } from "./TenantProTemplate";

const PALETTES = ["#8b5cf6", "#1e6b4e", "#17382c", "#0e7490", "#a86f1a", "#9d4e63", "#26262b"];
const FONTS = ["Inter", "Editorial", "Condensada"];

const DEFAULT_SCHEDULE: SectionScheduleItem[] = [
  { day: "Lunes", open: "09:00", close: "19:00", closed: false },
  { day: "Martes", open: "09:00", close: "19:00", closed: false },
  { day: "Miércoles", open: "09:00", close: "19:00", closed: false },
  { day: "Jueves", open: "09:00", close: "19:00", closed: false },
  { day: "Viernes", open: "09:00", close: "20:00", closed: false },
  { day: "Sábado", open: "10:00", close: "15:00", closed: false },
  { day: "Domingo", open: "10:00", close: "14:00", closed: true },
];

const PRESET_IMAGES = [
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80",
  "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80",
];

export function TenantSite() {
  const { activeTenant: t, updateSite, publishSite, toast, settings, enter } = useStore();
  const [pageId, setPageId] = useState(t.site.pages[0]?.id ?? "inicio");
  const [selSection, setSelSection] = useState(0);
  const [tab, setTab] = useState<"contenido" | "horarios" | "imagenes" | "tema" | "seo">("contenido");

  // Modal para añadir nueva sección
  const [addSectionModal, setAddSectionModal] = useState(false);
  const [newSecType, setNewSecType] = useState<"horarios" | "galeria" | "servicios" | "contacto" | "faq" | "texto">("horarios");
  const [newSecTitle, setNewSecTitle] = useState("");

  // Input para añadir URL de imagen
  const [newImageUrl, setNewImageUrl] = useState("");

  const site = t.site;
  const page = site.pages.find((p) => p.id === pageId) ?? site.pages[0];
  const section = page.sections[Math.min(selSection, page.sections.length - 1)] || page.sections[0];

  const patchSection = (patch: Partial<SiteSection>) => {
    const pages = site.pages.map((p) =>
      p.id === page.id
        ? { ...p, sections: p.sections.map((s) => (s.id === section.id ? { ...s, ...patch } : s)) }
        : p,
    );
    updateSite(t.id, { pages } as Partial<TSite>);
  };

  const handleAddSection = () => {
    let initialProps: Partial<SiteSection> = {
      heading: newSecTitle || (newSecType === "horarios" ? "Nuestros Horarios de Atención" : newSecType === "galeria" ? "Galería de Fotos" : "Nueva Sección"),
      text: newSecType === "horarios" ? "Atendemos de forma presencial y con cita previa. Revisa nuestros turnos de apertura:" : "Descripción detallada para tus clientes.",
    };

    if (newSecType === "horarios") {
      initialProps.schedule = DEFAULT_SCHEDULE;
    } else if (newSecType === "galeria") {
      initialProps.images = [PRESET_IMAGES[0], PRESET_IMAGES[1], PRESET_IMAGES[2]];
      initialProps.imageDisplayMode = "carousel";
    }

    const newSec: SiteSection = {
      id: `sec-${Date.now()}`,
      type: newSecType,
      heading: initialProps.heading || "Sección",
      text: initialProps.text || "",
      cta: "Más Información",
      ...initialProps,
    };

    const pages = site.pages.map((p) =>
      p.id === page.id ? { ...p, sections: [...p.sections, newSec] } : p,
    );

    updateSite(t.id, { pages } as Partial<TSite>);
    setSelSection(page.sections.length);
    setAddSectionModal(false);
    setNewSecTitle("");
    toast(`¡Sección '${newSec.heading}' añadida con éxito!`);
  };

  const handleDeleteSection = (secId: string) => {
    if (page.sections.length <= 1) {
      toast("El sitio debe contener al menos 1 sección");
      return;
    }
    const pages = site.pages.map((p) =>
      p.id === page.id ? { ...p, sections: p.sections.filter((s) => s.id !== secId) } : p,
    );
    updateSite(t.id, { pages } as Partial<TSite>);
    setSelSection(0);
    toast("Sección eliminada");
  };

  const currentSchedule = section.schedule && section.schedule.length > 0 ? section.schedule : DEFAULT_SCHEDULE;
  const currentImages = section.images || [];

  return (
    <div className="grid xl:grid-cols-[230px_1fr_340px] gap-4 items-start">
      {/* -------- Páginas y Secciones (Sidebar Izquierdo) -------- */}
      <div className="bg-card border border-line rounded-lg p-4 xl:sticky xl:top-24 space-y-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mut px-1 mb-2">Páginas</div>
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
        </div>

        <div className="stitch text-mut my-2" />

        <div>
          <div className="flex items-center justify-between px-1 mb-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mut">Secciones</div>
            <button
              onClick={() => setAddSectionModal(true)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-mint bg-moss/20 hover:bg-moss/30 border border-mint/30 rounded px-2 py-0.5 transition-colors"
            >
              <I name="plus" className="w-3 h-3" /> Añadir
            </button>
          </div>

          <div className="space-y-1">
            {page.sections.map((s, i) => (
              <div
                key={s.id}
                onClick={() => setSelSection(i)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-[12px] font-medium transition-colors cursor-pointer group ${
                  selSection === i ? "bg-foam text-moss border border-moss/30" : "text-mut hover:text-ink hover:bg-tx/5"
                }`}
              >
                <div className="truncate min-w-0 pr-1">
                  <span className="font-mono text-[9.5px] opacity-60 uppercase mr-1">[{s.type}]</span>
                  <span className="truncate">{s.heading || "Sin título"}</span>
                </div>
                {page.sections.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSection(s.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-mut hover:text-clay p-1 rounded transition-opacity"
                    title="Eliminar sección"
                  >
                    <I name="trash" className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-line">
          <div className="flex items-center justify-between px-1">
            <div>
              <div className="text-[12px] font-bold text-ink">{site.published ? "Sitio en vivo" : "Borrador"}</div>
              <div className="font-mono text-[10px] text-mut truncate">{t.slug}.{settings.baseDomain}</div>
            </div>
            <Toggle
              on={site.published}
              label="Publicar sitio"
              onChange={() => {
                publishSite(t.id, !site.published);
                toast(site.published ? "Sitio despublicado" : "¡Sitio publicado! Cambios online");
              }}
            />
          </div>
        </div>
      </div>

      {/* -------- Preview en Vivo Interactivo (Centro) -------- */}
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

        <div className="max-h-[720px] overflow-y-auto">
          <TenantProTemplate tenant={t} />
        </div>
      </div>

      {/* -------- Inspector de Sección, Horarios e Imágenes (Sidebar Derecho) -------- */}
      <div className="space-y-4 xl:sticky xl:top-24">
        <div className="bg-card border border-line rounded-lg overflow-hidden">
          <div className="flex border-b border-line overflow-x-auto">
            {(["contenido", "horarios", "imagenes", "tema", "seo"] as const).map((tb) => (
              <button
                key={tb}
                onClick={() => setTab(tb)}
                className={`flex-1 min-w-[65px] py-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors text-center whitespace-nowrap ${
                  tab === tb ? "text-moss bg-foam/40 border-b-2 border-moss" : "text-mut hover:text-ink"
                }`}
              >
                {tb === "imagenes" ? "Imágenes" : tb}
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4 max-h-[640px] overflow-y-auto">
            {/* PESTAÑA: CONTENIDO GENERAL */}
            {tab === "contenido" && (
              <>
                <div className="font-mono text-[10.5px] uppercase tracking-wider text-mut">
                  Sección: <span className="text-moss font-bold">{section.type}</span> · {page.name}
                </div>
                <Field label="Título de la Sección">
                  <input className={inputCls} value={section.heading} onChange={(e) => patchSection({ heading: e.target.value })} />
                </Field>
                <Field label="Texto / Descripción">
                  <textarea className={`${inputCls} min-h-[74px] resize-y text-xs`} value={section.text} onChange={(e) => patchSection({ text: e.target.value })} />
                </Field>
                <Field label="Texto del Botón (CTA)">
                  <input className={inputCls} value={section.cta || ""} onChange={(e) => patchSection({ cta: e.target.value })} />
                </Field>
                <div className="pt-2 border-t border-line flex items-center justify-between">
                  <span className="text-xs text-mut">Tipo de bloque:</span>
                  <select
                    className="bg-paper border border-line rounded px-2 py-1 text-xs font-mono text-ink"
                    value={section.type}
                    onChange={(e) => patchSection({ type: e.target.value })}
                  >
                    <option value="hero">Hero (Principal)</option>
                    <option value="servicios">Servicios / Menú</option>
                    <option value="horarios">Horarios de Atención</option>
                    <option value="galeria">Galería / Carrusel</option>
                    <option value="contacto">Contacto & Form</option>
                    <option value="testimonios">Opiniones 5★</option>
                  </select>
                </div>
              </>
            )}

            {/* PESTAÑA: HORARIOS EDITABLES Y FLEXIBLES */}
            {tab === "horarios" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-mut">Horarios de Apertura</span>
                  <button
                    onClick={() => {
                      patchSection({ schedule: DEFAULT_SCHEDULE, type: "horarios" });
                      toast("Horarios restablecidos por defecto");
                    }}
                    className="text-[10.5px] text-mint hover:underline font-bold"
                  >
                    Restablecer
                  </button>
                </div>

                <p className="text-[11.5px] text-mut leading-snug">
                  Configura las horas de apertura y cierre para cada día de la semana. Puedes marcar días cerrados.
                </p>

                <div className="space-y-2 border border-line rounded-lg p-2.5 bg-paper/60">
                  {currentSchedule.map((item, idx) => (
                    <div key={item.day} className="flex items-center justify-between gap-2 text-xs border-b border-line/60 pb-1.5 last:border-0 last:pb-0">
                      <span className="w-20 font-semibold text-ink text-[11.5px]">{item.day}</span>
                      {item.closed ? (
                        <span className="text-clay font-mono text-[11px] font-bold px-2 py-0.5 bg-clay/10 rounded">Cerrado</span>
                      ) : (
                        <div className="flex items-center gap-1 font-mono text-[11px]">
                          <input
                            type="time"
                            value={item.open}
                            onChange={(e) => {
                              const updated = [...currentSchedule];
                              updated[idx] = { ...updated[idx], open: e.target.value };
                              patchSection({ schedule: updated, type: "horarios" });
                            }}
                            className="bg-card border border-line rounded px-1 py-0.5 text-ink outline-none"
                          />
                          <span>-</span>
                          <input
                            type="time"
                            value={item.close}
                            onChange={(e) => {
                              const updated = [...currentSchedule];
                              updated[idx] = { ...updated[idx], close: e.target.value };
                              patchSection({ schedule: updated, type: "horarios" });
                            }}
                            className="bg-card border border-line rounded px-1 py-0.5 text-ink outline-none"
                          />
                        </div>
                      )}
                      <button
                        onClick={() => {
                          const updated = [...currentSchedule];
                          updated[idx] = { ...updated[idx], closed: !updated[idx].closed };
                          patchSection({ schedule: updated, type: "horarios" });
                        }}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-colors ${
                          item.closed ? "bg-moss/20 text-moss border-moss/30" : "bg-card text-mut hover:text-clay border-line"
                        }`}
                      >
                        {item.closed ? "Abrir" : "Cerrar"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PESTAÑA: IMÁGENES (CARRUSEL O ESTÁTICAS) */}
            {tab === "imagenes" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-mut">Galería de Imágenes</span>
                  <span className="font-mono text-[10px] text-mint">{currentImages.length} fotos</span>
                </div>

                <Field label="Modo de Visualización">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "carousel", label: "🎠 Carrusel" },
                      { id: "grid", label: "▦ Grid" },
                      { id: "single", label: "🖼️ Estática" },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => patchSection({ imageDisplayMode: m.id as any })}
                        className={`py-1.5 px-2 rounded text-[11px] font-bold border transition-colors ${
                          (section.imageDisplayMode || "carousel") === m.id
                            ? "border-moss bg-foam text-moss"
                            : "border-line text-mut hover:text-ink"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </Field>

                <div className="space-y-2">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-mut">Añadir URL de Imagen</label>
                  <div className="flex gap-2">
                    <input
                      className={`${inputCls} text-xs font-mono`}
                      placeholder="https://images.unsplash.com/..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                    />
                    <button
                      onClick={() => {
                        if (!newImageUrl.trim()) return;
                        patchSection({ images: [...currentImages, newImageUrl.trim()] });
                        setNewImageUrl("");
                        toast("Imagen añadida al carrusel ✓");
                      }}
                      className="bg-moss hover:bg-leaf text-card font-bold text-xs px-3 py-1.5 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Preset Fast Picker */}
                <div>
                  <span className="text-[10.5px] text-mut block mb-1.5">O elige imágenes de muestra de alta calidad:</span>
                  <div className="grid grid-cols-5 gap-1.5">
                    {PRESET_IMAGES.map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt="preset"
                        onClick={() => {
                          patchSection({ images: [...currentImages, img] });
                          toast("Imagen de muestra añadida ✓");
                        }}
                        className="w-full aspect-square object-cover rounded cursor-pointer border border-line hover:border-moss transition-transform hover:scale-105"
                      />
                    ))}
                  </div>
                </div>

                {/* Current Image List */}
                <div className="space-y-2 pt-2 border-t border-line">
                  <span className="text-[11px] font-semibold text-ink">Imágenes en esta sección:</span>
                  {currentImages.map((url, i) => (
                    <div key={i} className="flex items-center gap-2 bg-paper p-2 rounded border border-line">
                      <img src={url} alt="thumb" className="w-10 h-10 object-cover rounded" />
                      <span className="font-mono text-[10px] text-mut truncate flex-1">{url}</span>
                      <button
                        onClick={() => {
                          const updated = currentImages.filter((_, idx) => idx !== i);
                          patchSection({ images: updated });
                        }}
                        className="text-mut hover:text-clay p-1"
                        title="Eliminar foto"
                      >
                        <I name="trash" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PESTAÑA: TEMA */}
            {tab === "tema" && (
              <>
                <Field label="Color principal">
                  <div className="flex gap-2 flex-wrap">
                    {PALETTES.map((c) => (
                      <button
                        key={c}
                        onClick={() => { updateSite(t.id, { themeColor: c }); toast("Tema actualizado"); }}
                        className={`w-8 h-8 rounded-lg border-2 transition-transform hover:scale-110 ${site.themeColor === c ? "border-ink scale-110" : "border-transparent"}`}
                        style={{ background: c }}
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
                        className={`rounded-md border px-2 py-2 text-[11px] font-semibold transition-colors ${
                          site.font === fnt ? "border-moss bg-foam/50 text-moss" : "border-line text-mut hover:border-moss/40"
                        }`}
                      >
                        {fnt}
                      </button>
                    ))}
                  </div>
                </Field>
              </>
            )}

            {/* PESTAÑA: SEO */}
            {tab === "seo" && (
              <>
                <Field label="Meta Title" hint={`${site.seoTitle.length}/60 car.`}>
                  <input className={inputCls} value={site.seoTitle} onChange={(e) => updateSite(t.id, { seoTitle: e.target.value })} />
                </Field>
                <Field label="Meta Description" hint={`${site.seoDesc.length}/155 car.`}>
                  <textarea className={`${inputCls} min-h-[68px] resize-y text-xs`} value={site.seoDesc} onChange={(e) => updateSite(t.id, { seoDesc: e.target.value })} />
                </Field>
              </>
            )}
          </div>
        </div>
      </div>

      {/* -------- Modal Añadir Nueva Sección -------- */}
      <Modal open={addSectionModal} onClose={() => setAddSectionModal(false)} title="Añadir Nueva Sección al Sitio">
        <div className="space-y-4">
          <Field label="Título de la Sección">
            <input
              className={inputCls}
              placeholder="Ej. Horarios de Apertura / Galería de Trabajos"
              value={newSecTitle}
              onChange={(e) => setNewSecTitle(e.target.value)}
            />
          </Field>

          <Field label="Tipo de Bloque">
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "horarios", name: "⏰ Horarios Semanales", desc: "Apertura, cierre y días no laborables" },
                { id: "galeria", name: "🖼️ Galería / Carrusel", desc: "Fotos de instalaciones o productos" },
                { id: "servicios", name: "🛍️ Servicios & Menú", desc: "Precios y checkout online Stripe" },
                { id: "testimonios", name: "⭐ Opiniones 5★", desc: "Reseñas reales de clientes" },
                { id: "contacto", name: "📬 Contacto / Citas", desc: "Formulario conectado al CRM" },
                { id: "texto", name: "📝 Texto Libre / FAQ", desc: "Preguntas frecuentes e info general" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setNewSecType(item.id as any)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    newSecType === item.id ? "border-moss bg-foam/40 text-moss" : "border-line hover:border-moss/40 text-ink"
                  }`}
                >
                  <div className="font-bold text-xs">{item.name}</div>
                  <div className="text-[10.5px] text-mut mt-0.5">{item.desc}</div>
                </button>
              ))}
            </div>
          </Field>

          <div className="flex justify-end gap-2 pt-3 border-t border-line">
            <button onClick={() => setAddSectionModal(false)} className="px-4 py-2 text-mut text-xs">Cancelar</button>
            <button onClick={handleAddSection} className="bg-moss hover:bg-leaf text-card font-bold text-xs px-4 py-2 rounded-md">
              Añadir Sección
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
