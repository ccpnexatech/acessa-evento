/** Estado de um formulário de peça: valores, erros por campo e o envio. */
import { useState } from 'react';
import { useEnvio } from '../../shared/hooks/useEnvio';
import { conferir, formularioDe, valoresDo } from './campos';
import type { ErrosDoFormulario, ValorDoCampo } from './campos';
import type { Item, Valores } from './api';
import type { Peca } from './pecas';

export function useFormulario(peca: Peca, origem: Item | Valores | null, salvar: (valores: Valores) => Promise<void>) {
  const [formulario, setFormulario] = useState(() => formularioDe(peca.campos, origem ?? {}));
  const [erros, setErros] = useState<ErrosDoFormulario>({});
  const envio = useEnvio();
  const mudar = (nome: string, valor: ValorDoCampo) => setFormulario((atual) => ({ ...atual, [nome]: valor }));
  const enviar = () => {
    const encontrados = conferir(peca.campos, formulario);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    const criando = origem === null;
    void envio.enviar(() => salvar({ ...(criando ? peca.fixos : {}), ...valoresDo(peca.campos, formulario, criando) }));
  };
  return { formulario, erros, mudar, enviar, enviando: envio.enviando, erro: envio.erro };
}
