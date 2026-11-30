alter table public.booth_admins add column role text not null default 'admin'
 check(role in ('admin','attendee_staff','passport_staff'));

-- Existing security-definer RPCs must not treat every active staff member as admin.
do $$ declare f record; definition text; predicate text; begin
 for f in select oid,proname from pg_proc where pronamespace='public'::regnamespace
   and prokind='f' and prosrc like '%public.booth_admins%'
 loop
  definition:=pg_get_functiondef(f.oid);
  predicate:=case when f.proname in ('event_passport_admin_state','event_passport_lookup')
    then 'active and role in (''admin'',''passport_staff'')' else 'active and role = ''admin''' end;
  definition:=replace(definition,'user_id=p_admin and active','user_id=p_admin and '||predicate);
  definition:=replace(definition,'user_id = p_admin and active','user_id = p_admin and '||predicate);
  definition:=replace(definition,'user_id=p_admin_id and active','user_id=p_admin_id and '||predicate);
  definition:=replace(definition,'user_id = p_admin_id and active','user_id = p_admin_id and '||predicate);
  execute definition;
 end loop;
end $$;
notify pgrst, 'reload schema';
