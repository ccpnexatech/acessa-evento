/** O contrato do expositor: ler, marcar que leu e assinar dentro do app. */
import { useState } from 'react';
import { Botao, CaixaMarcar, Paragrafo, Secao, Texto } from '@acessa-evento/ui';
import { reais } from '../../shared/formato';
import type { ApiAreas } from './api';
import { CartaoDeArea } from './CartaoDeArea';
import type { Portal } from './modelo';
import { contratoAtual, podeAssinar } from './portal';
import type { AcaoDoPortal } from './useAcaoDoPortal';

interface PropsContrato {
  readonly api: ApiAreas;
  readonly portal: Portal;
  readonly responsavel: boolean;
  readonly acao: AcaoDoPortal;
}

export function ContratoDoPortal({ api, portal, responsavel, acao }: PropsContrato) {
  const [leu, setLeu] = useState(false);
  const [textoAberto, setTextoAberto] = useState(false);
  const contrato = contratoAtual(portal.contratos);
  if (!contrato) return <Secao titulo="Contrato"><Paragrafo>A organização ainda não enviou o contrato.</Paragrafo></Secao>;
  const assinado = contrato.situacao === 'assinado';
  return (
    <Secao titulo="Contrato">
      <CartaoDeArea titulo={assinado ? 'Contrato assinado' : 'Contrato aguardando assinatura'}
        linhas={[reais(contrato.valorCentavos), contrato.via === 'aceite_no_app' ? null : 'A assinatura deste contrato é feita fora do app; a organização registra aqui.']}>
        <Botao variante="texto" rotulo={textoAberto ? 'Esconder o texto do contrato' : 'Ler o contrato'} onPress={() => setTextoAberto((aberto) => !aberto)} />
        {textoAberto ? <Texto variante="corpo">{contrato.corpo}</Texto> : null}
        {podeAssinar(contrato, responsavel) ? (
          <>
            <CaixaMarcar rotulo="Li o contrato e concordo" marcado={leu} onMudar={setLeu} />
            <Botao rotulo="Assinar" rotuloCarregando="Assinando…" desabilitado={!leu} carregando={acao.ocupado === contrato.id}
              onPress={() => void acao.fazer(contrato.id, () => api.assinar(contrato.id), 'Contrato assinado. Seus estandes reservados agora são seus.')} />
          </>
        ) : null}
      </CartaoDeArea>
    </Secao>
  );
}
