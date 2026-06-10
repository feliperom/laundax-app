-- ==============================================================
-- ENUMS
-- ==============================================================
drop trigger if exists on_auth_user_created on auth.users cascade;
drop function if exists handle_new_user() cascade;
drop table if exists profiles cascade;
drop type if exists user_role cascade;
drop type if exists rol_status cascade;

create type user_role as enum ('admin_master', 'franchisee');
create type rol_status as enum ('open', 'checked_out', 'delivered');


-- ==============================================================
-- PROFILES (estende auth.users)
-- ==============================================================
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  role        user_role not null default 'franchisee',
  franchise_id uuid,
  created_at  timestamptz not null default now()
);

-- Helper function: returns current user's role, bypassing RLS (security definer)
create or replace function get_my_role()
  returns user_role language sql security definer stable
  set search_path = public
  as $$ select role from profiles where id = auth.uid() $$;
alter table profiles enable row level security;

create policy "profiles: self read"
  on profiles for select using (auth.uid() = id);

create policy "profiles: admin read all"
  on profiles for select using (
    (get_my_role() = 'admin_master')
  );

-- ==============================================================
-- FRANCHISES (unidades/microfranquias)
-- ==============================================================
create table franchises (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);
alter table franchises enable row level security;

create policy "franchises: admin all"
  on franchises for all using (
    (get_my_role() = 'admin_master')
  );

create policy "franchises: franchisee read own"
  on franchises for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.franchise_id = id)
  );

-- ==============================================================
-- CUSTOMERS
-- ==============================================================
create table customers (
  id           uuid primary key default gen_random_uuid(),
  franchise_id uuid not null references franchises(id) on delete cascade,
  name         text not null,
  phone        text,
  email        text,
  created_at   timestamptz not null default now()
);
alter table customers enable row level security;

create policy "customers: franchisee crud own"
  on customers for all using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.franchise_id = customers.franchise_id)
  );

create policy "customers: admin all"
  on customers for all using (
    (get_my_role() = 'admin_master')
  );

-- ==============================================================
-- ADDRESSES (1:N com customers)
-- ==============================================================
create table addresses (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references customers(id) on delete cascade,
  label        text not null default 'Principal',
  street       text not null,
  number       text not null,
  complement   text,
  neighborhood text,
  city         text not null,
  state        char(2) not null,
  zip_code     text not null,
  created_at   timestamptz not null default now()
);
alter table addresses enable row level security;

create policy "addresses: via customer franchise"
  on addresses for all using (
    exists (
      select 1 from customers c
      join profiles p on p.franchise_id = c.franchise_id
      where c.id = addresses.customer_id and p.id = auth.uid()
    )
  );

create policy "addresses: admin all"
  on addresses for all using (
    (get_my_role() = 'admin_master')
  );

-- ==============================================================
-- PACKAGES (pacotes/planos de servico -- gerenciados pelo master)
-- ==============================================================
create table packages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  price_cents integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
alter table packages enable row level security;

create policy "packages: read active"
  on packages for select using (active = true);

create policy "packages: admin all"
  on packages for all using (
    (get_my_role() = 'admin_master')
  );

-- ==============================================================
-- ROLS (lote de roupas = "rol")
-- ==============================================================
create table rols (
  id             uuid primary key default gen_random_uuid(),
  franchise_id   uuid not null references franchises(id) on delete cascade,
  customer_id    uuid not null references customers(id), -- intentionally no cascade: cannot delete customer with existing rols
  address_id     uuid references addresses(id),
  package_id     uuid not null references packages(id),
  status         rol_status not null default 'open',
  notes          text,
  checked_out_at timestamptz,
  created_at     timestamptz not null default now()
);
alter table rols enable row level security;

create policy "rols: franchisee crud own"
  on rols for all using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.franchise_id = rols.franchise_id)
  );

create policy "rols: admin all"
  on rols for all using (
    (get_my_role() = 'admin_master')
  );

-- ==============================================================
-- ROL ITEMS (pecas do rol)
-- ==============================================================
create table rol_items (
  id          uuid primary key default gen_random_uuid(),
  rol_id      uuid not null references rols(id) on delete cascade,
  description text not null,
  color       text,
  defect      text,
  observation text,
  created_at  timestamptz not null default now()
);
alter table rol_items enable row level security;

create policy "rol_items: via rol franchise"
  on rol_items for all using (
    exists (
      select 1 from rols r
      join profiles p on p.franchise_id = r.franchise_id
      where r.id = rol_items.rol_id and p.id = auth.uid()
    )
  );

create policy "rol_items: admin all"
  on rol_items for all using (
    (get_my_role() = 'admin_master')
  );

-- ==============================================================
-- TRIGGER: criar profile automaticamente apos signup
-- ==============================================================
create or replace function handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    'franchisee'::user_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ==============================================================
-- INDEXES
-- ==============================================================
create index on profiles(franchise_id);
create index on customers(franchise_id);
create index on rols(franchise_id);
create index on rols(customer_id);
create index on rols(package_id);
create index on addresses(customer_id);
create index on rol_items(rol_id);
