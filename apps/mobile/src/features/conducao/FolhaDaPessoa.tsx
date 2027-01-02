/** O ingresso de uma pessoa: mandar de novo ou devolver, com a confirmação na mesma folha. */
import { useState } from 'react';
import { FolhaQueSobe } from '@acessa-evento/ui';
import { diaEMes } from '../../shared/evento/datas';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao } from './api';
import { precoDa } from './modelo';
import type { PessoaDoEvento } from './modelo';

interface Props {
  readonly slug: string;
  readonly pessoa: PessoaDoEvento;
  readonly api: Pick<ApiConducao, 'reenviar' | 'devolver'>;
  readonly aoMudar: () => void;
  readonly aoFechar: () => void;
}

export function FolhaDaPessoa({ slug, pessoa, api, aoMudar, aoFechar }: Props) {
  const [mandou, setMandou] = useState(false);
  const [devolvendo, setDevolvendo] = useState(false);
  const { enviando, erro, enviar } = useEnvio();
  const { id, nome, tipo, valorCentavos, compradoEm, devolvido, entrou } = pessoa;
  const preco = precoDa(pessoa);
  const rotulo = valorCentavos ? `Devolver ${preco}` : 'Devolver o ingresso';
  const comum = { onFechar: aoFechar, carregando: enviando, erro };
  if (devolvido) return <FolhaQueSobe {...comum} titulo={nome} texto={`${valorCentavos ? `${preco} devolvidos. ` : ''}O ingresso não vale mais.`} botao="Fechar" aoConfirmar={aoFechar} />;
  if (devolvendo) {
    return (
      <FolhaQueSobe {...comum} titulo={`${rotulo}?`} texto={`${valorCentavos ? `${nome} recebe pelo mesmo jeito que pagou. ` : ''}O ingresso de ${nome} deixa de valer, e a vaga abre para outra pessoa.`} botao={rotulo}
        aoConfirmar={() => void enviar(async () => { await api.devolver(id); aoMudar(); aoFechar(); })} outro="Voltar" aoOutro={() => setDevolvendo(false)} />
    );
  }
  return (
    <FolhaQueSobe {...comum} titulo={nome} texto={`${tipo}, ${preco}. ${valorCentavos ? 'Comprou' : 'Pegou o ingresso'} em ${diaEMes(compradoEm.slice(0, 10), hojeEmFortaleza())}.${entrou ? ' Já entrou no evento.' : ''}`}
      botao={mandou ? 'Ingresso mandado de novo' : 'Mandar o ingresso de novo'} aoConfirmar={() => void enviar(async () => { await api.reenviar(slug, id); setMandou(true); })} {...(entrou ? {} : { tirar: rotulo, aoTirar: () => setDevolvendo(true) })} />
  );
}
