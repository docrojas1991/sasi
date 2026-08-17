import { useState } from "react";
import { BorderBeam } from "../components/BorderBeam";
import { I } from "../components/icons";
import { Badge } from "../components/ui";
import { TELAR_MCP_TOOLS, executeMCPTool, type MCPExecutionResult } from "../lib/mcp";
import { useStore } from "../lib/store";

export function AdminMcpViewer() {
  const store = useStore();
  const [selectedTool, setSelectedTool] = useState(TELAR_MCP_TOOLS[0].name);
  const [mcpArgs, setMcpArgs] = useState<string>("{\n  \"status\": \"todos\"\n}");
  const [execResult, setExecResult] = useState<MCPExecutionResult | null>(null);

  const toolDef = TELAR_MCP_TOOLS.find((t) => t.name === selectedTool) ?? TELAR_MCP_TOOLS[0];

  const handleSelectTool = (name: string) => {
    setSelectedTool(name);
    const target = TELAR_MCP_TOOLS.find((t) => t.name === name);
    if (!target) return;
    
    // Auto-fill template arguments
    const sampleArgs: Record<string, any> = {};
    Object.keys(target.parameters.properties).forEach((k) => {
      const prop = target.parameters.properties[k];
      if (prop.enum) sampleArgs[k] = prop.enum[0];
      else if (k === "name") sampleArgs[k] = "Sonrisa Plus Clínica Dental";
      else if (k === "slug") sampleArgs[k] = "sonrisaplus";
      else if (k === "category") sampleArgs[k] = "Salud & Odontología";
      else if (k === "city") sampleArgs[k] = "Madrid";
      else if (k === "email") sampleArgs[k] = "contacto@sonrisaplus.es";
      else if (k === "tenantId") sampleArgs[k] = store.tenants[0]?.id || "t_01";
      else if (k === "businessName") sampleArgs[k] = "La Brasa Gourmet";
      else sampleArgs[k] = "valor_ejemplo";
    });
    setMcpArgs(JSON.stringify(sampleArgs, null, 2));
    setExecResult(null);
  };

  const handleRunTool = () => {
    try {
      const parsed = JSON.parse(mcpArgs);
      const res = executeMCPTool(selectedTool, parsed, store);
      setExecResult(res);
      store.toast(`Herramienta MCP '${selectedTool}' ejecutada`);
    } catch (e: any) {
      setExecResult({
        success: false,
        tool: selectedTool,
        result: null,
        message: `Error de sintaxis JSON en argumentos: ${e.message}`,
      });
    }
  };

  const mcpConfigJson = JSON.stringify(
    {
      mcpServers: {
        telarPlatform: {
          command: "node",
          args: ["/Users/mario/Downloads/workspace/mcp-server.js"],
          env: {
            TELAR_API_KEY: "telar_sk_live_992183",
            TELAR_BASE_URL: `https://${store.settings.baseDomain}`,
          },
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-card border border-line rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <BorderBeam lightColor="#8b5cf6" duration={10} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-moss/20 border border-mint/30 text-mint flex items-center justify-center font-bold">
                <I name="spark" className="w-5 h-5" />
              </span>
              <h2 className="text-2xl font-bold text-[#e7e0ed]">Internal API & MCP Server AI Protocol</h2>
              <Badge tone="dark">v1.0 Ready</Badge>
            </div>
            <p className="text-sm text-[#cbc3d7] max-w-2xl">
              Telar cuenta con un servidor <strong>MCP (Model Context Protocol)</strong> e API interna integrada.
              Las IAs (Claude, Gemini, ChatGPT, Antigravity) pueden consultar métricas, crear nuevos tenants con plantillas Pro, regenerar contenido y procesar leads automáticamente.
            </p>
          </div>

          <div className="flex gap-2">
            <a
              href="#mcp-config"
              className="px-4 py-2.5 rounded-lg text-xs font-bold bg-moss text-white shadow-lift hover:bg-leaf transition-colors flex items-center gap-2"
            >
              📋 Ver mcp_config.json
            </a>
          </div>
        </div>
      </div>

      {/* Interactive MCP Tools Console */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left List of Tools */}
        <div className="lg:col-span-4 bg-card border border-line rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <span className="font-mono text-xs text-mint uppercase tracking-wider font-bold">
              Herramientas MCP Registradas ({TELAR_MCP_TOOLS.length})
            </span>
            <span className="w-2 h-2 rounded-full bg-mint anim-pulse-dot" />
          </div>

          <div className="space-y-2">
            {TELAR_MCP_TOOLS.map((t) => {
              const active = t.name === selectedTool;
              return (
                <button
                  key={t.name}
                  onClick={() => handleSelectTool(t.name)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    active
                      ? "bg-moss/20 border-mint/40 text-white shadow-lift"
                      : "bg-paper/40 border-line/60 text-[#cbc3d7] hover:border-white/20 hover:text-white"
                  }`}
                >
                  <div className="font-mono text-xs font-bold text-mint leading-tight">{t.name}</div>
                  <div className="text-[11.5px] text-[#cbc3d7]/80 line-clamp-2 mt-1">{t.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Execution & Tester Workspace */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-card border border-line rounded-2xl p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-mint">{toolDef.name}</span>
                <span className="font-mono text-xs text-mut">protocol: json-rpc / mcp</span>
              </div>
              <p className="text-xs text-[#cbc3d7] mt-1">{toolDef.description}</p>
            </div>

            {/* Parameters schema */}
            <div className="bg-paper/60 border border-line rounded-xl p-4 space-y-2">
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-mut font-bold">Esquema de Parámetros Requeridos</div>
              <div className="flex flex-wrap gap-2">
                {Object.keys(toolDef.parameters.properties).map((p) => {
                  const req = toolDef.parameters.required.includes(p);
                  return (
                    <span
                      key={p}
                      className={`font-mono text-[11px] px-2.5 py-1 rounded-md border ${
                        req ? "bg-moss/20 text-mint border-mint/30" : "bg-card text-[#cbc3d7] border-line"
                      }`}
                    >
                      {p} {req && "*"}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Argument JSON Editor */}
            <div className="space-y-2">
              <label className="block font-mono text-xs uppercase tracking-wider text-mut font-bold">
                Argumentos de prueba (JSON format)
              </label>
              <textarea
                rows={6}
                value={mcpArgs}
                onChange={(e) => setMcpArgs(e.target.value)}
                className="w-full bg-[#0f0d15] border border-line rounded-xl p-4 font-mono text-xs text-emerald-400 outline-none focus:border-moss transition-colors"
              />
            </div>

            <button
              onClick={handleRunTool}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-moss text-white hover:bg-leaf shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <I name="zap" className="w-4 h-4" />
              Ejecutar Herramienta MCP en Telar Engine →
            </button>
          </div>

          {/* Execution Result Box */}
          {execResult && (
            <div
              className={`rounded-2xl border p-6 space-y-3 ${
                execResult.success ? "bg-emerald-950/20 border-emerald-500/30" : "bg-rose-950/20 border-rose-500/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-bold text-sm ${execResult.success ? "text-emerald-400" : "text-rose-400"}`}>
                  {execResult.success ? "✅ Ejecución Exitosa" : "❌ Error de Ejecución"}
                </span>
                <span className="font-mono text-xs text-mut">{execResult.tool}</span>
              </div>
              <p className="text-xs text-[#e7e0ed]">{execResult.message}</p>

              <div className="bg-[#0f0d15] rounded-xl p-4 overflow-x-auto border border-line">
                <pre className="font-mono text-xs text-emerald-400 whitespace-pre-wrap">
                  {JSON.stringify(execResult.result, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* MCP Config JSON Export */}
          <div id="mcp-config" className="bg-card border border-line rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-mint uppercase tracking-wider font-bold">
                1. Conectar con Agentes IA vía Protocolo MCP (Claude, Gemini, Antigravity)
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(mcpConfigJson);
                  store.toast("¡Configuración MCP copiada al portapapeles!");
                }}
                className="text-xs font-bold text-mint hover:underline"
              >
                Copiar mcp_config.json 📋
              </button>
            </div>
            <p className="text-xs text-[#cbc3d7]">
              Agrega esta configuración a tu asistente IA para permitirle gestionar los sitios web, consultar métricas y recibir leads de Dokploy.
            </p>
            <div className="bg-[#0f0d15] rounded-xl p-4 overflow-x-auto border border-line">
              <pre className="font-mono text-xs text-purple-300">{mcpConfigJson}</pre>
            </div>
          </div>

          {/* Webhook & REST API for OpenAI GPTs / WhatsApp Bots / Voice Agents */}
          <div className="bg-card border border-line rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-amber uppercase tracking-wider font-bold">
                2. Conectar con Chatbots, OpenAI GPTs & Webhooks (REST API en Dokploy)
              </span>
            </div>
            <p className="text-xs text-[#cbc3d7]">
              Para agentes de voz, bots de WhatsApp (Make / N8N / Bapi) o GPTs personalizadas, envía peticiones HTTP POST a la URL de tu despliegue en Dokploy:
            </p>
            <div className="bg-[#0f0d15] rounded-xl p-4 overflow-x-auto border border-line space-y-2">
              <div className="font-mono text-xs text-amber font-bold">POST https://tu-dominio-dokploy.com/api/mcp</div>
              <pre className="font-mono text-xs text-emerald-400">{`// Ejemplo de Payload para insertar un Lead desde un Chatbot IA:
{
  "tool": "telar_add_lead",
  "args": {
    "tenantId": "t_01",
    "name": "Cliente WhatsApp IA",
    "contact": "+34 611 223 344",
    "message": "Reserva solicitada mediante Agente de Voz IA"
  }
}`}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
