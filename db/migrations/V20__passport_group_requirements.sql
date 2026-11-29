-- Existing total thresholds remain valid until an admin changes the policy.
alter table public.event_passport_settings add column minimum_per_group jsonb not null default '{}';
create function public.passport_valid_groups(value jsonb) returns boolean
language sql immutable set search_path=pg_catalog as $$
 select case when jsonb_typeof(value)<>'object' then false else not exists (
   select 1 from jsonb_each(value) item where
   case when item.key not in ('commercial','cultural','sponsor') or jsonb_typeof(item.value)<>'number'
     then true else item.value::text !~ '^[1-9][0-9]*$' or (item.value::text)::numeric >
       case item.key when 'commercial' then 24 when 'cultural' then 5 else 8 end end
 ) end;
$$;
alter table public.event_passport_settings add constraint passport_groups_valid check(public.passport_valid_groups(minimum_per_group));
do $$ declare c record; begin
 for c in select conname from pg_constraint where conrelid='public.event_passport_settings'::regclass
   and contype='c' and pg_get_constraintdef(oid) like '%redeeming_open%'
 loop execute format('alter table public.event_passport_settings drop constraint %I',c.conname); end loop;
end $$;
alter table public.event_passport_settings add constraint passport_reward_threshold check(
 not redeeming_open or minimum_stamps is not null or minimum_per_group<>'{}'::jsonb
);

create function public.event_passport_configure_groups(p_admin uuid,p_collecting boolean,p_redeeming boolean,p_minimum integer,p_reward text,p_groups jsonb)
returns void language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if not exists(select 1 from public.booth_admins where user_id=p_admin and active) then raise exception 'NOT_ADMIN'; end if;
 update public.event_passport_settings set collecting_open=p_collecting,redeeming_open=p_redeeming,
   minimum_stamps=p_minimum,minimum_per_group=p_groups,reward_label=btrim(p_reward),updated_at=now(),updated_by=p_admin where id;
end $$;
revoke all on function public.event_passport_configure_groups(uuid,boolean,boolean,integer,text,jsonb) from public,anon,authenticated;
grant execute on function public.event_passport_configure_groups(uuid,boolean,boolean,integer,text,jsonb) to service_role;

create or replace function public.event_passport_state(p_player uuid)
returns jsonb language sql stable security definer set search_path=pg_catalog,public as $$
 select jsonb_build_object(
  'card_code',p.passport_code,
  'settings',(select jsonb_build_object('collecting_open',collecting_open,'redeeming_open',redeeming_open,'minimum_stamps',minimum_stamps,'minimum_per_group',minimum_per_group,'reward_label',reward_label) from public.event_passport_settings),
  'count',(select count(*) from public.event_passport_stamps where player_id=p_player),
  'redemption',(select jsonb_build_object('redeemed_at',redeemed_at,'stamp_count',stamp_count,'reward_label',reward_label) from public.event_passport_redemptions where player_id=p_player),
  'stations',coalesce((select jsonb_agg(jsonb_build_object('id',s.booth_id,'code',b.code,'zone',b.zone,'name',coalesce(s.title,a.booth_name,a.brand,b.code),'active',s.enabled and b.is_active,'received_at',stamp.received_at) order by s.booth_id)
    from public.event_passport_stations s join public.booth_positions b on b.id=s.booth_id
    left join public.booth_proposals a on a.position_id=b.id and a.status='approved'
    left join public.event_passport_stamps stamp on stamp.booth_id=s.booth_id and stamp.player_id=p_player
    where (s.enabled and b.is_active) or stamp.player_id is not null),'[]'::jsonb)
 ) from public.game_players p where p.id=p_player;
$$;


create or replace function public.event_passport_redeem(p_admin uuid,p_card text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare p public.game_players; config public.event_passport_settings; redemption public.event_passport_redemptions; stamps integer;
begin
  if not exists(select 1 from public.booth_admins where user_id=p_admin and active) then raise exception 'NOT_ADMIN'; end if;
  select * into p from public.game_players where passport_code=p_card for update;
  if not found then raise exception 'PASSPORT_NOT_FOUND'; end if;
  select * into redemption from public.event_passport_redemptions where player_id=p.id;
  if found then return jsonb_build_object('reused',true,'redemption',to_jsonb(redemption)); end if;
  select * into config from public.event_passport_settings where id for share;
  if not config.redeeming_open or (config.minimum_stamps is null and config.minimum_per_group='{}'::jsonb) then raise exception 'REDEMPTION_CLOSED'; end if;
  select count(*) into stamps from public.event_passport_stamps where player_id=p.id;
  if stamps<config.minimum_stamps or exists (
    select 1 from jsonb_each_text(config.minimum_per_group) r
    where (select count(*) from public.event_passport_stamps s where s.player_id=p.id and
      case r.key when 'commercial' then s.booth_id between 1 and 20 or s.booth_id between 34 and 37
      when 'cultural' then s.booth_id between 26 and 30
      when 'sponsor' then s.booth_id between 21 and 25 or s.booth_id between 38 and 40 else false end) < r.value::integer
  ) then raise exception 'NOT_ENOUGH_STAMPS'; end if;
  insert into public.event_passport_redemptions(player_id,stamp_count,required_count,reward_label,redeemed_by) values(p.id,stamps,greatest(coalesce(config.minimum_stamps,0),(select coalesce(sum(value::integer),0) from jsonb_each_text(config.minimum_per_group))),config.reward_label,p_admin) returning * into redemption;
  return jsonb_build_object('reused',false,'redemption',to_jsonb(redemption));
end $$;

