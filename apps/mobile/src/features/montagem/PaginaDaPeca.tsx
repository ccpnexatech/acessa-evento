/** A moldura das telas de dentro do evento: o título, o "?" que mostra como funciona, o convite da primeira vez, o botão no pé e a folha por cima. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Botao, BotaoRedondo, CartaoComoFunciona, ComFolha, ComoFunciona, MensagemErro, Tela } from '@acessa-evento/ui';
import { guiaDa } from './textos';
import { useMontagem } from './ProvedorDaMontagem';

interface Props {
  /** O nome da tela na rota; acha a demonstração. */
  readonly tela: string;
  readonly titulo: string;
  readonly texto?: string;
  readonly voltar: () => void;
  /** Ainda não tem nada: convida a ver como funciona. */
  readonly vazia: boolean;
  /** O botão principal; também é o que a demonstração oferece no fim. */
  readonly novo?: { readonly rotulo: string; readonly abrir: () => void; readonly escondido?: boolean };
  readonly acao?: ReactNode;
  readonly folha: ReactNode;
  readonly children: ReactNode;
}

export function PaginaDaPeca({ tela, titulo, texto, voltar, vazia, novo, acao, folha, children }: Props) {
  const { evento, falha, guias } = useMontagem();
  const [vendo, setVendo] = useState(false);
  const guia = guiaDa(tela);
  const fechar = () => { guias.marcar(tela); setVendo(false); };
  const demonstracao = vendo && guia
    ? <ComoFunciona guia={guia} arte={evento.arte} tipo={evento.tipo} botao={novo ? 'Fazer o meu' : 'Entendi'} aoFechar={fechar} aoSeguir={() => { fechar(); novo?.abrir(); }} /> : null;
  return (
    <ComFolha folha={demonstracao ?? folha}>
      <Tela titulo={titulo} {...(texto ? { texto } : {})} voltar={voltar} rodape={novo && !novo.escondido ? <><MensagemErro texto={falha} /><Botao rotulo={novo.rotulo} onPress={novo.abrir} /></> : undefined}
        acao={<>{acao}{guia ? <BotaoRedondo icone="ajuda" rotulo="Como funciona" onPress={() => setVendo(true)} /> : null}</>}>
        {guia && vazia && guias.convidar(tela) ? <CartaoComoFunciona arte={evento.arte} tipo={evento.tipo} segundos={guia.campos.length * 3} onPress={() => setVendo(true)} /> : null}
        {children}
        {!novo || novo.escondido ? <MensagemErro texto={falha} /> : null}
      </Tela>
    </ComFolha>
  );
}
