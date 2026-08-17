import { createClient } from "@supabase/supabase-js";
import type { Lead, Tenant } from "./data";

// Retrieve environment variables with fallback defaults
const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || "https://vixoradigital.supabase.co";
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Fetch all tenants from Supabase DB (with fallback if disconnected)
 */
export async function dbFetchTenants(): Promise<Tenant[] | null> {
  try {
    const { data, error } = await supabase.from("tenants").select("*, tenant_sites(*)");
    if (error || !data) return null;

    return data.map((item: any) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      category: item.category,
      city: item.city,
      phone: item.phone,
      email: item.email,
      owner: item.owner,
      planId: item.plan_id,
      billing: item.billing || "mensual",
      status: item.status,
      createdAt: item.created_at?.slice(0, 10) || "2026-01-01",
      renewal: item.renewal?.slice(0, 10) || "2026-12-31",
      customDomain: item.custom_domain,
      domainStatus: item.domain_status || "ninguno",
      visits: item.visits_history || [800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900],
      leadsCount: 12,
      usersCount: 2,
      site: item.tenant_sites?.[0] ? {
        template: item.tenant_sites[0].template,
        published: item.tenant_sites[0].published,
        themeColor: item.tenant_sites[0].theme_color,
        font: item.tenant_sites[0].font,
        seoTitle: item.tenant_sites[0].seo_title,
        seoDesc: item.tenant_sites[0].seo_desc,
        pages: item.tenant_sites[0].pages_json || [],
      } : {
        template: "Obsidian Violet Pro",
        published: true,
        themeColor: "#8b5cf6",
        font: "Inter",
        seoTitle: item.name,
        seoDesc: `${item.name} en ${item.city}`,
        pages: [],
      },
    }));
  } catch (err) {
    console.warn("Supabase database offline or missing key, using reactive memory store.");
    return null;
  }
}

/**
 * Insert or update a tenant in Supabase
 */
export async function dbUpsertTenant(tenant: Partial<Tenant>): Promise<boolean> {
  try {
    const payload = {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      category: tenant.category,
      city: tenant.city,
      phone: tenant.phone,
      email: tenant.email,
      owner: tenant.owner,
      plan_id: tenant.planId,
      status: tenant.status,
      custom_domain: tenant.customDomain,
      domain_status: tenant.domainStatus,
    };
    const { error } = await supabase.from("tenants").upsert(payload);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Save a new Lead to Supabase database
 */
export async function dbSaveLead(lead: Lead): Promise<boolean> {
  try {
    const { error } = await supabase.from("leads").insert({
      id: lead.id,
      tenant_id: lead.tenantId,
      name: lead.name,
      email: lead.email,
      source: lead.source,
      status: lead.status,
    });
    return !error;
  } catch {
    return false;
  }
}
