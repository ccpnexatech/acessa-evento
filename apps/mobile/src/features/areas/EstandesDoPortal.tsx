/** Nível calculado, estandes do expositor e a escolha de um estande livre. */
import { useState } from 'react';
import { Botao, Secao } from '@acessa-evento/ui';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './CartaoDeArea';
import { EscolhaDeEstande } from './EscolhaDeEstande';
import type { EstandeDoMapa, Portal } from './modelo';
import { linhasDoEstande, linhasDoNivel, tituloDoNivel } from './portal';
import type { AcaoDoPortal } from './useAcaoDoPortal';

interface PropsEstandes {
  readonly api: ApiAreas;
  readonly id: string;
  readonly portal: Portal;
  readonly livres: readonly EstandeDoMapa[];
  readonly responsavel: boolean;
  readonly acao: AcaoDoPortal;
}

export function EstandesDoPortal({ api, id, portal, livres, responsavel, acao }: PropsEstandes) {
  const [escolhendo, setEscolhendo] = useState(false);
  return (
    <Secao titulo="Estandes e nível">
      <CartaoDeArea titulo={tituloDoNivel(portal.resumo)} linhas={linhasDoNivel(portal.resumo)} />
      {portal.estandes.map((estande) => (
        <CartaoDeArea key={estande.id} titulo={`Estande ${estande.codigo}`} linhas={linhasDoEstande(estande)}>
          {responsavel && estande.situacao === 'reservado' ? (
            <Botao variante="texto" rotulo={`Desistir do estande ${estande.codigo}`} carregando={acao.ocupado === estande.id}
              onPress={() => void acao.fazer(estande.id, () => api.liberar(id, estande.id), `Você desistiu do estande ${estande.codigo}.`)} />
          ) : null}
        </CartaoDeArea>
      ))}
      {responsavel && !escolhendo ? <Botao variante="secundario" rotulo="Escolher estande" onPress={() => setEscolhendo(true)} /> : null}
      {escolhendo ? <EscolhaDeEstande api={api} id={id} livres={livres} acao={acao} onFechar={() => setEscolhendo(false)} /> : null}
    </Secao>
  );
}
