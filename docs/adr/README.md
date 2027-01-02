# Registro de decisões (ADRs)

| Nº | Decisão | Status |
| --- | --- | --- |
| 0001 | [Registrar decisões em ADRs](0001-registrar-decisoes-em-adrs.md) | Aceita |
| 0002 | [PostgreSQL com isolamento por evento via RLS](0002-postgresql-com-isolamento-por-evento-via-rls.md) | Aceita |
| 0003 | [Supabase como banco gerenciado e provedor de autenticação](0003-supabase-como-banco-gerenciado-e-provedor-de-autenticac.md) | Substituída pela 0017 |
| 0004 | [Prisma como ORM, com migrações em SQL](0004-prisma-como-orm-com-migracoes-em-sql.md) | Substituída pela 0013 |
| 0005 | [Auditoria só de inserção com cadeia de hash](0005-auditoria-so-de-insercao-com-cadeia-de-hash.md) | Aceita |
| 0006 | [QR do ingresso assinado com Ed25519 e validado offline](0006-qr-do-ingresso-assinado-com-ed25519-e-validado-offline.md) | Aceita |
| 0007 | [Pagamento atrás de uma interface, com adaptador simulado no MVP](0007-pagamento-atras-de-uma-interface-com-adaptador-simulado.md) | Aceita |
| 0008 | [Assistente guiado por grafo de decisão, sem IA](0008-assistente-guiado-por-grafo-de-decisao-sem-ia.md) | Aceita |
| 0009 | [Navegação com a Agenda como tela inicial e 3 abas](0009-navegacao-com-a-agenda-como-tela-inicial-e-3-abas.md) | Substituída pela 0043 |
| 0010 | [Infraestrutura gratuita com monitor de disponibilidade](0010-infraestrutura-gratuita-com-monitor-de-disponibilidade.md) | Aceita |
| 0011 | [Design system com tema de 5 chaves e 3 temas fixos de acessibilidade](0011-design-system-com-tema-de-5-chaves-e-3-temas-fixos-de-a.md) | Aceita |
| 0012 | [Retenção de dados: 5 anos para fiscais, 30 dias para acessibilidade](0012-retencao-de-dados-5-anos-para-fiscais-30-dias-para-aces.md) | Aceita |
| 0013 | [SQL puro com o driver pg, atrás de repositórios](0013-sql-puro-com-pg-e-repositorios.md) | Aceita |
| 0014 | [API em Node nativo: node:http, node:test e type stripping](0014-api-em-node-nativo.md) | Aceita |
| 0015 | [Commits direto na master, protegidos por um portão de qualidade local e no CI](0015-fluxo-git-e-portao-de-qualidade.md) | Aceita |
| 0016 | [Testes contra PostgreSQL real e RLS sem FORCE](0016-banco-real-nos-testes-e-rls-sem-force.md) | Aceita |
| 0017 | [Autenticação própria: código por e-mail e sessão opaca](0017-autenticacao-propria-com-codigo-e-sessao-opaca.md) | Aceita |
| 0018 | [Cache offline e fila de favoritos próprios, atrás de portas](0018-cache-offline-e-fila-de-favoritos-proprios.md) | Aceita |
| 0019 | [Navegação com Expo Router](0019-expo-router.md) | Aceita |
| 0020 | [Acessibilidade verificada na escrita, nos testes e no aparelho](0020-acessibilidade-verificada-na-escrita-e-nos-testes.md) | Aceita |
| 0021 | [Inscrição idempotente, vagas reservadas no banco e cartão só de passagem](0021-inscricao-idempotente-e-vagas-no-banco.md) | Aceita |
| 0022 | [QR assinado e credenciamento offline: formato, chaves e fila](0022-qr-assinado-e-credenciamento-offline.md) | Aceita |
| 0023 | [Assistente publicado por versão, validado na API e avaliado sem dados pessoais](0023-assistente-versionado-e-avaliacao-anonima.md) | Aceita |
| 0024 | [Qualidade verificável: auditor de acessibilidade, Sentry sem SDK e build pelo EAS](0024-qualidade-verificavel-auditor-sentry-e-eas.md) | Aceita |
| 0025 | [Organização acima do evento, vários papéis por pessoa e convite](0025-organizacao-acima-do-evento-e-varios-papeis.md) | Aceita |
| 0026 | [Credencial por categoria e regras de zona fora do QR](0026-credencial-e-regras-de-zona-fora-do-qr.md) | Aceita |
| 0027 | [Meia-entrada declarada, sem guardar documento, e avisos por categoria](0027-meia-entrada-declarada-e-avisos-por-categoria.md) | Aceita |
| 0028 | [Feira com estande reservado no banco, nível derivado e contrato que libera](0028-feira-nivel-derivado-e-contrato-que-libera.md) | Aceita |
| 0029 | [API do organizador: cadastros declarativos e o banco como autoridade](0029-api-do-organizador-cadastros-declarativos.md) | Aceita |
| 0030 | [QR da credencial sem ingresso: mesmo formato, campo `c`](0030-qr-da-credencial-sem-ingresso.md) | Aceita |
| 0031 | [Xilos no app como máscara PNG colorida pelo tema](0031-xilos-no-app-como-mascara-png.md) | Substituída em parte pela 0060 |
| 0032 | [Testes de ponta a ponta no app nativo com Detox](0032-e2e-nativo-com-detox.md) | Aceita |
| 0033 | [Limite de requisições por IP, em memória](0033-limite-de-requisicoes-por-ip.md) | Aceita |
| 0034 | [Estrutura do CI e cache do build nativo por impressão digital](0034-estrutura-do-ci-e-cache-do-nativo.md) | Aceita |
| 0035 | [Release Android white-label: Fastlane orquestrando o EAS local, um keystore por marca](0035-release-android-white-label-com-fastlane-e-eas-local.md) | Proposta |
| 0036 | [Banco de produção no Neon, API no Render por Blueprint](0036-banco-de-producao-no-neon.md) | Aceita |
| 0037 | [E-mail pela API da Brevo, sem domínio próprio](0037-email-pela-brevo-sem-dominio.md) | Aceita |
| 0038 | [TypeScript 7 no typecheck, TypeScript 6 como API para as ferramentas](0038-typescript-7-no-typecheck-e-6-como-api.md) | Aceita |
| 0039 | [Kit de interface em pacote próprio, com a cartela gerada por uma chave fechada](0039-kit-de-interface-em-pacote-proprio-com-cartela-gerada.md) | Aceita |
| 0040 | [Registros de acesso do Marco Civil por 6 meses](0040-registros-de-acesso-do-marco-civil.md) | Aceita |
| 0041 | [Uma responsabilidade por arquivo e fronteiras verificadas no app](0041-responsabilidade-por-arquivo-e-fronteiras-no-app.md) | Aceita |
| 0042 | [Vitrine de eventos com categoria, termos-chave e busca](0042-vitrine-com-categoria-termos-e-busca.md) | Aceita |
| 0043 | [Quatro abas com Explorar e Perfil, e boas-vindas antes do acesso](0043-quatro-abas-com-explorar-e-perfil.md) | Aceita |
| 0044 | [Layout adaptativo pela largura da janela, para dobráveis](0044-layout-adaptativo-por-largura-para-dobraveis.md) | Aceita |
| 0045 | [Capa do evento e lista ao lado do evento no dobrável aberto](0045-capa-do-evento-e-lista-ao-lado-no-dobravel.md) | Aceita |
| 0046 | [Trilho lateral na janela expandida e capa em "Montar meu evento"](0046-trilho-lateral-e-capa-no-montar-meu-evento.md) | Trilho substituído pela 0049 |
| 0047 | [Compartilhar o evento, puxar para atualizar e agenda ao lado no dobrável](0047-compartilhar-evento-puxar-para-atualizar-e-agenda-ao-lado.md) | Aceita |
| 0048 | [Explorar sem internet, credenciais em colunas e tela da foto da capa](0048-explorar-sem-internet-credenciais-em-colunas-e-tela-da-capa.md) | Aceita |
| 0049 | [Tailwind com NativeWind, rodapé flutuante e toque que encolhe](0049-tailwind-com-nativewind-e-rodape-flutuante.md) | Aceita |
| 0050 | [Listas pensadas para quem tem vários eventos](0050-listas-com-varios-eventos.md) | Aceita |
| 0051 | [Agenda no desenho do design, uma peça por arquivo e Tailwind nos testes](0051-agenda-do-design-e-pecas-em-arquivos-proprios.md) | Aceita |
| 0052 | [Sessão, ingresso e portão da equipe no desenho do design](0052-sessao-ingresso-e-portao-no-desenho-do-design.md) | Aceita |
| 0053 | [Nomes por extenso no app e no kit](0053-nomes-por-extenso.md) | Aceita |
| 0054 | [Arquivos de até 50 linhas de código no app e no kit](0054-arquivos-de-ate-50-linhas.md) | Aceita |
| 0055 | [API com nomes por extenso e arquivos de até 50 linhas](0055-api-com-nomes-por-extenso-e-arquivos-de-ate-50-linhas.md) | Aceita |
| 0056 | [Picote: marca, artes do ingresso e o ciclo do evento](0056-picote-marca-artes-e-ciclo-do-evento.md) | Aceita |
| 0057 | [Banco de teste separado, cheio de exemplos](0057-banco-de-teste-separado-com-exemplos.md) | Aceita |
| 0058 | [As telas seguem o quadro aprovado](0058-telas-pelo-quadro-aprovado.md) | Aceita |
| 0059 | [Limite de requisições por pessoa, com teto por rede](0059-limite-por-pessoa-e-teto-por-rede.md) | Aceita |
| 0060 | [Montar o evento peça por peça, com os movimentos do protótipo](0060-montar-o-evento-peca-por-peca.md) | Aceita |
| 0061 | [Chamar a equipe no dia do evento](0061-chamar-a-equipe-no-dia.md) | Aceita |
