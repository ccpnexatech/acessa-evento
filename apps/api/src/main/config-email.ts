/** O provedor de e-mail: `dev` só registra no log e é proibido em produção; Resend e Brevo pedem chave e remetente. */
import type { Ambiente, ConfigEmail, Variaveis } from './config-tipos.ts';

export function lerEmail(env: Variaveis, ambiente: Ambiente, erros: string[]): ConfigEmail | undefined {
  const provedor = env['EMAIL_PROVEDOR'] ?? (ambiente === 'producao' ? 'resend' : 'dev');
  if (provedor === 'dev') {
    if (ambiente === 'producao') erros.push('EMAIL_PROVEDOR=dev não é permitido em produção');
    return { provedor: 'dev' };
  }
  if (provedor === 'resend' || provedor === 'brevo') {
    const variavel = provedor === 'resend' ? 'RESEND_API_KEY' : 'BREVO_API_KEY';
    const chave = env[variavel];
    const remetente = env['EMAIL_REMETENTE'];
    if (!chave || !remetente) {
      erros.push(`EMAIL_PROVEDOR=${provedor} exige ${variavel} e EMAIL_REMETENTE`);
      return undefined;
    }
    return { provedor, chave, remetente };
  }
  erros.push(`EMAIL_PROVEDOR inválido: "${provedor}" (use dev, resend ou brevo)`);
  return undefined;
}
