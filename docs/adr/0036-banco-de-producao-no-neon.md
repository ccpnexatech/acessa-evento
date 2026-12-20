# 0036. Banco de produção no Neon, API no Render por Blueprint

- Status: Aceita
- Data: 2026-12-20
- Substitui em parte: [0010](0010-infraestrutura-gratuita-com-monitor-de-disponibilidade.md) (só a escolha do banco)

## Contexto

A ADR 0010 pôs banco e Auth no Supabase. O Auth nunca foi usado: a API tem login próprio por código no e-mail e só precisa de um PostgreSQL com RLS. O plano gratuito do Supabase pausa o projeto depois de 7 dias sem uso, e reativar é manual no painel. Para um case aberto a recrutadores, banco pausado é API fora do ar.

## Decisão

- **Banco no Neon**, plano gratuito, região AWS us-east-1. Ele adormece sem uso e acorda na primeira conexão, sem pausa manual. Já era a ferramenta que o autor usa em outro projeto.
- **Conexão direta, não a pooled**, para não depender do modo transação do PgBouncer nas variáveis de sessão do RLS.
- **Dois usuários, como em desenvolvimento**: o dono do esquema (`DATABASE_URL_MIGRACAO`), usado só no build, e `acessa_api`, membro de `app_api`, sem `BYPASSRLS` (`DATABASE_URL`).
- **API no Render por Blueprint** (`render.yaml`), região virginia, perto do banco. Migrações e sementes rodam no build, porque o plano gratuito não tem pre-deploy; as duas são idempotentes. `buildFilter` só redeploya quando a API muda.
- **Segredos gerados na máquina do autor** (`scripts/segredos-producao.ts`) e colados no painel; nenhum vai para o repositório.

## Consequências

**Ganhamos**
- Banco que nunca precisa ser reativado à mão.
- Infra como código: o serviço inteiro está descrito no repositório.

**Pagamos**
- Primeira requisição depois de um tempo parado acorda o Render (cerca de 30 s) e o Neon (menos de 1 s).
- Migração no build: um build que falha na migração não derruba a versão no ar, mas também não sobe a nova.
- O Resend só envia para qualquer endereço com domínio verificado; sem domínio, o login funciona só para o e-mail da conta do Resend.
