/**
 * Detalhe de uma atividade: quando, onde, recursos e palestrantes.
 * Recebe a navegação por callback, para ser testada sem o roteador.
 */
import { StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { Avatar, Botao, Cartao, EstadoTela, Icone, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';
import { useAgenda } from './ProvedorAgenda';
import { BotaoFavorito } from './BotaoFavorito';
import { SelosDeRecurso } from './SelosDeRecurso';
import { hora } from './modelo';

/** No dobrável aberto, o detalhe fica ao lado da agenda e o botão do topo diz "Fechar a palestra" (ADR 0047). */
export function TelaDetalhe({ atividadeId, onVoltar, rotuloVoltar = 'Voltar para a agenda' }: { atividadeId: string; onVoltar: () => void; rotuloVoltar?: string }) {
  const { agenda, favoritas, alternarFavorita } = useAgenda();
  const a = agenda?.atividades.find((x) => x.id === atividadeId);
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';

  if (!a) {
    return (
      <Tela titulo="Palestra não encontrada" voltar={onVoltar} rotuloVoltar={rotuloVoltar}>
        <EstadoTela tipo="vazio" titulo="Ela pode ter saído da agenda." />
      </Tela>
    );
  }

  const favorita = favoritas.has(a.id);
  const quando = new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(a.inicio));
  return (
    <Tela
      titulo={a.titulo}
      voltar={onVoltar}
      rotuloVoltar={rotuloVoltar}
      acao={<BotaoFavorito titulo={a.titulo} ligado={favorita} aoTocar={() => void alternarFavorita(a.id)} />}
      rodape={
        <Botao
          variante={favorita ? 'secundario' : 'primario'}
          icone={favorita ? 'favoritado' : 'favorito'}
          rotulo={favorita ? 'Nas suas favoritas' : 'Salvar nas favoritas'}
          onPress={() => void alternarFavorita(a.id)}
        />
      }
    >
      <SelosDeRecurso recursos={a.recursos} />
      <Info icone="hora" rotulo="Quando" valor={`${quando}, ${hora(a.inicio, fuso)} às ${hora(a.fim, fuso)}`} />
      {a.sala ? <Info icone="local" rotulo="Onde" valor={`${a.sala.nome} · ${a.sala.local}`} detalhe={a.sala.acessibilidade} /> : null}
      {a.palestrantes.length ? (
        <Secao titulo="Quem fala">
          {a.palestrantes.map((p) => (
            <View key={p.nome} style={estilos.pessoa}>
              <Avatar nome={p.nome} tamanho={48} />
              <Texto variante="corpoGrande" style={estilos.flex}>
                {p.nome}
                {p.cargo ? <Texto tom="suave">{`\n${p.cargo}`}</Texto> : null}
              </Texto>
            </View>
          ))}
        </Secao>
      ) : null}
      {a.resumo ? (
        <Secao titulo="Sobre">
          <Texto variante="corpoGrande">{a.resumo}</Texto>
        </Secao>
      ) : null}
    </Tela>
  );
}

function Info({ icone, rotulo, valor, detalhe }: { icone: NomeIcone; rotulo: string; valor: string; detalhe?: string | null }) {
  const { cartela: c } = useTema();
  return (
    <Cartao>
      <View accessible style={estilos.info}>
        <View style={[estilos.iconeInfo, { backgroundColor: c.marcaSuave }]}><Icone nome={icone} cor={c.sobreMarcaSuave} /></View>
        <View style={estilos.flex}>
          <Texto variante="rotulo" tom="suave">{rotulo}</Texto>
          <Texto variante="corpoGrande">{valor}</Texto>
          {detalhe ? <Texto tom="suave">{detalhe}</Texto> : null}
        </View>
      </View>
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  pessoa: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'] },
  info: { flexDirection: 'row', gap: espaco['3'] },
  iconeInfo: { width: 40, height: 40, borderRadius: raio.pill, alignItems: 'center', justifyContent: 'center' },
});
