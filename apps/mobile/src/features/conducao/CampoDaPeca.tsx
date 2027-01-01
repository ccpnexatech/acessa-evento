/** Desenha um campo de peça conforme o tipo dele. */
import { View } from 'react-native';
import { Bloco, Interruptor, CampoTexto, Chip, OpcaoRadio, Texto } from '@acessa-evento/ui';
import type { Campo, Opcao, ValorDoCampo } from './campos';
import { EscolhaDaArte } from './EscolhaDaArte';
import { mascaraMomento } from './momento';

interface Props {
  readonly campo: Campo;
  readonly valor: ValorDoCampo;
  readonly erro: string | null;
  readonly opcoes: readonly Opcao[];
  readonly nomeDoEvento: string;
  readonly onMudar: (valor: ValorDoCampo) => void;
}

export function CampoDaPeca({ campo, valor, erro, opcoes, nomeDoEvento, onMudar }: Props) {
  const { tipo, rotulo, dica } = campo;
  if (tipo === 'arte') return <EscolhaDaArte escolhida={String(valor)} nome={nomeDoEvento} onEscolher={onMudar} />;
  if (tipo === 'sim') return <Bloco><Interruptor rotulo={rotulo} ligado={valor === true} onMudar={onMudar} /></Bloco>;
  if (tipo === 'opcoes') {
    const atuais = Array.isArray(valor) ? valor as readonly string[] : [];
    return (
      <View className="gap-2" accessibilityLabel={rotulo}>
        <Texto variante="rotulo">{rotulo}</Texto>
        <View className="flex-row flex-wrap gap-2">
          {opcoes.map((opcao) => <Chip key={opcao.valor} rotulo={opcao.rotulo} ligado={atuais.includes(opcao.valor)} onMudar={(ligado) => onMudar(ligado ? [...atuais, opcao.valor] : atuais.filter((atual) => atual !== opcao.valor))} />)}
        </View>
      </View>
    );
  }
  if (tipo === 'opcao' || tipo === 'relacao') {
    return opcoes.length ? (
      <View className="gap-2" accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
        <Texto variante="rotulo">{rotulo}</Texto>
        <Bloco>{opcoes.map((opcao) => <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} marcado={valor === opcao.valor} onPress={() => onMudar(opcao.valor)} />)}</Bloco>
      </View>
    ) : null;
  }
  const mudar = (texto: string) => onMudar(tipo === 'momento' ? mascaraMomento(texto) : tipo === 'numero' ? texto.replace(/\D/g, '') : texto);
  const ajuda = tipo === 'momento' ? 'dia/mês/ano hora:minuto' : dica;
  return <CampoTexto rotulo={rotulo} {...(ajuda ? { dica: ajuda } : {})} value={String(valor)} onChangeText={mudar} erro={erro} multiline={tipo === 'longo'} {...(tipo === 'numero' || tipo === 'momento' ? { keyboardType: 'number-pad' as const } : {})} />;
}
