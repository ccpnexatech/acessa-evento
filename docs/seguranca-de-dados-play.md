# Segurança de dados no Google Play

Respostas para o formulário **Segurança dos dados** do Play Console, tiradas do que o código faz. Revise sempre que um dado novo entrar no app.

## Links pedidos pelo Play

| Campo | Valor |
| --- | --- |
| Política de privacidade | `https://github.com/ccpnexatech/acessa-evento/blob/master/docs/termos-e-privacidade.md` |
| Exclusão de conta (link web) | O mesmo endereço: a seção "Como excluir a sua conta" explica o caminho no app e o pedido por e-mail, sem o app |
| Exclusão no app | Ajuda → Seus dados → Excluir minha conta (`DELETE /conta`) |

## Coleta e compartilhamento

| Tipo de dado no Play | O que é no app | Coletado | Compartilhado | Obrigatório | Finalidade |
| --- | --- | --- | --- | --- | --- |
| Informações pessoais → E-mail | E-mail da conta | Sim | Não¹ | Sim | Funcionalidade do app, gerenciamento da conta |
| Informações pessoais → Nome | Nome do crachá | Sim | Sim, com a organização do evento | Sim | Funcionalidade do app |
| Informações de saúde e condicionamento físico → Saúde | Pedidos de acessibilidade (podem revelar deficiência) e motivo da meia-entrada | Sim | Sim, com a organização do evento | Não | Funcionalidade do app |
| Informações financeiras → Histórico de compras | Pedidos e ingressos | Sim | Sim, com a organização do evento | Sim, para comprar | Funcionalidade do app |
| Atividade no app → Outras ações | Atividades salvas na agenda, entradas no evento | Sim | Entradas sim, com a organização | Não | Funcionalidade do app |
| Identificadores do dispositivo ou outros | IP das entradas e do uso diário (Marco Civil) | Sim | Não | Sim | Segurança, cumprimento de lei |
| Informações e desempenho do app → Registros de falhas | Erros técnicos sem e-mail nem token (Sentry) | Sim | Não¹ | Sim | Análise, para corrigir falhas |

¹ Envio a operadores que trabalham em nosso nome (Render, Neon, Brevo, Sentry) não conta como compartilhamento no Play.

**Não coletados:** localização, contatos, fotos e vídeos, arquivos, áudio, mensagens, navegação na web, identificadores de publicidade e documentos de identidade. O leitor de QR usa a câmera só no aparelho da equipe, sem guardar imagem.

## Práticas de segurança

- Dados criptografados em trânsito: **sim** (HTTPS).
- A pessoa pode pedir a exclusão dos dados: **sim**, no app e por e-mail.
- Segue a política de famílias: **não se aplica** (o app não é para crianças).

## O que ainda depende de quem publica

- Definir `CONTROLADOR` e `CONTATO_PRIVACIDADE` (veja [release Android](release-android.md)).
- Aceitar o acordo de tratamento de dados (DPA) de cada serviço, que traz as garantias de transferência internacional: [Render](https://render.com/dpa), [Neon](https://neon.com/dpa), [Brevo](https://help.brevo.com/hc/en-us/articles/15403782599570) e [Sentry](https://sentry.io/legal/dpa/3.0.0). Onde houver anexo para o Brasil, ele traz as cláusulas-padrão da ANPD (Resolução CD/ANPD 19/2024).

Registros de acesso (data, hora e IP, Marco Civil art. 15) ficam 6 meses na tabela `registro_acesso` ([ADR 0040](adr/0040-registros-de-acesso-do-marco-civil.md)). No Play, o IP entra como "Identificadores do dispositivo ou outros", coletado, não compartilhado, para segurança e cumprimento de lei.
