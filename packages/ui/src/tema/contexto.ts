/** O que o kit entrega às peças (modo, cartela, preferências) e o gancho useTema para ler. */
import { createContext, useContext } from 'react';
import type { Tema } from '@acessa-evento/tokens';
import type { Cartela, Modo, NomeChave } from '../cor/gerar.ts';
import type { CoresLegadas } from '../cor/legado.ts';
import type { Vibracao } from '../adaptadores.ts';
import type { PreferenciaContraste, TamanhoDaLetra } from './resolucao.ts';

export interface ValorTema {
  readonly tema: Tema;
  readonly modo: Modo;
  readonly chave: NomeChave;
  /** Cores pelos papéis do kit (marca, texto, superficie...). */
  readonly cartela: Cartela;
  /**
   * Mesmas cores com os nomes antigos dos tokens (primary600...).
   * @deprecated O app não lê mais estes nomes (o lint recusa). Use `cartela`.
   * Fica só para quem consumir o kit fora do app até a próxima versão maior.
   */
  readonly cores: CoresLegadas;
  readonly contraste: PreferenciaContraste;
  readonly definirContraste: (preferencia: PreferenciaContraste) => void;
  /** A fonte do kit já carregou; antes disso o texto usa a do sistema. */
  readonly fontes: boolean;
  /** A pessoa pediu menos movimento no aparelho. */
  readonly reduzirMovimento: boolean;
  /** A mesma escolha, feita dentro do app. */
  readonly menosMovimento: boolean;
  readonly definirMenosMovimento: (ligado: boolean) => void;
  readonly letra: TamanhoDaLetra;
  readonly definirLetra: (letra: TamanhoDaLetra) => void;
  readonly vibrar: (tipo: Vibracao) => void;
  /** A pessoa pode desligar a vibração do app (boas-vindas e Perfil). Ligada por padrão. */
  readonly vibracaoLigada: boolean;
  readonly definirVibracao: (ligada: boolean) => void;
}

export const ContextoTema = createContext<ValorTema | null>(null);

export function useTema(): ValorTema {
  const valor = useContext(ContextoTema);
  if (!valor) throw new Error('useTema precisa estar dentro de <ProvedorKit>.');
  return valor;
}
