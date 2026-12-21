/**
 * "Montar meu evento" (G1 do design): quem organiza, o evento e a
 * acessibilidade. Cria a organização (se for nova), o evento em rascunho
 * e já grava os recursos oferecidos. Recebe a API por parâmetro.
 */
import { useState } from 'react';
import type { ApiMontar } from './api';
import { EtapaAcessibilidade } from './EtapaAcessibilidade';
import { EtapaCriado } from './EtapaCriado';
import { EtapaEvento } from './EtapaEvento';
import { EtapaOrganizacao } from './EtapaOrganizacao';
import { RASCUNHO_VAZIO } from './modelo';
import { errosDaOrganizacao, errosDoEvento } from './validacao';
import { errosDaCapa } from './capa';
import type { Erros } from './validacao';
import type { RascunhoEvento } from './modelo';
import { semErros } from './pedido';
import { useCriacaoDoEvento } from './useCriacaoDoEvento';
import { useMinhasOrganizacoes } from './useMinhasOrganizacoes';

type Passo = 'organizacao' | 'evento' | 'acessibilidade' | 'criado';

interface Props {
  readonly api: ApiMontar;
  readonly onPainel: (slug: string) => void;
  readonly onSair: () => void;
  /** Data de hoje (AAAA-MM-DD); os testes fixam. */
  readonly hoje?: string;
}

const hojeEm = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());

export function FluxoOrganizar({ api, onPainel, onSair, hoje = hojeEm() }: Props) {
  const [passo, setPasso] = useState<Passo>('organizacao');
  const [rascunho, setRascunho] = useState<RascunhoEvento>(RASCUNHO_VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [criado, setCriado] = useState<string | null>(null);
  const mudar = (parte: Partial<RascunhoEvento>) => setRascunho((atual) => ({ ...atual, ...parte }));
  const { organizacoes, incluir } = useMinhasOrganizacoes(api, setRascunho);
  const criacao = useCriacaoDoEvento(api, {
    aoCriarOrganizacao: (organizacao) => { incluir(organizacao); mudar({ organizacaoId: organizacao.id }); },
    aoCriar: (slug) => { setCriado(slug); setPasso('criado'); },
  });
  /** Confere o passo; sem erros, faz o que vem depois. */
  const conferir = (encontrados: Erros, depois: () => void) => {
    setErros(encontrados);
    if (semErros(encontrados)) depois();
  };
  const comum = { rascunho, erros, mudar };
  switch (passo) {
    case 'organizacao':
      return <EtapaOrganizacao {...comum} organizacoes={organizacoes} onVoltar={onSair} onContinuar={() => conferir(errosDaOrganizacao(rascunho), () => setPasso('evento'))} />;
    case 'evento':
      return <EtapaEvento {...comum} onVoltar={() => setPasso('organizacao')} onContinuar={() => conferir(errosDoEvento(rascunho, hoje), () => setPasso('acessibilidade'))} />;
    case 'acessibilidade':
      // A capa é conferida antes de criar: nada vai para a API com foto sem descrição.
      return <EtapaAcessibilidade {...comum} enviando={criacao.enviando} erroEnvio={criacao.erroEnvio} onVoltar={() => setPasso('evento')}
        onContinuar={() => conferir(errosDaCapa(rascunho), () => void criacao.criar(rascunho))} />;
    case 'criado':
      return <EtapaCriado nome={rascunho.nome.trim()} onAbrirPainel={() => criado && onPainel(criado)} onConcluir={onSair} />;
  }
}
