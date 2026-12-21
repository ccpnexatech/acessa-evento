/** Lista dos estandes livres para reservar: lista, e não mapa, para funcionar com leitor de tela. */
import { Botao, Paragrafo } from '@acessa-evento/ui';
import { reais } from '../../shared/formato';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './CartaoDeArea';
import type { EstandeDoMapa } from './modelo';
import type { AcaoDoPortal } from './useAcaoDoPortal';

interface PropsEscolha {
  readonly api: ApiAreas;
  readonly id: string;
  readonly livres: readonly EstandeDoMapa[];
  readonly acao: AcaoDoPortal;
  readonly onFechar: () => void;
}

export function EscolhaDeEstande({ api, id, livres, acao, onFechar }: PropsEscolha) {
  return (
    <>
      <Paragrafo secundario>{livres.length ? 'Estandes livres agora. A reserva vale 48 horas.' : 'Nenhum estande livre no momento.'}</Paragrafo>
      {livres.map((livre) => (
        <CartaoDeArea key={livre.id} titulo={`Estande ${livre.codigo}`} linhas={[`${livre.tipo} · ${livre.larguraM} × ${livre.profundidadeM} m`, reais(livre.precoCentavos)]}>
          <Botao rotulo={`Reservar o estande ${livre.codigo}`} rotuloCarregando="Reservando…" carregando={acao.ocupado === livre.id}
            onPress={() => void acao.fazer(livre.id, () => api.reservar(id, livre.id), `Estande ${livre.codigo} reservado para você por 48 horas.`)} />
        </CartaoDeArea>
      ))}
      <Botao variante="texto" rotulo="Fechar a lista de estandes" onPress={onFechar} />
    </>
  );
}
