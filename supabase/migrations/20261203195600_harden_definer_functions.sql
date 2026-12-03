-- Harden SECURITY DEFINER functions without changing the initial migration.
-- ALTER FUNCTION ... SET SCHEMA preserves function OIDs and trigger dependencies.
-- Keep this schema out of Supabase's configured PostgREST exposed-schema list.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

alter function public.has_role(text) set schema private;
alter function public.is_conversation_member(uuid) set schema private;
alter function public.guard_listing_changes() set schema private;
alter function public.guard_agent_profile() set schema private;
alter function public.guard_conversation_changes() set schema private;
alter function public.guard_agent_request() set schema private;
alter function public.guard_service_engagement() set schema private;
alter function public.guard_review_insert() set schema private;
alter function public.handle_new_user() set schema private;

create or replace function private.has_role(_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = _role
  );
$$;

create or replace function private.is_conversation_member(_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    where c.id = _conversation_id
      and (c.buyer_id = (select auth.uid()) or c.seller_id = (select auth.uid()) or c.agent_id = (select auth.uid()))
  );
$$;

create or replace function private.guard_listing_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not private.has_role('admin') then
      if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
      new.seller_id := (select auth.uid());
      new.status := 'pending';
      new.is_featured := false;
      new.approved_at := null;
    elsif new.status = 'published' then
      new.approved_at := coalesce(new.approved_at, now());
    end if;
    new.updated_at := now();
    return new;
  end if;
  if not private.has_role('admin') then
    if new.seller_id is distinct from old.seller_id
      or new.status is distinct from old.status
      or new.is_featured is distinct from old.is_featured
      or new.approved_at is distinct from old.approved_at then
      raise exception 'Only administrators may change listing ownership, publication or featured status';
    end if;
  elsif new.status = 'published' and old.status is distinct from 'published' then
    new.approved_at := coalesce(new.approved_at, now());
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.guard_agent_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not private.has_role('admin') then
      if (select auth.uid()) is null or not private.has_role('agent') then raise exception 'Approved agent role required'; end if;
      new.user_id := (select auth.uid());
      new.is_verified := false;
    end if;
  elsif not private.has_role('admin') then
    if new.user_id is distinct from old.user_id or new.is_verified is distinct from old.is_verified then
      raise exception 'Only administrators may change agent verification';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.guard_conversation_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing_seller uuid;
begin
  if tg_op = 'INSERT' then
    if private.has_role('admin') then return new; end if;
    if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
    select l.seller_id into listing_seller from public.listings l where l.id = new.listing_id and l.status = 'published';
    if listing_seller is null then raise exception 'Published listing required'; end if;
    new.buyer_id := (select auth.uid());
    new.seller_id := listing_seller;
    new.agent_id := null;
    new.updated_at := now();
    return new;
  end if;
  if not private.has_role('admin') then
    raise exception 'Only administrators may update conversation assignment';
  end if;
  if new.agent_id is distinct from old.agent_id and new.agent_id is not null
    and not exists (select 1 from public.agent_profiles a where a.user_id = new.agent_id and a.is_verified and a.is_available) then
    raise exception 'An available verified agent is required';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.guard_agent_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing_kind text;
  listing_status text;
begin
  if tg_op = 'INSERT' then
    if not private.has_role('admin') then
      if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
      select l.kind, l.status into listing_kind, listing_status from public.listings l where l.id = new.listing_id;
      if listing_kind <> 'product' or listing_status <> 'published' then raise exception 'Agent assistance is available only for published digital products'; end if;
      new.requester_id := (select auth.uid());
      new.assigned_agent_id := null;
      new.status := 'open';
    end if;
    new.updated_at := now();
    return new;
  end if;
  if private.has_role('admin') then
    if new.assigned_agent_id is distinct from old.assigned_agent_id and new.assigned_agent_id is not null
      and not exists (select 1 from public.agent_profiles a where a.user_id = new.assigned_agent_id and a.is_verified and a.is_available) then
      raise exception 'An available verified agent is required';
    end if;
    new.updated_at := now();
    return new;
  end if;
  if new.listing_id is distinct from old.listing_id or new.requester_id is distinct from old.requester_id
    or new.assigned_agent_id is distinct from old.assigned_agent_id or new.details is distinct from old.details
    or new.status not in ('assigned', 'closed') then
    raise exception 'Only an assigned agent may close this assistance request';
  end if;
  if old.assigned_agent_id is distinct from (select auth.uid()) then raise exception 'Assigned agent required'; end if;
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.guard_service_engagement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare listing_seller uuid;
begin
  if tg_op = 'INSERT' then
    if private.has_role('admin') then return new; end if;
    if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
    select l.seller_id into listing_seller from public.listings l where l.id = new.listing_id and l.kind = 'service' and l.status = 'published';
    if listing_seller is null or listing_seller = (select auth.uid()) then raise exception 'A published service by another user is required'; end if;
    new.buyer_id := (select auth.uid());
    new.seller_id := listing_seller;
    new.status := 'active';
    new.buyer_confirmed_at := null;
    new.seller_confirmed_at := null;
    return new;
  end if;
  if private.has_role('admin') then return new; end if;
  if new.listing_id is distinct from old.listing_id or new.buyer_id is distinct from old.buyer_id
    or new.seller_id is distinct from old.seller_id then raise exception 'Engagement participants are immutable'; end if;
  if (select auth.uid()) = old.buyer_id then
    if old.buyer_confirmed_at is not null and new.buyer_confirmed_at is distinct from old.buyer_confirmed_at then raise exception 'Confirmation cannot be revoked'; end if;
    new.buyer_confirmed_at := coalesce(old.buyer_confirmed_at, now());
    new.seller_confirmed_at := old.seller_confirmed_at;
  elsif (select auth.uid()) = old.seller_id then
    if old.seller_confirmed_at is not null and new.seller_confirmed_at is distinct from old.seller_confirmed_at then raise exception 'Confirmation cannot be revoked'; end if;
    new.seller_confirmed_at := coalesce(old.seller_confirmed_at, now());
    new.buyer_confirmed_at := old.buyer_confirmed_at;
  else
    raise exception 'Engagement participant required';
  end if;
  new.status := case when new.buyer_confirmed_at is not null and new.seller_confirmed_at is not null then 'completed' else 'active' end;
  return new;
end;
$$;

create or replace function private.guard_review_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare e public.service_engagements%rowtype;
begin
  select * into e from public.service_engagements where id = new.engagement_id;
  if not found or e.status <> 'completed' or e.buyer_id <> (select auth.uid()) then raise exception 'A completed service engagement is required'; end if;
  new.listing_id := e.listing_id;
  new.reviewer_id := e.buyer_id;
  new.reviewee_id := e.seller_id;
  return new;
end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(left(new.raw_user_meta_data ->> 'display_name', 80), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Utilizador'
    )
  ) on conflict (id) do nothing;
  return new;
end;
$$;

-- Policy helpers only: no PUBLIC execution and no trigger-function execution grants.
revoke all on function private.has_role(text) from public, anon, authenticated;
revoke all on function private.is_conversation_member(uuid) from public, anon, authenticated;
grant execute on function private.has_role(text) to anon, authenticated;
grant execute on function private.is_conversation_member(uuid) to authenticated;
revoke all on function private.guard_listing_changes() from public, anon, authenticated;
revoke all on function private.guard_agent_profile() from public, anon, authenticated;
revoke all on function private.guard_conversation_changes() from public, anon, authenticated;
revoke all on function private.guard_agent_request() from public, anon, authenticated;
revoke all on function private.guard_service_engagement() from public, anon, authenticated;
revoke all on function private.guard_review_insert() from public, anon, authenticated;
revoke all on function private.handle_new_user() from public, anon, authenticated;

-- Update every policy expression that called the former public helper.
drop policy "users read own roles" on public.user_roles;
create policy "users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or private.has_role('admin'));

drop policy "categories are public" on public.categories;
drop policy "admins manage categories" on public.categories;
create policy "categories are public" on public.categories for select to anon, authenticated using (is_active or private.has_role('admin'));
create policy "admins insert categories" on public.categories for insert to authenticated with check (private.has_role('admin'));
create policy "admins update categories" on public.categories for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy "admins delete categories" on public.categories for delete to authenticated using (private.has_role('admin'));

drop policy "published listings and owners can read" on public.listings;
create policy "published listings and owners can read" on public.listings for select to anon, authenticated using (status = 'published' or seller_id = (select auth.uid()) or private.has_role('admin'));
drop policy "owners create pending listings" on public.listings;
create policy "owners create pending listings" on public.listings for insert to authenticated with check ((seller_id = (select auth.uid()) and status = 'pending' and not is_featured) or private.has_role('admin'));
drop policy "owners update listings admins moderate" on public.listings;
create policy "owners update listings admins moderate" on public.listings for update to authenticated using (seller_id = (select auth.uid()) or private.has_role('admin')) with check (seller_id = (select auth.uid()) or private.has_role('admin'));
drop policy "owners delete pending listings admins manage" on public.listings;
create policy "owners delete pending listings admins manage" on public.listings for delete to authenticated using ((seller_id = (select auth.uid()) and status in ('pending', 'rejected', 'paused')) or private.has_role('admin'));

drop policy "applicants read own and admins read all" on public.agent_applications;
create policy "applicants read own and admins read all" on public.agent_applications for select to authenticated using (user_id = (select auth.uid()) or private.has_role('admin'));
drop policy "admins review applications" on public.agent_applications;
create policy "admins review applications" on public.agent_applications for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));

drop policy "verified agents and profile owners are readable" on public.agent_profiles;
create policy "verified agents and profile owners are readable" on public.agent_profiles for select to anon, authenticated using (is_verified or user_id = (select auth.uid()) or private.has_role('admin'));
drop policy "approved agents create profile" on public.agent_profiles;
create policy "approved agents create profile" on public.agent_profiles for insert to authenticated with check (user_id = (select auth.uid()) and private.has_role('agent'));
drop policy "agents update own profile" on public.agent_profiles;
create policy "agents update own profile" on public.agent_profiles for update to authenticated using (user_id = (select auth.uid()) or private.has_role('admin')) with check (user_id = (select auth.uid()) or private.has_role('admin'));

drop policy "conversation participants read" on public.conversations;
create policy "conversation participants read" on public.conversations for select to authenticated using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or agent_id = (select auth.uid()) or private.has_role('admin'));
drop policy "admins assign conversation agents" on public.conversations;
create policy "admins assign conversation agents" on public.conversations for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
drop policy "participants read messages" on public.messages;
create policy "participants read messages" on public.messages for select to authenticated using (private.is_conversation_member(conversation_id) or private.has_role('admin'));
drop policy "participants send messages" on public.messages;
create policy "participants send messages" on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and private.is_conversation_member(conversation_id));

drop policy "request parties and admins read agent requests" on public.agent_assistance_requests;
create policy "request parties and admins read agent requests" on public.agent_assistance_requests for select to authenticated using (
  requester_id = (select auth.uid()) or private.has_role('admin') or assigned_agent_id = (select auth.uid()) or exists (
    select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())
  )
);
drop policy "admins and assigned agents manage request status" on public.agent_assistance_requests;
create policy "admins and assigned agents manage request status" on public.agent_assistance_requests for update to authenticated using (private.has_role('admin') or assigned_agent_id = (select auth.uid())) with check (private.has_role('admin') or assigned_agent_id = (select auth.uid()));

drop policy "service participants read engagements" on public.service_engagements;
create policy "service participants read engagements" on public.service_engagements for select to authenticated using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or private.has_role('admin'));
drop policy "service participants confirm completion" on public.service_engagements;
create policy "service participants confirm completion" on public.service_engagements for update to authenticated using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or private.has_role('admin')) with check (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or private.has_role('admin'));

drop policy "reporters and admins read reports" on public.reports;
create policy "reporters and admins read reports" on public.reports for select to authenticated using (reporter_id = (select auth.uid()) or private.has_role('admin'));
drop policy "admins moderate reports" on public.reports;
create policy "admins moderate reports" on public.reports for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));

-- Replace public helper invocations in storage policies as well.
drop policy "conversation participants read attachments" on storage.objects;
create policy "conversation participants read attachments" on storage.objects for select to authenticated using (
  bucket_id = 'message-attachments' and private.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
drop policy "conversation participants upload attachments" on storage.objects;
create policy "conversation participants upload attachments" on storage.objects for insert to authenticated with check (
  bucket_id = 'message-attachments' and private.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
drop policy "conversation participants update attachments" on storage.objects;
create policy "conversation participants update attachments" on storage.objects for update to authenticated using (
  bucket_id = 'message-attachments' and private.is_conversation_member(((storage.foldername(name))[1])::uuid)
) with check (bucket_id = 'message-attachments' and private.is_conversation_member(((storage.foldername(name))[1])::uuid));
drop policy "conversation participants delete attachments" on storage.objects;
create policy "conversation participants delete attachments" on storage.objects for delete to authenticated using (
  bucket_id = 'message-attachments' and private.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
