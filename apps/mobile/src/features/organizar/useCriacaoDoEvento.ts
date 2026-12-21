/**
 * Cria a organização (se for nova), o evento em rascunho e grava o
 * complemento. Guarda o "enviando", o erro e o endereço do evento criado.
 */
import { useState } from 'react';
import type { ApiMontar } from './api';
import type { OrganizacaoMinha, RascunhoEvento } from './modelo';
import { complementoDoEvento, mensagemDaFalhaAoCriar, novoEvento } from './pedido';

interface Ganchos {
  /** A organização nova já existe mesmo se o evento falhar: entra na lista para a próxima tentativa. */
  readonly aoCriarOrganizacao: (organizacao: OrganizacaoMinha) => void;
  readonly aoCriar: (slug: string) => void;
}

export function useCriacaoDoEvento(api: ApiMontar, { aoCriarOrganizacao, aoCriar }: Ganchos) {
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const criar = async (rascunho: RascunhoEvento) => {
    const evento = novoEvento(rascunho);
    if (enviando || !evento) return;
    setErroEnvio(null);
    setEnviando(true);
    try {
      const nomeOrganizacao = rascunho.nomeOrganizacao.trim();
      const organizacaoId = rascunho.organizacaoId ?? await api.criarOrganizacao(nomeOrganizacao);
      if (!rascunho.organizacaoId) aoCriarOrganizacao({ id: organizacaoId, nome: nomeOrganizacao, papeis: ['dono'] });
      const slug = await api.criarEvento(organizacaoId, evento);
      const complemento = complementoDoEvento(rascunho);
      if (complemento) await api.completar(slug, complemento);
      aoCriar(slug);
    } catch (falha) {
      setErroEnvio(mensagemDaFalhaAoCriar(falha));
    } finally {
      setEnviando(false);
    }
  };
  return { enviando, erroEnvio, criar };
}
