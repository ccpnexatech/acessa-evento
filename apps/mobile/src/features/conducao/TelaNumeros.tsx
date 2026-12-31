/** Os números viram gente: a plateia enche conforme as pessoas confirmam (ADR 0056). */
import { View } from 'react-native';
import { arteDoEvento, ARTES, Botao, Carregando, EstadoTela, Plateia, Tela, Texto } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiConducao } from './api';
import { fraseDaSemana, quantasCabem } from './modelo';
import type { EventoConduzido } from './modelo';
import { DetalhesDaSemana } from './DetalhesDaSemana';

interface Props {
  readonly evento: EventoConduzido;
  readonly api: Pick<ApiConducao, 'semana'>;
  readonly onCompartilhar: () => void;
  readonly onVoltar: () => void;
}

export function TelaNumeros({ evento, api, onCompartilhar, onVoltar }: Props) {
  const { dados: semana, carregando, erro, recarregar } = useCarga(() => api.semana(evento.slug), [api, evento.slug]);
  const { confirmados = 0, vagas = 0 } = evento;
  const cores = ARTES[arteDoEvento(evento.arte, evento.tipo)];
  const cor = { color: cores.texto };
  const legenda = `${confirmados === 1 ? 'pessoa vai' : 'pessoas vão'}. ${quantasCabem(confirmados, vagas)}`;
  return (
    <Tela titulo="Números" voltar={onVoltar}>
      <View className="gap-4 rounded-cartao p-5" style={{ backgroundColor: cores.fundo }}>
        <View accessible accessibilityLabel={`${confirmados} ${legenda}`}>
          <Texto variante="display" style={cor}>{String(confirmados)}</Texto>
          <Texto variante="subtitulo" style={cor}>{legenda}</Texto>
        </View>
        <Plateia confirmados={confirmados} vagas={vagas} arte={evento.arte} tipo={evento.tipo} />
      </View>
      {semana ? <Texto variante="titulo">{fraseDaSemana(semana.dias, vagas - confirmados)}</Texto> : null}
      {evento.publicado ? <Botao rotulo="Chamar mais gente" icone="compartilhar" onPress={onCompartilhar} /> : null}
      {carregando && !semana ? <Carregando rotulo="Carregando a semana" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {semana ? <DetalhesDaSemana semana={semana} /> : null}
    </Tela>
  );
}
