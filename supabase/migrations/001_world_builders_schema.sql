-- WORLD BUILDERS — Complete PostgreSQL / Supabase Schema
-- Covers all 21 core entities with explicit FK indexes, timestamptz, triggers, and RLS.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Roles and Permissions
create table if not exists public.roles_permissions (
  id uuid primary key default gen_random_uuid(),
  role text not null unique check (role in ('super_admin', 'admin', 'strategist', 'developer', 'client')),
  label text not null,
  permissions text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 2. Users
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  role text not null default 'client' references public.roles_permissions(role) on delete restrict,
  password_hash text not null,
  title text,
  avatar_url text,
  is_active boolean not null default true,
  reset_token text,
  reset_token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_users_role on public.users(role);

-- 3. Clients
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  full_name text not null,
  company_name text not null,
  email text not null,
  phone text,
  location text,
  industry text,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_clients_user_id on public.clients(user_id);
create index if not exists idx_clients_email on public.clients(email);

-- 4. Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_title text not null,
  tagline text not null,
  hero_headline text not null,
  hero_description text not null,
  description text not null,
  scene_key text not null,
  deliverables text[] not null default '{}',
  capabilities jsonb not null default '[]'::jsonb,
  process_highlights text[] not null default '{}',
  cta_label text not null default 'Start Your Project',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 5. Service Packages (Configurable Pricing)
create table if not exists public.service_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('Website Development', 'E-commerce', 'Digital Marketing', 'SEO')),
  name text not null,
  summary text not null,
  configured_price text,
  billing_cycle text not null default 'Project',
  delivery_estimate text not null default 'Custom Timeline',
  features text[] not null default '{}',
  highlighted boolean not null default false,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);
create index if not exists idx_service_packages_category on public.service_packages(category);

-- 6. Portfolio Items
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  industry text not null,
  is_concept_demo boolean not null default true,
  featured boolean not null default false,
  is_published boolean not null default true,
  short_description text not null,
  client_requirements text not null,
  design_approach text not null,
  tech_stack text[] not null default '{}',
  services_provided text[] not null default '{}',
  case_study_body text not null,
  desktop_preview_url text,
  mobile_preview_url text,
  walkthrough_video_url text,
  live_website_url text,
  before_image_url text,
  after_image_url text,
  verified_results text[] not null default '{}',
  accent_color text not null default '#2563FF',
  scene_theme text not null default 'ai-tech',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_portfolio_industry on public.portfolio_items(industry);

-- 7. Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('project_builder', 'contact', 'seo_audit', 'package_quote')),
  full_name text not null,
  company_name text default '',
  email text not null,
  phone text not null,
  business_location text default '',
  business_category text default '',
  required_services text[] not null default '{}',
  website_type text default '',
  design_preference text default 'Hybrid 2D + 3D',
  page_count_range text default '',
  ecommerce_requirements text default '',
  marketing_requirements text default '',
  seo_requirements text default '',
  estimated_budget text default '',
  preferred_timeline text default '',
  reference_urls text[] not null default '{}',
  uploaded_document_ids uuid[] not null default '{}',
  project_description text not null,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

-- 8. Leads (CRM Pipeline)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  full_name text not null,
  company_name text default '',
  email text not null,
  phone text not null,
  location text default '',
  business_category text default '',
  services_requested text[] not null default '{}',
  estimated_budget text default '',
  preferred_timeline text default '',
  stage text not null default 'New Lead' check (stage in (
    'New Lead', 'Contacted', 'Requirement Collected', 'Proposal Sent',
    'Negotiation', 'Payment Received', 'Project Started', 'Completed'
  )),
  assigned_to text default 'Unassigned',
  follow_up_date timestamptz,
  source text default 'website',
  notes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_leads_stage on public.leads(stage);
create index if not exists idx_leads_enquiry_id on public.leads(enquiry_id);
create index if not exists idx_leads_client_id on public.leads(client_id);

-- 9. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  client_email text not null,
  client_name text not null,
  company_name text not null,
  title text not null,
  service_track text not null,
  status text not null default 'Discovery',
  progress_percent integer not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  preview_url text default '',
  summary text default '',
  feedback jsonb not null default '[]'::jsonb,
  is_concept_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_projects_client_id on public.projects(client_id);
create index if not exists idx_projects_client_email on public.projects(client_email);

-- 10. Project Milestones
create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text default '',
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Review Ready', 'Approved')),
  due_date timestamptz,
  sort_order integer not null default 0
);
create index if not exists idx_milestones_project_id on public.project_milestones(project_id);

-- 11. Project Media
create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  file_name text not null,
  mime_type text not null,
  byte_size integer not null,
  public_url text not null,
  kind text not null check (kind in ('image', 'video', 'document', 'model_3d')),
  uploaded_by text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_project_media_project_id on public.project_media(project_id);

-- 12. Showreel Videos
create table if not exists public.showreel_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  video_url text default '',
  poster_url text default '',
  captions_url text default '',
  duration_seconds integer not null default 90,
  is_webgl_demo boolean not null default false,
  is_active boolean not null default false,
  chapters jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  company_name text not null,
  role_title text default '',
  avatar_url text default '',
  quote text not null,
  video_url text default '',
  project_slug text default '',
  verified_outcome text default '',
  is_approved boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. Uploaded Documents
create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  owner_email text not null,
  project_id uuid references public.projects(id) on delete set null,
  enquiry_id uuid references public.enquiries(id) on delete set null,
  category text not null check (category in ('brochure', 'logo', 'reference', 'project_doc', 'deliverable')),
  file_name text not null,
  mime_type text not null,
  byte_size integer not null,
  public_url text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_uploaded_docs_project_id on public.uploaded_documents(project_id);
create index if not exists idx_uploaded_docs_enquiry_id on public.uploaded_documents(enquiry_id);

-- 15. Blog Posts
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  excerpt text not null,
  content text not null,
  author_name text not null,
  cover_image_url text default '',
  read_time_minutes integer not null default 5,
  seo_title text default '',
  seo_description text default '',
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 16. Invoices
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  client_id uuid references public.clients(id) on delete cascade,
  client_email text not null,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  currency text not null default 'USD',
  amount numeric(12,2) not null,
  status text not null default 'Issued' check (status in ('Draft', 'Issued', 'Paid', 'Overdue')),
  due_date timestamptz not null,
  issued_at timestamptz not null default now(),
  notes text default ''
);
create index if not exists idx_invoices_client_id on public.invoices(client_id);

-- 17. Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  client_email text not null,
  amount numeric(12,2) not null,
  currency text not null default 'USD',
  provider text not null check (provider in ('Razorpay', 'Stripe', 'Bank Transfer', 'Manual')),
  transaction_ref text not null,
  status text not null default 'Captured' check (status in ('Pending', 'Captured', 'Failed')),
  paid_at timestamptz not null default now()
);
create index if not exists idx_payments_invoice_id on public.payments(invoice_id);

-- 18. Support Tickets
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  client_email text not null,
  project_id uuid references public.projects(id) on delete set null,
  subject text not null,
  priority text not null default 'Normal' check (priority in ('Normal', 'High', 'Urgent')),
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_support_tickets_client_id on public.support_tickets(client_id);

-- 19. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('admin', 'client')),
  target_email text,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  link_href text default '/',
  created_at timestamptz not null default now()
);

-- 20. Website Settings (Singleton config)
create table if not exists public.website_settings (
  id text primary key default 'default',
  config jsonb not null,
  updated_at timestamptz not null default now()
);

-- 21. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  summary text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);

-- Enable RLS across all tables
alter table public.roles_permissions enable row level security;
alter table public.users enable row level security;
alter table public.clients enable row level security;
alter table public.services enable row level security;
alter table public.service_packages enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.enquiries enable row level security;
alter table public.leads enable row level security;
alter table public.projects enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_media enable row level security;
alter table public.showreel_videos enable row level security;
alter table public.testimonials enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.blog_posts enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.website_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Public read policies for published catalog/editorial content
create policy "Public read published services" on public.services for select using (is_published = true);
create policy "Public read published packages" on public.service_packages for select using (is_published = true);
create policy "Public read published portfolio" on public.portfolio_items for select using (is_published = true);
create policy "Public read published posts" on public.blog_posts for select using (is_published = true);
create policy "Public read active showreel" on public.showreel_videos for select using (is_active = true);
create policy "Public read approved testimonials" on public.testimonials for select using (is_approved = true and is_published = true);
create policy "Public read website settings" on public.website_settings for select using (true);
