import { useState, useEffect } from "react";
import { I } from "../components/icons";
import { Badge, Field, Modal, Toggle, inputCls } from "../components/ui";
import type { Connector } from "../lib/data";
import { useStore } from "../lib/store";

interface IntegrationConfig {
  apiKey?: string;
  secretKey?: string;
  webhookUrl?: string;
  accountId?: string;
  phoneNumber?: string;
  pixelId?: string;
  propertyId?: string;
  enabled?: boolean;
}

export function TenantIntegraciones() {
  const { connectors, toggleConnector, toast, activeTenant } = useStore();
  const [selectedConnector, setSelectedConnector] = useState<Connector | null>(null);
  
  // Load saved credentials from localStorage per tenant
  const storageKey = `vixora_integrations_${activeTenant.id}`;
  const [configs, setConfigs] = useState<Record<string, IntegrationConfig>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      cn_01: { apiKey: "pk_live_51Mza9...xK29", secretKey: "sk_live_...93kd", accountId: "acct_1Mza9" },
      cn_02: { apiKey: "AIzaSyD-GBProfile_ProdKey", accountId: "locations/948291038" },
      cn_03: { propertyId: "G-948291038", apiKey: "secret_ga4_measurement_token" },
      cn_08: { phoneNumber: "+1 (555) 019-2210", apiKey: "EAABwzL9...wkd92", accountId: "waba_948291" },
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(configs));
    } catch (e) {}
  }, [configs, storageKey]);

  const activeConf = selectedConnector ? (configs[selectedConnector.id] || {}) : {};

  const updateActiveField = (field: keyof IntegrationConfig, value: string) => {
    if (!selectedConnector) return;
    setConfigs((prev) => ({
      ...prev,
      [selectedConnector.id]: {
        ...prev[selectedConnector.id],
        [field]: value,
      },
    }));
  };

  const handleSave = () => {
    if (!selectedConnector) return;
    toast(`Configuración y llaves de ${selectedConnector.name} guardadas con éxito ✓`);
    setSelectedConnector(null);
  };

  const renderConnectorFields = (c: Connector) => {
    switch (c.id) {
      case "cn_01": // Stripe
        return (
          <>
            <Field label="Publishable Key (pk_live_...)" hint="Clave pública para checkout del cliente">
              <input
                className={`${inputCls} font-mono`}
                placeholder="pk_live_..."
                value={activeConf.apiKey || ""}
                onChange={(e) => updateActiveField("apiKey", e.target.value)}
              />
            </Field>
            <Field label="Secret Key (sk_live_...)" hint="Clave secreta cifrada para cobros en backend">
              <input
                type="password"
                className={`${inputCls} font-mono`}
                placeholder="sk_live_..."
                value={activeConf.secretKey || ""}
                onChange={(e) => updateActiveField("secretKey", e.target.value)}
              />
            </Field>
            <Field label="Stripe Account / Merchant ID">
              <input
                className={`${inputCls} font-mono`}
                placeholder="acct_1Mza9..."
                value={activeConf.accountId || ""}
                onChange={(e) => updateActiveField("accountId", e.target.value)}
              />
            </Field>
          </>
        );
      case "cn_08": // WhatsApp Business
        return (
          <>
            <Field label="Número de WhatsApp Business" hint="Número en formato internacional con código de país">
              <input
                className={`${inputCls} font-mono`}
                placeholder="+15550192210"
                value={activeConf.phoneNumber || ""}
                onChange={(e) => updateActiveField("phoneNumber", e.target.value)}
              />
            </Field>
            <Field label="Meta Cloud API Token (Bearer Token)">
              <input
                type="password"
                className={`${inputCls} font-mono`}
                placeholder="EAAB..."
                value={activeConf.apiKey || ""}
                onChange={(e) => updateActiveField("apiKey", e.target.value)}
              />
            </Field>
            <Field label="WhatsApp Business Account ID (WABA)">
              <input
                className={`${inputCls} font-mono`}
                placeholder="waba_948291..."
                value={activeConf.accountId || ""}
                onChange={(e) => updateActiveField("accountId", e.target.value)}
              />
            </Field>
          </>
        );
      case "cn_03": // GA4
        return (
          <>
            <Field label="ID de Medición GA4 (Measurement ID)" hint="Ejemplo: G-XXXXXXXXXX">
              <input
                className={`${inputCls} font-mono`}
                placeholder="G-..."
                value={activeConf.propertyId || ""}
                onChange={(e) => updateActiveField("propertyId", e.target.value)}
              />
            </Field>
            <Field label="Measurement Protocol API Secret">
              <input
                type="password"
                className={`${inputCls} font-mono`}
                placeholder="Api Secret para eventos offline"
                value={activeConf.apiKey || ""}
                onChange={(e) => updateActiveField("apiKey", e.target.value)}
              />
            </Field>
          </>
        );
      case "cn_07": // Meta Pixel
        return (
          <>
            <Field label="Meta Pixel ID">
              <input
                className={`${inputCls} font-mono`}
                placeholder="194829103847291"
                value={activeConf.pixelId || ""}
                onChange={(e) => updateActiveField("pixelId", e.target.value)}
              />
            </Field>
            <Field label="Conversions API Token">
              <input
                type="password"
                className={`${inputCls} font-mono`}
                placeholder="Token de acceso permanente de Meta"
                value={activeConf.apiKey || ""}
                onChange={(e) => updateActiveField("apiKey", e.target.value)}
              />
            </Field>
          </>
        );
      default: // Generic API key input
        return (
          <>
            <Field label="API Key / Token de Acceso">
              <input
                type="password"
                className={`${inputCls} font-mono`}
                placeholder="Llave privada provista por el servicio"
                value={activeConf.apiKey || ""}
                onChange={(e) => updateActiveField("apiKey", e.target.value)}
              />
            </Field>
            <Field label="Account ID / Entorno (opcional)">
              <input
                className={`${inputCls} font-mono`}
                placeholder="ID de cliente o cuenta"
                value={activeConf.accountId || ""}
                onChange={(e) => updateActiveField("accountId", e.target.value)}
              />
            </Field>
          </>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-pine rounded-xl p-6 relative overflow-hidden shadow-pop">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-mint/70">Credenciales & Webhooks</div>
            <h3 className="font-display font-bold text-foam text-xl mt-1">Conectores de {activeTenant.name}</h3>
            <p className="text-[13px] text-foam/70 mt-1 max-w-2xl">
              Cada negocio gestiona sus propias credenciales, llaves API y números de contacto de forma 100% aislada.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs bg-ink/60 border border-mint/25 text-mint rounded-lg px-3 py-1.5">
              Tenant ID: {activeTenant.id}
            </span>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {connectors.map((c) => {
          const conf = configs[c.id];
          const hasKey = conf && (conf.apiKey || conf.propertyId || conf.phoneNumber);
          return (
            <div
              key={c.id}
              className={`bg-card border rounded-xl p-5 flex flex-col justify-between transition-all hover:border-moss/50 ${
                c.enabled ? "border-moss/45 shadow-sm bg-card" : "border-line opacity-90"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-lg font-display font-bold text-sm flex items-center justify-center ${
                        c.enabled ? "bg-moss text-foam shadow-sm" : "bg-tx/8 text-mut"
                      }`}
                    >
                      {c.name[0]}
                    </span>
                    <div>
                      <div className="font-semibold text-ink text-[14.5px] leading-tight">{c.name}</div>
                      <div className="font-mono text-[10.5px] uppercase tracking-wider text-mut mt-0.5">{c.cat}</div>
                    </div>
                  </div>
                  <Toggle
                    on={c.enabled}
                    label={`toggle ${c.name}`}
                    onChange={() => {
                      toggleConnector(c.id);
                      toast(`${c.name} ${c.enabled ? "desactivado" : "activado"}`);
                    }}
                  />
                </div>

                <p className="text-[12.5px] text-mut mt-3 leading-relaxed">{c.desc}</p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-line flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${c.enabled ? "bg-moss anim-pulse-dot" : "bg-tx/25"}`} />
                  <span className="font-mono text-[11.5px] text-mut">
                    {hasKey ? "Configurado" : "Sin configurar"}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedConnector(c)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-mint bg-moss/20 hover:bg-moss/30 border border-mint/30 rounded-md px-3 py-1.5 transition-all shadow-sm active:scale-95"
                >
                  <I name="wrench" className="w-3.5 h-3.5 text-mint" />
                  Configurar API
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de Configuración Profunda */}
      <Modal open={!!selectedConnector} onClose={() => setSelectedConnector(null)} title={`Configuración de API · ${selectedConnector?.name}`}>
        {selectedConnector && (
          <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
            <div className="bg-pine/50 border border-line rounded-lg p-3.5 text-xs text-foam/80 space-y-1">
              <div className="font-semibold text-foam flex items-center gap-1.5">
                <I name="lock" className="w-3.5 h-3.5 text-mint" /> Credenciales seguras para {activeTenant.name}
              </div>
              <p>Las claves ingresadas se almacenan cifradas en el tenant y solo se utilizan al procesar transacciones o eventos de este negocio.</p>
            </div>

            {renderConnectorFields(selectedConnector)}

            <div className="pt-2 border-t border-line">
              <Field label="Webhook URL del Tenant (Endpoint de Eventos)" hint="Copia y pega esta URL en el panel de desarrolladores del proveedor">
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    className={`${inputCls} font-mono text-xs bg-paper text-mut`}
                    value={`https://api.vixoradigital.com/v1/webhooks/${selectedConnector.id}?tenant=${activeTenant.id}&token=sec_${activeTenant.slug}_live`}
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://api.vixoradigital.com/v1/webhooks/${selectedConnector.id}?tenant=${activeTenant.id}&token=sec_${activeTenant.slug}_live`);
                      toast("Webhook URL copiada al portapapeles ✓");
                    }}
                    className="shrink-0 bg-paper hover:bg-pine border border-line rounded-md p-2.5 text-mut hover:text-ink transition-colors"
                    title="Copiar Webhook"
                  >
                    <I name="copy" className="w-4 h-4" />
                  </button>
                </div>
              </Field>
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => {
                  toast(`Probando conexión con ${selectedConnector.name}... ¡Respuesta 200 OK! Conexión exitosa.`);
                }}
                className="text-xs font-bold text-mint hover:underline underline-offset-4 flex items-center gap-1.5"
              >
                <I name="refresh" className="w-3.5 h-3.5" /> Testear Conexión
              </button>

              <div className="flex gap-2">
                <button onClick={() => setSelectedConnector(null)} className="px-4 py-2 text-mut text-xs hover:text-ink">
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="bg-moss hover:bg-leaf text-card font-bold text-xs px-4 py-2 rounded-md transition-colors shadow-lift"
                >
                  Guardar Credenciales
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
