# Laundax — Mapa de Funcionalidades

> Atualizado em 2026-06-10. Este documento descreve o que o sistema faz hoje, por papel de usuário.

## Papéis

| Papel | Descrição |
|-------|-----------|
| `admin_master` | Dono da rede. Gerencia franquias, pacotes e usuários. Vê dados de todas as franquias. |
| `franchisee` | Operador de uma franquia. Gerencia clientes e rols da própria franquia. |

O papel vive em `profiles.role` (enum `user_role`). O escopo de dados é garantido por RLS no Postgres (ver [ARCHITECTURE.md](ARCHITECTURE.md#segurança)).

## Funcionalidades por área

### Autenticação
- Login com e-mail/senha via Supabase Auth ([LoginForm](../app/(auth)/login/LoginForm.tsx)).
- Proxy/middleware protege todas as rotas: não autenticado → `/login`; autenticado em `/login` → `/dashboard`.
- Perfil é criado automaticamente no signup pelo trigger `handle_new_user`.
- **Não há** signup público, recuperação de senha nem confirmação por e-mail (usuários são criados pelo admin).

### Dashboard (`/dashboard`)
- Saudação personalizada por papel.
- Métricas: rols em aberto, rols entregues, receita de rols pagos (soma do preço do pacote).
- Atalhos: franqueado → Lançar Rol / Novo Cliente; admin → Pacotes / Usuários.

### Clientes (`/dashboard/customers`) — franqueado (admin também acessa)
- Listagem com telefone/e-mail e ações ver/editar/excluir (confirmação inline).
- Cadastro e edição (nome, telefone, e-mail; admin escolhe franquia).
- Detalhe com seção de endereços: criar e excluir endereços (label, CEP, rua, número, complemento, bairro, cidade, UF).
- Exclusão bloqueada pelo banco se o cliente tiver rols (FK sem cascade — intencional).

### Rols (`/dashboard/rols`) — fluxo central do franqueado
- Listagem em tabela: cliente, pacote, data, status (`open` → `checked_out` → `delivered`).
- **Wizard de lançamento** (`/dashboard/rols/new`) em 4 passos:
  1. **Cliente** — busca por nome, seleção de endereço de coleta (se houver mais de um). Suporta pré-seleção via `?customer_id=`.
  2. **Pacote** — só pacotes ativos (RLS limita franqueado a `active = true`).
  3. **Peças** — adiciona itens (descrição obrigatória, cor, defeito, observação) + observações gerais.
  4. **Checkout** — revisão e confirmação. Admin escolhe a franquia destino; franqueado herda a franquia do cliente.
- Detalhe do rol: cliente, pacote, peças numeradas, observações, badge de status e de pagamento.
- **Entrega/recebimento**: dialog escolhe forma de pagamento (PIX, crédito, débito, dinheiro, outro) → status `delivered`, `payment_status: paid`, `paid_at`.
- **Impressão de recibo** (`/print/rols/[id]`): recibo em fonte mono com auto-print.

### Pacotes (`/dashboard/packages`) — só admin
- CRUD completo: nome, descrição, preço (input em reais, persistido em `price_cents`), flag ativo.
- Franqueados só enxergam pacotes ativos (policy `packages: read active`).
- Exclusão bloqueada pelo banco se houver rols vinculados.

### Franquias (`/dashboard/franchises`) — só admin
- Listagem e criação (apenas nome).
- Actions de editar/excluir existem no servidor, **mas não há UI** (gap conhecido — ver IMPROVEMENTS.md).

### Usuários (`/dashboard/users`) — só admin
- Listagem (nome, papel, franquia).
- Criação via service role: e-mail, nome, senha inicial (min 8), papel, franquia.
- **Não há** edição, desativação ou exclusão de usuários (gap conhecido).

### Perfil (`/dashboard/profile`)
- Edição do nome e troca de senha do próprio usuário.

## Modelo de dados (resumo)

```
franchises 1───N profiles (operadores)
franchises 1───N customers 1───N addresses
franchises 1───N rols N───1 customers
                  rols N───1 packages
                  rols 1───N rol_items
```

- `rols.status`: `open` → `checked_out` → `delivered`
- `rols.payment_status`: `pending` → `paid` (+ `payment_method`, `paid_at`)
- Preço do rol vem do pacote **por referência** (não há snapshot de preço — ver IMPROVEMENTS.md #7).
