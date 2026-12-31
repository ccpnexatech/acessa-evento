/**
 * Criar um evento em quatro perguntas (ADR 0056): nome, dia, lugar e vagas. O
 * ingresso se preenche em cima a cada resposta. O resto (programação, kit,
 * certificado) fica para o painel do evento, só para quem precisa.
 */
import { useCallback, useState } from 'react';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import type { ApiMontar } from './api';
import { MolduraDoPasso } from './MolduraDoPasso';
import { RASCUNHO_VAZIO } from './modelo';
import type { RascunhoEvento } from './modelo';
import { errosDaPergunta, PERGUNTAS } from './passos';
import { semErros } from './pedido';
import { PerguntaDia, PerguntaLugar, PerguntaNome, PerguntaVagas } from './perguntas';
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

export function FluxoOrganizar({ api, nomeDaPessoa = '', onPainel, onSair, hoje = hojeEmFortaleza() }: Props) {
  const [passo, setPasso] = useState(0);
  const [rascunho, setRascunho] = useState<RascunhoEvento>({ ...RASCUNHO_VAZIO, nomeOrganizacao: nomeDaPessoa });
  const [erros, setErros] = useState<Erros>({});
  const mudar = useCallback((parte: Partial<RascunhoEvento>) => setRascunho((atual) => ({ ...atual, ...parte })), []);
  const { organizacoes, incluir } = useOrganizacoes(api, mudar);
  const criacao = useCriacaoDoEvento(api, { aoCriarOrganizacao: (organizacao) => { incluir(organizacao); mudar({ organizacaoId: organizacao.id }); }, aoCriar: onPainel });
  const ultimo = passo === PERGUNTAS.length - 1;
  const continuar = () => {
    const encontrados = errosDaPergunta(passo, rascunho, hoje);
    setErros(encontrados);
    if (!semErros(encontrados)) return;
    if (ultimo) void criacao.criar(rascunho);
    else setPasso(passo + 1);
  };
  const comum = { rascunho, erros, mudar };
  return (
    <MolduraDoPasso pergunta={PERGUNTAS[passo] ?? ''} passo={passo + 1} total={PERGUNTAS.length} rascunho={rascunho} acao={ultimo ? 'Criar evento' : 'Continuar'}
      enviando={criacao.enviando} erro={criacao.erroEnvio} onContinuar={continuar} onVoltar={() => (passo ? setPasso(passo - 1) : onSair())}>
      {passo === 0 ? <PerguntaNome {...comum} /> : null}
      {passo === 1 ? <PerguntaDia {...comum} /> : null}
      {passo === 2 ? <PerguntaLugar {...comum} /> : null}
      {ultimo ? <PerguntaVagas {...comum} organizacoes={organizacoes} /> : null}
    </MolduraDoPasso>
  );
}
