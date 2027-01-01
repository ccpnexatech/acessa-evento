/**
 * A primeira vez no app (ADR 0058): a marca e um guia de três páginas que dá
 * para pular. Nada é pedido aqui; entrar e contar o que ajuda vêm depois.
 */
import { useState } from 'react';
import { CenaDeArtes, CenaDeRostos, CenaDoIngresso, PaginaDoGuia } from '@acessa-evento/ui';
import { EtapaOi } from './EtapaOi';

const ALTURA = 640;
const PAGINAS = [
  { titulo: 'Ache o evento pelo dia', texto: 'Veja o que acontece hoje e escolha pela cara de cada um.', cena: <CenaDeArtes altura={ALTURA} /> },
  { titulo: 'Monte a sua agenda', texto: 'Salve sessões e pessoas. O app avisa quando dois horários batem.', cena: <CenaDeRostos altura={ALTURA} /> },
  { titulo: 'Entre com o celular', texto: 'O ingresso fica com você e abre até sem internet.', cena: <CenaDoIngresso altura={ALTURA} /> },
] as const;

/** `onEntrar`: fim do guia, para a tela de acesso. */
export function FluxoBoasVindas({ onEntrar }: { readonly onEntrar: () => void }) {
  const [pagina, setPagina] = useState(-1);
  const atual = PAGINAS[pagina];
  if (!atual) return <EtapaOi onComecar={() => setPagina(0)} onEntrar={onEntrar} />;
  const ultima = pagina === PAGINAS.length - 1;
  return <PaginaDoGuia key={atual.titulo} {...atual} parte={pagina + 1} total={PAGINAS.length} onPular={onEntrar} onAvancar={() => (ultima ? onEntrar() : setPagina(pagina + 1))} />;
}
