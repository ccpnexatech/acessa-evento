/** Como cada canal da organização aparece no botão: regra pura, sem React. */
import type { Canal } from './modelo';

const ACAO_CANAL: Readonly<Record<Canal['tipo'], string>> = { email: 'Enviar e-mail', telefone: 'Ligar', whatsapp: 'Abrir o WhatsApp', balcao: '' };
const NOME_CANAL: Readonly<Record<Canal['tipo'], string>> = { email: 'e-mail', telefone: 'telefone', whatsapp: 'whatsapp', balcao: 'balcão' };

/** "Abrir o WhatsApp", sem repetir o nome quando o rótulo já diz o canal (relatório U6). */
export function nomeDoBotaoDoCanal(canal: Pick<Canal, 'tipo' | 'rotulo'>): string {
  return canal.rotulo.toLocaleLowerCase('pt-BR').includes(NOME_CANAL[canal.tipo]) ? ACAO_CANAL[canal.tipo] : `${ACAO_CANAL[canal.tipo]}: ${canal.rotulo}`;
}
