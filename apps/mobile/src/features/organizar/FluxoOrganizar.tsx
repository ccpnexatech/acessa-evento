/**
 * "Montar meu evento" (G1 do design): quem organiza, o evento e a
 * acessibilidade. Cria a organização (se for nova), o evento em rascunho
 * e já grava os recursos oferecidos. Recebe a API por parâmetro.
 */
import { useEffect, useState } from 'react';
import type { ApiMontar } from './api';
import { EtapaAcessibilidade } from './EtapaAcessibilidade';
import { EtapaCriado } from './EtapaCriado';
import { EtapaEvento } from './EtapaEvento';
import { EtapaOrganizacao } from './EtapaOrganizacao';
import { RASCUNHO_VAZIO, capaDoRascunho, dataIso, errosDaCapa, errosDaOrganizacao, errosDoEvento, podeCriarEm, slugDoNome, termosDoTexto } from './modelo';
import type { Erros, OrganizacaoMinha, RascunhoEvento } from './modelo';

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
  const [organizacoes, setOrganizacoes] = useState<OrganizacaoMinha[]>([]);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [criado, setCriado] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    void api.organizacoes().then((lista) => {
      if (!vivo) return;
      const minhas = lista.filter(podeCriarEm);
      setOrganizacoes(minhas);
      const primeira = minhas[0];
      if (primeira) setRascunho((atual) => ({ ...atual, organizacaoId: primeira.id }));
    }).catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [api]);

  const mudar = (parte: Partial<RascunhoEvento>) => setRascunho((atual) => ({ ...atual, ...parte }));
  const seguir = (encontrados: Erros, para: Passo) => {
    setErros(encontrados);
    if (!Object.keys(encontrados).length) setPasso(para);
  };

  const criar = async () => {
    const inicio = dataIso(rascunho.inicio);
    const fim = dataIso(rascunho.fim);
    const tipo = rascunho.tipo;
    // O passo do evento só deixa seguir com tudo válido; isto só acalma o tipo.
    if (enviando || !inicio || !fim || !tipo) return;
    setErroEnvio(null);
    setEnviando(true);
    try {
      const organizacaoId = rascunho.organizacaoId ?? await api.criarOrganizacao(rascunho.nomeOrganizacao.trim());
      // Se o evento falhar depois, a organização nova já existe: na próxima tentativa, ela aparece na lista.
      if (!rascunho.organizacaoId) {
        setOrganizacoes((lista) => [...lista, { id: organizacaoId, nome: rascunho.nomeOrganizacao.trim(), papeis: ['dono'] }]);
        mudar({ organizacaoId });
      }
      const slug = await api.criarEvento(organizacaoId, {
        nome: rascunho.nome.trim(),
        slug: slugDoNome(rascunho.nome, inicio.slice(0, 4)),
        inicio,
        fim,
        local: rascunho.local.trim(),
        tipo,
        termos: termosDoTexto(rascunho.termos),
      });
      const descricao = rascunho.descricao.trim();
      const capa = capaDoRascunho(rascunho);
      if (rascunho.recursos.length || descricao || capa) {
        await api.completar(slug, { recursosOferecidos: rascunho.recursos, ...(descricao ? { descricao } : {}), ...(capa ?? {}) });
      }
      setCriado(slug);
      setPasso('criado');
    } catch (erro) {
      setErroEnvio(erro instanceof Error && erro.message ? erro.message : 'Não deu para criar agora. Confira a internet e tente de novo.');
    } finally {
      setEnviando(false);
    }
  };

  const comum = { rascunho, erros, mudar };
  switch (passo) {
    case 'organizacao':
      return <EtapaOrganizacao {...comum} organizacoes={organizacoes} onVoltar={onSair} onContinuar={() => seguir(errosDaOrganizacao(rascunho), 'evento')} />;
    case 'evento':
      return <EtapaEvento {...comum} onVoltar={() => setPasso('organizacao')} onContinuar={() => seguir(errosDoEvento(rascunho, hoje), 'acessibilidade')} />;
    case 'acessibilidade':
      return <EtapaAcessibilidade {...comum} enviando={enviando} erroEnvio={erroEnvio} onVoltar={() => setPasso('evento')} onContinuar={() => {
        // A capa é conferida antes de criar: nada vai para a API com foto sem descrição.
        const encontrados = errosDaCapa(rascunho);
        setErros(encontrados);
        if (!Object.keys(encontrados).length) void criar();
      }} />;
    case 'criado':
      return <EtapaCriado nome={rascunho.nome.trim()} onAbrirPainel={() => criado && onPainel(criado)} onConcluir={onSair} />;
  }
}
