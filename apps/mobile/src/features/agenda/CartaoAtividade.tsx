/**
 * Uma sessão na lista, como as linhas de "A seguir" do design: o horário num
 * bloco colorido à esquerda, título e sala no meio e a estrela à direita.
 * A que está acontecendo leva o selo "Agora" e o bloco na cor de ao vivo.
 */
import { View } from 'react-native';
import { Selo, Texto, Tocavel } from '@acessa-evento/ui';
import { hora } from './tempo';
import type { Atividade } from './modelo';
import { BotaoFavorito } from './BotaoFavorito';
import { SelosDeRecurso } from './SelosDeRecurso';

interface Props {
  readonly atividade: Atividade;
  readonly fuso: string;
  readonly agora: boolean;
  readonly favorita: boolean;
  readonly aoAbrir: () => void;
  readonly aoFavoritar: () => void;
  /** No dobrável aberto, a palestra que está aberta ao lado (ADR 0047). */
  readonly selecionado?: boolean;
}

export function CartaoAtividade({ atividade, fuso, agora, favorita, aoAbrir, aoFavoritar, selecionado = false }: Props) {
  const horario = `${hora(atividade.inicio, fuso)} às ${hora(atividade.fim, fuso)}`;
  const sala = atividade.sala ? `${atividade.sala.nome} · ${atividade.sala.local}` : null;
  const rotulo = `${atividade.titulo}. ${horario}${atividade.sala ? `, ${atividade.sala.nome}` : ''}${agora ? '. Acontecendo agora' : ''}`;
  return (
    <View className={`flex-row items-center gap-1 rounded-bloco pr-1 ${selecionado ? 'bg-marca-clara' : ''}`}>
      <View className="flex-1">
      <Tocavel accessibilityRole="button" accessibilityState={{ selected: selecionado }} accessibilityLabel={rotulo} accessibilityHint="Abre os detalhes" onPress={aoAbrir}>
        <View className="flex-row items-start gap-3 px-4 py-3">
          <View className={`h-11 min-w-[60px] items-center justify-center rounded-[14px] px-2 ${agora ? 'bg-vivo-suave' : 'bg-marca-suave'}`}>
            <Texto variante="corpoForte" tom={agora ? 'vivo' : 'sobreMarcaSuave'}>{hora(atividade.inicio, fuso)}</Texto>
          </View>
          <View className="flex-1 gap-1">
            {agora ? <Selo rotulo="Agora" tom="vivo" /> : null}
            <Texto variante="corpoForte">{atividade.titulo}</Texto>
            <Texto variante="legenda" tom="suave">{sala ? `${horario} · ${sala}` : horario}</Texto>
            {atividade.palestrantes.length ? <Texto variante="legenda" tom="suave">{atividade.palestrantes.map((pessoa) => pessoa.nome).join(', ')}</Texto> : null}
            <SelosDeRecurso recursos={atividade.recursos} />
          </View>
        </View>
      </Tocavel>
      </View>
      <BotaoFavorito titulo={atividade.titulo} ligado={favorita} aoTocar={aoFavoritar} />
    </View>
  );
}
