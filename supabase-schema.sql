-- Comfort Lanka AC Care: shared database with staff-only management and per-unit QR access.
-- Run this complete file in Supabase Dashboard → SQL Editor.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists public.staff_members (
  email text primary key check (email = lower(btrim(email))),
  created_at timestamptz not null default now()
);

create table if not exists public.ac_units (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique check (public_id ~ '^[A-Za-z0-9_-]{2,32}$'),
  qr_token uuid not null unique default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 120),
  customer_name text not null check (length(btrim(customer_name)) between 1 and 120),
  customer_phone text not null default '',
  location text not null default '',
  model text not null default '',
  serial_number text not null default '',
  installed_on date,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.service_records (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.ac_units(id) on delete cascade,
  performed_on date not null default current_date,
  service_type text not null check (service_type in ('maintenance','installation','breakdown')),
  technician text not null default 'Service Team',
  checklist jsonb not null default '[]'::jsonb check (jsonb_typeof(checklist) = 'array'),
  note text not null default '' check (length(note) <= 2000),
  interval_days integer not null default 180 check (interval_days between 30 and 730),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.ac_units(id) on delete cascade,
  customer_name text not null check (length(btrim(customer_name)) between 1 and 120),
  customer_phone text not null check (length(btrim(customer_phone)) between 7 and 32),
  preferred_date date not null,
  service_type text not null check (service_type in ('maintenance','installation','breakdown')),
  note text not null default '' check (length(note) <= 1000),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists service_records_unit_date_idx on public.service_records (unit_id, performed_on desc);
create index if not exists booking_requests_date_idx on public.booking_requests (preferred_date, created_at desc);

alter table public.staff_members enable row level security;
alter table public.ac_units enable row level security;
alter table public.service_records enable row level security;
alter table public.booking_requests enable row level security;
grant usage on schema public to anon, authenticated;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members sm
    where sm.email = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );
$$;
revoke all on function private.is_staff() from public, anon, authenticated;
grant execute on function private.is_staff() to authenticated;

drop policy if exists "Staff can check their own membership" on public.staff_members;
create policy "Staff can check their own membership"
  on public.staff_members for select to authenticated
  using (email = lower(coalesce((select auth.jwt() ->> 'email'), '')));

drop policy if exists "Staff manage AC units" on public.ac_units;
create policy "Staff manage AC units"
  on public.ac_units for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

drop policy if exists "Staff manage service records" on public.service_records;
create policy "Staff manage service records"
  on public.service_records for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

drop policy if exists "Staff manage booking requests" on public.booking_requests;
create policy "Staff manage booking requests"
  on public.booking_requests for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

revoke all on table public.staff_members from anon, authenticated;
revoke all on table public.ac_units from anon, authenticated;
revoke all on table public.service_records from anon, authenticated;
revoke all on table public.booking_requests from anon, authenticated;
grant select on table public.staff_members to authenticated;
grant select, insert, update, delete on table public.ac_units to authenticated;
grant select, insert, update, delete on table public.service_records to authenticated;
grant select, insert, update, delete on table public.booking_requests to authenticated;

-- The QR token grants read access only to that unit's customer-safe service history.
create or replace function public.get_qr_unit(p_qr_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', u.public_id,
    'name', u.name,
    'model', u.model,
    'services', coalesce(svc.items, '[]'::jsonb)
  )
  from public.ac_units u
  left join lateral (
    select jsonb_agg(jsonb_build_object(
      'id', sr.id,
      'date', sr.performed_on,
      'type', sr.service_type,
      'interval', sr.interval_days,
      'technician', sr.technician,
      'checked', sr.checklist,
      'note', sr.note
    ) order by sr.performed_on desc, sr.created_at desc) as items
    from public.service_records sr
    where sr.unit_id = u.id
  ) svc on true
  where u.qr_token = p_qr_token;
$$;

-- The public booking form can submit requests but cannot read the booking list or customer records.
create or replace function public.submit_qr_booking(
  p_qr_token uuid,
  p_customer_name text,
  p_customer_phone text,
  p_preferred_date date,
  p_service_type text,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_unit uuid;
  new_booking uuid;
begin
  if length(btrim(coalesce(p_customer_name, ''))) not between 1 and 120 then
    raise exception 'Enter a valid name.' using errcode = '22023';
  end if;
  if length(btrim(coalesce(p_customer_phone, ''))) not between 7 and 32 then
    raise exception 'Enter a valid phone number.' using errcode = '22023';
  end if;
  if p_preferred_date < current_date or p_preferred_date > current_date + 180 then
    raise exception 'Choose a date within the next 180 days.' using errcode = '22023';
  end if;
  if p_service_type not in ('maintenance','installation','breakdown') then
    raise exception 'Choose a valid service type.' using errcode = '22023';
  end if;
  if length(coalesce(p_note, '')) > 1000 then
    raise exception 'The note is too long.' using errcode = '22023';
  end if;

  select u.id into target_unit
  from public.ac_units u
  where u.qr_token = p_qr_token;
  if target_unit is null then
    raise exception 'This QR code is invalid or no longer active.' using errcode = '22023';
  end if;

  insert into public.booking_requests (unit_id, customer_name, customer_phone, preferred_date, service_type, note)
  values (target_unit, btrim(p_customer_name), btrim(p_customer_phone), p_preferred_date, p_service_type, btrim(coalesce(p_note, '')))
  returning id into new_booking;

  return jsonb_build_object('id', new_booking, 'status', 'pending');
end;
$$;

revoke all on function public.get_qr_unit(uuid) from public, anon, authenticated;
revoke all on function public.submit_qr_booking(uuid,text,text,date,text,text) from public, anon, authenticated;
grant execute on function public.get_qr_unit(uuid) to anon, authenticated;
grant execute on function public.submit_qr_booking(uuid,text,text,date,text,text) to anon, authenticated;

comment on table public.booking_requests is 'Private to signed-in Comfort Lanka staff. Public booking uses submit_qr_booking().';
comment on table public.staff_members is 'Allowlist of emails authorized to manage AC data.';
