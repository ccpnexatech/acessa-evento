/** O ingresso de uma pessoa: mandar de novo por e-mail ou devolver, com confirmação. */
import { useState } from 'react';
import { Aviso, Botao, ConfirmacaoDestrutiva, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { quando } from '../../shared/formato';
import type { ApiConducao } from './api';
import { situacaoDaPessoa } from './LinhaDaPessoa';
import type { PessoaDoEvento } from './modelo';

interface Props {
  readonly slug: string;
  readonly pessoa: PessoaDoEvento;
  readonly api: Pick<ApiConducao, 'reenviar' | 'devolver'>;
  readonly onMudou: () => void;
  readonly onVoltar: () => void;
}

export function FolhaDaPessoa({ slug, pessoa, api, onMudou, onVoltar }: Props) {
  const reenvio = useEnvio();
  const devolucao = useEnvio();
  const [enviado, setEnviado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const devolver = () => { setConfirmar(false); void devolucao.enviar(async () => { await api.devolver(pessoa.id); onMudou(); onVoltar(); }); };
  return (
    <Tela titulo={pessoa.nome} voltar={onVoltar}>
      <Paragrafo>{`${situacaoDaPessoa(pessoa)}. Pegou o ingresso ${quando(pessoa.compradoEm, Date.now())}.`}</Paragrafo>
      {enviado ? <Aviso tom="sucesso" titulo="E-mail enviado">Ele diz como abrir o ingresso no app.</Aviso> : null}
      {pessoa.devolvido ? null : <Botao variante="secundario" icone="compartilhar" rotulo="Mandar o ingresso de novo" carregando={reenvio.enviando} onPress={() => void reenvio.enviar(async () => { await api.reenviar(slug, pessoa.id); setEnviado(true); })} />}
      {pessoa.devolvido || pessoa.entrou ? null : <Botao variante="texto" rotulo="Devolver o ingresso" carregando={devolucao.enviando} onPress={() => setConfirmar(true)} />}
      <MensagemErro texto={reenvio.erro ?? devolucao.erro} />
      <ConfirmacaoDestrutiva visivel={confirmar} titulo={`Devolver o ingresso de ${pessoa.nome}?`} mensagem="O ingresso deixa de valer e a vaga vai para a próxima pessoa da lista de espera." rotuloConfirmar="Devolver" onCancelar={() => setConfirmar(false)} onConfirmar={devolver} />
    </Tela>
  );
}
