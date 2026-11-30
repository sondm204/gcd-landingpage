begin;
do $$ declare p uuid; card text; a uuid:='11111111-1111-4111-8111-111111111111'; result jsonb; begin
 insert into public.game_players(phone,display_name,name_key) values('+84912300888','Combined test','combined test') returning id,passport_code into p,card;
 perform public.event_passport_configure_groups(a,true,true,null,'Gift','{"commercial":5,"cultural_or_sponsor":5,"minigame":1}');
 insert into public.event_passport_stamps(player_id,booth_id) select p,booth_id from public.event_passport_stations where booth_id in(1,2,3,4,5,21,22,26,27,28);
 begin perform public.event_passport_redeem(a,card); raise exception 'Missing minigame accepted'; exception when raise_exception then if sqlerrm<>'NOT_ENOUGH_STAMPS' then raise; end if; end;
 insert into public.game_attempts(player_id,game,mode,request_key,attempt_number,seed,status,score,result_digest,finished_at)
 values(p,'craft','online',gen_random_uuid(),1,1,'completed',10,'test',now());
 assert (public.event_passport_state(p)->>'completed_minigames')::integer=1;
 delete from public.event_passport_stamps where player_id=p and booth_id=28;
 begin perform public.event_passport_redeem(a,card); raise exception 'Missing combined stamp accepted'; exception when raise_exception then if sqlerrm<>'NOT_ENOUGH_STAMPS' then raise; end if; end;
 insert into public.event_passport_stamps(player_id,booth_id) values(p,23);
 result:=public.event_passport_redeem(a,card);assert (result->>'reused')::boolean=false;
end $$;
rollback;
