/** Lotou: entrar na lista, ver o lugar nela ou saber que abriu uma vaga (com até quando ela fica guardada). */
import { Aviso, Botao, MensagemErro, Texto } from '@acessa-evento/ui';
import { quando } from '../../shared/formato';
import type { RelacaoComOEvento } from './useRelacao';

export const textoDaPosicao = (posicao: number): string => (posicao === 1 ? 'Você é a próxima pessoa da lista.' : `Tem ${posicao - 1} na sua frente.`);

export function ListaDeEspera({ relacao, erro, enviando, esperar }: RelacaoComOEvento) {
  const espera = relacao?.espera;
  if (espera?.chamadaAte) {
    return <Aviso tom="sucesso" titulo="Abriu uma vaga, e ela é sua">{`Pegue o ingresso ${quando(espera.chamadaAte, Date.now()).replace(/^em /, 'até ').replace(/^hoje/, 'até hoje')}. Depois disso, a vaga passa para a próxima pessoa.`}</Aviso>;
  }
  if (espera) {
    return (
      <>
        <Aviso tom="info" titulo="Você está na lista de espera">{`${textoDaPosicao(espera.posicao)} Se abrir uma vaga, mandamos um e-mail.`}</Aviso>
        <Botao variante="texto" rotulo="Sair da lista" carregando={enviando} onPress={() => esperar(false)} />
        <MensagemErro texto={erro} />
      </>
    );
  }
  return (
    <>
      <Texto variante="corpoGrande" className="px-1">Entre na lista. Se alguém desistir, a vaga passa para a próxima pessoa e você recebe um aviso.</Texto>
      <MensagemErro texto={erro} />
    </>
  );
}
