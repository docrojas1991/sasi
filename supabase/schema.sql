-- ============================================================
-- TELAR MULTI-TENANT PLATFORM — Production PostgreSQL Schema
-- Compatible with Supabase, Cloud Postgres, or Dokploy Postgres
-- ============================================================

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- 1. TENANTS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(50) PRIMARY KEY DEFAULT 't_' || uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255) NOT NULL,
    owner VARCHAR(255) NOT NULL,
    plan_id VARCHAR(50) NOT NULL DEFAULT 'pro',
    billing VARCHAR(50) DEFAULT 'mensual',
    status VARCHAR(50) NOT NULL DEFAULT 'activo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    renewal TIMESTAMP WITH TIME ZONE,
    custom_domain VARCHAR(255),
    domain_status VARCHAR(50) DEFAULT 'ninguno',
    visits_history JSONB DEFAULT '[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]'::jsonb
);

-- ------------------------------------------------------------
-- 2. TENANT SITES TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenant_sites (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'st_' || uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    template VARCHAR(100) DEFAULT 'Obsidian Violet Pro',
    published BOOLEAN DEFAULT true,
    theme_color VARCHAR(20) DEFAULT '#8b5cf6',
    font VARCHAR(50) DEFAULT 'Inter',
    seo_title TEXT,
    seo_desc TEXT,
    pages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 3. LEADS TABLE (CRM)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'ld_' || uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    source VARCHAR(100) DEFAULT 'Formulario Web Directo',
    status VARCHAR(50) DEFAULT 'nuevo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 4. USERS TABLE (RBAC)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'u_' || uuid_generate_v4(),
    tenant_id VARCHAR(50) REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL DEFAULT 'Owner',
    status VARCHAR(50) DEFAULT 'activo',
    last_access VARCHAR(100) DEFAULT 'reciente'
);

-- ------------------------------------------------------------
-- 5. INVOICES TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'INV-' || floor(random() * 9000 + 1000)::text,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    concept VARCHAR(255) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pagado',
    method VARCHAR(100) DEFAULT 'Visa ·· 4421',
    date DATE DEFAULT CURRENT_DATE
);

-- ------------------------------------------------------------
-- 6. AUDIT LOGS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS logs (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'lg_' || uuid_generate_v4(),
    actor VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    detail TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'info',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------
-- INDEXES FOR PERFORMANCE
-- ------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_leads_tenant ON leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_sites_tenant ON tenant_sites(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active published sites & tenants
CREATE POLICY "Public tenants read" ON tenants FOR SELECT USING (status != 'suspendido');
CREATE POLICY "Public sites read" ON tenant_sites FOR SELECT USING (published = true);

-- Allow leads submission from web & API
CREATE POLICY "Public leads insert" ON leads FOR INSERT WITH CHECK (true);
