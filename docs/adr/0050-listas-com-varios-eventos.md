# 0050. Listas pensadas para quem tem vários eventos

- Status: Aceita
- Data: 2026-12-20
- Complementa: [ADR 0049](0049-tailwind-com-nativewind-e-rodape-flutuante.md) (estilo e movimento do design)

## Contexto

As listas foram desenhadas para uma pessoa com um evento só. No Explorar, os cartões vinham um embaixo do outro sem divisão, e quem tinha ingresso não achava os próprios eventos. Na aba Ingresso, dois ingressos viravam dois QR enormes empilhados. E enquanto a lista carregava, a tela mostrava só um indicador girando.

## Decisão

- **"Seus eventos" no topo do Explorar.** Sem filtro, os eventos em que a pessoa tem ingresso aparecem primeiro, em cartões escuros que rolam para o lado.
- **Lista por mês.** O resto da vitrine fica em grupos por mês ("Julho de 2026"), com a contagem numa pílula. Cada evento é um cartão separado por espaço largo, e os cartões entram um depois do outro (`EntradaNaLista`, 20 ms de intervalo, mola suave).
- **Um QR por vez.** Com mais de um ingresso, abas em pílula (`AbasEmPilula`) com o nome de cada evento escolhem qual QR aparece. O QR continua grande, como pede a leitura no portão.
- **Esqueleto no lugar do giro.** Enquanto a lista carrega, aparece o desenho dos cartões (`Esqueleto`), que pisca devagar; o leitor de tela ouve "Carregando eventos".
- Todo movimento novo fica parado com "reduzir movimento" ligado.

## Consequências

**Ganhamos**
- A pessoa acha os próprios eventos sem buscar, e a vitrine longa fica fácil de percorrer.
- O portão lê um QR grande, mesmo para quem tem vários ingressos.

**Pagamos**
- A Agenda ainda mostra um evento só (o do app). Escolher de qual evento ver a agenda fica para o redesenho das telas.
