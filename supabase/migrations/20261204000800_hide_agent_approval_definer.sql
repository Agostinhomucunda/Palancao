-- Move the privileged implementation out of the exposed PostgREST schema.
create or replace function private.approve_agent_application(_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant_id uuid;
begin
  if not private.has_role('admin') then
    raise exception 'Administrator role required';
  end if;

  update public.agent_applications
     set status = 'approved',
         reviewed_by = (select auth.uid()),
         reviewed_at = now(),
         updated_at = now()
   where id = _application_id and status = 'pending'
   returning user_id into applicant_id;

  if applicant_id is null then
    raise exception 'Pending application not found';
  end if;

  insert into public.user_roles (user_id, role, granted_by)
  values (applicant_id, 'agent', (select auth.uid()))
  on conflict (user_id, role) do nothing;

  insert into public.agent_profiles (user_id, specialties, is_verified, is_available)
  select applicant_id, a.specialties, true, true
    from public.agent_applications a
   where a.id = _application_id
  on conflict (user_id) do update
    set is_verified = true,
        updated_at = now();
end;
$$;

revoke all on function private.approve_agent_application(uuid) from public, anon, authenticated;
grant execute on function private.approve_agent_application(uuid) to authenticated;

create or replace function public.admin_approve_agent_application(application_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.approve_agent_application(application_id);
$$;

revoke all on function public.admin_approve_agent_application(uuid) from public, anon;
grant execute on function public.admin_approve_agent_application(uuid) to authenticated;
