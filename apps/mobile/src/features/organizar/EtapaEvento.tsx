/** Passo 2: nome, categoria, datas e local do evento. */
import { View } from 'react-native';
import { Botao, CampoTexto, Chip, MensagemErro, Secao } from '@acessa-evento/ui';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';
import { mascaraData } from './modelo';
import { NOME_TIPO_EVENTO, TIPOS_EVENTO } from '../../shared/vitrine/vocabulario';

export function EtapaEvento({ rascunho, erros, mudar, onVoltar, onContinuar }: PropsPasso) {
  return (
    <MolduraDoPasso titulo="O evento" passo={2} onVoltar={onVoltar} rodape={<Botao rotulo="Continuar" onPress={onContinuar} />}>
      <CampoTexto rotulo="Nome do evento" value={rascunho.nome} onChangeText={(texto) => mudar({ nome: texto })} erro={erros.nome ?? null} maxLength={120} />
      <Secao titulo="Categoria">
        <View accessibilityLabel="Categoria" className="flex-row flex-wrap gap-2">
          {TIPOS_EVENTO.map((tipo) => (
            <Chip key={tipo.valor} rotulo={NOME_TIPO_EVENTO[tipo.valor]} icone={tipo.icone} ligado={rascunho.tipo === tipo.valor} onMudar={(ligado) => mudar({ tipo: ligado ? tipo.valor : null })} />
          ))}
        </View>
        <MensagemErro texto={erros.tipo ?? null} />
      </Secao>
      <View className="flex-row flex-wrap gap-3">
        <View className="flex-1">
          <CampoTexto rotulo="Primeiro dia" dica="dia/mês/ano" keyboardType="number-pad" value={rascunho.inicio} onChangeText={(texto) => mudar({ inicio: mascaraData(texto) })} erro={erros.inicio ?? null} />
        </View>
        <View className="flex-1">
          <CampoTexto rotulo="Último dia" dica="dia/mês/ano" keyboardType="number-pad" value={rascunho.fim} onChangeText={(texto) => mudar({ fim: mascaraData(texto) })} erro={erros.fim ?? null} />
        </View>
      </View>
      <CampoTexto rotulo="Cidade ou local" value={rascunho.local} onChangeText={(texto) => mudar({ local: texto })} erro={erros.local ?? null} maxLength={200} />
    </MolduraDoPasso>
  );
}
