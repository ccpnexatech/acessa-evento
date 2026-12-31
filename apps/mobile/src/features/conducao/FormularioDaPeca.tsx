/** Criar ou mudar um item da peça (ou um ajuste do evento). Apagar pede confirmação. */
import { useState } from 'react';
import { Botao, ConfirmacaoDestrutiva, MensagemErro, Tela } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { Item, Valores } from './api';
import type { Opcao } from './campos';
import { CampoDaPeca } from './CampoDaPeca';
import type { Peca } from './pecas';
import { useFormulario } from './useFormulario';

interface Props {
  readonly peca: Peca;
  readonly nomeDoEvento: string;
  /** O que já existe; nulo para criar. */
  readonly origem: Item | Valores | null;
  readonly opcoesDe: (lista: string) => Promise<readonly Opcao[]>;
  readonly onSalvar: (valores: Valores) => Promise<void>;
  readonly onApagar?: () => Promise<void>;
  readonly onVoltar: () => void;
}

export function FormularioDaPeca({ peca, nomeDoEvento, origem, opcoesDe, onSalvar, onApagar, onVoltar }: Props) {
  const relacao = peca.campos.find((campo) => campo.lista)?.lista;
  const { dados: relacionadas } = useCarga(async () => (relacao ? opcoesDe(relacao) : []), [relacao]);
  const { formulario, erros, mudar, enviar, enviando, erro } = useFormulario(peca, origem, onSalvar);
  const [apagando, setApagando] = useState(false);
  const titulo = origem === null ? (peca.novo ?? peca.titulo) : peca.titulo;
  return (
    <Tela titulo={titulo} voltar={onVoltar} rodape={<Botao rotulo="Salvar" rotuloCarregando="Salvando…" carregando={enviando} onPress={enviar} />}>
      {peca.campos.map((campo) => (
        <CampoDaPeca key={campo.nome} campo={campo} valor={formulario[campo.nome] ?? ''} erro={erros[campo.nome] ?? null} nomeDoEvento={nomeDoEvento}
          opcoes={campo.lista ? (relacionadas ?? []) : (campo.opcoes ?? [])} onMudar={(valor) => mudar(campo.nome, valor)} />
      ))}
      <MensagemErro texto={erro} />
      {onApagar && origem ? <Botao variante="texto" icone="excluir" rotulo="Apagar" onPress={() => setApagando(true)} /> : null}
      {onApagar ? <ConfirmacaoDestrutiva visivel={apagando} titulo="Apagar?" mensagem="Some da página do evento. Não dá para desfazer." rotuloConfirmar="Apagar" onCancelar={() => setApagando(false)} onConfirmar={() => { setApagando(false); void onApagar(); }} /> : null}
    </Tela>
  );
}
