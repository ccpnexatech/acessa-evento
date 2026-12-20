# 0037. E-mail pela API da Brevo, sem domínio próprio

- Status: Aceita
- Data: 2026-12-20
- Complementa: [0036](0036-banco-de-producao-no-neon.md)

## Contexto

O login é por código no e-mail, então sem envio ninguém entra. O Resend só entrega para qualquer pessoa com domínio verificado, e o projeto não tem domínio (nem deve pagar por um enquanto é um case). O SMTP do Gmail com senha de app seria grátis, mas o plano gratuito do Render bloqueia as portas SMTP de saída (25, 465 e 587) desde 2025.

## Decisão

- **Novo provedor `brevo`**, pela API HTTP (`POST https://api.brevo.com/v3/smtp/email`) com o `fetch` nativo, igual ao Resend. HTTPS passa pelo Render gratuito.
- **Remetente é um Gmail confirmado na Brevo.** A Brevo troca endereços de e-mail gratuito por um do domínio compartilhado dela, com SPF e DKIM próprios, e mantém o nome de exibição.
- **Produção usa `EMAIL_PROVEDOR=brevo`** no `render.yaml`. O Resend continua disponível para quando houver domínio.
- **Sem modo demo com código fixo.** Um código conhecido em produção é uma porta aberta; o e-mail real resolve o acesso de recrutadores sem esse risco.

## Consequências

**Ganhamos**
- Login funcionando para qualquer e-mail, de graça e sem domínio.
- Trocar de provedor é uma variável de ambiente: a porta `EnviadorEmail` não mudou.

**Pagamos**
- Limite de 300 e-mails por dia no plano gratuito, suficiente para o case.
- Entregabilidade menor que com domínio próprio: o remetente aparece como endereço da Brevo, e parte das mensagens pode cair em spam. Com domínio, volta-se ao Resend ou autentica-se o domínio na Brevo.
