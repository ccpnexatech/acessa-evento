/** Diz se o teclado está na tela. No iPhone avisa antes de ele subir, para a página se ajeitar junto. */
import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

const IPHONE = Platform.OS === 'ios';

export function useTecladoAberto(): boolean {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    const subiu = Keyboard.addListener(IPHONE ? 'keyboardWillShow' : 'keyboardDidShow', () => setAberto(true));
    const desceu = Keyboard.addListener(IPHONE ? 'keyboardWillHide' : 'keyboardDidHide', () => setAberto(false));
    return () => { subiu.remove(); desceu.remove(); };
  }, []);
  return aberto;
}
