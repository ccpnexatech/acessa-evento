/** Criar o evento só com o nome e o tipo: ele nasce como rascunho, sem dia e sem lugar, e a pessoa completa depois (ADR 0060). */
import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import { semAcento } from '../../shared/texto';
import type { TipoParaCriar } from './textos/tipos';

interface Organizacao { readonly id: string; readonly papeis: readonly string[] }
export interface ApiDeCriar { criar(nome: string, tipo: TipoParaCriar, quemCria: string): Promise<string> }

/** O rascunho guarda um dia provisório, longe o bastante para não vencer; a tela diz "a definir". */
const DIAS_ATE_O_PROVISORIO = 90;
const sufixoAleatorio = () => Math.random().toString(36).slice(2, 6);

/** Endereço do evento a partir do nome: "Forró Pé de Serra" em 2027 vira "forro-pe-de-serra-2027". */
export function enderecoDo(nome: string, ano: string): string {
  const base = semAcento(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');
  return base.includes(ano) ? base : `${base || 'evento'}-${ano}`;
}

export function apiDeCriar(requisitar: Requisitor, sufixo: () => string = sufixoAleatorio, agora: () => number = Date.now): ApiDeCriar {
  /** A primeira organização da pessoa; quem nunca fez evento ganha uma com o próprio nome. */
  const organizacao = async (quemCria: string): Promise<string> => {
    const { dados } = await requisitar<{ organizacoes?: Organizacao[] }>('GET', '/organizador/inicio');
    const minha = dados?.organizacoes?.find(({ papeis }) => papeis.some((papel) => papel === 'dono' || papel === 'admin'));
    if (minha) return minha.id;
    const nova = await requisitar<{ id: string }>('POST', '/organizador/organizacoes', { corpo: { nome: quemCria.trim().length > 1 ? quemCria.trim() : 'Meus eventos' } });
    if (!nova.dados) throw new Error('Resposta vazia do servidor.');
    return nova.dados.id;
  };
  return {
    async criar(nome, { tipo, arte }, quemCria) {
      const caminho = `/organizador/organizacoes/${encodeURIComponent(await organizacao(quemCria))}/eventos`;
      const dia = new Date(agora() + DIAS_ATE_O_PROVISORIO * 86_400_000).toISOString().slice(0, 10);
      const slug = enderecoDo(nome, dia.slice(0, 4));
      const enviar = async (endereco: string) => (await requisitar<{ slug: string }>('POST', caminho, {
        corpo: { nome, tipo, arte, slug: endereco, inicio: dia, fim: dia, local: 'A definir', semDia: true, semLugar: true },
      })).dados?.slug ?? endereco;
      try {
        return await enviar(slug);
      } catch (falha) {
        if (!(falha instanceof ErroApi) || falha.status !== 409) throw falha;
        return enviar(`${slug.slice(0, 54)}-${sufixo()}`);
      }
    },
  };
}
