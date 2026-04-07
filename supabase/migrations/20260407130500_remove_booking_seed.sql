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
