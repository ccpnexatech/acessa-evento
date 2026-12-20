/**
 * Gera os segredos de produção da API e o SQL do usuário dela.
 * Roda na sua máquina; nada sai daqui nem é gravado em disco.
 * Uso: node scripts/segredos-producao.ts
 * Cole cada valor no Render (docs/publicar-api.md) e guarde no seu cofre de senhas:
 * perder CHAVES_CIFRA ou CHAVE_INDICE torna os dados pessoais ilegíveis.
 */
import { generateKeyPairSync, randomBytes } from 'node:crypto';

const b64 = (n: number): string => randomBytes(n).toString('base64');
const qr = generateKeyPairSync('ed25519').privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64');
const senhaApi = randomBytes(24).toString('base64url');

const linhas = [
  '# Variáveis para o Render (sync: false no render.yaml)',
  `CHAVES_CIFRA=1:${b64(32)}`,
  `CHAVE_INDICE=${b64(32)}`,
  `QR_CHAVE_PRIVADA=${qr}`,
  '',
  '# SQL para rodar UMA vez no banco, como dono, ANTES do primeiro deploy.',
  '# A migração 0001 só cria app_api se ele não existir, então criá-lo aqui é seguro.',
  'create role app_api nologin noinherit nobypassrls;',
  `create role acessa_api login password '${senhaApi}' in role app_api;`,
  '',
  '# Então troque o usuário e a senha da DATABASE_URL_MIGRACAO por estes para formar a DATABASE_URL:',
  `#   usuário: acessa_api   senha: ${senhaApi}`,
];
process.stdout.write(`${linhas.join('\n')}\n`);
