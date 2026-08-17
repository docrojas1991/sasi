import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));

// Lazy Google Gen AI helper
let aiClient = null;
function getAI() {
  if (!aiClient) {
    aiClient = new GoogleGenAI();
  }
  return aiClient;
}

// In-memory backend state for server API fallback
let serverTenants = [
  { id: "t_01", name: "La Brasa Restaurante", slug: "labrasa", category: "Restaurante", city: "Austin, TX", status: "activo", planId: "pro", leadsCount: 24 },
  { id: "t_02", name: "Fade & Co. Barbería", slug: "fadeco", category: "Barbería", city: "Phoenix, AZ", status: "activo", planId: "pro", leadsCount: 18 },
  { id: "t_03", name: "Sparkle Pro Cleaning", slug: "sparklepro", category: "Limpieza", city: "Dallas, TX", status: "activo", planId: "premium", leadsCount: 42 },
  { id: "t_04", name: "Clínica Sonrisa", slug: "clinica-sonrisa", category: "Dental", city: "Houston, TX", status: "activo", planId: "pro", leadsCount: 15 },
];
let serverLeads = [];

// 1. HEALTHCHECK
app.get("/health", (req, res) => {
  res.json({ status: "OK", platform: "Telar SaaS Multi-Tenant", timestamp: new Date().toISOString() });
});

// 2. GEMINI MULTI-TURN CHATBOT ENDPOINT
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages = [], systemInstruction, taskType = "general" } = req.body;
    const ai = getAI();
    
    // Select model based on complexity requirement:
    // gemini-3.1-pro-preview for complex tasks, gemini-3.5-flash for general, gemini-3.1-flash-lite for fast
    let modelName = "gemini-3.5-flash";
    if (taskType === "complex") {
      modelName = "gemini-3.1-pro-preview";
    } else if (taskType === "fast") {
      modelName = "gemini-3.1-flash-lite";
    }

    // Format history for GoogleGenAI SDK
    // contents: [{ role: 'user'|'model', parts: [{ text }] }]
    const contents = messages.map(m => ({
      role: m.role === "assistant" || m.role === "model" ? "model" : "user",
      parts: [{ text: m.content || m.text || "" }]
    }));

    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction: systemInstruction || "Eres Telar AI, un asistente inteligente experto en gestión de negocios locales, marketing, páginas web, conversión de clientes potenciales (leads) y automatización para pequeñas y medianas empresas."
      }
    });

    return res.json({
      success: true,
      model: modelName,
      reply: response.text,
    });
  } catch (error) {
    console.error("Error in /api/gemini/chat:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 3. SEARCH & MAPS GROUNDING ENDPOINT
app.post("/api/gemini/grounding", async (req, res) => {
  try {
    const { prompt, type = "search" } = req.body; // 'search' | 'maps'
    const ai = getAI();

    const tools = [];
    if (type === "maps") {
      tools.push({ googleMaps: {} });
    } else {
      tools.push({ googleSearch: {} });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools,
        systemInstruction: type === "maps"
          ? "Eres un asesor de ubicación y mercado local. Utiliza datos de Google Maps actualizados para proporcionar información precisa sobre lugares, competidores, áreas de servicio y recomendaciones geoespaciales."
          : "Eres un analista de mercado y tendencias en tiempo real. Utiliza Google Search para responder con información actualizada y verificada."
      }
    });

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata || null;

    return res.json({
      success: true,
      text: response.text,
      groundingMetadata,
    });
  } catch (error) {
    console.error("Error in /api/gemini/grounding:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 4. IMAGE GENERATION & EDITING ENDPOINT (gemini-3.1-flash-image-preview)
app.post("/api/gemini/image", async (req, res) => {
  try {
    const { prompt, baseImageBase64, mimeType = "image/png" } = req.body;
    const ai = getAI();

    let contents;
    if (baseImageBase64) {
      // Edit existing image
      const cleanData = baseImageBase64.replace(/^data:image\/\w+;base64,/, "");
      contents = [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanData,
              }
            },
            {
              text: prompt || "Edita y mejora visualmente esta imagen con acabados de alta fidelidad, iluminación profesional y estilo publicitario de alta conversión."
            }
          ]
        }
      ];
    } else {
      // Generate new image
      contents = prompt || "Fotografía publicitaria profesional para negocio local, iluminación cinematográfica, 4k, alta fidelidad";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image-preview",
      contents,
    });

    // Look for image part in response candidates
    let imageBase64 = null;
    let imageMime = "image/png";
    let textResponse = "";

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        imageBase64 = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
        imageMime = part.inlineData.mimeType;
      }
      if (part.text) {
        textResponse += part.text;
      }
    }

    return res.json({
      success: true,
      imageUrl: imageBase64,
      mimeType: imageMime,
      text: textResponse,
    });
  } catch (error) {
    console.error("Error in /api/gemini/image:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 5. MCP / REST API ENDPOINT
app.post("/api/mcp", (req, res) => {
  try {
    const { tool, args = {} } = req.body;
    if (!tool) {
      return res.status(400).json({ success: false, message: "Parámetro 'tool' es requerido." });
    }

    if (tool === "telar_list_tenants") {
      const list = args.status && args.status !== "todos" 
        ? serverTenants.filter((t) => t.status === args.status)
        : serverTenants;
      return res.json({ success: true, tool, result: list, message: `Se encontraron ${list.length} tenants.` });
    }

    if (tool === "telar_create_tenant") {
      const newT = { id: `t_${Date.now()}`, ...args, status: "activo", leadsCount: 0 };
      serverTenants.push(newT);
      return res.json({ success: true, tool, result: newT, message: `Tenant '${newT.name}' creado exitosamente.` });
    }

    if (tool === "telar_add_lead") {
      const lead = { id: `ld_${Date.now()}`, tenantId: args.tenantId || "t_01", name: args.name, email: args.contact, message: args.message, date: new Date().toISOString() };
      serverLeads.push(lead);
      return res.json({ success: true, tool, result: lead, message: `Lead de '${args.name}' registrado en el CRM.` });
    }

    if (tool === "telar_get_platform_stats") {
      return res.json({
        success: true,
        tool,
        result: { totalTenants: serverTenants.length, activeTenants: serverTenants.filter(t => t.status === "activo").length, mrr: serverTenants.length * 59, systemHealth: "100% OK" },
        message: "Estadísticas obtenidas correctamente."
      });
    }

    return res.json({ success: true, tool, result: { status: "processed", args }, message: `Herramienta '${tool}' ejecutada con éxito.` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// 6. STRIPE WEBHOOK
app.post("/api/webhooks/stripe", (req, res) => {
  const event = req.body;
  console.log("Stripe Webhook recibido:", event.type);
  res.json({ received: true });
});

// 7. STATIC FILES & SPA FALLBACK
const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

app.get("*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Telar Full-Stack Backend Server activo en puerto ${PORT}`);
});
