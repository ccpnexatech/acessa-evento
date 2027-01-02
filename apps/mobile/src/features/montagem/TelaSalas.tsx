/** As salas: cada uma com a cor dela na programação, onde fica, quantas pessoas cabem e como se chega (ADR 0060). */
import { useState } from 'react';
import { CartaoDaSala, Paragrafo } from '@acessa-evento/ui';
import { FolhaDaSala } from './FolhaDaSala';
import type { Sala } from './modelo';
import { PaginaDaPeca } from './PaginaDaPeca';
import { usePrograma } from './usePrograma';

const detalheDa = ({ local, capacidade, acessibilidade }: Sala): string => [local, capacidade ? `${capacidade} lugares` : '', acessibilidade].filter(Boolean).join('. ') || 'Falta dizer onde fica';

export function TelaSalas({ onVoltar }: { readonly onVoltar: () => void }) {
  const { salas, atividades } = usePrograma();
  const [aberta, setAberta] = useState<Sala | 'nova' | null>(null);
  const usos = (sala: Sala) => atividades.filter(({ salaId }) => salaId === sala.id).length;
  return (
    <PaginaDaPeca tela="salas" titulo="Salas" voltar={onVoltar} vazia={!salas.length} novo={{ rotulo: 'Nova sala', abrir: () => setAberta('nova') }}
      folha={aberta ? <FolhaDaSala sala={aberta === 'nova' ? null : aberta} usos={aberta === 'nova' ? 0 : usos(aberta)} aoFechar={() => setAberta(null)} /> : null}>
      {salas.length ? null : <Paragrafo secundario>Se tudo acontece no mesmo lugar, você não precisa de salas.</Paragrafo>}
      {salas.map((sala, ordem) => {
        const quantas = usos(sala);
        return <CartaoDaSala key={sala.id} nome={sala.nome} detalhe={detalheDa(sala)} usos={quantas ? `${quantas} ${quantas === 1 ? 'atividade' : 'atividades'}` : ''} ordem={ordem} onPress={() => setAberta(sala)} />;
      })}
    </PaginaDaPeca>
  );
}
