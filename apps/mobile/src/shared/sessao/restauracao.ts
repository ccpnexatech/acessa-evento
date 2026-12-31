/**
 * Como a sessão volta quando o app abre, e o que sai do aparelho quando a
 * pessoa sai. Funções sem React: o provedor só guarda o resultado.
 */
import { falhaTemporaria } from '../api/cliente';
import { lerJson } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';
import { EVENTO_SLUG } from '../config';
import { relator } from '../erros/monitoramento';
import type { ApiAcesso, Conta } from './api';
import type { ArmazenamentoSessao } from './armazenamento';
import { apagarDadosDaEquipe } from './dadosDaEquipe';

export type EstadoSessao = { readonly tipo: 'carregando' } | { readonly tipo: 'anonimo' } | { readonly tipo: 'logado'; readonly conta: Conta };

export const CHAVE_CONTA = 'conta';
const ANONIMO: EstadoSessao = { tipo: 'anonimo' };

export async function restaurarSessao(api: Pick<ApiAcesso, 'obterConta'>, sessao: ArmazenamentoSessao, cofre: Cofre): Promise<EstadoSessao> {
  // Se o Keychain falhar (aparelho bloqueado no boot, app sem entitlement),
  // a pessoa entra de novo. Sem isso, a tela ficava em branco para sempre.
  const token = await sessao.ler().catch((falha: unknown) => {
    relator().capturar(falha, { etiquetas: { origem: 'sessao' } });
    return null;
  });
  if (!token) return ANONIMO;
  try {
    const conta = await api.obterConta();
    if (conta.primeiroAcessoPendente) return ANONIMO;
    await cofre.gravar(CHAVE_CONTA, JSON.stringify(conta));
    return { tipo: 'logado', conta };
  } catch (falha) {
    // Sem internet ou com o servidor ocupado, quem já entrou continua: a agenda e o ingresso funcionam offline.
    if (falhaTemporaria(falha)) {
      const salva = await lerJson<Conta>(cofre, CHAVE_CONTA);
      return salva ? { tipo: 'logado', conta: salva } : ANONIMO;
    }
    await sessao.apagar();
    await cofre.apagar(CHAVE_CONTA);
    return ANONIMO;
  }
}

/**
 * Apaga token, conta, favoritos, ingressos e credenciais. As listas da equipe
 * têm nomes e pedidos de acessibilidade: nada fica no aparelho depois de sair,
 * nem as do leitor por ponto (relatório F1). Quem chama avisa antes se houver
 * fila pendente (U4).
 */
export async function limparAparelho(sessao: ArmazenamentoSessao, cofre: Cofre): Promise<void> {
  await sessao.apagar();
  // A pessoa pode ter favoritos em cada evento com ingresso: todos saem do aparelho junto com ela.
  const ingressos = await lerJson<{ evento?: { slug?: string } }[]>(cofre, 'ingressos');
  const eventos = Array.isArray(ingressos) ? ingressos.flatMap((ingresso) => ingresso.evento?.slug ?? []) : [];
  for (const chave of [CHAVE_CONTA, ...[EVENTO_SLUG, ...eventos].map((slug) => `favoritos-${slug}`), 'ingressos', 'credenciais']) await cofre.apagar(chave);
  await apagarDadosDaEquipe(cofre);
}
