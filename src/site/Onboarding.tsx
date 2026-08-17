import { useEffect, useMemo, useState } from "react";
import { I } from "../components/icons";
import { Badge, Field, Modal, inputCls } from "../components/ui";
import { PLANS, money, slugify, type Tenant } from "../lib/data";
import { useStore } from "../lib/store";

const CATEGORIES = [
  "Restaurante", "Barbería", "Limpieza", "Dental", "Inmobiliaria", "Fitness",
  "Construcción", "Belleza", "Legal", "Fotografía", "Retail", "Otro",
];

export function Onboarding({
  open,
  onClose,
  preselectedPlan,
}: {
  open: boolean;
  onClose: () => void;
  preselectedPlan?: string;
}) {
  const { createTenant, slugTaken, settings, enter } = useStore();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<Tenant | null>(null);
  const [account, setAccount] = useState({ owner: "", email: "", pass: "" });
  const [biz, setBiz] = useState({ name: "", category: "Restaurante", city: "", phone: "" });
  const [planId, setPlanId] = useState(preselectedPlan ?? "pro");

  useEffect(() => {
    if (open) setPlanId(preselectedPlan ?? "pro");
  }, [open, preselectedPlan]);

  const slug = useMemo(
    () => slugify(biz.name) || "mi-negocio",
    [biz.name],
  );
  const slugFree = !slugTaken(slug);

  const reset = () => {
    setStep(0);
    setDone(null);
    setAccount({ owner: "", email: "", pass: "" });
    setBiz({ name: "", category: "Restaurante", city: "", phone: "" });
  };

  const close = () => {
    reset();
    onClose();
  };

  const stepValid =
    step === 0
      ? account.owner.trim().length > 1 && /\S+@\S+\.\S+/.test(account.email) && account.pass.length >= 6
      : step === 1
        ? biz.name.trim().length > 1 && slugFree
        : true;

  const finish = () => {
    const t = createTenant({
      name: biz.name.trim(),
      slug,
      category: biz.category,
      city: biz.city.trim(),
      owner: account.owner.trim(),
      email: account.email.trim(),
      planId,
    });
    setDone(t);
    setStep(3);
  };

  const steps = ["Cuenta", "Negocio", "Plan"];

  return (
    <Modal open={open} onClose={close} title={done ? "Tenant creado" : "Crea tu negocio en Telar"} wide>
      {/* stepper */}
      {!done && (
        <div className="flex items-center gap-2 mb-7">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[11.5px] font-bold shrink-0 transition-colors ${
                  i < step ? "bg-moss text-foam" : i === step ? "bg-ink text-mint" : "bg-tx/8 text-mut"
                }`}
              >
                {i < step ? <I name="check" className="w-3.5 h-3.5" /> : i + 1}
              </div>
              <span className={`text-[12.5px] font-semibold ${i === step ? "text-ink" : "text-mut"}`}>{s}</span>
              {i < steps.length - 1 && <div className={`stitch flex-1 ${i < step ? "text-moss" : "text-mut"}`} />}
            </div>
          ))}
        </div>
      )}

      {step === 0 && (
        <div className="space-y-4 anim-fade-up">
          <Field label="Tu nombre">
            <input className={inputCls} placeholder="Mariana López" value={account.owner} onChange={(e) => setAccount({ ...account, owner: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={inputCls} type="email" placeholder="tu@negocio.com" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} />
          </Field>
          <Field label="Contraseña" hint="Mínimo 6 caracteres. Se almacena con hashing bcrypt/argon2 — nunca en texto plano.">
            <input className={inputCls} type="password" placeholder="••••••••" value={account.pass} onChange={(e) => setAccount({ ...account, pass: e.target.value })} />
          </Field>
          <p className="text-[12px] text-mut flex items-center gap-2">
            <I name="mail" className="w-4 h-4 text-moss shrink-0" />
            Te enviaremos un enlace de confirmación antes de crear el tenant.
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4 anim-fade-up">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Nombre del negocio">
              <input className={inputCls} placeholder="La Brasa Restaurante" value={biz.name} onChange={(e) => setBiz({ ...biz, name: e.target.value })} />
            </Field>
            <Field label="Categoría">
              <select className={inputCls} value={biz.category} onChange={(e) => setBiz({ ...biz, category: e.target.value })}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Ciudad">
              <input className={inputCls} placeholder="Austin, TX" value={biz.city} onChange={(e) => setBiz({ ...biz, city: e.target.value })} />
            </Field>
            <Field label="Teléfono">
              <input className={inputCls} placeholder="+1 (555) 000-0000" value={biz.phone} onChange={(e) => setBiz({ ...biz, phone: e.target.value })} />
            </Field>
          </div>
          <Field label="Tu subdominio" hint={slugFree ? "Disponible — se creará automáticamente con SSL." : "Ese subdominio ya existe. Ajusta el nombre del negocio."}>
            <div className="flex items-stretch">
              <input
                className={`${inputCls} rounded-r-none font-mono`}
                value={slug}
                readOnly
              />
              <span className="inline-flex items-center px-3 bg-tx/6 border border-l-0 border-line rounded-r-md font-mono text-[12.5px] text-mut">
                .{settings.baseDomain}
              </span>
            </div>
          </Field>
          <div className={`flex items-center gap-2 text-[12.5px] font-semibold ${slugFree ? "text-moss" : "text-clay"}`}>
            {slugFree ? <I name="check" className="w-4 h-4" /> : <I name="x" className="w-4 h-4" />}
            {slugFree ? `${slug}.${settings.baseDomain} está disponible` : "Subdominio ocupado"}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3 anim-fade-up">
          {PLANS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPlanId(p.id)}
              className={`w-full text-left border rounded-lg p-4 flex items-center justify-between gap-4 transition-all ${
                planId === p.id ? "border-moss bg-foam/40 shadow-lift" : "border-line hover:border-moss/40"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    planId === p.id ? "border-moss bg-moss" : "border-tx/25"
                  }`}
                >
                  {planId === p.id && <I name="check" className="w-3 h-3 text-foam" />}
                </span>
                <div>
                  <div className="font-display font-bold text-ink flex items-center gap-2">
                    {p.name}
                    {p.highlight && <Badge tone="green">Recomendado</Badge>}
                  </div>
                  <div className="text-[12px] text-mut mt-0.5">{p.tagline}</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-display font-bold text-lg text-ink">{money(p.monthly)}</div>
                <div className="text-[11px] text-mut">/mes</div>
              </div>
            </button>
          ))}
          <p className="text-[12px] text-mut">
            Empiezas con {settings.trialDays} días de prueba. El cobro recurrente se activa vía webhook de la pasarela — nunca desde el frontend.
          </p>
        </div>
      )}

      {step === 3 && done && (
        <div className="anim-fade-up">
          <div className="bg-pine rounded-lg p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-mint/15 border border-mint/30 flex items-center justify-center mx-auto">
              <I name="check" className="w-6 h-6 text-mint" />
            </div>
            <h4 className="font-display font-bold text-foam text-xl mt-4">{done.name} ya tiene su espacio</h4>
            <div className="inline-flex items-center gap-2 mt-3 bg-ink/60 border border-mint/20 rounded-md px-4 py-2 font-mono text-[13px] text-mint">
              <I name="lock" className="w-4 h-4" />
              https://{done.slug}.{settings.baseDomain}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-5 text-left">
              {[
                ["Tenant aislado", "done"],
                ["SSL emitido", "done"],
                ["Sitio base", "done"],
                ["Panel listo", "done"],
                ["Cobro", `en ${settings.trialDays}d`],
                ["Dominio propio", "pendiente"],
              ].map(([k, v]) => (
                <div key={k} className="bg-ink/40 rounded-md p-2.5">
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-foam/50">{k}</div>
                  <div className={`text-[12px] font-semibold mt-0.5 ${v === "done" ? "text-mint" : "text-amber"}`}>{v}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button
              onClick={() => enter("tenant", done.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-moss hover:bg-leaf text-card font-semibold text-sm rounded-md px-4 py-2.5 transition-colors"
            >
              Entrar a mi panel <I name="arrow" className="w-4 h-4" />
            </button>
            <button onClick={close} className="px-4 py-2.5 rounded-md border border-line text-sm font-semibold text-mut hover:text-ink hover:border-tx/30 transition-colors">
              Volver al inicio
            </button>
          </div>
        </div>
      )}

      {!done && (
        <div className="flex justify-between mt-7 pt-5 border-t border-line">
          <button
            onClick={() => (step === 0 ? close() : setStep(step - 1))}
            className="px-4 py-2 rounded-md text-sm font-semibold text-mut hover:text-ink transition-colors"
          >
            {step === 0 ? "Cancelar" : "← Atrás"}
          </button>
          <button
            disabled={!stepValid}
            onClick={() => (step === 2 ? finish() : setStep(step + 1))}
            className="inline-flex items-center gap-2 bg-ink hover:bg-pine disabled:opacity-40 disabled:cursor-not-allowed text-mint font-semibold text-sm rounded-md px-5 py-2.5 transition-colors"
          >
            {step === 2 ? "Crear tenant" : "Continuar"} <I name="arrow" className="w-4 h-4" />
          </button>
        </div>
      )}
    </Modal>
  );
}
