/**
 * Estado de tela (vazio, erro, sem internet, sem permissão, sucesso): diz o
 * que houve e qual é a saída. Toda tela que carrega dados tem os cinco.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Botao } from '../acoes/Botao.tsx';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto, Titulo } from '../base/Texto.tsx';

export type TipoEstado = 'vazio' | 'erro' | 'semInternet' | 'semPermissao' | 'sucesso';

const ICONE_ESTADO: Readonly<Record<TipoEstado, NomeIcone>> = { vazio: 'info', erro: 'aviso', semInternet: 'semInternet', semPermissao: 'cadeado', sucesso: 'sucesso' };

/** Estado de tela: diz o que houve e qual é a saída. Toda tela que carrega dados tem os cinco. */
export function EstadoTela({ tipo, titulo, texto, rotuloAcao, onAcao, ilustracao }: {
  readonly tipo: TipoEstado;
  readonly titulo: string;
  readonly texto?: string;
  readonly rotuloAcao?: string;
  readonly onAcao?: () => void;
  /** Gravura do app no lugar do ícone (xilo). */
  readonly ilustracao?: ReactNode;
}) {
  const { cartela } = useTema();
  const cor = tipo === 'erro' ? cartela.erro : tipo === 'sucesso' ? cartela.sucesso : cartela.marcaForte;
  return (
    <View style={estilos.estado} testID={`estado-${tipo}`}>
      {ilustracao ?? <View style={[estilos.iconeEstado, { backgroundColor: cartela.marcaSuave }]}><Icone nome={ICONE_ESTADO[tipo]} tamanho={32} cor={cor} /></View>}
      <Titulo nivel="secao" centro>{titulo}</Titulo>
      {texto ? <Texto variante="corpoGrande" tom="suave" centro>{texto}</Texto> : null}
      {rotuloAcao && onAcao ? <Botao variante="secundario" rotulo={rotuloAcao} onPress={onAcao} /> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  estado: { alignItems: 'center', gap: espaco['3'], paddingVertical: espaco['8'], paddingHorizontal: espaco['4'] },
  iconeEstado: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
});
