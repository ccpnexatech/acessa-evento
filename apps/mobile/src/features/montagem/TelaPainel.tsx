/** O painel do evento: o ingresso, o que falta para abrir, o que ele costuma ter e o que já tem (ADR 0060). */
import { useState } from 'react';
import { arteDoEvento, BilheteDoRascunho, Bloco, ComFolha, LinhaComSinal, PilulaDoTopo, Secao, Tela } from '@acessa-evento/ui';
import { canhotoDoPainel, lugarNoIngresso, situacaoCurta } from './aparencia';
import { CuidarDoEvento } from './CuidarDoEvento';
import { essenciaisDo, recadoDoQueFalta } from './essenciais';
import { FolhaDoPainel } from './FolhaDoPainel';
import type { NomeDaFolha } from './FolhaDoPainel';
import type { TipoDeIngresso } from './modelo';
import { PecasDoEvento } from './PecasDoEvento';
import { useMontagem } from './ProvedorDaMontagem';
import { RodapeDoPainel } from './RodapeDoPainel';

interface Props {
  /** Acabou de ser criado: o ingresso solta confete. */
  readonly novo: boolean;
  readonly onIr: (tela: string) => void;
  readonly onSair: () => void;
}

export function TelaPainel({ novo, onIr, onSair }: Props) {
  const { evento, listas, falha, setFalha, hoje } = useMontagem();
  const [folha, setFolha] = useState<NomeDaFolha | null>(null);
  const essenciais = essenciaisDo(evento, listas['tipos-ingresso'] as unknown as readonly TipoDeIngresso[], hoje);
  const faltam = essenciais.filter(({ valor }) => !valor);
  const abrir = (nome: NomeDaFolha) => { setFalha(null); setFolha(nome); };
  const aberto = evento.publicado;
  const abrirInscricoes = () => (faltam.length ? setFalha(recadoDoQueFalta(faltam)) : abrir('abrir'));
  return (
    <ComFolha folha={folha ? <FolhaDoPainel nome={folha} aoFechar={() => setFolha(null)} aoUsarFoto={() => onIr('foto')} /> : null}>
      <Tela titulo={evento.nome} voltar={onSair} rotuloVoltar="Fechar" acao={<PilulaDoTopo texto={situacaoCurta(evento)} />} rodape={<RodapeDoPainel aberto={aberto} erro={falha} onAbrir={abrirInscricoes} onIr={onIr} />}
        capa={<BilheteDoRascunho nome={evento.nome} arte={arteDoEvento(evento.arte, evento.tipo)} criado novo={novo} {...(evento.capaUrl ? { foto: evento.capaUrl } : {})} lugar={lugarNoIngresso(evento)} {...canhotoDoPainel(evento)} aoTrocarArte={() => abrir('arte')} />}>
        <Secao forte titulo={aberto ? 'O principal' : faltam.length ? 'Falta para abrir' : 'Pronto para abrir'}>
          <Bloco>{essenciais.map(({ id, nome, valor }) => <LinhaComSinal key={id} nome={nome} detalhe={valor} icone={valor ? 'certo' : 'mais'} cheio={Boolean(valor)} acao={valor ? 'Mudar' : 'Escolher'} onPress={() => abrir(id)} />)}</Bloco>
        </Secao>
        {aberto ? <CuidarDoEvento onIr={onIr} /> : null}
        <PecasDoEvento onIr={onIr} />
      </Tela>
    </ComFolha>
  );
}
