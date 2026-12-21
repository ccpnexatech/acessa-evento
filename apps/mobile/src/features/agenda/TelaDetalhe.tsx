/**
 * A sessão, como no board "Sessão" do design: selos no topo, quem fala,
 * três números (começa, dura, onde), as informações de acesso num cartão
 * e o "Sobre". Recebe a navegação por callback, para ser testada sem o roteador.
 * No dobrável aberto, o botão do topo diz "Fechar a palestra" (ADR 0047).
 */
import { View } from 'react-native';
import { Botao, EstadoTela, Selo, Tela } from '@acessa-evento/ui';
import { AcessoDaSessao } from './AcessoDaSessao';
import { useAgenda } from './ProvedorAgenda';
import { BotaoFavorito } from './BotaoFavorito';
import { NumerosDaSessao } from './NumerosDaSessao';
import { PessoaQueFala } from './PessoaQueFala';
import { SelosDeRecurso } from './SelosDeRecurso';
import { SobreASessao } from './SobreASessao';
import { numerosDaSessao } from './sessao';
import { acontecendoAgora } from './tempo';

interface Props {
  readonly atividadeId: string;
  readonly onVoltar: () => void;
  readonly rotuloVoltar?: string;
  readonly agora?: () => Date;
}

export function TelaDetalhe({ atividadeId, onVoltar, rotuloVoltar = 'Voltar para a agenda', agora = () => new Date() }: Props) {
  const { agenda, favoritas, alternarFavorita } = useAgenda();
  const atividade = agenda?.atividades.find((candidata) => candidata.id === atividadeId);
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';
  if (!atividade) {
    return (
      <Tela titulo="Palestra não encontrada" voltar={onVoltar} rotuloVoltar={rotuloVoltar}>
        <EstadoTela tipo="vazio" titulo="Ela pode ter saído da agenda." />
      </Tela>
    );
  }
  const favorita = favoritas.has(atividade.id);
  const alternar = () => void alternarFavorita(atividade.id);
  const numeros = numerosDaSessao(atividade, fuso);
  return (
    <Tela
      titulo={atividade.titulo}
      voltar={onVoltar}
      rotuloVoltar={rotuloVoltar}
      acao={<BotaoFavorito titulo={atividade.titulo} ligado={favorita} aoTocar={alternar} />}
      rodape={<Botao variante={favorita ? 'secundario' : 'primario'} icone={favorita ? 'favoritado' : 'favorito'} rotulo={favorita ? 'Nas suas favoritas' : 'Salvar nas favoritas'} onPress={alternar} />}
    >
      <View className="flex-row flex-wrap gap-2">
        {acontecendoAgora(atividade, agora()) ? <Selo rotulo="Ao vivo" tom="vivo" icone="hora" /> : null}
        <SelosDeRecurso recursos={atividade.recursos} />
      </View>
      {atividade.palestrantes.map((pessoa) => <PessoaQueFala key={pessoa.nome} nome={pessoa.nome} cargo={pessoa.cargo} />)}
      <NumerosDaSessao numeros={numeros} />
      <AcessoDaSessao sala={atividade.sala} recursos={atividade.recursos} />
      <SobreASessao resumo={atividade.resumo} />
    </Tela>
  );
}
