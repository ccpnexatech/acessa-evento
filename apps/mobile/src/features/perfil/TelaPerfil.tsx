/** Perfil (ADR 0058): quem você é, os eventos guardados, o que ajuda você, organizar, e o app do seu jeito. */
import { Bloco, Linha, Tela } from '@acessa-evento/ui';
import { CartaoDaConta } from './CartaoDaConta';
import { CartaoDaEquipe } from './CartaoDaEquipe';
import { JaFoi } from './JaFoi';
import type { EventoGuardado } from './JaFoi';
import { SaidaDaConta } from './SaidaDaConta';

interface Props {
  readonly nome: string;
  readonly jaFoi: readonly EventoGuardado[];
  /** "Libras, Legenda"; vazio quando a pessoa não marcou nada. */
  readonly ajudas: string;
  readonly avisosNovos: number;
  /** Onde a pessoa trabalha; nula para quem só participa. */
  readonly equipe: { readonly texto: string; readonly onAbrir: () => void } | null;
  readonly organiza: boolean;
  readonly ir: (destino: DestinoDoPerfil) => void;
  readonly onSair: () => void;
  /** Quantos check-ins e leituras deste aparelho ainda não foram enviados (somem ao sair). */
  readonly contarPendentes?: () => Promise<number>;
}

export type DestinoDoPerfil = 'eventos' | 'ingressos' | 'ajudas' | 'avisos' | 'dados' | 'pagamento' | 'organizar' | 'letra' | 'ajuda' | 'termos';

const novidades = (total: number): string => (total ? `${total} ${total === 1 ? 'novo' : 'novos'}` : 'Nada novo');

export function TelaPerfil({ nome, jaFoi, ajudas, avisosNovos, equipe, organiza, ir, onSair, contarPendentes }: Props) {
  return (
    <Tela titulo="Perfil" capa={<CartaoDaConta nome={nome} onEditar={() => ir('dados')} />}>
      {equipe ? <CartaoDaEquipe {...equipe} /> : null}
      <JaFoi eventos={jaFoi} onVerTodos={() => ir('ingressos')} onVerEventos={() => ir('eventos')} />
      <Bloco>
        <Linha icone="ajudaVoce" titulo="O que ajuda você" descricao={ajudas || 'Nada marcado'} onPress={() => ir('ajudas')} />
        <Linha icone="avisos" titulo="Avisos" descricao={novidades(avisosNovos)} onPress={() => ir('avisos')} />
        <Linha icone="cartao" titulo="Pagamento" descricao="Seus recibos" onPress={() => ir('pagamento')} />
        <Linha icone="credencial" titulo="Seus dados" onPress={() => ir('dados')} />
      </Bloco>
      <Bloco><Linha destacada icone={organiza ? 'ingresso' : 'mais'} titulo={organiza ? 'Meus eventos' : 'Criar um evento'} onPress={() => ir('organizar')} /></Bloco>
      <Bloco>
        <Linha icone="letra" titulo="Letra e contraste" onPress={() => ir('letra')} />
        <Linha icone="ajuda" titulo="Ajuda" onPress={() => ir('ajuda')} />
        <Linha icone="documento" titulo="Termos e privacidade" onPress={() => ir('termos')} />
        <SaidaDaConta {...(contarPendentes ? { contarPendentes } : {})} onSair={onSair} />
      </Bloco>
    </Tela>
  );
}
