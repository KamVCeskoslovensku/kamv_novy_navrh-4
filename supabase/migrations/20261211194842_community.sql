begin;
create schema community_private;
create table community_private.admins (user_id uuid primary key);
insert into community_private.admins values ('27a2f433-bed6-4463-90f6-6c8a4e41c031');
create function community_private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from community_private.admins where user_id=auth.uid())
$$;
create table public.community_posts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 place text not null check (char_length(btrim(place)) between 1 and 150),
 country text not null check (country in ('Česko','Slovensko')),
 author text not null check (char_length(btrim(author)) between 1 and 100),
 description text not null check (char_length(btrim(description)) between 1 and 2000),
 publish_consent boolean not null check (publish_consent),
 promotion_consent boolean not null,
 photo_count smallint not null check (photo_count between 0 and 5),
 has_video boolean not null,
 status text not null default 'draft' check (status in ('draft','pending','approved','rejected','returned')),
 reason text, revises uuid references public.community_posts on delete set null, created_at timestamptz not null default now(), approved_at timestamptz,
 check (photo_count > 0 or has_video)
);
alter table public.community_posts enable row level security;
revoke all on public.community_posts from public, anon, authenticated;
grant select on public.community_posts to authenticated, service_role;
grant insert (place,country,author,description,publish_consent,promotion_consent,photo_count,has_video,revises) on public.community_posts to authenticated;
create policy community_own_or_admin on public.community_posts for select to authenticated
 using (user_id=(select auth.uid()) or (select community_private.is_admin()));
create policy community_draft on public.community_posts for insert to authenticated
 with check (user_id=(select auth.uid()) and status='draft' and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create unique index community_one_active_revision on public.community_posts(revises)
 where revises is not null and status in ('pending','approved');
create index community_own_posts on public.community_posts(user_id,created_at desc);
create index community_approved on public.community_posts(approved_at desc) where status='approved';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('community-photos','community-photos',false,10000000,array['image/jpeg','image/webp','image/png']),
 ('community-videos','community-videos',false,50000000,array['video/mp4','video/quicktime','video/webm']);

create function community_private.media_access(bucket text, object_name text, writing boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.community_posts p
 where split_part(object_name,'/',1)=p.id::text
 and ((bucket='community-photos' and object_name in
   (select p.id::text||'/'||i from generate_series(1,p.photo_count) i))
   or (bucket='community-videos' and p.has_video and object_name=p.id::text||'/video'))
 and case when writing then p.status='draft' and p.user_id=auth.uid()
 else p.status='approved' or p.user_id=auth.uid() or community_private.is_admin() end)
$$;
create policy community_media_insert on storage.objects for insert to authenticated
 with check (community_private.media_access(bucket_id,name,true));
create policy community_media_read on storage.objects for select to anon,authenticated
 using (community_private.media_access(bucket_id,name,false));
create policy community_guard_insert on storage.objects as restrictive for insert to anon,authenticated
 with check (bucket_id not in ('community-photos','community-videos') or community_private.media_access(bucket_id,name,true));
create policy community_guard_read on storage.objects as restrictive for select to anon,authenticated
 using (bucket_id not in ('community-photos','community-videos') or community_private.media_access(bucket_id,name,false));
create policy community_guard_update on storage.objects as restrictive for update to anon,authenticated
 using (bucket_id not in ('community-photos','community-videos'))
 with check (bucket_id not in ('community-photos','community-videos'));
create policy community_guard_delete on storage.objects as restrictive for delete to anon,authenticated
 using (bucket_id not in ('community-photos','community-videos'));

create function public.community_gallery(page_offset int default 0)
returns table(id uuid,place text,country text,author text,description text,photo_count smallint,has_video boolean)
language sql stable security definer set search_path='' as $$
 select p.id,p.place,p.country,p.author,p.description,p.photo_count,p.has_video from public.community_posts p
 where p.status='approved' order by p.approved_at desc,p.id limit 20 offset greatest(page_offset,0)
$$;
create function public.community_submit(post_id uuid,submitter uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.community_posts p set status='pending'
 where p.id=post_id and p.user_id=submitter and p.status='draft'
   and (p.revises is null or exists(select 1 from public.community_posts previous
     where previous.id=p.revises and previous.user_id=submitter and previous.status='returned'));
 if not found and not exists(select 1 from public.community_posts where id=post_id and user_id=submitter and status='pending')
 then raise exception 'Príspevok už bol spracovaný alebo sa nenašiel.'; end if;
end $$;
create function public.community_review(post_id uuid,decision text,explanation text default null)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not community_private.is_admin() then raise exception 'Prístup nie je povolený.'; end if;
 if decision is null or decision not in ('approved','rejected','returned') or
 (decision<>'approved' and coalesce(char_length(btrim(explanation)),0) not between 1 and 2000)
 then raise exception 'Uveď dôvod rozhodnutia (1 až 2 000 znakov).'; end if;
 update public.community_posts set status=decision,
 reason=case when decision<>'approved' then btrim(explanation) end,
 approved_at=case when decision='approved' then now() end where id=post_id and status='pending';
 if not found then raise exception 'Príspevok už bol spracovaný.'; end if;
end $$;

create table community_private.votes (
 week date not null, voter uuid not null references auth.users on delete cascade,
 post_id uuid not null references public.community_posts on delete cascade,
 photo smallint not null, primary key(week,voter)
);
create table community_private.results (
 week date primary key, post_id uuid not null references public.community_posts on delete cascade,
 photo smallint not null, votes int not null, confirmed_at timestamptz
);
create function community_private.week_at(t timestamptz) returns date language sql immutable set search_path='' as $$
 select date_trunc('week',t at time zone 'Europe/Bratislava')::date
$$;
create function public.community_vote(post_id uuid,photo smallint) returns void
language plpgsql security definer set search_path='' as $$
declare w date:=community_private.week_at(statement_timestamp());
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
 then raise exception 'Najprv sa prihlás.'; end if;
 if not exists(select 1 from public.community_posts p where p.id=post_id and p.status='approved' and photo between 1 and p.photo_count)
 then raise exception 'Fotografia nie je dostupná na hlasovanie.'; end if;
 perform pg_advisory_xact_lock_shared(27814,w-date '2000-01-01');
 if w<>community_private.week_at(clock_timestamp()) then raise exception 'Začal sa nový týždeň. Obnov stránku.'; end if;
 insert into community_private.votes values(w,auth.uid(),post_id,photo) on conflict do nothing;
 if not found then raise exception 'Tento týždeň si už hlasoval/a.'; end if;
end $$;
create function community_private.tally() returns void language plpgsql security definer set search_path='' as $$
declare w date:=community_private.week_at(statement_timestamp())-7;
begin
 perform pg_advisory_xact_lock(27814,w-date '2000-01-01');
 insert into community_private.results(week,post_id,photo,votes)
 select v.week,v.post_id,v.photo,count(*)::int from community_private.votes v
 join public.community_posts p on p.id=v.post_id where v.week=w and p.status='approved'
 group by v.week,v.post_id,v.photo order by count(*) desc,min(p.approved_at),v.post_id,v.photo
 limit 1 on conflict do nothing;
end $$;
create function public.community_results() returns table(
 week date,post_id uuid,photo smallint,votes int,confirmed_at timestamptz,place text,author text
) language sql stable security definer set search_path='' as $$
 select r.week,r.post_id,r.photo,r.votes,r.confirmed_at,p.place,p.author from community_private.results r
 join public.community_posts p on p.id=r.post_id where p.status='approved'
 and (r.confirmed_at is not null or community_private.is_admin()) order by r.week desc limit 20
$$;
create function public.community_confirm(result_week date) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not community_private.is_admin() then raise exception 'Prístup nie je povolený.'; end if;
 update community_private.results r set confirmed_at=now() from public.community_posts p
 where r.week=result_week and r.post_id=p.id and p.status='approved' and r.confirmed_at is null;
 if not found then raise exception 'Výsledok už bol spracovaný alebo nie je dostupný.'; end if;
end $$;

revoke all on all functions in schema community_private from public, anon, authenticated;
grant execute on function community_private.is_admin(), community_private.media_access(text,text,boolean) to anon,authenticated;
revoke all on function public.community_gallery(int),public.community_submit(uuid,uuid),
 public.community_review(uuid,text,text),public.community_vote(uuid,smallint),
 public.community_results(),public.community_confirm(date) from public,anon,authenticated;
grant execute on function public.community_submit(uuid,uuid) to service_role;
grant execute on function public.community_gallery(int),public.community_results() to anon,authenticated;
grant execute on function public.community_review(uuid,text,text),public.community_vote(uuid,smallint),
 public.community_confirm(date) to authenticated;
create extension if not exists pg_cron;
select cron.schedule('community-weekly-photo','7 * * * 1',$job$select community_private.tally()$job$);
commit;
