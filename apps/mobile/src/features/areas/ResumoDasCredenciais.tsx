/** Quantas credenciais a pessoa tem e o atalho para ver o QR. */
import { Bloco, Linha, Secao } from '@acessa-evento/ui';
import { contagemDeCredenciais } from './modelo';

export function ResumoDasCredenciais({ total, onCredenciais }: { readonly total: number; readonly onCredenciais: () => void }) {
  if (!total) return null;
  return (
    <Secao titulo="Suas credenciais">
      <Bloco><Linha icone="credencial" titulo="Ver credenciais e QR" descricao={contagemDeCredenciais(total)} onPress={onCredenciais} /></Bloco>
    </Secao>
  );
}
