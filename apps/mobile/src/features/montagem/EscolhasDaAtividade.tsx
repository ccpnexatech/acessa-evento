/** As escolhas em pílulas de uma atividade: quanto dura, onde, quem fala e os recursos. */
import { CampoTexto, FileiraDeOpcoes } from '@acessa-evento/ui';
import { duracaoFalada } from './horas';
import type { NoRelogio } from './programa';
import { usePrograma } from './usePrograma';

const DURACOES = [30, 45, 60, 90, 120, 180];
const RECURSOS = [{ valor: 'libras', rotulo: 'Libras' }, { valor: 'legenda', rotulo: 'Legenda' }, { valor: 'audiodescricao', rotulo: 'Audiodescrição' }] as const;
const OUTRA = 'outra';
const MESMO_LUGAR = 'mesmo';

interface Props {
  readonly atividade: NoRelogio;
  /** O nome de quem ainda não está na lista; nulo esconde o campo. */
  readonly outra: string | null;
  readonly aoMudar: (parte: Partial<NoRelogio>) => void;
  readonly aoMudarOutra: (nome: string | null) => void;
}

const trocar = (lista: readonly string[], valor: string): string[] => (lista.includes(valor) ? lista.filter((outro) => outro !== valor) : [...lista, valor]);

export function EscolhasDaAtividade({ atividade: { dura, salaId, quemFala, recursos }, outra, aoMudar, aoMudarOutra }: Props) {
  const { salas, palestrantes } = usePrograma();
  const duracoes = [...new Set([...DURACOES, dura])].sort((uma, maior) => uma - maior);
  return (
    <>
      <FileiraDeOpcoes cinza aVista rotulo="Dura" opcoes={duracoes.map((minutos) => ({ valor: String(minutos), rotulo: duracaoFalada(minutos) }))} escolhidas={[String(dura)]} aoTocar={(valor) => aoMudar({ dura: Number(valor) })} />
      <FileiraDeOpcoes cinza aVista rotulo="Onde" opcoes={salas.length ? salas.map(({ id, nome }) => ({ valor: id, rotulo: nome })) : [{ valor: MESMO_LUGAR, rotulo: 'Mesmo lugar' }]} escolhidas={[salas.length ? salaId ?? '' : MESMO_LUGAR]} aoTocar={(valor) => { if (valor !== MESMO_LUGAR) aoMudar({ salaId: valor }); }} />
      <FileiraDeOpcoes cinza aVista varias rotulo="Quem fala" opcoes={[...palestrantes.map(({ id, nome }) => ({ valor: id, rotulo: nome })), { valor: OUTRA, rotulo: 'Outra pessoa' }]} escolhidas={outra === null ? quemFala : [...quemFala, OUTRA]}
        aoTocar={(valor) => (valor === OUTRA ? aoMudarOutra(outra === null ? '' : null) : aoMudar({ quemFala: trocar(quemFala, valor) }))} />
      {outra === null ? null : <CampoTexto cinza rotulo="Nome de quem fala" rotuloNoTitulo value={outra} onChangeText={aoMudarOutra} placeholder="Nome de quem fala" maxLength={60} autoComplete="off" />}
      <FileiraDeOpcoes cinza aVista varias rotulo="Para todo mundo participar" opcoes={RECURSOS} escolhidas={recursos} aoTocar={(valor) => aoMudar({ recursos: trocar(recursos, valor) })} />
    </>
  );
}
