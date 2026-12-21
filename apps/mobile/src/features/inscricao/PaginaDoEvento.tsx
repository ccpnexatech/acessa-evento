/** O evento carregado: capa, resumo, situação da inscrição, acessibilidade, programação e quem organiza. */
import { Botao, Foto, Paragrafo, Secao, Tela } from '@acessa-evento/ui';
import { AvisoDaInscricao } from './AvisoDaInscricao';
import { CapaDoEvento } from './CapaDoEvento';
import { capaDoEvento } from './modelo';
import type { DetalheEvento } from './modelo';
import { precoAPartirDe, situacaoDaInscricao } from './paginaDoEvento';
import { ProgramacaoDoEvento } from './ProgramacaoDoEvento';
import { QuemOrganiza } from './QuemOrganiza';
import { ResumoDoEvento } from './ResumoDoEvento';
import { SelosRecursos } from './SelosRecursos';
import { TermosDoEvento } from './TermosDoEvento';

export interface AcoesDaPagina {
  readonly jaInscrito: boolean;
  readonly onInscrever: () => void;
  readonly onVerIngresso: () => void;
  readonly onVoltar: () => void;
  /** No dobrável aberto, a página fica ao lado da lista e o botão do topo diz "Fechar". */
  readonly rotuloVoltar?: string;
  /** Abre o menu de compartilhar do celular com o link do evento (ADR 0047). */
  readonly onCompartilhar?: (evento: DetalheEvento) => void;
}

export function PaginaDoEvento({ evento, jaInscrito, onInscrever, onVerIngresso, onVoltar, rotuloVoltar, onCompartilhar }: AcoesDaPagina & { readonly evento: DetalheEvento }) {
  const situacao = situacaoDaInscricao(evento, jaInscrito);
  const capa = capaDoEvento(evento);
  const acao = situacao === 'inscrito'
    ? <Botao icone="ingresso" rotulo="Ver meu ingresso" onPress={onVerIngresso} />
    : situacao === 'aberta' ? <Botao rotulo="Inscrever-se" onPress={onInscrever} /> : null;
  return (
    <Tela titulo={evento.nome} voltar={onVoltar} {...(rotuloVoltar ? { rotuloVoltar } : {})} rodape={acao}>
      {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={4 / 3} /> : <CapaDoEvento />}
      <ResumoDoEvento evento={evento} aPartirDe={situacao === 'aberta' ? precoAPartirDe(evento) : null} />
      {onCompartilhar ? <Botao variante="secundario" icone="compartilhar" rotulo="Compartilhar o evento" onPress={() => onCompartilhar(evento)} /> : null}
      <AvisoDaInscricao situacao={situacao} nome={evento.nome} />
      {evento.descricao ? <Paragrafo secundario>{evento.descricao}</Paragrafo> : null}
      <TermosDoEvento termos={evento.termos ?? []} />
      <Secao titulo="Acessibilidade oferecida">
        {evento.recursosOferecidos.length
          ? <SelosRecursos recursos={evento.recursosOferecidos} />
          : <Paragrafo secundario>A organização ainda não informou.</Paragrafo>}
      </Secao>
      <ProgramacaoDoEvento destaques={evento.destaques} fuso={evento.fuso} />
      <QuemOrganiza organizacao={evento.organizacao} mesa={evento.mesa} />
    </Tela>
  );
}
