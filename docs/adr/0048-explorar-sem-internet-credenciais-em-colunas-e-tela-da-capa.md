# 0048. Explorar sem internet, credenciais em colunas e tela da foto da capa

- Status: Aceita
- Data: 2026-12-20
- Complementa: [ADR 0045](0045-capa-do-evento-e-lista-ao-lado-no-dobravel.md) (a capa) e [ADR 0047](0047-compartilhar-evento-puxar-para-atualizar-e-agenda-ao-lado.md) (lista e detalhe no dobrável)

## Contexto

Três buracos sobraram das fases anteriores. O Explorar era a única lista do app que ficava em branco sem internet, logo a primeira tela de quem abre o app no ônibus ou num ginásio sem sinal. Em "Minhas credenciais", o dobrável aberto mostrava um QR por vez numa coluna estreita no meio de uma tela larga. E a foto da capa só podia ser posta na criação do evento: depois, só pela API.

## Decisão

- **Cópia da vitrine no aparelho.** Toda vez que o Explorar baixa a lista sem filtro, guarda uma cópia no cofre (`vitrine-eventos`) com a hora. Sem rede, mostra a cópia com o aviso "Sem internet: mostrando a lista salva hoje às 08:12" e aplica os filtros nela (categoria, acessibilidade e busca sem acento por nome, local e assunto). Erro que não é falta de rede segue como erro: a cópia não esconde servidor quebrado.
- **Credenciais em duas colunas** nas faixas média e expandida. O QR é medido pela coluna e nunca passa de 300 pt.
- **Tela "Foto da capa"** (`/capa/<slug>`), aberta em "Minhas áreas" pelo botão "Foto da capa: <evento>", que só aparece para quem administra o evento (admin do evento ou dono e admin da organização, como na política `evento_alterar`). Usa os mesmos campos e a mesma conferência de "Montar meu evento", agora numa peça só (`CamposDaCapa`). "Tirar a foto" grava as duas colunas como nulas. `GET /organizador/eventos/:slug` passa a devolver `capaUrl` e `capaDescricao`.

## Consequências

**Ganhamos**
- O Explorar abre sempre, com a hora da cópia dita.
- No dobrável aberto, duas credenciais cabem lado a lado, e o QR continua grande o bastante para a leitura.
- Quem organiza troca a foto pelo celular depois do evento criado.

**Pagamos**
- A página de um evento aberta a partir da cópia ainda precisa de internet. Guardar cada página custaria espaço para eventos que a pessoa talvez nem abra.
- A cópia pode mostrar um evento que saiu do ar. O aviso diz a hora da cópia e que a inscrição pede conexão.
