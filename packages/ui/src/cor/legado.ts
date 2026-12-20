/**
 * Ponte com os nomes antigos de cor (`@acessa-evento/tokens`): as telas que
 * ainda leem `cores.primary600` recebem a cor gerada pela chave do evento.
 * Novos componentes leem a cartela pelos papéis (`marca`, `texto`...).
 */
import type { NomeCor, Tema } from '@acessa-evento/tokens';
import type { Cartela, Modo } from './gerar.ts';

export type CoresLegadas = Readonly<Record<NomeCor, string>>;

export const modoDoTema: Readonly<Record<Tema, Modo>> = { light: 'claro', dark: 'escuro', 'alto-contraste': 'alto-contraste' };
export const temaDoModo: Readonly<Record<Modo, Tema>> = { claro: 'light', escuro: 'dark', 'alto-contraste': 'alto-contraste' };

export function coresLegadas(c: Cartela): CoresLegadas {
  return {
    surface000: c.fundo,
    surface100: c.superficie,
    surface200: c.superficieSuave,
    ink900: c.texto,
    ink600: c.textoSuave,
    borderHairline: c.borda,
    borderControl: c.bordaControle,
    primary050: c.marcaClara,
    primary100: c.marcaSuave,
    primary600: c.marca,
    primary700: c.marcaForte,
    onPrimary: c.sobreMarca,
    accent400: c.destaque,
    onAccent: c.sobreDestaque,
    success100: c.sucessoSuave,
    success700: c.sucesso,
    danger100: c.erroSuave,
    danger700: c.erro,
    warning100: c.avisoSuave,
    warning700: c.aviso,
    focusRing: c.foco,
  };
}
