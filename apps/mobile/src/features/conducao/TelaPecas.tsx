/** "O que o evento precisa?": as peças em grupos, com busca. Ninguém precisa de todas. */
import { useState } from 'react';
import { Bloco, CampoBusca, EstadoTela, Linha, Secao, Tela } from '@acessa-evento/ui';
import { semAcento } from '../../shared/texto';
import { GRUPOS, PECAS } from './pecas';

export function TelaPecas({ onAbrir, onVoltar }: { readonly onAbrir: (id: string) => void; readonly onVoltar: () => void }) {
  const [busca, setBusca] = useState('');
  const procura = semAcento(busca.trim());
  const achadas = PECAS.filter((peca) => semAcento(`${peca.titulo} ${peca.descricao}`).includes(procura));
  return (
    <Tela titulo="O que o evento precisa?" voltar={onVoltar}>
      <CampoBusca rotulo="Buscar" placeholder="Certificado, idade, kit" value={busca} onChangeText={setBusca} />
      {achadas.length ? null : <EstadoTela tipo="vazio" titulo="Nada com esse nome" texto="Tente outra palavra." />}
      {GRUPOS.map((grupo) => {
        const pecas = achadas.filter((peca) => peca.grupo === grupo);
        return pecas.length ? (
          <Secao key={grupo} titulo={grupo}>
            <Bloco>{pecas.map((peca) => <Linha key={peca.id} icone={peca.icone} titulo={peca.titulo} descricao={peca.descricao} onPress={() => onAbrir(peca.id)} />)}</Bloco>
          </Secao>
        ) : null;
      })}
    </Tela>
  );
}
