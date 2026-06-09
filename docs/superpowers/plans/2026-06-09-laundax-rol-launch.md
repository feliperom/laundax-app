# Laundax — Lançamento de Rol: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar o MVP do Laundax — um sistema de gestão de lavanderia no modelo microfranquia, com login por papel (Admin Master / Franqueado), cadastro de clientes/endereços/pacotes e lançamento de rol (peças com cor, defeito e observação) até o checkout de registro.

**Architecture:** Next.js 14 App Router com Server Actions para mutações, Supabase (PostgreSQL + Row Level Security) como backend e auth provider, e Supabase JS client no lado do servidor. A separação de papéis é feita via tabela `profiles` com campo `role` e policies RLS por linha — nenhum dado cruza entre franquias. O Admin Master tem visão global; o Franqueado vê apenas dados da sua unidade.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Supabase (PostgreSQL, Auth, RLS), Tailwind CSS, shadcn/ui, Zod (validação), React Hook Form, Lucide Icons.

---

## Scope Check

Este plano cobre **um subsistema coeso**: autenticação + cadastros + lançamento de rol. Pagamento e relatórios ficam fora do escopo desta versão.

---

## File Structure

```
laundax-app/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx            # Página de login
│   │   └── layout.tsx                # Layout sem sidebar
│   ├── (dashboard)/
│   │   ├── layout.tsx                # Layout com sidebar + auth guard
│   │   ├── page.tsx                  # Dashboard home (redireciona por role)
│   │   ├── customers/
│   │   │   ├── page.tsx              # Lista de clientes
│   │   │   ├── new/page.tsx          # Cadastro de cliente
│   │   │   └── [id]/page.tsx         # Detalhe/edição de cliente
│   │   ├── packages/
│   │   │   ├── page.tsx              # Lista de pacotes (Admin Master)
│   │   │   └── new/page.tsx          # Cadastro de pacote (Admin Master)
│   │   └── rols/
│   │       ├── page.tsx              # Lista de rols
│   │       ├── new/
│   │       │   ├── page.tsx          # Wizard de lançamento de rol
│   │       │   └── actions.ts        # Server Actions do wizard
│   │       └── [id]/page.tsx         # Detalhe do rol / checkout
│   └── api/
│       └── auth/callback/route.ts    # Callback OAuth do Supabase
├── components/
│   ├── ui/                           # shadcn/ui re-exports
│   ├── layout/
│   │   ├── sidebar.tsx               # Sidebar responsiva por role
│   │   └── header.tsx                # Header com nome do usuário
│   ├── auth/
│   │   └── login-form.tsx            # Formulário de login (client)
│   ├── customers/
│   │   └── customer-form.tsx         # Form de cliente + endereços
│   ├── packages/
│   │   └── package-form.tsx          # Form de pacote
│   ├── users/
│   │   └── user-create-form.tsx      # Form de criação de usuário
│   └── rols/
│       ├── rol-wizard.tsx            # Wizard multi-step (orquestrador)
│       ├── step-customer.tsx         # Step 1: Selecionar cliente
│       ├── step-package.tsx          # Step 2: Selecionar pacote
│       ├── step-items.tsx            # Step 3: Adicionar peças
│       ├── item-form.tsx             # Form de peça (cor, defeito, obs)
│       └── step-checkout.tsx         # Step 4: Resumo + confirmar
├── lib/
│   ├── supabase/
│   │   ├── server.ts                 # createServerClient (cookies)
│   │   └── client.ts                 # createBrowserClient
│   ├── validations/
│   │   ├── customer.schema.ts        # Zod schema de cliente
│   │   ├── package.schema.ts         # Zod schema de pacote
│   │   └── rol.schema.ts             # Zod schema de rol + item
│   └── utils.ts                      # cn(), formatDate(), formatCents()
├── middleware.ts                      # Proteção de rotas + refresh token
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql    # Tabelas base + RLS
├── types/
│   └── database.types.ts            # Tipos gerados pelo Supabase CLI
└── __tests__/
    └── validations/
        ├── customer.schema.test.ts
        ├── package.schema.test.ts
        └── rol.schema.test.ts
```

---

## Task 1: Scaffold do Projeto Next.js + Dependências

**Files:**
- Create: `package.json` (gerado pelo create-next-app)
- Create: `tailwind.config.ts`
- Create: `components.json` (shadcn config)
- Create: `.env.local`
- Create: `.env.example`

- [ ] **Step 1: Criar o projeto Next.js**

```bash
cd /Users/feliperomero/projects/laundax-app
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir=false \
  --import-alias="@/*" \
  --no-git
```

Expected: Projeto criado com App Router e TypeScript.

- [ ] **Step 2: Instalar dependências**

```bash
npm install @supabase/supabase-js @supabase/ssr \
  react-hook-form @hookform/resolvers zod \
  lucide-react clsx tailwind-merge \
  date-fns
```

- [ ] **Step 3: Inicializar shadcn/ui**

```bash
npx shadcn@latest init --defaults
```

Quando perguntado, escolher: **New York** style, **Zinc** base color, CSS variables: yes.

- [ ] **Step 4: Adicionar componentes shadcn necessários**

```bash
npx shadcn@latest add button input label select textarea \
  card table badge form dialog sheet toast \
  separator skeleton avatar dropdown-menu \
  progress
```

- [ ] **Step 5: Criar .env.local**

```bash
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY
EOF
```

> **Atenção:** Preencher com os valores do painel Supabase (Settings → API).

- [ ] **Step 6: Criar .env.example**

```bash
cat > .env.example << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
EOF
```

- [ ] **Step 7: Instalar Supabase CLI e vincular projeto**

```bash
npm install -D supabase
npx supabase init
npx supabase login
npx supabase projects list
npx supabase link --project-ref SEU_PROJECT_ID
```

- [ ] **Step 8: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold Next.js + Supabase + shadcn/ui"
```

---

## Task 2: Schema do Banco de Dados + RLS

**Files:**
- Create: `supabase/migrations/[timestamp]_initial_schema.sql`
- Create: `types/database.types.ts` (gerado)

- [ ] **Step 1: Criar migration inicial**

```bash
npx supabase migration new initial_schema
```

- [ ] **Step 2: Escrever schema SQL**

Abrir o arquivo gerado em `supabase/migrations/[timestamp]_initial_schema.sql` e inserir:

```sql
-- ENUMS
create type user_role as enum ('admin_master', 'franchisee');
create type rol_status as enum ('open', 'checked_out', 'delivered');

-- PROFILES (estende auth.users)
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  role        user_role not null default 'franchisee',
  franchise_id uuid,
  created_at  timestamptz not null default now()
);
alter table profiles enable row level security;

create policy "profiles: self read"
  on profiles for select using (auth.uid() = id);

create policy "profiles: admin read all"
  on profiles for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

-- FRANCHISES
create table franchises (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);
alter table franchises enable row level security;

create policy "franchises: admin all"
  on franchises for all using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

create policy "franchises: franchisee read own"
  on franchises for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.franchise_id = id)
  );

-- CUSTOMERS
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
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

-- ADDRESSES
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
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

-- PACKAGES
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
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

-- ROLS
create table rols (
  id             uuid primary key default gen_random_uuid(),
  franchise_id   uuid not null references franchises(id) on delete cascade,
  customer_id    uuid not null references customers(id),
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
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

-- ROL ITEMS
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
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin_master')
  );

-- TRIGGER: criar profile após signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'franchisee')::user_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
```

- [ ] **Step 3: Aplicar migration**

```bash
npx supabase db push
```

Expected: `Applying migration [timestamp]_initial_schema.sql... done`

- [ ] **Step 4: Gerar tipos TypeScript**

```bash
npx supabase gen types typescript --linked > types/database.types.ts
```

- [ ] **Step 5: Verificar tipos gerados**

```bash
grep -c "rols\|customers\|packages\|rol_items" types/database.types.ts
```

Expected: número > 0

- [ ] **Step 6: Commit**

```bash
git add supabase/ types/
git commit -m "feat: initial database schema with RLS policies"
```

---

## Task 3: Supabase Helpers + Middleware

**Files:**
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/client.ts`
- Create: `middleware.ts`
- Create: `lib/utils.ts`
- Create: `app/api/auth/callback/route.ts`

- [ ] **Step 1: Criar client do servidor**

`lib/supabase/server.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database.types'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component — ignorar tentativas de escrita
          }
        },
      },
    }
  )
}
```

- [ ] **Step 2: Criar client do browser**

`lib/supabase/client.ts`:

```typescript
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database.types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 3: Criar middleware de proteção de rotas**

`middleware.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/login') || pathname.startsWith('/api/auth')) {
    if (user && pathname === '/login') {
      return NextResponse.redirect(new URL('/', request.url))
    }
    return supabaseResponse
  }

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

- [ ] **Step 4: Criar utilitários gerais**

`lib/utils.ts`:

```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

export function formatCents(cents: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}
```

- [ ] **Step 5: Criar callback de auth**

`app/api/auth/callback/route.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
```

- [ ] **Step 6: Commit**

```bash
git add lib/ middleware.ts app/api/
git commit -m "feat: Supabase SSR helpers and route middleware"
```

---

## Task 4: Schemas de Validação Zod (TDD)

**Files:**
- Create: `lib/validations/customer.schema.ts`
- Create: `lib/validations/package.schema.ts`
- Create: `lib/validations/rol.schema.ts`
- Create: `__tests__/validations/customer.schema.test.ts`
- Create: `__tests__/validations/package.schema.test.ts`
- Create: `__tests__/validations/rol.schema.test.ts`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`

- [ ] **Step 1: Instalar Vitest**

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Adicionar ao `package.json` em `scripts`:

```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 2: Criar vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, '.') },
  },
})
```

- [ ] **Step 3: Criar vitest.setup.ts**

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 4: Escrever testes para customer.schema (RED)**

`__tests__/validations/customer.schema.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { customerSchema, addressSchema } from '@/lib/validations/customer.schema'

describe('customerSchema', () => {
  it('aceita dados válidos', () => {
    expect(customerSchema.safeParse({ name: 'João Silva', phone: '11999990000', email: 'joao@email.com' }).success).toBe(true)
  })

  it('rejeita nome vazio', () => {
    const result = customerSchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].path).toContain('name')
  })

  it('aceita sem email (opcional)', () => {
    expect(customerSchema.safeParse({ name: 'Maria' }).success).toBe(true)
  })

  it('rejeita email inválido', () => {
    expect(customerSchema.safeParse({ name: 'Teste', email: 'nao-eh-email' }).success).toBe(false)
  })
})

describe('addressSchema', () => {
  const validAddress = {
    label: 'Casa', street: 'Rua das Flores', number: '123',
    neighborhood: 'Centro', city: 'São Paulo', state: 'SP', zip_code: '01310-100',
  }

  it('aceita endereço válido', () => {
    expect(addressSchema.safeParse(validAddress).success).toBe(true)
  })

  it('rejeita estado com mais de 2 caracteres', () => {
    expect(addressSchema.safeParse({ ...validAddress, state: 'SPP' }).success).toBe(false)
  })

  it('rejeita sem rua', () => {
    const { street, ...rest } = validAddress
    expect(addressSchema.safeParse(rest).success).toBe(false)
  })
})
```

- [ ] **Step 5: Rodar testes para confirmar que falham (RED)**

```bash
npm run test:run -- __tests__/validations/customer.schema.test.ts
```

Expected: FAIL — `Cannot find module '@/lib/validations/customer.schema'`

- [ ] **Step 6: Implementar customer.schema.ts (GREEN)**

`lib/validations/customer.schema.ts`:

```typescript
import { z } from 'zod'

export const addressSchema = z.object({
  label: z.string().min(1, 'Label é obrigatório').default('Principal'),
  street: z.string().min(1, 'Rua é obrigatória'),
  number: z.string().min(1, 'Número é obrigatório'),
  complement: z.string().optional(),
  neighborhood: z.string().optional(),
  city: z.string().min(1, 'Cidade é obrigatória'),
  state: z.string().length(2, 'UF deve ter 2 caracteres'),
  zip_code: z.string().min(8, 'CEP inválido'),
})

export const customerSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  phone: z.string().optional(),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  addresses: z.array(addressSchema).optional().default([]),
})

export type CustomerInput = z.infer<typeof customerSchema>
export type AddressInput = z.infer<typeof addressSchema>
```

- [ ] **Step 7: Rodar testes de customer (GREEN)**

```bash
npm run test:run -- __tests__/validations/customer.schema.test.ts
```

Expected: PASS — 7 tests passed

- [ ] **Step 8: Escrever e implementar package.schema (RED → GREEN)**

`__tests__/validations/package.schema.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { packageSchema } from '@/lib/validations/package.schema'

describe('packageSchema', () => {
  it('aceita pacote válido', () => {
    expect(packageSchema.safeParse({ name: 'Lavagem Simples', price_cents: 2500 }).success).toBe(true)
  })
  it('rejeita nome vazio', () => {
    expect(packageSchema.safeParse({ name: '', price_cents: 2500 }).success).toBe(false)
  })
  it('rejeita preço negativo', () => {
    expect(packageSchema.safeParse({ name: 'Pacote', price_cents: -1 }).success).toBe(false)
  })
  it('aceita preço zero', () => {
    expect(packageSchema.safeParse({ name: 'Pacote', price_cents: 0 }).success).toBe(true)
  })
})
```

`lib/validations/package.schema.ts`:

```typescript
import { z } from 'zod'

export const packageSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  description: z.string().optional(),
  price_cents: z.number({ invalid_type_error: 'Preço deve ser um número' })
    .int().min(0, 'Preço não pode ser negativo'),
  active: z.boolean().default(true),
})

export type PackageInput = z.infer<typeof packageSchema>
```

- [ ] **Step 9: Escrever e implementar rol.schema (RED → GREEN)**

`__tests__/validations/rol.schema.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { rolItemSchema, rolSchema } from '@/lib/validations/rol.schema'

describe('rolItemSchema', () => {
  it('aceita peça com todos os campos', () => {
    expect(rolItemSchema.safeParse({
      description: 'Camisa', color: 'Azul',
      defect: 'Mancha no colarinho', observation: 'Não centrifugar',
    }).success).toBe(true)
  })
  it('aceita peça só com descrição', () => {
    expect(rolItemSchema.safeParse({ description: 'Calça' }).success).toBe(true)
  })
  it('rejeita descrição vazia', () => {
    expect(rolItemSchema.safeParse({ description: '' }).success).toBe(false)
  })
})

describe('rolSchema', () => {
  const uuid1 = '00000000-0000-0000-0000-000000000001'
  const uuid2 = '00000000-0000-0000-0000-000000000002'

  it('aceita rol válido', () => {
    expect(rolSchema.safeParse({
      customer_id: uuid1, package_id: uuid2,
      items: [{ description: 'Camisa' }],
    }).success).toBe(true)
  })
  it('rejeita rol sem peças', () => {
    expect(rolSchema.safeParse({
      customer_id: uuid1, package_id: uuid2, items: [],
    }).success).toBe(false)
  })
})
```

`lib/validations/rol.schema.ts`:

```typescript
import { z } from 'zod'

export const rolItemSchema = z.object({
  description: z.string().min(1, 'Descrição da peça é obrigatória'),
  color: z.string().optional(),
  defect: z.string().optional(),
  observation: z.string().optional(),
})

export const rolSchema = z.object({
  customer_id: z.string().uuid('Cliente inválido'),
  address_id: z.string().uuid('Endereço inválido').optional(),
  package_id: z.string().uuid('Pacote inválido'),
  notes: z.string().optional(),
  items: z.array(rolItemSchema).min(1, 'Adicione pelo menos uma peça ao rol'),
})

export type RolItemInput = z.infer<typeof rolItemSchema>
export type RolInput = z.infer<typeof rolSchema>
```

- [ ] **Step 10: Rodar todos os testes de validação (GREEN)**

```bash
npm run test:run -- __tests__/validations/
```

Expected: PASS — 11 tests passed

- [ ] **Step 11: Commit**

```bash
git add lib/validations/ __tests__/ vitest.config.ts vitest.setup.ts package.json
git commit -m "feat: Zod validation schemas with full test coverage (TDD)"
```

---

## Task 5: Layout de Autenticação + Página de Login

**Files:**
- Create: `app/(auth)/layout.tsx`
- Create: `app/(auth)/login/page.tsx`
- Create: `components/auth/login-form.tsx`

- [ ] **Step 1: Criar layout do grupo de auth**

`app/(auth)/layout.tsx`:

```tsx
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      {children}
    </main>
  )
}
```

- [ ] **Step 2: Criar página de login**

`app/(auth)/login/page.tsx`:

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { LoginForm } from '@/components/auth/login-form'

export const metadata = { title: 'Login — Laundax' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/')

  const { error } = await searchParams
  return <LoginForm error={error} />
}
```

- [ ] **Step 3: Criar LoginForm (Client Component)**

`components/auth/login-form.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, WashingMachine } from 'lucide-react'

interface LoginFormProps { error?: string }

export function LoginForm({ error }: LoginFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState(error ?? '')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setFormError('')

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    })

    if (authError) {
      setFormError('E-mail ou senha inválidos.')
      setIsLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <Card className="w-full max-w-md mx-4 bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl">
      <CardHeader className="text-center space-y-3">
        <div className="flex justify-center">
          <div className="bg-blue-500/20 p-3 rounded-2xl">
            <WashingMachine className="h-10 w-10 text-blue-400" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-white">Laundax</CardTitle>
        <CardDescription className="text-slate-400">Gestão de lavanderia inteligente</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
              {formError}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">E-mail</Label>
            <Input id="email" name="email" type="email" required
              placeholder="seu@email.com" autoComplete="email"
              className="bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300">Senha</Label>
            <Input id="password" name="password" type="password" required
              placeholder="••••••••" autoComplete="current-password"
              className="bg-white/5 border-white/10 text-white placeholder:text-slate-500" />
          </div>
          <Button type="submit" disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold h-11 mt-2">
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Entrando...</> : 'Entrar'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 4: Verificar página de login**

```bash
npm run dev
```

Acessar `http://localhost:3000/login` e verificar:
- Página carrega sem erros de compilação
- Formulário com email/senha renderiza corretamente
- Tentativa de login com credenciais erradas mostra mensagem de erro
- Tentativa sem preencher campos não submete (validação nativa HTML)

- [ ] **Step 5: Commit**

```bash
git add app/\(auth\)/ components/auth/
git commit -m "feat: login page with Supabase email/password auth"
```

---

## Task 6: Dashboard Layout + Sidebar por Role

**Files:**
- Create: `app/(dashboard)/layout.tsx`
- Create: `app/(dashboard)/page.tsx`
- Create: `components/layout/sidebar.tsx`

- [ ] **Step 1: Criar Sidebar com navegação por role**

`components/layout/sidebar.tsx`:

```tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  WashingMachine, Users, Package, ClipboardList,
  LayoutDashboard, Building2, LogOut, Users2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/database.types'

type UserRole = Database['public']['Enums']['user_role']
interface SidebarProps { role: UserRole; userName: string }

const franchiseeNav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/customers', label: 'Clientes', icon: Users },
  { href: '/rols', label: 'Rols', icon: ClipboardList },
]

const adminNav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/franchises', label: 'Franquias', icon: Building2 },
  { href: '/users', label: 'Usuários', icon: Users2 },
  { href: '/packages', label: 'Pacotes', icon: Package },
  { href: '/customers', label: 'Clientes', icon: Users },
  { href: '/rols', label: 'Rols', icon: ClipboardList },
]

export function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const navItems = role === 'admin_master' ? adminNav : franchiseeNav

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col min-h-screen">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
        <div className="bg-blue-500/20 p-2 rounded-xl">
          <WashingMachine className="h-6 w-6 text-blue-400" />
        </div>
        <span className="text-white font-bold text-lg">Laundax</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}>
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{userName}</p>
            <p className="text-slate-500 text-xs">
              {role === 'admin_master' ? 'Admin Master' : 'Franqueado'}
            </p>
          </div>
        </div>
        <button onClick={handleSignOut}
          className="flex items-center gap-2 text-slate-400 hover:text-white text-sm w-full px-2 py-1.5 rounded-md hover:bg-slate-800 transition-colors">
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Criar layout do dashboard**

`app/(dashboard)/layout.tsx`:

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('full_name, role').eq('id', user.id).single()
  if (!profile) redirect('/login')

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar role={profile.role} userName={profile.full_name} />
      <main className="flex-1 flex flex-col overflow-auto">
        <div className="flex-1 p-8">{children}</div>
      </main>
    </div>
  )
}
```

- [ ] **Step 3: Criar dashboard home**

`app/(dashboard)/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ClipboardList, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata = { title: 'Dashboard — Laundax' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('full_name').eq('id', user.id).single()

  const [rolsRes, customersRes] = await Promise.all([
    supabase.from('rols').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
  ])

  const stats = [
    { label: 'Rols', value: rolsRes.count ?? 0, icon: ClipboardList, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Clientes', value: customersRes.count ?? 0, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Olá, {profile?.full_name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-400 mt-1">Bem-vindo ao Laundax</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">{stat.label}</CardTitle>
                <div className={`${stat.bg} p-2 rounded-lg`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <span className="text-3xl font-bold text-white">{stat.value}</span>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add app/\(dashboard\)/ components/layout/
git commit -m "feat: dashboard layout with role-based sidebar"
```

---

## Task 7: Gestão de Pacotes (Admin Master)

**Files:**
- Create: `app/(dashboard)/packages/page.tsx`
- Create: `app/(dashboard)/packages/new/page.tsx`
- Create: `app/(dashboard)/packages/new/actions.ts`
- Create: `components/packages/package-form.tsx`

- [ ] **Step 1: Criar Server Action de criação de pacote**

`app/(dashboard)/packages/new/actions.ts`:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { packageSchema } from '@/lib/validations/package.schema'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPackage(_: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autorizado' }

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') return { error: 'Acesso negado' }

  const raw = {
    name: formData.get('name') as string,
    description: (formData.get('description') as string) || undefined,
    price_cents: Math.round(
      parseFloat((formData.get('price') as string).replace(',', '.')) * 100
    ),
    active: true,
  }

  const parsed = packageSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { error } = await supabase.from('packages').insert(parsed.data)
  if (error) return { error: error.message }

  revalidatePath('/packages')
  redirect('/packages')
}
```

- [ ] **Step 2: Criar PackageForm**

`components/packages/package-form.tsx`:

```tsx
'use client'

import { useActionState } from 'react'
import { createPackage } from '@/app/(dashboard)/packages/new/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'

const initialState = { error: '' }

export function PackageForm() {
  const [state, formAction, isPending] = useActionState(createPackage, initialState)

  return (
    <form action={formAction} className="space-y-6 max-w-lg">
      {state?.error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {state.error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-300">Nome do pacote *</Label>
        <Input id="name" name="name" required placeholder="ex: Lavagem Simples"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description" className="text-slate-300">Descrição</Label>
        <Textarea id="description" name="description" rows={3}
          placeholder="Descreva o pacote..."
          className="bg-slate-800 border-slate-700 text-white resize-none" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price" className="text-slate-300">Preço (R$) *</Label>
        <Input id="price" name="price" type="number" step="0.01" min="0" required
          placeholder="0.00" className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}
          className="bg-blue-600 hover:bg-blue-500 text-white">
          {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : 'Criar Pacote'}
        </Button>
        <Button type="button" variant="outline"
          className="border-slate-700 text-slate-300 hover:bg-slate-800"
          onClick={() => window.history.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 3: Criar lista de pacotes**

`app/(dashboard)/packages/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus } from 'lucide-react'
import { formatCents } from '@/lib/utils'

export const metadata = { title: 'Pacotes — Laundax' }

export default async function PackagesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/')

  const { data: packages } = await supabase
    .from('packages').select('*').order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Pacotes</h1>
          <p className="text-slate-400 mt-1">Planos de serviço disponíveis</p>
        </div>
        <Link href="/packages/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Pacote
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-800">
            <tr>
              {['Nome', 'Descrição', 'Preço', 'Status'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {(packages ?? []).map((pkg) => (
              <tr key={pkg.id} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3 text-white font-medium">{pkg.name}</td>
                <td className="px-4 py-3 text-slate-400 max-w-xs truncate">{pkg.description ?? '—'}</td>
                <td className="px-4 py-3 text-white">{formatCents(pkg.price_cents)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline"
                    className={pkg.active ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-slate-700 text-slate-500'}>
                    {pkg.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </td>
              </tr>
            ))}
            {(!packages || packages.length === 0) && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Nenhum pacote cadastrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Criar página de novo pacote**

`app/(dashboard)/packages/new/page.tsx`:

```tsx
import { PackageForm } from '@/components/packages/package-form'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const metadata = { title: 'Novo Pacote — Laundax' }

export default async function NewPackagePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Novo Pacote</h1>
        <p className="text-slate-400 mt-1">Crie um plano de serviço para as franquias</p>
      </div>
      <PackageForm />
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add app/\(dashboard\)/packages/ components/packages/
git commit -m "feat: package management (admin master only)"
```

---

## Task 8: Gestão de Clientes + Endereços

**Files:**
- Create: `app/(dashboard)/customers/page.tsx`
- Create: `app/(dashboard)/customers/new/page.tsx`
- Create: `app/(dashboard)/customers/new/actions.ts`
- Create: `app/(dashboard)/customers/[id]/page.tsx`
- Create: `components/customers/customer-form.tsx`

- [ ] **Step 1: Criar Server Action de criação de cliente**

`app/(dashboard)/customers/new/actions.ts`:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { customerSchema } from '@/lib/validations/customer.schema'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createCustomer(_: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autorizado' }

  const { data: profile } = await supabase
    .from('profiles').select('franchise_id, role').eq('id', user.id).single()

  if (!profile?.franchise_id && profile?.role !== 'admin_master')
    return { error: 'Perfil sem franquia associada.' }

  const raw = {
    name: formData.get('name') as string,
    phone: (formData.get('phone') as string) || undefined,
    email: (formData.get('email') as string) || undefined,
    addresses: [{
      label: (formData.get('address_label') as string) || 'Principal',
      street: formData.get('street') as string,
      number: formData.get('number') as string,
      complement: (formData.get('complement') as string) || undefined,
      neighborhood: (formData.get('neighborhood') as string) || undefined,
      city: formData.get('city') as string,
      state: (formData.get('state') as string).toUpperCase(),
      zip_code: formData.get('zip_code') as string,
    }],
  }

  const parsed = customerSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const franchiseId = profile.franchise_id ?? (formData.get('franchise_id') as string)

  const { data: customer, error: custError } = await supabase
    .from('customers')
    .insert({ name: parsed.data.name, phone: parsed.data.phone, email: parsed.data.email, franchise_id: franchiseId })
    .select('id').single()

  if (custError || !customer) return { error: custError?.message ?? 'Erro ao criar cliente' }

  const address = parsed.data.addresses?.[0]
  if (address?.street) {
    await supabase.from('addresses').insert({ ...address, customer_id: customer.id })
  }

  revalidatePath('/customers')
  redirect(`/customers/${customer.id}`)
}
```

- [ ] **Step 2: Criar CustomerForm**

`components/customers/customer-form.tsx`:

```tsx
'use client'

import { useActionState } from 'react'
import { createCustomer } from '@/app/(dashboard)/customers/new/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Loader2 } from 'lucide-react'

const initialState = { error: '' }

export function CustomerForm() {
  const [state, formAction, isPending] = useActionState(createCustomer, initialState)

  return (
    <form action={formAction} className="space-y-8 max-w-2xl">
      {state?.error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {state.error}
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Dados do Cliente</h2>
        <div className="space-y-2">
          <Label htmlFor="name" className="text-slate-300">Nome completo *</Label>
          <Input id="name" name="name" required placeholder="João da Silva"
            className="bg-slate-800 border-slate-700 text-white" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-slate-300">Telefone</Label>
            <Input id="phone" name="phone" placeholder="(11) 99999-0000"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">E-mail</Label>
            <Input id="email" name="email" type="email" placeholder="joao@email.com"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
        </div>
      </div>

      <Separator className="bg-slate-800" />

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Endereço Principal</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 space-y-2">
            <Label htmlFor="street" className="text-slate-300">Rua *</Label>
            <Input id="street" name="street" required placeholder="Rua das Flores"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="number" className="text-slate-300">Número *</Label>
            <Input id="number" name="number" required placeholder="123"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="complement" className="text-slate-300">Complemento</Label>
            <Input id="complement" name="complement" placeholder="Apto 42"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="neighborhood" className="text-slate-300">Bairro</Label>
            <Input id="neighborhood" name="neighborhood" placeholder="Centro"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="zip_code" className="text-slate-300">CEP *</Label>
            <Input id="zip_code" name="zip_code" required placeholder="01310-100"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city" className="text-slate-300">Cidade *</Label>
            <Input id="city" name="city" required placeholder="São Paulo"
              className="bg-slate-800 border-slate-700 text-white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state" className="text-slate-300">UF *</Label>
            <Input id="state" name="state" required placeholder="SP" maxLength={2}
              className="bg-slate-800 border-slate-700 text-white uppercase" />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}
          className="bg-blue-600 hover:bg-blue-500 text-white">
          {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : 'Cadastrar Cliente'}
        </Button>
        <Button type="button" variant="outline"
          className="border-slate-700 text-slate-300 hover:bg-slate-800"
          onClick={() => window.history.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 3: Criar lista de clientes**

`app/(dashboard)/customers/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, User } from 'lucide-react'

export const metadata = { title: 'Clientes — Laundax' }

export default async function CustomersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: customers } = await supabase
    .from('customers').select('id, name, phone, email').order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Clientes</h1>
          <p className="text-slate-400 mt-1">{customers?.length ?? 0} cliente(s)</p>
        </div>
        <Link href="/customers/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Cliente
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-800">
            <tr>
              {['Cliente', 'Telefone', 'E-mail', ''].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {(customers ?? []).map((c) => (
              <tr key={c.id} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-400" />
                    </div>
                    <span className="text-white font-medium">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400">{c.phone ?? '—'}</td>
                <td className="px-4 py-3 text-slate-400">{c.email ?? '—'}</td>
                <td className="px-4 py-3">
                  <Link href={`/customers/${c.id}`}
                    className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                    Ver detalhes
                  </Link>
                </td>
              </tr>
            ))}
            {(!customers || customers.length === 0) && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Nenhum cliente cadastrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Criar página de novo cliente**

`app/(dashboard)/customers/new/page.tsx`:

```tsx
import { CustomerForm } from '@/components/customers/customer-form'

export const metadata = { title: 'Novo Cliente — Laundax' }

export default function NewCustomerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Novo Cliente</h1>
        <p className="text-slate-400 mt-1">Cadastre um cliente e seu endereço principal</p>
      </div>
      <CustomerForm />
    </div>
  )
}
```

- [ ] **Step 5: Criar página de detalhe do cliente**

`app/(dashboard)/customers/[id]/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Phone, Mail, Plus, ClipboardList } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: customer } = await supabase
    .from('customers').select('*, addresses(*)').eq('id', id).single()
  if (!customer) notFound()

  const { data: rols } = await supabase
    .from('rols').select('id, status, created_at, packages(name)')
    .eq('customer_id', id).order('created_at', { ascending: false }).limit(5)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{customer.name}</h1>
          <p className="text-slate-400 mt-1">Cadastrado em {formatDate(customer.created_at)}</p>
        </div>
        <Link href={`/rols/new?customer_id=${id}`}>
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Rol
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader><CardTitle className="text-white text-base">Contato</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {customer.phone && <div className="flex items-center gap-2 text-slate-300"><Phone className="h-4 w-4 text-slate-500" /> {customer.phone}</div>}
            {customer.email && <div className="flex items-center gap-2 text-slate-300"><Mail className="h-4 w-4 text-slate-500" /> {customer.email}</div>}
            {!customer.phone && !customer.email && <p className="text-slate-500 text-sm">Nenhum contato cadastrado.</p>}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader><CardTitle className="text-white text-base">Endereços</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {((customer.addresses ?? []) as any[]).map((addr) => (
              <div key={addr.id} className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-500 mt-0.5 flex-shrink-0" />
                <div>
                  <Badge variant="outline" className="text-xs border-slate-700 text-slate-400 mb-1">{addr.label}</Badge>
                  <p className="text-slate-300 text-sm">
                    {addr.street}, {addr.number}{addr.complement ? ` - ${addr.complement}` : ''}<br />
                    {addr.neighborhood && `${addr.neighborhood}, `}{addr.city} - {addr.state}, {addr.zip_code}
                  </p>
                </div>
              </div>
            ))}
            {(!customer.addresses || customer.addresses.length === 0) && (
              <p className="text-slate-500 text-sm">Nenhum endereço cadastrado.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white text-base">
            <ClipboardList className="inline h-4 w-4 mr-2 text-slate-400" />
            Rols Recentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(rols ?? []).length === 0 ? (
            <p className="text-slate-500 text-sm">Nenhum rol lançado ainda.</p>
          ) : (
            <div className="space-y-2">
              {(rols ?? []).map((rol: any) => (
                <Link key={rol.id} href={`/rols/${rol.id}`}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors">
                  <div>
                    <p className="text-white text-sm font-medium">{rol.packages?.name ?? '—'}</p>
                    <p className="text-slate-400 text-xs">{formatDate(rol.created_at)}</p>
                  </div>
                  <Badge variant="outline"
                    className={rol.status === 'open' ? 'border-blue-500/30 bg-blue-500/10 text-blue-400' : 'border-slate-700 text-slate-400'}>
                    {rol.status === 'open' ? 'Aberto' : rol.status === 'checked_out' ? 'Checkout' : 'Entregue'}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add app/\(dashboard\)/customers/ components/customers/
git commit -m "feat: customer management with address registration"
```

---

## Task 9: Wizard de Lançamento de Rol

**Files:**
- Create: `app/(dashboard)/rols/page.tsx`
- Create: `app/(dashboard)/rols/new/page.tsx`
- Create: `app/(dashboard)/rols/new/actions.ts`
- Create: `app/(dashboard)/rols/[id]/page.tsx`
- Create: `components/rols/rol-wizard.tsx`
- Create: `components/rols/step-customer.tsx`
- Create: `components/rols/step-package.tsx`
- Create: `components/rols/step-items.tsx`
- Create: `components/rols/item-form.tsx`
- Create: `components/rols/step-checkout.tsx`

- [ ] **Step 1: Criar Server Action de criação do rol**

`app/(dashboard)/rols/new/actions.ts`:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { rolSchema } from '@/lib/validations/rol.schema'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createRol(data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autorizado' }

  const { data: profile } = await supabase
    .from('profiles').select('franchise_id').eq('id', user.id).single()
  if (!profile?.franchise_id) return { error: 'Perfil sem franquia associada.' }

  const parsed = rolSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { items, ...rolData } = parsed.data

  const { data: rol, error: rolError } = await supabase
    .from('rols')
    .insert({ ...rolData, franchise_id: profile.franchise_id })
    .select('id').single()

  if (rolError || !rol) return { error: rolError?.message ?? 'Erro ao criar rol' }

  const { error: itemsError } = await supabase
    .from('rol_items')
    .insert(items.map((item) => ({ ...item, rol_id: rol.id })))

  if (itemsError) return { error: itemsError.message }

  revalidatePath('/rols')
  redirect(`/rols/${rol.id}`)
}
```

- [ ] **Step 2: Criar ItemForm**

`components/rols/item-form.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus } from 'lucide-react'
import type { RolItemInput } from '@/lib/validations/rol.schema'

interface ItemFormProps { onAdd: (item: RolItemInput) => void }

const emptyItem = { description: '', color: '', defect: '', observation: '' }

export function ItemForm({ onAdd }: ItemFormProps) {
  const [item, setItem] = useState(emptyItem)
  const [error, setError] = useState('')

  function handleAdd() {
    if (!item.description.trim()) { setError('Descrição da peça é obrigatória'); return }
    setError('')
    onAdd({
      description: item.description.trim(),
      color: item.color.trim() || undefined,
      defect: item.defect.trim() || undefined,
      observation: item.observation.trim() || undefined,
    })
    setItem(emptyItem)
  }

  return (
    <div className="bg-slate-800 rounded-xl p-4 space-y-4">
      <h3 className="text-sm font-semibold text-slate-300">Adicionar Peça</h3>
      {error && <p className="text-red-400 text-xs">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {([
          { key: 'description', label: 'Descrição *', placeholder: 'ex: Camisa, Calça jeans...' },
          { key: 'color', label: 'Cor', placeholder: 'ex: Azul, Branca...' },
          { key: 'defect', label: 'Defeito', placeholder: 'ex: Mancha no colarinho...' },
          { key: 'observation', label: 'Observação', placeholder: 'ex: Não centrifugar...' },
        ] as const).map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1">
            <Label htmlFor={`item-${key}`} className="text-xs text-slate-400">{label}</Label>
            <Input
              id={`item-${key}`}
              value={(item as any)[key]}
              onChange={(e) => setItem((p) => ({ ...p, [key]: e.target.value }))}
              placeholder={placeholder}
              className="bg-slate-700 border-slate-600 text-white text-sm h-9"
            />
          </div>
        ))}
      </div>
      <Button type="button" onClick={handleAdd} size="sm"
        className="bg-blue-600 hover:bg-blue-500 text-white">
        <Plus className="h-4 w-4 mr-1" /> Adicionar Peça
      </Button>
    </div>
  )
}
```

- [ ] **Step 3: Criar StepCustomer**

`components/rols/step-customer.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, ChevronRight, MapPin } from 'lucide-react'

interface Customer { id: string; name: string; addresses: any[] }
interface StepCustomerProps { customers: Customer[]; onSelect: (c: Customer, addressId?: string) => void }

export function StepCustomer({ customers, onSelect }: StepCustomerProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Customer | null>(null)
  const [addressId, setAddressId] = useState<string | undefined>()

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Selecionar Cliente</h2>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar cliente por nome..."
          className="bg-slate-800 border-slate-700 text-white pl-9" />
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {filtered.map((c) => (
          <button key={c.id} type="button"
            onClick={() => { setSelected(c); setAddressId(c.addresses?.[0]?.id) }}
            className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
              selected?.id === c.id
                ? 'border-blue-500 bg-blue-500/10 text-white'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600'
            }`}>
            <span className="font-medium">{c.name}</span>
            {c.addresses?.length > 0 && (
              <span className="text-xs text-slate-500 ml-2">
                <MapPin className="inline h-3 w-3" /> {c.addresses[0].city}
              </span>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-slate-500 py-4">Nenhum cliente encontrado.</p>
        )}
      </div>
      {selected && selected.addresses.length > 1 && (
        <div className="space-y-2">
          <p className="text-sm text-slate-400">Endereço de coleta:</p>
          {selected.addresses.map((addr: any) => (
            <button key={addr.id} type="button" onClick={() => setAddressId(addr.id)}
              className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors ${
                addressId === addr.id
                  ? 'border-blue-500 bg-blue-500/10 text-white'
                  : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
              }`}>
              <span className="font-medium">{addr.label}</span> — {addr.street}, {addr.number}, {addr.city}
            </button>
          ))}
        </div>
      )}
      <Button onClick={() => selected && onSelect(selected, addressId)} disabled={!selected}
        className="bg-blue-600 hover:bg-blue-500 text-white w-full">
        Continuar <ChevronRight className="h-4 w-4 ml-1" />
      </Button>
    </div>
  )
}
```

- [ ] **Step 4: Criar StepPackage**

`components/rols/step-package.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCents } from '@/lib/utils'

interface Package { id: string; name: string; price_cents: number }
interface StepPackageProps { packages: Package[]; onSelect: (p: Package) => void; onBack: () => void }

export function StepPackage({ packages, onSelect, onBack }: StepPackageProps) {
  const [selected, setSelected] = useState<Package | null>(null)

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Selecionar Pacote</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {packages.map((pkg) => (
          <button key={pkg.id} type="button" onClick={() => setSelected(pkg)}
            className={`text-left px-4 py-4 rounded-xl border transition-all ${
              selected?.id === pkg.id
                ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10'
                : 'border-slate-700 bg-slate-800 hover:border-slate-600'
            }`}>
            <p className="text-white font-semibold">{pkg.name}</p>
            <p className="text-blue-400 font-bold mt-1">{formatCents(pkg.price_cents)}</p>
          </button>
        ))}
        {packages.length === 0 && (
          <p className="col-span-2 text-center text-slate-500 py-4">Nenhum pacote ativo cadastrado.</p>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="border-slate-700 text-slate-300 hover:bg-slate-800">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <Button onClick={() => selected && onSelect(selected)} disabled={!selected}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white">
          Continuar <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Criar StepItems**

`components/rols/step-items.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { ItemForm } from './item-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import type { RolItemInput } from '@/lib/validations/rol.schema'

interface StepItemsProps {
  items: RolItemInput[]
  onConfirm: (items: RolItemInput[], notes: string) => void
  onBack: () => void
}

export function StepItems({ items: initialItems, onConfirm, onBack }: StepItemsProps) {
  const [items, setItems] = useState<RolItemInput[]>(initialItems)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  function handleAdd(item: RolItemInput) { setItems((p) => [...p, item]); setError('') }
  function handleRemove(i: number) { setItems((p) => p.filter((_, idx) => idx !== i)) }

  function handleConfirm() {
    if (items.length === 0) { setError('Adicione pelo menos uma peça ao rol.'); return }
    onConfirm(items, notes)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">
        Peças do Rol
        {items.length > 0 && (
          <span className="ml-2 text-sm font-normal text-blue-400">
            ({items.length} peça{items.length !== 1 ? 's' : ''})
          </span>
        )}
      </h2>
      <ItemForm onAdd={handleAdd} />
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {items.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Peças adicionadas</p>
          {items.map((item, i) => (
            <div key={i} className="flex items-start justify-between bg-slate-800 rounded-lg px-4 py-3">
              <div className="space-y-0.5">
                <p className="text-white font-medium text-sm">{item.description}</p>
                <div className="flex flex-wrap gap-x-3 text-xs text-slate-400">
                  {item.color && <span>Cor: {item.color}</span>}
                  {item.defect && <span className="text-amber-400">Defeito: {item.defect}</span>}
                  {item.observation && <span>Obs: {item.observation}</span>}
                </div>
              </div>
              <button type="button" onClick={() => handleRemove(i)}
                className="text-slate-600 hover:text-red-400 transition-colors ml-3 mt-0.5">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="rol-notes" className="text-sm text-slate-400">Observações Gerais (opcional)</Label>
        <Textarea id="rol-notes" value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Alguma instrução especial para este rol..."
          className="bg-slate-800 border-slate-700 text-white resize-none text-sm" rows={2} />
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="border-slate-700 text-slate-300 hover:bg-slate-800">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <Button onClick={handleConfirm} disabled={items.length === 0}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white">
          Revisar <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Criar StepCheckout**

`components/rols/step-checkout.tsx`:

```tsx
'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ChevronLeft, Loader2, CheckCircle2 } from 'lucide-react'
import { formatCents } from '@/lib/utils'

interface CheckoutState {
  customer: { id: string; name: string } | null
  package: { id: string; name: string; price_cents: number } | null
  items: { description: string; color?: string; defect?: string; observation?: string }[]
  notes: string
}

interface StepCheckoutProps {
  state: CheckoutState; onConfirm: () => void; onBack: () => void; isPending: boolean
}

export function StepCheckout({ state, onConfirm, onBack, isPending }: StepCheckoutProps) {
  const { customer, package: pkg, items, notes } = state

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-white">Revisar e Confirmar</h2>
      <div className="bg-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">Cliente</span>
          <span className="text-white font-medium">{customer?.name}</span>
        </div>
        <Separator className="bg-slate-700" />
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">Pacote</span>
          <div className="text-right">
            <p className="text-white font-medium">{pkg?.name}</p>
            <p className="text-blue-400 text-sm">{formatCents(pkg?.price_cents ?? 0)}</p>
          </div>
        </div>
        <Separator className="bg-slate-700" />
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Peças</span>
            <Badge variant="outline" className="border-slate-600 text-slate-300">
              {items.length} peça{items.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          <div className="space-y-1.5">
            {items.map((item, i) => (
              <div key={i} className="flex items-start justify-between text-sm">
                <span className="text-white">{item.description}</span>
                <div className="text-right text-xs text-slate-500 ml-4">
                  {item.color && <span className="block">Cor: {item.color}</span>}
                  {item.defect && <span className="block text-amber-400">Defeito: {item.defect}</span>}
                  {item.observation && <span className="block">Obs: {item.observation}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
        {notes && (
          <>
            <Separator className="bg-slate-700" />
            <div>
              <span className="text-slate-400 text-sm">Obs. Gerais</span>
              <p className="text-white text-sm mt-1">{notes}</p>
            </div>
          </>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} disabled={isPending}
          className="border-slate-700 text-slate-300 hover:bg-slate-800">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <Button onClick={onConfirm} disabled={isPending}
          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">
          {isPending
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando...</>
            : <><CheckCircle2 className="mr-2 h-4 w-4" /> Confirmar Rol</>}
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Criar RolWizard (orquestrador)**

`components/rols/rol-wizard.tsx`:

```tsx
'use client'

import { useState, useTransition } from 'react'
import { StepCustomer } from './step-customer'
import { StepPackage } from './step-package'
import { StepItems } from './step-items'
import { StepCheckout } from './step-checkout'
import { createRol } from '@/app/(dashboard)/rols/new/actions'
import { Progress } from '@/components/ui/progress'
import type { RolItemInput } from '@/lib/validations/rol.schema'

const STEPS = ['Cliente', 'Pacote', 'Peças', 'Checkout']

interface Customer { id: string; name: string; addresses: any[] }
interface Package { id: string; name: string; price_cents: number }
interface WizardState {
  customer: Customer | null; addressId: string | undefined
  package: Package | null; items: RolItemInput[]; notes: string
}

interface RolWizardProps {
  customers: Customer[]; packages: Package[]; preselectedCustomerId?: string
}

export function RolWizard({ customers, packages, preselectedCustomerId }: RolWizardProps) {
  const preselected = customers.find((c) => c.id === preselectedCustomerId) ?? null
  const [step, setStep] = useState(preselected ? 1 : 0)
  const [state, setState] = useState<WizardState>({
    customer: preselected, addressId: undefined, package: null, items: [], notes: '',
  })
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-3">
        <div className="flex justify-between">
          {STEPS.map((label, i) => (
            <span key={label} className={`text-xs font-medium ${i <= step ? 'text-blue-400' : 'text-slate-600'}`}>
              {label}
            </span>
          ))}
        </div>
        <Progress value={progress} className="h-1.5 bg-slate-800" />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {step === 0 && (
        <StepCustomer customers={customers}
          onSelect={(customer, addressId) => {
            setState((p) => ({ ...p, customer, addressId })); setStep(1)
          }} />
      )}
      {step === 1 && (
        <StepPackage packages={packages}
          onSelect={(pkg) => { setState((p) => ({ ...p, package: pkg })); setStep(2) }}
          onBack={() => setStep(0)} />
      )}
      {step === 2 && (
        <StepItems items={state.items}
          onConfirm={(items, notes) => { setState((p) => ({ ...p, items, notes })); setStep(3) }}
          onBack={() => setStep(1)} />
      )}
      {step === 3 && (
        <StepCheckout state={state}
          onConfirm={() => {
            if (!state.customer || !state.package || state.items.length === 0) return
            setError('')
            startTransition(async () => {
              const result = await createRol({
                customer_id: state.customer!.id,
                address_id: state.addressId,
                package_id: state.package!.id,
                notes: state.notes || undefined,
                items: state.items,
              })
              if (result?.error) setError(result.error)
            })
          }}
          onBack={() => setStep(2)}
          isPending={isPending} />
      )}
    </div>
  )
}
```

- [ ] **Step 8: Criar página do wizard**

`app/(dashboard)/rols/new/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { RolWizard } from '@/components/rols/rol-wizard'

export const metadata = { title: 'Novo Rol — Laundax' }

export default async function NewRolPage({
  searchParams,
}: {
  searchParams: Promise<{ customer_id?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { customer_id } = await searchParams

  const [customersRes, packagesRes] = await Promise.all([
    supabase.from('customers').select('id, name, addresses(id, label, street, number, city)').order('name'),
    supabase.from('packages').select('id, name, price_cents').eq('active', true).order('name'),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Novo Rol</h1>
        <p className="text-slate-400 mt-1">Registre as peças do cliente passo a passo</p>
      </div>
      <RolWizard
        customers={customersRes.data ?? []}
        packages={packagesRes.data ?? []}
        preselectedCustomerId={customer_id}
      />
    </div>
  )
}
```

- [ ] **Step 9: Criar lista de rols**

`app/(dashboard)/rols/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export const metadata = { title: 'Rols — Laundax' }

const statusMap: Record<string, { label: string; cls: string }> = {
  open: { label: 'Aberto', cls: 'border-blue-500/30 bg-blue-500/10 text-blue-400' },
  checked_out: { label: 'Checkout', cls: 'border-amber-500/30 bg-amber-500/10 text-amber-400' },
  delivered: { label: 'Entregue', cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' },
}

export default async function RolsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rols } = await supabase
    .from('rols')
    .select('id, status, created_at, customers(name), packages(name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Rols</h1>
          <p className="text-slate-400 mt-1">{rols?.length ?? 0} rol(s)</p>
        </div>
        <Link href="/rols/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Rol
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-800">
            <tr>
              {['Cliente', 'Pacote', 'Data', 'Status', ''].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {(rols ?? []).map((rol: any) => {
              const s = statusMap[rol.status] ?? statusMap.open
              return (
                <tr key={rol.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{rol.customers?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-400">{rol.packages?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-400 text-sm">{formatDate(rol.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={s.cls}>{s.label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/rols/${rol.id}`}
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium">Ver</Link>
                  </td>
                </tr>
              )
            })}
            {(!rols || rols.length === 0) && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Nenhum rol lançado ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 10: Criar detalhe do rol**

`app/(dashboard)/rols/[id]/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatDate, formatCents } from '@/lib/utils'
import { Package, User, ClipboardList } from 'lucide-react'

export default async function RolDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rol } = await supabase
    .from('rols')
    .select('*, customers(name, phone), packages(name, price_cents), rol_items(*)')
    .eq('id', id).single()

  if (!rol) notFound()

  const s = { open: { label: 'Aberto', cls: 'border-blue-500/30 bg-blue-500/10 text-blue-400' }, checked_out: { label: 'Checkout', cls: 'border-amber-500/30 bg-amber-500/10 text-amber-400' }, delivered: { label: 'Entregue', cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' } }[rol.status as string] ?? { label: rol.status, cls: 'border-slate-700 text-slate-400' }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Detalhe do Rol</h1>
          <p className="text-slate-500 mt-1 text-xs font-mono">{rol.id}</p>
        </div>
        <Badge variant="outline" className={`${s.cls} text-sm px-3 py-1`}>{s.label}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <User className="h-4 w-4" /> Cliente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white font-semibold">{(rol as any).customers?.name}</p>
            {(rol as any).customers?.phone && (
              <p className="text-slate-400 text-sm mt-1">{(rol as any).customers.phone}</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <Package className="h-4 w-4" /> Pacote
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white font-semibold">{(rol as any).packages?.name}</p>
            <p className="text-blue-400 text-sm mt-1">{formatCents((rol as any).packages?.price_cents ?? 0)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-base flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-slate-400" />
            Peças ({(rol as any).rol_items?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {((rol as any).rol_items ?? []).map((item: any, i: number) => (
              <div key={item.id}>
                {i > 0 && <Separator className="bg-slate-800 mb-3" />}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-white font-medium">{item.description}</p>
                    <div className="flex flex-wrap gap-x-4 mt-1 text-xs">
                      {item.color && <span className="text-slate-400">Cor: <span className="text-slate-300">{item.color}</span></span>}
                      {item.defect && <span className="text-amber-400">Defeito: {item.defect}</span>}
                      {item.observation && <span className="text-slate-400">Obs: <span className="text-slate-300">{item.observation}</span></span>}
                    </div>
                  </div>
                  <span className="text-slate-600 text-xs ml-4">{i + 1}</span>
                </div>
              </div>
            ))}
          </div>
          {rol.notes && (
            <>
              <Separator className="bg-slate-800 my-4" />
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Obs. Gerais</p>
                <p className="text-slate-300 text-sm">{rol.notes}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <p className="text-slate-600 text-xs">Criado em {formatDate(rol.created_at)}</p>
    </div>
  )
}
```

- [ ] **Step 11: Commit**

```bash
git add app/\(dashboard\)/rols/ components/rols/
git commit -m "feat: rol launch wizard with multi-step flow and item registration"
```

---

## Task 10: Gestão de Usuários pelo Admin Master

**Files:**
- Create: `app/(dashboard)/users/page.tsx`
- Create: `app/(dashboard)/users/new/page.tsx`
- Create: `app/(dashboard)/users/new/actions.ts`
- Create: `components/users/user-create-form.tsx`

- [ ] **Step 1: Criar Server Action de criação de usuário**

`app/(dashboard)/users/new/actions.ts`:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const createUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  full_name: z.string().min(1, 'Nome é obrigatório'),
  password: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres'),
  franchise_id: z.string().uuid('Franquia inválida').optional(),
  role: z.enum(['admin_master', 'franchisee']).default('franchisee'),
})

export async function createUser(_: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autorizado' }

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') return { error: 'Apenas o Admin Master pode criar usuários.' }

  const raw = {
    email: formData.get('email') as string,
    full_name: formData.get('full_name') as string,
    password: formData.get('password') as string,
    franchise_id: (formData.get('franchise_id') as string) || undefined,
    role: (formData.get('role') as 'admin_master' | 'franchisee') || 'franchisee',
  }

  const parsed = createUserSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const adminClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name, role: parsed.data.role },
  })

  if (createError || !newUser.user) return { error: createError?.message ?? 'Erro ao criar usuário' }

  if (parsed.data.franchise_id) {
    await adminClient
      .from('profiles')
      .update({ franchise_id: parsed.data.franchise_id })
      .eq('id', newUser.user.id)
  }

  revalidatePath('/users')
  return { success: true, email: parsed.data.email }
}
```

- [ ] **Step 2: Criar UserCreateForm**

`components/users/user-create-form.tsx`:

```tsx
'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/(dashboard)/users/new/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Loader2, CheckCircle2 } from 'lucide-react'

interface Franchise { id: string; name: string }
const initialState = { error: '', success: false, email: '' }

export function UserCreateForm({ franchises }: { franchises: Franchise[] }) {
  const [state, formAction, isPending] = useActionState(createUser, initialState)

  if (state?.success) {
    return (
      <div className="max-w-lg bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 text-center space-y-3">
        <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
        <p className="text-white font-semibold">Usuário criado com sucesso!</p>
        <p className="text-slate-400 text-sm">
          <strong>{state.email}</strong> já pode fazer login.
        </p>
        <Button onClick={() => window.history.back()}
          className="bg-emerald-600 hover:bg-emerald-500 text-white">
          Voltar
        </Button>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-5 max-w-lg">
      {state?.error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {state.error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-slate-300">Nome completo *</Label>
        <Input id="full_name" name="full_name" required placeholder="João da Silva"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-300">E-mail *</Label>
        <Input id="email" name="email" type="email" required placeholder="joao@laundax.com.br"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-slate-300">Senha inicial *</Label>
        <Input id="password" name="password" type="password" required minLength={8}
          placeholder="Mínimo 8 caracteres"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role" className="text-slate-300">Papel *</Label>
        <Select name="role" defaultValue="franchisee">
          <SelectTrigger id="role" className="bg-slate-800 border-slate-700 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="franchisee" className="text-white focus:bg-slate-700">Franqueado</SelectItem>
            <SelectItem value="admin_master" className="text-white focus:bg-slate-700">Admin Master</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {franchises.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="franchise_id" className="text-slate-300">Franquia</Label>
          <Select name="franchise_id">
            <SelectTrigger id="franchise_id" className="bg-slate-800 border-slate-700 text-white">
              <SelectValue placeholder="Selecionar franquia..." />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              {franchises.map((f) => (
                <SelectItem key={f.id} value={f.id} className="text-white focus:bg-slate-700">
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <Button type="submit" disabled={isPending}
        className="bg-blue-600 hover:bg-blue-500 text-white w-full">
        {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Criando...</> : 'Criar Usuário'}
      </Button>
    </form>
  )
}
```

- [ ] **Step 3: Criar página de novo usuário**

`app/(dashboard)/users/new/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { UserCreateForm } from '@/components/users/user-create-form'

export const metadata = { title: 'Novo Usuário — Laundax' }

export default async function NewUserPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/')

  const { data: franchises } = await supabase
    .from('franchises').select('id, name').order('name')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Novo Usuário</h1>
        <p className="text-slate-400 mt-1">Cadastre um franqueado ou administrador</p>
      </div>
      <UserCreateForm franchises={franchises ?? []} />
    </div>
  )
}
```

- [ ] **Step 4: Criar lista de usuários**

`app/(dashboard)/users/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus } from 'lucide-react'

export const metadata = { title: 'Usuários — Laundax' }

export default async function UsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/')

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, role, franchises(name)')
    .order('full_name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Usuários</h1>
          <p className="text-slate-400 mt-1">{profiles?.length ?? 0} usuário(s)</p>
        </div>
        <Link href="/users/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Usuário
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-800">
            <tr>
              {['Nome', 'Papel', 'Franquia'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {(profiles ?? []).map((p: any) => (
              <tr key={p.id} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3 text-white font-medium">{p.full_name}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline"
                    className={p.role === 'admin_master'
                      ? 'border-purple-500/30 bg-purple-500/10 text-purple-400'
                      : 'border-slate-600 text-slate-400'}>
                    {p.role === 'admin_master' ? 'Admin Master' : 'Franqueado'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-slate-400 text-sm">
                  {(p as any).franchises?.name ?? (p.role === 'admin_master' ? 'Todas' : '—')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add app/\(dashboard\)/users/ components/users/
git commit -m "feat: user management by admin master (service role key)"
```

---

## Task 11: Seed Inicial + Teste End-to-End

- [ ] **Step 1: Criar usuário admin no Supabase Dashboard**

Acessar: Supabase Dashboard → **Authentication → Users → Add user**
- Email: `admin@laundax.com.br`
- Password: `Admin@12345` (ou outra senha forte)
- Email confirm: ON

- [ ] **Step 2: Promover a admin_master via SQL Editor**

```sql
UPDATE profiles
SET role = 'admin_master'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@laundax.com.br');
```

- [ ] **Step 3: Criar franquia e pacotes de seed**

```sql
INSERT INTO franchises (name) VALUES ('Franquia Centro'), ('Franquia Zona Sul');

INSERT INTO packages (name, description, price_cents) VALUES
  ('Lavagem Simples',   'Lavagem e secagem de peças do dia a dia', 2500),
  ('Lavagem Premium',   'Lavagem, secagem e passadoria',          4500),
  ('Edredom/Cobertor',  'Lavagem de itens grandes e volumosos',   6000);
```

- [ ] **Step 4: Fluxo completo de teste manual**

```
1. Iniciar servidor: npm run dev
2. http://localhost:3000/login → login com admin@laundax.com.br
3. /users/new → criar franqueado vinculado à "Franquia Centro"
4. Logout → login com o franqueado criado
5. /customers/new → cadastrar "Maria Silva", fone (11) 99999-0000, Rua das Flores, 123, SP, São Paulo
6. /rols/new:
   Step 1: Selecionar Maria Silva
   Step 2: Selecionar Lavagem Simples
   Step 3: Adicionar peças:
     - Camisa | Azul | Mancha no colarinho | Não centrifugar
     - Calça jeans | Preta | (sem defeito) | (sem obs)
     - Meia branca | Branca | (sem defeito) | (sem obs)
   Step 4: Revisar → Confirmar Rol
7. Verificar: /rols → rol aparece com status "Aberto"
8. Clicar no rol → verificar 3 peças listadas com todos os campos
```

- [ ] **Step 5: Rodar testes automatizados**

```bash
npm run test:run
```

Expected: PASS — 11 tests passed

- [ ] **Step 6: Build de verificação de tipos**

```bash
npm run build
```

Expected: Compiled successfully (sem erros de TypeScript)

- [ ] **Step 7: Commit final**

```bash
git add .
git commit -m "feat: complete Laundax v1 — rol launch flow, auth, customers, packages, users"
git tag v0.1.0
```

---

## Verification Plan

### Automated Tests

```bash
npm run test:run        # 11 testes unitários de schemas Zod
npm run build           # Verificação de tipos TypeScript
```

### Manual Verification

| Cenário | Resultado Esperado |
|---|---|
| Login com credenciais erradas | Mensagem de erro inline, sem crash |
| Franqueado acessa /packages | Redirecionado para / |
| Franqueado acessa /users | Redirecionado para / |
| Criar cliente sem preencher nome | Erro de validação na action |
| Wizard de rol sem peças → Confirmar | Botão desabilitado / mensagem de erro |
| Rol criado com sucesso | Redirecionado para /rols/[id] com todas as peças listadas |
| RLS: Franqueado B tenta acessar cliente da Franquia A | 404 (notFound) |
