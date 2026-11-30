begin;
do $$ declare admin_id uuid:='11111111-1111-4111-8111-111111111111'; card text; begin
 select passport_code into card from public.game_players limit 1;
 update public.booth_admins set role='passport_staff' where user_id=admin_id;
 perform public.event_passport_admin_state(admin_id);
 perform public.event_passport_lookup(admin_id,card);
 begin perform public.event_passport_redeem(admin_id,card); raise exception 'staff redeemed gift'; exception when raise_exception then if sqlerrm<>'NOT_ADMIN' then raise; end if; end;
 begin perform public.event_passport_configure(admin_id,true,false,null,'Gift'); raise exception 'staff changed settings'; exception when raise_exception then if sqlerrm<>'NOT_ADMIN' then raise; end if; end;
 begin perform public.set_booth_position_lock(1::smallint,true,admin_id); raise exception 'staff locked booth'; exception when raise_exception then if sqlerrm<>'NOT_ADMIN' then raise; end if; end;
 update public.booth_admins set role='attendee_staff' where user_id=admin_id;
 begin perform public.event_passport_admin_state(admin_id); raise exception 'attendee staff read passport'; exception when raise_exception then if sqlerrm<>'NOT_ADMIN' then raise; end if; end;
 begin update public.booth_admins set role='invalid' where user_id=admin_id; raise exception 'invalid role accepted'; exception when check_violation then null; end;
end $$;
rollback;
