# Laundax — Arquitetura e Convenções

> Padrão a seguir em todo código novo. Quando código existente divergir, migre na primeira oportunidade (Boy Scout Rule).

## Stack

- **Next.js 16** (App Router, Server Components, Server Actions, Turbopack)
- **React 19** + TypeScript estrito (sem `any`)
- **Tailwind CSS v4** + shadcn/ui (Base UI primitives) + lucide-react
- **Supabase** (Postgres + Auth + RLS) via `@supabase/ssr`
- **Zod v4** para validação, **react-hook-form** para formulários client-side
- **Vitest** para testes

## Organização de pastas

```
app/
  (auth)/login/          # rotas públicas de autenticação
  dashboard/<feature>/   # rota + page.tsx (Server Component)
  actions/<feature>.ts   # TODAS as server actions, uma por domínio
  print/                 # rotas de impressão (sem chrome do dashboard)
components/
  layout/                # shell: Sidebar, BottomNav, MobileHeader, Brand, nav-items
  <feature>/             # componentes client de cada domínio (rols/, profile/, users/)
  ui/                    # primitivos shadcn — não colocar lógica de negócio aqui
lib/
  supabase/              # clients (server, client, admin), middleware, cached-user
  validations/           # schemas zod + testes
docs/                    # esta documentação
supabase/migrations/     # SQL versionado
```

### Regras de organização

1. **Server actions ficam em `app/actions/<feature>.ts`** — não criar `actions.ts` dentro de pastas de rota. Hoje existem `app/dashboard/rols/new/actions.ts`, `app/dashboard/rols/[id]/actions.ts`, `app/dashboard/users/new/actions.ts` e `app/dashboard/profile/actions.ts`; consolidar em `app/actions/rols.ts`, `app/actions/users.ts`, `app/actions/profile.ts` quando tocar nesses arquivos.
2. **Componentes client de feature ficam em `components/<feature>/`** com nome **kebab-case** (`customer-list.tsx`). Hoje há componentes em `app/dashboard/customers/*.tsx` (PascalCase) — migrar gradualmente.
3. **`components/ui/` é só apresentação.** Sem fetch, sem actions, sem regra de negócio.
4. Página = Server Component que: autentica, busca dados, delega para componentes. Interatividade = client component recebendo dados por props.

## Fluxo de dados

```
page.tsx (RSC) ──fetch──▶ Supabase (RLS aplica escopo)
    │ props
    ▼
client component ──invoke──▶ server action ──▶ zod parse ──▶ checagem de papel ──▶ Supabase
    ▲                                                                                │
    └──────────────── revalidatePath / redirect ◀────────────────────────────────────┘
```

### Padrão de server action

```ts
'use server'

export async function createThing(formData: FormData) {
  // 1. Parse e validação com zod ANTES de tocar no banco
  const parsed = thingSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  // 2. Autenticação + papel (defesa em profundidade; RLS é a última linha)
  // 3. Mutação
  // 4. revalidatePath + redirect (sucesso) ou { error } (falha)
}
```

- Retorno padronizado: `{ error: string }` em falha; `redirect()` ou `{ success: true }` em sucesso.
- Mensagens de erro **em português e acionáveis** — nunca vazar `error.message` cru do Postgres para a UI (erros de FK em inglês confundem o operador).
- Zod v4: usar `error.issues`, não `error.errors`.

## Segurança

### Camadas (nesta ordem)

1. **Middleware** (`lib/supabase/middleware.ts`): bloqueia não autenticados fora de `/login`.
2. **Página/Action**: confere papel quando a rota é restrita (`admin_master`).
3. **RLS no Postgres**: fonte da verdade do escopo por franquia. Toda tabela tem policy; franqueado só enxerga registros da própria franquia via `profiles.franchise_id`.

### Regras

- **Toda tabela nova precisa de policies completas: SELECT, INSERT, UPDATE e DELETE** (ou `FOR ALL`). Policy ausente = operação falha **silenciosamente** (0 linhas afetadas, sem erro) — foi a causa do bug do perfil.
- Service role key **apenas** via `lib/supabase/admin.ts`, **apenas** em server actions que já validaram `admin_master`. Não instanciar `createClient(url, SERVICE_ROLE_KEY)` inline.
- `cached-user.ts` (`getProfile`) é o único ponto de leitura do usuário corrente em RSC — usa `React.cache` para deduplicar.
- Migrações: nunca usar `drop ... cascade` em tipos/tabelas com dados; escrever migrações idempotentes para frente, não destrutivas.

## UI e usabilidade (resumo do design system)

Direção: **Minimal/Swiss premium, mobile-first**. Paleta indigo em tokens oklch (`globals.css`).

- **Navegação**: fonte única em `components/layout/nav-items.ts`. Desktop (`lg+`) = Sidebar; mobile = MobileHeader + BottomNav (máx. 5 itens, com safe-area).
- **Toque**: alvos ≥44px no mobile (`h-11 sm:h-9` em inputs/botões já é o default dos primitivos — não sobrescrever para menor).
- **Ícones**: lucide-react. Não usar emoji como ícone. Migrar heroicons remanescentes ao tocar no arquivo.
- **Raio**: tokens (`rounded-lg`/`rounded-xl`). Nunca `rounded-none` (resquício do tema antigo).
- **Formulários**: label visível em todo campo; erro abaixo do campo com `role="alert"`; botão com estado de loading; `autocomplete` correto (`new-password`, `email`...).
- **Tabelas**: em telas <768px, tabelas viram cards ou recebem wrapper `overflow-x-auto`. Nunca deixar overflow horizontal na página.
- **Estados vazios**: mensagem + ação ("Nenhum cliente. → Cadastrar cliente").
- **Confirmação destrutiva**: sempre (inline ou dialog) + mensagem de erro amigável quando o banco bloquear (FK).
- **Estilo nos componentes**: confiar no estilo base dos primitivos `ui/`. Não repetir strings gigantes de classes (`bg-white border-slate-300 focus:...`) em cada uso — se um padrão se repete, ele pertence ao primitivo.

## Tipagem

- `types/database.types.ts` é gerado do Supabase (`supabase gen types`). Tipar queries com ele em vez de `any`.
- Proibido `as any` / `(obj as any).prop` para acessar joins — declarar o shape esperado do `select`.

## Testes

- Validações zod têm testes em `lib/validations/__tests__/`.
- Toda correção de bug entra com teste de regressão.
- Nomes de teste descrevem comportamento: `"retorna erro quando franquia não é informada"`.
