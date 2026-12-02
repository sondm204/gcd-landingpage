-- Preserve removed booth records and their histories, but stop all new bookings.
lock table public.booth_positions, public.booth_proposals in share row exclusive mode;
do $$ begin
  if exists(select 1 from public.booth_proposals where position_id in (13,14,15,16) and status in ('pending','approved')) then
    raise exception 'BOOTH_REASSIGNMENT_REQUIRED: review active proposals at TM13-TM16 before removing these booths';
  end if;
end; $$;
update public.booth_positions set is_active=false,is_bookable=false where id in (13,14,15,16);
alter table public.booth_positions drop constraint booth_positions_id_check;
alter table public.booth_positions add constraint booth_positions_id_check check(id between 1 and 41);
insert into public.booth_positions(id,code,zone,x,y,width,height,is_active,is_bookable)
values(41,'VH06','Gian văn hoá',8.125,29.0625,8.4375,4,true,false);
update public.booth_positions b set x=v.x,y=v.y,width=8.4375,height=4
from (values (26,17.8125,29.0625),(27,27.5,29.0625),(28,8.125,38.125),(29,17.8125,38.125),(30,27.5,38.125)) as v(id,x,y)
where b.id=v.id;

insert into public.event_passport_stations(booth_id) values(41);
create or replace function public.passport_valid_groups(value jsonb) returns boolean
language sql immutable set search_path=pg_catalog as $$
 select case when jsonb_typeof(value)<>'object' then false else not exists (
   select 1 from jsonb_each(value) item where
   case when item.key not in ('commercial','cultural','sponsor','cultural_or_sponsor','minigame') or jsonb_typeof(item.value)<>'number'
     then true else item.value::text !~ '^[1-9][0-9]*$' or (item.value::text)::numeric >
       case item.key when 'commercial' then 20 when 'cultural' then 6 when 'cultural_or_sponsor' then 14 when 'minigame' then 5 else 8 end end
 ) end;
$$;


create or replace function public.event_passport_redeem(p_admin uuid,p_card text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare p public.game_players; config public.event_passport_settings; redemption public.event_passport_redemptions; stamps integer;
begin
  if not exists(select 1 from public.booth_admins where user_id=p_admin and active and role='admin') then raise exception 'NOT_ADMIN'; end if;
  select * into p from public.game_players where passport_code=p_card for update;
  if not found then raise exception 'PASSPORT_NOT_FOUND'; end if;
  select * into redemption from public.event_passport_redemptions where player_id=p.id;
  if found then return jsonb_build_object('reused',true,'redemption',to_jsonb(redemption)); end if;
  perform 1 from public.event_registrations where phone=p.phone and deleted_at is null and checked_in_at is not null for share;
  if not found then raise exception 'EVENT_CHECKIN_REQUIRED'; end if;
  select * into config from public.event_passport_settings where id for share;
  if not config.redeeming_open or (config.minimum_stamps is null and config.minimum_per_group='{}'::jsonb) then raise exception 'REDEMPTION_CLOSED'; end if;
  select count(*) into stamps from public.event_passport_stamps where player_id=p.id;
  if stamps<config.minimum_stamps or exists (
    select 1 from jsonb_each_text(config.minimum_per_group) r
    where (case when r.key='minigame' then (select count(distinct game) from public.game_attempts where player_id=p.id and status='completed') else (select count(*) from public.event_passport_stamps s where s.player_id=p.id and
      case r.key when 'commercial' then s.booth_id between 1 and 20 or s.booth_id between 34 and 37
      when 'cultural_or_sponsor' then s.booth_id between 21 and 30 or s.booth_id between 38 and 41
      when 'cultural' then s.booth_id between 26 and 30 or s.booth_id=41
      when 'sponsor' then s.booth_id between 21 and 25 or s.booth_id between 38 and 40 else false end) end) < r.value::integer
  ) then raise exception 'NOT_ENOUGH_STAMPS'; end if;
  insert into public.event_passport_redemptions(player_id,stamp_count,required_count,reward_label,redeemed_by) values(p.id,stamps,greatest(1,coalesce(config.minimum_stamps,0),(select coalesce(sum(value::integer),0) from jsonb_each_text(config.minimum_per_group) where key<>'minigame')),config.reward_label,p_admin) returning * into redemption;
  return jsonb_build_object('reused',false,'redemption',to_jsonb(redemption));
end $$;



notify pgrst, 'reload schema';
