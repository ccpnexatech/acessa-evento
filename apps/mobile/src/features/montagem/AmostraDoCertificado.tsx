/** O certificado como a pessoa vai receber, com o nome, o dia e as horas deste evento. */
import { CertificadoDeAmostra } from '@acessa-evento/ui';
import { estaLigado } from './ajustes';
import { horasDoEvento, diasEscritos, quantosDias } from './essenciais';
import { useMontagem } from './ProvedorDaMontagem';

const MINUTOS_DO_DIA = 1440;

export function AmostraDoCertificado() {
  const { evento, hoje } = useMontagem();
  const { abre, fecha } = horasDoEvento(evento);
  const porDia = (fecha - abre + MINUTOS_DO_DIA) % MINUTOS_DO_DIA / 60;
  const horas = evento.horasCertificado ?? Math.max(1, Math.round(porDia * quantosDias(evento)));
  const dias = diasEscritos(evento.inicio, evento.fim, hoje);
  const quando = evento.semDia ? '' : `, em ${evento.inicio === evento.fim ? dias.replace(/^\S+, /, '') : dias}`;
  return <CertificadoDeAmostra arte={evento.arte} tipo={evento.tipo} pessoa="Marina Alves" frase={`participou do ${evento.nome}${quando}.`} horas={estaLigado(evento.ajustes, 'certificado', 0, true) ? `${horas} ${horas === 1 ? 'hora' : 'horas'}` : null} />;
}
