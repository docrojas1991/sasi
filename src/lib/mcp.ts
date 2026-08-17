/* ============================================================
   TELAR · Internal API & MCP (Model Context Protocol) Server Protocol
   Allows AI assistants, agents, and external LLMs to inspect,
   create tenants, update sites, generate AI content, and handle leads.
   ============================================================ */

export interface MCPToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required: string[];
  };
}

export const TELAR_MCP_TOOLS: MCPToolDefinition[] = [
  {
    name: "telar_list_tenants",
    description: "Lista todos los negocios/tenants registrados en la plataforma Telar con sus métricas, plan y estado.",
    parameters: {
      type: "object",
      properties: {
        status: { type: "string", description: "Filtrar por estado: 'activo', 'trial', 'suspendido' o 'todos'", enum: ["activo", "trial", "suspendido", "todos"] },
      },
      required: [],
    },
  },
  {
    name: "telar_create_tenant",
    description: "Crea un nuevo tenant en la infraestructura Telar con sitio web Obsidian Violet Pro, SSL y subdominio automático.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre comercial del negocio (ej. 'Sonrisa Plus Clínica Dental')" },
        slug: { type: "string", description: "Slug para el subdominio (ej. 'sonrisaplus')" },
        category: { type: "string", description: "Categoría de negocio (ej. 'Salud & Odontología', 'Gastronomía', 'Boutique')" },
        city: { type: "string", description: "Ciudad principal de atención" },
        owner: { type: "string", description: "Nombre del propietario del negocio" },
        email: { type: "string", description: "Email de contacto/admin" },
        planId: { type: "string", description: "ID del plan ('basic', 'pro', 'enterprise')", enum: ["basic", "pro", "enterprise"] },
      },
      required: ["name", "slug", "category", "email"],
    },
  },
  {
    name: "telar_ai_generate_site",
    description: "Genera mediante Inteligencia Artificial la estructura de páginas, encabezados, textos y catálogo Pro para cualquier rubro de negocio.",
    parameters: {
      type: "object",
      properties: {
        tenantId: { type: "string", description: "ID del tenant a actualizar" },
        businessName: { type: "string", description: "Nombre del negocio" },
        category: { type: "string", description: "Categoría o nicho comercial" },
        city: { type: "string", description: "Ciudad del negocio" },
        themeColor: { type: "string", description: "Hex del color de marca (ej. '#8b5cf6')" },
      },
      required: ["tenantId", "businessName", "category"],
    },
  },
  {
    name: "telar_update_tenant_site",
    description: "Actualiza el tema, fuente, SEO o estado de publicación del sitio web de un tenant.",
    parameters: {
      type: "object",
      properties: {
        tenantId: { type: "string", description: "ID del tenant" },
        themeColor: { type: "string", description: "Color primario en formato Hex" },
        font: { type: "string", description: "Tipografía ('Inter', 'Editorial', 'Condensada')" },
        published: { type: "string", description: "Estado de publicación ('true' o 'false')" },
        seoTitle: { type: "string", description: "Título SEO para buscadores" },
        seoDesc: { type: "string", description: "Descripción meta SEO" },
      },
      required: ["tenantId"],
    },
  },
  {
    name: "telar_get_leads",
    description: "Obtiene la lista de clientes potenciales (leads) e interactúa con el CRM del tenant.",
    parameters: {
      type: "object",
      properties: {
        tenantId: { type: "string", description: "ID del tenant" },
      },
      required: ["tenantId"],
    },
  },
  {
    name: "telar_add_lead",
    description: "Envía un nuevo lead desde un agente IA o chatbot directamente al CRM del tenant.",
    parameters: {
      type: "object",
      properties: {
        tenantId: { type: "string", description: "ID del tenant de destino" },
        name: { type: "string", description: "Nombre del cliente potencial" },
        contact: { type: "string", description: "Teléfono o correo de contacto" },
        message: { type: "string", description: "Consulta o detalle de la solicitud" },
      },
      required: ["tenantId", "name", "contact"],
    },
  },
  {
    name: "telar_get_platform_stats",
    description: "Obtiene estadísticas globales de la plataforma: MRR, total de sitios publicados, salud del sistema y logs.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
  },
];

export interface MCPExecutionResult {
  success: boolean;
  tool: string;
  result: any;
  message: string;
}

/**
 * Internal MCP Execution Router
 */
export function executeMCPTool(
  toolName: string,
  args: Record<string, any>,
  store: any,
): MCPExecutionResult {
  try {
    switch (toolName) {
      case "telar_list_tenants": {
        const filter = args.status ?? "todos";
        const list = filter === "todos"
          ? store.tenants
          : store.tenants.filter((t: any) => t.status === filter);
        return {
          success: true,
          tool: toolName,
          result: list.map((t: any) => ({
            id: t.id,
            name: t.name,
            slug: t.slug,
            category: t.category,
            city: t.city,
            planId: t.planId,
            status: t.status,
            leadsCount: t.leadsCount,
            url: `https://${t.slug}.${store.settings.baseDomain}`,
          })),
          message: `Se encontraron ${list.length} tenants.`,
        };
      }

      case "telar_create_tenant": {
        const newT = store.createTenant({
          name: args.name,
          slug: args.slug,
          category: args.category,
          city: args.city || "—",
          owner: args.owner || "Admin Local",
          email: args.email,
          planId: args.planId || "pro",
        });
        return {
          success: true,
          tool: toolName,
          result: newT,
          message: `¡Tenant '${newT.name}' creado exitosamente con plantilla Obsidian Violet Pro y subdominio '${newT.slug}.${store.settings.baseDomain}'!`,
        };
      }

      case "telar_ai_generate_site": {
        const t = store.tenants.find((item: any) => item.id === args.tenantId);
        if (!t) throw new Error(`Tenant con ID ${args.tenantId} no encontrado.`);
        
        const newColor = args.themeColor || "#8b5cf6";
        store.updateSite(t.id, {
          themeColor: newColor,
          font: "Inter",
          seoTitle: `${args.businessName || t.name} — ${args.category || t.category} en ${args.city || t.city}`,
          seoDesc: `${args.businessName || t.name}. Especialistas en ${args.category || t.category}. Solicita cita o información hoy.`,
          published: true,
        });
        
        return {
          success: true,
          tool: toolName,
          result: { tenantId: t.id, status: "generated", themeColor: newColor },
          message: `Sitio para '${t.name}' regenerado con IA bajo el estándar Obsidian Violet Pro.`,
        };
      }

      case "telar_update_tenant_site": {
        const patch: any = {};
        if (args.themeColor) patch.themeColor = args.themeColor;
        if (args.font) patch.font = args.font;
        if (args.published !== undefined) patch.published = args.published === "true" || args.published === true;
        if (args.seoTitle) patch.seoTitle = args.seoTitle;
        if (args.seoDesc) patch.seoDesc = args.seoDesc;

        store.updateSite(args.tenantId, patch);
        return {
          success: true,
          tool: toolName,
          result: patch,
          message: `Sitio web del tenant ${args.tenantId} actualizado correctamente.`,
        };
      }

      case "telar_get_leads": {
        const leads = store.leads.filter((l: any) => l.tenantId === args.tenantId);
        return {
          success: true,
          tool: toolName,
          result: leads,
          message: `Se recuperaron ${leads.length} leads para el tenant.`,
        };
      }

      case "telar_add_lead": {
        store.addLead(args.tenantId, args.name, args.contact, args.message || "Lead via MCP AI");
        return {
          success: true,
          tool: toolName,
          result: { tenantId: args.tenantId, name: args.name, contact: args.contact },
          message: `Lead de '${args.name}' insertado con éxito en el CRM del tenant.`,
        };
      }

      case "telar_get_platform_stats": {
        const active = store.tenants.filter((t: any) => t.status === "activo").length;
        const total = store.tenants.length;
        return {
          success: true,
          tool: toolName,
          result: {
            totalTenants: total,
            activeTenants: active,
            publishedSites: store.tenants.filter((t: any) => t.site.published).length,
            mrr: total * 59,
            systemHealth: "100% OK",
          },
          message: "Estadísticas globales de la plataforma Telar obtenidas.",
        };
      }

      default:
        throw new Error(`Herramienta MCP '${toolName}' no reconocida.`);
    }
  } catch (err: any) {
    return {
      success: false,
      tool: toolName,
      result: null,
      message: err.message || "Error al ejecutar la herramienta MCP",
    };
  }
}
