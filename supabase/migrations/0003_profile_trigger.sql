-- 0003_profile_trigger.sql
-- Crea automáticamente una fila en public.profiles cuando se registra un nuevo usuario en auth.users.
-- SECURITY DEFINER para que pueda escribir en public.profiles desde el contexto del trigger.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, currency)
  values (new.id, 'GTQ')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
