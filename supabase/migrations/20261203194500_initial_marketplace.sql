-- PALANCÃO initial marketplace schema. No payment processing or transaction ledger.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) between 1 and 80),
  bio text not null default '' check (char_length(bio) <= 1600),
  avatar_path text,
  whatsapp_public text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'agent')),
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create or replace function public.has_role(_role text)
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
revoke all on function public.has_role(text) from public;
grant execute on function public.has_role(text) to anon, authenticated;

create table public.categories (
  id smallint primary key check (id between 0 and 99),
  slug text not null unique,
  name text not null unique,
  is_active boolean not null default true,
  sort_order smallint not null default 0
);

insert into public.categories (id, slug, name, sort_order) values
  (0, 'desenvolvimento-web', 'Desenvolvimento Web e Aplicações', 0),
  (1, 'design-criatividade', 'Design e Criatividade', 1),
  (2, 'marketing-digital', 'Marketing Digital', 2),
  (3, 'produtos-software', 'Produtos Digitais e Software', 3),
  (4, 'educacao-cursos', 'Educação Online e Cursos', 4),
  (5, 'consultoria-servicos', 'Consultoria e Serviços Digitais', 5),
  (6, 'gestao-automacao', 'Gestão e Automação', 6),
  (7, 'assistencia-virtual', 'Assistência Virtual e Suporte', 7),
  (8, 'criadores-digitais', 'Produtos Digitais para Criadores', 8),
  (9, 'outras-categorias', 'Outras Categorias', 9);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  category_id smallint not null references public.categories(id),
  kind text not null check (kind in ('product', 'service')),
  title text not null check (char_length(title) between 3 and 90),
  description text not null check (char_length(description) between 10 and 6000),
  price_kz bigint check (price_kz is null or price_kz >= 0),
  image_path text,
  whatsapp text,
  payment_methods text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected', 'paused')),
  is_featured boolean not null default false,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (image_path is null or image_path like seller_id::text || '/%'),
  check (kind <> 'service' or cardinality(payment_methods) = 0),
  check (payment_methods <@ array['paypay', 'mcx']::text[])
);
create index listings_public_sort_idx on public.listings (status, is_featured desc, created_at desc);
create index listings_category_kind_idx on public.listings (category_id, kind, status);
create index listings_seller_idx on public.listings (seller_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.guard_listing_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not public.has_role('admin') then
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

  if not public.has_role('admin') then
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
create trigger listings_guard_changes before insert or update on public.listings
for each row execute function public.guard_listing_changes();

create table public.agent_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  experience text not null check (char_length(experience) between 20 and 4000),
  specialties smallint[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (specialties <@ array[0,1,2,3,4,5,6,7,8,9]::smallint[])
);

create table public.agent_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  specialties smallint[] not null default '{}',
  region text,
  is_verified boolean not null default false,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (specialties <@ array[0,1,2,3,4,5,6,7,8,9]::smallint[])
);
create or replace function public.guard_agent_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not public.has_role('admin') then
      if (select auth.uid()) is null or not public.has_role('agent') then raise exception 'Approved agent role required'; end if;
      new.user_id := (select auth.uid());
      new.is_verified := false;
    end if;
  elsif not public.has_role('admin') then
    if new.user_id is distinct from old.user_id or new.is_verified is distinct from old.is_verified then
      raise exception 'Only administrators may change agent verification';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger agent_profiles_guard before insert or update on public.agent_profiles
for each row execute function public.guard_agent_profile();

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  agent_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (buyer_id <> seller_id)
);
create index conversations_buyer_idx on public.conversations (buyer_id, updated_at desc);
create index conversations_seller_idx on public.conversations (seller_id, updated_at desc);
create index conversations_agent_idx on public.conversations (agent_id, updated_at desc);

create or replace function public.is_conversation_member(_conversation_id uuid)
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
revoke all on function public.is_conversation_member(uuid) from public;
grant execute on function public.is_conversation_member(uuid) to authenticated;

create or replace function public.guard_conversation_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing_seller uuid;
begin
  if tg_op = 'INSERT' then
    if public.has_role('admin') then return new; end if;
    if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
    select l.seller_id into listing_seller from public.listings l where l.id = new.listing_id and l.status = 'published';
    if listing_seller is null then raise exception 'Published listing required'; end if;
    new.buyer_id := (select auth.uid());
    new.seller_id := listing_seller;
    new.agent_id := null;
    new.updated_at := now();
    return new;
  end if;
  if not public.has_role('admin') then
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
create trigger conversations_guard before insert or update on public.conversations
for each row execute function public.guard_conversation_changes();

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index messages_conversation_time_idx on public.messages (conversation_id, created_at);

create table public.agent_assistance_requests (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  requester_id uuid not null references public.profiles(id) on delete cascade,
  assigned_agent_id uuid references public.profiles(id) on delete set null,
  details text check (details is null or char_length(details) <= 2000),
  status text not null default 'open' check (status in ('open', 'assigned', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index agent_requests_status_idx on public.agent_assistance_requests (status, created_at desc);
create index agent_requests_assignee_idx on public.agent_assistance_requests (assigned_agent_id, created_at desc);
create or replace function public.guard_agent_request()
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
    if not public.has_role('admin') then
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
  if public.has_role('admin') then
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
create trigger agent_requests_guard before insert or update on public.agent_assistance_requests
for each row execute function public.guard_agent_request();

create table public.service_engagements (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  buyer_confirmed_at timestamptz,
  seller_confirmed_at timestamptz,
  status text not null default 'active' check (status in ('active', 'completed')),
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);
create or replace function public.guard_service_engagement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare listing_seller uuid;
begin
  if tg_op = 'INSERT' then
    if public.has_role('admin') then return new; end if;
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
  if public.has_role('admin') then return new; end if;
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
create trigger service_engagement_guard before insert or update on public.service_engagements
for each row execute function public.guard_service_engagement();

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  engagement_id uuid not null references public.service_engagements(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (body is null or char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  unique (engagement_id, reviewer_id),
  check (reviewer_id <> reviewee_id)
);
create index reviews_listing_idx on public.reviews (listing_id, created_at desc);
create or replace function public.guard_review_insert()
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
create trigger reviews_guard before insert on public.reviews
for each row execute function public.guard_review_insert();
create view public.listing_rating_summary as
select listing_id, round(avg(rating)::numeric, 1) as rating, count(*)::integer as rating_count
from public.reviews group by listing_id;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 120),
  details text not null check (char_length(details) between 10 and 4000),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index reports_status_idx on public.reports (status, created_at desc);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('message', 'listing', 'agent_request', 'report', 'system')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 1000),
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create or replace function public.guard_notification_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id or new.kind is distinct from old.kind
    or new.title is distinct from old.title or new.body is distinct from old.body
    or new.href is distinct from old.href or new.created_at is distinct from old.created_at then
    raise exception 'Only notification read status may be changed';
  end if;
  return new;
end;
$$;
create trigger notifications_guard_update before update on public.notifications
for each row execute function public.guard_notification_update();

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger applications_updated_at before update on public.agent_applications for each row execute function public.set_updated_at();
create trigger agent_profiles_updated_at before update on public.agent_profiles for each row execute function public.set_updated_at();
create trigger conversations_updated_at before update on public.conversations for each row execute function public.set_updated_at();
create trigger agent_requests_updated_at before update on public.agent_assistance_requests for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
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
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.agent_applications enable row level security;
alter table public.agent_profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.agent_assistance_requests enable row level security;
alter table public.service_engagements enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;
alter table public.listing_rating_summary set (security_invoker = true);

create policy "public profiles are readable" on public.profiles for select to anon, authenticated using (true);
create policy "users insert their profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "users update their profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "categories are public" on public.categories for select to anon, authenticated using (is_active or public.has_role('admin'));
create policy "admins manage categories" on public.categories for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "published listings and owners can read" on public.listings for select to anon, authenticated using (status = 'published' or seller_id = (select auth.uid()) or public.has_role('admin'));
create policy "owners create pending listings" on public.listings for insert to authenticated with check ((seller_id = (select auth.uid()) and status = 'pending' and not is_featured) or public.has_role('admin'));
create policy "owners update listings admins moderate" on public.listings for update to authenticated using (seller_id = (select auth.uid()) or public.has_role('admin')) with check (seller_id = (select auth.uid()) or public.has_role('admin'));
create policy "owners delete pending listings admins manage" on public.listings for delete to authenticated using ((seller_id = (select auth.uid()) and status in ('pending', 'rejected', 'paused')) or public.has_role('admin'));

create policy "applicants read own and admins read all" on public.agent_applications for select to authenticated using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "users apply as agents" on public.agent_applications for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);
create policy "admins review applications" on public.agent_applications for update to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "verified agents and profile owners are readable" on public.agent_profiles for select to anon, authenticated using (is_verified or user_id = (select auth.uid()) or public.has_role('admin'));
create policy "approved agents create profile" on public.agent_profiles for insert to authenticated with check (user_id = (select auth.uid()) and public.has_role('agent'));
create policy "agents update own profile" on public.agent_profiles for update to authenticated using (user_id = (select auth.uid()) or public.has_role('admin')) with check (user_id = (select auth.uid()) or public.has_role('admin'));

create policy "conversation participants read" on public.conversations for select to authenticated using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or agent_id = (select auth.uid()) or public.has_role('admin'));
create policy "buyers create conversations for published listings" on public.conversations for insert to authenticated with check (
  buyer_id = (select auth.uid()) and agent_id is null and exists (
    select 1 from public.listings l where l.id = listing_id and l.status = 'published' and l.seller_id = seller_id and l.seller_id <> (select auth.uid())
  )
);
create policy "admins assign conversation agents" on public.conversations for update to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "participants read messages" on public.messages for select to authenticated using (public.is_conversation_member(conversation_id) or public.has_role('admin'));
create policy "participants send messages" on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and public.is_conversation_member(conversation_id));

create policy "request parties and admins read agent requests" on public.agent_assistance_requests for select to authenticated using (
  requester_id = (select auth.uid()) or public.has_role('admin') or assigned_agent_id = (select auth.uid()) or exists (
    select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())
  )
);
create policy "authenticated users request product agent" on public.agent_assistance_requests for insert to authenticated with check (
  requester_id = (select auth.uid()) and exists (select 1 from public.listings l where l.id = listing_id and l.kind = 'product' and l.status = 'published')
);
create policy "admins and assigned agents manage request status" on public.agent_assistance_requests for update to authenticated using (public.has_role('admin') or assigned_agent_id = (select auth.uid())) with check (public.has_role('admin') or assigned_agent_id = (select auth.uid()));

create policy "service participants read engagements" on public.service_engagements for select to authenticated using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or public.has_role('admin'));
create policy "buyers start engagements for published services" on public.service_engagements for insert to authenticated with check (
  buyer_id = (select auth.uid()) and exists (select 1 from public.listings l where l.id = listing_id and l.kind = 'service' and l.status = 'published' and l.seller_id = seller_id and l.seller_id <> (select auth.uid()))
);
create policy "service participants confirm completion" on public.service_engagements for update to authenticated using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or public.has_role('admin')) with check (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or public.has_role('admin'));

create policy "reviews are public" on public.reviews for select to anon, authenticated using (true);
create policy "buyers review completed services" on public.reviews for insert to authenticated with check (
  reviewer_id = (select auth.uid()) and exists (select 1 from public.service_engagements e where e.id = engagement_id and e.status = 'completed' and e.buyer_id = (select auth.uid()))
);

create policy "reporters and admins read reports" on public.reports for select to authenticated using (reporter_id = (select auth.uid()) or public.has_role('admin'));
create policy "authenticated users submit reports" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()) and status = 'open');
create policy "admins moderate reports" on public.reports for update to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "users read own favorites" on public.favorites for select to authenticated using (user_id = (select auth.uid()));
create policy "users manage own favorites" on public.favorites for insert to authenticated with check (user_id = (select auth.uid()));
create policy "users remove own favorites" on public.favorites for delete to authenticated using (user_id = (select auth.uid()));

create policy "users read own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "users mark own notifications read" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Explicit grants are still subject to RLS above.
grant select on public.profiles, public.categories, public.listings, public.agent_profiles, public.reviews, public.listing_rating_summary to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.listings to authenticated;
grant select, insert, update on public.agent_applications to authenticated;
grant select, insert, update on public.agent_profiles to authenticated;
grant select, insert, update on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update on public.agent_assistance_requests to authenticated;
grant select, insert, update on public.service_engagements to authenticated;
grant select, insert on public.reviews to authenticated;
grant select, insert, update on public.reports to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, update on public.notifications to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-images', 'listing-images', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']),
  ('message-attachments', 'message-attachments', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "public read listing images" on storage.objects for select to anon, authenticated using (bucket_id = 'listing-images');
create policy "owners upload listing images" on storage.objects for insert to authenticated with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owners update listing images" on storage.objects for update to authenticated using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owners delete listing images" on storage.objects for delete to authenticated using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "public read avatars" on storage.objects for select to anon, authenticated using (bucket_id = 'avatars');
create policy "owners upload avatars" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owners update avatars" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owners delete avatars" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "conversation participants read attachments" on storage.objects for select to authenticated using (
  bucket_id = 'message-attachments' and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
create policy "conversation participants upload attachments" on storage.objects for insert to authenticated with check (
  bucket_id = 'message-attachments' and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
create policy "conversation participants update attachments" on storage.objects for update to authenticated using (
  bucket_id = 'message-attachments' and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
) with check (bucket_id = 'message-attachments' and public.is_conversation_member(((storage.foldername(name))[1])::uuid));
create policy "conversation participants delete attachments" on storage.objects for delete to authenticated using (
  bucket_id = 'message-attachments' and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
