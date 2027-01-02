/** "O que vai ter para todo mundo participar?": cada recurso liga e desliga; marcar nenhum também é uma resposta. */
import { useState } from 'react';
import { View } from 'react-native';
import { FolhaQueSobe, Interruptor } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { RECURSOS } from './essenciais';
import { useMontagem } from './ProvedorDaMontagem';

const VISTO = 'recursos.visto=sim';

export function FolhaDosRecursos({ aoFechar }: { readonly aoFechar: () => void }) {
  const { evento, alterar } = useMontagem();
  const [ligados, setLigados] = useState(evento.recursosOferecidos);
  const { enviando, erro, enviar } = useEnvio();
  const trocar = (recurso: string) => setLigados(ligados.includes(recurso) ? ligados.filter((outro) => outro !== recurso) : [...ligados, recurso]);
  const ajustes = evento.ajustes.includes(VISTO) ? evento.ajustes : [...evento.ajustes, VISTO];
  const pronto = () => void enviar(async () => { await alterar({ recursosOferecidos: ligados, ajustes }); aoFechar(); });
  return (
    <FolhaQueSobe titulo="O que vai ter para todo mundo participar?" onFechar={aoFechar} botao="Pronto" aoConfirmar={pronto} carregando={enviando} erro={erro}>
      <View className="-mx-4">{RECURSOS.map(([valor, nome]) => <Interruptor key={valor} rotulo={nome} ligado={ligados.includes(valor)} onMudar={() => trocar(valor)} />)}</View>
    </FolhaQueSobe>
  );
}
