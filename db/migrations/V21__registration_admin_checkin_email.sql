alter table public.event_registrations
 add column deleted_at timestamptz,
 add column checked_in_at timestamptz,
 add column checked_in_by uuid references auth.users(id),
 add column email_status text not null default 'pending' check(email_status in ('pending','sending','sent','failed','delivered','bounced')),
 add column email_sent_at timestamptz,
 add column email_provider_id text,
 add column email_attempted_at timestamptz,
 add column email_delivered_at timestamptz;
create index event_registration_email_provider on public.event_registrations(email_provider_id) where email_provider_id is not null;
notify pgrst, 'reload schema';
