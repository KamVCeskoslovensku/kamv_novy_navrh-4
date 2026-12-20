begin;

create function public.community_vote_status() returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null
    and not coalesce((auth.jwt()->>'is_anonymous')::boolean, false)
    and exists (
      select 1
      from community_private.votes
      where voter = auth.uid()
        and week = community_private.week_at(statement_timestamp())
    )
$$;

revoke all on function public.community_vote_status() from public, anon, authenticated;
grant execute on function public.community_vote_status() to authenticated;

commit;
