# Publicar a API (Neon + Render + Brevo)

Decisão em [ADR 0036](adr/0036-banco-de-producao-no-neon.md). Leva uns 20 minutos, uma vez só.

## 1. Segredos (na sua máquina)

```sh
node scripts/segredos-producao.ts
```

Guarde a saída no seu cofre de senhas. Perder `CHAVES_CIFRA` ou `CHAVE_INDICE` deixa os dados pessoais ilegíveis.

## 2. Banco no Neon

1. Novo projeto `acessa-evento`, PostgreSQL 17, região **AWS US East 1 (N. Virginia)**.
2. Em **Connect**, desligue **Connection pooling** e copie a string do dono (`neondb_owner`). Ela é a `DATABASE_URL_MIGRACAO`.
3. No **SQL Editor**, rode as duas linhas `create role` que o script do passo 1 imprimiu.
4. Monte a `DATABASE_URL`: a mesma string, trocando usuário e senha por `acessa_api` e a senha gerada.

## 3. E-mail na Brevo (sem domínio próprio)

Decisão em [ADR 0037](adr/0037-email-pela-brevo-sem-dominio.md). O SMTP do Gmail não serve: o plano gratuito do Render bloqueia as portas SMTP.

1. Crie uma conta gratuita na Brevo (300 e-mails por dia).
2. Em **Senders, domains & dedicated IPs > Senders**, adicione o seu Gmail como remetente e confirme pelo link que chega nele.
3. Em **SMTP & API > API keys**, gere uma chave: `BREVO_API_KEY`.
4. `EMAIL_REMETENTE=Picote <o-gmail-confirmado@gmail.com>`. A Brevo troca o endereço por um do domínio dela, autenticado, porque Gmail não pode ser remetente direto.

Com domínio próprio no futuro, dá para voltar ao Resend: `EMAIL_PROVEDOR=resend` e `RESEND_API_KEY`.

## 4. API no Render

1. **New > Blueprint**, escolha este repositório. O Render lê o `render.yaml`.
2. Preencha as variáveis pedidas: as do passo 1, as duas URLs do passo 2 e as do passo 3 (`BREVO_API_KEY` e `EMAIL_REMETENTE`). `CORS_ORIGENS` e `SENTRY_DSN` podem ficar vazias.
3. O primeiro build aplica migrações e sementes. Quando terminar, abra `https://<serviço>.onrender.com/saude`.

## 5. Ligar no app e no CI

1. No GitHub, **Settings > Secrets and variables > Actions > Variables**: crie `API_URL_PUBLICA` com a URL do Render.
2. Crie a tag da versão (por exemplo, `v2.0.0`) na master: o workflow `apk-preview` publica a Release com o APK apontando para a API pública.
3. Opcional: um monitor gratuito (UptimeRobot, por exemplo) chamando `/saude` a cada 10 minutos para manter o Render acordado (ADR 0010).
