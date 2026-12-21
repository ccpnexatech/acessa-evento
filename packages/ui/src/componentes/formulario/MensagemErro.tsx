/**
 * Mensagem de erro ou de confirmação ligada a um campo. Anunciada pelo leitor
 * de tela ao aparecer e sempre com ícone: erro nunca só pela cor.
 */
import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';

export function MensagemErro({ texto, nativeID, tom = 'erro' }: { readonly texto: string | null; readonly nativeID?: string; readonly tom?: 'erro' | 'info' }) {
  useEffect(() => {
    if (texto) AccessibilityInfo.announceForAccessibility(texto);
  }, [texto]);
  if (!texto) return null;
  return (
    <View style={estilos.mensagem}>
      <IconeDoTom tom={tom} />
      <Texto
        {...(nativeID ? { nativeID } : {})}
        accessibilityRole={tom === 'erro' ? 'alert' : 'text'}
        accessibilityLiveRegion={tom === 'erro' ? 'assertive' : 'polite'}
        variante="corpoForte"
        tom={tom === 'erro' ? 'erro' : 'sucesso'}
        style={estilos.flex}
      >
        {texto}
      </Texto>
    </View>
  );
}

function IconeDoTom({ tom }: { readonly tom: 'erro' | 'info' }) {
  const { cartela } = useTema();
  return <Icone nome={tom === 'erro' ? 'erro' : 'sucesso'} tamanho={20} cor={tom === 'erro' ? cartela.erro : cartela.sucesso} />;
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  mensagem: { flexDirection: 'row', gap: espaco['2'], alignItems: 'flex-start' },
});
