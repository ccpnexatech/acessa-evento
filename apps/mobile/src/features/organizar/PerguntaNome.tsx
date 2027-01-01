/** A primeira pergunta: como se chama e que tipo de evento é. */
import { CampoTexto, GradeDeOpcoes, MensagemErro } from '@acessa-evento/ui';
import type { TipoEvento } from '../../shared/vitrine/vocabulario';
import type { PropsPasso } from './MolduraDoPasso';

/** Seis tipos do jeito que as pessoas falam; "Outro" é um encontro. */
const TIPOS_PARA_CRIAR: readonly { valor: TipoEvento; rotulo: string }[] = [
  { valor: 'congresso', rotulo: 'Congresso' }, { valor: 'feira', rotulo: 'Feira ou exposição' }, { valor: 'curso', rotulo: 'Curso ou palestra' },
  { valor: 'show', rotulo: 'Festa ou show' }, { valor: 'esporte', rotulo: 'Corrida ou jogo' }, { valor: 'encontro', rotulo: 'Outro' },
];

export const PerguntaNome = ({ rascunho, erros, mudar }: PropsPasso) => (
  <>
    <CampoTexto rotulo="Nome do evento" rotuloNoTitulo placeholder="Escreva o nome" value={rascunho.nome} onChangeText={(texto) => mudar({ nome: texto })} erro={erros.nome ?? null} maxLength={120} />
    <GradeDeOpcoes rotulo="Que tipo de evento é" opcoes={TIPOS_PARA_CRIAR} escolhida={rascunho.tipo} aoEscolher={(tipo) => mudar({ tipo: tipo as TipoEvento })} />
    <MensagemErro texto={erros.tipo ?? null} />
  </>
);
