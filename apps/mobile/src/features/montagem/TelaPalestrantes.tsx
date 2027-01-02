/** Quem vai falar: a lista, três jeitos de colocar gente e os ajustes (ADR 0060). */
import { useState } from 'react';
import { Bloco, LinhaComLetra, LinhaComSinal, Secao } from '@acessa-evento/ui';
import { AjustesDaPeca } from './AjustesDaPeca';
import { FolhaDePalestrante } from './FolhaDePalestrante';
import type { JeitoDeColocar } from './FolhaDePalestrante';
import { MaisAjustes } from './MaisAjustes';
import type { Palestrante } from './modelo';
import { PaginaDaPeca } from './PaginaDaPeca';
import { useMontagem } from './ProvedorDaMontagem';

const SITUACAO: Readonly<Record<Palestrante['situacao'], string>> = { pronto: 'Pronto', convite_enviado: 'Convite enviado', falta_convidar: 'Falta convidar' };
const JEITOS = [
  { id: 'convite', nome: 'Mandar convite', texto: 'A pessoa responde com o nome e o cargo', icone: 'enviar' },
  { id: 'lista', nome: 'Trazer uma lista', texto: 'Planilha ou texto colado', icone: 'texto' },
  { id: 'escrever', nome: 'Escrever aqui', texto: 'Nome e cargo, um por vez', icone: 'lapis' },
] as const;
const AJUSTES = [{ texto: 'Mostrar na página do evento', ligado: true }, { texto: 'Receber perguntas do público', ligado: false }, { texto: 'Pedir material da palestra', ligado: false }];

export function TelaPalestrantes({ onVoltar }: { readonly onVoltar: () => void }) {
  const { listas } = useMontagem();
  const pessoas = listas.palestrantes as unknown as readonly Palestrante[];
  const [jeito, setJeito] = useState<JeitoDeColocar | null>(null);
  return (
    <PaginaDaPeca tela="palestrantes" titulo="Palestrantes" voltar={onVoltar} vazia={!pessoas.length} folha={jeito ? <FolhaDePalestrante jeito={jeito} aoFechar={() => setJeito(null)} /> : null}>
      {pessoas.length ? <Bloco>{pessoas.map((pessoa, ordem) => <LinhaComLetra key={pessoa.id} nome={pessoa.nome} detalhe={pessoa.cargo ?? 'Sem cargo'} situacao={SITUACAO[pessoa.situacao]} ordem={ordem} onPress={() => setJeito(pessoa)} />)}</Bloco> : null}
      <Secao forte titulo="Colocar mais gente">
        <Bloco>{JEITOS.map(({ id, nome, texto, icone }, posicao) => <LinhaComSinal key={id} nome={nome} detalhe={texto} icone={icone} cheio={!posicao} onPress={() => setJeito(id)} />)}</Bloco>
      </Secao>
      <MaisAjustes><AjustesDaPeca peca="palestrantes" ajustes={AJUSTES} /></MaisAjustes>
    </PaginaDaPeca>
  );
}
