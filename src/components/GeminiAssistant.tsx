import { useState, useEffect, useRef } from "react";
import { I } from "./icons";
import { useStore } from "../lib/store";

interface GeminiAssistantProps {
  tenantContext?: {
    name: string;
    category: string;
    city: string;
    leadsCount: number;
    planId: string;
  };
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  grounding?: {
    type: "search" | "maps";
    sources?: Array<{ title?: string; url?: string; snippet?: string }>;
  };
  generatedImage?: string;
}

export function GeminiAssistant({ tenantContext }: GeminiAssistantProps) {
  const { activeTenant, toast } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "maps" | "images">("chat");
  
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m_0",
      role: "assistant",
      content: `¡Hola! Soy tu copiloto de Inteligencia Artificial en Telar. Puedo ayudarte con copywriting persuasivo, análisis de mercado y competidores con Google Maps & Search, y generación o edición de imágenes para ${activeTenant?.name || "tu negocio"}. ¿En qué empezamos hoy?`,
      timestamp: "Ahora",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [taskComplexity, setTaskComplexity] = useState<"general" | "complex" | "fast">("general");

  // Maps / Search Grounding state
  const [groundingQuery, setGroundingQuery] = useState("");
  const [groundingMode, setGroundingMode] = useState<"maps" | "search">("maps");
  const [groundingLoading, setGroundingLoading] = useState(false);
  const [groundingResult, setGroundingResult] = useState<string | null>(null);

  // Image Generation / Edit state
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [uploadedBaseImg, setUploadedBaseImg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Handle Multi-turn Chat
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isTyping) return;

    const userText = inputMessage.trim();
    setInputMessage("");

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      const systemInstruction = `Eres Telar AI, un estratega digital de élite para el negocio '${activeTenant?.name || "Pyme"}' (Rubro: ${activeTenant?.category || "Servicios"}, Ciudad: ${activeTenant?.city || "Local"}). Ayuda con planes de marketing, conversión de leads, automatizaciones y redacción comercial de alto impacto. Responde en español de forma concisa, profesional y estructurada con viñetas cuando sea apropiado.`;

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          systemInstruction,
          taskType: taskComplexity,
        }),
      });

      const data = await response.json();

      if (data.success && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_${Date.now() + 1}`,
            role: "assistant",
            content: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        throw new Error(data.error || "No se pudo obtener respuesta del modelo.");
      }
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_${Date.now() + 1}`,
          role: "assistant",
          content: `Lo siento, ocurrió un error al consultar el asistente: ${err.message || "Verifica la conexión del servidor"}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Handle Maps & Search Grounding
  const handleGrounding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groundingQuery.trim() || groundingLoading) return;

    setGroundingLoading(true);
    setGroundingResult(null);

    try {
      const response = await fetch("/api/gemini/grounding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: groundingQuery,
          type: groundingMode,
        }),
      });

      const data = await response.json();
      if (data.success && data.text) {
        setGroundingResult(data.text);
        toast(`Información de ${groundingMode === "maps" ? "Google Maps" : "Google Search"} obtenida`);
      } else {
        throw new Error(data.error || "No se recibieron resultados");
      }
    } catch (err: any) {
      toast(`Error en consulta: ${err.message}`);
    } finally {
      setGroundingLoading(false);
    }
  };

  // Handle Image Generation / Editing
  const handleImageGen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim() && !uploadedBaseImg) return;

    setImageLoading(true);
    try {
      const response = await fetch("/api/gemini/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imagePrompt,
          baseImageBase64: uploadedBaseImg,
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        setGeneratedImg(data.imageUrl);
        toast("Imagen generada con éxito con Gemini");
      } else if (data.text) {
        toast("Respuesta de imagen procesada");
      } else {
        throw new Error(data.error || "No se generó imagen");
      }
    } catch (err: any) {
      toast(`Error al procesar imagen: ${err.message}`);
    } finally {
      setImageLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedBaseImg(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        id="gemini-assistant-fab"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[110] flex items-center gap-2.5 px-4 py-3 bg-moss hover:bg-leaf text-white font-semibold rounded-full shadow-[0_10px_30px_rgba(139,92,246,0.4)] border border-mint/40 transition-all hover:scale-105"
        title="Abrir Asistente IA Gemini"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-mint animate-pulse" />
        <I name="sparkles" className="w-5 h-5 text-mint" />
        <span className="text-sm font-bold tracking-wide">Gemini Copilot</span>
      </button>

      {/* Assistant Modal Window */}
      {isOpen && (
        <div
          id="gemini-assistant-panel"
          className="fixed bottom-24 right-4 sm:right-6 w-[95vw] sm:w-[480px] h-[640px] max-h-[82vh] bg-card border border-pine2 rounded-2xl shadow-pop flex flex-col z-[120] overflow-hidden anim-fade-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-paper/90 border-b border-line">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-moss/25 border border-mint/30 flex items-center justify-center text-mint font-bold">
                <I name="sparkles" className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-tx flex items-center gap-2">
                  Gemini Multi-Modal Copilot
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-moss/30 text-mint border border-mint/20">
                    Pro
                  </span>
                </h4>
                <p className="text-[11px] text-mut truncate max-w-[240px]">
                  {activeTenant?.name || "Telar Platform"} · {activeTenant?.category || "SaaS"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-mut hover:text-white rounded-lg hover:bg-pine2 transition-colors"
                title="Cerrar ventana"
              >
                <I name="close" className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-paper/60 border-b border-line px-3 pt-2 gap-2 text-xs">
            <button
              onClick={() => setActiveTab("chat")}
              className={`pb-2 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "chat"
                  ? "border-mint text-mint"
                  : "border-transparent text-mut hover:text-tx"
              }`}
            >
              <I name="chat" className="w-3.5 h-3.5" />
              Chat Asistente
            </button>
            <button
              onClick={() => setActiveTab("maps")}
              className={`pb-2 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "maps"
                  ? "border-mint text-mint"
                  : "border-transparent text-mut hover:text-tx"
              }`}
            >
              <I name="pin" className="w-3.5 h-3.5" />
              Google Maps & Search
            </button>
            <button
              onClick={() => setActiveTab("images")}
              className={`pb-2 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "images"
                  ? "border-mint text-mint"
                  : "border-transparent text-mut hover:text-tx"
              }`}
            >
              <I name="eye" className="w-3.5 h-3.5" />
              Imágenes IA
            </button>
          </div>

          {/* TAB 1: MULTI-TURN CHAT */}
          {activeTab === "chat" && (
            <div className="flex-1 flex flex-col h-full overflow-hidden bg-paper/40">
              {/* Complexity selector */}
              <div className="flex items-center justify-between px-4 py-1.5 bg-card/60 border-b border-line text-[11px] text-mut">
                <span>Modo de Respuesta:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setTaskComplexity("fast")}
                    className={`px-2 py-0.5 rounded transition-colors ${
                      taskComplexity === "fast" ? "bg-moss text-white font-bold" : "hover:bg-pine2"
                    }`}
                    title="Usa gemini-3.1-flash-lite para respuestas ultra rápidas"
                  >
                    Rápido (Flash-Lite)
                  </button>
                  <button
                    onClick={() => setTaskComplexity("general")}
                    className={`px-2 py-0.5 rounded transition-colors ${
                      taskComplexity === "general" ? "bg-moss text-white font-bold" : "hover:bg-pine2"
                    }`}
                    title="Usa gemini-3.5-flash equilibrado"
                  >
                    General (3.5 Flash)
                  </button>
                  <button
                    onClick={() => setTaskComplexity("complex")}
                    className={`px-2 py-0.5 rounded transition-colors ${
                      taskComplexity === "complex" ? "bg-moss text-white font-bold" : "hover:bg-pine2"
                    }`}
                    title="Usa gemini-3.1-pro-preview para razonamiento complejo y auditoría"
                  >
                    Avanzado (Pro)
                  </button>
                </div>
              </div>

              {/* Messages thread */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        m.role === "user"
                          ? "bg-moss text-white rounded-br-none shadow-md"
                          : "bg-card border border-line text-tx rounded-bl-none shadow-sm"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                    <span className="text-[10px] text-mut/70 mt-1 px-1">{m.timestamp}</span>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex items-center gap-1.5 text-xs text-mint bg-card border border-line px-3 py-2 rounded-xl w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-mint animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-mint animate-bounce delay-150" />
                    <span className="w-1.5 h-1.5 rounded-full bg-mint animate-bounce delay-300" />
                    <span className="ml-1 text-[11px] text-mut">Gemini está pensando...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick suggestion pills */}
              <div className="px-3 py-1.5 flex gap-1.5 overflow-x-auto text-[11px] no-scrollbar">
                <button
                  onClick={() => {
                    setInputMessage("Redacta un titular SEO persuasivo y una oferta irresistible para nuestra página web.");
                  }}
                  className="shrink-0 px-2.5 py-1 bg-card hover:bg-pine2 border border-line rounded-full text-mut hover:text-tx transition-colors"
                >
                  ✨ Oferta irresistible
                </button>
                <button
                  onClick={() => {
                    setInputMessage("¿Cómo puedo aumentar la tasa de conversión de mis leads recibidos esta semana?");
                  }}
                  className="shrink-0 px-2.5 py-1 bg-card hover:bg-pine2 border border-line rounded-full text-mut hover:text-tx transition-colors"
                >
                  📈 Optimizar leads
                </button>
                <button
                  onClick={() => {
                    setInputMessage("Genera un guión de seguimiento por WhatsApp para contactar a nuevos clientes.");
                  }}
                  className="shrink-0 px-2.5 py-1 bg-card hover:bg-pine2 border border-line rounded-full text-mut hover:text-tx transition-colors"
                >
                  💬 Guion WhatsApp
                </button>
              </div>

              {/* Input box */}
              <form onSubmit={handleSendMessage} className="p-3 bg-card border-t border-line flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Pregúntale a Gemini sobre tu negocio o estrategia..."
                  className="flex-1 bg-paper border border-line focus:border-mint/60 rounded-xl px-3.5 py-2 text-xs text-tx outline-none transition-colors"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isTyping}
                  className="px-4 py-2 bg-moss hover:bg-leaf disabled:opacity-40 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center"
                >
                  <I name="arrowR" className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: GOOGLE MAPS & SEARCH GROUNDING */}
          {activeTab === "maps" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-paper/40">
              <div className="bg-card border border-line rounded-xl p-3.5 text-xs text-mut">
                <div className="flex items-center gap-2 mb-1.5 text-tx font-bold">
                  <I name="pin" className="w-4 h-4 text-amber" />
                  <span>Grounding con Google Maps y Google Search</span>
                </div>
                <p>
                  Obtén datos actualizados y reales del mercado local, competidores cercanos, áreas de cobertura o tendencias comerciales usando la herramienta oficial de Maps y Search.
                </p>
              </div>

              <div className="flex bg-card border border-line rounded-lg p-1 text-xs">
                <button
                  onClick={() => {
                    setGroundingMode("maps");
                    setGroundingQuery(`Principales competidores y zonas de alta afluencia para un negocio de ${activeTenant?.category || "restaurante"} en ${activeTenant?.city || "Madrid"}`);
                  }}
                  className={`flex-1 py-1.5 rounded-md font-semibold transition-all ${
                    groundingMode === "maps" ? "bg-moss text-white" : "text-mut hover:text-tx"
                  }`}
                >
                  📍 Google Maps Grounding
                </button>
                <button
                  onClick={() => {
                    setGroundingMode("search");
                    setGroundingQuery(`Tendencias de precios y estrategias de marketing 2026 para rubro ${activeTenant?.category || "servicios"}`);
                  }}
                  className={`flex-1 py-1.5 rounded-md font-semibold transition-all ${
                    groundingMode === "search" ? "bg-moss text-white" : "text-mut hover:text-tx"
                  }`}
                >
                  🔍 Google Search Grounding
                </button>
              </div>

              <form onSubmit={handleGrounding} className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-mut mb-1">
                    Consulta a realizar ({groundingMode === "maps" ? "Geolocalización y Negocios" : "Tendencias Web en Vivo"}):
                  </label>
                  <textarea
                    value={groundingQuery}
                    onChange={(e) => setGroundingQuery(e.target.value)}
                    rows={3}
                    placeholder="Ej: Lugares populares para comer cerca del centro, valoración promedio de barberías..."
                    className="w-full bg-paper border border-line focus:border-mint/60 rounded-xl p-2.5 text-xs text-tx outline-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!groundingQuery.trim() || groundingLoading}
                  className="w-full py-2.5 bg-moss hover:bg-leaf disabled:opacity-40 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {groundingLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Consultando {groundingMode === "maps" ? "Google Maps..." : "Google Search..."}
                    </>
                  ) : (
                    <>
                      <I name="search" className="w-3.5 h-3.5" />
                      Analizar con {groundingMode === "maps" ? "Google Maps" : "Google Search"}
                    </>
                  )}
                </button>
              </form>

              {groundingResult && (
                <div className="bg-card border border-mint/30 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-mint font-bold">
                    <span>Resultado de Análisis en Vivo:</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-moss/20">Verificado</span>
                  </div>
                  <div className="text-tx leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {groundingResult}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: IMAGE GENERATION & EDITING */}
          {activeTab === "images" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-paper/40">
              <div className="bg-card border border-line rounded-xl p-3.5 text-xs text-mut">
                <div className="flex items-center gap-2 mb-1 text-tx font-bold">
                  <I name="eye" className="w-4 h-4 text-mint" />
                  <span>Estudio Visual con Gemini Flash Image</span>
                </div>
                <p>
                  Genera imágenes publicitarias o edita fotografías para banners, catálogo de productos y cabeceras de tu sitio web usando <code className="font-mono text-mint">gemini-3.1-flash-image-preview</code>.
                </p>
              </div>

              <form onSubmit={handleImageGen} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-mut mb-1">
                    Instrucción / Prompt Visual:
                  </label>
                  <textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    rows={2}
                    placeholder="Ej: Fotografía publicitaria de platillos gourmet en mesa de madera rústica, iluminación de restaurante cálido..."
                    className="w-full bg-paper border border-line focus:border-mint/60 rounded-xl p-2.5 text-xs text-tx outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-mut mb-1">
                    (Opcional) Subir imagen para editar / estilizar:
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="w-full text-xs text-mut file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-moss file:text-white hover:file:bg-leaf cursor-pointer"
                  />
                  {uploadedBaseImg && (
                    <div className="mt-2 flex items-center gap-2">
                      <img
                        src={uploadedBaseImg}
                        alt="Preview para edición"
                        className="w-12 h-12 object-cover rounded-lg border border-line"
                      />
                      <button
                        type="button"
                        onClick={() => setUploadedBaseImg(null)}
                        className="text-[11px] text-clay hover:underline"
                      >
                        Remover imagen
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={(!imagePrompt.trim() && !uploadedBaseImg) || imageLoading}
                  className="w-full py-2.5 bg-moss hover:bg-leaf disabled:opacity-40 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {imageLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Procesando con Gemini Image...
                    </>
                  ) : (
                    <>
                      <I name="sparkles" className="w-3.5 h-3.5" />
                      {uploadedBaseImg ? "Editar y Mejorar Imagen" : "Generar Nueva Imagen"}
                    </>
                  )}
                </button>
              </form>

              {generatedImg && (
                <div className="bg-card border border-mint/30 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-mint">
                    <span>Imagen Generada:</span>
                    <a
                      href={generatedImg}
                      download="gemini_banner.png"
                      className="text-[11px] px-2 py-1 rounded bg-pine2 text-tx hover:text-white"
                    >
                      Descargar
                    </a>
                  </div>
                  <img
                    src={generatedImg}
                    alt="Generada por Gemini"
                    className="w-full max-h-60 object-cover rounded-lg border border-line"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
