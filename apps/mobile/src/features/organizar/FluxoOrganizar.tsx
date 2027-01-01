/**
 * Criar um evento (ADR 0058): o nome numa tela só e, depois, a lista do que
 * falta: dia, lugar e vagas, na ordem que a pessoa quiser. O ingresso se preenche em cima. O resto (programação, kit,
 * certificado) fica para o painel do evento, só para quem precisa.
 */
import { useCallback, useState } from 'react';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import type { ApiMontar } from './api';
import { MolduraDoPasso } from './MolduraDoPasso';
import { RASCUNHO_VAZIO } from './modelo';
import type { RascunhoEvento } from './modelo';
import { MontarEvento } from './MontarEvento';
import { errosDaPergunta, PERGUNTAS } from './passos';
import { semErros } from './pedido';
import { PerguntaDia, PerguntaLugar, PerguntaVagas } from './perguntas';
import { PerguntaNome } from './PerguntaNome';
import { useCriacaoDoEvento } from './useCriacaoDoEvento';
import { useOrganizacoes } from './useOrganizacoes';
import type { Erros } from './validacao';

interface Props {
  readonly api: ApiMontar;
  /** Nome da pessoa: quem organiza sozinho não precisa escrever de novo. */
  readonly nomeDaPessoa?: string;
  readonly onPainel: (slug: string) => void;
  readonly onSair: () => void;
  /** Data de hoje (AAAA-MM-DD); os testes fixam. */
  readonly hoje?: string;
}

/** Zero é o nome; `montar` é a lista; de 1 a 3, cada pergunta aberta pela lista. */
type Passo = number | 'montar';

export function FluxoOrganizar({ api, nomeDaPessoa = '', onPainel, onSair, hoje = hojeEmFortaleza() }: Props) {
  const [passo, setPasso] = useState<Passo>(0);
  const [rascunho, setRascunho] = useState<RascunhoEvento>({ ...RASCUNHO_VAZIO, nomeOrganizacao: nomeDaPessoa });
  const [erros, setErros] = useState<Erros>({});
  const mudar = useCallback((parte: Partial<RascunhoEvento>) => setRascunho((atual) => ({ ...atual, ...parte })), []);
  const { organizacoes, incluir } = useOrganizacoes(api, mudar);
  const criacao = useCriacaoDoEvento(api, { aoCriarOrganizacao: (organizacao) => { incluir(organizacao); mudar({ organizacaoId: organizacao.id }); }, aoCriar: onPainel });
  if (passo === 'montar') {
    return <MontarEvento rascunho={rascunho} hoje={hoje} enviando={criacao.enviando} erro={criacao.erroEnvio} onAbrir={(pergunta) => { setErros({}); setPasso(pergunta); }} onCriar={() => void criacao.criar(rascunho)} onFechar={onSair} />;
  }
  const continuar = () => {
    const encontrados = errosDaPergunta(passo, rascunho, hoje);
    setErros(encontrados);
    if (semErros(encontrados)) setPasso('montar');
  };
  const comum = { rascunho, erros, mudar };
  return (
    <MolduraDoPasso pergunta={PERGUNTAS[passo] ?? ''} rascunho={rascunho} fecha={passo === 0} acao={passo ? 'Pronto' : 'Criar'} enviando={false} erro={null} onContinuar={continuar} onVoltar={() => (passo ? setPasso('montar') : onSair())}>
      {passo === 0 ? <PerguntaNome {...comum} /> : null}
      {passo === 1 ? <PerguntaDia {...comum} /> : null}
      {passo === 2 ? <PerguntaLugar {...comum} /> : null}
      {passo === 3 ? <PerguntaVagas {...comum} organizacoes={organizacoes} /> : null}
    </MolduraDoPasso>
  );
}
