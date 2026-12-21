/** Topo de cada passo da inscrição: voltar (ou cancelar no primeiro) e onde a pessoa está. */
import { Botao, Texto } from '@acessa-evento/ui';

interface Props {
  readonly indice: number;
  readonly total: number;
  readonly evento: string;
  readonly aoVoltar: () => void;
}

export function CabecalhoDoPasso({ indice, total, evento, aoVoltar }: Props) {
  return (
    <>
      <Botao variante="texto" rotulo={indice === 0 ? 'Cancelar inscrição' : 'Voltar'} onPress={aoVoltar} />
      <Texto variante="corpoForte" tom="forte">{`Passo ${indice + 1} de ${total} · ${evento}`}</Texto>
    </>
  );
}
