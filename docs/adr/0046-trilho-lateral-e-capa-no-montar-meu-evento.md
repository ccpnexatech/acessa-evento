# 0046. Trilho lateral na janela expandida e capa em "Montar meu evento"

- Status: Aceita; o trilho lateral foi substituído pela [0049](0049-tailwind-com-nativewind-e-rodape-flutuante.md)
- Data: 2026-12-20
- Complementa: [ADR 0043](0043-quatro-abas-com-explorar-e-perfil.md) (a posição das abas) e [ADR 0045](0045-capa-do-evento-e-lista-ao-lado-no-dobravel.md) (quem define a capa)

## Contexto

Com o dobrável aberto deitado (cerca de 890 pt) ou no tablet, as 4 abas ficavam espalhadas numa barra de ponta a ponta, embaixo, longe da mão e com a mesma altura que tiram do conteúdo num celular. E a capa do evento só podia ser definida pela API: quem monta o evento pelo app não tinha onde pôr a foto.

## Decisão

- **Trilho lateral na faixa expandida (≥ 840 pt).** As mesmas 4 abas, com ícone e nome escrito, passam para um trilho à esquerda (`tabBarPosition: 'left'`, variante `material` do React Navigation que o Expo Router traz). Nas faixas compacta e média, a barra continua embaixo. No alto contraste, o trilho tem a borda de 2 pt, como a barra.
- **Capa no passo 3 de "Montar meu evento".** Dois campos opcionais: "Endereço da foto" (https) e "O que a foto mostra". O app confere com as mesmas regras da API antes de criar o evento, mostra a prévia da foto quando os dois estão certos e envia os dois juntos no `PATCH` que já grava a acessibilidade.
- **A prévia só aparece com descrição.** A peça `Foto` do kit exige descrição, e o leitor de tela lê a prévia como lerá o cartão.

## Consequências

**Ganhamos**
- No aparelho deitado, a navegação fica perto do polegar esquerdo e o conteúdo ganha a altura toda.
- Quem organiza pelo app põe a foto no mesmo fluxo em que cria o evento.

**Pagamos**
- A foto continua hospedada fora do app: a pessoa cola um endereço. Enviar a foto do celular pede armazenamento de arquivos, que o projeto ainda não tem (ADR 0010, infraestrutura gratuita).
- O leitor de QR com o aparelho meio dobrado em pé na mesa ficou fora desta fase. Ele precisa de código nativo para ler a dobradiça, e só vale fazer depois de um teste no portão com um dobrável de verdade.
