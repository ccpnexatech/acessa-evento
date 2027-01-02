/** A programação de quem organiza: um dia por vez, hora por hora, com o que acontece junto lado a lado e os buracos à mostra (ADR 0060). */
import { useState } from 'react';
import { Anima, Bloco, FileiraDeOpcoes, Icone, Linha, LugarVazio, PilulaDoTopo } from '@acessa-evento/ui';
import { BlocoDaProgramacao } from './BlocoDaProgramacao';
import { ComecarAProgramacao } from './ComecarAProgramacao';
import { nomeDoDia } from './calendario';
import { salaLivre } from './conflitos';
import { FolhaDaAtividade } from './FolhaDaAtividade';
import { FolhaDeColar } from './FolhaDeColar';
import { horaDe } from './horas';
import { PaginaDaPeca } from './PaginaDaPeca';
import { blocosDoDia, doDia, termina } from './programa';
import type { NoRelogio } from './programa';
import { useMontagem } from './ProvedorDaMontagem';
import { usePrograma } from './usePrograma';

interface Props { readonly onSalas: () => void; readonly onVoltar: () => void }

export function TelaProgramacao({ onSalas, onVoltar }: Props) {
  const { evento } = useMontagem();
  const { salas, atividades, abre, dias } = usePrograma();
  const [dia, setDia] = useState(0);
  const [folha, setFolha] = useState<NoRelogio | 'colar' | null>(null);
  const noDia = doDia(atividades, dia, salas);
  const nova = (comeca: number, dura: number) => setFolha({ id: '', titulo: '', dia, comeca, dura, salaId: salaLivre(salas, atividades, { dia, comeca, dura }), quemFala: [], recursos: [] });
  const fimDoDia = noDia.length ? Math.max(...noDia.map(termina)) : abre;
  const fechar = () => setFolha(null);
  return (
    <PaginaDaPeca tela="programacao" titulo="Programação" voltar={onVoltar} vazia={!atividades.length} novo={{ rotulo: 'Nova atividade', abrir: () => nova(fimDoDia, 60), escondido: !noDia.length }}
      acao={<PilulaDoTopo texto={salas.length ? `${salas.length} ${salas.length === 1 ? 'sala' : 'salas'}` : 'Salas'} onPress={onSalas} />}
      folha={folha === 'colar' ? <FolhaDeColar dia={dia} aoFechar={fechar} /> : folha ? <FolhaDaAtividade inicial={folha} aoFechar={fechar} /> : null}>
      {dias > 1 ? <FileiraDeOpcoes rotulo="Dia" escolhidas={[String(dia)]} aoTocar={(valor) => setDia(Number(valor))} opcoes={Array.from({ length: dias }, (_, posicao) => ({ valor: String(posicao), rotulo: nomeDoDia(evento.inicio, posicao) }))} /> : null}
      {noDia.length ? null : <ComecarAProgramacao jaTemOutroDia={atividades.length > 0} aoFazer={() => nova(abre, 60)} aoColar={() => setFolha('colar')} />}
      <Anima key={dia} jeito="troca" style={{ gap: 22 }}>
        {blocosDoDia(noDia, abre).map((bloco) => {
          const { comeca, livreDesde } = bloco;
          return [
            livreDesde === null ? null : <LugarVazio fino key={`livre ${comeca}`} texto={`Livre das ${horaDe(livreDesde)} às ${horaDe(comeca)}`} onPress={() => nova(livreDesde, Math.min(60, comeca - livreDesde))} />,
            <BlocoDaProgramacao key={comeca} bloco={bloco} aoAbrir={setFolha} aoColocarOutra={() => nova(comeca, bloco.atividades[0]?.dura ?? 60)} />,
          ];
        })}
      </Anima>
      {noDia.length ? <Bloco><Linha titulo="Colar o resto de um texto" direita={<Icone nome="texto" tamanho={22} />} onPress={() => setFolha('colar')} /></Bloco> : null}
    </PaginaDaPeca>
  );
}
