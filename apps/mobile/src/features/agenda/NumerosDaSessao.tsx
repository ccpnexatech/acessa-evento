/** Os três números da sessão em blocos lado a lado, como no design: quando começa, quanto dura e onde é. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';

export interface NumeroDaSessao {
  readonly valor: string;
  readonly legenda: string;
}

function Bloco({ numero }: { readonly numero: NumeroDaSessao }) {
  return (
    <View accessible accessibilityLabel={`${numero.legenda}: ${numero.valor}`} className="min-w-24 flex-1 gap-0.5 rounded-bloco bg-superficie p-4 shadow-suave">
      <Texto variante="titulo">{numero.valor}</Texto>
      <Texto variante="legenda" tom="suave">{numero.legenda}</Texto>
    </View>
  );
}

export function NumerosDaSessao({ numeros }: { readonly numeros: readonly NumeroDaSessao[] }) {
  return (
    <View className="flex-row flex-wrap gap-3">
      {numeros.map((numero) => <Bloco key={numero.legenda} numero={numero} />)}
    </View>
  );
}
