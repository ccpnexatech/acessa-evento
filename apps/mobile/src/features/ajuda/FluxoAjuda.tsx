/** A Ajuda e o que sai dela: a conversa com a equipe e a página de quem está vindo. Fora dos dias do evento, só as respostas prontas. */
import { useState } from 'react';
import { ComFolha } from '@acessa-evento/ui';
import type { ApiChamados } from '../../shared/chamados/api';
import { nomesDasAjudas } from '../../shared/vitrine/interesses';
import type { Interesses } from '../../shared/vitrine/interesses';
import { AjudaAgora } from './AjudaAgora';
import { AlguemVem } from './AlguemVem';
import { ConversaComAEquipe } from './ConversaComAEquipe';
import { FolhaOndeEstou } from './FolhaOndeEstou';
import { TelaAjuda } from './TelaAjuda';
import type { PropsDaAjuda } from './TelaAjuda';
import { useChamado } from './useChamado';

interface Props extends Omit<PropsDaAjuda, 'agora'> {
  readonly api: ApiChamados;
  /** O evento de hoje em que a pessoa tem ingresso. */
  readonly evento: { readonly slug: string; readonly nome: string } | null;
  readonly interesses: Interesses | undefined;
}

export function FluxoAjuda({ api, evento, interesses, ...ajuda }: Props) {
  const chamado = useChamado(api, evento?.slug ?? null);
  const [conversando, setConversando] = useState(false);
  const [chamando, setChamando] = useState(false);
  const chamar = async (lugar: string) => { if (await chamado.chamar(lugar, interesses?.recursos ?? [])) { setChamando(false); setConversando(false); } };
  if (chamado.chamado?.lugar) return <AlguemVem chamado={chamado.chamado} onVoltar={ajuda.onVoltar} onEncerrar={() => void chamado.encerrar()} />;
  return (
    <ComFolha folha={chamando ? <FolhaOndeEstou lugares={chamado.lugares} ajudas={nomesDasAjudas(interesses)} enviando={chamado.enviando} erro={chamado.erro} onChamar={(lugar) => void chamar(lugar)} onFechar={() => setChamando(false)} /> : null}>
      {conversando && evento
        ? <ConversaComAEquipe evento={evento.nome} chamado={chamado} onChamar={() => setChamando(true)} onVoltar={() => setConversando(false)} />
        : <TelaAjuda {...ajuda} agora={evento ? <AjudaAgora onChamar={() => setChamando(true)} onEscrever={() => setConversando(true)} /> : null} />}
    </ComFolha>
  );
}
