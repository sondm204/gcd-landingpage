begin;
do $$ declare first_token uuid:=gen_random_uuid(); second_token uuid:=gen_random_uuid(); begin
 assert public.claim_registration_reminder_job(first_token);
 assert not public.claim_registration_reminder_job(second_token);
 update public.registration_reminder_jobs set lease_until=now()-interval '1 second' where id='event-2026-12-05';
 assert public.claim_registration_reminder_job(second_token);
 assert not has_table_privilege('anon','public.registration_reminder_jobs','select');
 assert not has_function_privilege('authenticated','public.claim_registration_reminder_job(uuid)','execute');
end $$;
rollback;
