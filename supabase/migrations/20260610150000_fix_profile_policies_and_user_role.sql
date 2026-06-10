-- Fix 1: profiles não tinha policy de UPDATE — updateProfile afetava 0 linhas
-- silenciosamente. Usuário pode atualizar o próprio perfil; admin pode atualizar
-- qualquer um. Um trigger impede que o próprio usuário altere role/franchise_id.

create policy "profiles: self update"
  on profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles: admin update"
  on profiles for update
  using (get_my_role() = 'admin_master')
  with check (get_my_role() = 'admin_master');

-- Bloqueia escalação de privilégio: usuário comum não muda o próprio papel/franquia.
-- auth.uid() null = contexto service role / definer, que pode tudo.
create or replace function prevent_profile_privilege_change()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  if (new.role is distinct from old.role or new.franchise_id is distinct from old.franchise_id)
     and auth.uid() is not null
     and get_my_role() is distinct from 'admin_master' then
    raise exception 'Não é permitido alterar papel ou franquia do próprio perfil';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_privileges on profiles;
create trigger profiles_protect_privileges
  before update on profiles
  for each row execute function prevent_profile_privilege_change();

-- Fix 2: handle_new_user fixava role 'franchisee' e ignorava o papel escolhido
-- pelo admin na criação de usuário. Agora lê dos metadados, com fallback seguro.
create or replace function handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
declare
  requested_role text := new.raw_user_meta_data->>'role';
begin
  insert into profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    case
      when requested_role in ('admin_master', 'franchisee') then requested_role::user_role
      else 'franchisee'::user_role
    end
  );
  return new;
end;
$$;
