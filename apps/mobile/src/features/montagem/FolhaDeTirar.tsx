/** Confirma antes de tirar uma peça inteira, dizendo o que se perde. */
import { FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { usePecas } from './usePecas';

interface Props { readonly peca: string; readonly titulo: string; readonly comItens: boolean; readonly aoFechar: () => void; readonly aoTirar: () => void }

export function FolhaDeTirar({ peca, titulo, comItens, aoFechar, aoTirar }: Props) {
  const { esvaziar } = usePecas();
  const { enviando, erro, enviar } = useEnvio();
  return (
    <FolhaQueSobe titulo={`Tirar ${titulo.toLowerCase()}?`} texto={comItens ? 'O que você colocou aqui sai do evento.' : 'Você pode colocar de novo quando quiser.'} onFechar={aoFechar}
      botao="Tirar" aoConfirmar={() => void enviar(async () => { await esvaziar(peca); aoTirar(); })} carregando={enviando} erro={erro} outro="Não tirar" aoOutro={aoFechar} />
  );
}
