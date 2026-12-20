# 0043. Quatro abas com Explorar e Perfil, e boas-vindas antes do acesso

- Status: Aceita
- Data: 2026-12-20
- Substitui: [ADR 0009](0009-navegacao-com-a-agenda-como-tela-inicial-e-3-abas.md)

## Contexto

O ADR 0009 deixou 3 abas (Agenda, Ingresso, Ajuda) e mandou Explorar para dentro da Agenda, como fase 2. No teste do Caio, o app pareceu "seco": quem chega não tem onde explorar eventos, não há perfil nem convite para organizar, e a abertura só listava permissões. O design aprovado (canvas "Acessa UI", quadros A2, B+, D+ e G1) já mostra Explorar, boas-vindas em passos, Perfil com ajustes e "Montar meu evento".

## Decisão

- **4 abas:** Agenda (continua a tela inicial), Explorar, Ingresso e Perfil. Cada aba tem ícone de traço fino e o nome escrito.
- **Explorar** é a mesma vitrine de `/eventos`, que continua aberta sem login. Ela tem busca, categorias, filtros de acessibilidade, destaque e "Para você" ([ADR 0042](0042-vitrine-com-categoria-termos-e-busca.md)).
- **Perfil** substitui a Ajuda e reúne nome e e-mail, "Montar meu evento", assistente e atalhos, preferências (contraste e vibração), "Rever as boas-vindas", seus dados e sair.
- **Boas-vindas** aparecem uma vez por aparelho, antes do acesso, em 4 passos que podem ser pulados: como ver, movimento e vibração, o que te interessa, e o que o app pede. Nenhuma permissão do aparelho é pedida nelas.
- **Interesses** ficam só no cofre do aparelho e nunca vão para a API. A vitrine usa os interesses para ordenar, nunca para esconder eventos.
- **Vibração** vira preferência do kit (`vibracaoLigada`), guardada como o contraste. Desligada, o kit não chama o adaptador. O aviso visível continua igual.
- **"Montar meu evento"** cria a organização (se for nova) e o evento em rascunho pelas rotas do organizador que já existem. Quem não entrou passa pelo acesso e volta direto para o fluxo.

## Consequências

**Ganhamos**
- Quem chega encontra eventos, deixa o app do seu jeito e vê como organizar, sem precisar procurar.
- Ajuda e conta ficam num lugar com nome claro ("Perfil").

**Pagamos**
- Uma aba a mais deixa cada alvo um pouco menor. Ainda passa dos 48 pt nos aparelhos de 320 pt de largura.
- O E2E e os textos que diziam "Ajuda" mudaram para "Perfil".
