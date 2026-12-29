-- DrainWatch Prevent initial schema. Apply with: supabase db push
create extension if not exists pgcrypto;

create type public.inquiry_status as enum (
  'new', 'contacted', 'inspection_scheduled', 'inspection_completed',
  'quotation_prepared', 'quotation_sent', 'approved', 'rejected', 'converted'
);
create type public.user_role as enum (
  'super_admin', 'admin', 'sales_manager', 'operations_manager', 'supervisor',
  'field_worker', 'finance_officer', 'client_admin', 'client_viewer'
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organization_type text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  full_name text not null default '',
  role public.user_role not null default 'client_viewer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  inquiry_number text unique,
  contact_name text not null,
  organization_name text not null,
  designation text,
  email text not null,
  phone text not null,
  property_type text not null,
  property_location text not null,
  service_type text not null,
  contract_type text,
  property_size text,
  maintenance_frequency text,
  problem_description text not null,
  preferred_inspection_date date,
  source text not null default 'website',
  status public.inquiry_status not null default 'new',
  assigned_to uuid references public.profiles(id) on delete set null,
  follow_up_at timestamptz,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence public.inquiry_number_seq;
create or replace function public.assign_inquiry_number()
returns trigger language plpgsql as $$
begin
  if new.inquiry_number is null then
    new.inquiry_number := 'DW-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.inquiry_number_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;
create trigger inquiries_assign_number before insert on public.inquiries
for each row execute function public.assign_inquiry_number();

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  property_type text,
  address text not null,
  city text,
  access_details text,
  size_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text not null unique,
  organization_id uuid references public.organizations(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  inquiry_id uuid references public.inquiries(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','pending_approval','sent','accepted','rejected','expired')),
  currency text not null default 'PKR' check (currency ~ '^[A-Z]{3}$'),
  direct_cost numeric(14,2) not null default 0 check (direct_cost >= 0),
  overhead numeric(14,2) not null default 0 check (overhead >= 0),
  contingency numeric(14,2) not null default 0 check (contingency >= 0),
  discount numeric(14,2) not null default 0 check (discount >= 0),
  tax numeric(14,2) not null default 0 check (tax >= 0),
  selling_total numeric(14,2) not null default 0 check (selling_total >= 0),
  scope text not null default '',
  payment_terms text,
  exclusions text,
  client_notes text,
  valid_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  contract_number text not null unique,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  property_id uuid references public.properties(id) on delete set null,
  category text not null check (category in ('one_time','monthly','quarterly','annual','emergency')),
  status text not null default 'draft' check (status in ('draft','pending_approval','active','on_hold','expired','renewed','terminated')),
  start_date date,
  end_date date,
  renewal_date date,
  contract_value numeric(14,2) not null default 0 check (contract_value >= 0),
  visits_per_year integer check (visits_per_year is null or visits_per_year >= 0),
  scope text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.work_orders (
  id uuid primary key default gen_random_uuid(),
  work_order_number text not null unique,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  property_id uuid references public.properties(id) on delete set null,
  contract_id uuid references public.contracts(id) on delete set null,
  quotation_id uuid references public.quotations(id) on delete set null,
  service_type text not null,
  scope text not null default '',
  status text not null default 'created' check (status in ('created','assigned','scheduled','in_progress','pending_inspection','completed','client_approved','on_hold','cancelled','requires_rework')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  supervisor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (scheduled_end is null or scheduled_start is null or scheduled_end > scheduled_start)
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  contract_id uuid references public.contracts(id) on delete set null,
  work_order_id uuid references public.work_orders(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','issued','partially_paid','paid','overdue','void')),
  currency text not null default 'PKR' check (currency ~ '^[A-Z]{3}$'),
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
  tax numeric(14,2) not null default 0 check (tax >= 0),
  total numeric(14,2) not null default 0 check (total >= 0),
  due_date date,
  issued_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete restrict,
  amount numeric(14,2) not null check (amount > 0),
  method text not null check (method in ('bank_transfer','cash','cheque','online','other')),
  reference text,
  paid_at date not null default current_date,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  description text not null,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'PKR' check (currency ~ '^[A-Z]{3}$'),
  incurred_on date not null default current_date,
  organization_id uuid references public.organizations(id) on delete set null,
  work_order_id uuid references public.work_orders(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index inquiries_created_at_idx on public.inquiries(created_at desc);
create index inquiries_status_idx on public.inquiries(status);
create index inquiries_service_type_idx on public.inquiries(service_type);
create index inquiries_follow_up_idx on public.inquiries(follow_up_at) where follow_up_at is not null;
create index properties_org_idx on public.properties(organization_id);
create index contracts_org_status_idx on public.contracts(organization_id, status);
create index work_orders_scheduled_idx on public.work_orders(scheduled_start);
create index invoices_due_status_idx on public.invoices(due_date, status);
create index payments_invoice_idx on public.payments(invoice_id, verification_status);
create index expenses_date_category_idx on public.expenses(incurred_on, category);

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_active = true
      and p.role in ('super_admin','admin','sales_manager','operations_manager','supervisor')
  );
$$;

create or replace function public.can_manage_inquiries()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id=auth.uid() and p.is_active and p.role in ('super_admin','admin','sales_manager','operations_manager')
  );
$$;

create or replace function public.can_manage_sales()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id=auth.uid() and p.is_active and p.role in ('super_admin','admin','sales_manager')
  );
$$;

create or replace function public.can_manage_operations()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id=auth.uid() and p.is_active and p.role in ('super_admin','admin','operations_manager')
  );
$$;

create or replace function public.has_finance_access()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_active = true
      and p.role in ('super_admin','admin','finance_officer')
  );
$$;

create or replace function public.has_admin_access()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_active = true
      and p.role in ('super_admin','admin')
  );
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.inquiries enable row level security;
alter table public.properties enable row level security;
alter table public.quotations enable row level security;
alter table public.contracts enable row level security;
alter table public.work_orders enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.expenses enable row level security;
alter table public.notifications enable row level security;

-- Public users cannot query inquiry rows. A narrow RPC creates a website request and
-- returns only its reference number; it does not expose inquiry PII or staff fields.
create or replace function public.submit_public_inquiry(
  p_contact_name text,
  p_organization_name text,
  p_designation text,
  p_email text,
  p_phone text,
  p_property_type text,
  p_property_location text,
  p_service_type text,
  p_contract_type text,
  p_property_size text,
  p_maintenance_frequency text,
  p_problem_description text,
  p_preferred_inspection_date date default null
) returns text language plpgsql security definer set search_path = public as $$
declare generated_number text;
begin
  if coalesce(length(trim(p_contact_name)), 0) not between 2 and 100
    or coalesce(length(trim(p_organization_name)), 0) not between 2 and 160
    or coalesce(length(trim(p_email)), 0) not between 3 and 254
    or position('@' in coalesce(trim(p_email), '')) < 2
    or coalesce(length(trim(p_phone)), 0) not between 7 and 30
    or coalesce(length(trim(p_property_type)), 0) not between 2 and 80
    or coalesce(length(trim(p_property_location)), 0) not between 2 and 200
    or coalesce(length(trim(p_service_type)), 0) not between 2 and 100
    or coalesce(length(trim(p_contract_type)), 0) > 80
    or coalesce(length(trim(p_property_size)), 0) > 80
    or coalesce(length(trim(p_maintenance_frequency)), 0) > 80
    or coalesce(length(trim(p_problem_description)), 0) not between 10 and 3000
    or coalesce(length(trim(p_designation)), 0) > 100 then
    raise exception 'Inquiry fields are invalid' using errcode = '22023';
  end if;
  insert into public.inquiries (
    contact_name, organization_name, designation, email, phone, property_type,
    property_location, service_type, contract_type, property_size,
    maintenance_frequency, problem_description, preferred_inspection_date,
    source, status
  ) values (
    trim(p_contact_name), trim(p_organization_name), nullif(trim(p_designation), ''),
    lower(trim(p_email)), trim(p_phone), trim(p_property_type), trim(p_property_location),
    trim(p_service_type), nullif(trim(p_contract_type), ''), nullif(trim(p_property_size), ''),
    nullif(trim(p_maintenance_frequency), ''), trim(p_problem_description),
    p_preferred_inspection_date, 'website', 'new'
  ) returning inquiry_number into generated_number;
  return generated_number;
end;
$$;
revoke all on function public.submit_public_inquiry(text,text,text,text,text,text,text,text,text,text,text,text,date) from public;
grant execute on function public.submit_public_inquiry(text,text,text,text,text,text,text,text,text,text,text,text,date) to anon, authenticated;

create policy "authorized sales and operations manage inquiries" on public.inquiries
for all to authenticated using (public.can_manage_inquiries()) with check (public.can_manage_inquiries());

create policy "authorized staff manage organizations" on public.organizations
for all to authenticated using (public.can_manage_inquiries() or public.can_manage_operations())
with check (public.can_manage_inquiries() or public.can_manage_operations());
create policy "users view their own profile" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_staff());
create policy "admins manage profiles" on public.profiles
for all to authenticated using (public.has_admin_access())
with check (public.has_admin_access());
create policy "authorized staff manage properties" on public.properties
for all to authenticated using (public.can_manage_inquiries() or public.can_manage_operations())
with check (public.can_manage_inquiries() or public.can_manage_operations());
create policy "authorized staff manage quotations" on public.quotations
for all to authenticated using (public.can_manage_inquiries() or public.can_manage_operations())
with check (public.can_manage_inquiries() or public.can_manage_operations());
create policy "operations manage contracts" on public.contracts
for all to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "staff manage work orders" on public.work_orders
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "finance roles manage invoices" on public.invoices
for all to authenticated using (public.has_finance_access()) with check (public.has_finance_access());
create policy "finance roles manage payments" on public.payments
for all to authenticated using (public.has_finance_access()) with check (public.has_finance_access());
create policy "finance roles manage expenses" on public.expenses
for all to authenticated using (public.has_finance_access()) with check (public.has_finance_access());
create policy "users view own notifications" on public.notifications
for select to authenticated using (profile_id = auth.uid());
create policy "users update own notifications" on public.notifications
for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Analytics views expose aggregated values only to staff; no fabricated/demo totals.
create or replace view public.inquiry_analytics with (security_invoker = true) as
select date_trunc('month', created_at)::date as month,
       status,
       service_type,
       count(*)::bigint as inquiry_count
from public.inquiries
group by 1, 2, 3;

create or replace view public.inquiry_analytics_daily with (security_invoker = true) as
select created_at::date as day, status, service_type, count(*)::bigint as inquiry_count
from public.inquiries
group by 1, 2, 3;

create or replace view public.finance_monthly_analytics with (security_invoker = true) as
with monthly_invoices as (
  select date_trunc('month', issued_at)::date as month, currency,
         sum(total) as invoiced_amount
  from public.invoices
  where status <> 'void' and issued_at is not null
  group by 1, 2
), monthly_receipts as (
  select date_trunc('month', p.paid_at)::date as month, i.currency,
         sum(p.amount) as verified_receipts
  from public.payments p join public.invoices i on i.id=p.invoice_id
  where p.verification_status = 'verified'
  group by 1, 2
), monthly_expenses as (
  select date_trunc('month', incurred_on)::date as month, currency, sum(amount) as expenses
  from public.expenses group by 1, 2
)
select coalesce(i.month, r.month, e.month) as month,
       coalesce(i.currency, r.currency, e.currency) as currency,
       coalesce(i.invoiced_amount, 0) as invoiced_amount,
       coalesce(r.verified_receipts, 0) as verified_receipts,
       coalesce(e.expenses, 0) as recorded_expenses
from monthly_invoices i
full join monthly_receipts r using (month, currency)
full join monthly_expenses e using (month, currency);

grant usage on schema public to anon, authenticated;
grant insert on public.inquiries to authenticated;
grant select, insert, update, delete on public.organizations, public.profiles, public.properties,
  public.quotations, public.contracts, public.work_orders, public.invoices,
  public.payments, public.expenses, public.notifications to authenticated;
grant select on public.inquiries to authenticated;
create or replace function public.get_inquiry_analytics(p_from_date date default null)
returns table(day date, status public.inquiry_status, service_type text, inquiry_count bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.is_staff() or public.has_finance_access()) then
    raise exception 'Not authorized to view inquiry analytics' using errcode = '42501';
  end if;
  return query
    select i.created_at::date, i.status, i.service_type, count(*)::bigint
    from public.inquiries i
    where p_from_date is null or i.created_at >= p_from_date::timestamptz
    group by 1, 2, 3
    order by 1 asc;
end;
$$;
revoke all on function public.get_inquiry_analytics(date) from public;
grant execute on function public.get_inquiry_analytics(date) to authenticated;
grant select on public.finance_monthly_analytics to authenticated;
