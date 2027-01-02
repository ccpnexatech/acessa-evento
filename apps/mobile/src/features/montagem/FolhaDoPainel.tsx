/** A folha que o painel abre: cada pergunta do evento é uma. */
import { FolhaQueSobe } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { Essencial } from './essenciais';
import { FolhaDaArte } from './FolhaDaArte';
import { FolhaDoDia } from './FolhaDoDia';
import { FolhaDoIngresso } from './FolhaDoIngresso';
import { FolhaDoLugar } from './FolhaDoLugar';
import { FolhaDosRecursos } from './FolhaDosRecursos';
import { useMontagem } from './ProvedorDaMontagem';

export type NomeDaFolha = Essencial | 'arte' | 'abrir';
interface Props { readonly nome: NomeDaFolha; readonly aoFechar: () => void; readonly aoUsarFoto: () => void }

function FolhaDeAbrir({ aoFechar }: { readonly aoFechar: () => void }) {
  const { evento, api, recarregar } = useMontagem();
  const { enviando, erro, enviar } = useEnvio();
  const abrir = () => void enviar(async () => { await api.abrir(evento.slug); await recarregar(); aoFechar(); });
  return <FolhaQueSobe titulo="Abrir as inscrições?" texto="A partir de agora todo mundo pode ver o evento e se inscrever." onFechar={aoFechar} botao="Abrir" aoConfirmar={abrir} carregando={enviando} erro={erro} outro="Ainda não" aoOutro={aoFechar} />;
}

export function FolhaDoPainel({ nome, aoFechar, aoUsarFoto }: Props) {
  if (nome === 'dia') return <FolhaDoDia aoFechar={aoFechar} />;
  if (nome === 'lugar') return <FolhaDoLugar aoFechar={aoFechar} />;
  if (nome === 'ingresso') return <FolhaDoIngresso aoFechar={aoFechar} />;
  if (nome === 'recursos') return <FolhaDosRecursos aoFechar={aoFechar} />;
  if (nome === 'arte') return <FolhaDaArte aoFechar={aoFechar} aoUsarFoto={aoUsarFoto} />;
  return <FolhaDeAbrir aoFechar={aoFechar} />;
}
