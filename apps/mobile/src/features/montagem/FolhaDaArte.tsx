/** "A cara do evento": tocar numa arte já troca o ingresso lá em cima. */
import { arteDoEvento, FolhaQueSobe, GaleriaDeArtes, Botao } from '@acessa-evento/ui';
import { useMontagem } from './ProvedorDaMontagem';

export function FolhaDaArte({ aoFechar, aoUsarFoto }: { readonly aoFechar: () => void; readonly aoUsarFoto: () => void }) {
  const { evento, falha, ajustar } = useMontagem();
  return (
    <FolhaQueSobe titulo="A cara do evento" onFechar={aoFechar} botao="Pronto" aoConfirmar={aoFechar} erro={falha}>
      <GaleriaDeArtes escolhida={arteDoEvento(evento.arte, evento.tipo)} aoEscolher={(arte) => ajustar({ arte })} />
      <Botao variante="secundario" rotulo="Usar uma foto sua" onPress={() => { aoFechar(); aoUsarFoto(); }} />
    </FolhaQueSobe>
  );
}
