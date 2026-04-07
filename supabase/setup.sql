create extension if not exists pgcrypto;

do $$
begin
  create type public.booking_status as enum ('confirmed', 'pending', 'cancelled');
exception
  when duplicate_object then null;
end
$$;

create or replace function public.generate_booking_ref()
returns text
language sql
as $$
  select 'BK-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8));
$$;

create table if not exists public.agencies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  booking_ref text not null unique default public.generate_booking_ref(),
  client_name text not null,
  activity_name text not null,
  travel_date date not null,
  amount numeric(10, 2) not null check (amount > 0),
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists agencies_owner_id_idx on public.agencies (owner_id);
create index if not exists bookings_agency_id_idx on public.bookings (agency_id);
create index if not exists bookings_travel_date_idx on public.bookings (travel_date);

alter table public.agencies enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "Agencies can view their own record" on public.agencies;
create policy "Agencies can view their own record"
on public.agencies
for select
to authenticated
using (owner_id = auth.uid());

drop policy if exists "Agencies can insert their own record" on public.agencies;
create policy "Agencies can insert their own record"
on public.agencies
for insert
to authenticated
with check (owner_id = auth.uid());

drop policy if exists "Agencies can update their own record" on public.agencies;
create policy "Agencies can update their own record"
on public.agencies
for update
to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "Agencies can delete their own record" on public.agencies;
create policy "Agencies can delete their own record"
on public.agencies
for delete
to authenticated
using (owner_id = auth.uid());

drop policy if exists "Agencies can view their own bookings" on public.bookings;
create policy "Agencies can view their own bookings"
on public.bookings
for select
to authenticated
using (
  exists (
    select 1
    from public.agencies
    where agencies.id = bookings.agency_id
      and agencies.owner_id = auth.uid()
  )
);

drop policy if exists "Agencies can insert their own bookings" on public.bookings;
create policy "Agencies can insert their own bookings"
on public.bookings
for insert
to authenticated
with check (
  exists (
    select 1
    from public.agencies
    where agencies.id = bookings.agency_id
      and agencies.owner_id = auth.uid()
  )
);

drop policy if exists "Agencies can update their own bookings" on public.bookings;
create policy "Agencies can update their own bookings"
on public.bookings
for update
to authenticated
using (
  exists (
    select 1
    from public.agencies
    where agencies.id = bookings.agency_id
      and agencies.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.agencies
    where agencies.id = bookings.agency_id
      and agencies.owner_id = auth.uid()
  )
);

drop policy if exists "Agencies can delete their own bookings" on public.bookings;
create policy "Agencies can delete their own bookings"
on public.bookings
for delete
to authenticated
using (
  exists (
    select 1
    from public.agencies
    where agencies.id = bookings.agency_id
      and agencies.owner_id = auth.uid()
  )
);

grant usage on schema public to authenticated;
grant usage on type public.booking_status to authenticated;
grant select, insert, update, delete on public.agencies to authenticated;
grant select, insert, update, delete on public.bookings to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_agency_id uuid;
  resolved_agency_name text;
begin
  resolved_agency_name := coalesce(
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'agency_name', '')), ''),
    split_part(coalesce(new.email, 'new-agency@example.com'), '@', 1) || ' Travel'
  );

  insert into public.agencies (owner_id, name)
  values (new.id, resolved_agency_name)
  on conflict (owner_id) do update
  set name = excluded.name
  returning id into new_agency_id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();
