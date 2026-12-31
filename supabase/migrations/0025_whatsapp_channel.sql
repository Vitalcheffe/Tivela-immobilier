-- Tivela 0025 — fils WhatsApp et journal d'envoi.
-- Agent C. Idempotent.

create table if not exists public.whatsapp_threads (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique,
  provider text not null check (provider in ('meta', 'twilio')),
  locale text not null default 'fr',
  last_inbound_at timestamptz,
  last_outbound_at timestamptz,
  conversation_id uuid references public.ai_conversations(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists whatsapp_threads_inbound_idx on public.whatsapp_threads(last_inbound_at desc);

create table if not exists public.whatsapp_outbound (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  phone text not null,
  provider text not null check (provider in ('meta', 'twilio')),
  kind text not null check (kind in ('session', 'template')),
  template_name text,
  status text not null default 'queued',
  provider_message_id text,
  error text
);

create index if not exists whatsapp_outbound_created_idx on public.whatsapp_outbound(created_at desc);
create index if not exists whatsapp_outbound_phone_idx on public.whatsapp_outbound(phone, created_at desc);

alter table public.whatsapp_threads enable row level security;
alter table public.whatsapp_outbound enable row level security;

revoke all on table public.whatsapp_threads from anon, authenticated;
revoke all on table public.whatsapp_outbound from anon, authenticated;
grant select, insert, update, delete on table public.whatsapp_threads to service_role;
grant select, insert, update, delete on table public.whatsapp_outbound to service_role;

drop policy if exists "service all whatsapp_threads" on public.whatsapp_threads;
create policy "service all whatsapp_threads"
  on public.whatsapp_threads for all to service_role using (true) with check (true);

drop policy if exists "service all whatsapp_outbound" on public.whatsapp_outbound;
create policy "service all whatsapp_outbound"
  on public.whatsapp_outbound for all to service_role using (true) with check (true);
