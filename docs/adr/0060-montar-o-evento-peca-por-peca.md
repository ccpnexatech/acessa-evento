# ADR 0060: Montar o evento peça por peça, com os movimentos do protótipo

- Situação: Aceita
- Data: 2027-01-02
- Muda: o item do [ADR 0058](0058-telas-pelo-quadro-aprovado.md) que tirava da tela o que o servidor não fazia, e a área "Conduzir" do [ADR 0056](0056-picote-e-o-evento-como-ingresso.md)

## Contexto

As telas de quem organiza tinham sido adaptadas das antigas. Expositores, lotes, cupom, trabalhos, perguntas, equipe, espera e opinião caíam numa lista genérica; a programação era uma lista seca; "Como funciona" era um texto. O dono do produto pediu para não aproveitar nada do antigo e seguir o quadro, incluindo os movimentos.

## Decisão

1. **O evento nasce só com o nome e o tipo.** Ele é um rascunho de verdade, sem dia e sem lugar (`sem_dia`, `sem_lugar`), e o banco não deixa abrir enquanto faltar um dos dois. Quando o primeiro dia muda, a programação vai junto.
2. **Cada peça do quadro existe no servidor.** O evento guarda quais peças usa (`pecas`) e só os ajustes que mudaram em relação ao que já vem pronto (`ajustes`, como `cupom.1=sim`). Patrocinadores, percursos e kit continuam nas tabelas próprias, a equipe usa convites reais, e o resto fica em `item_da_peca`.
3. **Uma feature nova, `montagem`.** Um provedor busca o evento uma vez e serve todas as telas de dentro; a tela muda na hora e volta atrás se a API recusar. `organizar` e a `conducao` antiga foram apagadas; `conducao` agora é só o que se cuida depois de aberto.
4. **Os movimentos são os do protótipo.** `packages/ui/src/componentes/movimento` tem cada movimento com a mesma duração e a mesma curva. Mudar um movimento começa no quadro. Com "reduzir movimento" ligado, tudo aparece parado e no lugar.
5. **Nada do desenho antigo fica no app.** As gravuras do [ADR 0031](0031-xilos-no-app-como-mascara-png.md) saíram das telas que ainda as usavam; no lugar, o mesmo estado vazio do resto do app.
6. **Mudança com gente inscrita avisa.** O app mostra como era e como fica, e só muda depois de a pessoa confirmar o aviso. Um aviso pode ir para todos, só para quem entrou ou só para quem ainda não chegou.

## O que guarda a escolha, mas ainda não age

A tela mostra, o servidor guarda e quem organiza vê. Falta a parte que age:

| Peça | O que falta |
| --- | --- |
| Cupom e lotes | aplicar o desconto e virar o lote na hora da inscrição |
| Perguntas e opinião | fazer as perguntas escritas aqui; hoje a opinião usa as do app |
| Trabalhos | receber o envio pelo próprio autor |
| Receber o dinheiro | cobrança e repasse; a tela diz que o pagamento ainda é um teste |
| Ajustes finos | só estes já valem: expositores e patrocinadores na página, idade, menor com responsável e horas do certificado |

## Diferenças em relação ao quadro, e por quê

- **Planilha ou foto da programação:** o app lê o que a pessoa copia da planilha. Ler foto pediria um serviço de fora.
- **Convite de palestrante:** sai pelo WhatsApp e a resposta se cola na lista. Não há página para a pessoa preencher sozinha.
- **Foto do evento:** entra pelo endereço (ADR 0045); enviar do aparelho pede um lugar para guardar arquivos.
- **Equipe:** o convite vai por e-mail; por celular ainda não.

Do lado de quem vai:

- **Vários ingressos numa compra, meia para quem vai junto e cartão guardado:** o servidor emite um ingresso por pessoa e o pagamento é um teste. Essas telas ficam para quando houver cobrança.
- **Aviso no alto do celular:** depende das notificações do sistema. Por enquanto os avisos aparecem no app e por e-mail.
- **Retrato no perfil e "Ler em voz alta":** o app usa a inicial do nome, e o leitor de tela do celular já lê o ingresso.
- **"Me avisar" na busca vazia e guardar na carteira do celular:** ainda não existem.

## Consequências

- A migração `0023_montar_o_evento.sql` só acrescenta.
- Texto novo de peça entra em `features/montagem/textos`, não na tela.
- A tabela acima encolhe a cada peça que passar a agir; quando acabar, um ADR novo substitui este trecho.
