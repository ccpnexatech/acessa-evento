/** A equipe responde quem mandou mensagem. Busca de novo de tempo em tempo, porque a pessoa pode escrever mais. */
import { useEffect, useState } from 'react';
import { PaginaDeConversa } from '@acessa-evento/ui';
import type { ApiChamados } from '../../shared/chamados/api';
import type { ChamadoDaEquipe, Mensagem } from '../../shared/chamados/tipos';
import { useDeTempoEmTempo } from '../../shared/hooks/useDeTempoEmTempo';
import { useEnvio } from '../../shared/hooks/useEnvio';

const PRONTAS = ['Vou até você', 'Um minuto', 'Pergunte no balcão da entrada'];

export function RespostaDaEquipe({ api, chamado, onVoltar }: { readonly api: ApiChamados; readonly chamado: ChamadoDaEquipe; readonly onVoltar: () => void }) {
  const [mensagens, setMensagens] = useState<readonly Mensagem[]>([]);
  const { enviando, erro, enviar } = useEnvio();
  const buscar = () => void api.mensagens(chamado.id).then(setMensagens).catch(() => undefined);
  useEffect(buscar, [chamado.id]);
  useDeTempoEmTempo(buscar, 5000);
  const mandar = async (texto: string) => {
    let foi = false;
    await enviar(async () => { setMensagens(await api.responder(chamado.id, texto)); foi = true; });
    return foi;
  };
  return (
    <PaginaDeConversa titulo={chamado.nome} detalhe={chamado.lugar ?? 'Está no evento'} voltar={onVoltar} prontas={mensagens.some((mensagem) => mensagem.daEquipe) ? [] : PRONTAS}
      mensagens={mensagens.map(({ id, texto, daEquipe }) => ({ id, texto, minha: daEquipe }))} erro={erro} mandando={enviando} aoMandar={mandar} />
  );
}
