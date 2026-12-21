/** Ajustes de acessibilidade do aparelho que o kit acompanha: contraste maior e menos movimento. */
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/** Ajuste de contraste do aparelho: "Aumentar contraste" no iOS, "Texto em alto contraste" no Android. */
export function useContrasteDoSistema(): boolean {
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    let vivo = true;
    const ler = ios ? AccessibilityInfo.isDarkerSystemColorsEnabled : AccessibilityInfo.isHighTextContrastEnabled;
    void ler?.call(AccessibilityInfo).then((ativo) => vivo && setLigado(Boolean(ativo))).catch(() => undefined);
    const assinatura = AccessibilityInfo.addEventListener(ios ? 'darkerSystemColorsChanged' : 'highTextContrastChanged', (ativo: boolean) => setLigado(ativo));
    return () => {
      vivo = false;
      assinatura?.remove();
    };
  }, []);
  return ligado;
}

export function useMenosMovimento(): boolean {
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    let vivo = true;
    void AccessibilityInfo.isReduceMotionEnabled?.().then((ativo) => vivo && setLigado(Boolean(ativo))).catch(() => undefined);
    const assinatura = AccessibilityInfo.addEventListener('reduceMotionChanged', (ativo: boolean) => setLigado(ativo));
    return () => {
      vivo = false;
      assinatura?.remove();
    };
  }, []);
  return ligado;
}
