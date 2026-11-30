begin;
do $$ declare p uuid; card text; r uuid; a uuid:='11111111-1111-4111-8111-111111111111'; begin
 insert into public.game_players(phone,display_name,name_key) values('+84912300777','Event gate','event gate') returning id,passport_code into p,card;
 perform public.event_passport_configure_groups(a,true,true,2,'Gift','{}');
 insert into public.event_passport_stamps(player_id,booth_id) values(p,2),(p,3);
 assert (public.game_registration_status(p)->>'registered')::boolean=false;
 begin perform public.event_passport_redeem(a,card); raise exception 'Unregistered player redeemed'; exception when raise_exception then if sqlerrm<>'EVENT_CHECKIN_REQUIRED' then raise; end if; end;
 insert into public.event_registrations(request_key,fingerprint,full_name,birth_date,phone,email,facebook_url,is_jci,chapter)
 values(gen_random_uuid(),'fixture','Event gate','2000-01-01','+84912300777','eventgate@example.test','https://facebook.com/eventgate',false,'') returning id into r;
 assert (public.game_registration_status(p)->>'registered')::boolean=true;
 begin perform public.event_passport_redeem(a,card); raise exception 'Not checked in player redeemed'; exception when raise_exception then if sqlerrm<>'EVENT_CHECKIN_REQUIRED' then raise; end if; end;
 update public.event_registrations set checked_in_at=now() where id=r;
 assert (public.event_passport_state(p)->>'event_checked_in')::boolean=true;
 update public.event_registrations set deleted_at=now() where id=r;
 begin perform public.event_passport_redeem(a,card); raise exception 'Deleted registration redeemed'; exception when raise_exception then if sqlerrm<>'EVENT_CHECKIN_REQUIRED' then raise; end if; end;
 update public.event_registrations set deleted_at=null where id=r;
 perform public.event_passport_redeem(a,card);
 assert not has_function_privilege('anon','public.game_registration_status(uuid)','execute');
end $$;
rollback;
