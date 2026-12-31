/** O que dá para fazer com o ingresso: ver o evento, devolver enquanto dá, e depois opinar e abrir o certificado. */
import { Bloco, Linha } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiParticipacao } from '../../shared/participacao/api';
import type { Ingresso } from './modelo';

export interface CaminhosDoIngresso {
  readonly participacao: Pick<ApiParticipacao, 'relacao'>;
  readonly onVerEvento: (slug: string) => void;
  readonly onDesistir: (slug: string) => void;
  readonly onOpinar: (slug: string) => void;
  readonly onCertificado: (ingressoId: string) => void;
}

export function AcoesDoIngresso({ ingresso, participacao, onVerEvento, onDesistir, onOpinar, onCertificado }: CaminhosDoIngresso & { readonly ingresso: Ingresso }) {
  const { slug } = ingresso.evento;
  // Sem internet a consulta falha em silêncio: o ingresso continua na tela, só com o caminho do evento.
  const { dados } = useCarga(() => participacao.relacao(slug), [participacao, slug]);
  return (
    <Bloco>
      <Linha icone="info" titulo="Ver o evento" onPress={() => onVerEvento(slug)} />
      {dados?.ingresso?.certificado ? <Linha icone="certificado" titulo="Abrir o certificado" onPress={() => onCertificado(ingresso.id)} /> : null}
      {dados?.foi ? <Linha icone="editar" titulo={dados.opiniao ? 'Mudar minha opinião' : 'Contar como foi'} onPress={() => onOpinar(slug)} /> : null}
      {dados?.ingresso?.desistirAte ? <Linha icone="sair" titulo="Não posso ir" descricao="Devolver o ingresso" onPress={() => onDesistir(slug)} /> : null}
    </Bloco>
  );
}
