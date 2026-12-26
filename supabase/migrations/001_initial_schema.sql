-- Absolute Interiors — PostgreSQL / Supabase Initial Schema
-- Follows Supabase Postgres best practices: UUID PKs, timestamptz, explicit FK indexes, RLS policies.

create extension if not exists pgcrypto;

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Users (profiles & admin roles linked to auth.users or standalone)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  role text not null default 'customer' check (role in ('admin', 'editor', 'customer')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Product Categories
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Materials Library
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('wood', 'stone', 'leather', 'fabric', 'weave', 'metal', 'laminate')),
  hex_color text not null,
  roughness numeric(3,2) not null default 0.55 check (roughness >= 0 and roughness <= 1),
  metalness numeric(3,2) not null default 0.00 check (metalness >= 0 and metalness <= 1),
  normal_scale numeric(3,2) not null default 0.35,
  description text not null,
  origin text,
  care_notes text,
  swatch_image_url text,
  texture_map_url text,
  featured boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text,
  category_id uuid not null references public.product_categories(id) on delete restrict,
  catalogue_chapter integer,
  description text not null,
  upholstery_summary text,
  frame_summary text,
  dimensions_cm jsonb not null default '{"width":0,"depth":0,"height":0}'::jsonb,
  customization_options text[] not null default '{}',
  specifications jsonb not null default '{}'::jsonb,
  price_on_request boolean not null default true,
  featured boolean not null default false,
  is_published boolean not null default true,
  hero_image_url text,
  gallery_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_featured on public.products(featured) where is_published = true;

-- 5. Product Variants (upholstery / finish colourways)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  name text not null,
  color_hex text not null,
  material_id uuid references public.materials(id) on delete set null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_product_variants_product_id on public.product_variants(product_id);
create index if not exists idx_product_variants_material_id on public.product_variants(material_id);

-- 6. Product <-> Materials Join
create table if not exists public.product_materials (
  product_id uuid not null references public.products(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  role text not null default 'primary',
  primary key (product_id, material_id, role)
);
create index if not exists idx_product_materials_material_id on public.product_materials(material_id);

-- 7. Product 3D Assets Manifest Table
create table if not exists public.product_3d_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  asset_key text not null unique,
  glb_url text,
  ktx2_textures_dir text,
  compression text not null default 'none' check (compression in ('none', 'draco', 'meshopt')),
  is_temporary_procedural boolean not null default true,
  scale_xyz numeric[] not null default '{1,1,1}',
  rotation_xyz numeric[] not null default '{0,0,0}',
  supported_interactions text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_product_3d_assets_product_id on public.product_3d_assets(product_id);

-- 8. Interior Design Projects (Portfolio)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  location text not null,
  concept text not null,
  description text not null,
  area_sqft integer,
  is_demo_content boolean not null default true,
  featured boolean not null default true,
  hero_image_url text,
  before_image_url text,
  after_image_url text,
  floor_plan_url text,
  material_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Project Images
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_project_images_project_id on public.project_images(project_id);

-- 10. Interior Design Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  tagline text not null,
  description text not null,
  deliverables text[] not null default '{}',
  ideal_for text,
  hero_image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. Enquiries (Product Quotations & General)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text,
  selected_material text,
  selected_color text,
  message text not null,
  source text not null default 'website',
  status text not null default 'new' check (status in ('new', 'in_review', 'quoted', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_enquiries_status_created on public.enquiries(status, created_at desc);

-- 12. Consultations
create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  project_location text not null,
  property_type text not null,
  requirements text not null,
  estimated_budget text not null,
  preferred_date date not null,
  additional_message text,
  attachment_urls text[] not null default '{}',
  whatsapp_opt_in boolean not null default false,
  email_notification_status text not null default 'pending',
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_consultations_status_date on public.consultations(status, preferred_date);

-- 13. Favourites
create table if not exists public.favourites (
  id uuid primary key default gen_random_uuid(),
  session_token text not null,
  user_id uuid references public.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (session_token, product_id)
);
create index if not exists idx_favourites_session on public.favourites(session_token);
create index if not exists idx_favourites_product_id on public.favourites(product_id);

-- 14. Media Assets
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  mime_type text not null,
  byte_size bigint not null,
  storage_path text not null,
  public_url text not null,
  kind text not null check (kind in ('image', 'model_3d', 'floor_plan', 'texture')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. Site Settings (Editable Brand & Contact Info — no fabricated metrics)
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null default 'ABSOLUTE INTERIORS',
  monogram text not null default 'WB',
  hero_headline text not null default 'Designs That Come To Life',
  hero_subheadline text not null default 'Discover timeless interiors, exceptional craftsmanship and furniture designed around your lifestyle.',
  about_headline text not null default 'Crafting Spaces. Creating Experiences.',
  about_intro text not null default 'Absolute Interiors is an architectural interior design and bespoke furniture studio dedicated to tactile materials, balanced proportions, and warm contemporary living.',
  contact_email text not null default '',
  contact_phone text not null default '',
  whatsapp_number text not null default '',
  studio_address text not null default '[Studio Address Placeholder — Update in Admin]',
  instagram_url text not null default '',
  facebook_url text not null default '',
  pinterest_url text not null default '',
  updated_at timestamptz not null default now()
);

-- Attach updated_at triggers
do $$
declare
  tbl text;
begin
  for tbl in select unnest(array[
    'users','product_categories','materials','products','product_variants',
    'product_3d_assets','projects','project_images','services','enquiries',
    'consultations','media_assets','site_settings'
  ]) loop
    execute format(
      'drop trigger if exists trg_%I_updated_at on public.%I; create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl, tbl, tbl
    );
  end loop;
end;
$$;

-- Enable Row Level Security
alter table public.users enable row level security;
alter table public.product_categories enable row level security;
alter table public.materials enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_materials enable row level security;
alter table public.product_3d_assets enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.services enable row level security;
alter table public.enquiries enable row level security;
alter table public.consultations enable row level security;
alter table public.favourites enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_settings enable row level security;

-- Public Read Policies for Catalog Entities
create policy "Public read categories" on public.product_categories for select using (true);
create policy "Public read materials" on public.materials for select using (true);
create policy "Public read published products" on public.products for select using (is_published = true);
create policy "Public read variants" on public.product_variants for select using (true);
create policy "Public read product_materials" on public.product_materials for select using (true);
create policy "Public read 3d assets" on public.product_3d_assets for select using (true);
create policy "Public read projects" on public.projects for select using (true);
create policy "Public read project_images" on public.project_images for select using (true);
create policy "Public read services" on public.services for select using (true);
create policy "Public read site_settings" on public.site_settings for select using (true);

-- Enquiries & Consultations: public insert allowed via API/service role; admin read only
create policy "Public submit enquiry" on public.enquiries for insert with check (true);
create policy "Public submit consultation" on public.consultations for insert with check (true);
