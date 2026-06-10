# Laundax — Backlog de Correções e Melhorias

> Resultado da revisão funcional de 2026-06-10. Ordenado por prioridade.
> Marque os itens conforme forem resolvidos e adicione o commit/PR ao lado.

## 🔴 Críticos — funcionalidade quebrada

> ✅ **Itens 1–3 corrigidos em 2026-06-10** (migração `20260610150000_fix_profile_policies_and_user_role`, `app/dashboard/profile/actions.ts`, `components/print/print-button.tsx`). Verificados ponta a ponta no banco dev e no preview. Mantidos abaixo como registro.

### 1. ✅ Edição de perfil falha silenciosamente (sem policy de UPDATE em `profiles`)
- **Onde**: `supabase/migrations/20260609125635_initial_schema.sql` + `app/dashboard/profile/actions.ts`
- **Problema**: `profiles` só tem policies de SELECT. O `updateProfile` roda o UPDATE com o client do usuário, RLS bloqueia, **0 linhas são afetadas sem erro** e a UI mostra "Nome atualizado com sucesso!".
- **Correção**: nova migração com `create policy "profiles: self update" on profiles for update using (auth.uid() = id) with check (auth.uid() = id);` — e impedir mudança de `role`/`franchise_id` pelo próprio usuário (coluna a coluna via trigger ou policy restritiva). Na action, conferir `data`/`count` retornado e falhar quando 0 linhas.

### 2. ✅ Criar usuário "Admin Master" não funciona (papel é ignorado)
- **Onde**: trigger `handle_new_user` (migração inicial) + `app/dashboard/users/new/actions.ts`
- **Problema**: o form envia `role` em `user_metadata`, mas o trigger insere sempre `'franchisee'` fixo. A action só atualiza `franchise_id`. Resultado: todo usuário criado é franqueado, mesmo selecionando Admin Master.
- **Correção**: trigger deve ler `new.raw_user_meta_data->>'role'` com fallback para `franchisee`; ou a action atualizar `profiles.role` via admin client logo após criar. Adicionar teste manual no fluxo.

### 3. ✅ Página de impressão de recibo quebra em runtime
- **Onde**: `app/print/rols/[id]/page.tsx`
- **Problema**: é um Server Component com `onClick={() => window.print()}` no botão — Next/React lançam "Event handlers cannot be passed to Client Component props" ao renderizar. A rota inteira retorna erro 500.
- **Correção**: extrair o botão (e o auto-print) para um client component pequeno (`'use client'`), ex. `components/print/print-button.tsx`. Trocar o `<script dangerouslySetInnerHTML>` por `useEffect` no mesmo componente, respeitando `prefers-reduced-motion`/escolha do usuário.

## 🟠 Altos — funcionalidade incompleta ou UX com risco real

> ✅ **Itens 4–11 corrigidos em 2026-06-10.** Migração `20260610160000_add_price_snapshot_to_rols` aplicada no dev; fluxos verificados no preview (entrega com PIX, franquias com editar/excluir e guard de usuários vinculados, rols em cards no mobile).

### 4. ✅ Gestão de franquias sem editar/excluir (actions órfãs)
- **Onde**: `app/dashboard/franchises/page.tsx` + `app/actions/franchises.ts`
- `updateFranchise` e `deleteFranchise` existem no servidor mas não há botão na UI. A página exibe o UUID cru da franquia (sem valor para o usuário). Adicionar ações de editar/excluir (com confirmação e tratamento de FK) e remover o UUID da listagem.

### 5. ✅ Exclusões bloqueadas por FK mostram erro cru do Postgres
- **Onde**: `deleteCustomer`, `deletePackage` (e futuro `deleteFranchise`)
- Cliente/pacote com rols vinculados não pode ser excluído (FK intencional), mas o usuário vê `update or delete on table ... violates foreign key constraint` em inglês.
- **Correção**: detectar código `23503` e responder "Este cliente possui rols registrados e não pode ser excluído." Para pacotes, oferecer **desativar** em vez de excluir.

### 6. ✅ Wizard perde as observações ao voltar do checkout
- **Onde**: `components/rols/step-items.tsx`
- `notes` inicia sempre como `''` em vez de receber o valor do estado do wizard. Voltar do passo 4 → 3 apaga o que foi digitado. Passar `notes` como prop igual a `items`.

### 7. ✅ Preço do rol não é congelado na criação
- **Onde**: modelo `rols` (migração) + `createRol` + dashboard/receita
- A receita e o recibo derivam de `packages.price_cents` **atual**. Se o admin reajustar o preço do pacote, todo o histórico (receita, recibos já entregues) muda retroativamente.
- **Correção**: adicionar `rols.price_cents` snapshot no momento da criação e usar esse valor em receita/detalhe/recibo.

### 8. ✅ Tabelas estouram a tela no mobile
- **Onde**: `app/dashboard/rols/page.tsx`, `app/dashboard/users/page.tsx`
- Tabelas de 4–5 colunas com `px-6` em viewport 375px geram scroll horizontal da página. Converter para cards no mobile (como `CustomerList`) ou envolver em `overflow-x-auto` com `min-w`.

### 9. ✅ `completeRol` sem validação nem guarda de estado
- **Onde**: `app/dashboard/rols/[id]/actions.ts`
- `paymentMethod` não passa por zod (`paymentSchema` existe e não é usado); não há guarda contra completar um rol já `delivered`. Validar com `paymentSchema` e recusar transição inválida de status.

### 10. ✅ Forma de pagamento exibida crua para o usuário
- **Onde**: `app/dashboard/rols/[id]/page.tsx` (badge "Pago (credit_card)") e `app/print/rols/[id]/page.tsx`
- Criar mapa de labels PT (`pix → PIX`, `credit_card → Cartão de Crédito`...) em `lib/` e reutilizar nas duas telas e no dialog.

### 11. ✅ Política de senha inconsistente (6 vs 8)
- **Onde**: `lib/validations/auth.ts` (6), `app/dashboard/profile/actions.ts` (6), `app/dashboard/users/new/actions.ts` (8)
- Padronizar mínimo 8 em um único schema compartilhado (`lib/validations/auth.ts`) e usar em todos os pontos. Adicionar `autocomplete="new-password"` nos campos de senha do perfil.

## 🟡 Médios — qualidade, consistência e usabilidade

### 12. ✅ Franqueado sem franquia vê telas vazias sem explicação
- `getCustomers` só filtra quando `franchiseId` existe; RLS devolve vazio para franqueado sem franquia. Mostrar aviso claro ("Sua conta ainda não está vinculada a uma franquia — fale com o administrador") no dashboard/listas.

### 13. ✅ Sem paginação/limite nas listagens
- `rols`, `customers`, `users` carregam tudo. Adicionar paginação (range) ou limite + busca server-side antes da base crescer.

### 14. ✅ Inconsistência visual pós-redesign
- Cards do dashboard (`app/dashboard/page.tsx`), página de franquias e `FranchiseForm` ainda sem `rounded-*` e usando input cru em vez de `ui/Input`. Alinhar ao design system (ver ARCHITECTURE.md).

### 15. ✅ Duplicação do admin client
- `app/dashboard/users/new/actions.ts` instancia `createClient(url, SERVICE_ROLE_KEY)` inline; `lib/supabase/admin.ts` já existe para isso. Usar o helper. Se o update de `franchise_id` falhar após criar o usuário, hoje fica inconsistente silenciosamente — tratar o erro.

### 16. ✅ Tipagem fraca nos pontos quentes
- `(rol as any)`, `rol: any`, `franchises?: any[]`, `addresses: any[]` em rols/wizard/listas. `types/database.types.ts` existe — tipar os selects (helpers de tipo por query) e remover `any` (regra do projeto).

### 17. ✅ Helper de autenticação/papel duplicado
- `getFranchiseId()` (customers), `getAdminClient()` (packages) e checks manuais repetidos em cada action. Extrair `lib/auth.ts` com `requireUser()`, `requireAdmin()`, `requireFranchise()` e reutilizar.

### 18. ✅ Navegação pós-ação inconsistente
- `UserCreateForm` usa `window.history.back()` (pode voltar para o próprio form); `users/page.tsx` redireciona não-admin para `/` enquanto franquias redireciona para `/dashboard`. Padronizar: redirect de sucesso para a listagem; acesso negado → `/dashboard`.

### 19. Migração de pagamentos destrutiva
- `drop type if exists payment_method cascade` removeria as colunas se reaplicada. Padrão: migrações só para frente, sem `drop ... cascade` (ver ARCHITECTURE.md).

### 20. ✅ Estados vazios sem ação
- Lista de clientes, passo 1 do wizard (sem clientes) e lista de rols mostram só texto. Adicionar CTA ("Cadastrar cliente", "Lançar primeiro rol").

### 21. ✅ Alvos de toque pequenos nas ações das listas
- Ícones de ver/editar/excluir com `p-1.5` (~32px) em `CustomerList`/`PackageList`. Mínimo 44px no mobile (`p-2.5` + `min-h-11 min-w-11`).

### 22. ✅ Detalhe do cliente não conecta com rols
- O wizard já aceita `?customer_id=`, mas o detalhe do cliente não tem botão "Lançar Rol" nem histórico de rols do cliente. Adicionar ambos (histórico = query simples por `customer_id`).

## 🟢 Baixos / dívida técnica

- **23.** Testes cobrem só validações; adicionar testes de actions (mock do Supabase) começando pelos fluxos críticos (createRol, completeRol, createUser).
- **24.** Ícones heroicons vs lucide misturados — migrar para lucide ao tocar em cada arquivo.
- **25.** Componentes de feature dentro de `app/dashboard/**` (CustomerList, PackageForm...) — mover para `components/<feature>/` em kebab-case ao tocar.
- **26.** Server actions espalhadas em 4 lugares — consolidar em `app/actions/` (ver ARCHITECTURE.md).
- **27.** Strings de classes repetidas nos inputs (`bg-white border-slate-300 ...` em ~20 lugares) — o estilo pertence ao primitivo `ui/Input`; limpar sobrescritas redundantes.
- **28.** `scripts/seed.ts` não cria usuário de teste — adicionar usuário admin + franqueado seedados para dev local.
- **29.** Warning de build: múltiplos lockfiles (`/Users/.../projects/package-lock.json`) — **atenção**: `turbopack.root` com `__dirname` quebrou o dev server (fetch do middleware falhava no edge sandbox); a solução segura é remover o lockfile órfão em `~/projects/`. Convenção `middleware` → `proxy` (deprecation do Next 16) ainda pendente.

## Adendos (pedidos pós-revisão)

### 30. ✅ Vínculo cliente ↔ microfranquia visível e gerenciável (2026-06-10)
- A edição de cliente não exibia a microfranquia (página não passava `isAdmin`/`franchises`) e `updateCustomer` ignorava `franchise_id` — admin não conseguia ver nem mover clientes entre franquias.
- **Feito**: select "Microfranquia" obrigatório para admin na criação e edição (troca persistida, restrita a admin na action), badge da franquia na listagem e no detalhe do cliente. O banco já garantia o vínculo (`franchise_id not null`); agora a UI também.

## Verificação ao concluir cada item

1. `npm run build` e `npm test` verdes.
2. Fluxo manual no preview em 375px e 1280px.
3. Item crítico → teste de regressão obrigatório.
