-- Run in a NEW Supabase project as its database owner.
-- All user data is inaccessible through direct Data API table requests.
begin;
create schema if not exists aztec_private;
revoke all on schema aztec_private from public, anon, authenticated;
create extension if not exists pgcrypto with schema extensions;
create table if not exists aztec_private.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check(char_length(display_name) between 1 and 48)
);
create table if not exists aztec_private.access_keys (
 user_id uuid primary key references auth.users(id) on delete cascade,
 key_id uuid not null unique,
 key_hash bytea not null unique,
 created_at timestamptz not null default now(),
 revoked_at timestamptz
);
alter table aztec_private.profiles enable row level security;
alter table aztec_private.access_keys enable row level security;
revoke all on all tables in schema aztec_private from public, anon, authenticated;

create or replace function aztec_private.verified_user() returns uuid
language plpgsql stable security definer set search_path = ''
as $$
declare u uuid := auth.uid();
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) then
  raise exception 'Verified account required' using errcode='42501';
 end if;
 return u;
end; $$;
revoke all on function aztec_private.verified_user() from public, anon, authenticated;

create or replace function public.aztec_profile() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare u uuid := aztec_private.verified_user();
begin
 return jsonb_build_object('user_id',u,'email',(select email from auth.users where id=u),'display_name',coalesce((select display_name from aztec_private.profiles where user_id=u),''));
end; $$;

create or replace function public.aztec_set_profile(p_name text) returns void
language plpgsql security definer set search_path = ''
as $$
declare u uuid := aztec_private.verified_user(); n text := btrim(p_name);
begin
 if n is null or char_length(n) not between 1 and 48 or n ~ '[[:cntrl:]]' then raise exception 'Invalid display name'; end if;
 insert into aztec_private.profiles(user_id,display_name) values(u,n)
 on conflict(user_id) do update set display_name=excluded.display_name;
end; $$;

create or replace function public.aztec_key_status() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare u uuid := aztec_private.verified_user(); k aztec_private.access_keys%rowtype;
begin
 select * into k from aztec_private.access_keys where user_id=u;
 if not found then return null; end if;
 return jsonb_build_object('key_id',k.key_id,'created_at',k.created_at,'active',k.revoked_at is null);
end; $$;

create or replace function public.aztec_issue_key() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare u uuid := aztec_private.verified_user(); s text; k uuid := gen_random_uuid(); issued timestamptz := clock_timestamp(); written uuid;
begin
 s := 'R3D_' || encode(extensions.gen_random_bytes(32),'hex');
 insert into aztec_private.access_keys(user_id,key_id,key_hash,created_at,revoked_at)
 values(u,k,extensions.digest(s,'sha256'),issued,null)
 on conflict(user_id) do update set key_id=excluded.key_id,key_hash=excluded.key_hash,created_at=excluded.created_at,revoked_at=null
 where aztec_private.access_keys.revoked_at is not null
 returning key_id into written;
 if written is null then raise exception 'Active key already exists'; end if;
 return jsonb_build_object('key_id',k,'created_at',issued,'secret',s);
end; $$;

create or replace function public.aztec_revoke_key() returns void
language plpgsql security definer set search_path = ''
as $$
declare u uuid := aztec_private.verified_user();
begin
 update aztec_private.access_keys set revoked_at=clock_timestamp() where user_id=u and revoked_at is null;
end; $$;

-- Account-authenticated verification only. No anonymous key validation endpoint.
create or replace function public.aztec_check_key(p_key text) returns boolean
language plpgsql stable security definer set search_path = ''
as $$
declare u uuid := aztec_private.verified_user();
begin
 if p_key is null or p_key !~ '^R3D_[0-9a-f]{64}$' then return false; end if;
 return exists(select 1 from aztec_private.access_keys where user_id=u and revoked_at is null and key_hash=extensions.digest(p_key,'sha256'));
end; $$;

revoke all on function public.aztec_profile(), public.aztec_set_profile(text), public.aztec_key_status(), public.aztec_issue_key(), public.aztec_revoke_key(), public.aztec_check_key(text) from public, anon, authenticated;
grant execute on function public.aztec_profile(), public.aztec_set_profile(text), public.aztec_key_status(), public.aztec_issue_key(), public.aztec_revoke_key(), public.aztec_check_key(text) to authenticated;
commit;
