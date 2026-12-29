-- Operational entities added before exposing team, reporting, and client-facing workflows.
create table public.assets (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  asset_type text not null check (asset_type in ('drain','manhole','drainage_zone','grease_trap','other')),
  asset_code text,
  location_description text not null,
  inspection_notes text,
  last_cleaned_at date,
  next_inspection_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(property_id, asset_code)
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null,
  phone text,
  work_email text,
  worker_type text not null check (worker_type in ('employee','subcontractor')),
  role_title text not null,
  skills text[] not null default '{}',
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected','expired')),
  is_available boolean not null default true,
  private_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  service_specialty text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  assigned_from date not null default current_date,
  assigned_until date,
  unique(team_id, employee_id),
  check (assigned_until is null or assigned_until >= assigned_from)
);

create table public.contract_schedules (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz,
  status text not null default 'scheduled' check (status in ('scheduled','completed','missed','cancelled')),
  work_order_id uuid references public.work_orders(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  check (scheduled_end is null or scheduled_end > scheduled_start)
);

create table public.work_order_assignments (
  id uuid primary key default gen_random_uuid(),
  work_order_id uuid not null references public.work_orders(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  profile_id uuid references public.profiles(id) on delete set null,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now(),
  unique(work_order_id, team_id, profile_id)
);

create table public.work_order_tasks (
  id uuid primary key default gen_random_uuid(),
  work_order_id uuid not null references public.work_orders(id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  completed_by uuid references public.profiles(id) on delete set null,
  completed_at timestamptz,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.inspections (
  id uuid primary key default gen_random_uuid(),
  work_order_id uuid not null references public.work_orders(id) on delete cascade,
  inspector_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','passed','requires_rework')),
  notes text,
  inspected_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.inspection_checklists (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references public.inspections(id) on delete cascade,
  item text not null,
  is_passed boolean,
  notes text,
  sort_order integer not null default 0
);

create table public.service_reports (
  id uuid primary key default gen_random_uuid(),
  work_order_id uuid not null unique references public.work_orders(id) on delete restrict,
  report_number text not null unique,
  summary text not null,
  recommendations text,
  client_visible boolean not null default false,
  supervisor_id uuid references public.profiles(id) on delete set null,
  client_approved_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.report_attachments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.service_reports(id) on delete cascade,
  storage_path text not null,
  media_type text not null check (media_type in ('before','after','document')),
  caption text,
  created_at timestamptz not null default now()
);

create table public.inquiry_attachments (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  uploaded_at timestamptz not null default now()
);

create table public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  description text not null,
  quantity numeric(12,2) not null default 1 check (quantity > 0),
  unit text not null default 'item',
  unit_cost numeric(14,2) not null default 0 check (unit_cost >= 0),
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  cost_category text not null default 'other' check (cost_category in ('labour','materials','equipment','transportation','subcontractor','disposal','other')),
  sort_order integer not null default 0
);

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(12,2) not null default 1 check (quantity > 0),
  unit text not null default 'item',
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  line_total numeric(14,2) not null default 0 check (line_total >= 0),
  sort_order integer not null default 0
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  property_id uuid references public.properties(id) on delete set null,
  work_order_id uuid references public.work_orders(id) on delete set null,
  submitted_by uuid references public.profiles(id) on delete set null,
  title text not null,
  description text not null,
  status text not null default 'open' check (status in ('open','under_review','resolved','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_portfolio (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization_id uuid references public.organizations(id) on delete set null,
  service_category text not null,
  location text,
  description text not null,
  completed_on date,
  before_image_path text,
  after_image_path text,
  client_approved boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not is_published or client_approved)
);

create table public.company_settings (
  setting_key text primary key,
  setting_value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index assets_property_type_idx on public.assets(property_id, asset_type);
create index employees_profile_idx on public.employees(profile_id);
create index team_members_employee_idx on public.team_members(employee_id);
create index contract_schedules_start_idx on public.contract_schedules(scheduled_start, status);
create index assignments_profile_idx on public.work_order_assignments(profile_id, work_order_id);
create index work_order_tasks_order_idx on public.work_order_tasks(work_order_id, sort_order);
create index inspections_order_status_idx on public.inspections(work_order_id, status);
create index reports_client_visible_idx on public.service_reports(client_visible, created_at desc);
create index complaints_org_status_idx on public.complaints(organization_id, status);
create index portfolio_published_idx on public.project_portfolio(is_published, completed_on desc);
create index audit_logs_entity_idx on public.audit_logs(entity_type, entity_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array['organizations','profiles','inquiries','properties','quotations','contracts','work_orders','assets','employees','teams','complaints','project_portfolio','company_settings'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', table_name);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name);
  end loop;
end;
$$;

create or replace function public.audit_company_setting_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs(actor_id, action, entity_type, details)
  values (auth.uid(), lower(tg_op) || '_company_setting', 'company_setting',
    jsonb_build_object('setting_key', case when tg_op='DELETE' then old.setting_key else new.setting_key end));
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
create trigger company_settings_audit after insert or update or delete on public.company_settings
for each row execute function public.audit_company_setting_change();

create or replace function public.notify_staff_new_inquiry()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications(profile_id, title, message, href)
  select p.id, 'New website inquiry', new.inquiry_number || ' · ' || new.organization_name, '/admin/inquiries'
  from public.profiles p
  where p.is_active and p.role in ('super_admin','admin','sales_manager');
  return new;
end;
$$;
create trigger inquiry_staff_notification after insert on public.inquiries
for each row execute function public.notify_staff_new_inquiry();

create or replace function public.audit_inquiry_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status is distinct from new.status or old.follow_up_at is distinct from new.follow_up_at then
    insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
    values (auth.uid(), 'inquiry_updated', 'inquiry', new.id,
      jsonb_build_object('old_status', old.status, 'new_status', new.status,
                         'old_follow_up_at', old.follow_up_at, 'new_follow_up_at', new.follow_up_at));
  end if;
  return new;
end;
$$;
create trigger inquiry_status_audit after update on public.inquiries
for each row execute function public.audit_inquiry_status_change();

create or replace function public.my_organization_id()
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.get_public_company_settings()
returns table(setting_key text, setting_value jsonb)
language sql stable security definer set search_path = public as $$
  select s.setting_key, s.setting_value
  from public.company_settings s
  where s.setting_key in ('tagline','phone','email','whatsapp','address','service_areas','social_links','currency')
  order by s.setting_key;
$$;

create or replace function public.get_client_quotations()
returns table(
  id uuid, quotation_number text, organization_id uuid, property_id uuid,
  status text, currency text, selling_total numeric, scope text,
  payment_terms text, exclusions text, client_notes text, valid_until date, created_at timestamptz
) language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles p where p.id=auth.uid() and p.is_active and p.role in ('client_admin','client_viewer') and p.organization_id is not null) then
    raise exception 'Client access required' using errcode = '42501';
  end if;
  return query select q.id,q.quotation_number,q.organization_id,q.property_id,q.status,q.currency,q.selling_total,
    q.scope,q.payment_terms,q.exclusions,q.client_notes,q.valid_until,q.created_at
  from public.quotations q
  where q.organization_id=public.my_organization_id() and q.status in ('sent','accepted','rejected','expired')
  order by q.created_at desc;
end;
$$;

create or replace function public.get_client_quotation_items(target_quotation uuid)
returns table(description text, quantity numeric, unit text, unit_price numeric, line_total numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (
    select 1 from public.profiles p join public.quotations q on q.organization_id=p.organization_id
    where p.id=auth.uid() and p.is_active and p.role in ('client_admin','client_viewer')
      and q.id=target_quotation and q.status in ('sent','accepted','rejected','expired')
  ) then
    raise exception 'Quotation not available to this client' using errcode = '42501';
  end if;
  return query select qi.description,qi.quantity,qi.unit,qi.unit_price,(qi.quantity*qi.unit_price)
  from public.quotation_items qi where qi.quotation_id=target_quotation order by qi.sort_order,qi.id;
end;
$$;
revoke all on function public.get_public_company_settings() from public;
grant execute on function public.get_public_company_settings() to anon, authenticated;
revoke all on function public.get_client_quotations() from public;
revoke all on function public.get_client_quotation_items(uuid) from public;
grant execute on function public.get_client_quotations() to authenticated;
grant execute on function public.get_client_quotation_items(uuid) to authenticated;

create or replace function public.can_manage_work_order(target_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.can_manage_operations() or exists (
    select 1 from public.work_orders w join public.profiles p on p.id=auth.uid()
    where w.id=target_id and w.supervisor_id=auth.uid() and p.role='supervisor' and p.is_active
  );
$$;

create or replace function public.can_access_work_order(target_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.work_orders w
    where w.id = target_id and (
      public.has_admin_access()
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active and p.role = 'operations_manager')
      or w.supervisor_id = auth.uid()
      or exists (select 1 from public.work_order_assignments a where a.work_order_id = target_id and a.profile_id = auth.uid())
      or exists (
        select 1 from public.work_order_assignments a
        join public.employees e on e.profile_id = auth.uid()
        join public.team_members tm on tm.team_id = a.team_id and tm.employee_id = e.id
        where a.work_order_id = target_id and (tm.assigned_until is null or tm.assigned_until >= current_date)
      )
    )
  );
$$;

alter table public.assets enable row level security;
alter table public.employees enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.contract_schedules enable row level security;
alter table public.work_order_assignments enable row level security;
alter table public.work_order_tasks enable row level security;
alter table public.inspections enable row level security;
alter table public.inspection_checklists enable row level security;
alter table public.service_reports enable row level security;
alter table public.report_attachments enable row level security;
alter table public.inquiry_attachments enable row level security;
alter table public.quotation_items enable row level security;
alter table public.invoice_items enable row level security;
alter table public.complaints enable row level security;
alter table public.project_portfolio enable row level security;
alter table public.company_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Private workforce, scheduling, inspection, attachments, and audit data stays staff-only.
create policy "operations manage assets" on public.assets for all to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "operations manage employees" on public.employees for all to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "operations manage teams" on public.teams for all to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "operations manage team members" on public.team_members for all to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "operations manage schedules" on public.contract_schedules for all to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "assigned staff view assignments" on public.work_order_assignments for select to authenticated using (public.can_access_work_order(work_order_id));
create policy "authorized staff manage assignments" on public.work_order_assignments for all to authenticated using (public.can_manage_work_order(work_order_id)) with check (public.can_manage_work_order(work_order_id));
create policy "assigned staff manage tasks" on public.work_order_tasks for all to authenticated using (public.can_access_work_order(work_order_id)) with check (public.can_access_work_order(work_order_id));
drop policy if exists "staff manage work orders" on public.work_orders;
create policy "assigned staff view work orders" on public.work_orders for select to authenticated using (public.can_access_work_order(id));
create policy "operations create work orders" on public.work_orders for insert to authenticated with check (public.can_manage_operations());
create policy "operations update work orders" on public.work_orders for update to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "operations delete work orders" on public.work_orders for delete to authenticated using (public.can_manage_operations());
create policy "authorized staff view inspections" on public.inspections for select to authenticated using (
  public.can_manage_operations() or public.can_access_work_order(work_order_id)
);
create policy "authorized staff create inspections" on public.inspections for insert to authenticated with check (
  public.can_manage_operations() or (public.can_manage_work_order(work_order_id) and inspector_id=auth.uid())
);
create policy "authorized staff update inspections" on public.inspections for update to authenticated using (
  public.can_manage_operations() or (public.can_manage_work_order(work_order_id) and inspector_id=auth.uid())
) with check (
  public.can_manage_operations() or (public.can_manage_work_order(work_order_id) and inspector_id=auth.uid())
);
create policy "operations delete inspections" on public.inspections for delete to authenticated using (public.can_manage_operations());
create policy "assigned staff manage checklists" on public.inspection_checklists for all to authenticated using (
  exists (select 1 from public.inspections i where i.id=inspection_id and public.can_access_work_order(i.work_order_id))
) with check (
  exists (select 1 from public.inspections i where i.id=inspection_id and public.can_access_work_order(i.work_order_id))
);
create policy "staff and client view service reports" on public.service_reports for select to authenticated using (
  public.can_access_work_order(work_order_id) or (client_visible and exists (
    select 1 from public.work_orders w where w.id=work_order_id and w.organization_id=public.my_organization_id()
  ))
);
create policy "authorized staff manage reports" on public.service_reports for all to authenticated using (public.can_manage_work_order(work_order_id)) with check (public.can_manage_work_order(work_order_id));
create policy "staff and client view report attachments" on public.report_attachments for select to authenticated using (
  exists (select 1 from public.service_reports r where r.id=report_id and public.can_access_work_order(r.work_order_id))
  or exists (
    select 1 from public.service_reports r join public.work_orders w on w.id=r.work_order_id
    where r.id=report_id and r.client_visible and w.organization_id=public.my_organization_id()
  )
);
create policy "staff manage report attachments" on public.report_attachments for all to authenticated using (
  exists (select 1 from public.service_reports r where r.id=report_id and public.can_manage_work_order(r.work_order_id))
) with check (
  exists (select 1 from public.service_reports r where r.id=report_id and public.can_manage_work_order(r.work_order_id))
);
create policy "authorized staff manage inquiry attachments" on public.inquiry_attachments for all to authenticated using (public.can_manage_inquiries()) with check (public.can_manage_inquiries());
create policy "authorized staff manage quotation items" on public.quotation_items for all to authenticated using (public.can_manage_inquiries() or public.can_manage_operations()) with check (public.can_manage_inquiries() or public.can_manage_operations());
create policy "finance manage invoice items" on public.invoice_items for all to authenticated using (public.has_finance_access()) with check (public.has_finance_access());
create policy "staff manage complaints" on public.complaints for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "clients submit complaints" on public.complaints for insert to authenticated with check (
  organization_id=public.my_organization_id() and submitted_by=auth.uid() and status='open'
);
create policy "clients view own complaints" on public.complaints for select to authenticated using (organization_id=public.my_organization_id());
create policy "public view approved portfolio" on public.project_portfolio for select to anon, authenticated using (is_published and client_approved);
create policy "staff manage portfolio" on public.project_portfolio for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage company settings" on public.company_settings for all to authenticated using (public.has_admin_access()) with check (public.has_admin_access());
create policy "admins view audit logs" on public.audit_logs for select to authenticated using (public.has_admin_access());
-- Audit rows are inserted only by trusted database triggers/functions, never directly by clients.

-- Add guarded read-only access for client portal entities. RLS still scopes each client to its organization.
create policy "clients view own organization" on public.organizations for select to authenticated using (id=public.my_organization_id());
create policy "clients view own properties" on public.properties for select to authenticated using (organization_id=public.my_organization_id());
-- Clients receive quote data through column-safe security-definer RPCs below; direct table reads expose internal costs.create policy "clients view own contracts" on public.contracts for select to authenticated using (organization_id=public.my_organization_id());
create policy "clients view own work orders" on public.work_orders for select to authenticated using (organization_id=public.my_organization_id());
create policy "clients view own contract schedules" on public.contract_schedules for select to authenticated using (
  exists (select 1 from public.contracts c where c.id=contract_id and c.organization_id=public.my_organization_id())
);
create policy "clients view own assets" on public.assets for select to authenticated using (
  exists (select 1 from public.properties p where p.id=property_id and p.organization_id=public.my_organization_id())
);
create policy "clients view own invoices" on public.invoices for select to authenticated using (organization_id=public.my_organization_id());
create policy "clients view own invoice items" on public.invoice_items for select to authenticated using (
  exists (select 1 from public.invoices i where i.id=invoice_id and i.organization_id=public.my_organization_id())
);
create policy "clients view own verified payments" on public.payments for select to authenticated using (
  verification_status='verified' and exists (
    select 1 from public.invoices i where i.id=invoice_id and i.organization_id=public.my_organization_id()
  )
);

-- Apply record grants; RLS is the row-level authority.
grant select, insert, update, delete on public.assets, public.employees, public.teams, public.team_members,
  public.contract_schedules, public.work_order_assignments, public.work_order_tasks, public.inspections,
  public.inspection_checklists, public.service_reports, public.report_attachments,
  public.inquiry_attachments, public.quotation_items, public.invoice_items, public.complaints,
  public.project_portfolio, public.company_settings, public.audit_logs to authenticated;
grant select on public.project_portfolio to anon;
