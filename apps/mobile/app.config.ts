/**
 * Configuração dinâmica por cima do app.json.
 * E2E=1 liga o plugin do Detox (plugins/com-detox.js) só no build de teste:
 * o build da loja nunca leva o runner de testes nem o tráfego sem TLS.
 */
import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const base = config as ExpoConfig;
  if (process.env.E2E !== '1') return base;
  return { ...base, plugins: [...(base.plugins ?? []), './plugins/com-detox.js'] };
};
