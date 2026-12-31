# 0056: Picote: marca, artes do ingresso e o ciclo do evento

- **Status:** aceito
- **Data:** 2026-12-31
- **Muda:** o nome e a cor padrão (ADR 0039), os nomes das abas (ADR 0049) e a publicação do evento (ADR 0025)

## Contexto

O app nasceu para um congresso e passou a atender muitos eventos. O nome "Acessa Evento" descrevia a ferramenta, não o que a pessoa vive. Também faltava o que toda pessoa espera de um app de eventos: guardar, desistir, saber que mudou de dia e entrar na fila quando lota.

## Decisão

1. **O produto se chama Picote.** O nome exibido, os ícones, os e-mails e as páginas públicas mudam. O pacote das lojas (`br.com.ccpnexatech.acessaevento`) e o esquema `acessaevento://` ficam, para não quebrar quem já instalou nem os links já enviados.
2. **O app é neutro e a cor vem do evento.** A chave padrão do kit passa a ser `tinta` (fundo cinza claro, texto e botões quase pretos). As cores da marca ("Poente": vinho, papel rosado e laranja) aparecem só na abertura e nos ícones. As outras chaves continuam disponíveis para as marcas de um evento só.
3. **Cada evento tem uma arte de ingresso,** escolhida numa lista fechada (`evento.arte`) e desenhada pela equipe em SVG e levada no app como imagem (`packages/ui/artes`), sem IA. Sem escolha, vale a arte do tipo do evento.
4. **O primeiro evento de cada organização é conferido por uma pessoa** antes de entrar na vitrine. Depois dele, a organização abre sozinha. A aprovação é a função `conferir_evento(endereco)`, que só o dono do banco executa.
5. **Só eventos de graça abrem, por enquanto.** O pagamento continua simulado (ADR 0007), e vender de verdade com cobrança de mentira prejudicaria quem organiza.
6. **Desistir devolve a vaga.** O ingresso de graça pode ser devolvido até o evento acabar; o pago, até 7 dias depois da compra ou do adiamento. A vaga vai para a primeira pessoa da lista de espera, que tem um dia para aceitar.
7. **As abas viram Hoje, Eventos, Ingressos e Perfil.** Hoje acompanha o evento do próximo ingresso, e não mais o evento fixo do build, que fica só para marcas de um evento.
8. **Adiar e cancelar são ações próprias,** com motivo, aviso no app e e-mail. Quem tem ingresso não precisa fazer nada.
9. **Grupo com menos de cinco pessoas não vira número** nos pedidos de acessibilidade, e as opiniões só aparecem a partir de cinco respostas.
10. **Criar evento são quatro perguntas** (nome, dia, lugar e vagas). O resto são peças opcionais no painel, todas desenhadas pela mesma tela a partir de `features/conducao/pecas.ts`.

## Consequências

- As migrações 0019 e 0020 só acrescentam: a versão anterior do app continua funcionando com o banco novo.
- Enquanto não houver cobrança de verdade, as telas de venda existem só para os eventos de demonstração.
- Alguém da equipe do Picote precisa olhar os pedidos de conferência: `select slug, nome from evento where conferencia_pedida_em is not null and conferido_em is null`.
- O certificado é uma página pública com endereço impossível de adivinhar. Quem tem o endereço vê o nome do crachá.
