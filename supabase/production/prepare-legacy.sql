-- Archive the known legacy layout only while it is empty.
lock table public.community_posts, public.community_media, public.community_storage_config,
  storage.objects in share row exclusive mode;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'community_posts' and column_name = 'nickname'
  ) or exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'community_posts' and column_name = 'photo_count'
  ) then
    raise exception 'Unexpected community schema. Review the migration target.';
  end if;

  if exists (select 1 from public.community_posts)
    or exists (select 1 from public.community_media)
    or exists (select 1 from storage.objects where bucket_id in ('community-photos', 'community-videos')) then
    raise exception 'Legacy community content exists. Prepare a content migration before continuing.';
  end if;

  if not exists (select 1 from auth.users where id = '27a2f433-bed6-4463-90f6-6c8a4e41c031') then
    raise exception 'The configured production owner is missing from Auth.';
  end if;

  if exists (
    select 1 from storage.buckets where id in ('community-photos', 'community-videos') and public
  ) then
    raise exception 'An existing community bucket is public. Review its configuration first.';
  end if;
end $$;

create schema community_legacy;
revoke all on schema community_legacy from public, anon, authenticated;
alter table public.community_media set schema community_legacy;
alter table public.community_posts set schema community_legacy;
alter table public.community_storage_config set schema community_legacy;
alter function public.community_check_capacity() set schema community_legacy;
revoke all on all tables in schema community_legacy from public, anon, authenticated;
revoke all on all functions in schema community_legacy from public, anon, authenticated;

-- Keep the old policy for reference without evaluating it for app users.
alter policy community_storage_read_own on storage.objects to postgres;
