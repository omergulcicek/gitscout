-- A card belongs to a GitHub account, not to a username: one account has one card, and when the username changes
-- the card moves with its history instead of staying behind under the old name. Apply before the code that calls it.

-- One card per account. Every row has an id and none share one.
drop index gitscout.players_github_id_idx;
create unique index players_github_id_key on gitscout.players (github_id);

-- The snapshots and dream team picks follow the card's login.
alter table gitscout.player_snapshots
  drop constraint player_snapshots_login_fkey,
  add constraint player_snapshots_login_fkey foreign key (login)
    references gitscout.players (login) on update cascade;
alter table gitscout.dream_team_picks
  drop constraint dream_team_picks_player_login_fkey,
  add constraint dream_team_picks_player_login_fkey foreign key (player_login)
    references gitscout.players (login) on update cascade on delete cascade;

-- Usernames a card used to have, so old links and README badges still find it. A card's own login always wins.
create table gitscout.player_former_logins (
  login text primary key
    check (login = lower(login) and login ~ '^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$'),
  github_id bigint not null check (github_id > 0),
  renamed_at timestamptz not null default now()
);

revoke all on gitscout.player_former_logins from public, anon, authenticated, service_role;
grant select on gitscout.player_former_logins to gitscout_app, gitscout_backup;
alter table gitscout.player_former_logins enable row level security;
alter table gitscout.player_former_logins force row level security;
create policy player_former_logins_read on gitscout.player_former_logins
  for select to gitscout_app using (true);
create policy player_former_logins_backup_read on gitscout.player_former_logins
  for select to gitscout_backup using (true);

-- Moves an account's card to its new username together with the data just fetched under that name. Neither role may
-- change a login itself. Returns 'renamed'; 'current' when the card already has the name, 'missing' when the account
-- has no card and 'taken' when another account's card still holds the name, all without writing anything.
-- `p_keep_old` is false when the old name already belongs to someone else, so their name never leads to this card.
create function gitscout.rename_player(
  p_github_id bigint,
  p_login text,
  p_facts jsonb,
  p_scored jsonb,
  p_score_version integer,
  p_ovr integer,
  p_fetched_at timestamptz,
  p_keep_old boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
  v_new text := lower(p_login);
begin
  if (p_facts ->> 'githubId')::bigint is distinct from p_github_id
    or lower(p_facts ->> 'login') is distinct from v_new
    or lower(p_scored ->> 'login') is distinct from v_new
  then
    raise exception 'rename_player: the data belongs to another account';
  end if;

  select login into v_old from gitscout.players where github_id = p_github_id for update;
  if v_old is null then return 'missing'; end if;
  if v_old = v_new then return 'current'; end if;
  if exists (select 1 from gitscout.players where login = v_new) then return 'taken'; end if;

  update gitscout.players
  set login = v_new, facts = p_facts, scored = p_scored, score_version = p_score_version,
      ovr = p_ovr, fetched_at = p_fetched_at
  where github_id = p_github_id;

  delete from gitscout.player_former_logins where login = v_new;
  if p_keep_old then
    insert into gitscout.player_former_logins (login, github_id) values (v_old, p_github_id)
    on conflict (login) do update set github_id = excluded.github_id, renamed_at = now();
  else
    delete from gitscout.player_former_logins where login = v_old;
  end if;

  -- The account row otherwise learns the new name only at the next sign-in.
  update gitscout.accounts set login = null, updated_at = now()
  where login = v_new and github_id <> p_github_id;
  update gitscout.accounts set login = v_new, updated_at = now()
  where github_id = p_github_id;

  with moved as (
    delete from gitscout.profile_views where login = v_old returning day, source, views
  )
  insert into gitscout.profile_views as t (login, day, source, views)
  select v_new, day, source, views from moved
  on conflict (login, day, source) do update set views = t.views + excluded.views;

  with moved as (
    delete from gitscout.duel_views where v_old in (left_login, right_login)
    returning case when left_login = v_old then right_login else left_login end as rival, day, source, views
  )
  insert into gitscout.duel_views as t (left_login, right_login, day, source, views)
  -- The smaller name goes left, as the table's check demands.
  select least(v_new, rival), greatest(v_new, rival), day, source, views from moved where rival <> v_new
  on conflict (left_login, right_login, day, source) do update set views = t.views + excluded.views;

  return 'renamed';
end;
$$;

revoke all on function gitscout.rename_player(bigint, text, jsonb, jsonb, integer, integer, timestamptz, boolean)
  from public, anon, authenticated, service_role;
grant execute on function gitscout.rename_player(bigint, text, jsonb, jsonb, integer, integer, timestamptz, boolean)
  to gitscout_app, gitscout_refresher;
