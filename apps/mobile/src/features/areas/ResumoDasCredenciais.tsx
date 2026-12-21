/** Quantas credenciais a pessoa tem e o atalho para ver o QR. */
import { Botao, Paragrafo, Secao } from '@acessa-evento/ui';
import { contagemDeCredenciais } from './modelo';

export function ResumoDasCredenciais({ total, onCredenciais }: { readonly total: number; readonly onCredenciais: () => void }) {
  if (!total) return null;
  return (
    <Secao titulo="Suas credenciais">
      <Paragrafo>{contagemDeCredenciais(total)}</Paragrafo>
      <Botao variante="secundario" rotulo="Ver credenciais e QR" onPress={onCredenciais} />
    </Secao>
  );
}
