/** O evento carregado: a arte com o nome, quando e onde, o que ajuda a participar, a programação e quem organiza. */
import { Aviso, Botao, PaginaComArte } from '@acessa-evento/ui';
import { periodo } from '../../shared/formato';
import type { ApiParticipacao } from '../../shared/participacao/api';
import { acaoDaPagina, AcaoDaPagina } from './AcaoDaPagina';
import { AcoesDoTopo } from './AcoesDoTopo';
import { AvisoDaInscricao } from './AvisoDaInscricao';
import { ListaDeEspera } from './ListaDeEspera';
import type { DetalheEvento } from './modelo';
import { situacaoDaInscricao } from './paginaDoEvento';
import { ResumoDoEvento } from './ResumoDoEvento';
import { SobreOEvento } from './SobreOEvento';
import { useRelacao } from './useRelacao';

export interface AcoesDaPagina {
  readonly jaInscrito: boolean;
  readonly onInscrever: () => void;
  readonly onVerIngresso: () => void;
  readonly onVoltar: () => void;
  /** No dobrável aberto, a página fica ao lado da lista e o botão do topo diz "Fechar". */
  readonly rotuloVoltar?: string;
  /** Abre o menu de compartilhar do celular com o link do evento (ADR 0047). */
  readonly onCompartilhar?: (evento: DetalheEvento) => void;
  /** Salvar e lista de espera; nula para quem não entrou, que é levado a entrar. */
  readonly participacao?: ApiParticipacao | null;
  readonly onPedirEntrada?: () => void;
  readonly onDenunciar?: () => void;
}

export function PaginaDoEvento({ evento, participacao, onPedirEntrada, onDenunciar, ...acoes }: AcoesDaPagina & { readonly evento: DetalheEvento }) {
  const relacao = useRelacao(evento.slug, participacao ?? null, onPedirEntrada ?? acoes.onInscrever);
  const situacao = situacaoDaInscricao(evento, acoes.jaInscrito);
  const { onCompartilhar } = acoes;
  const topo = <AcoesDoTopo salvo={relacao.salvo} {...(participacao !== undefined ? { onSalvar: relacao.salvar } : {})} {...(onCompartilhar ? { onCompartilhar: () => onCompartilhar(evento) } : {})} />;
  const acao = { evento, situacao, relacao, onInscrever: acoes.onInscrever, onVerIngresso: acoes.onVerIngresso };
  return (
    <PaginaComArte nome={evento.nome} arte={evento.arte} tipo={evento.tipo} voltar={acoes.onVoltar} acao={topo} {...(acoes.rotuloVoltar ? { rotuloVoltar: acoes.rotuloVoltar } : {})}
      {...(acaoDaPagina(acao) ? { rodape: <AcaoDaPagina {...acao} /> } : {})}>
      {evento.situacao === 'adiado' ? <Aviso tom="aviso" titulo="Mudou de dia">{`${evento.inicioAnterior ? `Antes era ${periodo(evento.inicioAnterior, evento.inicioAnterior)}. ` : ''}Quem já tem ingresso não precisa fazer nada.`}</Aviso> : null}
      <AvisoDaInscricao situacao={situacao} nome={evento.nome} motivo={evento.situacaoMotivo} />
      <ResumoDoEvento evento={evento} esgotado={situacao === 'esgotada'} />
      {situacao === 'esgotada' ? <ListaDeEspera {...relacao} /> : null}
      <SobreOEvento evento={evento} />
      {onDenunciar ? <Botao variante="texto" rotulo="Denunciar este evento" onPress={onDenunciar} /> : null}
    </PaginaComArte>
  );
}
