/**
 * Faixa que diz o estado da conexão da agenda. O Android anuncia pela região
 * viva; o iPhone precisa do anúncio explícito. "Atualizando" não é anunciado,
 * para não falar a cada sincronização.
 */
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { Icone, Texto, useTema } from '@acessa-evento/ui';
import { textoDaConexao } from './modelo';
import type { Conexao } from './modelo';

interface Props {
  readonly conexao: Conexao;
  readonly pendentes: number;
  readonly salvaHaTempo: boolean;
}

export function AvisoConexao({ conexao, pendentes, salvaHaTempo }: Props) {
  const { cartela } = useTema();
  const texto = textoDaConexao(conexao, pendentes, salvaHaTempo);
  useEffect(() => {
    if (texto && conexao === 'offline' && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(texto);
  }, [texto, conexao]);
  if (!texto) return null;
  const sincronizando = conexao === 'sincronizando';
  return (
    <View accessibilityRole="text" accessibilityLiveRegion="polite" className={`flex-row items-start gap-2 rounded-bloco p-4 ${sincronizando ? 'bg-marca-clara' : 'bg-aviso-suave'}`}>
      <Icone nome={sincronizando ? 'atualizar' : 'semInternet'} cor={sincronizando ? cartela.marcaForte : cartela.aviso} tamanho={20} />
      <View className="flex-1">
        <Texto variante="corpoForte" tom={sincronizando ? 'forte' : 'aviso'}>{texto}</Texto>
      </View>
    </View>
  );
}
