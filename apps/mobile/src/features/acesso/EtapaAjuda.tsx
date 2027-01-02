/** Só na primeira vez: o que ajuda a pessoa a participar. Fica neste celular e serve para achar eventos e preencher a inscrição. */
import { BarraDePartes, Botao, Tela } from '@acessa-evento/ui';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { SEM_INTERESSES } from '../../shared/vitrine/interesses';
import { useInteresses } from '../../shared/vitrine/useInteresses';
import { GradeDeAjudas } from '../../shared/vitrine/GradeDeAjudas';

export function EtapaAjuda({ cofre, onPronto }: { readonly cofre: Cofre; readonly onPronto: () => void }) {
  const { interesses = SEM_INTERESSES, mudar } = useInteresses(cofre);
  const { recursos } = interesses;
  return (
    <Tela titulo="O que ajuda você a participar?" texto="Toque em quantos quiser. Dá para mudar depois." rodape={<Botao rotulo={recursos.length ? 'Continuar' : 'Não preciso de nada'} onPress={onPronto} />}>
      <BarraDePartes parte={2} total={2} />
      <GradeDeAjudas interesses={interesses} aoMudar={mudar} />
    </Tela>
  );
}
