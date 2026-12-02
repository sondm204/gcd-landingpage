do $$ declare c record; begin
 for c in select conname from pg_constraint where conrelid='public.event_registrations'::regclass and contype='c' and pg_get_constraintdef(oid) like '%facebook_url%'
 loop execute format('alter table public.event_registrations drop constraint %I',c.conname); end loop;
end $$;
alter table public.event_registrations alter column facebook_url set default '';
alter table public.event_registrations add constraint registration_facebook_optional check(facebook_url='' or (char_length(facebook_url)<=500 and facebook_url ~ '^https?://'));
alter table public.event_registrations
 add column reminder_status text not null default 'pending' check(reminder_status in ('pending','sending','sent','failed','delivered','bounced')),
 add column reminder_attempted_at timestamptz,
 add column reminder_sent_at timestamptz,
 add column reminder_delivered_at timestamptz,
 add column reminder_provider_id text;
create index registration_reminder_provider on public.event_registrations(reminder_provider_id) where reminder_provider_id is not null;
notify pgrst, 'reload schema';
