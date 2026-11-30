-- Isolated transaction so the existing concurrency fixtures stay unchanged.
begin;
do $$
declare p uuid; card text; result jsonb; admin_id uuid := '11111111-1111-4111-8111-111111111111';
begin
 insert into public.game_players(phone,display_name,name_key) values('+84912300999','Group test','group test') returning id,passport_code into p,card;
insert into public.event_registrations(request_key,fingerprint,full_name,birth_date,phone,email,facebook_url,is_jci,chapter,checked_in_at)
 select gen_random_uuid(),'fixture',display_name,'2000-01-01',phone,id::text||'@example.test','https://facebook.com/fixture',false,'',now() from public.game_players
 where phone in ('+84900000001','+84900000003','+84912300999','+84912300888') on conflict(phone) do nothing;
 perform public.event_passport_configure_groups(admin_id,true,true,null,'Group gift','{"commercial":3,"cultural":3}');
 insert into public.event_passport_stamps(player_id,booth_id) select p,booth_id from public.event_passport_stations where booth_id in(1,2,3,4,5,26,27);
 begin perform public.event_passport_redeem(admin_id,card); raise exception 'Total stamps must not replace missing cultural stamps';
 exception when raise_exception then if sqlerrm<>'NOT_ENOUGH_STAMPS' then raise; end if; end;
 insert into public.event_passport_stamps(player_id,booth_id) values(p,28);
 delete from public.event_passport_stamps where player_id=p and booth_id in(3,4,5);
 begin perform public.event_passport_redeem(admin_id,card); raise exception 'Missing commercial stamps allowed';
 exception when raise_exception then if sqlerrm<>'NOT_ENOUGH_STAMPS' then raise; end if; end;
 insert into public.event_passport_stamps(player_id,booth_id) values(p,3);
 result:=public.event_passport_state(p);
 assert result->'settings'->'minimum_per_group'='{"commercial":3,"cultural":3}'::jsonb;
 result:=public.event_passport_redeem(admin_id,card); assert (result->>'reused')::boolean=false;
 assert (result->'redemption'->>'required_count')::integer=6;
 result:=public.event_passport_redeem(admin_id,card); assert (result->>'reused')::boolean=true;
 begin perform public.event_passport_configure_groups(admin_id,true,true,null,'Gift','{}'); raise exception 'Empty policy accepted'; exception when check_violation then null; end;
 begin perform public.event_passport_configure_groups(admin_id,true,true,null,'Gift','{"cultural":6}'); raise exception 'Impossible threshold accepted'; exception when check_violation then null; end;
 begin perform public.event_passport_configure_groups(admin_id,true,true,null,'Gift','{"unknown":1}'); raise exception 'Unknown group accepted'; exception when check_violation then null; end;
 assert not has_function_privilege('anon','public.event_passport_configure_groups(uuid,boolean,boolean,integer,text,jsonb)','execute');
end $$;
rollback;
