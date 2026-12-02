alter table public.event_registrations
 add column scheduled_reminder_status text not null default 'pending' check(scheduled_reminder_status in ('pending','sending','scheduled','sent','failed','delivered','bounced','cancelled')),
 add column scheduled_reminder_queued_at timestamptz,
 add column scheduled_reminder_sent_at timestamptz,
 add column scheduled_reminder_attempted_at timestamptz,
 add column scheduled_reminder_delivered_at timestamptz,
 add column scheduled_reminder_provider_id text,
 add column scheduled_reminder_key uuid not null default gen_random_uuid();
create index registration_scheduled_reminder_provider on public.event_registrations(scheduled_reminder_provider_id) where scheduled_reminder_provider_id is not null;
create table public.registration_reminder_jobs (
 id text primary key,
 lease_token uuid,
 lease_until timestamptz
);
insert into public.registration_reminder_jobs(id) values('event-2026-12-05');
alter table public.registration_reminder_jobs enable row level security;
revoke all on public.registration_reminder_jobs from public,anon,authenticated;
grant all on public.registration_reminder_jobs to service_role;
create function public.claim_registration_reminder_job(p_token uuid) returns boolean
language sql security definer set search_path=pg_catalog,public as $$
 with claimed as (
 update public.registration_reminder_jobs set lease_token=p_token,lease_until=now()+interval '5 minutes'
 where id='event-2026-12-05' and (lease_until is null or lease_until<now()) returning id
 ) select exists(select 1 from claimed);
$$;
revoke all on function public.claim_registration_reminder_job(uuid) from public,anon,authenticated;
grant execute on function public.claim_registration_reminder_job(uuid) to service_role;
notify pgrst,'reload schema';
