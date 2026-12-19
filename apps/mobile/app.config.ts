/**
 * Configuração dinâmica por cima do app.json.
 * - MARCA escolhe a marca white-label (marcas/marcas.ts, ADR 0035); sem ela, sai a
 *   marca original, idêntica ao app.json.
 * - EAS_PROJECT_ID liga o build ao projeto no EAS sem versionar o id (CI de release).
 * - E2E=1 liga o plugin do Detox (plugins/com-detox.js) só no build de teste:
 *   o build da loja nunca leva o runner de testes nem o tráfego sem TLS.
 */
import type { ConfigContext, ExpoConfig } from 'expo/config';
import { aplicarMarca, marcaPorId } from './marcas/marcas.ts';

export default ({ config }: ConfigContext): ExpoConfig => {
  let app = aplicarMarca(config as ExpoConfig, marcaPorId(process.env.MARCA));
  const projectId = process.env.EAS_PROJECT_ID?.trim();
  if (projectId) app = { ...app, extra: { ...app.extra, eas: { ...app.extra?.eas, projectId } } };
  if (process.env.E2E !== '1') return app;
  return { ...app, plugins: [...(app.plugins ?? []), './plugins/com-detox.js'] };
};
